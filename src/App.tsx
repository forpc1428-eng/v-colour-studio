/**
 * V Colour Studio — A premium digital colour experience by Vedant.
 *
 * Interactive HSL colour wheel with real-time harmonies,
 * tint/shade palette generation, and accessible controls.
 *
 * Entry point: renders the full application layout.
 */

import { useState, useCallback, useEffect, useRef } from "react";

/* Components */
import ColorWheel from "./components/ColorWheel";
import ImageAnalyzer from "./components/ImageAnalyzer";
import ColorSliders from "./components/ColorSliders";
import ColorOutput from "./components/ColorOutput";
import Harmonies from "./components/Harmonies";
import Palette from "./components/Palette";
import ColorHistory from "./components/ColorHistory";

/* Utils */
import { type HSL, hslToHex } from "./utils/color";

/* ------------------------------------------------------------------ */
/*  Reduced-motion hook                                                */
/* ------------------------------------------------------------------ */

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return reduced;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const MAX_HISTORY = 14;
const HISTORY_DEBOUNCE_MS = 600;

/* ------------------------------------------------------------------ */
/*  App                                                                */
/* ------------------------------------------------------------------ */

export default function App() {
  /* ---- State ---- */
  const [hue, setHue] = useState(264);
  const [saturation, setSaturation] = useState(78);
  const [lightness, setLightness] = useState(55);
  const [history, setHistory] = useState<HSL[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const reducedMotion = useReducedMotion();

  /* ---- History management ---- */
  const historyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSaved = useRef<string>("");

  /** Debounced: push to history after the user stops changing colours. */
  const scheduleHistorySave = useCallback(
    (h: number, s: number, l: number) => {
      if (historyTimer.current) clearTimeout(historyTimer.current);
      historyTimer.current = setTimeout(() => {
        const key = `${h}-${s}-${l}`;
        if (key === lastSaved.current) return;
        lastSaved.current = key;
        setHistory((prev) => {
          const next = [
            { h, s, l },
            ...prev.filter((c) => !(c.h === h && c.s === s && c.l === l)),
          ];
          return next.slice(0, MAX_HISTORY);
        });
      }, HISTORY_DEBOUNCE_MS);
    },
    [],
  );

  /* ---- Colour change handlers ---- */

  const handleWheelChange = useCallback(
    (h: number, s: number) => {
      setHue(h);
      setSaturation(s);
      scheduleHistorySave(h, s, lightness);
    },
    [lightness, scheduleHistorySave],
  );

  const handleHueChange = useCallback(
    (v: number) => {
      setHue(v);
      scheduleHistorySave(v, saturation, lightness);
    },
    [saturation, lightness, scheduleHistorySave],
  );

  const handleSaturationChange = useCallback(
    (v: number) => {
      setSaturation(v);
      scheduleHistorySave(hue, v, lightness);
    },
    [hue, lightness, scheduleHistorySave],
  );

  const handleLightnessChange = useCallback(
    (v: number) => {
      setLightness(v);
      scheduleHistorySave(hue, saturation, v);
    },
    [hue, saturation, scheduleHistorySave],
  );

  const handleColorSelect = useCallback(
    (h: number, s: number, l: number) => {
      setHue(Math.round(h));
      setSaturation(Math.round(s));
      setLightness(Math.round(l));
      scheduleHistorySave(Math.round(h), Math.round(s), Math.round(l));
    },
    [scheduleHistorySave],
  );

  /* ---- Toast ---- */
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((label: string) => {
    setToast(`${label} copied!`);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 1800);
  }, []);

  /* ---- Dynamic theme colour for the browser tab ---- */
  const hex = hslToHex(hue, saturation, lightness);

  useEffect(() => {
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", hex);
  }, [hex]);

  /* Derived colours for ambient effects */
  const glowPrimary = hslToHex(hue, Math.min(saturation, 70), Math.max(lightness * 0.35, 10));
  const glowSecondary = hslToHex((hue + 60) % 360, 35, 14);
  const glowTertiary = hslToHex((hue + 180) % 360, 25, 10);

  /* ---------------------------------------------------------------- */
  /*  Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <div className="min-h-screen bg-[#06060b] text-white/90 relative overflow-x-hidden">
      {/* ============================================================ */}
      {/*  AMBIENT BACKGROUND — three layered colour blurs              */}
      {/* ============================================================ */}
      <div
        className={`fixed inset-0 pointer-events-none z-0 ${
          reducedMotion ? "" : "transition-all duration-[1.5s] ease-out"
        }`}
        aria-hidden="true"
      >
        {/* Primary glow — follows the selected hue */}
        <div
          className={`absolute w-[70vw] h-[60vh] top-[10%] left-[10%] rounded-full ${
            reducedMotion ? "" : "animate-glow-pulse"
          }`}
          style={{
            background: `radial-gradient(ellipse at center, ${glowPrimary}30 0%, transparent 70%)`,
            filter: "blur(80px)",
          }}
        />
        {/* Secondary glow — offset hue */}
        <div
          className={`absolute w-[50vw] h-[50vh] top-[5%] right-[5%] rounded-full ${
            reducedMotion ? "" : "animate-glow-pulse"
          }`}
          style={{
            background: `radial-gradient(ellipse at center, ${glowSecondary}20 0%, transparent 65%)`,
            filter: "blur(100px)",
            animationDelay: "2s",
          }}
        />
        {/* Tertiary glow — complementary hue at the bottom */}
        <div
          className={`absolute w-[60vw] h-[40vh] bottom-[0%] left-[20%] rounded-full ${
            reducedMotion ? "" : "animate-glow-pulse"
          }`}
          style={{
            background: `radial-gradient(ellipse at center, ${glowTertiary}18 0%, transparent 60%)`,
            filter: "blur(90px)",
            animationDelay: "4s",
          }}
        />
      </div>

      {/* ============================================================ */}
      {/*  CONTENT                                                      */}
      {/* ============================================================ */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
        {/* ---- Header ---- */}
        <header className="mb-10 md:mb-14">
          <div className="flex items-center gap-4">
            {/* Animated logo mark with glow */}
            <div className="relative">
              <div
                className={`absolute inset-[-8px] rounded-2xl blur-xl opacity-40 ${
                  reducedMotion ? "" : "transition-all duration-700"
                }`}
                style={{ background: hex }}
                aria-hidden="true"
              />
              <div
                className={`relative w-11 h-11 rounded-2xl shadow-lg ${
                  reducedMotion ? "" : "transition-colors duration-500"
                }`}
                style={{ background: hex }}
                aria-hidden="true"
              />
            </div>

            <div>
              <h1 className="font-heading text-2xl md:text-3xl font-bold tracking-tight text-white">
                V Colour Studio
              </h1>
              <p className="font-heading text-[11px] font-medium uppercase tracking-[0.25em] text-white/30 mt-0.5">
                by Vedant
              </p>
            </div>
          </div>
        </header>

        {/* ---- Main two-column grid ---- */}
        <main className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-8 lg:gap-12 items-start">
          {/* ============================================ */}
          {/*  LEFT COLUMN: Wheel + Preview + History      */}
          {/* ============================================ */}
          <section className="space-y-6" aria-label="Colour selection">
            <ColorWheel
              hue={hue}
              saturation={saturation}
              lightness={lightness}
              onChange={handleWheelChange}
              reducedMotion={reducedMotion}
            />

            <ImageAnalyzer
              hue={hue}
              saturation={saturation}
              lightness={lightness}
              onSelect={handleColorSelect}
              onCopy={showToast}
              reducedMotion={reducedMotion}
            />

            <ColorHistory
              history={history}
              onSelect={handleColorSelect}
              reducedMotion={reducedMotion}
            />
          </section>

          {/* ============================================ */}
          {/*  RIGHT COLUMN: Controls + Info + Palettes    */}
          {/* ============================================ */}
          <aside className="space-y-6" aria-label="Colour controls and information">
            {/* Glass card: Sliders */}
            <div className="glass-card p-5 md:p-6 space-y-6">
              <SectionTitle>Adjust</SectionTitle>
              <ColorSliders
                hue={hue}
                saturation={saturation}
                lightness={lightness}
                onHueChange={handleHueChange}
                onSaturationChange={handleSaturationChange}
                onLightnessChange={handleLightnessChange}
              />
            </div>

            {/* Glass card: Values */}
            <div className="glass-card p-5 md:p-6 space-y-4">
              <SectionTitle>Values</SectionTitle>
              <ColorOutput
                hue={hue}
                saturation={saturation}
                lightness={lightness}
                onCopy={showToast}
              />
            </div>

            {/* Glass card: Harmonies */}
            <div className="glass-card p-5 md:p-6 space-y-4">
              <SectionTitle>Harmonies</SectionTitle>
              <Harmonies
                hue={hue}
                saturation={saturation}
                lightness={lightness}
                onSelect={handleColorSelect}
                reducedMotion={reducedMotion}
              />
            </div>

            {/* Glass card: Palette */}
            <div className="glass-card p-5 md:p-6 space-y-4">
              <SectionTitle>Palette</SectionTitle>
              <Palette
                hue={hue}
                saturation={saturation}
                lightness={lightness}
                onSelect={handleColorSelect}
                onCopy={showToast}
                reducedMotion={reducedMotion}
              />
            </div>
          </aside>
        </main>

        {/* ============================================================ */}
        {/*  FOOTER — "Made by Vedant" with glassmorphism & colour blur  */}
        {/* ============================================================ */}
        <footer className="mt-20 md:mt-28 pb-10 flex flex-col items-center gap-6">
          {/* Decorative divider line */}
          <div
            className="w-16 h-px opacity-20"
            style={{
              background: `linear-gradient(90deg, transparent, ${hex}, transparent)`,
            }}
            aria-hidden="true"
          />

          {/* Signature card — glassmorphism pill with blurred colour blob */}
          <div className="signature-glass px-8 py-4 flex items-center gap-4 group">
            {/* Blurred colour blob behind the pill */}
            <div
              className={`absolute inset-0 rounded-full opacity-20 ${
                reducedMotion ? "" : "transition-all duration-[2s] ease-out"
              }`}
              style={{
                background: `radial-gradient(ellipse at 30% 50%, ${hex}60 0%, transparent 70%),
                             radial-gradient(ellipse at 70% 50%, ${hslToHex((hue + 120) % 360, saturation, lightness)}40 0%, transparent 70%)`,
                filter: "blur(30px)",
              }}
              aria-hidden="true"
            />

            {/* Inner content */}
            <div className="relative flex items-center gap-4">
              {/* Animated colour dot */}
              <div className="relative">
                <div
                  className={`absolute inset-[-4px] rounded-full blur-md opacity-50 ${
                    reducedMotion ? "" : "animate-glow-pulse"
                  }`}
                  style={{ background: hex }}
                  aria-hidden="true"
                />
                <div
                  className={`relative w-5 h-5 rounded-full ring-2 ring-white/10 ${
                    reducedMotion ? "" : "transition-colors duration-700"
                  }`}
                  style={{ background: hex }}
                  aria-hidden="true"
                />
              </div>

              {/* Text */}
              <div className="flex flex-col items-start">
                <span className="font-heading text-[13px] font-semibold tracking-wide text-white/70 leading-tight">
                  Made by{" "}
                  <span className="text-white/95 font-bold">Vedant</span>
                </span>
                <span className="font-heading text-[9px] font-medium uppercase tracking-[0.3em] text-white/25 mt-0.5">
                  V Colour Studio
                </span>
              </div>

              {/* Sparkle icon */}
              <svg
                className={`w-4 h-4 text-white/20 ${
                  reducedMotion ? "" : "group-hover:text-white/50 transition-colors duration-500"
                }`}
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 0L14.59 8.41L23 11L14.59 13.59L12 22L9.41 13.59L1 11L9.41 8.41L12 0Z" />
              </svg>
            </div>
          </div>

          {/* Sub-text */}
          <p className="font-heading text-[10px] uppercase tracking-[0.3em] text-white/15">
            Crafted with precision for designers &amp; developers
          </p>
        </footer>
      </div>

      {/* ---- Toast notification ---- */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50
                     px-6 py-3 rounded-full
                     bg-white/[0.95] text-gray-900
                     font-heading text-sm font-semibold
                     shadow-2xl shadow-black/30
                     backdrop-blur-sm
                     ${reducedMotion ? "" : "animate-toast"}`}
        >
          {toast}
        </div>
      )}

      {/* Screen-reader live region for colour changes */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        Selected colour: {hex}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Section title helper                                               */
/* ------------------------------------------------------------------ */

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-heading text-xs font-semibold uppercase tracking-[0.25em] text-white/30">
      {children}
    </h2>
  );
}
