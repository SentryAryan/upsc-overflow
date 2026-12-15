import { Suspense } from "react";
import TestGenerator from "@/components/test/TestGenerator";

export default function AiTestPage() {
  return (
    <Suspense>
      <TestGenerator />
    </Suspense>
  );
}
