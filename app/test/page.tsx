import { Suspense } from "react";
import TestGenerator from "@/components/test/TestGenerator";

export default function TestPage() {
  return (
    <Suspense>
      <TestGenerator />
    </Suspense>
  );
}
