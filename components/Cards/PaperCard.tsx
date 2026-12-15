"use client";

import { Button } from "@/components/ui/button";
import { TestPaperSummary } from "@/lib/tests/clientTypes";
import { format } from "date-fns";
import { Book, Bot, Brain, ChevronDown, ChevronUp } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { toast } from "sonner";
import axios from "axios";

const DIFFICULTY_LABEL: Record<string, string> = {
  easy: "Easy",
  mixed: "Mixed",
  hard: "Hard",
};

const STATUS_LABEL: Record<string, string> = {
  in_progress: "In progress",
  submitted: "Submitted",
  expired: "Expired",
};

export default function PaperCard({ paper }: { paper: TestPaperSummary }) {
  const router = useRouter();
  const [starting, setStarting] = useState(false);
  const [showAttempts, setShowAttempts] = useState(false);
  const attempts = paper.attempts ?? [];

  const latestResult = paper.latestAttempt?.result || null;
  const hasInProgress = Boolean(paper.inProgressAttemptId);
  const attempted = paper.attemptsCount > 0;

  const handleRetake = async () => {
    setStarting(true);
    try {
      const response = await axios.post(`/api/tests/${paper._id}/attempts`);
      const id = response.data?.data?._id;
      if (!id) throw new Error("No attempt id");
      router.push(`/test?attempt=${id}`);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Could not start a new attempt."
      );
      setStarting(false);
    }
  };

  return (
    <div className="bg-card text-card-foreground rounded-lg border border-border shadow-[var(--shadow-mode)] p-5 w-full flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="kicker">{DIFFICULTY_LABEL[paper.difficulty] || paper.difficulty}</p>
          <h2 className="text-xl font-semibold text-foreground capitalize">
            {paper.subject} · {paper.questionCount} questions
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            {Math.ceil((paper.questionCount * 45) / 60)} minutes ·{" "}
            {format(new Date(paper.createdAt), "MMM dd, yyyy 'at' hh:mm a")}
            {paper.focusUsed ? " · focus on missed questions" : ""}
          </p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-md bg-accent text-accent-foreground font-mono border border-border whitespace-nowrap flex items-center gap-1">
          <Brain className="h-3 w-3" />
          {paper.aiModel}
        </span>
      </div>

      <div className="flex items-center gap-3 flex-wrap text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 bg-muted border border-border rounded-md px-2.5 py-1">
          <Book className="h-3.5 w-3.5" />
          {paper.questionCount} questions
        </span>
        <span className="inline-flex items-center gap-1.5 bg-muted border border-border rounded-md px-2.5 py-1">
          <Bot className="h-3.5 w-3.5" />
          {paper.attemptsCount} attempt{paper.attemptsCount === 1 ? "" : "s"}
        </span>
        {paper.bestScore !== null && (
          <span className="tnum inline-flex items-center gap-1.5 bg-muted border border-border rounded-md px-2.5 py-1 text-foreground font-semibold">
            Best {paper.bestScore} / {paper.questionCount * 2}
          </span>
        )}
        {latestResult && (
          <span className="tnum inline-flex items-center gap-1.5 bg-muted border border-border rounded-md px-2.5 py-1 text-foreground">
            Last {latestResult.score} / {latestResult.maxScore}
          </span>
        )}
      </div>

      <div className="flex gap-2 flex-wrap pt-3 border-t border-border">
        {hasInProgress ? (
          <Button
            size="sm"
            onClick={() =>
              router.push(`/test?attempt=${paper.inProgressAttemptId}`)
            }
          >
            Resume
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={async () => {
              if (attempted) {
                await handleRetake();
              } else {
                await handleRetake();
              }
            }}
            disabled={starting}
          >
            {attempted ? "Retake" : "Start"}
          </Button>
        )}
        {paper.attemptId && paper.latestAttempt?.status !== "in_progress" && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => router.push(`/test/view?attempt=${paper.attemptId}`)}
          >
            View
          </Button>
        )}
        {attempts.length > 0 && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowAttempts((current) => !current)}
            className="gap-1"
            aria-expanded={showAttempts}
          >
            All attempts ({attempts.length})
            {showAttempts ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
        )}
      </div>

      {showAttempts && attempts.length > 0 && (
        <ul className="flex flex-col gap-2 border-t border-border pt-3">
          {attempts.map((attempt, index) => {
            const dateValue =
              attempt.submittedAt || attempt.startedAt || attempt.createdAt;
            const isLatest = index === 0;
            return (
              <li
                key={attempt._id}
                className="flex items-center justify-between gap-3 flex-wrap rounded-md border border-border bg-background px-3 py-2"
              >
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold text-foreground">
                    {STATUS_LABEL[attempt.status] || attempt.status}
                    {isLatest ? " · Latest" : ""}
                    {attempt.result
                      ? ` · ${attempt.result.score} / ${attempt.result.maxScore}`
                      : ""}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {dateValue
                      ? format(new Date(dateValue), "MMM dd, yyyy 'at' hh:mm a")
                      : ""}
                  </span>
                </span>
                {attempt.status === "in_progress" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => router.push(`/test?attempt=${attempt._id}`)}
                  >
                    Resume
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      router.push(`/test/view?attempt=${attempt._id}`)
                    }
                  >
                    View
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
