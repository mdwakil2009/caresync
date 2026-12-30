"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CalendarCheck,
  Check,
  ChevronRight,
  Clock3,
  Copy,
  HeartPulse,
  LoaderCircle,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Stethoscope,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";

import {
  requestAIChatReply,
  type AIChatMessage,
} from "@/lib/ai/chat-client";
import { notify } from "@/lib/toast";

type ChatMessage = AIChatMessage & { id: string };

type Topic = { label: string; prompt: string; icon: LucideIcon };

const STORAGE_KEY = "caresync:global-chat:v1";
const TEASER_KEY = "caresync:global-chat:teaser-dismissed";
const MAX_MESSAGE_LENGTH = 2000;
const MAX_STORED_MESSAGES = 60;
const REPLY_TIMEOUT_MS = 45_000;
const ROTATE_MS = 3500;

const TOPICS: Topic[] = [
  { label: "Booking", prompt: "How do I book an appointment?", icon: CalendarCheck },
  { label: "Services", prompt: "What services does CareSync offer?", icon: Stethoscope },
  { label: "Timing", prompt: "How can I check a doctor's available hours?", icon: Clock3 },
  { label: "Fees", prompt: "How much is a consultation fee?", icon: Wallet },
];

const ROTATING_QUESTIONS = [
  "How do I book an appointment?",
  "Which doctor should I see?",
  "How much is a consultation fee?",
  "When are doctors available?",
  "Can I reschedule my appointment?",
  "What services does CareSync offer?",
  "How does CareSync work?",
  "I have a health-related question.",
];

const EASE = [0.22, 1, 0.36, 1] as const;

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1";

function createMessageId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function isStoredMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    (item.role === "user" || item.role === "assistant") &&
    typeof item.content === "string" &&
    item.content.trim().length > 0
  );
}

function loadStoredMessages(): ChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(
      window.sessionStorage.getItem(STORAGE_KEY) ?? "[]"
    );
    return Array.isArray(parsed)
      ? parsed.filter(isStoredMessage).slice(-MAX_STORED_MESSAGES)
      : [];
  } catch {
    return [];
  }
}

// Only auto-focus with a mouse/trackpad, so phones don't pop the keyboard.
function hasFinePointer(): boolean {
  return window.matchMedia("(pointer: fine)").matches;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(
      () => reject(new Error("The reply is taking too long. Please try again.")),
      ms
    );
    promise.then(resolve, reject).finally(() => window.clearTimeout(timer));
  });
}

/** Keeps the panel above the on-screen keyboard on small screens. */
function useKeyboardOffset(active: boolean): CSSProperties | undefined {
  const [style, setStyle] = useState<CSSProperties>();

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!active || !viewport) return;

    const update = () => {
      const hidden = window.innerHeight - viewport.height - viewport.offsetTop;
      const keyboardOpen =
        window.innerWidth < 640 && viewport.scale < 1.05 && hidden > 80;

      setStyle(
        keyboardOpen
          ? { bottom: hidden + 8, height: viewport.height - 16 }
          : undefined
      );
    };

    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);

    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      setStyle(undefined);
    };
  }, [active]);

  return style;
}

