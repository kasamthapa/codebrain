import { Link } from "react-router-dom";
import Chapter, { useChapterSeen } from "../components/Chapter";
import CitationChip from "../components/CitationChip";
import DemoCard from "../components/DemoCard";
import Doodle from "../components/Doodle";
import RepoBar from "../components/RepoBar";
import DrawPath from "../components/DrawPath";
import Sequence from "../components/Sequence";
import StoryThread from "../components/StoryThread";
import { delay } from "../lib/motion";

const GITHUB_REPO_URL = "https://github.com/kasamthapa/codebrain";

const PIPELINE = [
  "It reads the repo and cuts the code into chunks, keeping every line number.",
  "Your question finds the five closest chunks.",
  "The answer is written from those chunks only, quoting their real line numbers.",
];

const STATS = [
  {
    label: "Retrieval recall",
    value: "0/20 → 18/20",
    context: "on a golden set",
  },
  {
    label: "Fully correct citations",
    value: "3/7 → 6/7",
    context: "on the same 7 hand-marked questions",
  },
  { label: "Follow-up memory", value: "1/3 → 3/3", context: "test cases" },
];

// ---- shots: small pieces that start once their chapter has become the active scene ----

// chapter 01: the tabs doodle jitters once
function TabsDoodle() {
  const seen = useChapterSeen();
  return (
    <span
      className={`ml-3 inline-block align-middle ${seen ? "play a-jitter" : ""}`}
      style={delay(400)}
    >
      <Doodle kind="tabs" className="h-16 w-16 text-pencil" />
    </span>
  );
}

// chapter 01: a pencil strike-through draws across "forty files"
function Strike() {
  const seen = useChapterSeen();
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 100 8"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      className="pointer-events-none absolute left-0 top-[55%] h-2 w-full text-pencil"
    >
      <DrawPath
        d="M1 5 C20 2 40 7 60 4 S90 3 99 5"
        when={seen}
        delay={1100}
        duration={400}
      />
    </svg>
  );
}

// chapter 03: the highlighter sweeps across the chip, then the arrow draws
function ProofChip() {
  const seen = useChapterSeen();
  return (
    <div className="mt-10 pb-2">
      <div
        className={`lift-chip sweep-in my-2 max-w-[80%] origin-left scale-125 ${seen ? "play" : ""}`}
        style={delay(350)}
      >
        <CitationChip
          path="server/src/services/retrieval.service.ts"
          lines="13-15"
          repoUrl={GITHUB_REPO_URL}
        />
      </div>
      <div
        aria-hidden="true"
        className="mt-5 flex items-end gap-2 pl-2 font-hand text-2xl leading-none text-leaf"
      >
        <span className="anim a-rise" style={delay(1350)}>
          opens on GitHub
        </span>
        <svg
          focusable="false"
          viewBox="0 0 80 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-14 -rotate-[25deg]"
        >
          <DrawPath
            d="M3 13 C20 5 38 21 70 12 M60 4 L71 12 L60 19"
            when={seen}
            delay={950}
            duration={400}
          />
        </svg>
      </div>
    </div>
  );
}

// chapter 04: steps rise in turn, numbers pop, hand-drawn connectors draw between them
function Pipeline() {
  const seen = useChapterSeen();
  return (
    <>
      <ol className="max-w-xl space-y-5">
        {PIPELINE.map((line, i) => (
          <li
            key={line}
            className="anim a-rise relative flex items-start gap-4"
            style={delay(350 + i * 250)}
          >
            <span
              aria-hidden="true"
              className="anim a-pop w-8 shrink-0 font-hand text-5xl font-bold leading-[0.9] text-leaf"
              style={delay(450 + i * 250)}
            >
              {i + 1}
            </span>
            <span>{line}</span>
            {i < PIPELINE.length - 1 && (
              <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 8 100"
                preserveAspectRatio="none"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                className="absolute left-[14px] top-[46px] h-[calc(100%-28px)] w-2 text-pencil"
              >
                <DrawPath
                  d="M4 0 C0 25 8 55 4 100"
                  when={seen}
                  delay={600 + i * 250}
                  duration={300}
                />
              </svg>
            )}
          </li>
        ))}
      </ol>
      <p
        className="anim a-fade mt-8 max-w-xl text-pencil"
        style={delay(350 + PIPELINE.length * 250 + 300)}
      >
        Follow-up questions remember your last few turns.
      </p>
    </>
  );
}

