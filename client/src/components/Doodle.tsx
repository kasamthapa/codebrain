// Small hand-wobbled SVGs. They draw in currentColor, so colour them with a text-* class.
const SHAPES = {
  underline: {
    viewBox: "0 0 200 14",
    d: "M3 9 C35 3 70 12 105 7 S170 4 197 8",
    width: 8,
    stretch: true,
  },
  squiggle: {
    viewBox: "0 0 400 12",
    d: "M2 6 C20 0 30 12 50 6 S90 0 110 6 S150 12 170 6 S210 0 230 6 S270 12 290 6 S330 0 350 6 S385 10 398 6",
    width: 2,
    stretch: true,
  },
  arrow: {
    viewBox: "0 0 80 24",
    d: "M3 13 C20 5 38 21 70 12 M60 4 L71 12 L60 19",
    width: 2.5,
  },
  star: {
    viewBox: "0 0 24 24",
    d: "M12 2.8 L14.5 9.2 L21.2 9.6 L16 13.9 L17.8 20.4 L12.1 16.7 L6.1 20.5 L7.9 13.8 L2.7 9.5 L9.5 9.1 Z",
    width: 1.8,
  },
  circle: {
    viewBox: "0 0 40 40",
    d: "M21 3.5 C31.5 3 38 11 37 21 C36 31.5 28 37.5 18.5 36.5 C8.5 35.5 2.5 27.5 3.5 18 C4.5 9 12 3.5 23 4.5",
    width: 2,
  },
  file: {
    viewBox: "0 0 24 24",
    d: "M6 3 H14 L19 8 V21 H6 Z M14 3 V8 H19",
    width: 1.8,
  },
  external: {
    viewBox: "0 0 24 24",
    d: "M14 4 H20 V10 M20 4 L11 13 M18 14 V20 H5 V7 H10",
    width: 1.8,
  },
  copy: {
    viewBox: "0 0 24 24",
    d: "M9 9 H20 V20 H9 Z M5 15 V4 H16",
    width: 1.8,
  },
  trash: {
    viewBox: "0 0 24 24",
    d: "M4 7 H20 M9 7 V4 H15 V7 M6 7 L7 21 H17 L18 7 M10 11 V17 M14 11 V17",
    width: 1.8,
  },
  send: {
    viewBox: "0 0 24 24",
    d: "M12 20 V5 M5 11.5 L12 4.5 L19 11.5",
    width: 2.2,
  },
  code: {
    viewBox: "0 0 24 24",
    d: "M8 7 L3 12 L8 17 M16 7 L21 12 L16 17 M14 4 L10 20",
    width: 1.8,
  },
  lines: {
    viewBox: "0 0 24 24",
    d: "M4 6 H20 M4 12 H20 M4 18 H13",
    width: 1.8,
  },
  stream: {
    viewBox: "0 0 24 24",
    d: "M3 8 C6 4 9 12 12 8 S18 4 21 8 M3 16 C6 12 9 20 12 16 S18 12 21 16",
    width: 1.8,
  },
  // a messy pile of overlapping browser windows
  tabs: {
    viewBox: "0 0 120 80",
    d: "M10 20 L58 12 L66 54 L18 62 Z M12 30 L61 22 M40 14 L92 18 L88 62 L36 58 Z M39 26 L90 29 M62 36 L110 30 L116 68 L68 74 Z M63 46 L112 41 M20 44 L44 40 M72 56 L98 53",
    width: 2,
  },
} as const;

// GitHub mark (filled, not stroked)
const GITHUB =
  "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z";

export type DoodleKind = keyof typeof SHAPES | "github";

export default function Doodle({
  kind,
  className,
}: {
  kind: DoodleKind;
  className?: string;
}) {
  if (kind === "github") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
        className={className}
      >
        <path d={GITHUB} />
      </svg>
    );
  }
  const shape = SHAPES[kind];
  const stretch = "stretch" in shape;
  return (
    <svg
      viewBox={shape.viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={shape.width}
      strokeLinecap="round"
      strokeLinejoin="round"
      preserveAspectRatio={stretch ? "none" : undefined}
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d={shape.d} vectorEffect={stretch ? "non-scaling-stroke" : undefined} />
    </svg>
  );
}
