"use client";

import LegacyConvexTestView from "@/components/test/legacy/LegacyConvexTestView";
import LegacyMongoTestView from "@/components/test/legacy/LegacyMongoTestView";
import { Button } from "@/components/ui/button";
import {
  FinishedAttempt,
  TestPaperSummary,
} from "@/lib/tests/clientTypes";
import { formatClock } from "@/lib/tests/scoring";
import axios from "axios";
import { Check, Loader2, RotateCcw, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";

const OPTION_KEYS = ["A", "B", "C", "D"];

const DIFFICULTY_LABEL: Record<string, string> = {
  easy: "Easy",
  mixed: "Mixed",
  hard: "Hard",
};

const verdictStyle = (verdict: string) => {
  if (verdict === "correct") return "bg-accent text-primary border-primary";
  if (verdict === "wrong")
    return "bg-destructive/10 text-destructive border-destructive/40";
  return "bg-muted text-muted-foreground border-border";
};

export default function TestResultView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const attemptId = searchParams.get("attempt");
  const testId = searchParams.get("testId");
  const source = searchParams.get("source");
  const basePath = pathname?.startsWith("/aiTest") ? "/aiTest" : "/test";

  const [attempt, setAttempt] = useState<FinishedAttempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retaking, setRetaking] = useState(false);

  useEffect(() => {
    if (!attemptId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    axios
      .get(`/api/tests/attempts/${attemptId}`)
      .then((response) => {
        if (cancelled) return;
        const data = response.data?.data;
        if (data?.status === "in_progress") {
          router.replace(`${basePath}?attempt=${attemptId}`);
          return;
        }
        setAttempt(data as FinishedAttempt);
      })
      .catch((error) => {
        if (!cancelled) {
          setErrorMessage(
            error?.response?.data?.message || "Could not load this attempt."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [attemptId, basePath, router]);

  const handleRetake = async (paperId: string) => {
    setRetaking(true);
    try {
      const response = await axios.post(`/api/tests/${paperId}/attempts`);
      const id = response.data?.data?._id;
      if (!id) throw new Error("No attempt id");
      router.push(`${basePath}?attempt=${id}`);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Could not start a new attempt."
      );
      setRetaking(false);
    }
  };

  if (!attemptId && testId) {
    if (source === "mongo") {
      return <LegacyMongoTestView testId={testId} />;
    }
    if (source === "convex") {
      return <LegacyConvexTestView testId={testId} />;
    }
    return (
      <PaperLookup
        testId={testId}
        basePath={basePath}
        onRetake={handleRetake}
        retaking={retaking}
      />
    );
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-16 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (errorMessage || !attempt) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 flex flex-col items-center gap-4 text-center">
        <p className="text-foreground">{errorMessage || "Attempt not found."}</p>
        <Button variant="outline" onClick={() => router.push("/practice")}>
          Back to practice
        </Button>
      </div>
    );
  }

  const { result } = attempt;
  const percentage = result.maxScore
    ? Math.round((Math.max(0, result.score) / result.maxScore) * 100)
    : 0;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 md:py-10 flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <span className="kicker">
          Test viewer · {attempt.status === "expired" ? "Time expired" : "Your attempt"}
        </span>
        <h1 className="text-3xl md:text-4xl font-bold text-foreground">
          {attempt.subject} result and review.
        </h1>
        <p className="text-sm text-muted-foreground">
          {DIFFICULTY_LABEL[attempt.difficulty] || attempt.difficulty} ·{" "}
          {attempt.questionCount} questions · served by{" "}
          <span className="font-mono">{attempt.aiModel}</span>
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-card border border-border rounded-lg p-4 shadow-[var(--shadow-mode)]">
          <div className="tnum text-3xl font-bold text-foreground">
            {result.score}
            <span className="text-lg text-muted-foreground">
              {" "}
              / {result.maxScore}
            </span>
          </div>
          <div className="kicker mt-2">Score</div>
          <div className="text-xs text-muted-foreground mt-1">
            {percentage}% of max · +2 correct, -1 wrong
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4 shadow-[var(--shadow-mode)]">
          <div className="tnum text-3xl font-bold text-primary">
            {result.correct}
          </div>
          <div className="kicker mt-2">Correct</div>
          <div className="text-xs text-muted-foreground mt-1">
            +{result.correct * 2} points
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4 shadow-[var(--shadow-mode)]">
          <div className="tnum text-3xl font-bold text-destructive">
            {result.wrong}
          </div>
          <div className="kicker mt-2">Wrong</div>
          <div className="text-xs text-muted-foreground mt-1">
            -{result.wrong} points
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4 shadow-[var(--shadow-mode)]">
          <div className="tnum text-3xl font-bold text-foreground">
            {result.skipped}
          </div>
          <div className="kicker mt-2">Skipped</div>
          <div className="text-xs text-muted-foreground mt-1">
            Time used: {formatClock(attempt.timeTakenSec)} of{" "}
            {formatClock(attempt.durationSec)}
          </div>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Button onClick={() => router.push("/practice")}>Back to practice</Button>
        <Button
          variant="outline"
          onClick={() => handleRetake(attempt.paperId)}
          disabled={retaking}
          className="gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          {retaking ? "Starting..." : "Retake this test"}
        </Button>
        <Button variant="outline" onClick={() => router.push(basePath)}>
          New test
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        {attempt.questions.map((question, index) => {
          const isCorrect = question.verdict === "correct";
          const isWrong = question.verdict === "wrong";
          return (
            <div
              key={index}
              className="bg-card border border-border rounded-lg p-4 md:p-5 shadow-[var(--shadow-mode)]"
            >
              <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
                <span className="font-mono text-xs font-bold text-muted-foreground">
                  Question {index + 1}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-bold rounded-full border px-2.5 py-1 ${verdictStyle(
                    question.verdict
                  )}`}
                >
                  {isCorrect ? (
                    <>
                      <Check className="w-3 h-3" /> Correct +2
                    </>
                  ) : isWrong ? (
                    <>
                      <X className="w-3 h-3" /> Wrong -1
                    </>
                  ) : (
                    "Skipped 0"
                  )}
                </span>
              </div>
              <h2 className="text-lg font-semibold text-foreground mb-3">
                {question.prompt}
              </h2>
              <div className="flex flex-col gap-2 mb-3">
                {question.options.map((option, optionIndex) => {
                  const isRight = optionIndex === question.correctIndex;
                  const isPicked = optionIndex === question.selected;
                  return (
                    <div
                      key={optionIndex}
                      className={`flex items-start gap-3 rounded-md border px-3 py-2 text-sm ${
                        isRight
                          ? "border-primary bg-accent text-foreground"
                          : isPicked
                            ? "border-destructive/50 bg-destructive/10 text-foreground"
                            : "border-border bg-background text-muted-foreground"
                      }`}
                    >
                      <span className="font-mono font-bold text-xs w-5">
                        {OPTION_KEYS[optionIndex]}
                      </span>
                      <span className="flex-1">{option}</span>
                      {isRight && (
                        <span className="text-[11px] font-mono font-bold text-primary">
                          Correct
                        </span>
                      )}
                      {isPicked && !isRight && (
                        <span className="text-[11px] font-mono font-bold text-destructive">
                          Your pick
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                <span className="font-semibold text-foreground">Why: </span>
                {question.explanation}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PaperLookup({
  testId,
  basePath,
  onRetake,
  retaking,
}: {
  testId: string;
  basePath: string;
  onRetake: (paperId: string) => void;
  retaking: boolean;
}) {
  const router = useRouter();
  const [paper, setPaper] = useState<TestPaperSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    axios
      .get("/api/tests")
      .then((response) => {
        if (cancelled) return;
        const papers: TestPaperSummary[] = response.data?.data || [];
        const match = papers.find((item) => item._id === testId);
        if (match) setPaper(match);
        else setErrorMessage("Test not found.");
      })
      .catch((error) => {
        if (!cancelled) {
          setErrorMessage(
            error?.response?.data?.message || "Could not load this test."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [testId]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-16 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (errorMessage || !paper) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 flex flex-col items-center gap-4 text-center">
        <p className="text-foreground">{errorMessage || "Test not found."}</p>
        <Button variant="outline" onClick={() => router.push(basePath)}>
          New test
        </Button>
      </div>
    );
  }

  if (paper.inProgressAttemptId) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 flex flex-col items-center gap-4 text-center">
        <p className="text-foreground">This test has an attempt in progress.</p>
        <Button
          onClick={() =>
            router.push(`${basePath}?attempt=${paper.inProgressAttemptId}`)
          }
        >
          Resume attempt
        </Button>
      </div>
    );
  }

  if (paper.attemptId && paper.latestAttempt?.result) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 flex flex-col items-center gap-4 text-center">
        <p className="text-foreground">
          {paper.subject} · best score {paper.bestScore ?? paper.latestAttempt.result.score}
        </p>
        <Button
          onClick={() => router.push(`${basePath}/view?attempt=${paper.attemptId}`)}
        >
          View latest attempt
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 flex flex-col items-center gap-4 text-center">
      <span className="kicker">Test paper</span>
      <h1 className="text-3xl font-bold text-foreground">
        {paper.subject} · {paper.questionCount} questions
      </h1>
      <p className="text-sm text-muted-foreground">
        {DIFFICULTY_LABEL[paper.difficulty] || paper.difficulty} ·{" "}
        {paper.aiModel} · {Math.ceil((paper.questionCount * 45) / 60)} minutes
      </p>
      <Button onClick={() => onRetake(paper._id)} disabled={retaking}>
        {retaking ? "Starting..." : "Start test"}
      </Button>
    </div>
  );
}
