import "server-only";
import { unstable_cache } from "next/cache";
import dbConnect from "@/db/dbConnect";
import Answer from "@/db/models/answer.model";
import Comment from "@/db/models/comment.model";
import Like from "@/db/models/like.model";
import Question from "@/db/models/question.model";
import subjectsEnum from "@/lib/constants/subjects";
import { generateApiError } from "@/lib/helpers/api-error.helper";
import {
  getClerkUsersByIds,
  userOrAnonymous,
  type ClerkUserLike,
} from "@/lib/server/clerkUsers";
import {
  bucketLikes,
  buildFlexibleTitlePattern,
  emptyLikeBucket,
  isValidPage,
  isValidQuestionSortBy,
  isValidSubjectSortBy,
  isValidTagSortBy,
  parseLimit,
  questionSortSpec,
  totalPagesFor,
} from "@/lib/server/questionParams";

// ---------------------------------------------------------------------------
// Shared plain-object shaping. Lean/mongoose docs carry ObjectIds and Dates;
// the old API serialized them via res.json, so we mirror that here (ISO date
// strings, hex _ids) which also makes results RSC-serializable for the
// server-rendered home page.
// ---------------------------------------------------------------------------

function isObjectIdLike(value: unknown): boolean {
  return (
    typeof value === "object" &&
    value !== null &&
    "_bsontype" in (value as Record<string, unknown>)
  );
}

function toPlainValue(value: unknown): unknown {
  if (value instanceof Date) return value.toISOString();
  if (isObjectIdLike(value)) return String(value);
  if (Array.isArray(value)) return value.map(toPlainValue);
  return value;
}

function toPlainDoc<T extends Record<string, unknown>>(
  doc: T
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(doc)) {
    out[key] = toPlainValue(value);
  }
  return out;
}

type LikesAnswersComments = {
  likes: number;
  dislikes: number;
  answers: number;
  comments: number;
};

export type QuestionListItem = Record<string, unknown> & {
  user: ClerkUserLike;
  likesAnswersComments: LikesAnswersComments;
  totalPages: number;
};

// ---------------------------------------------------------------------------
// Question list (get-all)
// ---------------------------------------------------------------------------

export interface FetchQuestionsPageParams {
  page: number;
  limit?: number;
  sortBy?: string;
  subject?: string | null;
  tag?: string | null;
  question?: string | null;
  homePage?: boolean;
}

export interface QuestionsPageResult {
  questions: QuestionListItem[];
  totalQuestions: number;
  totalPages: number;
}

/**
 * One aggregation does match + count-only lookups (likes/dislikes split,
 * answer count, direct + on-answer comment counts) + DB-side sort +
 * skip/limit + total count via $facet. This replaces the old flow that
 * loaded every question into memory, ran per-question metric queries and
 * per-question Clerk calls (ARY-183: 8.3s -> target <1s warm).
 */
