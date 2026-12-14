// Pure request-parameter parsing/validation for the questions endpoints.
// Kept free of imports so it can be unit-tested with node:test directly.

export const QUESTION_SORT_OPTIONS = [
  "date-desc",
  "date-asc",
  "votes-desc",
  "answers-desc",
  "comments-desc",
  "tags-desc",
] as const;

export type QuestionSortBy = (typeof QUESTION_SORT_OPTIONS)[number];

// Back-compat alias: client hooks previously imported this from "@/app/page",
// which is now a Server Component (ARY-183 item 4).
export const sortByOptions: string[] = [...QUESTION_SORT_OPTIONS];

export const SUBJECT_SORT_OPTIONS = [
  "questions-desc",
  "answers-desc",
  "comments-desc",
  "tags-desc",
] as const;

export const TAG_SORT_OPTIONS = [
  "questions-desc",
  "answers-desc",
  "comments-desc",
  "subjects-desc",
] as const;

// Mirrors the old route behavior: Number(null) === 0 -> invalid page.
export function parsePage(raw: string | null): number {
  return Number(raw);
}

export function parseLimit(raw: string | null): number {
  // Positive integers only (ARY-184 F6): the aggregation puts limit into
  // $limit verbatim, and MongoDB rejects negative/non-integer values where
  // the old JS slice() tolerated them. Missing/zero/invalid -> 10, as before.
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 10;
}

export function isValidPage(page: number): boolean {
  // Integer required (ARY-184 F6): $skip is computed from page verbatim in
  // the aggregation; fractional pages are rejected instead of reaching Mongo.
  return Number.isInteger(page) && page >= 1;
}

export function isValidQuestionSortBy(sortBy: string): boolean {
  return (QUESTION_SORT_OPTIONS as readonly string[]).includes(sortBy);
}

export function isValidSubjectSortBy(sortBy: string): boolean {
  return (SUBJECT_SORT_OPTIONS as readonly string[]).includes(sortBy);
}

export function isValidTagSortBy(sortBy: string): boolean {
  return (TAG_SORT_OPTIONS as readonly string[]).includes(sortBy);
}

export function totalPagesFor(total: number, limit: number): number {
  return Math.ceil(total / limit);
}

// Escape special regex characters (same helper the old route used).
export function escapeRegex(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Old fuzzy title search: characters joined with `.*`, spaces as `\s*`.
export function buildFlexibleTitlePattern(question: string): string {
  const chars = question.toLowerCase().split("");
  const escapedChars = chars.map((char) => escapeRegex(char));
  return escapedChars
    .map((char) => (char === " " ? "\\s*" : char))
    .join(".*");
}

// DB-side sort spec per sortBy. Metric sorts (votes/answers/comments) sort by
// the computed fields added in the aggregation; tags-desc by tag count.
// `_id: 1` is a deterministic tiebreak matching the old stable JS sort over
// natural (insertion) order.
export function questionSortSpec(sortBy: string): Record<string, 1 | -1> {
  switch (sortBy) {
    case "date-asc":
      return { createdAt: 1, _id: 1 };
    case "votes-desc":
      return { _votes: -1, createdAt: -1, _id: 1 };
    case "answers-desc":
      return { _answerCount: -1, createdAt: -1, _id: 1 };
    case "comments-desc":
      return { _commentCount: -1, createdAt: -1, _id: 1 };
    case "tags-desc":
      return { _tagCount: -1, createdAt: -1, _id: 1 };
    case "date-desc":
    default:
      return { createdAt: -1, _id: 1 };
  }
}

export type LikeBucket = { likes: number; dislikes: number };

// Bucket like documents ({target id field, isLiked, liker}) into per-target
// counts plus the current user's like/dislike flags. Used by the
// grouped-aggregate replacement in getQuestionById / getAllByQuestionId.
export function bucketLikes<T extends Record<string, unknown>>(
  likes: readonly T[],
  targetField: "question" | "answer" | "comment",
  currentUserId: string | null | undefined
): Map<
  string,
  LikeBucket & { likedByMe: boolean; dislikedByMe: boolean }
> {
  const buckets = new Map<
    string,
    LikeBucket & { likedByMe: boolean; dislikedByMe: boolean }
  >();

  for (const like of likes) {
    const target = like[targetField];
    if (target === null || target === undefined) continue;
    const key = String(target);
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { likes: 0, dislikes: 0, likedByMe: false, dislikedByMe: false };
      buckets.set(key, bucket);
    }
    if (like.isLiked === true) {
      bucket.likes += 1;
      if (currentUserId && like.liker === currentUserId) {
        bucket.likedByMe = true;
      }
    } else if (like.isLiked === false) {
      bucket.dislikes += 1;
      if (currentUserId && like.liker === currentUserId) {
        bucket.dislikedByMe = true;
      }
    }
  }

  return buckets;
}

export function emptyLikeBucket(): LikeBucket & {
  likedByMe: boolean;
  dislikedByMe: boolean;
} {
  return { likes: 0, dislikes: 0, likedByMe: false, dislikedByMe: false };
}
