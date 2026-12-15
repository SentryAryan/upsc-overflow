import dbConnect from "@/db/dbConnect";
import { errorHandler } from "@/lib/helpers/error-handler.helper";
import { NextRequest, NextResponse as res } from "next/server";
import { generateApiResponse } from "@/lib/helpers/api-response.helper";
import { generateApiError } from "@/lib/helpers/api-error.helper";
import { auth } from "@clerk/nextjs/server";
import { loadOwnedPaper, serializeAttemptInProgress, startAttempt } from "@/lib/tests/attempts";

export const maxDuration = 30;

export const POST = errorHandler(
  async (req: NextRequest, context: { params: Promise<{ paperId: string }> }) => {
    const { userId } = await auth();
    if (!userId) {
      throw generateApiError(401, "Unauthorized", ["Unauthorized"]);
    }
    const { paperId } = await context.params;

    await dbConnect();

    const paper = await loadOwnedPaper(paperId, userId);
    if (!paper) {
      throw generateApiError(404, "Test not found", ["Test not found"]);
    }

    const attempt = await startAttempt(paper, userId);

    return res.json(
      generateApiResponse(
        201,
        "Attempt started",
        serializeAttemptInProgress(attempt, paper)
      ),
      { status: 201 }
    );
  }
);
