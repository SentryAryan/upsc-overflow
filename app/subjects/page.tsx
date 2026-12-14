import { Suspense } from "react";
import SubjectsPageClient from "./SubjectsPageClient";

// ARY-183 item 3: server shell + Suspense around the searchParams-using
// client page makes this route static (○) instead of dynamic (ƒ).
// (Auth is still enforced by middleware; this only changes rendering.)
export default function SubjectsPage() {
  return (
    <Suspense>
      <SubjectsPageClient />
    </Suspense>
  );
}