export async function fetchQuestionsPage(
  params: FetchQuestionsPageParams
): Promise<QuestionsPageResult> {
  const page = params.page;
  const limit = params.limit ?? 10;
  const sortBy = params.sortBy || "date-desc";
  const { subject, tag, question, homePage } = params;

  if (!isValidPage(page)) {
    throw generateApiError(400, "Invalid Page Number", ["Invalid Page Number"]);
  }
  if (!isValidQuestionSortBy(sortBy)) {
    throw generateApiError(400, "Invalid Sort By", ["Invalid Sort By"]);
  }
  // Old code ran Question.distinct("subject") on every request to validate
  // the home-page subject filter. The schema enum is the same source of
  // truth (subjects are enum-constrained, lowercased on write).
  if (homePage && subject && !subjectsEnum.includes(subject)) {
    throw generateApiError(404, "Invalid Subject", ["Invalid Subject"]);
  }

  await dbConnect();

  const match: Record<string, unknown> = subject
    ? { subject }
    : tag
      ? { tags: tag }
      : question
        ? {
            title: {
              $regex: buildFlexibleTitlePattern(question),
              $options: "i",
            },
          }
        : {};

  const pipeline = [
    { $match: match },
    {
      $lookup: {
        from: "likes",
        let: { qid: "$_id" },
        pipeline: [
          { $match: { $expr: { $eq: ["$question", "$$qid"] } } },
          {
            $group: {
              _id: null,
              likes: {
                $sum: { $cond: [{ $eq: ["$isLiked", true] }, 1, 0] },
              },
              dislikes: {
                $sum: { $cond: [{ $eq: ["$isLiked", false] }, 1, 0] },
              },
            },
          },
        ],
        as: "_likeStats",
      },
    },
    {
      $lookup: {
        from: "answers",
        let: { qid: "$_id" },
        pipeline: [
          { $match: { $expr: { $eq: ["$question", "$$qid"] } } },
          { $project: { _id: 1 } },
        ],
        as: "_answerIds",
      },
    },
    {
      $lookup: {
        from: "comments",
        let: { qid: "$_id" },
        pipeline: [
          { $match: { $expr: { $eq: ["$question", "$$qid"] } } },
          { $group: { _id: null, count: { $sum: 1 } } },
        ],
        as: "_directCommentStats",
      },
    },
    {
      $lookup: {
        from: "comments",
        let: { aids: "$_answerIds._id" },
        pipeline: [
          { $match: { $expr: { $in: ["$answer", "$$aids"] } } },
          { $group: { _id: null, count: { $sum: 1 } } },
        ],
        as: "_answerCommentStats",
      },
    },
    {
      $addFields: {
        _likes: { $sum: "$_likeStats.likes" },
        _dislikes: { $sum: "$_likeStats.dislikes" },
        _answerCount: { $size: "$_answerIds" },
        _commentCount: {
          $add: [
            { $sum: "$_directCommentStats.count" },
            { $sum: "$_answerCommentStats.count" },
          ],
        },
        _tagCount: { $size: { $ifNull: ["$tags", []] } },
      },
    },
    {
      $addFields: {
        _votes: { $subtract: ["$_likes", "$_dislikes"] },
      },
    },
    { $sort: questionSortSpec(sortBy) },
    {
      $facet: {
        data: [
          { $skip: (page - 1) * limit },
          { $limit: limit },
          {
            $project: {
              _likeStats: 0,
              _answerIds: 0,
              _directCommentStats: 0,
              _answerCommentStats: 0,
            },
          },
        ],
        meta: [{ $count: "total" }],
      },
    },
  ];

  const [result] = await Question.aggregate(pipeline);
  const rawQuestions: Array<Record<string, unknown>> = result?.data ?? [];
  const totalQuestions: number = result?.meta?.[0]?.total ?? 0;
  const totalPages = totalPagesFor(totalQuestions, limit);

  if (totalQuestions === 0) {
    return { questions: [], totalQuestions, totalPages };
  }

  const users = await getClerkUsersByIds(
    rawQuestions.map((q) => q.asker as string)
  );

  const questions: QuestionListItem[] = rawQuestions.map((q) => {
    const {
      _likes,
      _dislikes,
      _answerCount,
      _commentCount,
      _tagCount,
      _votes,
      ...rest
    } = q;
    return {
      ...toPlainDoc(rest),
      user: userOrAnonymous(users, q.asker as string),
      likesAnswersComments: {
        likes: (_likes as number) ?? 0,
        dislikes: (_dislikes as number) ?? 0,
        answers: (_answerCount as number) ?? 0,
        comments: (_commentCount as number) ?? 0,
      },
      totalPages,
    } as QuestionListItem;
  });

  return { questions, totalQuestions, totalPages };
}

// ---------------------------------------------------------------------------
// Distinct subjects (getAllSubjects) — cached
// ---------------------------------------------------------------------------

async function fetchDistinctSubjectsCore(): Promise<string[]> {
  await dbConnect();
  return Question.distinct("subject");
}

// Subjects change only when a question with a new subject is created
// (subjects themselves come from a fixed enum), so a 5-minute cache is safe.
export const getCachedDistinctSubjects = unstable_cache(
  fetchDistinctSubjectsCore,
  ["distinct-subjects"],
  { revalidate: 300 }
);

// ---------------------------------------------------------------------------
// Subjects / tags metrics (subjects/getAll, tags/getAll)
// Five grouped queries total (distinct + questions + answers + comments)
// replace the old per-subject/per-question/per-answer query fan-out.
// Comparators preserve the old JS sort semantics exactly (ARY-183 item 2).
// ---------------------------------------------------------------------------

type QuestionLite = {
  _id: unknown;
  title: string;
  subject: string;
  tags: string[];
};

