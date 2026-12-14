import { generateApiResponse } from "@/lib/helpers/api-response.helper";
import { errorHandler } from "@/lib/helpers/error-handler.helper";
import { parseLimit, parsePage } from "@/lib/server/questionParams";
import { getCachedTagsWithMetrics } from "@/lib/server/questions";
import { NextRequest, NextResponse as res } from "next/server";

// ARY-183 item 2: metrics computed with a few grouped queries and cached
// 60s server-side (+ CDN s-maxage). Response shape unchanged.
export const GET = errorHandler(async (req: NextRequest) => {
  const page = parsePage(req.nextUrl.searchParams.get("page"));
  const limit = parseLimit(req.nextUrl.searchParams.get("limit"));
  const sortBy = req.nextUrl.searchParams.get("sortBy") || "questions-desc";

  const tagsWithMetrics = await getCachedTagsWithMetrics(page, sortBy, limit);

  return res.json(
    generateApiResponse(200, "Tags fetched successfully", tagsWithMetrics),
    {
      headers: {
        "Cache-Control":
          "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
});
