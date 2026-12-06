import { useEffect, useRef } from "react";
import type { ElementType, ReactNode } from "react";
import { useInView } from "../hooks/useInView";
import { useReducedMotion } from "../hooks/useReducedMotion";

interface Props {
  as?: ElementType;
  id?: string;
  className?: string;
  base?: number; // ms before the first child
  step?: number; // ms between children
  when?: boolean; // start now instead of when scrolled into view
  threshold?: number;
  children: ReactNode;
}

// Starts every `.anim` inside it (in DOM order) once it is in view. The Nth one gets the
// delay base + N * step unless it already has its own --d. Reduced motion: all play at once.
export default function Sequence({
  as: Tag = "div",
  base = 0,
  step = 100,
  when,
  threshold = 0.15,
  children,
  ...rest
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, threshold });
  const go = (when ?? inView) || reduced;

  useEffect(() => {
    const root = ref.current;
    if (!root || !go) return;
    root
      .querySelectorAll<HTMLElement>(".anim:not([data-own])")
      .forEach((el, i) => {
        if (!reduced && !el.style.getPropertyValue("--d")) {
          el.style.setProperty("--d", `${base + i * step}ms`);
        }
        el.classList.add("play");
      });
  }, [go, base, step, reduced]);

  return (
    <Tag ref={ref} {...rest}>
      {children}
    </Tag>
  );
}
