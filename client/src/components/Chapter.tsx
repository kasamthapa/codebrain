import { createContext, useContext, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useInView } from "../hooks/useInView";
import { useReducedMotion } from "../hooks/useReducedMotion";
import Sequence from "./Sequence";
import { delay } from "../lib/motion";

// Fades a section up once it scrolls into view. Final state at once under reduced motion.
export function Reveal({
  id,
  className = "",
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, threshold: 0.1 });
  return (
    <section
      ref={ref}
      id={id}
      className={`anim a-rise ${inView ? "play" : ""} ${className}`}
    >
      {children}
    </section>
  );
}

// true once this chapter has been the active scene (shots start their own timelines from it)
const SeenContext = createContext(false);
// eslint-disable-next-line react-refresh/only-export-components
export const useChapterSeen = () => useContext(SeenContext);

interface Props {
  number: string; // "01"
  kicker: string; // "The problem"
  heading: ReactNode;
  children?: ReactNode;
}

// One scene. It is the active scene while it covers the middle of the viewport: it is fully lit
// then and dimmed otherwise. The first time it becomes active its entrance plays.
export default function Chapter({ number, kicker, heading, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const active = useInView(ref, { rootMargin: "-45% 0px -45% 0px" });
  const [seen, setSeen] = useState(false);
  if (active && !seen) setSeen(true);

  return (
    <section
      ref={ref}
      className={`py-20 transition-opacity duration-[var(--t-slow)] ease-[var(--ease-film)] md:py-28 ${
        active || reduced ? "opacity-100" : "opacity-60 lg:opacity-[.35]"
      }`}
    >
      <SeenContext.Provider value={seen || reduced}>
        <Sequence when={seen}>
          <p
            data-kicker=""
            className="anim a-rise font-mono text-sm text-pencil"
            style={delay(0)}
          >
            {number} · {kicker}
          </p>
          <h2
            className="anim a-wipe mt-3 font-hand text-[2.75rem] font-bold leading-none md:text-[3.75rem]"
            style={delay(60)}
          >
            {heading}
          </h2>
          <div className="mt-6 font-sans text-lg leading-8">{children}</div>
        </Sequence>
      </SeenContext.Provider>
    </section>
  );
}
