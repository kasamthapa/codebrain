import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useScrollProgress } from "../hooks/useScrollProgress";
import DrawPath from "./DrawPath";

const W = 16; // thread svg width in px; the line runs down x = 8

// A hand-wobbly vertical path, built once per height from alternating S-curves.
function threadPath(h: number) {
  let d = "M8 0";
  let y = 0;
  let dir = 1;
  while (y < h) {
    const seg = Math.min(90, h - y);
    d += ` C${8 + dir * 5} ${y + seg * 0.3} ${8 - dir * 5} ${y + seg * 0.7} 8 ${y + seg}`;
    y += seg;
    dir = -dir;
  }
  return d;
}

interface Geometry {
  h: number;
  d: string;
  ys: number[]; // centre line of each chapter's number line, from the container's top
}

// Wraps the chapters. A line draws itself down the margin as you scroll (a pencil tip rides
// its end), a marker lights at each chapter, and phones get a slim straight version.
// The scroll handler writes --progress and toggles classes directly, with no React state.
export default function StoryThread({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const trackRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const markerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const lastProgress = useRef(0);
  const reduced = useReducedMotion();
  const [geo, setGeo] = useState<Geometry>({ h: 0, d: "", ys: [] });

  const paint = useCallback(
    (p: number) => {
      lastProgress.current = p;
      const track = trackRef.current;
      if (!track || !geo.d) return;
      const tip = track.getPointAtLength(p * track.getTotalLength());
      dotRef.current?.style.setProperty(
        "transform",
        `translate(${tip.x}px, ${tip.y}px)`,
      );
      markerRefs.current.forEach((m, i) =>
        m?.classList.toggle("is-lit", tip.y >= geo.ys[i]),
      );
    },
    [geo],
  );
  useScrollProgress(ref, paint);
  // new geometry (resize, fonts loading): place the tip and markers again
  useEffect(() => paint(lastProgress.current), [paint]);

  // measure on resize only
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      const h = el.offsetHeight;
      const ys = [...el.querySelectorAll<HTMLElement>("[data-kicker]")].map(
        (k) => k.offsetTop + k.offsetHeight / 2,
      );
      setGeo((g) =>
        g.h === h && g.ys.join() === ys.join()
          ? g
          : { h, d: threadPath(h), ys },
      );
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative mx-auto max-w-3xl px-4 md:px-6">
      {/* desktop thread */}
      <div
        aria-hidden="true"
        className="absolute -left-8 top-0 hidden h-full lg:block"
        style={{ width: W }}
      >
        {geo.d && (
          <svg
            width={W}
            height={geo.h}
            viewBox={`0 0 ${W} ${geo.h}`}
            fill="none"
            strokeWidth={2}
            strokeLinecap="round"
            className="absolute left-0 top-0 overflow-visible"
          >
            <path
              ref={trackRef}
              d={geo.d}
              stroke="currentColor"
              className="text-rule"
            />
            <DrawPath
              mode="scroll"
              d={geo.d}
              stroke="currentColor"
              className="text-ink"
            />
            {!reduced && (
              <circle
                ref={dotRef}
                r={3}
                fill="currentColor"
                className="text-leaf"
              />
            )}
          </svg>
        )}
        {geo.ys.map((y, i) => (
          <span
            key={i}
            ref={(el) => {
              markerRefs.current[i] = el;
            }}
            className="marker absolute left-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-rule bg-paper"
            style={{ top: y }}
          />
        ))}
      </div>

      {/* phone thread: a straight 2px track, the drawn part scales with --progress */}
      <div
        aria-hidden="true"
        className="absolute left-1 top-0 h-full w-0.5 bg-rule lg:hidden"
      >
        <div
          className="h-full w-full origin-top bg-ink"
          style={{ transform: "scaleY(var(--progress, 0))" }}
        />
      </div>

      {children}
    </div>
  );
}
