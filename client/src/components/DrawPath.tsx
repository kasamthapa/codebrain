import { useLayoutEffect, useRef } from "react";
import type { CSSProperties, SVGProps } from "react";
import { useInView } from "../hooks/useInView";

interface Props extends Omit<SVGProps<SVGPathElement>, "ref"> {
  d: string;
  // "once": draws a single time when it comes into view (or when `when` turns true)
  // "scroll": follows --progress from the nearest ancestor that sets it
  mode?: "once" | "scroll";
  delay?: number; // ms
  duration?: number; // ms
  when?: boolean;
}

// Put inside an <svg>. Strokes are drawn with the dash trick, so give it stroke props.
export default function DrawPath({
  d,
  mode = "once",
  delay = 0,
  duration = 500,
  when,
  className = "",
  style,
  ...rest
}: Props) {
  const ref = useRef<SVGPathElement>(null);
  const seen = useInView(ref, { once: true, threshold: 0.1 });

  useLayoutEffect(() => {
    const p = ref.current;
    if (p) p.style.setProperty("--len", String(Math.ceil(p.getTotalLength())));
  }, [d]);

  if (mode === "scroll") {
    return (
      <path
        ref={ref}
        d={d}
        className={`draw-scroll ${className}`}
        style={style}
        {...rest}
      />
    );
  }
  const play = when ?? seen;
  return (
    <path
      ref={ref}
      d={d}
      data-own=""
      className={`anim a-draw ${play ? "play" : ""} ${className}`}
      style={
        {
          "--d": `${delay}ms`,
          "--dur": `${duration}ms`,
          ...style,
        } as CSSProperties
      }
      {...rest}
    />
  );
}
