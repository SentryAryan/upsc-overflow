import dbConnect from "@/db/dbConnect";
import TestAttempt from "@/db/models/testAttempt.model";
import TestPaper from "@/db/models/testPaper.model";
import { errorHandler } from "@/lib/helpers/error-handler.helper";
import { NextRequest, NextResponse as res } from "next/server";
import { generateApiResponse } from "@/lib/helpers/api-response.helper";
import { generateApiError } from "@/lib/helpers/api-error.helper";
import { auth } from "@clerk/nextjs/server";

export const GET = errorHandler(async (_req: NextRequest) => {
  const { userId } = await auth();
  if (!userId) {
    throw generateApiError(401, "Unauthorized", ["Unauthorized"]);
  }

  await dbConnect();

  const papers = await TestPaper.find({ creator: userId })
    .sort({ createdAt: -1 })
    .lean();
  const paperIds = papers.map((paper) => paper._id);
  const attempts = await TestAttempt.find({
    creator: userId,
    paper: { $in: paperIds },
  })
    .sort({ createdAt: -1 })
    .lean();

  const attemptsByPaper = new Map<string, typeof attempts>();
  for (const attempt of attempts) {
    const key = String(attempt.paper);
    const list = attemptsByPaper.get(key) || [];
    list.push(attempt);
    attemptsByPaper.set(key, list);
  }

  const data = papers.map((paper) => {
    const paperAttempts = attemptsByPaper.get(String(paper._id)) || [];
    const finished = paperAttempts.filter(
      (attempt) => attempt.status !== "in_progress" && attempt.result
    );
    const latestAttempt = paperAttempts[0] || null;
    const latestFinished = finished[0] || null;
    const bestScore =
      finished.length > 0
        ? Math.max(...finished.map((attempt) => attempt.result?.score ?? 0))
        : null;
    const inProgress = paperAttempts.find(
      (attempt) => attempt.status === "in_progress"
    );
    return {
      _id: String(paper._id),
      subject: paper.subject,
      difficulty: paper.difficulty,
      questionCount: paper.questionCount,
      aiModel: paper.aiModel,
      focusUsed: paper.focusUsed,
      createdAt: paper.createdAt,
      attemptId: latestAttempt ? String(latestAttempt._id) : null,
      latestAttempt: latestAttempt
        ? {
            _id: String(latestAttempt._id),
            status: latestAttempt.status,
            result: latestAttempt.result || null,
            submittedAt: latestAttempt.submittedAt || null,
          }
        : null,
      inProgressAttemptId: inProgress ? String(inProgress._id) : null,
      bestScore,
      attemptsCount: paperAttempts.length,
      // ARY-188: every attempt for this paper (newest first, matching the
      // sort above) so the UI can list/open each one. Summary fields above
      // stay unchanged for backward compatibility.
      attempts: paperAttempts.map((attempt) => ({
        _id: String(attempt._id),
        status: attempt.status,
        result: attempt.result || null,
        submittedAt: attempt.submittedAt || null,
        startedAt: attempt.startedAt || null,
        createdAt: attempt.createdAt,
      })),
    };
  });

  return res.json(generateApiResponse(200, "Tests fetched", data));
});
