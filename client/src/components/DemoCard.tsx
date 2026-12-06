import { useEffect, useRef, useState } from "react";
import { useChapterSeen } from "./Chapter";
import CitationChip from "./CitationChip";
import CodeBlock from "./CodeBlock";
import StickyNote from "./StickyNote";
import { useInView } from "../hooks/useInView";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { delay } from "../lib/motion";

const QUESTION = "How does the ask endpoint pick which code to use?";
const ANSWER =
  "It embeds your question first, then looks up the closest chunks of code.";
const CODE = `13: const response = await ai.models.embedContent({
14:   model: "gemini-embedding-001",
15:   contents: [question],`;
const CODE_LINES = 3;

// 0 empty card, 1 card in, 2 typing, 3 thinking, 4 answer, 5 chip, 6 code lines
const FINAL = 6;

// The demo plays once, about 3.5 s: card, typed question, thinking, answer, chip, code lines.
// Under reduced motion the finished card shows at once. The animated layer is aria-hidden and a
// visually hidden copy carries the finished text.
export default function DemoCard() {
  const ref = useRef<HTMLElement>(null);
  const seen = useChapterSeen();
  const visible = useInView(ref, { once: true, threshold: 0.4 });
  const reduced = useReducedMotion();
  const go = seen && visible;
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState(0);
  const [lines, setLines] = useState(0);

  useEffect(() => {
    if (!go || reduced) return;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) =>
      timers.push(window.setTimeout(fn, ms));
    at(0, () => setStep(1));
    at(450, () => {
      setStep(2);
      const id = window.setInterval(
        () => setTyped((n) => Math.min(n + 1, QUESTION.length)),
        28,
      );
      timers.push(id);
    });
    const typingEnds = 450 + QUESTION.length * 28;
    at(typingEnds + 30, () => setStep(3));
    at(typingEnds + 30 + 700, () => setStep(4));
    at(typingEnds + 30 + 700 + 300, () => setStep(5));
    for (let i = 1; i <= CODE_LINES; i++) {
      at(typingEnds + 30 + 700 + 500 + i * 120, () => {
        setStep(6);
        setLines(i);
      });
    }
    return () => {
      timers.forEach((id) => {
        window.clearTimeout(id);
        window.clearInterval(id);
      });
    };
  }, [go, reduced]);

  const s = reduced ? FINAL : step;
  const n = reduced ? QUESTION.length : typed;
  const shown = reduced ? CODE_LINES : lines;
  const on = (min: number) => (s >= min ? "play" : "");

  return (
    <figure ref={ref} className="mt-10">
      <div
        aria-hidden="true"
        inert
        data-own=""
        className={`anim a-fade ${on(1)} rounded-2xl border-[1.5px] border-ink bg-card p-4 md:p-5`}
      >
        <div className="flex flex-col items-end">
          <span className="font-hand text-xl font-bold">you</span>
          <StickyNote color="butter" className="max-w-[90%] text-base">
            {QUESTION.slice(0, n)}
            <span
              className={`-mr-[2px] ml-px inline-block h-[1.1em] w-[2px] animate-[blink_1s_step-end_infinite] bg-ink align-text-bottom ${s === 2 ? "" : "opacity-0"}`}
            />
            <span className="opacity-0">{QUESTION.slice(n)}</span>
          </StickyNote>
        </div>
        <div className="mt-4">
          <span
            data-own=""
            className={`anim a-fade ${on(3)} font-hand text-xl font-bold text-leaf`}
          >
            codebrain
            <span
              className={`ml-2 font-sans text-sm font-normal text-pencil transition-opacity duration-[var(--t-fast)] ${s === 3 ? "opacity-100" : "opacity-0"}`}
            >
              · thinking{" "}
              <span className="dots ml-1 align-middle">
                <i />
                <i />
                <i />
              </span>
            </span>
          </span>
          <div
            data-own=""
            className={`anim a-rise ${on(4)} sketch-sm min-w-0 bg-paper px-3 py-3 text-base leading-7`}
          >
            <p
              data-own=""
              className={`anim a-fade ${on(4)}`}
              style={delay(200)}
            >
              {ANSWER}
            </p>
            <p className="mt-2">
              <span data-own="" className={`anim a-pop ${on(5)} inline-block`}>
                <CitationChip
                  path="server/src/services/retrieval.service.ts"
                  lines="13-15"
                />
              </span>
            </p>
            <CodeBlock code={CODE} reveal={shown} />
          </div>
        </div>
      </div>
      <figcaption
        data-own=""
        className={`anim a-fade ${on(1)} mt-3 text-sm text-pencil`}
      >
        Example answer
      </figcaption>
      <p className="sr-only">
        You asked: {QUESTION} CodeBrain answered: {ANSWER}
        server/src/services/retrieval.service.ts lines 13-15. {CODE}
      </p>
    </figure>
  );
}
