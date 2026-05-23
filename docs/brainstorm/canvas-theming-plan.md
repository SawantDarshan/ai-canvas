# Canvas Page Theming Plan — NEXUS Style (Light + Dark)

## Goal
Make the canvas page visually match the NEXUS landing page aesthetic while keeping tldraw fully functional. Support both a **dark mode** (matching the landing page) and a **light mode** (clean, professional alternative).

---

## 1. Theme Architecture

### 1.1 Theme Provider
- Create a `ThemeContext` (React context) with `"dark" | "light"` state
- Persist preference in `localStorage`
- Expose a toggle button in the canvas UI
- Pass theme class to the canvas wrapper: `.nx-theme-dark` or `.nx-theme-light`

### 1.2 CSS Variables (Dual Theme)
Define all colors as CSS custom properties on the wrapper:

```css
/* Dark Theme (NEXUS) */
.nx-theme-dark {
  --nx-bg: #020308;
  --nx-bg-surface: rgba(8, 14, 34, 0.92);
  --nx-bg-glass: rgba(10, 18, 42, 0.55);
  --nx-ink: #e8efff;
  --nx-ink-dim: #8a98c4;
  --nx-ink-mute: #4a5680;
  --nx-accent: #00e5ff;
  --nx-accent-2: #8a5cff;
  --nx-accent-3: #ff3df0;
  --nx-border: rgba(120, 180, 255, 0.14);
  --nx-border-strong: rgba(120, 200, 255, 0.32);
  --nx-glow: rgba(0, 229, 255, 0.08);
  --nx-shadow: rgba(0, 0, 0, 0.5);
}

/* Light Theme */
.nx-theme-light {
  --nx-bg: #f8fafc;
  --nx-bg-surface: rgba(255, 255, 255, 0.92);
  --nx-bg-glass: rgba(255, 255, 255, 0.7);
  --nx-ink: #1a202c;
  --nx-ink-dim: #4a5568;
  --nx-ink-mute: #a0aec0;
  --nx-accent: #0891b2;
  --nx-accent-2: #7c3aed;
  --nx-accent-3: #ec4899;
  --nx-border: rgba(0, 0, 0, 0.08);
  --nx-border-strong: rgba(0, 0, 0, 0.15);
  --nx-glow: rgba(8, 145, 178, 0.06);
  --nx-shadow: rgba(0, 0, 0, 0.08);
}
```

---

## 2. tldraw Theme Integration

### 2.1 Override tldraw CSS Variables
tldraw exposes `--color-background`, `--color-text`, `--color-low`, etc. Override these inside our theme wrapper:

```css
.nx-theme-dark .tl-theme__dark {
  --color-background: var(--nx-bg);
  --color-text: var(--nx-ink);
  --color-low: #06091a;
}
.nx-theme-light .tl-theme__light {
  --color-background: var(--nx-bg);
  --color-text: var(--nx-ink);
}
```

### 2.2 Toolbar & Panel Styling
Target tldraw's UI panels with our glass/surface style:

```css
.nx-theme-dark .tlui-toolbar__inner,
.nx-theme-dark .tlui-style-panel,
.nx-theme-dark .tlui-popover__content,
.nx-theme-dark .tlui-menu {
  background: var(--nx-bg-surface) !important;
  border: 1px solid var(--nx-border-strong) !important;
  backdrop-filter: blur(16px) saturate(160%);
  box-shadow: 0 8px 40px var(--nx-shadow), 0 0 30px var(--nx-glow);
  color: var(--nx-ink) !important;
}
```

### 2.3 Button States
```css
.tlui-button { color: var(--nx-ink-dim) !important; }
.tlui-button:hover { color: var(--nx-accent) !important; background: var(--nx-glow) !important; }
.tlui-button[data-state="selected"] { color: var(--nx-accent) !important; }
```

### 2.4 Use `inferDarkMode` prop on `<Tldraw>`
- When dark theme: pass `inferDarkMode` or force dark via tldraw's `setDarkMode(true)` on the editor instance
- When light theme: let tldraw use its default light

---

## 3. Canvas Page Layout

### 3.1 Background
- **Dark**: Solid `#020308` with optional subtle radial gradient orbs (very low opacity, no interaction blocking)
- **Light**: Clean `#f8fafc` or subtle warm gray

### 3.2 Nav Header (Non-blocking)
A thin header bar at the top:
- `position: fixed`, `pointer-events: none` on the bar itself
- Only brand logo and theme toggle have `pointer-events: auto`
- Height: ~36px
- Contains: NEXUS logo (left), theme toggle (center), status indicator (right)
- Glass background matching theme

### 3.3 PromptBar Redesign
Position: **bottom center** (like the landing console)

