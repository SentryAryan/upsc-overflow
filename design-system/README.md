# UPSC Overflow — Design overhaul: two options to pick from

Created for ARY-178. **No app code was changed.** Open the two preview pages,
compare them in light and dark mode, then pick A, B, or a mix.

## How to look (on your system)

Files are in `design-system/` in this repo — they are already on disk here, nothing to download:

| File | What it is |
|---|---|
| `preview-system-a.html` | System A rendered: header, search, question feed, question detail, forms, palette, type |
| `preview-system-b.html` | System B rendered the same way |
| `screenshots/system-a-light.png` / `system-a-dark.png` / `system-b-light.png` / `system-b-dark.png` | The 4 variants as images, saved in the repo |
| `system-a-editorial/DESIGN.md` + `tokens.css` | System A spec + drop-in shadcn/Tailwind tokens (light + dark) |
| `system-b-arena/DESIGN.md` + `tokens.css` | System B spec + tokens |

Open a preview `.html` in any browser. Use the **Light / Dark** button at the
top right (or add `?theme=dark` to the URL). No server, build, or internet
account is needed — fonts load from Google Fonts.

> Images note: the previews deliberately use **no stock photos** (initials
> avatars + CSS/SVG only), so there are no image licences to check and nothing
> extra to pull. The screenshot PNGs above are the images added to the repo.

## The two directions at a glance

### A — Civil Service Editorial ("The Broadsheet")
A serious newspaper for serious aspirants. Parchment paper, deep forest ink,
marigold accent, serif headlines (Fraunces). Trust, calm, long-form reading.
Best if the product's centre of gravity is **answers, polity/history/economy
reading, and discussion threads**.

- Light: warm paper `#FAF6EE`, ink `#1C2420`, forest `#1E5B3F`, marigold `#B45309`
- Dark: ink-green black `#0F1713`, softened cream text, brighter leaf + marigold
- Fonts: Fraunces (display) · Instrument Sans (UI/body) · IBM Plex Mono (data)
- Risk: serif + paper warmth can feel "old book" if overdone — kept crisp with
  hairline rules, tight columns, newspaper kickers and bylines instead.

### B — Exam Arena ("The Sprint")
A focused training ground. Ink-navy surfaces, electric blue, volt lime for
scores/streaks, Space Grotesk numerals. Energy, progress, practice loops.
Best if the product's centre of gravity is **practice tests, streaks, ranks,
and daily targets**.

- Light: cool paper `#F4F6FB`, ink `#0B1220`, electric `#2743D6`, volt `#7A9B00` (text-safe)
- Dark: deep navy `#080D18`, ice text, brighter electric + luminous volt `#C6F135`
- Fonts: Space Grotesk (display) · Outfit (UI/body) · JetBrains Mono (timers/scores)
- Risk: sporty energy can feel like a gaming app if streaks/confetti are
  overused — kept disciplined: one volt accent, tabular numbers, no gradients.

## What the audit found in the current design

- One blue (`#1da1f2` family) carries everything; cards glow with a blue
  halo shadow (`app/globals.css` `--shadow-mode`) — pretty, but heavy over
  hundreds of questions and tiring in dark mode.
- Body font is set to mono at the root (`app/layout.tsx`), so long answers
  read like code.
- Question cards tilt in 3D on hover (`components/Cards/QuestionCard.tsx`) —
  motion that fights reading.
- Good bones to keep: shadcn token names already exist (`--background`,
  `--primary`, `--border`…), so either system drops in by replacing the
  `:root` / `.dark` blocks in `app/globals.css` — no component rewrites.

## What happens after you pick

1. You pick A, B, or "A with B's practice widgets" (mix is allowed).
2. Next task: swap `app/globals.css` tokens + fonts in `app/layout.tsx`,
   restyle the shared pieces first (navbar, QuestionCard, buttons, badges),
   then screens page by page — with before/after screenshots at each step.
3. Dark mode is designed per system, not inverted: surfaces are rebuilt,
   saturation dropped, text never pure white on pure black.
