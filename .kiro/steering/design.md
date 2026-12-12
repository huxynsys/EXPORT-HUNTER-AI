---
inclusion: fileMatch
fileMatchPattern: ["app/**/*.tsx", "components/**/*.tsx", "app/**/*.css"]
---

# Design

Look: a clean B2B dashboard (Linear) with a search-first layout and cited sources (Perplexity), styled like the reference screenshot. Light mode only. Reason: one theme is faster to polish.

## Colours (Tailwind 4 `@theme` tokens in app/globals.css)
- `bg` #F5F5F3 off-white page, with faint vertical grid lines in `grid` #ECECE9.
- `surface` #FFFFFF cards; `line` #E7E7E4 borders.
- `ink` #12405C navy-teal headings and body; `muted` #5B6470 secondary text (passes 4.5:1 on bg).
- `accent` #EA580C orange for dots, icons and highlights only.
- `accent-strong` #C2410C for filled buttons with white text. Reason: #EA580C with white text fails contrast.
- Selected card: `ink` background, white title, `ink-soft` #B9CCD8 secondary text.
- Fit score: 70+ green #15803D, 40-69 amber #B45309, below 40 muted.

## Type
- Space Grotesk via `next/font/google`, weights 400, 500, 600, 700.
- Hero heading: 36px on mobile, 56px on desktop, weight 500, tracking -0.02em, line-height 1.05.
- Body text 16px; small labels 13-14px, never below 12px.

## Spacing and shape
- 4px grid. Card padding 20-24px. Gap between cards 16px. Page max width 1200px.
- Buttons and nav: pill shape (`rounded-full`), height 40-44px.
- Cards: `rounded-3xl`, 1px `line` border, no heavy shadows.
- Status chips: a small dot plus a label, as in the screenshot ("● Searching").

## Layout
- Mobile first, and it must work from 360px to 1440px. Reason: viewers open X and LinkedIn links on phones.
- Mobile: form, then a stacked list; the email panel opens below the selected card.
- Desktop (lg and up): buyer list on the left, sticky email panel on the right.

## Accessibility basics
- Every input has a visible label. Errors are linked with `aria-describedby`.
- Visible focus ring: 2px `accent-strong` outline with offset.
- Agent status lives in an `aria-live="polite"` region.
- Cards are buttons or contain one: keyboard selectable with Enter or Space.
- Never use colour alone for meaning: fit scores also show the number.
- Respect `prefers-reduced-motion`; keep animations under 200ms.
