"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion, type Variants } from "framer-motion";
import {
  AlertCircle,
  ArrowUp,
  CalendarCheck,
  Check,
  Clock3,
  Copy,
  HeartPulse,
  LoaderCircle,
  MessageCircleHeart,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

import { requestAIChatReply, type AIChatMessage } from "@/lib/ai/chat-client";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

type Message = AIChatMessage & { id: string };

type Prompt = { label: string; prompt: string; icon: LucideIcon };

const PROMPTS: Prompt[] = [
  {
    label: "Find a doctor",
    prompt: "I need help finding a doctor on CareSync.",
    icon: Stethoscope,
  },
  {
    label: "Health question",
    prompt: "I have a health-related question.",
    icon: MessageCircleHeart,
  },
  {
    label: "How CareSync works",
    prompt: "How does CareSync work?",
    icon: Sparkles,
  },
  {
    label: "Appointment help",
    prompt: "I need help with appointments on CareSync.",
    icon: CalendarCheck,
  },
];

const DEPARTMENTS = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
];

const FEATURES = [
  { label: "Bangla & English", icon: MessageCircleHeart },
  { label: "Department guidance", icon: Stethoscope },
  { label: "Safety-first answers", icon: ShieldCheck },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const MAX_MESSAGE_LENGTH = 2000;
const REPLY_TIMEOUT_MS = 45_000;

const enter: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: EASE },
  },
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

function createMessageId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(
      () => reject(new Error("The reply is taking too long. Please try again.")),
      ms,
    );
    promise.then(resolve, reject).finally(() => window.clearTimeout(timer));
  });
}

function getDepartmentSuggestions(content: string) {
  return DEPARTMENTS.filter((department) =>
    content.toLowerCase().includes(department.slice(0, -1).toLowerCase()),
  );
}

