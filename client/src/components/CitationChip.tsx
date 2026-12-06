import { githubLink } from "../lib/citations";
import Doodle from "./Doodle";

interface Props {
  path: string;
  lines?: string; // "42" or "42-51"
  repoUrl?: string;
}

export default function CitationChip({ path, lines, repoUrl }: Props) {
  const [start, end] = lines ? lines.split("-").map(Number) : [];
  const href = repoUrl ? githubLink(repoUrl, path, start, end) : null;
  const where = lines
    ? ` ${lines.includes("-") ? "lines" : "line"} ${lines.replace("-", "–")}`
    : "";
  const look =
    "highlight-mint font-mono text-[13px] leading-6 text-ink [overflow-wrap:anywhere]";
  const body = (
    <>
      <Doodle
        kind="file"
        className="mr-1 inline-block h-3.5 w-3.5 -translate-y-px align-middle"
      />
      {lines ? `${path}:${lines}` : path}
      {href && (
        <Doodle
          kind="external"
          className="ml-1 inline-block h-3 w-3 -translate-y-px align-middle"
        />
      )}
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
