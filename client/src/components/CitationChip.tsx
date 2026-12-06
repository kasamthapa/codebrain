import { githubLink } from "../lib/citations";
import Doodle from "./Doodle";

interface Props {
  path: string;
  lines?: string; // "42" or "42-51"
  repoUrl?: string;
}

export default function CitationChip({ path, lines, repoUrl }: Props) {
  const [start, end] = lines ? lines.split("-").map(Number) : [];
  // a bare filename can't be placed in the repo, so it gets no link
  const href =
    repoUrl && path.includes("/")
      ? githubLink(repoUrl, path, start, end)
      : null;
  const where = lines
    ? ` ${lines.includes("-") ? "lines" : "line"} ${lines.replace("-", "–")}`
    : "";
  const look =
    "highlight-mint inline-flex max-w-full items-start gap-1 align-baseline font-mono text-[13px] leading-6 text-ink";
  const body = (
    <>
      <Doodle kind="file" className="mt-1 h-3.5 w-3.5 shrink-0" />
      <span className="min-w-0 [overflow-wrap:anywhere]">
        {lines ? `${path}:${lines}` : path}
        {href && (
          <Doodle
            kind="external"
            className="ml-1 inline-block h-3 w-3 -translate-y-px align-middle"
          />
        )}
      </span>
    </>
  );

  return href ? (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      title={`Open ${path}${where} on GitHub`}
      className={`${look} focus-ring no-underline hover:underline`}
    >
      {body}
    </a>
  ) : (
    <span className={look}>{body}</span>
  );
}
