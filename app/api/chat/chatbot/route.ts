import { streamText, UIMessage, convertToModelMessages } from "ai";
import {
  openRouterChatModel,
  openRouterReasoningOptions,
  resolvedModelFromChunk,
} from "@/lib/ai/openrouter";

export const maxDuration = 60;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: openRouterChatModel(),
    messages: convertToModelMessages(messages),
    system:
      "You are a helpful assistant that can answer questions and help with tasks",
    maxRetries: 2,
    providerOptions: openRouterReasoningOptions(false),
  });

  return result.toUIMessageStreamResponse({
    sendSources: true,
    sendReasoning: true,
    messageMetadata: ({ part }) => {
      const modelId = resolvedModelFromChunk(part);
      if (!modelId) return undefined;
      return { modelId };
    },
  });
}
