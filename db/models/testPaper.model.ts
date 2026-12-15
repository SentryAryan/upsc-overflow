import mongoose, { Document, Schema } from "mongoose";

export interface TestPaperQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TestPaperTypeSchema extends Document {
  creator: string;
  subject: string;
  difficulty: "easy" | "mixed" | "hard";
  questionCount: number;
  questions: TestPaperQuestion[];
  aiModel: string;
  focusUsed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const testPaperQuestionSchema = new Schema<TestPaperQuestion>(
  {
    prompt: { type: String, required: true, trim: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true, min: 0, max: 3 },
    explanation: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const testPaperSchema: Schema<TestPaperTypeSchema> = new mongoose.Schema(
  {
    creator: { type: String, required: true, index: true },
    subject: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      required: true,
      enum: ["easy", "mixed", "hard"],
    },
    questionCount: { type: Number, required: true },
    questions: { type: [testPaperQuestionSchema], required: true },
    aiModel: { type: String, required: true },
    focusUsed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const TestPaper =
  mongoose.models.TestPaper ||
  mongoose.model<TestPaperTypeSchema>("TestPaper", testPaperSchema);

export default TestPaper;
