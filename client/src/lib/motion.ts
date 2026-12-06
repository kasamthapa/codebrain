import type { CSSProperties } from "react";

// style={delay(120)} -> the --d start delay read by the .play utility
export const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
