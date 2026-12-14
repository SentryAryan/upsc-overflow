# Design System A — Civil Service Editorial ("The Broadsheet")

## Product context
- **What this is:** community Q&A + practice for UPSC aspirants (Next.js, shadcn/ui, Convex, Clerk)
- **Who it's for:** serious self-study aspirants reading long answers on phone + laptop, often in low light
- **Space:** VisionIAS, Drishti IAS, StudyIQ, Testbook, Unacademy — mostly coaching-centre blue/orange
- **Project type:** web app (feed, question detail, practice, community)

## Aesthetic direction
- **Direction:** Editorial / broadsheet — a modern Indian newspaper crossed with a well-made textbook
- **Decoration:** intentional — hairline rules, kickers, bylines, drop of paper warmth; no blobs, gradients, or glow shadows
- **Mood:** calm authority. "This is worth your evening." First 3 seconds should feel like opening a good newspaper, not an app store ad.
- **Safe baseline:** readable serif headlines, generous line-length limits (~68ch), clear subject labels — aspirants already trust this language.
- **Risks:** (1) parchment warmth vs cold coaching-app blue — stands out instantly; cost: must keep contrast strict or it looks faded. (2) Serif display for headings in a Q&A product (Stack Overflow uses sans everywhere) — cost: slightly slower to scan; gain: answers feel worth reading and saving.

## Typography
- **Display/Hero:** Fraunces 600/700 — old-style serif with character; used for page titles, question titles, numerals in masthead
- **Body/UI:** Instrument Sans 400/500/600/700 — clean grotesque tuned for small sizes and Hindi-English mixed reading
- **Long answers:** Instrument Sans at 17px/1.75 (serif body optional later; sans keeps editor compatibility)
- **Data/Tables:** IBM Plex Mono 500 — votes, dates, ranks (`tabular-nums` on)
- **Code:** IBM Plex Mono
- **Loading:** Google Fonts (`next/font/google` in `app/layout.tsx`): Fraunces, Instrument_Sans, IBM_Plex_Mono
- **Scale:** 12 / 14 / 16 / 18 / 20 / 24 / 32 / 44 / 60 (display tight -0.02em)

## Color (see tokens.css for exact shadcn vars)
- **Approach:** restrained — one institutional colour (forest), marigold spent only on actions/badges
- **Primary (forest):** light `#1E5B3F`, dark `#8FD0A6` (brightened, desaturated)
- **Accent (marigold):** light `#B45309`, dark `#E8A33D` — CTAs sparingly, streaks, "accepted answer"
- **Paper:** light bg `#FAF6EE`, card `#FFFDF7`; dark bg `#0F1713`, card `#17211B`
- **Ink:** light fg `#1C2420`; dark fg `#EDE8DA` (never pure white)
- **Muted text:** light `#5C665E`, dark `#9DB3A4`
- **Border:** light `#D8CFB8`, dark `#2A3A30` — hairlines do the separating, shadows almost never
- **Semantic:** success `#1E5B3F`/`#7FB069`, warning `#B45309`/`#E8A33D`, error `#B3261E`/`#FF8A80`, info `#1D4ED8`→ use forest family to stay restrained: `#2563EB` light / `#93C5FD` dark
- **Dark mode strategy:** rebuild surfaces in ink-green, lift text to cream, raise accent lightness ~15%, keep borders visible at 1px

## Spacing
- **Base unit:** 4px · **Density:** comfortable (reading-first)
- **Scale:** 2 / 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64

## Layout
- **Approach:** grid-disciplined with editorial breaks — masthead + rule, two-column feed (content 720px max + 280px rail), single column on mobile
- **Max content width:** 1120px shell; reading column 65–72ch
- **Radius:** sm 6, md 10, lg 14, full for pills — hierarchical, not uniform bubbly
- **Elevation:** 1px border + whisper shadow `0 1px 2px rgba(28,36,32,.06)`; no coloured glow

## Motion
- **Approach:** minimal-functional — fades/slides ≤200ms, no 3D tilt on cards, no infinite shimmer on content
- **Easing:** enter ease-out, exit ease-in · **Duration:** micro 80ms, short 160ms, medium 240ms

## Component rules (apply across screens)
- QuestionCard → "article card": kicker (subject, mono uppercase), serif title, 2-line excerpt, byline row (avatar initials, name, date), vote/answer counts in mono pills; hover = underline title + border darkens, no movement
- Buttons: forest primary (solid), marigold only for the single main CTA ("Ask a question"); all other actions outline/ghost
- Tags: paper chips with 1px border, `#tag` in mono
- Accepted answer: marigold left rule + "Accepted" mono label — the one warm moment
- Focus visible: 2px forest outline offset 2px in both modes
