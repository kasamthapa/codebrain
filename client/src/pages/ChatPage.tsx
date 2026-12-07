import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { askQuestion } from "../api/askQuestion.api";
import CitationChip from "../components/CitationChip";
import CodeBlock from "../components/CodeBlock";
import CopyButton from "../components/CopyButton";
import Doodle from "../components/Doodle";
import SketchButton from "../components/SketchButton";
import StickyNote from "../components/StickyNote";
import { extractCitations, parseCitation } from "../lib/citations";
import { delay } from "../lib/motion";
import type { Citation } from "../lib/citations";
import logo from "../assets/logo.png";

// Define what a message looks like
interface Message {
  id: number;
  role: "user" | "bot";
  text: string;
}

const EXAMPLES = [
  "What does this project do, in two sentences?",
  "Where is the main entry point?",
  "How is data stored or fetched?",
];

const BOTTOM_THRESHOLD = 80;

// Citation -> the "42" / "42-51" string CitationChip expects
const linesOf = (c: Citation) =>
  c.start
    ? c.end && c.end !== c.start
      ? `${c.start}-${c.end}`
      : `${c.start}`
    : undefined;

// Markdown element styles (ink on paper). Code and inline citations depend on the repo.
function markdownComponents(repoUrl: string): Components {
  return {
    p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
    strong: ({ children }) => <strong className="font-bold">{children}</strong>,
    em: ({ children }) => <em className="italic">{children}</em>,
    ul: ({ children }) => (
      <ul className="mb-3 ml-5 list-disc space-y-1 last:mb-0">{children}</ul>
    ),
    ol: ({ children }) => (
      <ol className="mb-3 ml-5 list-decimal space-y-1 last:mb-0">{children}</ol>
    ),
    li: ({ children }) => <li className="min-w-0">{children}</li>,
    h1: ({ children }) => (
      <h3 className="mb-2 mt-4 font-hand text-2xl font-bold">{children}</h3>
    ),
    h2: ({ children }) => (
      <h3 className="mb-2 mt-4 font-hand text-2xl font-bold">{children}</h3>
    ),
    h3: ({ children }) => (
      <h3 className="mb-2 mt-4 font-hand text-xl font-bold">{children}</h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="mb-3 border-l-4 border-rule pl-3 text-pencil">
        {children}
      </blockquote>
    ),
    hr: () => <hr className="my-4 border-rule" />,
    a: ({ children, href }) => (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="focus-ring font-bold text-leaf underline underline-offset-2 [overflow-wrap:anywhere]"
      >
        {children}
      </a>
    ),
    table: ({ children }) => (
      <div className="mb-3 max-w-full overflow-x-auto">
        <table className="w-max min-w-full border-collapse text-left text-sm">
          {children}
        </table>
      </div>
    ),
    th: ({ children }) => (
      <th className="border border-rule bg-paper-2 px-2 py-1 font-bold">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="border border-rule px-2 py-1 align-top">{children}</td>
    ),
    // the code component decides block vs inline, so pre is a pass-through
    pre: ({ children }) => <>{children}</>,
    code: ({ children, className }) => {
      const raw = String(children);
      if (/^language-/.test(className ?? "") || raw.includes("\n")) {
        return <CodeBlock code={raw} />;
      }
      const cite = parseCitation(raw);
      if (cite) {
        return (
          <CitationChip
            path={cite.path}
            lines={linesOf(cite)}
            repoUrl={repoUrl}
          />
        );
      }
      return (
        <code className="rounded bg-paper-2 px-1.5 py-0.5 font-mono text-[13px] [overflow-wrap:anywhere]">
          {children}
        </code>
      );
    },
  };
}