// chapter 05: label, "before", a hand-drawn arrow, then "after" pops in; no counting up
function Stats() {
  const seen = useChapterSeen();
  return (
    <dl className="divide-y divide-rule md:grid md:grid-cols-[1.3fr_1fr_1fr] md:divide-x md:divide-y-0">
      {STATS.map((s, i) => {
        const [before, after] = s.value.split(" → ");
        const base = 350 + i * 300;
        return (
          <div
            key={s.label}
            className="min-w-0 py-6 first:pt-0 md:px-6 md:py-0 md:first:pl-0 md:last:pr-0"
          >
            <dt className="anim a-fade text-sm text-pencil" style={delay(base)}>
              {s.label}
            </dt>
            <dd
              aria-label={s.value}
              className="mt-1 whitespace-nowrap font-hand text-5xl font-bold leading-none text-ink"
            >
              <span
                aria-hidden="true"
                className="anim a-fade inline-block"
                style={delay(base + 250)}
              >
                {before}
              </span>
              <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 80 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mx-[0.15em] inline-block h-[0.45em] w-[0.7em] align-middle"
              >
                <DrawPath
                  d="M3 13 C20 5 38 21 70 12 M60 4 L71 12 L60 19"
                  when={seen}
                  delay={base + 500}
                  duration={350}
                />
              </svg>
              <span
                aria-hidden="true"
                className="anim a-pop inline-block"
                style={delay(base + 850)}
              >
                {after}
              </span>
            </dd>
            <dd
              className="anim a-fade mt-2 text-sm leading-6 text-pencil"
              style={delay(base + 850)}
            >
              {s.context}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export default function Home() {
  return (
    <div className="overflow-x-clip">
      {/* H2. Nav */}
      <header className="play a-fade mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-6">
        <Link
          to="/"
          style={{ viewTransitionName: "brand" }}
          className="group focus-ring flex items-center gap-1 font-hand text-3xl font-bold leading-none"
        >
          <span>
            <span className="text-leaf">Code</span>Brain
          </span>
          <Doodle
            kind="star"
            className="h-5 w-5 text-leaf transition-transform duration-[var(--t-fast)] ease-[var(--ease-film)] group-hover:rotate-[20deg]"
          />
        </Link>
        <a
          href={GITHUB_REPO_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="CodeBrain on GitHub"
          className="focus-ring inline-flex h-10 w-10 items-center justify-center"
        >
          <Doodle kind="github" className="h-6 w-6" />
        </a>
      </header>

      <main>
        {/* H3. Hero */}
        <Sequence className="mx-auto flex max-w-3xl flex-col items-center px-4 pb-10 pt-10 text-center md:min-h-[70vh] md:justify-center md:px-6 md:py-10">
          <p
            className="anim a-rise font-mono text-sm text-pencil"
            style={delay(0)}
          >
            CodeBrain · for code you didn't write
          </p>
          <h1 className="mt-5 w-full font-hand text-[3.5rem] font-bold leading-[0.95] md:text-[6rem] lg:w-[52rem] lg:max-w-none">
            <span className="anim a-wipe inline-block" style={delay(120)}>
              Every repo has a story.
            </span>
            <br />
            <span className="relative inline-block">
              <span
                className="anim a-wipe relative z-10 inline-block"
                style={delay(420)}
              >
                Ask it.
              </span>
              <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 200 14"
                preserveAspectRatio="none"
                fill="none"
                stroke="currentColor"
                strokeWidth={8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="absolute -bottom-1 left-0 z-0 h-3 w-full text-butter md:h-4"
              >
                <DrawPath
                  d="M3 9 C35 3 70 12 105 7 S170 4 197 8"
                  delay={750}
                  duration={500}
                />
              </svg>
            </span>
          </h1>
          <p
            className="anim a-rise mt-6 max-w-xl text-lg text-ink/80 md:text-xl"
            style={delay(900)}
          >
            Paste a GitHub link, ask in plain words, and get answers that point
            to the exact lines in the code.
          </p>
          <div
            className="anim a-rise relative mt-10 w-full max-w-2xl"
            style={delay(1050)}
          >
            <div
              aria-hidden="true"
              className="absolute right-full top-8 mr-3 hidden items-center gap-1 lg:flex"
            >
              <span
                className="anim a-rise whitespace-nowrap font-hand text-2xl text-leaf"
                style={delay(1350)}
              >
                start here
              </span>
              <svg
                focusable="false"
                viewBox="0 0 80 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-12 text-leaf"
              >
                <DrawPath
                  d="M3 13 C20 5 38 21 70 12 M60 4 L71 12 L60 19"
                  delay={1350}
                  duration={500}
                />
              </svg>
            </div>
            <RepoBar tryUrl={GITHUB_REPO_URL} />
          </div>
        </Sequence>

        {/* H5-H7. Chapters 01-05, one column with a thread down the margin */}
        <StoryThread>
          <Chapter
            number="01"
            kicker="The problem"
            heading={
              <>
                You open a new repo.
                <TabsDoodle />
              </>
            }
          >
            <p className="anim a-rise max-w-xl" style={delay(150)}>
              There's a README, a src folder, and{" "}
              <span className="relative whitespace-nowrap">
                forty files
                <Strike />
              </span>{" "}
              that all look important. You only want to know how one feature
              works.
            </p>
          </Chapter>

          <Chapter
            number="02"
            kicker="The question"
            heading="So you ask it instead."
          >
            <p className="anim a-rise max-w-xl" style={delay(150)}>
              Type a question the way you'd ask a teammate. CodeBrain finds the
              code that answers it and explains it in plain words.
            </p>
            <DemoCard />
          </Chapter>

          <Chapter
            number="03"
            kicker="The proof"
            heading="And it shows its work."
          >
            <p className="anim a-rise max-w-xl" style={delay(150)}>
              Every answer points to the exact file and lines it used. One click
              opens them on GitHub, so you never have to take its word for it.
            </p>
            <ProofChip />
          </Chapter>

          <Chapter
            number="04"
            kicker="Behind the scenes"
            heading="What happens when you ask"
          >
            <Pipeline />
          </Chapter>

          <Chapter
            number="05"
            kicker="The receipts"
            heading="Tested, honestly."
          >
            <Stats />
            <p className="mt-8 max-w-xl text-sm leading-6 text-pencil">
              Small hand-run tests, one run each, before and after specific
              fixes.
            </p>
          </Chapter>
        </StoryThread>

        {/* H8. Final chapter */}
        <Sequence
          as="section"
          threshold={0.3}
          className="mx-auto max-w-3xl px-4 py-20 text-center md:px-6 md:py-28"
        >
          <h2
            className="anim a-pop font-hand text-[4rem] font-bold leading-none"
            style={delay(0)}
          >
            Your turn.
          </h2>
          <p className="anim a-rise mt-4 text-lg" style={delay(150)}>
            Pick a repo you've been meaning to understand.
          </p>
          <div
            className="anim a-rise mx-auto mt-8 max-w-2xl"
            style={delay(300)}
          >
            <RepoBar tryUrl={GITHUB_REPO_URL} pulseAt={800} />
          </div>
        </Sequence>
      </main>

      {/* H9. Footer */}
      <footer className="mx-auto max-w-3xl px-4 pb-10 pt-4 text-center md:px-6">
        <Doodle kind="squiggle" className="h-3 w-full text-rule" />
        <p className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-pencil">
          <span>Built by Kasam Thapa Magar in Kathmandu</span>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="focus-ring text-leaf underline"
          >
            GitHub
          </a>
        </p>
        <p className="mt-2 text-xs text-pencil">
          React · TypeScript · Express · Supabase pgvector · Gemini 2.5 Flash
        </p>
      </footer>
    </div>
  );
}
