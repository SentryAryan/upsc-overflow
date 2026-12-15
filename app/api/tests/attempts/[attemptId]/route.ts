import dbConnect from "@/db/dbConnect";
import { errorHandler } from "@/lib/helpers/error-handler.helper";
import { NextRequest, NextResponse as res } from "next/server";
import { generateApiResponse } from "@/lib/helpers/api-response.helper";
import { generateApiError } from "@/lib/helpers/api-error.helper";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import {
  finalizeAttempt,
  loadOwnedAttempt,
  serializeAttemptInProgress,
  serializeAttemptResult,
} from "@/lib/tests/attempts";

export const maxDuration = 30;

const patchSchema = z.object({
  answers: z.array(z.union([z.number().int().min(0).max(3), z.null()])).optional(),
  marked: z.array(z.boolean()).optional(),
  submit: z.boolean().optional(),
});

const hydrate = async (attemptId: string, userId: string) => {
  const owned = await loadOwnedAttempt(attemptId, userId);
  if (!owned) {
    throw generateApiError(404, "Attempt not found", ["Attempt not found"]);
  }
  const { attempt, paper } = owned;
  if (attempt.status === "in_progress") {
    const deadline = new Date(attempt.deadlineAt).getTime();
    if (Date.now() > deadline) {
      await finalizeAttempt(attempt, paper, { expired: true });
    }
  }
  return owned;
};

export const GET = errorHandler(
  async (req: NextRequest, context: { params: Promise<{ attemptId: string }> }) => {
    const { userId } = await auth();
    if (!userId) {
      throw generateApiError(401, "Unauthorized", ["Unauthorized"]);
    }
    const { attemptId } = await context.params;
    await dbConnect();
    const { attempt, paper } = await hydrate(attemptId, userId);
    const data =
      attempt.status === "in_progress"
        ? serializeAttemptInProgress(attempt, paper)
        : serializeAttemptResult(attempt, paper);
    return res.json(generateApiResponse(200, "Attempt fetched", data));
  }
);

export const PATCH = errorHandler(
  async (req: NextRequest, context: { params: Promise<{ attemptId: string }> }) => {
    const { userId } = await auth();
    if (!userId) {
      throw generateApiError(401, "Unauthorized", ["Unauthorized"]);
    }
    const { attemptId } = await context.params;

    const parsed = patchSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) {
      throw generateApiError(
        400,
        "Invalid attempt update",
        parsed.error.issues.map((issue) => issue.message)
      );
    }

    await dbConnect();
    const { attempt, paper } = await hydrate(attemptId, userId);

    if (attempt.status !== "in_progress") {
      throw generateApiError(409, "Attempt is already finished", [
        "Attempt is already finished",
      ]);
    }

    if (parsed.data.answers) {
      const nextAnswers: (number | null)[] = Array.from(
        { length: paper.questionCount },
        (_, index) => {
          const value = parsed.data.answers?.[index];
          return typeof value === "number" ? value : null;
        }
      );
      attempt.answers = nextAnswers;
    }
    if (parsed.data.marked) {
      attempt.marked = Array.from(
        { length: paper.questionCount },
        (_, index) => Boolean(parsed.data.marked?.[index])
      );
    }

    if (parsed.data.submit) {
      await finalizeAttempt(attempt, paper);
      return res.json(
        generateApiResponse(
          200,
          "Attempt submitted",
          serializeAttemptResult(attempt, paper)
        )
      );
    }

    await attempt.save();
    return res.json(
      generateApiResponse(
        200,
        "Attempt saved",
        serializeAttemptInProgress(attempt, paper)
      )
    );
  }
);
