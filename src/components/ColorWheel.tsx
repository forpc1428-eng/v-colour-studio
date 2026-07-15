/**
 * ColorWheel — an interactive, canvas-rendered HSL colour wheel.
 *
 * • Hue is mapped around the circle (0–360°).
 * • Saturation increases from the centre (0 %) to the rim (100 %).
 * • Lightness is constant across the wheel (driven by an external slider).
 *
 * Accessibility
 * • Keyboard: Arrow keys adjust hue / saturation (Shift = ×10).
 * • Screen reader: announces current hue & saturation via aria-valuetext.
 * • Focus ring is visible and high-contrast.
 */

import {
  useRef,
  useEffect,
  useCallback,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { hslToRgb } from "../utils/color";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

/** Maximum internal canvas resolution (physical pixels). */
const MAX_RESOLUTION = 460;

/** Selector circle radius (CSS px). */
const SELECTOR_RADIUS = 9;

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */

interface ColorWheelProps {
  hue: number;
  saturation: number;
  lightness: number;
  onChange: (h: number, s: number) => void;
  /** True when the user prefers reduced motion. */
  reducedMotion: boolean;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ColorWheel({
  hue,
  saturation,
  lightness,
  onChange,
  reducedMotion,
}: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  /* Cached wheel bitmap (regenerated only when lightness changes). */
  const wheelData = useRef<ImageData | null>(null);
  const cachedLightness = useRef<number>(-1);
  const cachedSize = useRef<number>(0);

  /* ---------------------------------------------------------------- */
  /*  Wheel rendering                                                  */
  /* ---------------------------------------------------------------- */

  /**
   * Build the ImageData for the wheel.  Only the lightness axis is
   * baked in — hue & saturation are read from the pixel position.
   *
   * UPDATED: The wheel now reflects white/black shades based on lightness.
   */
  const generateWheel = useCallback(
    (size: number) => {
      const img = new ImageData(size, size);
      const d = img.data;
      const cx = size / 2;
      const cy = size / 2;
      const r = cx - 2;

      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const dx = x - cx;
          const dy = y - cy;
          const distSq = dx * dx + dy * dy;

          if (distSq > (r + 1) * (r + 1)) continue;

          const dist = Math.sqrt(distSq);
          if (dist > r + 1) continue;

          const angle = Math.atan2(dy, dx);
          const h = ((angle * 180) / Math.PI + 360) % 360;
          const s = Math.min((dist / r) * 100, 100);

          // Correctly map HSL to RGB so the wheel shows the actual lightness
          const { r: cr, g: cg, b: cb } = hslToRgb(h, s, lightness);

          const idx = (y * size + x) * 4;
          d[idx] = cr;
          d[idx + 1] = cg;
          d[idx + 2] = cb;
          d[idx + 3] = dist > r ? Math.round(Math.max(0, r + 1 - dist) * 255) : 255;
        }
      }

      wheelData.current = img;
      cachedLightness.current = lightness;
      cachedSize.current = size;
    },
    [lightness],
  );

  /**
   * Composite: cached wheel + selector indicator.
   */
  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: false });
    if (!ctx) return;

    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const r = cx - 2;

    /* Re-generate wheel pixels when lightness or size changed */
    if (
      cachedLightness.current !== lightness ||
      cachedSize.current !== size
    ) {
      generateWheel(size);
    }

    ctx.clearRect(0, 0, size, size);
    if (wheelData.current) ctx.putImageData(wheelData.current, 0, 0);

    /* ---- Selector indicator ---- */
    const angle = (hue * Math.PI) / 180;
    const dist = (saturation / 100) * r;
    const sx = cx + dist * Math.cos(angle);
    const sy = cy + dist * Math.sin(angle);

    const dpr = window.devicePixelRatio || 1;
    const sr = SELECTOR_RADIUS * dpr;

    /* Outer shadow ring for contrast */
    ctx.beginPath();
    ctx.arc(sx, sy, sr + 2, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fill();

    /* White ring */
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2.5 * dpr;
    ctx.stroke();

    /* Inner colour fill */
    const { r: fr, g: fg, b: fb } = hslToRgb(hue, saturation, lightness);
    ctx.beginPath();
    ctx.arc(sx, sy, sr - 1.5 * dpr, 0, Math.PI * 2);
    ctx.fillStyle = `rgb(${fr},${fg},${fb})`;
    ctx.fill();

    /* Contrast stroke for the selector dot when on very light/dark backgrounds */
    ctx.strokeStyle = lightness > 75 || (lightness < 25 && saturation < 20) ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)";
    ctx.lineWidth = 1 * dpr;
    ctx.stroke();
  }, [hue, saturation, lightness, generateWheel]);

  /* ---------------------------------------------------------------- */
  /*  Sizing                                                           */
  /* ---------------------------------------------------------------- */

  const resize = useCallback(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const css = Math.min(wrapper.clientWidth, wrapper.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.min(Math.round(css * dpr), MAX_RESOLUTION);

    canvas.width = px;
    canvas.height = px;
    canvas.style.width = `${css}px`;
    canvas.style.height = `${css}px`;

    /* Force wheel regeneration */
    cachedLightness.current = -1;
    paint();
  }, [paint]);

  useEffect(() => {
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [resize]);

  useEffect(() => {
    paint();
  }, [paint]);

  /* ---------------------------------------------------------------- */
  /*  Pointer interaction                                              */
  /* ---------------------------------------------------------------- */

  /** Map a client coordinate to hue + saturation. */
  const pick = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const cssSize = rect.width;
      const scale = canvas.width / cssSize;

      const x = (clientX - rect.left) * scale;
      const y = (clientY - rect.top) * scale;

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const r = cx - 2;

      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.min(Math.sqrt(dx * dx + dy * dy), r);

      const angle = Math.atan2(dy, dx);
      const h = Math.round(((angle * 180) / Math.PI + 360) % 360);
      const s = Math.round((dist / r) * 100);

      onChange(h, s);
    },
    [onChange],
  );

  const onPointerDown = useCallback(
    (e: PointerEvent<HTMLCanvasElement>) => {
      isDragging.current = true;
      (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
      pick(e.clientX, e.clientY);
    },
    [pick],
  );

  const onPointerMove = useCallback(
    (e: PointerEvent<HTMLCanvasElement>) => {
      if (!isDragging.current) return;
      pick(e.clientX, e.clientY);
    },
    [pick],
  );

  const onPointerUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  /* ---------------------------------------------------------------- */
  /*  Keyboard interaction                                             */
  /* ---------------------------------------------------------------- */

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLCanvasElement>) => {
      const step = e.shiftKey ? 10 : 1;
      let h = hue;
      let s = saturation;

      switch (e.key) {
        case "ArrowLeft":
          h = ((h - step) + 360) % 360;
          break;
        case "ArrowRight":
          h = (h + step) % 360;
          break;
        case "ArrowUp":
          s = Math.min(100, s + step);
          break;
        case "ArrowDown":
          s = Math.max(0, s - step);
          break;
        default:
          return; // Don't prevent default for unhandled keys
      }

      e.preventDefault();
      onChange(h, s);
    },
    [hue, saturation, onChange],
  );

  /* ---------------------------------------------------------------- */
  /*  Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <div
      ref={wrapperRef}
      className="relative aspect-square w-full max-w-[380px] mx-auto select-none"
    >
      {/* Ambient glow behind wheel */}
      <div
        className={`absolute inset-[-20%] rounded-full blur-3xl opacity-25 pointer-events-none ${
          reducedMotion ? "" : "transition-all duration-700 ease-out"
        }`}
        style={{
          background: `hsl(${hue}, ${saturation}%, ${Math.max(lightness, 30)}%)`,
        }}
        aria-hidden="true"
      />

      <canvas
        ref={canvasRef}
        className="relative z-10 cursor-crosshair rounded-full
                   focus-visible:outline-2 focus-visible:outline-offset-4
                   focus-visible:outline-white touch-none"
        role="slider"
        tabIndex={0}
        aria-label="Color wheel — use Left / Right arrows to change hue, Up / Down to change saturation. Hold Shift for larger steps."
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={hue}
        aria-valuetext={`Hue ${hue} degrees, Saturation ${saturation} percent`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