async function loadQuestionsAnswersComments() {
  await dbConnect();
  // _id-ascending approximates the old natural-order find() used for
  // `firstQuestion` (ObjectIds are insertion-ordered).
  const questions = (await Question.find(
    {},
    { subject: 1, tags: 1, title: 1 }
  )
    .sort({ _id: 1 })
    .lean()) as unknown as QuestionLite[];

  const questionIds = questions.map((q) => q._id);
  const answers = await Answer.find(
    { question: { $in: questionIds } },
    { _id: 1, question: 1 }
  ).lean();
  const answerIds = answers.map((a) => a._id);
  const comments =
    answerIds.length > 0
      ? await Comment.find(
          {
            $or: [
              { question: { $in: questionIds } },
              { answer: { $in: answerIds } },
            ],
          },
          { question: 1, answer: 1 }
        ).lean()
      : await Comment.find(
          { question: { $in: questionIds } },
          { question: 1, answer: 1 }
        ).lean();

  const answersByQuestion = new Map<string, number>();
  const answerToQuestion = new Map<string, string>();
  for (const answer of answers) {
    const qid = String(answer.question);
    answersByQuestion.set(qid, (answersByQuestion.get(qid) ?? 0) + 1);
    answerToQuestion.set(String(answer._id), qid);
  }

  const commentsByQuestion = new Map<string, number>();
  for (const comment of comments) {
    const qid = comment.question
      ? String(comment.question)
      : comment.answer
        ? answerToQuestion.get(String(comment.answer))
        : undefined;
    if (qid) {
      commentsByQuestion.set(qid, (commentsByQuestion.get(qid) ?? 0) + 1);
    }
  }

  return { questions, answersByQuestion, commentsByQuestion };
}

export interface SubjectMetrics {
  subject: string;
  numberOfQuestions: number;
  uniqueTags: string[];
  numberOfComments: number;
  numberOfAnswers: number;
  firstQuestion: string;
  totalPages: number;
}

export interface TagMetrics {
  tag: string;
  numberOfQuestions: number;
  uniqueSubjects: string[];
  numberOfComments: number;
  numberOfAnswers: number;
  firstQuestion: string | undefined;
  totalPages: number;
}

async function computeSubjectsWithMetricsCore(
  page: number,
  sortBy: string,
  limit: number
): Promise<SubjectMetrics[]> {
  if (!isValidPage(page)) {
    throw generateApiError(400, "Invalid Page Number", ["Invalid Page Number"]);
  }
  if (!isValidSubjectSortBy(sortBy)) {
    throw generateApiError(400, "Invalid Sort By", ["Invalid Sort By"]);
  }

  const subjects = await getCachedDistinctSubjects();
  if (subjects.length === 0) {
    throw generateApiError(404, "No subjects found", ["No subjects found"]);
  }
  const totalPages = totalPagesFor(subjects.length, limit);
  if (page > totalPages) {
    throw generateApiError(400, "Invalid Page Number", ["Invalid Page Number"]);
  }

  const { questions, answersByQuestion, commentsByQuestion } =
    await loadQuestionsAnswersComments();

  const bySubject = new Map<string, QuestionLite[]>();
  for (const question of questions) {
    const list = bySubject.get(question.subject) ?? [];
    list.push(question);
    bySubject.set(question.subject, list);
  }

  const metrics: SubjectMetrics[] = subjects.map((subject) => {
    const subjectQuestions = bySubject.get(subject) ?? [];
    return {
      subject,
      numberOfQuestions: subjectQuestions.length,
      uniqueTags: [
        ...new Set(subjectQuestions.flatMap((q) => q.tags || [])),
      ],
      numberOfComments: subjectQuestions.reduce(
        (acc, q) => acc + (commentsByQuestion.get(String(q._id)) ?? 0),
        0
      ),
      numberOfAnswers: subjectQuestions.reduce(
        (acc, q) => acc + (answersByQuestion.get(String(q._id)) ?? 0),
        0
      ),
      // Cached distinct-subject list can lag a deletion of the subject's
      // last question (ARY-184 F1); guard like the tags path below.
      firstQuestion: subjectQuestions[0]?.title ?? "",
      totalPages,
    };
  });

  metrics.sort((a, b) => {
    switch (sortBy) {
      case "questions-desc":
        return b.numberOfQuestions !== a.numberOfQuestions
          ? b.numberOfQuestions - a.numberOfQuestions
          : b.numberOfAnswers !== a.numberOfAnswers
            ? b.numberOfAnswers - a.numberOfAnswers
            : b.numberOfComments !== a.numberOfComments
              ? b.numberOfComments - a.numberOfComments
              : b.uniqueTags.length !== a.uniqueTags.length
                ? b.uniqueTags.length - a.uniqueTags.length
                : 0;
      case "answers-desc":
        return b.numberOfAnswers !== a.numberOfAnswers
          ? b.numberOfAnswers - a.numberOfAnswers
          : b.numberOfQuestions !== a.numberOfQuestions
            ? b.numberOfQuestions - a.numberOfQuestions
            : b.numberOfComments !== a.numberOfComments
              ? b.numberOfComments - a.numberOfComments
              : b.uniqueTags.length !== a.uniqueTags.length
                ? b.uniqueTags.length - a.uniqueTags.length
                : 0;
      case "comments-desc":
        return b.numberOfComments !== a.numberOfComments
          ? b.numberOfComments - a.numberOfComments
          : b.numberOfQuestions !== a.numberOfQuestions
            ? b.numberOfQuestions - a.numberOfQuestions
            : b.numberOfAnswers !== a.numberOfAnswers
              ? b.numberOfAnswers - a.numberOfAnswers
              : b.uniqueTags.length !== a.uniqueTags.length
                ? b.uniqueTags.length - a.uniqueTags.length
                : 0;
      case "tags-desc":
        return b.uniqueTags.length !== a.uniqueTags.length
          ? b.uniqueTags.length - a.uniqueTags.length
          : b.numberOfQuestions !== a.numberOfQuestions
            ? b.numberOfQuestions - a.numberOfQuestions
            : b.numberOfAnswers !== a.numberOfAnswers
              ? b.numberOfAnswers - a.numberOfAnswers
              : b.numberOfComments !== a.numberOfComments
                ? b.numberOfComments - a.numberOfComments
                : 0;
      default:
        return b.numberOfQuestions !== a.numberOfQuestions
          ? b.numberOfQuestions - a.numberOfQuestions
          : b.numberOfAnswers !== a.numberOfAnswers
            ? b.numberOfAnswers - a.numberOfAnswers
            : b.numberOfComments !== a.numberOfComments
              ? b.numberOfComments - a.numberOfComments
              : b.uniqueTags.length !== a.uniqueTags.length
                ? b.uniqueTags.length - a.uniqueTags.length
                : 0;
    }
  });

  return metrics.slice((page - 1) * limit, page * limit);
}

