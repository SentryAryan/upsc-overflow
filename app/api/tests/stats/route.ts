import dbConnect from "@/db/dbConnect";
import TestAttempt from "@/db/models/testAttempt.model";
import TestPaper from "@/db/models/testPaper.model";
import { errorHandler } from "@/lib/helpers/error-handler.helper";
import { NextRequest, NextResponse as res } from "next/server";
import { generateApiResponse } from "@/lib/helpers/api-response.helper";
import { generateApiError } from "@/lib/helpers/api-error.helper";
import { auth } from "@clerk/nextjs/server";
import { computeStreak, istDateKey } from "@/lib/tests/scoring";

const DAILY_TARGET = 25;

export const GET = errorHandler(async (_req: NextRequest) => {
  const { userId } = await auth();
  if (!userId) {
    throw generateApiError(401, "Unauthorized", ["Unauthorized"]);
  }

  await dbConnect();

  const attempts = await TestAttempt.find({ creator: userId })
    .sort({ createdAt: -1 })
    .lean();
  const finished = attempts.filter((attempt) => attempt.status !== "in_progress");
  const papers = await TestPaper.find({ creator: userId }).lean();
  const paperById = new Map(papers.map((paper) => [String(paper._id), paper]));

  const answeredCount = (attempt: object): number => {
    const record = attempt as {
      answers?: (number | null)[];
      result?: { correct?: number; wrong?: number };
    };
    if (
      typeof record.result?.correct === "number" &&
      typeof record.result?.wrong === "number"
    ) {
      return record.result.correct + record.result.wrong;
    }
    return (record.answers || []).filter((answer) => typeof answer === "number")
      .length;
  };

  const today = istDateKey(new Date());
  const todayQuestions = finished
    .filter((attempt) => istDateKey(attempt.submittedAt || attempt.createdAt) === today)
    .reduce((total, attempt) => total + answeredCount(attempt), 0);

  const totalCorrect = finished.reduce(
    (total, attempt) => total + (attempt.result?.correct || 0),
    0
  );
  const totalQuestions = finished.reduce(
    (total, attempt) => total + answeredCount(attempt),
    0
  );
  const totalScore = finished.reduce(
    (total, attempt) => total + (attempt.result?.score || 0),
    0
  );

  const recentAttempts = finished.slice(0, 5).map((attempt) => {
    const paper = paperById.get(String(attempt.paper));
    return {
      _id: String(attempt._id),
      paperId: String(attempt.paper),
      subject: paper?.subject || "Unknown",
      difficulty: paper?.difficulty || "mixed",
      questionCount: paper?.questionCount || attempt.answers?.length || 0,
      aiModel: paper?.aiModel || "openrouter/free",
      status: attempt.status,
      submittedAt: attempt.submittedAt,
      timeTakenSec: attempt.timeTakenSec,
      result: attempt.result,
    };
  });

  const missed: {
    attemptId: string;
    paperId: string;
    questionIndex: number;
    prompt: string;
    subject: string;
  }[] = [];
  for (const attempt of finished) {
    if (missed.length >= 10) break;
    const paper = paperById.get(String(attempt.paper));
    if (!paper) continue;
    (
      attempt.questions as
        | { selected: number | null; correctIndex: number; verdict: string }[]
        | undefined
    )?.forEach((question, index) => {
      if (question.verdict === "wrong" && missed.length < 10) {
        missed.push({
          attemptId: String(attempt._id),
          paperId: String(attempt.paper),
          questionIndex: index,
          prompt: paper.questions[index]?.prompt || "",
          subject: paper.subject,
        });
      }
    });
  }

  const data = {
    streak: computeStreak(
      finished.map((attempt) => attempt.submittedAt || attempt.createdAt)
    ),
    dailyTarget: DAILY_TARGET,
    todayQuestions,
    accuracy: totalQuestions > 0 ? totalCorrect / totalQuestions : 0,
    questionsSolved: totalQuestions,
    testsTaken: finished.length,
    totalScore,
    recentAttempts,
    missedQuestions: missed,
  };

  return res.json(generateApiResponse(200, "Stats fetched", data));
});
