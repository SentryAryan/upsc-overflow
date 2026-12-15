import dbConnect from "@/db/dbConnect";
import TestAttempt from "@/db/models/testAttempt.model";
import TestPaper from "@/db/models/testPaper.model";
import { errorHandler } from "@/lib/helpers/error-handler.helper";
import { NextRequest, NextResponse as res } from "next/server";
import { generateApiResponse } from "@/lib/helpers/api-response.helper";
import { generateApiError } from "@/lib/helpers/api-error.helper";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import {
  DIFFICULTIES,
  QUESTION_COUNTS,
  generateQuestions,
} from "@/lib/ai/questionGeneration";
import { serializeAttemptInProgress, startAttempt } from "@/lib/tests/attempts";

export const maxDuration = 120;

const bodySchema = z.object({
  subject: z.string().trim().min(1).max(60),
  count: z.union([z.literal(10), z.literal(25), z.literal(50)]),
  difficulty: z.enum(DIFFICULTIES),
  focusWeakAreas: z.boolean().optional().default(false),
});

type RouteContext = Record<string, never>;

export const POST = errorHandler<RouteContext>(async (req: NextRequest) => {
  const { userId } = await auth();
  if (!userId) {
    throw generateApiError(401, "Unauthorized", ["Unauthorized"]);
  }

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    throw generateApiError(
      400,
      "Invalid generation request",
      parsed.error.issues.map((issue) => issue.message)
    );
  }
  const { subject, count, difficulty, focusWeakAreas } = parsed.data;
  if (!(QUESTION_COUNTS as readonly number[]).includes(count)) {
    throw generateApiError(400, "Count must be 10, 25 or 50", [
      "Count must be 10, 25 or 50",
    ]);
  }

  await dbConnect();

  let focusPrompts: string[] = [];
  if (focusWeakAreas) {
    const recentSubmitted = await TestAttempt.find({
      creator: userId,
      status: { $in: ["submitted", "expired"] },
    })
      .sort({ submittedAt: -1 })
      .limit(10)
      .lean();
    const missedPaperIds = recentSubmitted.map((attempt) => attempt.paper);
    if (missedPaperIds.length > 0) {
      const missedPapers = await TestPaper.find({
        _id: { $in: missedPaperIds },
        creator: userId,
      }).lean();
      const paperById = new Map(
        missedPapers.map((paper) => [String(paper._id), paper])
      );
      const missedPrompts: string[] = [];
      for (const attempt of recentSubmitted) {
        const paper = paperById.get(String(attempt.paper));
        if (!paper) continue;
        (
          attempt.questions as
            | { selected: number | null; correctIndex: number; verdict: string }[]
            | undefined
        )?.forEach((question, index) => {
          if (
            question.verdict === "wrong" &&
            missedPrompts.length < 20 &&
            paper.questions[index]?.prompt
          ) {
            missedPrompts.push(paper.questions[index].prompt);
          }
        });
        if (missedPrompts.length >= 20) break;
      }
      focusPrompts = missedPrompts.slice(0, 20);
    }
  }

  let generated;
  try {
    generated = await generateQuestions({
      subject,
      count,
      difficulty,
      focusPrompts,
    });
  } catch (error) {
    throw generateApiError(
      502,
      "Question generation failed. No test was saved. Please try again.",
      [
        error instanceof Error
          ? `Question generation failed: ${error.message}`
          : "Question generation failed",
      ]
    );
  }

  const paper = await TestPaper.create({
    creator: userId,
    subject,
    difficulty,
    questionCount: count,
    questions: generated.questions,
    aiModel: generated.aiModel,
    focusUsed: focusPrompts.length > 0,
  });

  const attempt = await startAttempt(paper, userId);

  return res.json(
    generateApiResponse(
      201,
      "Test generated successfully",
      serializeAttemptInProgress(attempt, paper)
    ),
    { status: 201 }
  );
});
