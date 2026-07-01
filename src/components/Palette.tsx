/**
 * Palette — generates and displays tints (lighter) and shades (darker)
 * of the current colour. Clicking a swatch selects that colour.
 */

import { useMemo } from "react";
import {
  getTints,
  getShades,
  hslToHex,
  contrastColor,
  type HSL,
} from "../utils/color";

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */

interface PaletteProps {
  hue: number;
  saturation: number;
  lightness: number;
  onSelect: (h: number, s: number, l: number) => void;
  /** Called to copy hex value to clipboard. */
  onCopy: (label: string) => void;
  reducedMotion: boolean;
}

/* ------------------------------------------------------------------ */
/*  Swatch row                                                         */
/* ------------------------------------------------------------------ */

function SwatchRow({
  label,
  colors,
  onSelect,
  onCopy,
  reducedMotion,
}: {
  label: string;
  colors: HSL[];
  onSelect: (h: number, s: number, l: number) => void;
  onCopy: (label: string) => void;
  reducedMotion: boolean;
}) {
  return (
    <div>
      <p className="font-heading text-[10px] font-semibold uppercase tracking-widest text-white/40 mb-2">
        {label}
      </p>
      <div className="flex gap-1.5" role="list" aria-label={`${label} swatches`}>
        {colors.map((c, i) => {
          const hex = hslToHex(c.h, c.s, c.l).toUpperCase();
          const textCol = contrastColor(c.h, c.s, c.l);
          return (
            <button
              key={i}
              type="button"
              role="listitem"
              onClick={() => {
                onSelect(c.h, c.s, c.l);
              }}
              onDoubleClick={async () => {
                try {
                  await navigator.clipboard.writeText(hex);
                  onCopy("HEX");
                } catch { /* */ }
              }}
              className={`flex-1 aspect-square rounded-lg min-w-0
                         border border-white/[0.06] hover:border-white/20
                         ${reducedMotion ? "" : "transition-all duration-200 hover:scale-110"}
                         focus-visible:outline-2 focus-visible:outline-offset-2
                         focus-visible:outline-white cursor-pointer
                         flex items-center justify-center`}
              style={{ background: hex, color: textCol }}
              aria-label={`Select ${label.toLowerCase().slice(0, -1)} ${hex}`}
              title={hex}
            >
              <span className="text-[7px] font-mono font-bold opacity-0 hover:opacity-70
                             transition-opacity duration-150 select-none pointer-events-none">
                {hex}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function Palette({
  hue,
  saturation,
  lightness,
  onSelect,
  onCopy,
  reducedMotion,
}: PaletteProps) {
  const tints = useMemo(
    () => getTints(hue, saturation, lightness),
    [hue, saturation, lightness],
  );
  const shades = useMemo(
    () => getShades(hue, saturation, lightness),
    [hue, saturation, lightness],
  );

  return (
    <div className="space-y-4" role="region" aria-label="Tints and shades palette">
      <SwatchRow
        label="Tints"
        colors={tints}
        onSelect={onSelect}
        onCopy={onCopy}
        reducedMotion={reducedMotion}
      />
      <SwatchRow
        label="Shades"
        colors={shades}
        onSelect={onSelect}
        onCopy={onCopy}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}
