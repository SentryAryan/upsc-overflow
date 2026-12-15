"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import subjects from "@/lib/constants/subjects";
import axios from "axios";
import { Brain, Loader2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import TestRunner from "./TestRunner";

const COUNTS = [10, 25, 50] as const;
const DIFFICULTIES = ["easy", "mixed", "hard"] as const;

export default function TestGenerator() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const attemptId = searchParams.get("attempt");

  const [subject, setSubject] = useState("science");
  const [count, setCount] = useState<(typeof COUNTS)[number]>(10);
  const [difficulty, setDifficulty] = useState<(typeof DIFFICULTIES)[number]>("mixed");
  const [focusWeakAreas, setFocusWeakAreas] = useState(false);
  const [missedCount, setMissedCount] = useState(0);
  const [statsLoaded, setStatsLoaded] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    axios
      .get("/api/tests/stats")
      .then((response) => {
        if (cancelled) return;
        const missed = response.data?.data?.missedQuestions?.length || 0;
        setMissedCount(missed);
      })
      .catch(() => {
        if (!cancelled) setMissedCount(0);
      })
      .finally(() => {
        if (!cancelled) setStatsLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (attemptId) {
    return <TestRunner attemptId={attemptId} basePath={pathname || "/test"} />;
  }

  const handleGenerate = async () => {
    setGenerating(true);
    setErrorMessage(null);
    try {
      const response = await axios.post("/api/tests/generate", {
        subject,
        count,
        difficulty,
        focusWeakAreas: focusWeakAreas && missedCount > 0,
      });
      const id = response.data?.data?._id;
      if (!id) throw new Error("Generation returned no attempt");
      router.push(`${pathname || "/test"}?attempt=${id}`);
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        "Question generation failed. Please try again.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 md:py-12 flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="kicker">Practice arena</span>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground">
          Build a timed MCQ test.
        </h1>
        <p className="text-muted-foreground">
          Pick a subject and length. The AI writes the questions, you get 45
          seconds per question, and the score is +2 for correct, -1 for wrong, 0
          for skipped.
        </p>
      </div>

      <div className="bg-card border border-border rounded-lg p-5 md:p-6 flex flex-col gap-5 shadow-[var(--shadow-mode)]">
        <div className="flex flex-col gap-2">
          <label htmlFor="subject" className="text-sm font-semibold">
            Subject
          </label>
          <Select
            value={subject}
            onValueChange={setSubject}
            disabled={generating}
          >
            <SelectTrigger id="subject" className="w-full">
              <SelectValue placeholder="Pick a subject" />
            </SelectTrigger>
            <SelectContent>
              {subjects.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold">Questions</span>
          <div className="flex gap-2 flex-wrap">
            {COUNTS.map((value) => (
              <Button
                key={value}
                type="button"
                variant={count === value ? "default" : "outline"}
                onClick={() => setCount(value)}
                disabled={generating}
                className="tnum font-semibold"
              >
                {value} questions
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Time limit: {Math.ceil((count * 45) / 60)} minutes (45 seconds per
            question).
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold">Difficulty</span>
          <div className="flex gap-2 flex-wrap">
            {DIFFICULTIES.map((value) => (
              <Button
                key={value}
                type="button"
                variant={difficulty === value ? "default" : "outline"}
                onClick={() => setDifficulty(value)}
                disabled={generating}
                className="font-semibold capitalize"
              >
                {value}
              </Button>
            ))}
          </div>
        </div>

        <div
          className={`flex items-start gap-3 rounded-md border border-border p-3 ${
            missedCount === 0 ? "opacity-60" : ""
          }`}
        >
          <Checkbox
            id="focus-weak-areas"
            checked={focusWeakAreas && missedCount > 0}
            onCheckedChange={(checked) => setFocusWeakAreas(checked === true)}
            disabled={!statsLoaded || missedCount === 0 || generating}
            className="mt-1"
          />
          <label
            htmlFor="focus-weak-areas"
            className={`flex flex-col gap-1 ${
              missedCount === 0 || !statsLoaded ? "" : "cursor-pointer"
            }`}
          >
            <span className="text-sm font-semibold">
              Focus on my missed questions
            </span>
            <span className="text-xs text-muted-foreground">
              {!statsLoaded
                ? "Checking your recent attempts..."
                : missedCount === 0
                  ? "No missed questions yet. Submit a test with at least 1 wrong answer first to unlock this option."
                  : `Uses your ${missedCount} recent missed question${
                      missedCount === 1 ? "" : "s"
                    } as topics for the new set.`}
            </span>
          </label>
        </div>

        {errorMessage && (
          <p className="text-sm rounded-md border border-destructive/40 bg-destructive/10 text-destructive px-3 py-2">
            {errorMessage}
          </p>
        )}

        <div className="flex items-center justify-between gap-3 flex-wrap">
          <p className="text-xs text-muted-foreground">
            Served by openrouter/free. The resolved model is recorded with the
            test.
          </p>
          <Button
            onClick={handleGenerate}
            disabled={generating}
            size="lg"
            className="gap-2 font-bold"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Brain className="w-4 h-4" />
            )}
            {generating ? "Generating..." : "Generate test"}
          </Button>
        </div>
        {generating && (
          <p className="text-xs text-muted-foreground">
            A 50-question test can take up to about 90 seconds. Keep this tab
            open.
          </p>
        )}
      </div>
    </div>
  );
}
