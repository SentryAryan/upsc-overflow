import { generateApiResponse } from "@/lib/helpers/api-response.helper";
import { errorHandler } from "@/lib/helpers/error-handler.helper";
import { getCachedDistinctSubjects } from "@/lib/server/questions";
import { NextRequest, NextResponse as res } from "next/server";

// ARY-183 item 2: subjects are enum-constrained and only change when a
// question with a new subject appears, so this is safe to cache.
// Response shape unchanged: data is a string[] of subjects.
export const GET = errorHandler(async (req: NextRequest) => {
  const uniqueSubjects = await getCachedDistinctSubjects();

  return res.json(
    generateApiResponse(200, "Subjects fetched successfully", uniqueSubjects),
    {
      headers: {
        "Cache-Control":
          "public, s-maxage=300, stale-while-revalidate=600",
      },
    }
  );
});
