import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { useReducedMotion } from "./useReducedMotion";

// Writes --progress (0..1: how far the viewport's centre line has travelled through the
// element) straight onto the element, with no React re-render. One passive scroll listener
// and one requestAnimationFrame per frame. onProgress runs inside the same frame.
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  onProgress?: (progress: number) => void,
) {
  const reduced = useReducedMotion();
  const callback = useRef(onProgress);
  useEffect(() => {
    callback.current = onProgress;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = (p: number) => {
      el.style.setProperty("--progress", String(p));
      callback.current?.(p);
    };
    // reduced motion: fully drawn, nothing follows the scroll
    if (reduced) {
      apply(1);
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = (window.innerHeight / 2 - r.top) / r.height;
      apply(Math.min(1, Math.max(0, p)));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const ro =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(schedule);
    ro?.observe(el);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro?.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref, reduced]);
}
