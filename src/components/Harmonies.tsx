/**
 * Harmonies — renders the five classic colour harmonies as interactive
 * swatch rows.  Clicking a swatch selects that colour.
 */

import { useMemo, useState } from "react";
import {
  getHarmonies,
  hslToHex,
  contrastColor,
  type HSL,
  type HarmonySet,
} from "../utils/color";

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */

interface HarmoniesProps {
  hue: number;
  saturation: number;
  lightness: number;
  onSelect: (h: number, s: number, l: number) => void;
  reducedMotion: boolean;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function Harmonies({
  hue,
  saturation,
  lightness,
  onSelect,
  reducedMotion,
}: HarmoniesProps) {
  const [expanded, setExpanded] = useState<string | null>("Complementary");

  const harmonies: HarmonySet[] = useMemo(
    () => getHarmonies(hue, saturation, lightness),
    [hue, saturation, lightness],
  );

  return (
    <div
      className="space-y-2"
      role="region"
      aria-label="Colour harmonies"
    >
      {harmonies.map(({ name, colors }) => {
        const isOpen = expanded === name;
        return (
          <div key={name}>
            {/* Accordion header */}
            <button
              type="button"
              onClick={() => setExpanded(isOpen ? null : name)}
              className="flex w-full items-center justify-between rounded-xl px-4 py-3
                         bg-white/[0.04] hover:bg-white/[0.08]
                         border border-white/[0.06] hover:border-white/[0.12]
                         transition-colors duration-200
                         focus-visible:outline-2 focus-visible:outline-offset-2
                         focus-visible:outline-white"
              aria-expanded={isOpen}
              aria-controls={`harmony-${name}`}
            >
              <span className="font-heading text-xs font-semibold uppercase tracking-widest text-white/50">
                {name}
              </span>

              {/* Mini swatch previews */}
              <div className="flex gap-1.5" aria-hidden="true">
                {colors.map((c, i) => (
                  <span
                    key={i}
                    className={`block w-5 h-5 rounded-full border border-white/10
                               ${reducedMotion ? "" : "transition-transform duration-200"}`}
                    style={{ background: hslToHex(c.h, c.s, c.l) }}
                  />
                ))}

                {/* Chevron */}
                <svg
                  className={`w-4 h-4 text-white/40 ml-1 transition-transform duration-200
                             ${isOpen ? "rotate-180" : ""}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </div>
            </button>

            {/* Expanded swatch panel */}
            {isOpen && (
              <div
                id={`harmony-${name}`}
                className="flex gap-2 mt-2 pl-1"
                role="list"
                aria-label={`${name} swatches`}
              >
                {colors.map((c: HSL, i: number) => {
                  const hex = hslToHex(c.h, c.s, c.l).toUpperCase();
                  const textCol = contrastColor(c.h, c.s, c.l);
                  return (
                    <button
                      key={i}
                      type="button"
                      role="listitem"
                      onClick={() => onSelect(c.h, c.s, c.l)}
                      className={`flex-1 min-w-0 rounded-xl py-4 text-center
                                 border border-white/10 hover:border-white/20
                                 ${reducedMotion ? "" : "transition-all duration-200 hover:scale-105"}
                                 focus-visible:outline-2 focus-visible:outline-offset-2
                                 focus-visible:outline-white cursor-pointer`}
                      style={{ background: hex, color: textCol }}
                      aria-label={`Select colour ${hex}`}
                    >
                      <span className="text-[10px] font-mono font-bold opacity-80">
                        {hex}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