async function computeTagsWithMetricsCore(
  page: number,
  sortBy: string,
  limit: number
): Promise<TagMetrics[]> {
  if (!isValidPage(page)) {
    throw generateApiError(400, "Invalid Page Number", ["Invalid Page Number"]);
  }
  if (!isValidTagSortBy(sortBy)) {
    throw generateApiError(400, "Invalid Sort By", ["Invalid Sort By"]);
  }

  await dbConnect();
  const tags: string[] = await Question.distinct("tags");
  if (tags.length === 0) {
    throw generateApiError(404, "No tags found", ["No tags found"]);
  }
  const totalPages = totalPagesFor(tags.length, limit);
  if (page > totalPages) {
    throw generateApiError(400, "Invalid Page Number", ["Invalid Page Number"]);
  }

  const { questions, answersByQuestion, commentsByQuestion } =
    await loadQuestionsAnswersComments();

  const byTag = new Map<string, QuestionLite[]>();
  for (const question of questions) {
    for (const tag of question.tags || []) {
      const list = byTag.get(tag) ?? [];
      list.push(question);
      byTag.set(tag, list);
    }
  }

  const metrics: TagMetrics[] = tags.map((tag) => {
    const tagQuestions = byTag.get(tag) ?? [];
    return {
      tag,
      numberOfQuestions: tagQuestions.length,
      uniqueSubjects: [
        ...new Set(tagQuestions.map((q) => q.subject)),
      ],
      numberOfComments: tagQuestions.reduce(
        (acc, q) => acc + (commentsByQuestion.get(String(q._id)) ?? 0),
        0
      ),
      numberOfAnswers: tagQuestions.reduce(
        (acc, q) => acc + (answersByQuestion.get(String(q._id)) ?? 0),
        0
      ),
      firstQuestion: tagQuestions[0]?.title,
      totalPages,
    };
  });

  metrics.sort((a, b) => {
    switch (sortBy) {
      case "questions-desc":
        return b.numberOfQuestions !== a.numberOfQuestions
          ? b.numberOfQuestions - a.numberOfQuestions
          : b.numberOfAnswers !== a.numberOfAnswers
            ? b.numberOfAnswers - a.numberOfAnswers
            : b.numberOfComments !== a.numberOfComments
              ? b.numberOfComments - a.numberOfComments
              : b.uniqueSubjects.length !== a.uniqueSubjects.length
                ? b.uniqueSubjects.length - a.uniqueSubjects.length
                : 0;
      case "answers-desc":
        return b.numberOfAnswers !== a.numberOfAnswers
          ? b.numberOfAnswers - a.numberOfAnswers
          : b.numberOfQuestions !== a.numberOfQuestions
            ? b.numberOfQuestions - a.numberOfQuestions
            : b.numberOfComments !== a.numberOfComments
              ? b.numberOfComments - a.numberOfComments
              : b.uniqueSubjects.length !== a.uniqueSubjects.length
                ? b.uniqueSubjects.length - a.uniqueSubjects.length
                : 0;
      case "comments-desc":
        return b.numberOfComments !== a.numberOfComments
          ? b.numberOfComments - a.numberOfComments
          : b.numberOfQuestions !== a.numberOfQuestions
            ? b.numberOfQuestions - a.numberOfQuestions
            : b.numberOfAnswers !== a.numberOfAnswers
              ? b.numberOfAnswers - a.numberOfAnswers
              : b.uniqueSubjects.length !== a.uniqueSubjects.length
                ? b.uniqueSubjects.length - a.uniqueSubjects.length
                : 0;
      case "subjects-desc":
        return b.uniqueSubjects.length !== a.uniqueSubjects.length
          ? b.uniqueSubjects.length - a.uniqueSubjects.length
          : b.numberOfQuestions !== a.numberOfQuestions
            ? b.numberOfQuestions - a.numberOfQuestions
            : b.numberOfAnswers !== a.numberOfAnswers
              ? b.numberOfAnswers - a.numberOfAnswers
              : b.numberOfComments !== a.numberOfComments
                ? b.numberOfComments - a.numberOfComments
                : 0;
      default:
        return b.numberOfQuestions !== a.numberOfQuestions
          ? b.numberOfQuestions - a.numberOfQuestions
          : b.numberOfAnswers !== a.numberOfAnswers
            ? b.numberOfAnswers - a.numberOfAnswers
            : b.numberOfComments !== a.numberOfComments
              ? b.numberOfComments - a.numberOfComments
              : b.uniqueSubjects.length !== a.uniqueSubjects.length
                ? b.uniqueSubjects.length - a.uniqueSubjects.length
                : 0;
    }
  });

  return metrics.slice((page - 1) * limit, page * limit);
}