function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [query, setQuery] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState("");
  const [showJump, setShowJump] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const repoUrl = location.state?.repoUrl || "";
  const indexMessage = location.state?.indexMessage || "";
  const scrollRef = useRef<HTMLDivElement>(null);
  const isAtBottom = useRef(true);
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // if someone lands here without indexing a repo first, send them home
  useEffect(() => {
    if (!repoUrl) navigate("/");
  }, [repoUrl, navigate]);

  useEffect(() => {
    if (!query) return;

    async function handleRequest() {
      setError("");
      // 1. Add the user's question to the chat list immediately
      const userMessageId = Date.now();
      const botMessageId = userMessageId + 1;

      setMessages((prev) => [
        ...prev,
        { id: userMessageId, role: "user", text: query },
      ]);

      let firstChunk = true;
      setIsStreaming(true);
      const history = messages
        .slice(-10)
        .map(({ role, text }) => ({ role, text }));
      try {
        await askQuestion(repoUrl, query, history, (chunk: string) => {
          if (firstChunk) {
            firstChunk = false;
            setMessages((prev) => [
              ...prev,
              { id: botMessageId, role: "bot", text: chunk },
            ]);
          } else {
            setMessages((prev) => {
              // 3. For subsequent chunks, map through and update only that specific bot message
              return prev.map((msg) =>
                msg.id === botMessageId
                  ? { ...msg, text: msg.text + chunk }
                  : msg,
              );
            });
          }
        });
        if (firstChunk) {
          setError(
            "No answer came back. CodeBrain may not have found relevant code for that question.",
          );
        }
      } catch (error) {
        console.error("Failed to fetch streaming response:", error);
        setError(
          "Something went wrong getting that answer. Try again, or rephrase the question.",
        );
      } finally {
        setIsStreaming(false);
      }
    }

    handleRequest();
  }, [repoUrl, query]);

  // follow the stream only while the reader is at the bottom (or just asked something)
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (isAtBottom.current || messages[messages.length - 1]?.role === "user") {
      el.scrollTo({ top: el.scrollHeight });
    }
  }, [messages, error, isStreaming]); // isStreaming: the Sources footer appears when it ends

  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const atBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight <= BOTTOM_THRESHOLD;
    isAtBottom.current = atBottom;
    setShowJump(!atBottom);
  }

  function jumpToLatest() {
    const el = scrollRef.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }

  // grow the textarea with its text (max about 6 lines), and reset it after sending
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 152)}px`;
  }, [question]);

  // "/" focuses the input from anywhere outside a text field
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (
        t instanceof Element &&
        t.closest("input, textarea, select, [contenteditable]")
      )
        return;
      e.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!question.trim() || isStreaming) return;

    setQuery(question);
    setQuestion(""); // Clear the input right away
  }

  function clearChat() {
    setMessages([]);
    setError("");
    setQuery("");
  }

  const repoLabel = repoUrl
    ? repoUrl
        .replace(/^https?:\/\/(www\.)?github\.com\//, "")
        .replace(/(\.git)?\/?$/, "")
    : "no repo";

  const components = useMemo(() => markdownComponents(repoUrl), [repoUrl]);
  const last = messages[messages.length - 1];
  const waiting = isStreaming && last?.role === "user";
  const chatAsMarkdown = () =>
    messages
      .map((m) => `**${m.role === "user" ? "You" : "CodeBrain"}:** ${m.text}`)
      .join("\n\n");

  return (
    <div className="relative flex h-[100dvh] w-full max-w-full flex-col overflow-x-clip bg-paper md:sketch md:mx-auto md:my-[5vh] md:h-[90vh] md:max-w-3xl">
      {/* header */}
      <header className="flex shrink-0 items-center gap-2 border-b border-rule px-3 py-2 md:px-5">
        <Link
          to="/"
          viewTransition
          style={{ viewTransitionName: "brand" }}
          className="focus-ring shrink-0"
        >
          <img src={logo} alt="CodeBrain" className="h-8 w-auto" />
        </Link>
        <span
          className="sketch-sm min-w-0 flex-1 truncate bg-paper-2 px-2 py-1 font-mono text-xs"
          title={repoLabel}
        >
          {repoLabel}
        </span>
        <CopyButton
          text={chatAsMarkdown}
          label="Copy chat as Markdown"
          disabled={messages.length === 0}
        >
          <Doodle kind="copy" className="h-4 w-4" />
          <span className="hidden md:inline">Copy chat</span>
        </CopyButton>
        <SketchButton
          variant="ghost"
          onClick={clearChat}
          disabled={isStreaming || (messages.length === 0 && !error)}
          aria-label="Clear chat"
          className="px-2 py-1 text-xs"
        >
          <Doodle kind="trash" className="h-4 w-4" />
          <span className="hidden md:inline">Clear</span>
        </SketchButton>
        <SketchButton
          variant="ghost"
          onClick={() => navigate("/", { viewTransition: true })}
          aria-label="New repo"
          className="px-2 py-1 text-xs"
        >
          <span aria-hidden="true">←</span>
          <span className="hidden md:inline">New repo</span>
        </SketchButton>
      </header>

      <p className="shrink-0 px-3 pt-2 md:px-5">
        <span className="sketch-sm inline-block bg-sky px-2 py-0.5 text-xs">
          Memory lasts until you refresh.
        </span>
      </p>

      {/* chat log */}
      <div className="relative min-h-0 flex-1">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          role="log"
          aria-live="polite"
          aria-label="Conversation"
          className="h-full min-w-0 space-y-5 overflow-y-auto overflow-x-hidden px-3 py-4 md:px-6"
        >
          {messages.length === 0 && (
            <div className="space-y-4 py-4 text-center">
              {indexMessage && (
                <StickyNote
                  color="mint"
                  className="play a-pop mx-auto w-fit max-w-full text-sm font-bold"
                >
                  ✓ Indexed
                </StickyNote>
              )}
              <p className="font-hand text-3xl leading-tight [overflow-wrap:anywhere]">
                Ask anything about{" "}
                <strong className="font-bold">{repoLabel}</strong>
              </p>
              <div className="flex flex-col items-center gap-2">
                {EXAMPLES.map((text, i) => (
                  <button
                    key={text}
                    type="button"
                    onClick={() => setQuery(text)}
                    style={delay(i * 80)}
                    className="play a-rise lift sketch-sm focus-ring min-h-10 max-w-full bg-lilac px-3 py-2 text-sm"
                  >
                    {text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => {
            const streamingThis =
              isStreaming && msg.role === "bot" && msg === last;
            return msg.role === "user" ? (
              <div
                key={msg.id}
                className="play a-slide flex min-w-0 justify-end"
              >
                <div className="min-w-0 max-w-[85%]">
                  <p className="mb-0.5 text-right font-hand text-lg leading-none text-pencil">
                    you
                  </p>
                  <StickyNote
                    color="butter"
                    rotate={0.5}
                    className="whitespace-pre-wrap leading-6 [overflow-wrap:anywhere]"
                  >
                    {msg.text}
                  </StickyNote>
                </div>
              </div>
            ) : (
              <div key={msg.id} className="play a-rise min-w-0">
                <p className="mb-0.5 font-hand text-lg leading-none text-leaf">
                  codebrain
                </p>
                <div className="sketch-sm min-w-0 bg-paper px-3 py-3 md:px-4">
                  <div
                    className={`min-w-0 leading-7 ${streamingThis ? "caret" : ""}`}
                  >
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={components}
                    >
                      {msg.text}
                    </ReactMarkdown>
                  </div>
                  {!streamingThis && (
                    <AnswerFooter text={msg.text} repoUrl={repoUrl} />
                  )}
                </div>
              </div>
            );
          })}

          {waiting && (
            <div>
              <p className="mb-0.5 font-hand text-lg leading-none text-leaf">
                codebrain
              </p>
              <div className="sketch-sm inline-flex items-center gap-2 bg-paper-2 px-3 py-2 text-pencil">
                <span>thinking</span>
                <span className="dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            </div>
          )}

          {error && (
            <StickyNote
              color="blossom"
              role="alert"
              className="play a-rise-jitter text-sm"
            >
              {error}
            </StickyNote>
          )}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <button
            type="button"
            onClick={jumpToLatest}
            inert={!showJump}
            className={`sketch-sm sketch-press focus-ring min-h-10 bg-paper px-3 py-1 text-sm font-bold transition-[opacity,transform] duration-[var(--t-fast)] ease-[var(--ease-film)] ${
              showJump
                ? "pointer-events-auto translate-y-0 opacity-100"
                : "translate-y-2 opacity-0"
            }`}
          >
            ↓ Jump to latest
          </button>
        </div>
      </div>

      {/* input */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="shrink-0 p-3 md:p-4"
      >
        <div className="sketch flex items-end gap-2 bg-paper px-3 py-2">
          <textarea
            ref={inputRef}
            rows={1}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                if (!isStreaming) formRef.current?.requestSubmit();
              }
            }}
            placeholder="Ask about this repo…"
            aria-label="Ask about this repo"
            spellCheck={false}
            autoComplete="off"
            className="focus-ring min-h-10 max-h-[152px] min-w-0 flex-1 resize-none bg-transparent py-2 font-sans text-base leading-6 text-ink placeholder:text-pencil focus:outline-none focus-visible:outline-2"
          />
          <SketchButton
            type="submit"
            disabled={!question.trim() || isStreaming}
            aria-label="Send"
            className="h-10 w-10 shrink-0 !rounded-full !p-0"
          >
            <Doodle kind="send" className="h-5 w-5" />
          </SketchButton>
        </div>
      </form>
    </div>
  );
}

// under a finished answer: unique cited files, then a copy button for the raw Markdown
function AnswerFooter({ text, repoUrl }: { text: string; repoUrl: string }) {
  const sources = extractCitations(text);
  return (
    <div className="play a-fade mt-3 flex flex-wrap items-center gap-x-2 gap-y-2 border-t border-rule pt-2">
      {sources.length > 0 && (
        <>
          <span className="font-hand text-base text-pencil">Sources</span>
          {sources.map((c) => (
            <CitationChip
              key={`${c.path}:${c.start ?? ""}-${c.end ?? ""}`}
              path={c.path}
              lines={linesOf(c)}
              repoUrl={repoUrl}
            />
          ))}
        </>
      )}
      <CopyButton text={text} label="Copy answer" className="ml-auto">
        <Doodle kind="copy" className="h-4 w-4" />
        <span className="hidden sm:inline">Copy answer</span>
      </CopyButton>
    </div>
  );
}

export default ChatPage;
