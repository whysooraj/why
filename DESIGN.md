# Design System: whysooraj Portfolio

## 1. Visual Theme & Atmosphere
- **Mood**: Thoughtful, craftsmanship-driven developer portfolio. Tactile, editorial minimalism with an authentic engineering voice.
- **Density**: Daily App Balanced (5/10) with structured single-column focus (max-width `720px`).
- **Variance**: Offset Asymmetric (6/10) — grounded vertical flow with rhythm variation across project cards, notes, and interactive moments.
- **Motion**: Fluid CSS (5/10) — subtle spring-like easing, tactile active button feedback, seamless dark/light cross-fades, and playful avatar responsiveness without layout shifts.

## 2. Color Palette & Roles
### Light Mode
- **Canvas Ivory** (`#fdfdfc`) - Primary page background
- **Surface Pure** (`#ffffff`) - Card and modal elevated surfaces
- **Charcoal Ink** (`#111111`) - Primary headlines, high-contrast text, active elements
- **Muted Steel** (`#555555`) - Body text, descriptive paragraphs
- **Dim Slate** (`#888888`) - Tertiary metadata, subtitles, timestamps
- **Border Crisp** (`#e9e9e7`) - Primary hairline container dividers
- **Border Whisper** (`#f0f0ee`) - Subtle separators and tag outlines
- **Hover Wash** (`#f4f4f2`) - Subtle hover state background
- **Signal Emerald** (`#22c55e`) - Restrained status indicators (online dot, live badges)

### Dark Mode
- **Canvas Obsidian** (`#0c0c0c`) - Deep dark background (never pure #000000)
- **Surface Graphite** (`#141414`) - Card surfaces
- **Luminescent Silver** (`#ededed`) - Primary high-contrast text
- **Muted Ash** (`#999999`) - Body text
- **Dim Pewter** (`#666666`) - Metadata and tertiary text
- **Border Graphite** (`#222222`) - Container and element outlines
- **Border Night** (`#181818`) - Hairline dividers
- **Hover Obsidian** (`#1a1a1a`) - Interactive hover wash
- **Signal Mint** (`#4ade80`) - Accent and live status indicator in dark mode

## 3. Typography Rules
- **Display & Headings:** `Instrument Serif`, Georgia, serif — expressive, editorial titles and section leads with italic styling for emphasis (`italic`, tracking tight).
- **Body & Interface:** `Geist`, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif — clean modern grotesque, line-height 1.7, max 65 characters per line.
- **Monospace & Metadata:** `Geist Mono`, ui-monospace, monospace — tabular numbers, timestamps, tags, badges, code snippets.
- **Handwritten / Expressive Notes:** `Instrument Serif` (italic) or `Geist Mono` — intentional, authentic editorial notes replacing casual handwriting novelties.
- **Banned:** `Architects Daughter`, `Comic Sans`, `Inter` (in primary creative headings), generic serif fonts (`Times New Roman`, `Georgia` as primary display).

## 4. Component Stylings
- **Buttons & Icon Controls:** Hairline borders (`1px solid var(--border)`), flat elevation, `border-radius: 6px` to `8px`. Tactile active state with `transform: scale(0.95)` and `transition: transform 0.15s ease, background-color 0.2s ease` without layout shift.
- **Cards & Case Studies:** Crisp divider-based layout (`border-bottom: 1px solid var(--border-subtle)` / flat hairline borders). No excessive card soup or floating neon box-shadows. Flat elevation with subtle hover focus (`border-color: var(--dim)` or `border-color: var(--fg)`).
- **Interactive Previews:** Aspect ratio `16 / 10`, `border-radius: 8px`, `border: 1px solid var(--border)`, high-quality optimized previews with top-aligned object position.
- **Audio & Theme Switchers:** Accessible icon buttons with tactile depression and subtle state transitions.
- **Status Pills:** Pill-shaped `border-radius: 99px`, monospace typography, low-contrast background with subtle hairline border.

## 5. Layout Principles
- **Container Constraint:** Strict single-column focus (`max-width: 720px`) with adaptive side padding (`padding: 0 24px`).
- **Dynamic Viewport Units:** `min-height: 100dvh` for responsive mobile and desktop screen heights (avoids mobile URL bar jumps).
- **Grid & Alignment:** Clear semantic flow (`header`, `main.container`, `article.case-study`, `footer`).
- **Mobile First:** Single column collapse below 768px; side guideline markers hidden cleanly on small screens; zero horizontal overflow.

## 6. Motion & Interaction
- **Feedback:** Tactile scale down on click/tap (`active: scale(0.95)`).
- **Transitions:** Quick, snappy transitions (`0.15s` to `0.25s` ease/cubic-bezier).
- **Performance:** Hardware-accelerated properties only (`transform`, `opacity`, `background-color`, `border-color`). Zero layout geometry shifts on hover or active states.

## 7. Anti-Patterns (Banned)
- No emojis in professional badges or titles
- No handwriting/cursive gimmick fonts (`Architects Daughter`)
- No pure black (`#000000`)
- No neon drop shadows or glowing border effects (`shadow-purple-500/20`)
- No ungrounded glassmorphism (`backdrop-blur-md bg-white/10`)
- No card soup (wrapping every small block of text in nested rounded bordered boxes)
- No generic AI marketing filler copy ("Supercharge your workflow", "Seamlessly innovate")
- No fabricated telemetry, fake dashboards, or invented statistics
