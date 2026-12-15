import mongoose from "mongoose";
import TestAttempt, {
  AttemptStatus,
  TestAttemptTypeSchema,
} from "@/db/models/testAttempt.model";
import TestPaper, {
  TestPaperTypeSchema,
} from "@/db/models/testPaper.model";
import {
  durationSecFor,
  scoreAttempt,
  timeTakenSec,
} from "@/lib/tests/scoring";

export const startAttempt = async (
  paper: TestPaperTypeSchema,
  userId: string
): Promise<TestAttemptTypeSchema> => {
  const now = new Date();
  const durationSec = durationSecFor(paper.questionCount);
  const deadlineAt = new Date(now.getTime() + durationSec * 1000);
  return TestAttempt.create({
    paper: paper._id,
    creator: userId,
    answers: Array(paper.questionCount).fill(null),
    marked: Array(paper.questionCount).fill(false),
    status: "in_progress",
    startedAt: now,
    deadlineAt,
    durationSec,
  });
};

export const finalizeAttempt = async (
  attempt: TestAttemptTypeSchema,
  paper: TestPaperTypeSchema,
  options: { expired?: boolean } = {}
): Promise<TestAttemptTypeSchema> => {
  const now = new Date();
  const deadline = new Date(attempt.deadlineAt);
  const pastDeadline = now.getTime() > deadline.getTime();
  const expired = Boolean(options.expired) || pastDeadline;
  const submittedAt = expired
    ? deadline.getTime() < now.getTime()
      ? deadline
      : now
    : now;
  const scoring = scoreAttempt(
    paper.questions.map((question) => question.correctIndex),
    attempt.answers
  );
  attempt.status = (expired ? "expired" : "submitted") as AttemptStatus;
  attempt.submittedAt = submittedAt;
  attempt.timeTakenSec = timeTakenSec(
    attempt.startedAt,
    submittedAt,
    attempt.deadlineAt
  );
  attempt.result = {
    correct: scoring.correct,
    wrong: scoring.wrong,
    skipped: scoring.skipped,
    score: scoring.score,
    maxScore: scoring.maxScore,
    accuracy: scoring.accuracy,
  };
  attempt.questions = scoring.questions;
  attempt.marked = attempt.marked || [];
  await attempt.save();
  return attempt;
};

export const serializeAttemptInProgress = (
  attempt: TestAttemptTypeSchema,
  paper: TestPaperTypeSchema
) => ({
  _id: String(attempt._id),
  paperId: String(paper._id),
  subject: paper.subject,
  difficulty: paper.difficulty,
  questionCount: paper.questionCount,
  aiModel: paper.aiModel,
  questions: paper.questions.map((question) => ({
    prompt: question.prompt,
    options: question.options,
  })),
  answers: (attempt.answers || []).map((answer) =>
    typeof answer === "number" ? answer : null
  ),
  marked: (attempt.marked || []).map(Boolean),
  status: attempt.status,
  startedAt: attempt.startedAt,
  deadlineAt: attempt.deadlineAt,
  durationSec: attempt.durationSec,
  serverNow: new Date().toISOString(),
});

export const serializeAttemptResult = (
  attempt: TestAttemptTypeSchema,
  paper: TestPaperTypeSchema
) => ({
  _id: String(attempt._id),
  paperId: String(paper._id),
  subject: paper.subject,
  difficulty: paper.difficulty,
  questionCount: paper.questionCount,
  aiModel: paper.aiModel,
  status: attempt.status,
  startedAt: attempt.startedAt,
  deadlineAt: attempt.deadlineAt,
  submittedAt: attempt.submittedAt,
  durationSec: attempt.durationSec,
  timeTakenSec: attempt.timeTakenSec,
  result: attempt.result,
  questions: paper.questions.map((question, index) => {
    const resultQuestion = attempt.questions?.[index];
    return {
      prompt: question.prompt,
      options: question.options,
      correctIndex: question.correctIndex,
      explanation: question.explanation,
      selected: resultQuestion?.selected ?? null,
      verdict: resultQuestion?.verdict ?? "skipped",
    };
  }),
});

export const loadOwnedAttempt = async (attemptId: string, userId: string) => {
  if (!mongoose.Types.ObjectId.isValid(attemptId)) {
    return null;
  }
  const attempt = await TestAttempt.findOne({ _id: attemptId, creator: userId });
  if (!attempt) return null;
  const paper = await TestPaper.findOne({
    _id: attempt.paper,
    creator: userId,
  });
  if (!paper) return null;
  return { attempt, paper };
};

export const loadOwnedPaper = async (paperId: string, userId: string) => {
  if (!mongoose.Types.ObjectId.isValid(paperId)) {
    return null;
  }
  return TestPaper.findOne({ _id: paperId, creator: userId });
};
