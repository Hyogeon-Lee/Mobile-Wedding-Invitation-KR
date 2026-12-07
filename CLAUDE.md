# Project conventions

Mobile wedding invitation (Korean). Vite + React 19 + TypeScript + Tailwind CSS v4. Single page, static build.

- Content: text in `config/wedding.json` (typed by `src/config/types.ts`, checked by `src/config/validate.ts`, loaded by `src/config/wedding.ts`); photos in `config/images/` (`cover.image` names one of them, `gallery/*` in file-name order), sized and URL-resolved at build time by `vite/content-images.ts` (`virtual:content-images`). Every section's `enabled`, eyebrow, title and intro copy comes from the JSON. Never hard-code names, dates, addresses or section copy in components; form labels, button labels, toasts and errors stay in code. Owner guide: `config/README.md`.
- Private data (phones, accounts): `src/lib/private.ts` only. Never put real numbers in the repo.
- Sections: `src/sections/<Name>/index.tsx`, default export, no props, reads `wedding` from `@/config/wedding`. Wrap in `<Section id=... eyebrow=... title=...>` from `@/components/Section`. Use `<Reveal>` for entry animation.
- Shared UI: `Button` (`filled` | `gray` | `plain`), `CopyButton`, `Toast` (`ToastProvider`; hook `useToast` from `@/components/toast-context`), `Section` (`tone="grouped"` for the grey ground), `Reveal`, `SmoothScroll`, `TabBar` in `src/components`.
- Dates: use helpers in `src/lib/date.ts` (KST-fixed). Respect `wedding.event.datePlaceholder` (print "OO월 OO일", "D-OOO").
- `public/` holds only UI assets (favicon, `og-image.png`, `images/map-fallback.svg`); reference them via `asset()` from `@/lib/env` (handles the GitHub Pages base path). Content images from `config/images/` already carry their final URL; do not wrap them in `asset()`.
- Styling (branch `ref-apple`: Apple HIG style, built from scratch; never bundle SF/New York font files, SF Symbols or Apple UI kit artwork): Tailwind utilities + tokens from `src/index.css` (`bg-bg`, `.tone-grouped` grey ground, `tile` (rounded card on `bg-surface`, which flips white/grey with the section), `bg-field` (inputs), `bg-fill` (grey capsules), `text-ink`, `text-ink-muted`, `border-line`, `text-accent` (links, labels, icons), `bg-accent-fill` (filled buttons, selection; white text), `text-red` (errors, Sundays, destructive), `bg-tile-*` (icon tiles), text styles `text-large-title` … `text-caption`). Fonts as on `main`: Pretendard body, `font-serif` (Noto Serif KR, weight 400 only) for titles, names and greeting copy, `font-display` (Cormorant Garamond) for numerals and English display. Mobile first, max content width 480px, 24px gutters. Body text ≥ 15px, contrast ≥ 4.5:1.
- Motion: content entry animations use `motion/react` (0.4–0.8 s, ease-out, at most two at once). Sections alternate white and `tone="grouped"` grey; no hairlines between sections. Glass (`material`) only on floating chrome (tab bar, toast, photo viewer bar), never on content tiles.
- Icons: `lucide-react`.
- Imports use the `@/` alias for `src/`.
- Checks before finishing: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- Language: UI text in Korean; code comments in English, only where the code cannot explain itself (`.claude/skills/lean-comments`).
- Docs: keep them short. Write external links as the visible URL wrapped in `<a href target="_blank" rel="noopener noreferrer">`, not as hidden link text.
- Backend (guestbook, RSVP): Google Apps Script via `src/lib/sheets.ts` only. `isPreviewBackend` is true until `VITE_APPS_SCRIPT_URL` is set; the UI must work in that mode and show a small "미리보기" notice.
