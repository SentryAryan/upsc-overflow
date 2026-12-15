import { z } from "zod";

export const QUESTION_COUNTS = [10, 25, 50] as const;
export type QuestionCount = (typeof QUESTION_COUNTS)[number];

export const DIFFICULTIES = ["easy", "mixed", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const questionSchema = z.object({
  prompt: z.string().min(5),
  options: z.array(z.string()).length(4),
  correctAnswer: z.string().min(1),
  explanation: z.string().min(1),
});

export const questionsSchema = z.object({
  questions: z.array(questionSchema),
});

export type RawGeneratedQuestion = z.infer<typeof questionSchema>;
export type GeneratedQuestion = {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export const normalizeOptions = (options: string[]): string[] => {
  const normalized = options.map((option) =>
    option.replace(/^\s*[A-Da-d]\s*[).:\-]\s*/, "").trim()
  );
  if (normalized.some((option) => option.length === 0)) {
    throw new Error("Generated options must not be empty");
  }
  return normalized;
};

const optionKey = (value: string): string =>
  value.replace(/^\s*[A-Da-d]\s*[).:\-]\s*/, "").trim().toLowerCase();

export const resolveCorrectIndex = (
  options: string[],
  correctAnswer: string
): number => {
  const raw = correctAnswer.trim();
  if (raw.length === 0) {
    throw new Error("Generated question is missing the correct answer");
  }
  const key = optionKey(raw);
  const byText = options.findIndex((option) => optionKey(option) === key);
  if (byText >= 0) {
    return byText;
  }
  const letter = /^([A-Da-d])$/.exec(raw) || /^([A-Da-d])\s*[).:\-]/.exec(raw);
  if (letter) {
    const index = letter[1].toUpperCase().charCodeAt(0) - 65;
    if (index >= 0 && index < options.length) {
      return index;
    }
  }
  throw new Error(
    `Correct answer "${correctAnswer}" does not match any option`
  );
};

export const validateQuestions = (
  rawQuestions: RawGeneratedQuestion[],
  expectedCount: number
): GeneratedQuestion[] => {
  if (rawQuestions.length !== expectedCount) {
    throw new Error(
      `Expected ${expectedCount} questions, received ${rawQuestions.length}`
    );
  }
  return rawQuestions.map((question) => {
    const prompt = question.prompt.trim();
    if (prompt.length < 5) {
      throw new Error("Generated question prompt is too short");
    }
    const options = normalizeOptions(question.options);
    const uniqueOptions = new Set(options.map((option) => option.toLowerCase()));
    if (uniqueOptions.size !== options.length) {
      throw new Error("Generated question has duplicate options");
    }
    const explanation = question.explanation.trim();
    if (!explanation) {
      throw new Error("Generated question is missing an explanation");
    }
    const correctIndex = resolveCorrectIndex(options, question.correctAnswer);
    return {
      prompt,
      options,
      correctIndex,
      explanation,
    };
  });
};

export const buildGenerationPrompt = ({
  subject,
  count,
  difficulty,
  focusPrompts,
}: {
  subject: string;
  count: number;
  difficulty: Difficulty;
  focusPrompts: string[];
}): string => {
  const difficultyLine =
    difficulty === "mixed"
      ? "Use a mix of easy, medium and hard questions."
      : `Make every question ${difficulty} difficulty.`;
  const focusBlock =
    focusPrompts.length > 0
      ? `\nThe student recently missed these questions. Use them as topics for some of the new questions (do not copy them):\n${focusPrompts
          .map((prompt, index) => `${index + 1}. ${prompt}`)
          .join("\n")}`
      : "";
  return `Create exactly ${count} multiple-choice practice questions for a UPSC exam aspirant on the subject "${subject}". ${difficultyLine}
Return only the structured object. Every question must have:
- prompt: the question text, standalone and unambiguous
- options: exactly 4 unique answer choices, without option labels such as "A)" or "A."
- correctAnswer: the exact text of the one correct option, copied character-for-character from options without its letter label (do not return a letter)
- explanation: a short explanation of why that answer is correct
Each question must have exactly one correct option. Double-check that correctAnswer is the option that the explanation supports.${focusBlock}`;
};