**Dark mode styling:**
- Glass background with `backdrop-filter: blur(20px)`
- `clip-path` cut corners (matching landing page cards)
- Cyan border glow
- JetBrains Mono font for input
- Gradient submit button (cyan → violet)
- Chevron `▸` prefix

**Light mode styling:**
- White/frosted background
- Subtle border and shadow
- Teal accent button
- Same layout, softer colors

### 3.4 Settings Panel
- Match the glass panel style of current theme
- Slide out from right or appear as popover
- Use theme variables for all colors

---

## 4. Optional Enhancements (Phase 2)

### 4.1 Subtle Scanlines (Dark only)
- Very light repeating gradient overlay
- MUST be `pointer-events: none` and low `z-index`
- Only visual, no interaction blocking

### 4.2 Grid Dots on Canvas Background
- Override tldraw's grid to use cyan-tinted dots in dark mode
- Use standard gray dots in light mode

### 4.3 Card Shape Theming
- Update `ResearchCardShape` to read theme context
- Dark: glass card with cyan/violet borders, glow
- Light: white card with subtle shadow and colored accent bar

### 4.4 Connection Arrows
- Dark: cyan/violet colored, slight glow via `filter: drop-shadow`
- Light: standard dark lines

### 4.5 AI Thinking Indicator
- Pulsing ring animation (from landing page) shown while research is streaming
- Positioned at center of viewport, `pointer-events: none`

---

## 5. Implementation Steps

| # | Step | Files |
|---|------|-------|
| 1 | Create `ThemeContext` + `ThemeProvider` | `src/contexts/ThemeContext.tsx` |
| 2 | Create theme CSS file with dual variables | `src/styles/nexus-theme.css` |
| 3 | Update `CanvasPage` to wrap in theme provider | `src/pages/CanvasPage.tsx` |
| 4 | Create `CanvasNav` component (thin header) | `src/components/CanvasNav.tsx` |
| 5 | Restyle `PromptBar` using theme variables | `src/components/PromptBar.tsx` |
| 6 | Add tldraw CSS overrides in theme file | `src/styles/nexus-theme.css` |
| 7 | Add theme toggle button | `src/components/ThemeToggle.tsx` |
| 8 | Test both themes don't block canvas interaction | Manual QA |
| 9 | (Phase 2) Update ResearchCardShape for themed rendering | `src/shapes/ResearchCardShape.tsx` |
| 10 | (Phase 2) Add AI thinking pulse overlay | `src/components/AIPulse.tsx` |

---

## 6. Critical Rules (Avoid Previous Issues)

1. **NEVER use `overflow: hidden` on body/html/#root** — it blocks page scroll
2. **All overlays MUST have `pointer-events: none`** — scanlines, gradients, decorative elements
3. **Nav bar must be `pointer-events: none`** with only interactive children set to `pointer-events: auto`
4. **Don't wrap tldraw in extra positioned containers** that could intercept events
5. **Use `!important` sparingly** — only for tldraw overrides where specificity wars are unavoidable
6. **Test drawing/selection after every CSS change** — tldraw is very sensitive to overlapping elements
7. **Keep decorative z-index below tldraw's UI** (tldraw uses z-index 200-300 for its panels)

---

## 7. Design Tokens Reference (from Landing Page)

| Token | Dark Value | Usage |
|-------|-----------|-------|
| Primary BG | `#020308` | Page background |
| Surface | `rgba(8,14,34,.92)` | Panels, toolbars |
| Glass | `rgba(10,18,42,.55)` | Overlays |
| Ink | `#e8efff` | Primary text |
| Ink Dim | `#8a98c4` | Secondary text |
| Ink Mute | `#4a5680` | Tertiary/disabled |
| Cyan | `#00e5ff` | Primary accent |
| Violet | `#8a5cff` | Secondary accent |
| Magenta | `#ff3df0` | Tertiary accent |
| Amber | `#ffb547` | Warning/highlight |
| Border | `rgba(120,180,255,.14)` | Default borders |
| Border Strong | `rgba(120,200,255,.32)` | Hover/focus borders |
| Font Display | `'Syne', sans-serif` | Headlines |
| Font Mono | `'JetBrains Mono', monospace` | Code/labels |

---

## 8. File Structure After Implementation

```
frontend/src/
├── contexts/
│   └── ThemeContext.tsx
├── styles/
│   └── nexus-theme.css
├── components/
│   ├── CanvasNav.tsx
│   ├── ThemeToggle.tsx
│   ├── PromptBar.tsx (updated)
│   ├── SettingsPanel.tsx (updated)
│   └── AIPulse.tsx (Phase 2)
├── pages/
│   ├── LandingPage.tsx
│   └── CanvasPage.tsx (updated)
└── shapes/
    └── ResearchCardShape.tsx (Phase 2)