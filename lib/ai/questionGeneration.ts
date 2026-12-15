import { generateObject } from "ai";
import { z } from "zod";
import { openRouterChatModel, openRouterReasoningOptions } from "./openrouter";
import {
  DIFFICULTIES,
  GeneratedQuestion,
  QUESTION_COUNTS,
  buildGenerationPrompt,
  normalizeOptions,
  questionSchema,
  resolveCorrectIndex,
  validateQuestions,
} from "./questionValidation";

export {
  DIFFICULTIES,
  QUESTION_COUNTS,
  buildGenerationPrompt,
  normalizeOptions,
  resolveCorrectIndex,
  validateQuestions,
};
export type {
  Difficulty,
  GeneratedQuestion,
  QuestionCount,
  RawGeneratedQuestion,
} from "./questionValidation";

export const generateQuestions = async ({
  subject,
  count,
  difficulty,
  focusPrompts = [],
}: {
  subject: string;
  count: number;
  difficulty: (typeof DIFFICULTIES)[number];
  focusPrompts?: string[];
}): Promise<{ questions: GeneratedQuestion[]; aiModel: string }> => {
  const prompt = buildGenerationPrompt({
    subject,
    count,
    difficulty,
    focusPrompts,
  });

  let lastError: unknown = null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const schema = z.object({
        questions: z.array(questionSchema).length(count),
      });
      const response = await generateObject({
        model: openRouterChatModel(),
        schema,
        prompt,
        temperature: 0.2,
        maxRetries: 1,
        providerOptions: openRouterReasoningOptions(false),
      });
      const questions = validateQuestions(response.object.questions, count);
      const aiModel = response.response?.modelId || "openrouter/free";
      return { questions, aiModel };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Question generation failed");
};
