import { z } from "zod";

export const QUESTION_COUNTS = [10, 25, 50] as const;
export type QuestionCount = (typeof QUESTION_COUNTS)[number];

export const DIFFICULTIES = ["easy", "mixed", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const questionSchema = z.object({
  prompt: z.string().min(5),
  options: z.array(z.string()).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().min(1),
});

export const questionsSchema = z.object({
  questions: z.array(questionSchema),
});

export type GeneratedQuestion = z.infer<typeof questionSchema>;

export const normalizeOptions = (options: string[]): string[] => {
  const normalized = options.map((option) =>
    option.replace(/^\s*[A-Da-d]\s*[).:\-]\s*/, "").trim()
  );
  if (normalized.some((option) => option.length === 0)) {
    throw new Error("Generated options must not be empty");
  }
  return normalized;
};

export const validateQuestions = (
  rawQuestions: GeneratedQuestion[],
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
    const explanation = question.explanation.trim();
    if (!explanation) {
      throw new Error("Generated question is missing an explanation");
    }
    return {
      prompt,
      options,
      correctIndex: question.correctIndex,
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
- options: exactly 4 answer choices, without option labels such as "A)" or "A."
- correctIndex: the index (0-3) of the correct option
- explanation: a short explanation of why that answer is correct
Each question must have exactly one correct option.${focusBlock}`;
};