// Metrics depend on question/answer/comment writes; 60s server cache plus
// CDN s-maxage at the route layer keeps popular-tags/subjects fast.
export const getCachedSubjectsWithMetrics = unstable_cache(
  computeSubjectsWithMetricsCore,
  ["subjects-with-metrics"],
  { revalidate: 60 }
);

export const getCachedTagsWithMetrics = unstable_cache(
  computeTagsWithMetricsCore,
  ["tags-with-metrics"],
  { revalidate: 60 }
);

// ---------------------------------------------------------------------------
// Question detail (getQuestionById) + question comments
// One parallel batch (question + answers + question comments), one batched
// Like fetch bucketed in memory, one batched Clerk user fetch. Replaces
// per-answer/per-comment Like queries and per-item Clerk calls (ARY-183 #6).
// ---------------------------------------------------------------------------

type PlainComment = Record<string, unknown> & {
  user: ClerkUserLike;
  commentLikes: number;
  commentDislikes: number;
  isLikedByLoggedInUser: boolean;
  isDislikedByLoggedInUser: boolean;
};

function shapeComment(
  comment: Record<string, unknown>,
  users: Map<string, ClerkUserLike>,
  bucket:
    | { likes: number; dislikes: number; likedByMe: boolean; dislikedByMe: boolean }
    | undefined
): PlainComment {
  const b = bucket ?? emptyLikeBucket();
  return {
    ...toPlainDoc(comment),
    user: userOrAnonymous(users, comment.commenter as string),
    commentLikes: b.likes,
    commentDislikes: b.dislikes,
    isLikedByLoggedInUser: b.likedByMe,
    isDislikedByLoggedInUser: b.dislikedByMe,
  };
}

