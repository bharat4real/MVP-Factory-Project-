# AGENTS.md — ₹0 MVP Factory Rules

All agents working in this repository MUST follow these factory rules.

## 1. Structure
- Every MVP lives under `apps/<slug>/` and must match `apps/coastal-reads/`:
  - `index.html`
  - `styles.css`
  - `core.js` (zero-DOM pure logic only)
  - `app.js` (DOM wiring and UI state)
  - `manifest.json`
  - `sw.js`
  - `icon.svg`
  - `info.txt`
- Node built-in unit tests (`node --test`) for each MVP live in `tests/unit/<slug>.test.js` and import pure logic from `apps/<slug>/core.js`.

## 2. Zero-Cost Constraint
- Build with **vanilla HTML/CSS/JS** as an offline-first PWA (or 2D Canvas for games).
- **Zero** paid APIs, **zero** ads, **zero** 3D/GPU shaders, and **₹0** GitHub Pages hosting.

## 3. Git Workflow
- **Never** push directly to `main`.
- **Never** commit `dist/` (or `node_modules/`).
- Always push changes to a feature branch and open a Pull Request against `main`.

## 4. Testing & Sandbox Fallback
- Run:
  1. `npm run test:unit`
  2. `npm run build`
  3. Playwright mobile smoke tests (Pixel 7 Chromium & iPhone 14 WebKit).
- **Sandbox fallback:** If `npm install` hits a DNS/network block in the sandbox, immediately run Playwright using the preinstalled Python runtime and `/opt/ms-playwright` against `scripts/serve-dist.mjs` without wasting retries on `npm`.

## 5. Sheet Sync
- Google Sheet Tracker ID: `1Xj1OBkBFCQptdVNtdfCbT2LdJIPxqATcnHPKsMsz-RM`
- After opening a PR, update **ONLY** that MVP row's:
  - `Build Status` → `"Testing"`
  - `Preview URL` → `https://bharat4real.github.io/MVP-Factory-Project-/<slug>/`

## 6. UI Standards
- Mobile-first layout.
- Minimum `44px+` touch targets for interactive elements.
- Zero horizontal overflow on mobile viewports.
- Light and dark mode support.
- Accessible tabs and controls (semantic HTML, ARIA attributes, keyboard/screen-reader support).
