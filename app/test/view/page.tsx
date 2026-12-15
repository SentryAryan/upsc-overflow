import { Suspense } from "react";
import TestResultView from "@/components/test/TestResultView";

// ARY-183: Suspense boundary for the useSearchParams-using client page
// (previously masked by the dynamic root layout).
export default function TestViewPage() {
  return (
    <Suspense>
      <TestResultView />
    </Suspense>
  );
}
