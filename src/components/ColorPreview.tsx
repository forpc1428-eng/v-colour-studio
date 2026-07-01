/**
 * ColorPreview — a large, immersive swatch that fills its container
 * with the currently selected colour, overlaid with the hex value
 * and a subtle animated shine effect.
 */

import { hslToHex, contrastColor } from "../utils/color";

interface ColorPreviewProps {
  hue: number;
  saturation: number;
  lightness: number;
  reducedMotion: boolean;
  onCopy: (label: string) => void;
}

export default function ColorPreview({
  hue,
  saturation,
  lightness,
  reducedMotion,
  onCopy,
}: ColorPreviewProps) {
  const hex = hslToHex(hue, saturation, lightness).toUpperCase();
  const textColor = contrastColor(hue, saturation, lightness);
  const isLight = textColor === "#000000";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(hex);
      onCopy("HEX");
    } catch {
      /* Clipboard API may fail in insecure contexts */
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`relative w-full rounded-2xl overflow-hidden cursor-copy
                 aspect-[2.5/1] min-h-[100px]
                 border border-white/[0.08]
                 focus-visible:outline-2 focus-visible:outline-offset-4
                 focus-visible:outline-white
                 group`}
      style={{ background: hex }}
      aria-label={`Current colour ${hex}. Click to copy.`}
    >
      {/* Ambient glow below the swatch */}
      <div
        className={`absolute inset-x-[15%] bottom-[-30%] h-[60%] rounded-full pointer-events-none ${
          reducedMotion ? "opacity-20" : "opacity-25 transition-all duration-700"
        }`}
        style={{
          background: hex,
          filter: "blur(40px)",
        }}
        aria-hidden="true"
      />

      {/* Animated shine overlay */}
      {!reducedMotion && (
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100
                     transition-opacity duration-500 pointer-events-none"
          style={{
            background: `linear-gradient(
              105deg,
              transparent 40%,
              ${isLight ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)"} 45%,
              ${isLight ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.12)"} 50%,
              transparent 55%
            )`,
          }}
          aria-hidden="true"
        />
      )}

      {/* Colour label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 z-10">
        <span
          className="font-mono text-2xl md:text-3xl font-bold tracking-tight"
          style={{ color: textColor }}
        >
          {hex}
        </span>
        <span
          className="font-heading text-[10px] font-medium uppercase tracking-widest
                     opacity-40 group-hover:opacity-70 transition-opacity duration-200"
          style={{ color: textColor }}
        >
          Click to copy
        </span>
      </div>
    </button>
  );
}
