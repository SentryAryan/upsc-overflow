import { NextRequest, NextResponse as res } from "next/server";
import { errorHandler } from "@/lib/helpers/error-handler.helper";
import { generateApiError } from "@/lib/helpers/api-error.helper";
import { generateApiResponse } from "@/lib/helpers/api-response.helper";
import { fetchQuestionComments } from "@/lib/server/questions";
import mongoose from "mongoose";
import { auth } from "@clerk/nextjs/server";

// ARY-183 item 6: one bucketed Like query + one batched Clerk user lookup
// instead of per-comment queries/calls. Response shape unchanged:
// data = { comments: [...] }.
export const GET = errorHandler(async (req: NextRequest) => {
  const questionId = req.nextUrl.searchParams.get("questionId");
  if (!questionId) {
    throw generateApiError(400, "Question ID is required", [
      "Question ID is required",
    ]);
  }
  if (!mongoose.Types.ObjectId.isValid(questionId)) {
    throw generateApiError(400, "Invalid question ID", ["Invalid question ID"]);
  }

  const { userId } = await auth();
  const comments = await fetchQuestionComments(questionId, userId);

  return res.json(
    generateApiResponse(200, "Comments fetched successfully", {
      comments,
    }),
    {
      status: 200,
    }
  );
});
