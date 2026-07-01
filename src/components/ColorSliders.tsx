/**
 * ColorSliders — three HSL sliders with gradient-track backgrounds.
 *
 * Each slider's track displays a gradient representing its range:
 *   • Hue:        full rainbow
 *   • Saturation: greyed-out → full saturation
 *   • Lightness:  black → current hue → white
 *
 * Fully accessible with visible labels, focus states, and ARIA.
 */

import { useId } from "react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface SliderDef {
  label: string;
  value: number;
  min: number;
  max: number;
  /** CSS gradient for the slider track. */
  gradient: string;
  /** Unit suffix displayed beside the value. */
  unit: string;
}

interface ColorSlidersProps {
  hue: number;
  saturation: number;
  lightness: number;
  onHueChange: (v: number) => void;
  onSaturationChange: (v: number) => void;
  onLightnessChange: (v: number) => void;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ColorSliders({
  hue,
  saturation,
  lightness,
  onHueChange,
  onSaturationChange,
  onLightnessChange,
}: ColorSlidersProps) {
  const idPrefix = useId();

  /* Build the three slider definitions */
  const sliders: (SliderDef & { onChange: (v: number) => void })[] = [
    {
      label: "Hue",
      value: hue,
      min: 0,
      max: 360,
      unit: "°",
      gradient:
        "linear-gradient(to right, hsl(0,100%,50%), hsl(60,100%,50%), hsl(120,100%,50%), hsl(180,100%,50%), hsl(240,100%,50%), hsl(300,100%,50%), hsl(360,100%,50%))",
      onChange: onHueChange,
    },
    {
      label: "Saturation",
      value: saturation,
      min: 0,
      max: 100,
      unit: "%",
      gradient: `linear-gradient(to right, hsl(${hue},0%,${lightness}%), hsl(${hue},100%,${lightness}%))`,
      onChange: onSaturationChange,
    },
    {
      label: "Lightness",
      value: lightness,
      min: 0,
      max: 100,
      unit: "%",
      gradient: `linear-gradient(to right, hsl(${hue},${saturation}%,0%), hsl(${hue},${saturation}%,50%), hsl(${hue},${saturation}%,100%))`,
      onChange: onLightnessChange,
    },
  ];

  return (
    <fieldset className="space-y-5" aria-label="HSL colour sliders">
      <legend className="sr-only">Adjust hue, saturation, and lightness</legend>

      {sliders.map(({ label, value, min, max, unit, gradient, onChange }) => {
        const id = `${idPrefix}-${label}`;
        return (
          <div key={label} className="group">
            {/* Label row */}
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor={id}
                className="font-heading text-xs font-semibold uppercase tracking-widest
                           text-white/50 group-hover:text-white/70
                           transition-colors duration-200"
              >
                {label}
              </label>
              <span
                className="font-mono text-sm text-white/80"
                aria-hidden="true"
              >
                {Math.round(value)}
                {unit}
              </span>
            </div>

            {/* Slider track wrapper — gradient background visible behind the
                transparent range input. */}
            <div
              className="relative h-3 rounded-full overflow-hidden
                         ring-1 ring-white/10"
              style={{ background: gradient }}
            >
              {/* Checkerboard under gradient (for visual context) */}
              <input
                id={id}
                type="range"
                min={min}
                max={max}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="slider-input absolute inset-0 w-full h-full
                           cursor-pointer appearance-none bg-transparent
                           focus-visible:outline-2 focus-visible:outline-offset-4
                           focus-visible:outline-white"
                aria-label={`${label}: ${Math.round(value)}${unit}`}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={Math.round(value)}
              />
            </div>
          </div>
        );
      })}
    </fieldset>
  );
}
