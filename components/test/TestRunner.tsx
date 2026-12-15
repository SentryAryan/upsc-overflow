"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AttemptInProgress, FinishedAttempt } from "@/lib/tests/clientTypes";
import { formatClock } from "@/lib/tests/scoring";
import axios from "axios";
import { Clock, Flag, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

const OPTION_KEYS = ["A", "B", "C", "D"];

export default function TestRunner({
  attemptId,
  basePath,
}: {
  attemptId: string;
  basePath: string;
}) {
  const router = useRouter();
  const [attempt, setAttempt] = useState<AttemptInProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [marked, setMarked] = useState<boolean[]>([]);
  const [remainingSec, setRemainingSec] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitConfirmOpen, setSubmitConfirmOpen] = useState(false);
  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const savedRef = useRef<{ answers: (number | null)[]; marked: boolean[] } | null>(
    null
  );
  const latestRef = useRef<{ answers: (number | null)[]; marked: boolean[] }>({
    answers: [],
    marked: [],
  });
  const persistRef = useRef<
    | ((
        nextAnswers: (number | null)[],
        nextMarked: boolean[],
        options?: { submit?: boolean }
      ) => Promise<FinishedAttempt | null>)
    | null
  >(null);
  const submitRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const viewPath = basePath.endsWith("/aiTest") ? "/aiTest/view" : "/test/view";

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await axios.get(`/api/tests/attempts/${attemptId}`);
        if (cancelled) return;
        const data = response.data?.data;
        if (data?.status !== "in_progress") {
          router.replace(`${viewPath}?attempt=${attemptId}`);
          return;
        }
        const inProgress = data as AttemptInProgress;
        setAttempt(inProgress);
        setAnswers(inProgress.answers);
        setMarked(inProgress.marked);
        savedRef.current = {
          answers: inProgress.answers,
          marked: inProgress.marked,
        };
        latestRef.current = {
          answers: inProgress.answers,
          marked: inProgress.marked,
        };
        const serverNow = inProgress.serverNow
          ? new Date(inProgress.serverNow).getTime()
          : Date.now();
        setClockOffsetMs(serverNow - Date.now());
        setRemainingSec(
          Math.max(
            0,
            Math.floor(
              (new Date(inProgress.deadlineAt).getTime() - serverNow) / 1000
            )
          )
        );
      } catch (error: any) {
        if (!cancelled) {
          setErrorMessage(
            error?.response?.data?.message || "Could not load the attempt."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [attemptId, router, viewPath]);

  const persist = useCallback(
    async (
      nextAnswers: (number | null)[],
      nextMarked: boolean[],
      options: { submit?: boolean } = {}
    ): Promise<FinishedAttempt | null> => {
      try {
        const response = await axios.patch(`/api/tests/attempts/${attemptId}`, {
          answers: nextAnswers,
          marked: nextMarked,
          submit: options.submit || false,
        });
        savedRef.current = { answers: nextAnswers, marked: nextMarked };
        return response.data?.data || null;
      } catch (error: any) {
        const status = error?.response?.status;
        if (status === 409) {
          router.replace(`${viewPath}?attempt=${attemptId}`);
          return null;
        }
        if (status === 404) {
          setErrorMessage("This attempt no longer exists.");
          return null;
        }
        toast.error(
          error?.response?.data?.message || "Could not save your answers."
        );
        return null;
      }
    },
    [attemptId, router, viewPath]
  );

  useEffect(() => {
    persistRef.current = persist;
  }, [persist]);

  const handleSubmit = useCallback(
    async (auto: boolean) => {
      if (submitRef.current) return;
      submitRef.current = true;
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      setSubmitting(true);
      const latestAnswers = latestRef.current.answers.length
        ? latestRef.current.answers
        : answers;
      const latestMarked = latestRef.current.marked.length
        ? latestRef.current.marked
        : marked;
      savedRef.current = {
        answers: [...latestAnswers],
        marked: [...latestMarked],
      };
      const result = await persist(latestAnswers, latestMarked, {
        submit: true,
      });
      if (result) {
        router.replace(`${viewPath}?attempt=${attemptId}`);
      } else {
        submitRef.current = false;
        setSubmitting(false);
        if (auto) {
          toast.error("Auto-submit failed. Your answers are kept; try Submit.");
        }
      }
    },
    [answers, marked, persist, router, attemptId, viewPath]
  );

  useEffect(() => {
    if (!attempt) return;
    const tick = () => {
      const now = Date.now() + clockOffsetMs;
      const left = Math.max(
        0,
        Math.ceil((new Date(attempt.deadlineAt).getTime() - now) / 1000)
      );
      setRemainingSec(left);
      if (left <= 0) {
        void handleSubmit(true);
      }
    };
    tick();
    const interval = setInterval(tick, 500);
    return () => clearInterval(interval);
  }, [attempt, clockOffsetMs, handleSubmit]);

  const flushKeepalive = useCallback(() => {
    if (submitRef.current) return;
    const saved = savedRef.current;
    if (!saved) return;
    const latest = latestRef.current;
    const changed =
      JSON.stringify(saved.answers) !== JSON.stringify(latest.answers) ||
      JSON.stringify(saved.marked) !== JSON.stringify(latest.marked);
    if (!changed) return;
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const body = JSON.stringify({
      answers: latest.answers,
      marked: latest.marked,
    });
    try {
      void fetch(`/api/tests/attempts/${attemptId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
        credentials: "same-origin",
      })
        .then((response) => {
          if (response.ok) {
            savedRef.current = {
              answers: [...latest.answers],
              marked: [...latest.marked],
            };
          }
        })
        .catch(() => undefined);
    } catch {
      // Navigation teardown; nothing else can be done here.
    }
  }, [attemptId]);

  useEffect(() => {
    const onPageHide = () => flushKeepalive();
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("beforeunload", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("beforeunload", onPageHide);
    };
  }, [flushKeepalive]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      flushKeepalive();
    };
  }, [flushKeepalive]);

  const scheduleSave = (
    nextAnswers: (number | null)[],
    nextMarked: boolean[]
  ) => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveTimerRef.current = null;
      const saved = savedRef.current;
      if (
        saved &&
        JSON.stringify(saved.answers) === JSON.stringify(nextAnswers) &&
        JSON.stringify(saved.marked) === JSON.stringify(nextMarked)
      ) {
        return;
      }
      void persist(nextAnswers, nextMarked);
    }, 600);
  };

  const selectAnswer = (index: number) => {
    const nextAnswers = [...answers];
    nextAnswers[currentIndex] = index;
    latestRef.current = { answers: nextAnswers, marked };
    setAnswers(nextAnswers);
    scheduleSave(nextAnswers, marked);
  };

  const toggleMarked = () => {
    const nextMarked = [...marked];
    nextMarked[currentIndex] = !nextMarked[currentIndex];
    latestRef.current = { answers, marked: nextMarked };
    setMarked(nextMarked);
    scheduleSave(answers, nextMarked);
  };

  const answeredCount = useMemo(
    () => answers.filter((answer) => answer !== null).length,
    [answers]
  );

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

  const question = attempt.questions[currentIndex];
  const selected = answers[currentIndex];
  const isMarked = marked[currentIndex];
  const progress = attempt.questionCount
    ? ((currentIndex + 1) / attempt.questionCount) * 100
    : 0;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 md:py-10 flex flex-col gap-5">
      <div className="bg-card border border-border rounded-lg p-4 md:p-5 shadow-[var(--shadow-mode)]">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <p className="kicker">
              {attempt.subject} · {attempt.difficulty} · {attempt.questionCount}{" "}
              questions
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Question {currentIndex + 1} of {attempt.questionCount}
            </h1>
          </div>
          <span
            className={`tnum inline-flex items-center gap-2 rounded-full border px-4 py-2 text-lg font-bold ${
              remainingSec <= 60
                ? "border-destructive text-destructive bg-destructive/10"
                : "border-border text-primary bg-accent"
            }`}
          >
            <Clock className="w-4 h-4" />
            {formatClock(remainingSec)} left
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-muted mt-4 overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          {answeredCount} of {attempt.questionCount} answered · served by{" "}
          <span className="font-mono">{attempt.aiModel}</span>
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_260px] items-start">
        <div className="bg-card border border-border rounded-lg p-5 md:p-6 shadow-[var(--shadow-mode)]">
          <h2 className="text-xl md:text-2xl leading-snug font-semibold text-foreground mb-5">
            {question.prompt}
          </h2>
          <div className="flex flex-col gap-3">
            {question.options.map((option, index) => {
              const isPicked = selected === index;
              return (
                <Button
                  key={index}
                  type="button"
                  variant="outline"
                  onClick={() => selectAnswer(index)}
                  className={`w-full h-auto justify-start whitespace-normal text-left px-4 py-3 ${
                    isPicked
                      ? "border-primary bg-accent text-foreground hover:bg-accent"
                      : "border-border bg-background text-foreground hover:border-primary/60"
                  }`}
                >
                  <span
                    className={`font-mono text-sm font-bold w-7 h-7 rounded-md grid place-items-center border ${
                      isPicked
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted border-border"
                    }`}
                  >
                    {OPTION_KEYS[index]}
                  </span>
                  <span className="text-[15px] leading-relaxed">{option}</span>
                </Button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap mt-6">
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setCurrentIndex((current) => Math.max(0, current - 1))}
                disabled={currentIndex === 0}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  setCurrentIndex((current) =>
                    Math.min(attempt.questionCount - 1, current + 1)
                  )
                }
                disabled={currentIndex === attempt.questionCount - 1}
              >
                Save & next
              </Button>
            </div>
            <Button
              variant={isMarked ? "default" : "outline"}
              onClick={toggleMarked}
              className="gap-2"
            >
              <Flag className="w-4 h-4" />
              {isMarked ? "Marked for review" : "Mark for review"}
            </Button>
          </div>
        </div>

        <aside className="bg-card border border-border rounded-lg p-4 shadow-[var(--shadow-mode)] w-full">
          <p className="kicker">Question palette</p>
          <div className="grid grid-cols-5 gap-2">
            {attempt.questions.map((_, index) => {
              const isCurrent = index === currentIndex;
              const isAnswered = answers[index] !== null;
              const isFlagged = marked[index];
              return (
                <Button
                  key={index}
                  type="button"
                  variant="ghost"
                  onClick={() => setCurrentIndex(index)}
                  title={`Question ${index + 1}${
                    isFlagged ? " (marked)" : isAnswered ? " (answered)" : ""
                  }`}
                  className={`tnum aspect-square w-full h-auto px-0 py-0 rounded-md border text-sm font-bold relative shadow-none ${
                    isCurrent
                      ? "ring-2 ring-ring ring-offset-1 ring-offset-card"
                      : ""
                  } ${
                    isFlagged
                      ? "bg-accent text-accent-foreground border-primary hover:bg-accent hover:text-accent-foreground"
                      : isAnswered
                        ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90 hover:text-primary-foreground"
                        : "bg-background text-muted-foreground border-border hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  {index + 1}
                  {isFlagged && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-volt" />
                  )}
                </Button>
              );
            })}
          </div>
          <div className="flex flex-col gap-1 text-[11px] text-muted-foreground mt-3">
            <span>Blue: answered · Outline: current · Dot: marked</span>
          </div>
          <Button
            onClick={() => setSubmitConfirmOpen(true)}
            disabled={submitting}
            className="w-full mt-4 font-bold"
          >
            {submitting ? "Submitting..." : "Submit test"}
          </Button>
        </aside>
      </div>

      <Dialog open={submitConfirmOpen} onOpenChange={setSubmitConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit the test now?</DialogTitle>
            <DialogDescription>
              {answeredCount} of {attempt.questionCount} questions are
              answered. Unanswered questions score 0 and cannot be changed
              after submitting.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setSubmitConfirmOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                setSubmitConfirmOpen(false);
                void handleSubmit(false);
              }}
              disabled={submitting}
              className="font-bold"
            >
              {submitting ? "Submitting..." : "Submit test"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
