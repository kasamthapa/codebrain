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
        {children}
      </SketchButton>
      {copied && (
        <span
          role="status"
          className="sketch-sm absolute right-0 top-full z-20 mt-1.5 whitespace-nowrap bg-mint px-2 py-0.5 text-xs font-bold"
        >
          Copied ✓
        </span>
      )}
    </span>
  );
}
