import mongoose, { Document, Schema } from "mongoose";

export type AttemptStatus = "in_progress" | "submitted" | "expired";

export interface AttemptResult {
  correct: number;
  wrong: number;
  skipped: number;
  score: number;
  maxScore: number;
  accuracy: number;
}

export interface AttemptQuestionResult {
  selected: number | null;
  correctIndex: number;
  verdict: "correct" | "wrong" | "skipped";
}

export interface TestAttemptTypeSchema extends Document {
  paper: mongoose.Types.ObjectId;
  creator: string;
  answers: (number | null)[];
  marked: boolean[];
  status: AttemptStatus;
  startedAt: Date;
  deadlineAt: Date;
  submittedAt?: Date | null;
  durationSec: number;
  timeTakenSec?: number | null;
  result?: AttemptResult | null;
  questions?: AttemptQuestionResult[];
  createdAt: Date;
  updatedAt: Date;
}

const attemptResultSchema = new Schema<AttemptResult>(
  {
    correct: { type: Number, required: true },
    wrong: { type: Number, required: true },
    skipped: { type: Number, required: true },
    score: { type: Number, required: true },
    maxScore: { type: Number, required: true },
    accuracy: { type: Number, required: true },
  },
  { _id: false }
);

const attemptQuestionSchema = new Schema<AttemptQuestionResult>(
  {
    selected: { type: Number, default: null },
    correctIndex: { type: Number, required: true },
    verdict: {
      type: String,
      required: true,
      enum: ["correct", "wrong", "skipped"],
    },
  },
  { _id: false }
);

const testAttemptSchema: Schema<TestAttemptTypeSchema> = new mongoose.Schema(
  {
    paper: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TestPaper",
      required: true,
      index: true,
    },
    creator: { type: String, required: true, index: true },
    answers: { type: [Schema.Types.Mixed], default: [] },
    marked: { type: [Boolean], default: [] },
    status: {
      type: String,
      required: true,
      enum: ["in_progress", "submitted", "expired"],
      default: "in_progress",
    },
    startedAt: { type: Date, required: true },
    deadlineAt: { type: Date, required: true },
    submittedAt: { type: Date, default: null },
    durationSec: { type: Number, required: true },
    timeTakenSec: { type: Number, default: null },
    result: { type: attemptResultSchema, default: null },
    questions: { type: [attemptQuestionSchema], default: undefined },
  },
  { timestamps: true }
);

testAttemptSchema.index({ creator: 1, createdAt: -1 });
testAttemptSchema.index({ paper: 1, creator: 1 });

const TestAttempt =
  mongoose.models.TestAttempt ||
  mongoose.model<TestAttemptTypeSchema>("TestAttempt", testAttemptSchema);

export default TestAttempt;
