import CopyButton from "./CopyButton";
import Doodle from "./Doodle";

// "46: const x = 1" -> gutter "46", text "const x = 1"
const NUMBERED = /^\s*(\d+):(?: )?(.*)$/;

// reveal: how many lines are visible so far (they keep their space); omit to show all
export default function CodeBlock({
  code,
  reveal,
}: {
  code: string;
  reveal?: number;
}) {
  const lines = code
    .replace(/\n$/, "")
    .split("\n")
    .map((line) => {
      const m = NUMBERED.exec(line);
      return m ? { n: m[1], text: m[2] } : { n: "", text: line };
    });
  const hasGutter = lines.some((l) => l.n);
  const digits = Math.max(...lines.map((l) => l.n.length));

  return (
    <div className="relative my-3 max-w-full">
      <pre className="sketch-sm max-w-full overflow-x-auto bg-paper-2 pb-3 pt-12 text-[13px] leading-6">
        <code className="block w-max min-w-full pr-3 font-mono">
          {lines.map((l, i) => (
            <div
              key={i}
              className={`flex min-h-6 transition-opacity duration-[var(--t-fast)] ${reveal !== undefined && i >= reveal ? "opacity-0" : ""}`}
            >
              {hasGutter && (
                <span
                  className="shrink-0 select-none border-r border-rule pl-3 pr-2 text-right text-pencil"
                  style={{ minWidth: `calc(${digits}ch + 1.25rem)` }}
                >
                  {l.n}
                </span>
              )}
              <span className="whitespace-pre pl-3">{l.text}</span>
            </div>
          ))}
        </code>
      </pre>
      <div className="absolute right-2 top-1">
        {/* copies the code without the gutter line numbers */}
        <CopyButton
          text={() => lines.map((l) => l.text).join("\n")}
          label="Copy code"
        >
          <Doodle kind="copy" className="h-4 w-4" />
          Copy
        </CopyButton>
      </div>
    </div>
  );
}
