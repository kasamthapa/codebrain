import { useEffect, useState } from "react";
import type { RefObject } from "react";

interface Options {
  once?: boolean; // stop observing after the first hit
  rootMargin?: string;
  threshold?: number;
}

export function useInView(
  ref: RefObject<Element | null>,
  { once = false, rootMargin, threshold = 0 }: Options = {},
) {
  // without IntersectionObserver there is nothing to wait for
  const [inView, setInView] = useState(
    () => typeof IntersectionObserver === "undefined",
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (once && entry.isIntersecting) io.disconnect();
      },
      { rootMargin, threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, rootMargin, threshold]);

  return inView;
}
