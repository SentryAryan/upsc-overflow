import {
  convertToModelMessages,
  smoothStream,
  streamText,
  UIMessage,
} from "ai";
import { NextRequest } from "next/server";
import {
  openRouterChatModel,
  openRouterReasoningOptions,
  resolvedModelFromChunk,
} from "@/lib/ai/openrouter";

// Allow streaming responses up to 60 seconds
export const maxDuration = 60;
export const maxOutputTokens = 512;

export async function POST(req: NextRequest) {
  const {
    messages,
    reasoning,
  }: {
    messages: UIMessage[];
    reasoning?: boolean;
  } = await req.json();

  const useReasoning = Boolean(reasoning);

  // Calculate the approximate word count based
  // on the token limit.
  const approximateWords = Math.floor(maxOutputTokens * 0.75);

  const system = `${
    useReasoning ? "/think" : "/no_think"
  } , You are a helpful AI assistant. Please provide a short and concise response, keeping the total length to less than or equal to approximately ${approximateWords} words, this is a strict rule not to cross this word limit, frame answers accordingly, maintaining the response quality and length and balancing them perfectly. If you keep it shorter than limit, that would be even great, also keep in mind you are also generating thinking data words, so adjust accordingly. This ensures you can provide a complete answer without being cut off. Remember you donot have to always give exactly equal to max limit given, you can be much less also`;

  const result = streamText({
    model: openRouterChatModel(),
    messages: convertToModelMessages(messages),
    system,
    maxOutputTokens,
    temperature: 0.3,
    maxRetries: 3,
    providerOptions: openRouterReasoningOptions(useReasoning),
    experimental_transform: smoothStream({
      delayInMs: 50,
      chunking: "word",
    }),
  });

  return result.toUIMessageStreamResponse({
    sendReasoning: useReasoning,
    messageMetadata: ({ part }) => {
      const modelId = resolvedModelFromChunk(part);
      if (!modelId) return undefined;
      return { modelId };
    },
  });
}