export default function AIAssistantClient({ userName }: { userName: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const busyRef = useRef(false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages, loading, error]);

  useEffect(() => {
    const element = inputRef.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 140)}px`;
  }, [input]);

  const ask = async (conversation: Message[]) => {
    if (busyRef.current) return;

    busyRef.current = true;
    setMessages(conversation);
    setError("");
    setLoading(true);

    try {
      const reply = await withTimeout(
        requestAIChatReply(conversation),
        REPLY_TIMEOUT_MS,
      );

      if (!reply.trim()) {
        throw new Error("The assistant sent an empty reply. Please try again.");
      }

      setMessages([
        ...conversation,
        { id: createMessageId(), role: "assistant", content: reply },
      ]);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  };

  const send = (text: string) => {
    const content = text.trim();
    if (!content || loading || busyRef.current) return false;

    if (content.length > MAX_MESSAGE_LENGTH) {
      notify.warning(
        `Please keep your message within ${MAX_MESSAGE_LENGTH} characters.`,
        { id: "ai-chat-length" },
      );
      return false;
    }

    void ask([
      ...messages,
      { id: createMessageId(), role: "user", content },
    ]);
    return true;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (send(input)) {
      setInput("");
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing &&
      event.keyCode !== 229
    ) {
      event.preventDefault();
      if (send(input)) {
        setInput("");
      }
    }
  };

  const copy = async (message: Message) => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedId(message.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === message.id ? null : current));
      }, 1800);
      notify.success("Reply copied.", { id: "ai-chat-copy", duration: 2200 });
    } catch {
      notify.error("Could not copy the reply.", { id: "ai-chat-copy" });
    }
  };

  const retry = () => {
    if (loading || busyRef.current) return;
    void ask(messages);
  };

  const regenerate = () => {
    if (loading || busyRef.current) return;

    const last = messages[messages.length - 1];
    if (!last || last.role !== "assistant") return;

    const withoutLastReply = messages.slice(0, -1);
    if (
      withoutLastReply.length === 0 ||
      withoutLastReply[withoutLastReply.length - 1].role !== "user"
    ) {
      return;
    }

    void ask(withoutLastReply);
  };

  const newChat = () => {
    if (loading) return;
    setMessages([]);
    setError("");
    setInput("");
    inputRef.current?.focus();
  };

  const lastMessage = messages[messages.length - 1];
  const unanswered = !loading && lastMessage?.role === "user";
  const canSend = input.trim().length > 0 && !loading;
  const hasAssistantMessage = messages.some(
    (message) => message.role === "assistant",
  );
  const nearLimit = input.length >= MAX_MESSAGE_LENGTH - 200;

  return (
    <MotionConfig reducedMotion="user">
      <main className="cs-page-bg flex h-[calc(100dvh-66px)] flex-col text-ink sm:h-[calc(100dvh-68px)]">
        {/* Top bar */}
        <div className="border-b border-line/70 bg-white/70 backdrop-blur-xl">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-ink to-brand text-white shadow-md shadow-brand/20">
                <HeartPulse size={19} />
                <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-white bg-brand-accent" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-sm font-bold tracking-tight text-ink sm:text-base">
                  CareSync AI
                </h1>
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                  <span className="size-1.5 rounded-full bg-success" />
                  Online · health information assistant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {hasAssistantMessage && (
                <button
                  type="button"
                  onClick={regenerate}
                  disabled={loading || lastMessage?.role !== "assistant"}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-surface hover:text-ink focus-visible:ring-[3px] focus-visible:ring-brand/25 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RefreshCw
                    size={14}
                    className={cn(loading && "animate-spin")}
                  />
                  <span className="hidden sm:inline">Regenerate</span>
                </button>
              )}
              <button
                type="button"
                onClick={newChat}
                disabled={loading || messages.length === 0}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-ink px-3 text-xs font-semibold text-white transition hover:bg-brand focus-visible:ring-[3px] focus-visible:ring-brand/25 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus size={14} />
                New chat
              </button>
            </div>
          </div>
        </div>

        {/* Conversation area */}
        <div className="cs-scroll min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8">
          <div className="mx-auto max-w-3xl">
            <AnimatePresence mode="wait" initial={false}>
              {messages.length === 0 ? (
                <motion.div
                  key="empty"
                  variants={stagger}
                  initial="hidden"
                  animate="show"
                  exit={{ opacity: 0, y: -10, transition: { duration: 0.18 } }}
                  className="flex min-h-[calc(100dvh-340px)] flex-col items-center justify-center py-6 text-center"
                >
                  <motion.span
                    variants={enter}
                    className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-white/90 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.12em] text-brand uppercase shadow-sm"
                  >
                    <Sparkles size={13} />
                    AI Health Assistant
                  </motion.span>

                  <motion.h2
                    variants={enter}
                    className="mt-5 text-3xl leading-[1.12] font-extrabold tracking-[-0.035em] text-ink sm:text-[44px]"
                  >
                    Hello,{" "}
                    <span className="bg-gradient-to-r from-brand to-sky-700 bg-clip-text text-transparent">
                      {userName}
                    </span>
                    <br />
                    How can I help you today?
                  </motion.h2>

                  <motion.p
                    variants={enter}
                    className="mt-4 max-w-xl text-sm leading-7 text-ink-soft sm:text-base"
                  >
                    Ask general health questions or get help finding the right
                    department and booking an appointment on CareSync. Reply in
                    Bangla or English.
                  </motion.p>

                  <motion.div
                    variants={enter}
                    className="mt-5 flex flex-wrap justify-center gap-2"
                  >
                    {FEATURES.map(({ label, icon: Icon }) => (
                      <span
                        key={label}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/80 px-3 py-1.5 text-[11px] font-semibold text-ink-soft"
                      >
                        <Icon size={13} className="text-brand" />
                        {label}
                      </span>
                    ))}
                  </motion.div>

                  <motion.div
                    variants={enter}
                    className="mt-8 grid w-full max-w-2xl gap-3 sm:grid-cols-2"
                  >
                    {PROMPTS.map(({ label, prompt, icon: Icon }) => (
                      <motion.button
                        key={label}
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.985 }}
                        onClick={() => send(prompt)}
                        disabled={loading}
                        className="group flex items-center gap-3 rounded-2xl border border-line bg-white/90 p-4 text-left shadow-[0_1px_2px_rgba(11,42,74,0.04)] transition-colors hover:border-brand/40 hover:bg-white focus-visible:ring-[3px] focus-visible:ring-brand/25 focus-visible:outline-none disabled:opacity-50"
                      >
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand transition-colors group-hover:bg-ink group-hover:text-white">
                          <Icon size={18} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-bold text-ink">
                            {label}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-ink-muted">
                            {prompt}
                          </span>
                        </span>
                      </motion.button>
                    ))}
                  </motion.div>

                  <motion.div
                    variants={enter}
                    className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[11px] text-ink-muted"
                  >
                    <span className="font-semibold text-ink-soft">
                      Popular departments:
                    </span>
                    {DEPARTMENTS.map((department) => (
                      <Link
                        key={department}
                        href={`/doctors?specialization=${encodeURIComponent(department)}`}
                        className="rounded-full border border-line bg-white/70 px-2.5 py-1 font-medium transition hover:border-brand/40 hover:text-brand"
                      >
                        {department}
                      </Link>
                    ))}
                  </motion.div>
                </motion.div>
              ) : (
                <motion.div
                  key="chat"
                  role="log"
                  aria-label="Conversation"
                  aria-live="polite"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  {messages.map((message, index) => {
                    const user = message.role === "user";
                    const isLastAssistant =
                      !user && index === messages.length - 1;
                    const suggestions = user
                      ? []
                      : getDepartmentSuggestions(message.content);

                    return (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 14, scale: 0.985 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.3, ease: EASE }}
                        className={cn(
                          "flex items-end gap-2.5",
                          user ? "justify-end" : "justify-start",
                        )}
                      >
                        {!user && (
                          <span
                            aria-hidden="true"
                            className="mb-1 flex size-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-ink to-brand text-white shadow-sm"
                          >
                            <HeartPulse size={15} />
                          </span>
                        )}

                        <div
                          className={cn(
                            "flex max-w-[88%] flex-col sm:max-w-[80%]",
                            user ? "items-end" : "items-start",
                          )}
                        >
                          <span className="sr-only">
                            {user ? "You" : "CareSync AI"}
                          </span>
                          <div
                            className={cn(
                              "rounded-3xl px-4 py-3 text-sm leading-7 break-words whitespace-pre-wrap sm:px-5",
                              user
                                ? "rounded-br-lg bg-gradient-to-br from-ink to-brand text-white shadow-md shadow-brand/15"
                                : "rounded-bl-lg border border-line bg-white text-ink shadow-[0_1px_2px_rgba(11,42,74,0.04),0_14px_30px_-24px_rgba(11,42,74,0.35)]",
                            )}
                          >
                            {message.content}
                          </div>

                          {!user && (
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void copy(message)}
                                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-semibold text-ink-soft transition hover:border-brand/40 hover:text-brand focus-visible:ring-[3px] focus-visible:ring-brand/25 focus-visible:outline-none"
                              >
                                {copiedId === message.id ? (
                                  <Check size={12} className="text-success" />
                                ) : (
                                  <Copy size={12} />
                                )}
                                {copiedId === message.id ? "Copied" : "Copy"}
                              </button>

                              {isLastAssistant && (
                                <button
                                  type="button"
                                  onClick={regenerate}
                                  disabled={loading}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-semibold text-ink-soft transition hover:border-brand/40 hover:text-brand focus-visible:ring-[3px] focus-visible:ring-brand/25 focus-visible:outline-none disabled:opacity-40"
                                >
                                  <RotateCcw size={12} />
                                  Regenerate
                                </button>
                              )}

                              {suggestions.map((department) => (
                                <Link
                                  key={department}
                                  href={`/doctors?specialization=${encodeURIComponent(department)}`}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand-soft px-3 py-1.5 text-[11px] font-semibold text-brand transition hover:bg-brand hover:text-white"
                                >
                                  <Stethoscope size={12} />
                                  {department} specialists
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}

                  {loading && (
                    <motion.div
                      role="status"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-end gap-2.5"
                    >
                      <span
                        aria-hidden="true"
                        className="mb-1 flex size-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-ink to-brand text-white shadow-sm"
                      >
                        <HeartPulse size={15} />
                      </span>
                      <div className="rounded-3xl rounded-bl-lg border border-line bg-white px-4 py-3.5 shadow-sm">
                        <span className="sr-only">
                          CareSync AI is thinking
                        </span>
                        <span className="flex items-center gap-1.5">
                          {[0, 160, 320].map((delay) => (
                            <span
                              key={delay}
                              style={{ animationDelay: `${delay}ms` }}
                              className="size-2 animate-bounce rounded-full bg-brand motion-reduce:animate-none"
                            />
                          ))}
                          <span className="ml-2 text-xs font-medium text-ink-muted">
                            CareSync AI is thinking…
                          </span>
                        </span>
                      </div>
                    </motion.div>
                  )}

                  {(error || unanswered) && !loading && (
                    <motion.div
                      role="alert"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="ml-10 flex flex-col gap-3 rounded-2xl border border-danger/25 bg-rose-50/80 p-4 text-sm text-ink sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="mt-0.5 size-4 shrink-0 text-danger" />
                        <div>
                          <p className="font-semibold text-ink">
                            {error
                              ? "I couldn't complete that reply."
                              : "This message has not received a reply yet."}
                          </p>
                          <p className="mt-0.5 text-xs leading-5 text-ink-soft">
                            {error ||
                              "The connection may have been interrupted. You can retry without retyping."}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={retry}
                        className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl bg-ink px-3.5 text-xs font-semibold text-white transition hover:bg-brand focus-visible:ring-[3px] focus-visible:ring-brand/25 focus-visible:outline-none"
                      >
                        <RefreshCw size={13} />
                        Try again
                      </button>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={endRef} />
          </div>
        </div>

        {/* Composer */}
        <div className="border-t border-line/70 bg-white/80 backdrop-blur-xl">
          <div className="mx-auto max-w-3xl px-4 pt-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] sm:px-6">
            <form
              onSubmit={submit}
              className="rounded-[22px] border border-line bg-white p-2 shadow-[0_18px_44px_-24px_rgba(11,42,74,0.45)] transition focus-within:border-brand/50 focus-within:ring-4 focus-within:ring-brand/10"
            >
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={1}
                  maxLength={MAX_MESSAGE_LENGTH}
                  aria-label="Message CareSync AI"
                  placeholder="Ask CareSync AI… (Shift + Enter for a new line)"
                  className="max-h-[140px] min-h-[44px] min-w-0 flex-1 resize-none bg-transparent px-2.5 py-2.5 text-base leading-6 text-ink outline-none placeholder:text-ink-muted/70 sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={!canSend}
                  aria-label={loading ? "Waiting for reply" : "Send message"}
                  className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-ink to-brand text-white shadow-md shadow-brand/20 transition hover:-translate-y-0.5 focus-visible:ring-[3px] focus-visible:ring-brand/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
                >
                  {loading ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <ArrowUp size={19} />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 px-2.5 pb-1 text-[11px] text-ink-muted">
                <span className="flex items-center gap-1.5">
                  <Clock3 size={11} aria-hidden="true" />
                  Usually replies in a few seconds
                </span>
                {nearLimit && (
                  <span className="tabular-nums">
                    {input.length}/{MAX_MESSAGE_LENGTH}
                  </span>
                )}
              </div>
            </form>

            <p className="mt-2.5 text-center text-[11px] leading-5 text-ink-soft">
              CareSync AI provides general health information and does not
              replace professional medical advice. Emergency? Call{" "}
              <a
                href="tel:999"
                className="font-bold text-ink underline decoration-brand/40 underline-offset-2 hover:text-brand"
              >
                999
              </a>{" "}
              or go to the nearest emergency department.
            </p>
          </div>
        </div>
      </main>
    </MotionConfig>
  );
}
