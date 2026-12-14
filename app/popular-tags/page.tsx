import { Suspense } from "react";
import PopularTagsPageClient from "./PopularTagsPageClient";

// ARY-183 item 3: server shell + Suspense around the searchParams-using
// client page makes this route static (○) instead of dynamic (ƒ) while
// keeping client-side data fetching behavior unchanged. The tags API is
// now cached (s-maxage), so the client fetch itself is fast.
export default function PopularTagsPage() {
  return (
    <Suspense>
      <PopularTagsPageClient />
    </Suspense>
  );
}
