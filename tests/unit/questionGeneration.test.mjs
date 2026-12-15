import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildGenerationPrompt,
  normalizeOptions,
  validateQuestions,
} from "../../lib/ai/questionValidation.ts";

describe("normalizeOptions", () => {
  it("strips leading option labels", () => {
    assert.deepEqual(normalizeOptions(["A) One", "B. Two", "C: Three", "D - Four"]), [
      "One",
      "Two",
      "Three",
      "Four",
    ]);
  });

  it("rejects empty options after cleanup", () => {
    assert.throws(() => normalizeOptions(["A) ", "B. Two", "Three", "Four"]));
  });
});

describe("validateQuestions", () => {
  const question = {
    prompt: "Which article covers the right to equality?",
    options: ["A) Article 12", "B) Article 14", "C) Article 19", "D) Article 21"],
    correctIndex: 1,
    explanation: "Article 14 guarantees equality before the law.",
  };

  it("rejects a wrong question count", () => {
    assert.throws(() => validateQuestions([question], 10));
  });

  it("normalizes options and trims text", () => {
    const [result] = validateQuestions([question], 1);
    assert.deepEqual(result.options, [
      "Article 12",
      "Article 14",
      "Article 19",
      "Article 21",
    ]);
    assert.equal(result.correctIndex, 1);
  });

  it("rejects a missing explanation", () => {
    assert.throws(() =>
      validateQuestions([{ ...question, explanation: "  " }], 1)
    );
  });
});

describe("buildGenerationPrompt", () => {
  it("includes count, subject, difficulty and focus prompts", () => {
    const prompt = buildGenerationPrompt({
      subject: "polity",
      count: 25,
      difficulty: "hard",
      focusPrompts: ["Missed topic one"],
    });
    assert.match(prompt, /exactly 25/);
    assert.match(prompt, /polity/);
    assert.match(prompt, /hard difficulty/);
    assert.match(prompt, /Missed topic one/);
  });
});
