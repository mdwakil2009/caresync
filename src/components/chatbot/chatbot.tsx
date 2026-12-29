
"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import {
  Activity,
  ArrowDown,
  ArrowUp,
  Bot,
  CalendarDays,
  Check,
  ChevronDown,
  Copy,
  HeartPulse,
  MessageCircle,
  Plus,
  Sparkles,
  Stethoscope,
  X,
} from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

type ChatApiResponse = {
  success?: boolean;
  reply?: string;
  error?: string;
};

const SUGGESTIONS = [
  {
    title: "Find a specialist",
    description: "Find the right doctor for your needs",
    icon: Stethoscope,
    message: "How can I find the right specialist on CareSync?",
  },
  {
    title: "Book an appointment",
    description: "Learn how to book a consultation",
    icon: CalendarDays,
    message: "How can I book an appointment on CareSync?",
  },
  {
    title: "Health guidance",
    description: "Get general health information",
    icon: HeartPulse,
    message: "I need some general health guidance.",
  },
  {
    title: "Ask anything",
    description: "Ask a general question",
    icon: Sparkles,
    message: "Hello! What can you help me with?",
  },
];

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Scroll to latest message
  useEffect(() => {
    scrollRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isLoading]);

  // Focus input when opened
  useEffect(() => {
    if (!isOpen) return;

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 200);

    return () => window.clearTimeout(timer);
  }, [isOpen]);

  // Send message to Gemini API
  const sendMessage = async (text: string) => {
    const content = text.trim();

    if (!content || isLoading) return;

    const userMessage: Message = {
      role: "user",
      content,
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      const data: ChatApiResponse = await response.json();

      if (!response.ok || !data.success || !data.reply) {
        throw new Error(
          data.error || "Unable to get a response. Please try again."
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply!,
        },
      ]);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Submit message
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(input);
  };

  // Enter to send, Shift + Enter for new line
  const handleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage(input);
    }
  };

  // Start a new conversation
  const handleNewChat = () => {
    if (isLoading) return;

    setMessages([]);
    setInput("");
    setError("");
    inputRef.current?.focus();
  };

  // Copy assistant response
  const handleCopy = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      setError("Unable to copy this response.");
    }
  };

  // Retry last failed question
  const handleRetry = () => {
    const lastMessage = messages[messages.length - 1];

    if (lastMessage?.role !== "user" || isLoading) return;

    setMessages((previous) => previous.slice(0, -1));
    setError("");

    void sendMessage(lastMessage.content);
  };

  return (
    <>
      {/* Floating Launcher */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open CareSync AI"
          className="group fixed bottom-6 right-6 z-[100] flex items-center gap-3 rounded-full bg-[#193F5B] py-2.5 pl-4 pr-2.5 text-white shadow-[0_12px_40px_rgba(25,63,91,0.3)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#214e6c] hover:shadow-[0_16px_45px_rgba(25,63,91,0.4)]"
        >
          <span className="text-left">
            <span className="block text-sm font-semibold">
              Ask CareSync AI
            </span>
            <span className="mt-0.5 block text-[10px] text-white/70">
              Your health companion
            </span>
          </span>

          <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#193F5B]">
            <MessageCircle size={21} />
            <span className="absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-400" />
          </span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <section
          aria-label="CareSync AI Chat"
          className="fixed bottom-4 right-4 z-[100] flex h-[min(740px,calc(100dvh-32px))] w-[min(450px,calc(100vw-32px))] flex-col overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-[0_25px_90px_rgba(15,35,55,0.22)] sm:bottom-6 sm:right-6"
        >
          {/* Header */}
          <header className="relative shrink-0 overflow-hidden bg-[#193F5B] px-5 pb-5 pt-5 text-white">
            <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-8 -top-12 h-36 w-36 rounded-full bg-[#378A88]/20" />

            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
                  <Activity size={25} />

                  <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-[3px] border-[#193F5B] bg-emerald-400" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[15px] font-semibold tracking-tight">
                      CareSync AI
                    </h2>

                    <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[9px] font-medium tracking-wide text-white/90">
                      ASSISTANT
                    </span>
                  </div>

                  <p className="mt-1 text-[11px] text-white/65">
                    Here to help you feel informed.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleNewChat}
                  disabled={isLoading}
                  title="New conversation"
                  aria-label="New conversation"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-white/80 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
                >
                  <Plus size={19} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Minimize"
                  aria-label="Minimize chat"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-white/80 transition hover:bg-white/10 hover:text-white"
                >
                  <ChevronDown size={21} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close"
                  aria-label="Close chat"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-white/80 transition hover:bg-white/10 hover:text-white"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            <div className="relative mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.07] px-3 py-2.5">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-[#A8DCD5]" />
                <span className="text-[11px] text-white/85">
                  Bengali · English · Banglish
                </span>
              </div>

              <span className="text-[10px] text-white/50">
                AI powered
              </span>
            </div>
          </header>

          {/* Conversation */}
          <main className="flex-1 overflow-y-auto bg-[#F7F9FB] px-4 py-5 sm:px-5">
            {messages.length === 0 ? (
              <div className="flex min-h-full flex-col">
                {/* Welcome */}
                <div className="mb-7 pt-3">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E7F2F1] text-[#378A88]">
                    <Sparkles size={24} />
                  </div>

                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#378A88]">
                    YOUR AI HEALTH COMPANION
                  </p>

                  <h3 className="max-w-[300px] text-[27px] font-semibold leading-[1.25] tracking-tight text-[#193F5B]">
                    How can I help you today?
                  </h3>

                  <p className="mt-3 max-w-[330px] text-[13px] leading-6 text-slate-500">
                    Ask me about healthcare, finding specialists,
                    booking appointments or anything you would like
                    to understand.
                  </p>
                </div>

                {/* Suggestions */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-slate-400">
                      EXPLORE WHAT I CAN DO
                    </p>

                    <Sparkles size={14} className="text-[#378A88]" />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {SUGGESTIONS.map((item) => {
                      const Icon = item.icon;

                      return (
                        <button
                          key={item.title}
                          type="button"
                          onClick={() => sendMessage(item.message)}
                          disabled={isLoading}
                          className="group rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#378A88]/50 hover:shadow-md disabled:opacity-50"
                        >
                          <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF3F3] text-[#378A88] transition group-hover:bg-[#378A88] group-hover:text-white">
                            <Icon size={18} />
                          </span>

                          <span className="block text-[12px] font-semibold text-[#193F5B]">
                            {item.title}
                          </span>

                          <span className="mt-1 block text-[10px] leading-[1.6] text-slate-400">
                            {item.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-auto pt-6">
                  <p className="text-center text-[10px] leading-5 text-slate-400">
                    Start a conversation by typing your question below.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="pb-2 text-center">
                  <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] text-slate-400">
                    Conversation
                  </span>
                </div>

                {messages.map((message, index) => (
                  <div
                    key={`${index}-${message.role}`}
                    className={`group flex items-end gap-2.5 ${
                      message.role === "user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    {message.role === "assistant" && (
                      <div className="mb-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#193F5B] text-white shadow-sm">
                        <Bot size={17} />
                      </div>
                    )}

                    <div
                      className={`max-w-[84%] ${
                        message.role === "user"
                          ? "items-end"
                          : "items-start"
                      } flex flex-col`}
                    >
                      <div
                        className={`whitespace-pre-wrap break-words rounded-[18px] px-4 py-3 text-[13px] leading-[1.8] ${
                          message.role === "user"
                            ? "rounded-br-md bg-[#193F5B] text-white shadow-sm"
                            : "rounded-bl-md border border-slate-200/80 bg-white text-slate-700 shadow-sm"
                        }`}
                      >
                        {message.content}
                      </div>

                      {message.role === "assistant" && (
                        <button
                          type="button"
                          onClick={() => handleCopy(message.content)}
                          className="mt-1.5 flex items-center gap-1 rounded-md px-2 py-1 text-[10px] text-slate-400 opacity-100 transition hover:bg-slate-100 hover:text-[#193F5B] sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          <Copy size={11} />
                          Copy response
                        </button>
                      )}
                    </div>

                    {message.role === "user" && (
                      <div className="mb-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#DCEBEA] text-[#193F5B]">
                        <Activity size={16} />
                      </div>
                    )}
                  </div>
                ))}

                {/* Typing Indicator */}
                {isLoading && (
                  <div className="flex items-end gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#193F5B] text-white">
                      <Bot size={17} />
                    </div>

                    <div className="rounded-[18px] rounded-bl-md border border-slate-200 bg-white px-4 py-4 shadow-sm">
                      <div className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#378A88]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#378A88] [animation-delay:150ms]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#378A88] [animation-delay:300ms]" />
                        <span className="ml-1 text-[10px] text-slate-400">
                          Thinking...
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Error */}
                {error && (
                  <div className="ml-10 rounded-xl border border-red-100 bg-red-50 p-3">
                    <p className="text-xs leading-5 text-red-600">
                      {error}
                    </p>

                    <button
                      type="button"
                      onClick={handleRetry}
                      disabled={isLoading}
                      className="mt-2 text-xs font-semibold text-red-700 underline underline-offset-2"
                    >
                      Try again
                    </button>
                  </div>
                )}

                <div ref={scrollRef} />
              </div>
            )}
          </main>

          {/* Input */}
          <footer className="shrink-0 border-t border-slate-200/80 bg-white px-4 pb-4 pt-3 sm:px-5">
            {error && messages.length === 0 && (
              <p className="mb-2 text-xs text-red-600">{error}</p>
            )}

            <form onSubmit={handleSubmit}>
              <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-[#F8FAFB] p-2 transition focus-within:border-[#378A88] focus-within:ring-4 focus-within:ring-[#378A88]/10">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Message CareSync AI..."
                  aria-label="Write your message"
                  rows={1}
                  maxLength={2000}
                  disabled={isLoading}
                  className="max-h-28 min-h-[42px] flex-1 resize-none bg-transparent px-2 py-3 text-[13px] leading-5 text-slate-700 outline-none placeholder:text-slate-400 disabled:opacity-50"
                />

                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  aria-label="Send message"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#193F5B] text-white transition hover:bg-[#245574] disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  <ArrowUp size={19} />
                </button>
              </div>
            </form>

            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#378A88]" />
                <span className="text-[10px] text-slate-400">
                  CareSync AI Assistant
                </span>
              </div>

              <p className="text-[10px] text-slate-400">
                AI can make mistakes
              </p>
            </div>

            <p className="mt-2 text-center text-[9px] leading-4 text-slate-400">
              For medical emergencies, contact emergency services.
              This assistant does not replace a doctor.
            </p>
          </footer>
        </section>
      )}
    </>
  );
}
