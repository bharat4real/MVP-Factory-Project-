# MVP Specification

> Fill this out per MVP (or let your scheduled Gemini spec task generate it) before writing code.

## 1. Tracker Metadata
- **Idea Title:** `<Title>`
- **Slug:** `<slug>`
- **Type:** `app` | `game`
- **Category / Genre:** `<Category>`
- **Tracker Score / Verdict:** `<e.g. 8.5 / 10 — Build>`
- **Reference Apps & Evidence Links:** `<URLs from tracker>`

## 2. Problem & Wedge
- **Top Competitor Complaints:**
  1. `<Complaint 1>`
  2. `<Complaint 2>`
- **Wedge Statement:** `<Incumbent> for <niche> that <fixes top complaint>`

## 3. MVP Scope (Zero-Cost, <= 7 Days)
1. `<Feature 1>`
2. `<Feature 2>`
3. `<Feature 3>`

## 4. Core Rules / Formulas (Pure Logic in `core.js`)
- Define deterministic inputs, outputs, rounding rules, shuffle/fairness rules, and edge cases.

## 5. Acceptance Tests
- **Unit tests (`tests/unit/<slug>.test.js`):**
  - `[ ]` Happy path returns expected output
  - `[ ]` Boundary / zero / negative inputs handled safely
  - `[ ]` Deterministic seed / rounding rule verified
- **Mobile E2E (`tests/e2e/mobile-smoke.spec.js`):**
  - `[ ]` Zero console/page errors on Pixel 7 & iPhone 14 viewports
  - `[ ]` Zero horizontal overflow
  - `[ ]` Primary action updates visible result
  - `[ ]` Valid `manifest.json` & installable offline Service Worker

## 6. Validation Plan (₹0)
- **Live Preview URL:** `https://<username>.github.io/<repo>/<slug>/`
- **First 50 Users Channel:** `<Reddit / niche forum / WhatsApp / itch.io>`
- **Kill / Graduate Threshold:** `<e.g. wrap for Play Store if >= X repeat users in 14 days>`
