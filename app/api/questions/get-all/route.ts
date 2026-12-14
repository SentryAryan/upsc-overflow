import { generateApiError } from "@/lib/helpers/api-error.helper";
import { generateApiResponse } from "@/lib/helpers/api-response.helper";
import { errorHandler } from "@/lib/helpers/error-handler.helper";
import { parseLimit, parsePage } from "@/lib/server/questionParams";
import { fetchQuestionsPage } from "@/lib/server/questions";
import { NextRequest, NextResponse as res } from "next/server";

// ARY-183: rewritten to a single DB aggregation (DB-side sort/skip/limit,
// one batched Clerk user lookup). Response shape is unchanged:
// [{...question, user, likesAnswersComments, totalPages}].
export const GET = errorHandler(async (req: NextRequest) => {
  const page = parsePage(req.nextUrl.searchParams.get("page"));
  const limit = parseLimit(req.nextUrl.searchParams.get("limit"));
  const sortBy = req.nextUrl.searchParams.get("sortBy") || "date-desc";
  const subject = req.nextUrl.searchParams.get("subject");
  const tag = req.nextUrl.searchParams.get("tag");
  const question = req.nextUrl.searchParams.get("question");
  const homePage = req.nextUrl.searchParams.get("homePage");

  // fetchQuestionsPage validates page/sortBy/subject before any DB work.
  const { questions, totalQuestions, totalPages } = await fetchQuestionsPage({
    page,
    limit,
    sortBy,
    subject,
    tag,
    question,
    homePage: Boolean(homePage),
  });

  if (totalQuestions === 0) {
    throw generateApiError(404, "No questions found", ["No questions found"]);
  }
  if (page > totalPages) {
    throw generateApiError(400, "Invalid Page Number", ["Invalid Page Number"]);
  }

  return res.json(
    generateApiResponse(200, "Questions fetched successfully", questions)
  );
});
