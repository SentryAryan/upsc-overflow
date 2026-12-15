export interface RunnerQuestion {
  prompt: string;
  options: string[];
}

export interface AttemptInProgress {
  _id: string;
  paperId: string;
  subject: string;
  difficulty: "easy" | "mixed" | "hard";
  questionCount: number;
  aiModel: string;
  questions: RunnerQuestion[];
  answers: (number | null)[];
  marked: boolean[];
  status: "in_progress" | "submitted" | "expired";
  startedAt: string;
  deadlineAt: string;
  durationSec: number;
  serverNow?: string;
}

export interface AttemptResult {
  correct: number;
  wrong: number;
  skipped: number;
  score: number;
  maxScore: number;
  accuracy: number;
}

export interface ResultQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  selected: number | null;
  verdict: "correct" | "wrong" | "skipped";
}

export interface FinishedAttempt {
  _id: string;
  paperId: string;
  subject: string;
  difficulty: "easy" | "mixed" | "hard";
  questionCount: number;
  aiModel: string;
  status: "submitted" | "expired";
  startedAt: string;
  deadlineAt: string;
  submittedAt: string;
  durationSec: number;
  timeTakenSec: number;
  result: AttemptResult;
  questions: ResultQuestion[];
}

export interface AttemptSummary {
  _id: string;
  status: "in_progress" | "submitted" | "expired";
  result: AttemptResult | null;
  submittedAt: string | null;
}

export interface AttemptListItem {
  _id: string;
  status: "in_progress" | "submitted" | "expired";
  result: AttemptResult | null;
  submittedAt: string | null;
  startedAt: string | null;
  createdAt: string;
}

export interface TestPaperSummary {
  _id: string;
  subject: string;
  difficulty: "easy" | "mixed" | "hard";
  questionCount: number;
  aiModel: string;
  focusUsed: boolean;
  createdAt: string;
  attemptId: string | null;
  latestAttempt: AttemptSummary | null;
  inProgressAttemptId: string | null;
  bestScore: number | null;
  attemptsCount: number;
  // ARY-188: all attempts for this paper, newest first. Optional so older
  // payloads (and the legacy text-test path) still type-check.
  attempts?: AttemptListItem[];
}