export async function fetchQuestionComments(
  questionId: string,
  userId: string | null | undefined
): Promise<PlainComment[]> {
  await dbConnect();
  const comments = await Comment.find({ question: questionId }).lean();
  if (comments.length === 0) return [];

  const commentIds = comments.map((c) => c._id);
  const [likes, users] = await Promise.all([
    Like.find({ comment: { $in: commentIds } }).lean(),
    getClerkUsersByIds(comments.map((c) => c.commenter as string)),
  ]);
  const buckets = bucketLikes(
    likes as unknown as Array<Record<string, unknown>>,
    "comment",
    userId
  );

  return comments.map((comment) =>
    shapeComment(
      comment as unknown as Record<string, unknown>,
      users,
      buckets.get(String(comment._id))
    )
  );
}

export async function fetchQuestionById(
  questionId: string,
  userId: string | null | undefined
): Promise<Record<string, unknown>> {
  await dbConnect();

  // Question, its answers, and its direct comments are independent: fetch
  // them in parallel (previously comments came from a second sequential
  // client request).
  const [question, answers, questionComments] = await Promise.all([
    Question.findById(questionId).lean(),
    Answer.find({ question: questionId }).lean(),
    Comment.find({ question: questionId }).lean(),
  ]);

  if (!question) {
    throw generateApiError(404, "Question not found", ["Question not found"]);
  }
  const questionRecord = question as unknown as Record<string, unknown>;

  const answerIds = answers.map((a) => a._id);
  const answerComments =
    answerIds.length > 0
      ? await Comment.find({ answer: { $in: answerIds } }).lean()
      : [];

  const allCommentIds = [
    ...questionComments.map((c) => c._id),
    ...answerComments.map((c) => c._id),
  ];

  const orClauses: Array<Record<string, unknown>> = [{ question: questionId }];
  if (answerIds.length > 0) orClauses.push({ answer: { $in: answerIds } });
  if (allCommentIds.length > 0) {
    orClauses.push({ comment: { $in: allCommentIds } });
  }

  // The likes query and the Clerk user lookup are independent (both only
  // need ids already in hand), so run them concurrently instead of paying
  // a full Clerk API round trip (~0.3-0.6 s from bom1) after the query.
  const usersPromise = getClerkUsersByIds([
    questionRecord.asker as string,
    ...answers.map((a) => a.answerer as string),
    ...[...questionComments, ...answerComments].map(
      (c) => c.commenter as string
    ),
  ]);
  const likes = await Like.find({ $or: orClauses }).lean();
  const likeRecords = likes as unknown as Array<Record<string, unknown>>;
  const users = await usersPromise;

  const questionBuckets = bucketLikes(likeRecords, "question", userId);
  const answerBuckets = bucketLikes(likeRecords, "answer", userId);
  const commentBuckets = bucketLikes(likeRecords, "comment", userId);

  const commentsByAnswer = new Map<string, PlainComment[]>();
  for (const comment of answerComments) {
    const shaped = shapeComment(
      comment as unknown as Record<string, unknown>,
      users,
      commentBuckets.get(String(comment._id))
    );
    const key = String(comment.answer);
    const list = commentsByAnswer.get(key) ?? [];
    list.push(shaped);
    commentsByAnswer.set(key, list);
  }

  const answersWithCommentsAndUsers = answers.map((answer) => {
    const bucket =
      answerBuckets.get(String(answer._id)) ?? emptyLikeBucket();
    return {
      ...toPlainDoc(answer as unknown as Record<string, unknown>),
      user: userOrAnonymous(users, answer.answerer as string),
      answerLikes: bucket.likes,
      answerDislikes: bucket.dislikes,
      isLikedByLoggedInUser: bucket.likedByMe,
      isDislikedByLoggedInUser: bucket.dislikedByMe,
      comments: commentsByAnswer.get(String(answer._id)) ?? [],
    };
  });

  const qBucket =
    questionBuckets.get(String(questionRecord._id)) ?? emptyLikeBucket();

  return {
    ...toPlainDoc(questionRecord),
    user: userOrAnonymous(users, questionRecord.asker as string),
    questionLikes: qBucket.likes,
    questionDislikes: qBucket.dislikes,
    isLikedByLoggedInUser: qBucket.likedByMe,
    isDislikedByLoggedInUser: qBucket.dislikedByMe,
    answersWithCommentsAndUsers,
    // Additive field (ARY-183 #6): direct question comments in the same
    // shape as /api/comments/getAllByQuestionId, so the question page no
    // longer needs a second sequential request for them.
    questionComments: questionComments.map((comment) =>
      shapeComment(
        comment as unknown as Record<string, unknown>,
        users,
        commentBuckets.get(String(comment._id))
      )
    ),
  };
}

export { parseLimit };
