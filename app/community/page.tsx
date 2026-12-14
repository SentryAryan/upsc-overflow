import { Suspense } from "react";
import CommunityPageClient from "./CommunityPageClient";

// ARY-183 item 3: server shell + Suspense around the searchParams-using
// client page makes this route static (○) instead of dynamic (ƒ).
export default function CommunityPage() {
  return (
    <Suspense>
      <CommunityPageClient />
    </Suspense>
  );
}
