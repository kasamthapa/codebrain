import { useRef, useState } from "react";
import type { ReactNode } from "react";
import SketchButton from "./SketchButton";

interface Props {
  text: string | (() => string);
  label: string;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export default function CopyButton({
  text,
  label,
  disabled,
  className = "",
  children,
}: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  async function copy() {
    try {
      await navigator.clipboard.writeText(
        typeof text === "function" ? text() : text,
      );
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard blocked or unavailable: fail silently
    }
  }

  return (
    <span className={`relative inline-flex ${className}`}>
      <SketchButton
        variant="ghost"
        onClick={copy}
        disabled={disabled}
        aria-label={label}
        className="px-2 py-1 text-xs"
      >
        {/* both labels share one grid cell, so the button never changes size while they crossfade */}
        <span className="grid" aria-hidden="true">
          <span
            className={`inline-flex items-center gap-2 [grid-area:1/1] transition-opacity duration-[var(--t-fast)] ${copied ? "opacity-0" : "opacity-100"}`}
          >
            {children}
          </span>
          <span
            className={`flex items-center justify-center [grid-area:1/1] transition-opacity duration-[var(--t-fast)] ${copied ? "opacity-100" : "opacity-0"}`}
          >
            Copied ✓
          </span>
        </span>
      </SketchButton>
      <span role="status" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </span>
  );
}
