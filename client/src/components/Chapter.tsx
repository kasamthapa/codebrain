import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

// Fades a section up the first time it scrolls into view. Shown at once under reduced motion.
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
