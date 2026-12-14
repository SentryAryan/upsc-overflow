import { Suspense } from "react";
import PageClient from "./PageClient";

// ARY-183: Suspense boundary for the useSearchParams-using client page
// (previously masked by the dynamic root layout).
export default function ConversationPage() {
  return (
    <Suspense>
      <PageClient />
    </Suspense>
  );
}
