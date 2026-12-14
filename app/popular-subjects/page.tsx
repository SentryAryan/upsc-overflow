import { Suspense } from "react";
import PopularSubjectsPageClient from "./PopularSubjectsPageClient";

// ARY-183 item 3: server shell + Suspense around the searchParams-using
// client page makes this route static (○). The subjects API is now
// cached (s-maxage), so the client fetch itself is fast.
export default function PopularSubjectsPage() {
  return (
    <Suspense>
      <PopularSubjectsPageClient />
    </Suspense>
  );
}
