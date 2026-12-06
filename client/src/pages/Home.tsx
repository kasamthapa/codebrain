import { Link } from "react-router-dom";
import Chapter, { Reveal } from "../components/Chapter";
import CitationChip from "../components/CitationChip";
import CodeBlock from "../components/CodeBlock";
import Doodle from "../components/Doodle";
import RepoBar from "../components/RepoBar";
import DrawPath from "../components/DrawPath";
import Sequence from "../components/Sequence";
import StickyNote from "../components/StickyNote";
import { delay } from "../lib/motion";

const GITHUB_REPO_URL = "https://github.com/kasamthapa/codebrain";

// a wobbly vertical line that tiles down the margin (stroke is the "rule" colour)
const THREAD = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="120" viewBox="0 0 12 120" fill="none" stroke="#E4DCCB" stroke-width="2" stroke-linecap="round"><path d="M6 0 C0 15 0 45 6 60 C12 75 12 105 6 120"/></svg>`,
)}")`;

const DEMO_CODE = `13: const response = await ai.models.embedContent({
14:   model: "gemini-embedding-001",
15:   contents: [question],`;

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

export default function Home() {
  return (
    <div className="overflow-x-clip">
      {/* H2. Nav */}
      <header className="play a-fade mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-6">
        <Link
          to="/"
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
        <div className="relative mx-auto max-w-3xl px-4 md:px-6">
          <div
            aria-hidden="true"
            className="absolute -left-4 top-0 hidden h-full w-3 bg-repeat-y lg:block"
            style={{ backgroundImage: THREAD }}
          />

          <Chapter
            number="01"
            kicker="The problem"
            heading={
              <>
                You open a new repo.
                <Doodle
                  kind="tabs"
                  className="ml-3 inline-block h-16 w-16 align-middle text-pencil"
                />
              </>
            }
          >
            <p className="max-w-xl">
              There's a README, a src folder, and forty files that all look
              important. You only want to know how one feature works.
            </p>
          </Chapter>

          <Chapter
            number="02"
            kicker="The question"
            heading="So you ask it instead."
          >
            <p className="max-w-xl">
              Type a question the way you'd ask a teammate. CodeBrain finds the
              code that answers it and explains it in plain words.
            </p>
            <figure className="mt-10">
              <div
                aria-hidden="true"
                inert
                className="rounded-2xl border-[1.5px] border-ink bg-card p-4 md:p-5"
              >
                <div className="flex flex-col items-end">
                  <span className="font-hand text-xl font-bold">you</span>
                  <StickyNote color="butter" className="max-w-[90%] text-base">
                    How does the ask endpoint pick which code to use?
                  </StickyNote>
                </div>
                <div className="mt-4">
                  <span className="font-hand text-xl font-bold text-leaf">
                    codebrain
                  </span>
                  <div className="sketch-sm min-w-0 bg-paper px-3 py-3 text-base leading-7">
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
              <figcaption className="mt-3 text-sm text-pencil">
                Example answer
              </figcaption>
            </figure>
          </Chapter>

          <Chapter
            number="03"
            kicker="The proof"
            heading="And it shows its work."
          >
            <p className="max-w-xl">
              Every answer points to the exact file and lines it used. One click
              opens them on GitHub, so you never have to take its word for it.
            </p>
            <div className="mt-10 pb-2">
              <div className="my-2 max-w-[80%] origin-left scale-125">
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
                <span>opens on GitHub</span>
                <Doodle kind="arrow" className="h-6 w-14 -rotate-[25deg]" />
              </div>
            </div>
          </Chapter>

          <Chapter
            number="04"
            kicker="Behind the scenes"
            heading="What happens when you ask"
          >
            <ol className="max-w-xl space-y-5">
              {PIPELINE.map((line, i) => (
                <li key={line} className="flex items-start gap-4">
                  <span
                    aria-hidden="true"
                    className="w-8 shrink-0 font-hand text-5xl font-bold leading-[0.9] text-leaf"
                  >
                    {i + 1}
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
            <p className="mt-8 max-w-xl text-pencil">
              Follow-up questions remember your last few turns.
            </p>
          </Chapter>

          <Chapter
            number="05"
            kicker="The receipts"
            heading="Tested, honestly."
          >
            <dl className="divide-y divide-rule md:grid md:grid-cols-[1.3fr_1fr_1fr] md:divide-x md:divide-y-0">
              {STATS.map((s) => (
                <div
                  key={s.label}
                  className="min-w-0 py-6 first:pt-0 md:px-6 md:py-0 md:first:pl-0 md:last:pr-0"
                >
                  <dt className="text-sm text-pencil">{s.label}</dt>
                  <dd className="mt-1 font-hand text-5xl font-bold leading-none text-ink">
                    {s.value}
                  </dd>
                  <dd className="mt-2 text-sm leading-6 text-pencil">
                    {s.context}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 max-w-xl text-sm leading-6 text-pencil">
              Small hand-run tests, one run each, before and after specific
              fixes.
            </p>
          </Chapter>
        </div>

        {/* H8. Final chapter */}
        <Reveal className="mx-auto max-w-3xl px-4 py-20 text-center md:px-6 md:py-28">
          <h2 className="font-hand text-[4rem] font-bold leading-none">
            Your turn.
          </h2>
          <p className="mt-4 text-lg">
            Pick a repo you've been meaning to understand.
          </p>
          <div className="mx-auto mt-8 max-w-2xl">
            <RepoBar tryUrl={GITHUB_REPO_URL} />
          </div>
        </Reveal>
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
