/**
 * ColorHistory — a row of recently-picked colour swatches that can be
 * recalled with a single click.
 */

import { hslToHex, contrastColor, type HSL } from "../utils/color";

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */

interface ColorHistoryProps {
  history: HSL[];
  onSelect: (h: number, s: number, l: number) => void;
  reducedMotion: boolean;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ColorHistory({
  history,
  onSelect,
  reducedMotion,
}: ColorHistoryProps) {
  if (history.length === 0) return null;

  return (
    <div role="region" aria-label="Colour history">
      <p className="font-heading text-[10px] font-semibold uppercase tracking-widest text-white/40 mb-2">
        Recent
      </p>
      <div className="flex gap-2 flex-wrap" role="list" aria-label="Recent colours">
        {history.map((c, i) => {
          const hex = hslToHex(c.h, c.s, c.l).toUpperCase();
          const border = contrastColor(c.h, c.s, c.l) === "#ffffff"
            ? "border-white/15"
            : "border-black/15";
          return (
            <button
              key={`${i}-${hex}`}
              type="button"
              role="listitem"
              onClick={() => onSelect(c.h, c.s, c.l)}
              className={`w-8 h-8 rounded-full border ${border}
                         ${reducedMotion ? "" : "transition-transform duration-200 hover:scale-125"}
                         focus-visible:outline-2 focus-visible:outline-offset-2
                         focus-visible:outline-white cursor-pointer`}
              style={{ background: hex }}
              aria-label={`Select saved colour ${hex}`}
              title={hex}
            />
          );
        })}
      </div>
    </div>
  );
}
