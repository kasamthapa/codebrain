import type { HTMLAttributes, ReactNode } from "react";

const COLOR = {
  butter: "bg-butter",
  mint: "bg-mint",
  blossom: "bg-blossom",
  lilac: "bg-lilac",
  sky: "bg-sky",
} as const;

interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "color"> {
  color: keyof typeof COLOR;
  rotate?: number;
  title?: string;
  children?: ReactNode;
}

export default function StickyNote({
  color,
  rotate = 0,
  title,
  className = "",
  style,
  children,
  ...rest
}: Props) {
  return (
    <div
      className={`sketch-sm text-ink ${COLOR[color]} ${className}`}
      style={{ transform: rotate ? `rotate(${rotate}deg)` : undefined, ...style }}
      {...rest}
    >
      <div className="px-3 py-2">
        {title && (
          <p className="font-hand text-xl font-bold leading-tight">{title}</p>
        )}
        {children}
      </div>
    </div>
  );
}
