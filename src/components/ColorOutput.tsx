/**
 * ColorOutput — displays colour values in HEX, RGB, and HSL formats
 * with one-click copy-to-clipboard and screen-reader announcements.
 */

import { useCallback } from "react";
import { hslToHex, hslToRgb, rgbToCss, hslToCss } from "../utils/color";

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */

interface ColorOutputProps {
  hue: number;
  saturation: number;
  lightness: number;
  /** Called after a value is copied so the parent can show a toast. */
  onCopy: (label: string) => void;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ColorOutput({
  hue,
  saturation,
  lightness,
  onCopy,
}: ColorOutputProps) {
  const hex = hslToHex(hue, saturation, lightness).toUpperCase();
  const rgb = hslToRgb(hue, saturation, lightness);
  const rgbStr = rgbToCss(rgb);
  const hslStr = hslToCss(hue, saturation, lightness);

  const copy = useCallback(
    async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        onCopy(label);
      } catch {
        /* Clipboard API may fail in insecure contexts — degrade gracefully */
      }
    },
    [onCopy],
  );

  const rows: { label: string; value: string }[] = [
    { label: "HEX", value: hex },
    { label: "RGB", value: rgbStr },
    { label: "HSL", value: hslStr },
  ];

  return (
    <div
      className="space-y-2"
      role="region"
      aria-label="Colour values"
    >
      {rows.map(({ label, value }) => (
        <button
          key={label}
          type="button"
          onClick={() => copy(value, label)}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3
                     bg-white/[0.04] hover:bg-white/[0.08]
                     border border-white/[0.06] hover:border-white/[0.12]
                     transition-colors duration-200
                     focus-visible:outline-2 focus-visible:outline-offset-2
                     focus-visible:outline-white
                     group cursor-copy"
          aria-label={`Copy ${label} value: ${value}`}
        >
          {/* Format badge */}
          <span
            className="font-heading shrink-0 text-[10px] font-bold uppercase tracking-widest
                       text-white/40 w-8 text-left"
          >
            {label}
          </span>

          {/* Value */}
          <span className="flex-1 text-left font-mono text-sm text-white/90 truncate">
            {value}
          </span>

          {/* Copy icon */}
          <svg
            className="w-4 h-4 text-white/30 group-hover:text-white/60
                       transition-colors duration-200 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
        </button>
      ))}
    </div>
  );
}
