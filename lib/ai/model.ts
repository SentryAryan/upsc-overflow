export const OPENROUTER_FREE_MODEL = "openrouter/free";

export type ChatMessageMetadata = {
  modelId?: string;
};

export const chatModelFromMetadata = (
  message: { metadata?: unknown } | undefined
): string | undefined => {
  const metadata = message?.metadata as ChatMessageMetadata | undefined;
  return metadata?.modelId || undefined;
};

export const resolvedChatModel = (
  message: { metadata?: unknown } | undefined
): string => {
  return chatModelFromMetadata(message) || OPENROUTER_FREE_MODEL;
};
