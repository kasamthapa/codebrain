import { useRef } from "react";
import type { ReactNode } from "react";
import { useInView } from "../hooks/useInView";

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

interface Props {
  number: string; // "01"
  kicker: string; // "The problem"
  heading: ReactNode;
  children?: ReactNode;
}

export default function Chapter({ number, kicker, heading, children }: Props) {
  return (
    <Reveal className="py-20 md:py-28">
      <p className="font-mono text-sm text-pencil">
        {number} · {kicker}
      </p>
      <h2 className="mt-3 font-hand text-[2.75rem] font-bold leading-none md:text-[3.75rem]">
        {heading}
      </h2>
      <div className="mt-6 font-sans text-lg leading-8">{children}</div>
    </Reveal>
  );
}
