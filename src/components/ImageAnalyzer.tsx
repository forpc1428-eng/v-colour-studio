/**
 * ImageAnalyzer — allows users to upload an image and extract colours
 * by clicking on pixels. Includes zooming and panning for precision.
 */

import { useState, useRef, useCallback, useEffect } from "react";
import { rgbToHsl, hslToHex, contrastColor } from "../utils/color";

interface ImageAnalyzerProps {
  onSelect: (h: number, s: number, l: number) => void;
  hue: number;
  saturation: number;
  lightness: number;
  reducedMotion: boolean;
  onCopy: (label: string) => void;
}

export default function ImageAnalyzer({
  onSelect,
  hue,
  saturation,
  lightness,
  reducedMotion,
  onCopy,
}: ImageAnalyzerProps) {
  const [image, setImage] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Viewport state
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  const hex = hslToHex(hue, saturation, lightness).toUpperCase();
  const textColor = contrastColor(hue, saturation, lightness);

  /* ---------------------------------------------------------------- */
  /*  File Handling                                                    */
  /* ---------------------------------------------------------------- */

  const handleFile = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setScale(1);
        setOffset({ x: 0, y: 0 });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  /* ---------------------------------------------------------------- */
  /*  Image Rendering Logic                                            */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (!image || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    // Disable smoothing for sharp, pixel-perfect rendering
    ctx.imageSmoothingEnabled = false;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.imageSmoothingEnabled = false; // Re-disable after resize
      ctx.drawImage(img, 0, 0);
    };
    img.src = image;
  }, [image]);

  /* ---------------------------------------------------------------- */
  /*  Canvas Selection                                                 */
  /* ---------------------------------------------------------------- */

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (isPanning) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    try {
      const pixel = ctx.getImageData(x, y, 1, 1).data;
      const { h, s, l } = rgbToHsl(pixel[0], pixel[1], pixel[2]);
      onSelect(h, s, l);
    } catch (err) {
      console.warn("Color pick failed:", err);
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Zoom & Pan                                                       */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleNativeWheel = (e: WheelEvent) => {
      if (!image) return;
      e.preventDefault();
      const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
      setScale((s) => Math.min(Math.max(s * zoomFactor, 0.5), 30));
    };

    container.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => container.removeEventListener("wheel", handleNativeWheel);
  }, [image]);

  const startPanning = (e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
      setIsPanning(true);
      lastMousePos.current = { x: e.clientX, y: e.clientY };
    }
  };

  const doPanning = (e: React.MouseEvent) => {
    if (!isPanning) return;
    const dx = e.clientX - lastMousePos.current.x;
    const dy = e.clientY - lastMousePos.current.y;
    setOffset((o) => ({ x: o.x + dx / scale, y: o.y + dy / scale }));
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const stopPanning = () => setIsPanning(false);

  /* ---------------------------------------------------------------- */
  /*  Misc                                                             */
  /* ---------------------------------------------------------------- */

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(hex);
      onCopy("HEX");
    } catch (err) {}
  };

  return (
    <div className="glass-card p-5 md:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xs font-semibold uppercase tracking-[0.25em] text-white/30">
          Image Analyzer
        </h2>
        <div className="flex gap-3 items-center">
          {image && (
            <button
              onClick={() => { setScale(1); setOffset({ x: 0, y: 0 }); }}
              className="text-[9px] font-bold uppercase tracking-widest text-white/30 hover:text-white transition-colors"
            >
              Reset
            </button>
          )}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="text-[10px] font-bold uppercase tracking-widest text-white/50 hover:text-white transition-colors"
          >
            {image ? "Change" : "Upload"}
          </button>
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*,.heic,.heif,.avif,.webp"
        onChange={handleFileChange}
      />

      <div
        ref={containerRef}
        onMouseDown={startPanning}
        onMouseMove={doPanning}
        onMouseUp={stopPanning}
        onMouseLeave={stopPanning}
        onDragOver={(e) => { e.preventDefault(); setIsDraggingFile(true); }}
        onDragLeave={() => setIsDraggingFile(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingFile(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        className={`relative aspect-video w-full rounded-xl overflow-hidden
                   bg-black/40 border border-dashed
                   flex items-center justify-center group
                   transition-all duration-300
                   ${isDraggingFile ? "border-white/40 bg-white/5" : "border-white/10 hover:border-white/20"}`}
      >
        {image ? (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{
               transform: `scale(${scale}) translate(${offset.x}px, ${offset.y}px)`,
               transition: reducedMotion ? "none" : "transform 0.05s linear"
            }}
          >
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              className="max-w-[90%] max-h-[90%] cursor-crosshair block shadow-2xl"
              style={{
                pointerEvents: isPanning ? "none" : "auto",
                imageRendering: "pixelated"
              }}
            />
          </div>
        ) : (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center gap-3 text-white/20 hover:text-white/40 transition-colors px-6 text-center"
          >
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center border border-white/5">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-widest">Drop Image</p>
              <p className="text-[8px] opacity-40 uppercase tracking-widest font-medium">Click to browse</p>
            </div>
          </button>
        )}

        {/* HUD */}
        {image && (
          <div className="absolute bottom-3 left-3 flex items-center gap-3 pointer-events-none">
            <div className="px-2 py-1 bg-black/60 backdrop-blur-md rounded border border-white/10 text-[9px] font-bold text-white/50 uppercase tracking-widest">
              {Math.round(scale * 100)}%
            </div>
            <div className="text-[8px] text-white/20 uppercase tracking-widest font-bold">
              Shift + Drag to Pan
            </div>
          </div>
        )}
      </div>

      <button
        onClick={handleCopy}
        className="w-full h-14 rounded-xl flex items-center justify-between px-5
                   transition-all duration-500 group relative overflow-hidden shadow-lg"
        style={{ backgroundColor: hex }}
      >
        <div className="flex flex-col items-start z-10 text-left">
          <span className="font-mono text-lg font-bold" style={{ color: textColor }}>{hex}</span>
          <span className="text-[8px] font-bold uppercase tracking-[0.2em] opacity-40" style={{ color: textColor }}>Extract Color</span>
        </div>
        <div className="z-10 opacity-30 group-hover:opacity-60 transition-opacity">
          <svg className="w-5 h-5" style={{ color: textColor }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
          </svg>
        </div>
      </button>
    </div>
  );
}
