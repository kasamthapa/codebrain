import { Fragment, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { indexRepo } from "../api/indexRepo.api";
import CitationChip from "../components/CitationChip";
import CodeBlock from "../components/CodeBlock";
import Doodle from "../components/Doodle";
import SketchButton from "../components/SketchButton";
import StickyNote from "../components/StickyNote";
import { addRecentRepo, getRecentRepos } from "../lib/recentRepos";

const GITHUB_REPO_URL = "https://github.com/kasamthapa/codebrain";

const DEMO_CODE = `13: const response = await ai.models.embedContent({
14:   model: "gemini-embedding-001",
15:   contents: [question],`;

const STEPS = [
  {
    title: "Paste",
    text: "It reads the repo and splits the code into chunks with exact line numbers.",
  },
  {
    title: "Ask",
    text: "Plain-language questions, and follow-ups remember your recent turns.",
  },
  {
    title: "Check",
    text: "Every answer cites the file and lines it came from.",
  },
];

const FEATURES = [
  {
    icon: "code",
    title: "Grounded in the code",
    text: "Answers come only from the retrieved code.",
  },
  {
    icon: "lines",
    title: "Exact lines, not guesses",
    text: "Real line numbers are attached to every line, so citations are copied, not counted.",
  },
  {
    icon: "stream",
    title: "Streams as it answers",
    text: "You see the answer appear as it's written.",
  },
] as const;

const STACK = [
  "React",
  "TypeScript",
  "Express",
  "Supabase pgvector",
  "Gemini 2.5 Flash",
  "Server-Sent Events",
];

// Fades a section up the first time it scrolls into view. Shown at once under reduced motion.
function Reveal({
  id,
  className = "",
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(
    () =>
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const el = ref.current;
    if (shown || !el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);

  return (
    <section
      ref={ref}
      id={id}
      className={`${className} ${shown ? "fade-up" : "opacity-0"}`}
    >
      {children}
    </section>
  );
}

export default function Home() {
  const [repoUrl, setRepoUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [recent] = useState(getRecentRepos);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const response = await indexRepo(repoUrl);
      addRecentRepo(repoUrl);
      navigate("/chat", {
        state: {
          repoUrl,
          indexMessage: response.message,
        },
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  function pickRecent(url: string) {
    setRepoUrl(url);
    inputRef.current?.focus();
  }

  function tryItNow() {
    inputRef.current?.scrollIntoView({ block: "center" });
    inputRef.current?.focus({ preventScroll: true });
  }

  return (
    <div className="overflow-x-clip">
      {/* L1. Nav */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-6">
        <Link
          to="/"
          className="focus-ring flex items-center gap-1 font-hand text-3xl font-bold leading-none"
        >
          <span>
            <span className="text-leaf">Code</span>Brain
          </span>
          <Doodle kind="star" className="h-5 w-5 text-leaf" />
        </Link>
        <nav
          aria-label="Primary"
          className="flex items-center gap-6 text-sm font-semibold"
        >
          <a href="#how" className="focus-ring hidden hover:underline md:inline">
            How it works
          </a>
          <a href="#why" className="focus-ring hidden hover:underline md:inline">
            Why citations
          </a>
          {GITHUB_REPO_URL && (
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="CodeBrain on GitHub"
              className="focus-ring inline-flex h-10 w-10 items-center justify-center"
            >
              <Doodle kind="github" className="h-6 w-6" />
            </a>
          )}
        </nav>
      </header>

      <main>
        {/* L2. Hero */}
        <Reveal className="py-16 md:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 md:grid-cols-2 md:px-6">
            <div className="min-w-0">
              <StickyNote
                color="sky"
                rotate={-2}
                className="mb-6 inline-block text-sm font-semibold"
              >
                for reading code you didn't write
              </StickyNote>
              <h1 className="font-hand text-[3.25rem] font-bold leading-[1.05] md:text-[5rem]">
                Ask a repo. Get the{" "}
                <span className="relative inline-block">
                  <span className="relative z-10">exact lines</span>
                  <Doodle
                    kind="underline"
                    className="absolute -bottom-1 left-0 z-0 h-3 w-full text-butter"
                  />
                </span>
                .
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-8">
                Drop in any GitHub repo and understand it by asking, not
                skimming. No more opening forty files just to find out how one
                feature works.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 max-w-lg">
                <label htmlFor="repo" className="font-hand text-2xl font-bold">
                  Paste a GitHub repo
                </label>
                <input
                  id="repo"
                  ref={inputRef}
                  type="text"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/owner/repo"
                  disabled={isSubmitting}
                  spellCheck={false}
                  autoComplete="off"
                  autoCapitalize="off"
                  className="sketch focus-ring mt-2 block w-full bg-paper px-5 py-3 font-mono text-base text-ink placeholder:text-pencil disabled:opacity-60"
                />
                <SketchButton
                  type="submit"
                  disabled={isSubmitting || !repoUrl.trim()}
                  className="mt-4 w-full text-base md:w-auto md:px-6 md:py-3"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 rounded-full border-2 border-ink/30 border-t-ink motion-safe:animate-spin" />
                      Reading the repo…
                    </>
                  ) : (
                    "Index this repo →"
                  )}
                </SketchButton>
              </form>

              {recent.length > 0 && (
                <div className="mt-4 flex max-w-lg flex-wrap items-center gap-2">
                  <span className="text-sm text-pencil">Recent:</span>
                  {recent.map((url) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() => pickRecent(url)}
                      title={url}
                      className="sketch-sm sketch-press focus-ring max-w-full truncate bg-paper px-2.5 py-1 font-mono text-xs"
                    >
                      {url.replace(/^https?:\/\/(www\.)?github\.com\//i, "")}
                    </button>
                  ))}
                </div>
              )}

              {error && (
                <StickyNote
                  color="blossom"
                  rotate={-1}
                  title="Couldn't index that"
                  role="alert"
                  className="mt-5 max-w-lg"
                >
                  <p className="text-sm">{error}</p>
                  <p className="mt-1 text-sm">
                    Check it's a full https://github.com/… link to a public
                    repo.
                  </p>
                </StickyNote>
              )}
            </div>

            <figure className="min-w-0 md:justify-self-end">
              <div
                aria-hidden="true"
                inert
                className="sketch relative mx-auto max-w-md rotate-1 bg-paper p-5 pt-8"
              >
                <span className="tape" />
                <div className="flex flex-col items-end">
                  <span className="font-hand text-xl font-bold">you</span>
                  <StickyNote color="butter" rotate={0.5} className="max-w-[90%]">
                    How does the ask endpoint pick which code to use?
                  </StickyNote>
                </div>
                <div className="mt-4">
                  <span className="font-hand text-xl font-bold text-leaf">
                    codebrain
                  </span>
                  <div className="sketch-sm min-w-0 bg-paper px-3 py-3 leading-7">
                    <p>
                      It embeds your question first, then looks up the closest
                      chunks of code.
                    </p>
                    <p className="mt-2">
                      <CitationChip
                        path="server/src/services/retrieval.service.ts"
                        lines="13-15"
                      />
                    </p>
                    <CodeBlock code={DEMO_CODE} />
                  </div>
                </div>
              </div>
              <figcaption className="mt-5 text-center text-sm text-pencil">
                example answer
              </figcaption>
            </figure>
          </div>
        </Reveal>

        {/* L3. The problem */}
        <Reveal className="py-16 md:py-24">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-2 md:px-6">
            <div className="sketch-sm bg-paper-2 p-6">
              <p className="font-hand text-2xl font-bold text-pencil">Before</p>
              <Doodle kind="tabs" className="my-4 h-24 w-36 text-ink" />
              <p className="text-lg font-semibold">
                Forty files open to find one feature.
              </p>
            </div>
            <div className="sketch-sm bg-paper-2 p-6">
              <p className="font-hand text-2xl font-bold text-leaf">After</p>
              <div className="mt-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                <StickyNote color="butter" rotate={-1.5} className="font-bold">
                  One question.
                </StickyNote>
                <Doodle
                  kind="arrow"
                  className="h-6 w-16 shrink-0 rotate-90 text-ink sm:rotate-0"
                />
                <StickyNote color="mint" rotate={1} className="font-bold">
                  One answer, with the exact lines.
                </StickyNote>
              </div>
            </div>
          </div>
        </Reveal>

        {/* L4. How it works */}
        <Reveal id="how" className="py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <h2 className="font-hand text-4xl font-bold md:text-5xl">
              How it works
            </h2>
            <ol className="mt-10 flex flex-col items-start gap-6 md:flex-row md:gap-4">
              {STEPS.map((step, i) => (
                <Fragment key={step.title}>
                  <li className="min-w-0 flex-1">
                    <div className="relative flex h-12 w-12 items-center justify-center font-hand text-3xl font-bold">
                      <Doodle
                        kind="circle"
                        className="absolute inset-0 h-full w-full text-ink"
                      />
                      {i + 1}
                    </div>
                    <h3 className="mt-3 font-hand text-3xl font-bold">
                      {step.title}
                    </h3>
                    <p className="mt-1 leading-7">{step.text}</p>
                  </li>
                  {i < STEPS.length - 1 && (
                    <li
                      aria-hidden="true"
                      className="shrink-0 self-center md:mt-3 md:self-start"
                    >
                      <Doodle
                        kind="arrow"
                        className="h-6 w-16 rotate-90 text-pencil md:rotate-0"
                      />
                    </li>
                  )}
                </Fragment>
              ))}
            </ol>
          </div>
        </Reveal>

        {/* L5. Why citations */}
        <Reveal id="why" className="bg-paper-2 py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <h2 className="font-hand text-4xl font-bold md:text-5xl">
              Answers you can check.
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="sketch-sm bg-paper p-6">
                  <Doodle kind={f.icon} className="h-9 w-9 text-leaf" />
                  <h3 className="mt-3 font-hand text-2xl font-bold">
                    {f.title}
                  </h3>
                  <p className="mt-1 leading-7">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* L6. Tested on small sets */}
        <Reveal className="py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <h2 className="font-hand text-4xl font-bold md:text-5xl">
              Tested on small sets
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              <StickyNote color="mint" rotate={-1.5} className="leading-7">
                Retrieval recall: <strong className="text-xl">0/20 → 18/20</strong>{" "}
                on a golden set
              </StickyNote>
              <StickyNote color="sky" rotate={1} className="leading-7">
                Fully correct citations:{" "}
                <strong className="text-xl">3/7 → 6/7</strong> (same 7
                questions, hand-marked)
              </StickyNote>
              <StickyNote color="lilac" rotate={-0.5} className="leading-7">
                Follow-up memory: <strong className="text-xl">1/3 → 3/3</strong>{" "}
                test cases
              </StickyNote>
            </div>
            <p className="mt-6 text-sm text-pencil">
              Small hand-run tests, one run each, before and after specific
              fixes.
            </p>
          </div>
        </Reveal>

        {/* L7. Under the hood */}
        <Reveal className="py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4 text-center md:px-6">
            <p className="font-hand text-2xl font-bold text-pencil">
              Under the hood
            </p>
            <ul className="mt-4 flex flex-wrap justify-center gap-2">
              {STACK.map((name) => (
                <li
                  key={name}
                  className="sketch-sm bg-paper px-3 py-1 font-mono text-xs"
                >
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        {/* L8. Final call to action */}
        <Reveal className="py-16 md:py-24">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 text-center md:px-6">
            <p className="font-hand text-5xl font-bold leading-tight md:text-6xl">
              Got a repo you don't understand yet?
            </p>
            <SketchButton onClick={tryItNow} className="px-6 py-3 text-base">
              Try it now ↑
            </SketchButton>
          </div>
        </Reveal>
      </main>

      {/* L9. Footer */}
      <footer className="mx-auto max-w-6xl px-4 pb-10 pt-4 md:px-6">
        <Doodle kind="squiggle" className="h-3 w-full text-rule" />
        <p className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-sm text-pencil">
          <span>Built by Kasam Thapa Magar · Kathmandu</span>
          {GITHUB_REPO_URL && (
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="focus-ring text-leaf underline"
            >
              GitHub
            </a>
          )}
        </p>
      </footer>
    </div>
  );
}
