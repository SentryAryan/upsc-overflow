"use client";

import { Button } from "@/components/ui/button";
import { AttemptResult } from "@/lib/tests/clientTypes";
import { formatClock } from "@/lib/tests/scoring";
import axios from "axios";
import { Flame, Loader2, Play, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

interface RecentAttempt {
  _id: string;
  paperId: string;
  subject: string;
  difficulty: string;
  questionCount: number;
  aiModel: string;
  status: string;
  submittedAt: string | null;
  timeTakenSec: number | null;
  result: AttemptResult | null;
}

interface MissedQuestion {
  attemptId: string;
  paperId: string;
  questionIndex: number;
  prompt: string;
  subject: string;
}

interface Stats {
  streak: number;
  dailyTarget: number;
  todayQuestions: number;
  accuracy: number;
  questionsSolved: number;
  testsTaken: number;
  totalScore: number;
  recentAttempts: RecentAttempt[];
  missedQuestions: MissedQuestion[];
}

export default function PracticeHub() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    axios
      .get("/api/tests/stats")
      .then((response) => {
        if (!cancelled) setStats(response.data?.data || null);
      })
      .catch((error) => {
        if (!cancelled) {
          setErrorMessage(
            error?.response?.data?.message || "Could not load practice stats."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-16 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (errorMessage || !stats) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 text-center">
        <p className="text-foreground">
          {errorMessage || "Practice stats are not available."}
        </p>
      </div>
    );
  }

  const targetProgress =
    stats.dailyTarget > 0
      ? Math.min(100, (stats.todayQuestions / stats.dailyTarget) * 100)
      : 0;
  const accuracyPct = Math.round(stats.accuracy * 100);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 md:py-10 flex flex-col gap-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <span className="kicker">Practice arena</span>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground">
            {stats.streak > 0
              ? `${stats.streak}-day streak. Keep it alive.`
              : "Start today's practice."}
          </h1>
          <p className="text-muted-foreground mt-2 max-w-2xl">
            Timed MCQ tests on any subject. Answers are saved while you work, the
            server enforces the deadline, and every attempt gets a score and a
            review.
          </p>
        </div>
        <Button
          size="lg"
          onClick={() => router.push("/test")}
          className="gap-2 font-bold"
        >
          <Play className="w-4 h-4" />
          Start test
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-card border border-border rounded-lg p-4 shadow-[var(--shadow-mode)]">
          <div className="tnum text-3xl font-bold text-foreground flex items-center gap-2">
            <Flame className="w-6 h-6 text-volt" />
            {stats.streak}
            <span className="text-base text-muted-foreground">days</span>
          </div>
          <div className="kicker mt-2">Streak</div>
          <div className="text-xs text-muted-foreground mt-1">
            Days with at least one submitted test (Asia/Kolkata)
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4 shadow-[var(--shadow-mode)]">
          <div className="tnum text-3xl font-bold text-foreground">
            {accuracyPct}%
          </div>
          <div className="kicker mt-2">Accuracy</div>
          <div className="text-xs text-muted-foreground mt-1">
            Correct answers across all submitted tests
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4 shadow-[var(--shadow-mode)]">
          <div className="tnum text-3xl font-bold text-foreground">
            {stats.questionsSolved}
          </div>
          <div className="kicker mt-2">Questions solved</div>
          <div className="text-xs text-muted-foreground mt-1">
            Across {stats.testsTaken} submitted test
            {stats.testsTaken === 1 ? "" : "s"}
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4 shadow-[var(--shadow-mode)]">
          <div className="tnum text-3xl font-bold text-foreground">
            {stats.todayQuestions}
            <span className="text-base text-muted-foreground">
              {" "}
              / {stats.dailyTarget}
            </span>
          </div>
          <div className="kicker mt-2">Today's target</div>
          <div className="h-2 w-full rounded-full bg-muted mt-2 overflow-hidden">
            <div
              className="h-full bg-primary rounded-full"
              style={{ width: `${targetProgress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start">
        <section className="bg-card border border-border rounded-lg p-5 shadow-[var(--shadow-mode)]">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="text-xl font-bold text-foreground">Recent attempts</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/allTests")}
            >
              All tests
            </Button>
          </div>
          {stats.recentAttempts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No attempts yet. Generate your first test to see results here.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {stats.recentAttempts.map((attempt) => (
                <li
                  key={attempt._id}
                  className="py-3 flex items-center justify-between gap-3 flex-wrap"
                >
                  <div>
                    <p className="font-semibold text-foreground capitalize">
                      {attempt.subject} · {attempt.questionCount} Qs
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {attempt.submittedAt
                        ? new Date(attempt.submittedAt).toLocaleString()
                        : "Finished"}
                      {typeof attempt.timeTakenSec === "number"
                        ? ` · ${formatClock(attempt.timeTakenSec)} used`
                        : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="tnum text-sm font-bold text-foreground">
                      {attempt.result?.score ?? 0} / {attempt.result?.maxScore ?? 0}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        router.push(`/test/view?attempt=${attempt._id}`)
                      }
                    >
                      View
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-card border border-border rounded-lg p-5 shadow-[var(--shadow-mode)]">
          <div className="flex items-center gap-2 mb-3">
            <RotateCcw className="w-4 h-4 text-primary" />
            <h2 className="text-xl font-bold text-foreground">Replay mistakes</h2>
          </div>
          {stats.missedQuestions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No missed questions yet. Wrong answers from your submitted tests
              appear here.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {stats.missedQuestions.map((missed) => (
                <li key={`${missed.attemptId}-${missed.questionIndex}`} className="py-3">
                  <button
                    type="button"
                    onClick={() =>
                      router.push(`/test/view?attempt=${missed.attemptId}`)
                    }
                    className="text-left w-full cursor-pointer group"
                  >
                    <span className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
                      {missed.subject} · Q{missed.questionIndex + 1}
                    </span>
                    <p className="text-sm text-foreground group-hover:text-primary">
                      {missed.prompt}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => router.push("/test")}
          >
            Practice new set
          </Button>
        </section>
      </div>
    </div>
  );
}
