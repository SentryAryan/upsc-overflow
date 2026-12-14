"use client";
import React from "react";
import { useState } from "react";
import TestComponent from "@/components/test/TestComponen";
import { Button } from "@/components/ui/button";

const TestPage = () => {
  console.log("TestPage.jsx");
  const [propA, setPropA] = useState<string>("");
  const [propB, setPropB] = useState<string>("");
  const [propC, setPropC] = useState<number>(0);

  // ARY-181: /practice is a developer demo (TestComponent props + a button
  // incrementing the unpassed propC), not a practice hub. Restyled honestly
  // as a centred stub card in the Arena accent scope — no streak/accuracy/
  // rank functionality invented (see future-concepts/future-practice-hub).
  return (
    <div className="container flex flex-col items-center justify-center pt-12 md:pt-0 px-4 min-h-[60vh] w-full mx-auto">
      <div className="w-full max-w-3xl px-4">
        <div className="grid place-items-center border border-dashed border-border bg-card text-muted-foreground rounded-lg shadow-[var(--shadow-mode)] p-6 min-h-[260px]">
          <div className="flex flex-col items-center gap-6 text-center">
            <div className="text-lg text-foreground">
              <TestComponent propA={propA} propB={propB} />
            </div>
            <Button
              variant="outline"
              onClick={() => setPropC((current) => current + 1)}
            >
              Change The prop which is not passed to the test component
            </Button>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em]">
              Centered column · min-h-screen · live state demo only
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestPage;
