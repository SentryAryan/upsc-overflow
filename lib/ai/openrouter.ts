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

export const openRouterChatModel = () =>
  getOpenRouter().chat(OPENROUTER_FREE_MODEL);

export const resolvedModelFromChunk = (
  part: { type: string; response?: { modelId?: string } }
): string | undefined => {
  if (part.type === "finish-step") {
    return part.response?.modelId;
  }
  return undefined;
};
