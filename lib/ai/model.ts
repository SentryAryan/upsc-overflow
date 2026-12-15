export const OPENROUTER_FREE_MODEL = "openrouter/free";

export type ChatMessageMetadata = {
  modelId?: string;
};

export const resolvedChatModel = (
  message: { metadata?: unknown } | undefined
): string => {
  const metadata = message?.metadata as ChatMessageMetadata | undefined;
  return metadata?.modelId || OPENROUTER_FREE_MODEL;
};
