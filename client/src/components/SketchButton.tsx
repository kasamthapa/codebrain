import type { ButtonHTMLAttributes } from "react";

const VARIANT = { primary: "bg-butter", ghost: "bg-paper" } as const;

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANT;
}

export default function SketchButton({
  variant = "primary",
  type = "button",
  className = "",
  ...rest
}: Props) {
  return (
    <button
      type={type}
      className={`sketch-sm sketch-press focus-ring inline-flex min-h-10 items-center justify-center gap-2 px-4 py-2 font-bold text-ink disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT[variant]} ${className}`}
      {...rest}
    />
  );
}
