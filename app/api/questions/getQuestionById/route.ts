import { generateApiError } from "@/lib/helpers/api-error.helper";
import { generateApiResponse } from "@/lib/helpers/api-response.helper";
import { errorHandler } from "@/lib/helpers/error-handler.helper";
import { fetchQuestionById } from "@/lib/server/questions";
import { auth } from "@clerk/nextjs/server";
import mongoose from "mongoose";
import { NextRequest, NextResponse as res } from "next/server";

// ARY-183: parallel fetches + single bucketed Like query + one batched
// Clerk user lookup (see lib/server/questions.ts). Response shape is the
// old one plus an additive `questionComments` field.
export const GET = errorHandler(async (req: NextRequest) => {
  const questionId = req.nextUrl.searchParams.get("questionId");
  const { userId } = await auth();

  if (!mongoose.Types.ObjectId.isValid(questionId || "")) {
    throw generateApiError(400, "Invalid question ID");
  }

  const question = await fetchQuestionById(questionId!, userId);

  return res.json(
    generateApiResponse(200, "Question fetched successfully", question)
  );
});
