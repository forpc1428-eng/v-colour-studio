/**
 * Color utility functions for HSL/RGB/Hex conversion,
 * color harmony generation, and palette creation.
 *
 * All angles are in degrees (0–360), percentages in 0–100.
 */

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface HSL {
  h: number; // 0–360
  s: number; // 0–100
  l: number; // 0–100
}

export interface RGB {
  r: number; // 0–255
  g: number; // 0–255
  b: number; // 0–255
}

/* ------------------------------------------------------------------ */
/*  Core conversions                                                   */
/* ------------------------------------------------------------------ */

/**
 * Convert HSL to RGB using the CSS Color Level 4 algorithm.
 */
export function hslToRgb(h: number, s: number, l: number): RGB {
  const sn = s / 100;
  const ln = l / 100;

  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;

  let r = 0,
    g = 0,
    b = 0;

  if (h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
}

/**
 * Convert RGB (0-255) to HSL.
 */
export function rgbToHsl(r: number, g: number, b: number): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0,
    s = 0,
    l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/**
 * Convert an RGB triplet to a six-digit hex string (e.g. "#ff8800").
 */
export function rgbToHex({ r, g, b }: RGB): string {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0"))
      .join("")
  );
}

/**
 * Shorthand: HSL → hex.
 */
export function hslToHex(h: number, s: number, l: number): string {
  return rgbToHex(hslToRgb(h, s, l));
}

/**
 * Format an HSL value as a CSS string.
 */
export function hslToCss(h: number, s: number, l: number): string {
  return `hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`;
}

/**
 * Format an RGB value as a CSS string.
 */
export function rgbToCss({ r, g, b }: RGB): string {
  return `rgb(${r}, ${g}, ${b})`;
}

/* ------------------------------------------------------------------ */
/*  Contrast helpers                                                   */
/* ------------------------------------------------------------------ */

/**
 * Relative luminance per WCAG 2.1 (0 = black, 1 = white).
 */
export function luminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((ch) => {
    const c = ch / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Returns "#000000" or "#ffffff" for maximum contrast against the given
 * background, ensuring readable text.
 */
export function contrastColor(h: number, s: number, l: number): string {
  const { r, g, b } = hslToRgb(h, s, l);
  return luminance(r, g, b) > 0.179 ? "#000000" : "#ffffff";
}

/* ------------------------------------------------------------------ */
/*  Color harmonies                                                    */
/* ------------------------------------------------------------------ */

/** Wrap a hue value into the 0–360 range. */
const wrap = (hue: number): number => ((hue % 360) + 360) % 360;

export interface HarmonySet {
  name: string;
  colors: HSL[];
}

/**
 * Generate five classic color harmonies from the given HSL base.
 */
export function getHarmonies(h: number, s: number, l: number): HarmonySet[] {
  return [
    {
      name: "Complementary",
      colors: [
        { h, s, l },
        { h: wrap(h + 180), s, l },
      ],
    },
    {
      name: "Analogous",
      colors: [
        { h: wrap(h - 30), s, l },
        { h, s, l },
        { h: wrap(h + 30), s, l },
      ],
    },
    {
      name: "Triadic",
      colors: [
        { h, s, l },
        { h: wrap(h + 120), s, l },
        { h: wrap(h + 240), s, l },
      ],
    },
    {
      name: "Split Complementary",
      colors: [
        { h, s, l },
        { h: wrap(h + 150), s, l },
        { h: wrap(h + 210), s, l },
      ],
    },
    {
      name: "Tetradic",
      colors: [
        { h, s, l },
        { h: wrap(h + 90), s, l },
        { h: wrap(h + 180), s, l },
        { h: wrap(h + 270), s, l },
      ],
    },
  ];
}

/* ------------------------------------------------------------------ */
/*  Palette generation (tints & shades)                                */
/* ------------------------------------------------------------------ */

/**
 * Generate `count` lighter tints of a colour.
 */
export function getTints(h: number, s: number, l: number, count = 6): HSL[] {
  const step = (98 - l) / (count + 1);
  return Array.from({ length: count }, (_, i) => ({
    h,
    s: Math.max(0, s - i * 4),
    l: Math.min(98, l + step * (i + 1)),
  }));
}

/**
 * Generate `count` darker shades of a colour.
 */
export function getShades(h: number, s: number, l: number, count = 6): HSL[] {
  const step = (l - 4) / (count + 1);
  return Array.from({ length: count }, (_, i) => ({
    h,
    s: Math.min(100, s + i * 3),
    l: Math.max(4, l - step * (i + 1)),
  }));
}