export default function Chatbot() {
  const pathname = usePathname();

  // Hide floating chatbot on /doctors (including trailing slash & nested routes)
  // and on the dedicated /ai-assistant page.
  const normalizedPath = (pathname ?? "").toLowerCase();

  const isDoctorsPage =
    normalizedPath === "/doctors" ||
    normalizedPath.startsWith("/doctors/");

  const isAIAssistantPage =
    normalizedPath === "/ai-assistant" ||
    normalizedPath.startsWith("/ai-assistant/");

  const hiddenOnPage = isDoctorsPage || isAIAssistantPage;

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(loadStoredMessages);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [hint, setHint] = useState("");
  const [showTeaser, setShowTeaser] = useState(false);
  const [showJump, setShowJump] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [wasHidden, setWasHidden] = useState(hiddenOnPage);

  // Close the window and clear the teaser when navigating onto a hidden route.
  if (wasHidden !== hiddenOnPage) {
    setWasHidden(hiddenOnPage);
    if (hiddenOnPage) {
      setIsOpen(false);
      setShowTeaser(false);
    }
  }

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const busyRef = useRef(false); // blocks double submits before re-render
  const wasOpenRef = useRef(false);

  const keyboardStyle = useKeyboardOffset(isOpen && !hiddenOnPage);

  useEffect(() => {
    try {
      if (messages.length === 0) {
        window.sessionStorage.removeItem(STORAGE_KEY);
      } else {
        window.sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(messages.slice(-MAX_STORED_MESSAGES))
        );
      }
    } catch {
      // Storage may be disabled; the in-memory chat still works.
    }
  }, [messages]);

  // Show the rotating teaser a moment after the page loads.
  useEffect(() => {
    if (hiddenOnPage) return;
    try {
      if (window.sessionStorage.getItem(TEASER_KEY)) return;
    } catch {
      // Ignore storage errors.
    }
    const timer = window.setTimeout(() => setShowTeaser(true), 1800);
    return () => window.clearTimeout(timer);
  }, [hiddenOnPage]);

  const dismissTeaser = () => {
    setShowTeaser(false);
    try {
      window.sessionStorage.setItem(TEASER_KEY, "1");
    } catch {
      // Ignore storage errors.
    }
  };

  const scrollToLatest = useCallback((smooth: boolean) => {
    const box = scrollRef.current;
    if (!box) return;
    box.scrollTo({ top: box.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }, []);

  // Auto-scroll. A long reply is shown from its first line, not its last.
  useEffect(() => {
    const box = scrollRef.current;
    if (!isOpen || !box || messages.length === 0) return;

    const frame = window.requestAnimationFrame(() => {
      const last = messages[messages.length - 1];
      const bubbles = box.querySelectorAll<HTMLElement>("[data-message]");
      const lastBubble = bubbles[bubbles.length - 1];

      if (last.role === "assistant" && !isLoading && !error && lastBubble) {
        box.scrollTo({ top: lastBubble.offsetTop - 12, behavior: "smooth" });
      } else {
        scrollToLatest(true);
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, messages, isLoading, error, scrollToLatest]);

  useEffect(() => {
    if (hiddenOnPage) {
      wasOpenRef.current = false;
      return;
    }
    if (!isOpen) {
      // Return keyboard focus to the launcher after closing.
      if (wasOpenRef.current) launcherRef.current?.focus({ preventScroll: true });
      wasOpenRef.current = false;
      return;
    }

    wasOpenRef.current = true;
    const timer = window.setTimeout(() => {
      if (hasFinePointer()) inputRef.current?.focus({ preventScroll: true });
    }, 200);

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      // Escape also cancels Bangla/IME composition; don't close then.
      if (event.key === "Escape" && !event.isComposing) setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, hiddenOnPage]);

  // Resize the composer to fit its text (also restores a draft on reopen).
  const fitTextarea = useCallback(() => {
    const element = inputRef.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 96)}px`;
  }, []);

  useEffect(fitTextarea, [input, isOpen, fitTextarea]);

  const requestReply = useCallback(async (conversation: ChatMessage[]) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setError("");
    setIsLoading(true);

    try {
      const reply = await withTimeout(
        requestAIChatReply(conversation),
        REPLY_TIMEOUT_MS
      );
      if (!reply?.trim()) {
        throw new Error("The assistant sent an empty reply. Please try again.");
      }
      setMessages((previous) => [
        ...previous,
        { id: createMessageId(), role: "assistant", content: reply },
      ]);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      busyRef.current = false;
      setIsLoading(false);
    }
  }, []);

  /** Returns true when the message was accepted. */
  const sendMessage = (rawText: string): boolean => {
    const content = rawText.trim();

    if (!content) {
      setHint("Please type a message first.");
      return false;
    }
    if (content.length > MAX_MESSAGE_LENGTH) {
      setHint(`Please keep your message within ${MAX_MESSAGE_LENGTH} characters.`);
      return false;
    }
    if (busyRef.current) {
      setHint("Please wait for the current reply.");
      return false;
    }

    const conversation: ChatMessage[] = [
      ...messages,
      { id: createMessageId(), role: "user", content },
    ];

    setMessages(conversation);
    setHint("");
    void requestReply(conversation);
    return true;
  };

  const submitDraft = () => {
    if (sendMessage(input)) setInput("");
    inputRef.current?.focus({ preventScroll: true });
  };

  // Quick questions never erase what the user is typing.
  const askQuestion = (question: string) => {
    if (sendMessage(question) && hasFinePointer()) {
      inputRef.current?.focus({ preventScroll: true });
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitDraft();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing &&
      event.keyCode !== 229
    ) {
      event.preventDefault();
      submitDraft();
    }
  };

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setInput(event.target.value);
    setHint("");
  };

  const handleNewChat = () => {
    if (isLoading) return;
    setMessages([]);
    setInput("");
    setError("");
    setHint("");
    setShowJump(false);
    setCopiedId(null);
    inputRef.current?.focus({ preventScroll: true });
  };

  const copyMessage = (message: ChatMessage) => {
    navigator.clipboard.writeText(message.content).then(
      () => {
        setCopiedId(message.id);
        window.setTimeout(() => {
          setCopiedId((current) =>
            current === message.id ? null : current
          );
        }, 1800);
        notify.success("Reply copied.", {
          id: "global-chat-copy",
          duration: 2200,
        });
      },
      () => notify.error("Could not copy the reply.", {
        id: "global-chat-copy",
      })
    );
  };

  const regenerateLast = () => {
    if (isLoading || busyRef.current) return;

    const last = messages[messages.length - 1];
    if (!last || last.role !== "assistant") return;

    const conversation = messages.slice(0, -1);
    if (
      conversation.length === 0 ||
      conversation[conversation.length - 1].role !== "user"
    ) {
      return;
    }

    setError("");
    setHint("");
    setMessages(conversation);
    void requestReply(conversation);
  };

  const openChat = (question?: string) => {
    setIsOpen(true);
    dismissTeaser();
    if (question) sendMessage(question);
  };

  const handleScroll = () => {
    const box = scrollRef.current;
    if (!box) return;
    setShowJump(box.scrollHeight - box.scrollTop - box.clientHeight > 120);
  };

  if (hiddenOnPage) return null;

  // A trailing user message means the reply failed or the page was reloaded.
  const lastMessage = messages[messages.length - 1];
  const unanswered = !isLoading && lastMessage?.role === "user";
  const canSend = input.trim().length > 0 && !isLoading;
  const nearLimit = input.length >= MAX_MESSAGE_LENGTH - 200;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="launcher"
            initial={{ opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.14 } }}
            transition={{ duration: 0.25, ease: EASE }}
            className="fixed bottom-4 right-4 z-[100] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6"
          >
            <AnimatePresence>
              {showTeaser && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="relative w-[232px] rounded-2xl rounded-br-md border border-line bg-white p-3 shadow-[0_12px_32px_-12px_rgba(25,63,91,0.28)]"
                >
                  <p className="flex items-center gap-1.5 pr-6 text-[10px] font-bold uppercase tracking-[0.12em] text-brand">
                    <Sparkles size={12} /> Try asking
                  </p>
                  <button
                    type="button"
                    onClick={dismissTeaser}
                    aria-label="Dismiss suggestion"
                    className={`absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full text-ink-muted hover:bg-surface ${FOCUS_RING}`}
                  >
                    <X size={14} />
                  </button>
                  <RotatingQuestion onSelect={openChat} />
                </motion.div>
              )}
            </AnimatePresence>

            <button
              ref={launcherRef}
              type="button"
              onClick={() => openChat()}
              aria-label="Open CareSync AI chat"
              aria-haspopup="dialog"
              className={`group relative flex h-14 items-center gap-2.5 rounded-full bg-gradient-to-br from-ink to-brand px-1.5 text-white shadow-[0_14px_30px_-10px_rgba(25,63,91,0.55)] transition-transform hover:-translate-y-0.5 sm:pr-5 ${FOCUS_RING}`}
            >
              <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink">
                <HeartPulse size={22} />
                <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
                  <span className="absolute h-full w-full rounded-full bg-brand-accent opacity-75 motion-safe:animate-ping" />
                  <span className="relative h-3 w-3 rounded-full border-2 border-white bg-brand" />
                </span>
              </span>
              <span className="hidden text-[13px] font-semibold sm:block">
                Ask CareSync AI
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.section
            key="window"
            role="dialog"
            aria-modal="false"
            aria-label="CareSync AI chat"
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95, transition: { duration: 0.16 } }}
            transition={{ duration: 0.28, ease: EASE }}
            style={keyboardStyle}
            className="fixed bottom-2 left-2 right-2 z-[100] flex h-[min(560px,calc(100dvh-16px))] origin-bottom-right flex-col overflow-hidden rounded-[22px] border border-line bg-white text-ink shadow-[0_28px_70px_-20px_rgba(25,63,91,0.38)] sm:bottom-6 sm:left-auto sm:right-6 sm:h-[min(560px,calc(100dvh-48px))] sm:w-[360px]"
          >
            <header className="flex shrink-0 items-center gap-2.5 bg-gradient-to-br from-ink to-brand px-3.5 py-3 text-white">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
                <HeartPulse size={19} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-sm font-semibold leading-tight text-white">
                  CareSync AI
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-teal-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
                  Health assistant
                </p>
              </div>
              <button
                type="button"
                onClick={regenerateLast}
                disabled={isLoading || lastMessage?.role !== "assistant"}
                title="Regenerate last reply"
                aria-label="Regenerate last reply"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-white/85 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RefreshCw size={15} />
              </button>
              <button
                type="button"
                onClick={handleNewChat}
                disabled={isLoading || messages.length === 0}
                title="New conversation"
                aria-label="Start a new conversation"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-white/85 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw size={16} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close chat"
                aria-label="Close chat"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-white/85 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X size={18} />
              </button>
            </header>

            <div className="flex shrink-0 items-center gap-2 border-b border-line bg-brand-soft px-3.5 [@media(max-height:480px)]:hidden">
              <Sparkles size={13} className="shrink-0 text-brand" />
              <div className="min-w-0 flex-1">
                <RotatingQuestion onSelect={askQuestion} disabled={isLoading} compact />
              </div>
            </div>

            <div className="relative flex min-h-0 flex-1 flex-col">
              <div
                ref={scrollRef}
                onScroll={handleScroll}
                className="relative flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain bg-surface"
              >
                {messages.length === 0 ? (
                  <Welcome onSelect={askQuestion} />
                ) : (
                  <div role="log" aria-live="polite" className="flex flex-col gap-3 px-3.5 py-4">
                    {messages.map((message) => (
                      <MessageBubble
                        key={message.id}
                        message={message}
                        copied={copiedId === message.id}
                        onCopy={() => copyMessage(message)}
                      />
                    ))}

                    {isLoading && <TypingIndicator />}

                    {(unanswered || error) && !isLoading && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-xl border border-red-200 bg-white p-3 text-xs leading-5 text-red-700"
                      >
                        <AlertCircle size={15} className="mt-0.5 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="break-words">
                            {error || "This message has not received a reply."}
                          </p>
                          {unanswered && (
                            <button
                              type="button"
                              onClick={() => void requestReply(messages)}
                              className={`mt-1 inline-flex items-center gap-1.5 rounded font-semibold underline underline-offset-2 ${FOCUS_RING}`}
                            >
                              <RefreshCw size={11} /> Try again
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {showJump && messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => scrollToLatest(true)}
                  aria-label="Scroll to latest message"
                  className={`absolute bottom-2 left-1/2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-line bg-white text-ink shadow-md ${FOCUS_RING}`}
                >
                  <ArrowDown size={15} />
                </button>
              )}
            </div>

            <footer className="shrink-0 border-t border-line bg-white px-3 pb-2 pt-2.5">
              <form onSubmit={handleSubmit} noValidate>
                <div
                  className={`flex items-end gap-2 rounded-2xl border bg-surface py-1 pl-1.5 pr-1 transition focus-within:bg-white focus-within:ring-4 ${
                    hint
                      ? "border-amber-400 focus-within:ring-amber-100"
                      : "border-line focus-within:border-brand focus-within:ring-brand/10"
                  }`}
                >
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={handleChange}
                    onKeyDown={handleKeyDown}
                    placeholder="Type your question..."
                    aria-label="Message CareSync AI"
                    aria-describedby="caresync-chat-hint"
                    aria-invalid={Boolean(hint)}
                    enterKeyHint="send"
                    rows={1}
                    maxLength={MAX_MESSAGE_LENGTH}
                    // 16px on mobile stops iOS from zooming in on focus.
                    className="min-h-[36px] min-w-0 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-base leading-5 text-ink outline-none placeholder:text-ink-muted focus:ring-0 sm:text-[13px]"
                  />
                  <button
                    type="submit"
                    aria-disabled={!canSend}
                    aria-label="Send message"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white transition active:scale-95 ${FOCUS_RING} ${
                      canSend
                        ? "bg-gradient-to-br from-ink to-brand shadow-md"
                        : "bg-line"
                    }`}
                  >
                    {isLoading ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <ArrowUp size={17} />
                    )}
                  </button>
                </div>
              </form>

              <div className="flex justify-between gap-2 px-1 text-[11px] leading-4">
                <p id="caresync-chat-hint" role="status" className="text-amber-700">
                  {hint}
                </p>
                {nearLimit && (
                  <span className="ml-auto text-ink-muted">
                    {input.length}/{MAX_MESSAGE_LENGTH}
                  </span>
                )}
              </div>

              <p className="mt-1 text-center text-[10px] leading-4 text-ink-muted">
                CareSync AI can make mistakes. It does not replace professional
                medical advice.
              </p>
            </footer>
          </motion.section>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

/** One question at a time. Pauses on hover/focus and for reduced motion. */
function RotatingQuestion({
  onSelect,
  disabled = false,
  compact = false,
}: {
  onSelect: (question: string) => void;
  disabled?: boolean;
  compact?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || reduceMotion) return;
    const timer = window.setInterval(
      () => setIndex((value) => (value + 1) % ROTATING_QUESTIONS.length),
      ROTATE_MS
    );
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion]);

  const question = ROTATING_QUESTIONS[index];

  return (
    <div
      className={`flex items-center overflow-hidden ${compact ? "h-10" : "mt-1 h-11"}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.button
          key={question}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(question)}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.22, ease: EASE }}
          className="flex w-full items-center gap-1 rounded-md py-1 text-left text-[12.5px] font-medium leading-4 text-ink hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand disabled:opacity-50"
        >
          <span className="flex-1">{question}</span>
          <ChevronRight size={14} className="shrink-0 text-brand" />
        </motion.button>
      </AnimatePresence>
    </div>
  );
}

function Welcome({ onSelect }: { onSelect: (question: string) => void }) {
  return (
    <div className="my-auto px-4 py-4">
      <h3 className="text-lg font-semibold tracking-tight text-ink">
        Hello! Welcome to CareSync ðŸ‘‹
      </h3>
      <p className="mt-1.5 text-[13px] leading-5 text-ink-soft">
        Ask about doctors, appointments or a health question. Pick a topic to
        start.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {TOPICS.map(({ label, prompt, icon: Icon }, index) => (
          <motion.button
            key={label}
            type="button"
            onClick={() => onSelect(prompt)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 + index * 0.06, duration: 0.25, ease: EASE }}
            className={`group flex items-center gap-2.5 rounded-2xl border border-line bg-white p-2.5 text-left text-[13px] font-semibold text-ink transition-colors hover:border-brand ${FOCUS_RING}`}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand group-hover:bg-ink group-hover:text-white">
              <Icon size={16} />
            </span>
            {label}
          </motion.button>
        ))}
      </div>

      <p className="mt-4 text-center text-[11px] leading-4 text-ink-muted">
        General health information only. Not a medical diagnosis.
      </p>
    </div>
  );
}

function MessageBubble({
  message,
  copied,
  onCopy,
}: {
  message: ChatMessage;
  copied: boolean;
  onCopy: () => void;
}) {
  const isUser = message.role === "user";

  return (
    <motion.div
      data-message
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.22, ease: EASE }}
      className={`flex flex-col gap-1.5 ${isUser ? "items-end" : "items-start"}`}
    >
      <div className={`flex items-end gap-2 ${isUser ? "justify-end" : "justify-start"}`}>
        {!isUser && <Avatar />}
        <div
          className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-[13px] leading-[1.6] [overflow-wrap:anywhere] ${
            isUser
              ? "rounded-br-md bg-gradient-to-br from-ink to-brand text-white"
              : "rounded-bl-md border border-line bg-white text-ink-soft shadow-sm"
          }`}
        >
          <span className="sr-only">{isUser ? "You: " : "CareSync AI: "}</span>
          {message.content}
        </div>
      </div>

      {!isUser && (
        <button
          type="button"
          onClick={onCopy}
          aria-label={copied ? "Reply copied" : "Copy reply"}
          className={`ml-8 inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-soft transition hover:border-brand/40 hover:text-brand ${FOCUS_RING}`}
        >
          {copied ? (
            <Check size={11} className="text-success" />
          ) : (
            <Copy size={11} />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      )}
    </motion.div>
  );
}

function Avatar() {
  return (
    <span
      aria-hidden="true"
      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand"
    >
      <HeartPulse size={13} />
    </span>
  );
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-end gap-2"
    >
      <Avatar />
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-line bg-white px-3.5 py-3">
        <span className="sr-only">CareSync AI is typing</span>
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            style={{ animationDelay: `${delay}ms` }}
            className="h-1.5 w-1.5 rounded-full bg-brand motion-safe:animate-bounce"
          />
        ))}
      </div>
    </motion.div>
  );
}
