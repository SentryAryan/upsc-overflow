export type Verdict = "correct" | "wrong" | "skipped";

export interface ScoreResult {
  correct: number;
  wrong: number;
  skipped: number;
  score: number;
  maxScore: number;
  accuracy: number;
  questions: { selected: number | null; correctIndex: number; verdict: Verdict }[];
}

export const CORRECT_POINTS = 2;
export const WRONG_POINTS = -1;
export const SECONDS_PER_QUESTION = 45;

export const durationMinutesFor = (count: number): number =>
  Math.ceil((count * SECONDS_PER_QUESTION) / 60);

export const durationSecFor = (count: number): number =>
  durationMinutesFor(count) * 60;

export const scoreAttempt = (
  correctIndices: number[],
  answers: (number | null | undefined)[]
): ScoreResult => {
  let correct = 0;
  let wrong = 0;
  let skipped = 0;
  const questions = correctIndices.map((correctIndex, index) => {
    const raw = answers[index];
    const selected =
      typeof raw === "number" && Number.isInteger(raw) && raw >= 0 && raw <= 3
        ? raw
        : null;
    const verdict: Verdict =
      selected === null ? "skipped" : selected === correctIndex ? "correct" : "wrong";
    if (verdict === "correct") correct += 1;
    else if (verdict === "wrong") wrong += 1;
    else skipped += 1;
    return { selected, correctIndex, verdict };
  });
  const count = correctIndices.length;
  return {
    correct,
    wrong,
    skipped,
    score: correct * CORRECT_POINTS + wrong * WRONG_POINTS,
    maxScore: count * CORRECT_POINTS,
    accuracy: count === 0 ? 0 : correct / count,
    questions,
  };
};

export const timeTakenSec = (
  startedAt: Date | string,
  submittedAt: Date | string,
  deadlineAt: Date | string
): number => {
  const start = new Date(startedAt).getTime();
  const submitted = new Date(submittedAt).getTime();
  const deadline = new Date(deadlineAt).getTime();
  const end = Math.min(submitted, deadline);
  return Math.max(0, Math.round((end - start) / 1000));
};

export const formatClock = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

export const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export const istDateKey = (date: Date | string): string => {
  const shifted = new Date(new Date(date).getTime() + IST_OFFSET_MS);
  return shifted.toISOString().slice(0, 10);
};

export const shiftDateKey = (dateKey: string, days: number): string => {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

export const computeStreak = (
  attemptDates: (Date | string)[],
  now: Date | string = new Date()
): number => {
  const days = new Set(attemptDates.map((date) => istDateKey(date)));
  if (days.size === 0) return 0;
  const today = istDateKey(now);
  const yesterday = shiftDateKey(today, -1);
  let cursor: string;
  if (days.has(today)) cursor = today;
  else if (days.has(yesterday)) cursor = yesterday;
  else return 0;
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
};
