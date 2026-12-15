import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { OPENROUTER_FREE_MODEL } from "./model";

export { OPENROUTER_FREE_MODEL };

export const getOpenRouter = () =>
  createOpenRouter({
    apiKey: process.env.OPEN_ROUTER_API_KEY,
  });

export const openRouterReasoningOptions = (enabled: boolean) => ({
  openrouter: {
    reasoning: {
      enabled,
    },
  },
});

// ARY-188: with web search on, use OpenRouter's `:online` variant of the
// free model, which retrieves live web results and returns url_citation
// annotations (surfaced to the UI as source-url parts when sendSources is
// on). Verified live against openrouter/free:online — it returned real
// citations for a post-cutoff DeepSeek release query.
export const openRouterChatModel = (options?: { webSearch?: boolean }) =>
  getOpenRouter().chat(
    options?.webSearch
      ? `${OPENROUTER_FREE_MODEL}:online`
      : OPENROUTER_FREE_MODEL
  );

export const resolvedModelFromChunk = (
  part: { type: string; response?: { modelId?: string } }
): string | undefined => {
  if (part.type === "finish-step") {
    return part.response?.modelId;
  }
  return undefined;
};
