"use client";

// ARY-188: /chat is now the single canonical chat page. It merges the old
// /chat stored-tabs behaviour (tabs in Mongo via createChatTab/getAllTabs/
// getMessagesByChatTabId/storeChat/updateChatTabName, persisted on reply and
// restored on load — no data migration) with the old /chatbot ai-elements
// UI (Conversation/Message/PromptInput, Sources + Reasoning rendering,
// copy/retry actions, resolved-model slug). Attachments are intentionally
// omitted: file parts were never verified end-to-end against the routed
// openrouter/free models, so no broken control is shipped. The Search
// toggle is wired to a real backend flag (see app/api/chat/route.ts).

import { Action, Actions } from "@/components/ai-elements/actions";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Loader } from "@/components/ai-elements/loader";
import { Message, MessageContent } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputBody,
  PromptInputButton,
  type PromptInputMessage,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import { Reasoning, ReasoningContent, ReasoningTrigger } from "@/components/ai-elements/reasoning";
import { Response } from "@/components/ai-elements/response";
import {
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from "@/components/ai-elements/sources";
import PulsatingLoader from "@/components/Loaders/PulsatingLoader";
import ChatMenu from "@/components/Menu/chat/ChatMenu";
import { Sidebar, SidebarBody } from "@/components/ui/aceternity/sidebar";
import { Button } from "@/components/ui/button";
import { ProgressWithLabel } from "@/components/ui/progress-bar";
import { chatModelFromMetadata, resolvedChatModel } from "@/lib/ai/model";
import { cn } from "@/lib/utils";
import { ChatTypeSchema } from "@/db/models/chat.model";
import { ChatTabTypeSchema } from "@/db/models/chatTab.model";
import { UIMessage, useChat } from "@ai-sdk/react";
import { useUser } from "@clerk/nextjs";
import axios from "axios";
import { motion } from "framer-motion";
import {
  Ban,
  Brain,
  CopyIcon,
  GlobeIcon,
  MessageCircleMore,
  Plus,
  RefreshCcwIcon,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import useSound from "use-sound";

export type UseChatReturn = ReturnType<typeof useChat>;
export type UseChatStatus = UseChatReturn["status"];
export const maxInputTokens = 512;

type ChatProps = {
  selectedChatTab: ChatTabTypeSchema | null;
  setChatTabs: React.Dispatch<React.SetStateAction<ChatTabTypeSchema[]>>;
  setSelectedChatTab: React.Dispatch<
    React.SetStateAction<ChatTabTypeSchema | null>
  >;
  messages: UseChatReturn["messages"];
  sendMessage: UseChatReturn["sendMessage"];
  regenerate: UseChatReturn["regenerate"];
  stop: UseChatReturn["stop"];
  status: UseChatReturn["status"];
  setMessages: UseChatReturn["setMessages"];
  error: UseChatReturn["error"];
  chatTabs: ChatTabTypeSchema[];
  handleNewChatCreate: () => Promise<void>;
  chatTabsLoading: boolean;
  chatTabsLength: number;
  limit: number;
  totalChatTabs: number;
  fetchChatTabs: () => Promise<void>;
};

interface MessageWithAiModel {
  message: UIMessage;
  ai_model: string;
}

const suggestions = [
  "How does AI work?",
  "Are black holes real?",
  'How many rs are in word "strawberry?"',
  "What is the meaning of life?",
  "Explain quantum entanglement?",
  "What is the capital of INDIA?",
  "Explain the usage of AI in the future?",
  "What is hyperelasticity?",
];

const limit = 5;

export default function ChatPage() {
  const [open, setOpen] = useState(false);
  const [chatTabs, setChatTabs] = useState<ChatTabTypeSchema[]>([]);
  const [selectedChatTab, setSelectedChatTab] =
    useState<ChatTabTypeSchema | null>(null);
  const { messages, sendMessage, regenerate, stop, status, setMessages, error } =
    useChat();
  const [chatTabsLoading, setChatTabsLoading] = useState<boolean>(true);
  const [totalChatTabs, setTotalChatTabs] = useState<number>(0);

  const fetchChatTabs = async () => {
    try {
      setChatTabsLoading(true);
      if (chatTabs.length > totalChatTabs) {
        toast.error("No more chat tabs to load");
        return;
      }
      const response = await axios.get(
        `/api/chat/getAllTabs?chatTabsLength=${chatTabs.length}&limit=${limit}`
      );
      setChatTabs(response.data.data);
      if (chatTabs.length === 0) {
        setSelectedChatTab(response.data.data[0]);
      }
    } catch (error: any) {
      console.log(error?.response?.data?.message);
      if (error?.response?.data?.errors?.includes("No chat tabs found")) {
        const response = await axios.post(
          `/api/chat/createChatTab?chatTabsLength=${chatTabs.length}`,
          {
            name: "New Chat Tab",
          }
        );
        fetchTotalChatTabs();
        setChatTabs(response.data.data);
        setSelectedChatTab(response.data.data[0]);
      }
    } finally {
      setChatTabsLoading(false);
    }
  };

  const handleNewChatCreate = async () => {
    try {
      setChatTabsLoading(true);
      const response = await axios.post(
        `/api/chat/createChatTab?chatTabsLength=${chatTabs.length}`,
        {
          name: "New Chat Tab",
        }
      );
      fetchTotalChatTabs();
      setChatTabs(response.data.data);
      setSelectedChatTab(response.data.data[0]);
    } catch (error: any) {
      console.log(error?.response?.data?.message);
    } finally {
      setChatTabsLoading(false);
    }
  };

  const fetchTotalChatTabs = async () => {
    try {
      const response = await axios.get(`/api/chat/getTotalChatTabs`);
      setTotalChatTabs(response.data.data);
    } catch (error: any) {
      console.log(error?.response?.data?.message);
    }
  };

  useEffect(() => {
    fetchTotalChatTabs();
    fetchChatTabs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (error) {
      toast.error("Error fetching chat tabs");
    }
  }, [error]);

  return (
    <div className="w-full flex flex-col gap-4 items-center">
      <div className="flex items-center justify-center gap-4 text-card-foreground mt-6 md:mt-2">
        <span className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-accent text-primary border border-border card-shadow-no-hover">
          <Brain className="w-4 h-4 sm:w-5 sm:h-5" />
        </span>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground text-center">
          Ask AI
        </h1>
      </div>

      <div
        className={cn(
          "rounded-lg flex flex-col md:flex-row w-full flex-1 mx-auto overflow-hidden shadow-mode",
          "h-[calc(100dvh-10rem)] min-h-[540px] border-2 border-border bg-background"
        )}
      >
        <Sidebar open={open} setOpen={setOpen}>
          <SidebarBody className="justify-between gap-10 bg-transparent h-full min-h-0 rounded-lg">
            <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden gap-4 h-full">
              {open ? <Logo /> : <LogoIcon />}

              {open ? (
                <Button
                  onClick={handleNewChatCreate}
                  variant="outline"
                  disabled={status === "streaming" || status === "submitted"}
                >
                  <Plus className="w-5 h-5" /> New Chat
                </Button>
              ) : (
                <span>
                  <Plus className="w-5 h-5" />
                </span>
              )}

              {open && chatTabs.length < totalChatTabs ? (
                <Button
                  onClick={() => {
                    fetchChatTabs();
                  }}
                  variant="outline"
                  disabled={status === "streaming" || status === "submitted"}
                >
                  <Plus className="w-5 h-5" /> Fetch More
                </Button>
              ) : (
                chatTabs.length < totalChatTabs && (
                  <span>
                    <Plus className="w-5 h-5" />
                  </span>
                )
              )}

              {chatTabsLoading && (
                <div className="mt-8 w-full flex flex-col items-center justify-center py-4">
                  <PulsatingLoader />
                </div>
              )}

              {chatTabs.length > 0 && (
                <div className="mt-8 flex flex-col gap-4 w-full">
                  {chatTabs.map((chatTab: ChatTabTypeSchema) => {
                    const name =
                      chatTab.name.length > 15
                        ? `${chatTab.name.slice(0, 15)}...`
                        : chatTab.name;
                    return open ? (
                      <div
                        key={chatTab?._id?.toString() as string}
                        className="w-full flex justify-center px-1"
                      >
                        <span
                          onClick={() => {
                            if (status === "ready") {
                              setSelectedChatTab(chatTab);
                            }
                          }}
                          className={cn(
                            "w-[95%] py-2 px-4 flex justify-start items-center gap-2 rounded-full hover:bg-muted hover:text-primary cursor-pointer transition-all ease-in-out duration-300 border-2 border-border",
                            selectedChatTab?._id?.toString() ===
                              chatTab?._id?.toString() &&
                              "bg-muted shadow-md border-primary text-primary"
                          )}
                        >
                          <MessageCircleMore width={20} height={20} />
                          {name}
                        </span>
                      </div>
                    ) : (
                      <span
                        key={chatTab?._id?.toString() as string}
                        className={cn(
                          "rounded-full flex flex-col items-center justify-center gap-2",
                          selectedChatTab?._id?.toString() ===
                            chatTab?._id?.toString() && "text-primary"
                        )}
                      >
                        <MessageCircleMore width={20} height={20} />
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </SidebarBody>
        </Sidebar>

        <Chat
          selectedChatTab={selectedChatTab}
          setChatTabs={setChatTabs}
          setSelectedChatTab={setSelectedChatTab}
          messages={messages}
          sendMessage={sendMessage}
          regenerate={regenerate}
          stop={stop}
          status={status}
          setMessages={setMessages}
          error={error}
          chatTabs={chatTabs}
          handleNewChatCreate={handleNewChatCreate}
          chatTabsLoading={chatTabsLoading}
          chatTabsLength={chatTabs.length}
          limit={limit}
          totalChatTabs={totalChatTabs}
          fetchChatTabs={fetchChatTabs}
        />
      </div>
    </div>
  );
}

function Chat({
  selectedChatTab,
  setChatTabs,
  setSelectedChatTab,
  messages,
  sendMessage,
  regenerate,
  stop,
  status,
  setMessages,
  chatTabs,
  handleNewChatCreate,
  chatTabsLoading,
  totalChatTabs,
  fetchChatTabs,
}: ChatProps) {
  const { user } = useUser();
  const [input, setInput] = useState("");
  const [reasoning, setReasoning] = useState<boolean>(false);
  const [webSearch, setWebSearch] = useState<boolean>(false);
  const [play] = useSound("/sounds/chat-completed-sound.mp3");
  const maxInputWords = useMemo(() => {
    return Math.floor(maxInputTokens * 0.75);
  }, [maxInputTokens]);
  const currentWordsCount = useMemo(() => {
    return input.trim().length > 0 ? input.trim().split(" ").length : 0;
  }, [input]);
  const isInputValid = useMemo(() => {
    return currentWordsCount <= maxInputWords;
  }, [currentWordsCount, maxInputWords]);
  const [isMessagesLoading, setIsMessagesLoading] = useState<boolean>(true);
  const [initialRender, setInitialRender] = useState<boolean>(true);
  const [chats, setChats] = useState<MessageWithAiModel[]>([]);

  const handlePromptSubmit = (message: PromptInputMessage) => {
    const text = (message.text ?? input).trim();
    if (!text) return;
    if (status !== "ready" && status !== "error") return;
    if (messages.length >= 10) {
      toast.error(
        "You can only have 10 messages in a chat tab for better performance, please create a new chat tab."
      );
      return;
    }
    if (!isInputValid) {
      toast.error(
        `You can only send up to ${maxInputWords} words, please reduce your message length.`
      );
      return;
    }
    sendMessage({ text }, { body: { reasoning, webSearch } });
    setInput("");
  };

  // Persist the finished user+assistant pair for the selected tab and
  // name the tab from the first message (behaviour carried over from the
  // pre-merge /chat page).
  const handleStoreChat = async () => {
    try {
      if (status === "ready") {
        play();
      }
      if (
        status === "streaming" &&
        messages.length >= 2 &&
        messages[messages.length - 1]?.role === "assistant"
      ) {
        const liveModel = resolvedChatModel(messages[messages.length - 1]);
        setChats((curr) => {
          const withoutPair = curr.filter(
            (chat) =>
              chat.message.id !== messages[messages.length - 2]?.id &&
              chat.message.id !== messages[messages.length - 1]?.id
          );
          return [
            ...withoutPair,
            {
              message: messages[messages.length - 2],
              ai_model: liveModel,
            },
            {
              message: messages[messages.length - 1],
              ai_model: liveModel,
            },
          ];
        });
      }
      if (
        status === "ready" &&
        messages.length >= 2 &&
        messages[messages.length - 1]?.role === "assistant" &&
        !initialRender
      ) {
        const finalModel = resolvedChatModel(messages[messages.length - 1]);
        setChats((curr) =>
          curr.map((chat) =>
            chat.message.id === messages[messages.length - 1]?.id
              ? { ...chat, ai_model: finalModel }
              : chat
          )
        );
        await axios.post("/api/chat/storeChat", {
          chatTab: selectedChatTab?._id?.toString() as string,
          message: messages[messages.length - 2],
          ai_model: finalModel,
        });
        await axios.post("/api/chat/storeChat", {
          chatTab: selectedChatTab?._id?.toString() as string,
          message: messages[messages.length - 1],
          ai_model: resolvedChatModel(messages[messages.length - 1]),
        });
        const name = messages[0].parts.filter((part) => part.type === "text")[0]
          ?.text;
        if (messages.length === 2 && name) {
          const response = await axios.patch("/api/chat/updateChatTabName", {
            id: selectedChatTab?._id?.toString() as string,
            name,
          });
          setChatTabs((curr: ChatTabTypeSchema[]) =>
            curr.map((chatTab: ChatTabTypeSchema) =>
              chatTab._id?.toString() === response.data.data._id?.toString()
                ? (response.data.data as ChatTabTypeSchema)
                : (chatTab as ChatTabTypeSchema)
            )
          );
        }
      }
    } catch (error: any) {
      console.log(error?.response?.data?.message);
    }
  };

  const handleGetCurrentMessagesByChatTabId = async () => {
    try {
      if (!selectedChatTab) {
        setIsMessagesLoading(false);
        return;
      }
      setIsMessagesLoading(true);
      const response = await axios.get(
        `/api/chat/getMessagesByChatTabId?chatTab=${
          selectedChatTab?._id?.toString() as string
        }`
      );
      setMessages(
        response.data.data.map((chat: ChatTypeSchema) => chat.message)
      );
      setChats(
        response.data.data.map((chat: ChatTypeSchema) => ({
          message: chat.message,
          ai_model: chat.ai_model,
        }))
      );
    } catch (error: any) {
      console.log(error?.response?.data?.message);
      setMessages([]);
    } finally {
      setIsMessagesLoading(false);
    }
  };

  useEffect(() => {
    handleStoreChat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  useEffect(() => {
    if (!initialRender) {
      handleGetCurrentMessagesByChatTabId();
    } else {
      setIsMessagesLoading(false);
    }
    setInitialRender(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChatTab]);

  const lastMessageId = messages[messages.length - 1]?.id;

  return (
    <div className="flex flex-col flex-1 min-w-0 min-h-0">
      <div className="flex-1 min-h-0 p-4 md:p-6">
        {isMessagesLoading ? (
          <div className="w-full h-full flex flex-col items-center justify-center py-4">
            <PulsatingLoader />
          </div>
        ) : (
          <Conversation className="h-full w-full">
            <ConversationContent>
              {messages.length === 0 && input.trim() === "" && (
                <div className="w-full flex flex-col items-center justify-center py-4">
                  <div className="flex flex-col items-center">
                    {user?.imageUrl ? (
                      <Image
                        src={user?.imageUrl}
                        alt="User"
                        width={56}
                        height={56}
                        className="rounded-full ring-2 ring-primary/20 shadow-sm"
                      />
                    ) : (
                      <User className="w-12 h-12" />
                    )}
                    <p className="mt-3 text-xl md:text-2xl font-bold text-center">
                      How can I help you, {user?.fullName || "User"}?
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground text-center">
                      Try one of these questions to get started
                    </p>
                  </div>
                  <div className="mt-6 flex flex-col gap-2 max-w-2xl w-full">
                    {suggestions.map((s: string) => (
                      <Button
                        key={s}
                        type="button"
                        variant="outline"
                        onClick={() => setInput(s)}
                        className="w-full h-auto justify-start whitespace-normal text-left px-4 py-3"
                      >
                        {s}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((message) => {
                const sourceParts = message.parts.filter(
                  (part) => part.type === "source-url"
                );
                const messageModel =
                  message.role === "assistant"
                    ? chatModelFromMetadata(message) ||
                      chats.find((chat) => chat.message.id === message.id)
                        ?.ai_model ||
                      resolvedChatModel(message)
                    : undefined;
                const isLastAssistant =
                  message.role === "assistant" && message.id === lastMessageId;
                return (
                  <div key={message.id}>
                    {message.role === "assistant" &&
                      sourceParts.length > 0 && (
                        <Sources>
                          <SourcesTrigger count={sourceParts.length} />
                          {sourceParts.map((part, i) => (
                            <SourcesContent key={`${message.id}-${i}`}>
                              <Source
                                key={`${message.id}-${i}`}
                                href={(part as any).url}
                                title={(part as any).url}
                              />
                            </SourcesContent>
                          ))}
                        </Sources>
                      )}
                    {message.parts.map((part, i) => {
                      if (part.type === "reasoning") {
                        if (!part.text.trim()) return null;
                        return (
                          <Reasoning
                            key={`${message.id}-${i}`}
                            className="w-full"
                            isStreaming={
                              status === "streaming" &&
                              message.id === lastMessageId &&
                              i === message.parts.length - 1
                            }
                          >
                            <ReasoningTrigger />
                            <ReasoningContent>{part.text}</ReasoningContent>
                          </Reasoning>
                        );
                      }
                      if (part.type !== "text") return null;
                      return (
                        <React.Fragment key={`${message.id}-${i}`}>
                          <Message from={message.role}>
                            <MessageContent
                              className={
                                message.role === "user"
                                  ? "bg-primary text-primary-foreground"
                                  : "text-foreground bg-card border border-border"
                              }
                            >
                              <Response>{part.text}</Response>
                              {message.role === "assistant" && messageModel && (
                                <span
                                  className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground mt-1 block"
                                  title="Resolved OpenRouter model that served this reply"
                                >
                                  Served by {messageModel}
                                </span>
                              )}
                            </MessageContent>
                          </Message>
                          {isLastAssistant && status === "ready" && (
                            <Actions className="mt-2">
                              <Action
                                onClick={() => regenerate()}
                                label="Retry"
                              >
                                <RefreshCcwIcon className="size-3" />
                              </Action>
                              <Action
                                onClick={() =>
                                  navigator.clipboard.writeText(part.text)
                                }
                                label="Copy"
                              >
                                <CopyIcon className="size-3" />
                              </Action>
                            </Actions>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                );
              })}
              {status === "submitted" && <Loader />}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>
        )}
      </div>

      <div className="px-4 pb-4 flex flex-col gap-3">
        <PromptInput onSubmit={handlePromptSubmit} className="w-full">
          <PromptInputBody>
            <PromptInputTextarea
              onChange={(e) => setInput(e.target.value)}
              value={input}
              placeholder="Type your message..."
            />
          </PromptInputBody>
          <PromptInputToolbar>
            <PromptInputTools>
              <PromptInputButton
                variant={webSearch ? "default" : "ghost"}
                onClick={() => setWebSearch((current) => !current)}
                title="Answer from live web results and show sources"
              >
                <GlobeIcon size={16} />
                <span>Search</span>
              </PromptInputButton>
              <PromptInputButton
                variant={reasoning ? "default" : "ghost"}
                onClick={() => setReasoning((current) => !current)}
                title="Show the model's reasoning"
              >
                <Brain size={16} />
                <span>Think</span>
              </PromptInputButton>
            </PromptInputTools>
            <PromptInputSubmit
              disabled={
                !input.trim() ||
                status === "streaming" ||
                status === "submitted"
              }
              status={status}
            />
          </PromptInputToolbar>
        </PromptInput>

        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="w-full sm:w-64">
            <ProgressWithLabel
              value={(currentWordsCount / maxInputWords) * 100}
              colorFrom="bg-primary"
              label="Words Count"
              colorTo="bg-primary/90"
              className="w-full"
              duration={1500}
              delay={150}
              currentWordsCount={currentWordsCount}
              maxInputWords={maxInputWords}
            />
            {webSearch && (
              <p className="text-xs text-muted-foreground mt-1">
                Search on: answers use live web results with sources.
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="w-44">
              <ChatMenu
                chatTabs={chatTabs}
                setSelectedChatTab={setSelectedChatTab}
                selectedChatTab={selectedChatTab}
                handleNewChatCreate={handleNewChatCreate}
                chatTabsLoading={chatTabsLoading}
                status={status}
                totalChatTabs={totalChatTabs}
                fetchChatTabs={fetchChatTabs}
              />
            </div>
            {(status === "submitted" || status === "streaming") && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => stop()}
                className="border-destructive text-destructive hover:bg-destructive/10"
                title="Stop generating"
              >
                <Ban className="h-5 w-5" />
                <span className="sr-only">Stop</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export const Logo = () => {
  return (
    <Link
      href="#"
      className="font-normal flex space-x-2 items-center text-sm text-black dark:text-white py-1 relative z-20"
    >
      <div className="h-5 w-6 bg-black dark:bg-white rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-medium text-black dark:text-white whitespace-pre"
      >
        Acet Labs
      </motion.span>
    </Link>
  );
};

export const LogoIcon = () => {
  return (
    <Link
      href="#"
      className="font-normal flex space-x-2 items-center text-sm text-black dark:text-white py-1 relative z-20"
    >
      <div className="h-5 w-6 bg-black dark:bg-white rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
    </Link>
  );
};
