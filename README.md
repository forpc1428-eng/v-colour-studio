# 🎨 V Colour Studio

**A premium digital colour experience — by Vedant.**

Interactive HSL colour wheel with real-time harmonies, tint/shade palette generation, one-click copy, and fully accessible controls. Built with React, Vite, and Tailwind CSS — zero external UI libraries.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🎡 **Interactive Colour Wheel** | Canvas-rendered HSL wheel with pointer + keyboard support |
| 🎚️ **HSL Sliders** | Gradient-track sliders for precise Hue, Saturation, Lightness |
| 📋 **One-Click Copy** | Copy HEX, RGB, or HSL values instantly |
| 🌈 **5 Colour Harmonies** | Complementary, Analogous, Triadic, Split-Comp, Tetradic |
| 🎨 **Tints & Shades** | Auto-generated lighter and darker variations |
| 🕐 **Colour History** | Recall your 14 most recent picks |
| ♿ **Fully Accessible** | ARIA labels, focus states, screen reader, keyboard navigation |
| 🖥️ **Responsive** | Works beautifully on mobile, tablet, and desktop |
| 🌊 **Reduced Motion** | Respects `prefers-reduced-motion` system setting |
| ✨ **Glassmorphism UI** | Frosted glass cards with ambient colour blurs |

## 🚀 Quick Start

```bash
# Clone
git clone https://github.com/YOUR_USERNAME/v-colour-studio.git
cd v-colour-studio

# Install
npm install

# Dev server
npm run dev

# Production build
npm run build
```

## 📦 Tech Stack

- **React 19** — UI components
- **Vite 7** — Build tool
- **Tailwind CSS 4** — Styling
- **TypeScript** — Type safety
- **Canvas API** — Colour wheel rendering
- **Zero UI libraries** — Everything hand-crafted

## 🌐 Deployment

This project auto-deploys to **GitHub Pages** on every push to `main`.

### One-time setup:
1. Push this repo to GitHub
2. Go to **Settings → Pages → Source → GitHub Actions**
3. Done — every push deploys automatically

## 📁 Project Structure

```
src/
├── App.tsx                    # Main layout + state management
├── index.css                  # Global styles + glassmorphism
├── main.tsx                   # React entry point
├── utils/
│   └── color.ts               # HSL/RGB/Hex math + harmonies
└── components/
    ├── ColorWheel.tsx          # Interactive canvas wheel
    ├── ColorPreview.tsx        # Large colour swatch
    ├── ColorSliders.tsx        # HSL gradient sliders
    ├── ColorOutput.tsx         # HEX/RGB/HSL copy buttons
    ├── Harmonies.tsx           # 5 harmony accordion panels
    ├── Palette.tsx             # Tints & shades swatches
    └── ColorHistory.tsx        # Recent colour recall
```

## ♿ Accessibility

- Visible focus outlines on every interactive element
- WCAG-compliant contrast via auto black/white text
- Full keyboard navigation (Arrow keys + Shift for large steps)
- ARIA roles, labels, and live regions for screen readers
- Respects `prefers-reduced-motion` at both CSS and JS levels

---

**Made with ❤️ by Vedant**
