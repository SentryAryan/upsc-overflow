# Design System B — Exam Arena ("The Sprint")

## Product context
- **What this is:** community Q&A + practice for UPSC aspirants (Next.js, shadcn/ui, Convex, Clerk)
- **Who it's for:** daily-grind aspirants doing MCQs, mocks and revision sprints on phones between classes/jobs
- **Space:** Testbook, PhysicsWallah, Unacademy, coaching apps — most are loud orange/blue with cluttered dashboards
- **Project type:** web app (feed, practice/tests, community, profile/stats)

## Aesthetic direction
- **Direction:** Industrial-utilitarian meets sport — a training ground, not a textbook. Deep ink-navy, electric blue action, one volt accent reserved for achievement (streaks, scores, ranks).
- **Decoration:** minimal — flat surfaces, 1px rules, tabular numerals doing the visual work; no gradients, no glow, no decorative blobs
- **Mood:** focused momentum. "12 questions. 9 minutes. Beat yesterday." First 3 seconds should feel like a stopwatch starting.
- **Safe baseline:** predictable SaaS layout (top nav, stat strip, cards) — zero learning curve for existing users.
- **Risks:** (1) volt lime is a deliberate break from coaching-app orange/blue; cost: must be rationed to achievement states or it shouts. (2) Space Grotesk display + mono timers make practice feel like a sport; gain: mocks/streaks get an identity no competitor has. Cost: long answers need the calmer body font to carry reading.

## Typography
- **Display/Hero:** Space Grotesk 500/700 — technical grotesque; big numerals (ranks, scores, timers) are the hero
- **Body/UI:** Outfit 400/500/600/700 — geometric, friendly at small sizes, distinct from Inter/Roboto defaults
- **Data/Tables:** JetBrains Mono 500/700, tabular — timers, streaks, percentages, vote counts
- **Code:** JetBrains Mono
- **Loading:** Google Fonts (`next/font/google`): Space_Grotesk, Outfit, JetBrains_Mono
- **Scale:** 12 / 14 / 16 / 18 / 20 / 24 / 32 / 44 / 60 (display tight -0.02em; numerals always mono)

## Color (see tokens.css for exact shadcn vars)
- **Approach:** balanced/expressive — electric blue carries actions, volt marks achievement only
- **Primary (electric):** light `#2743d6`, dark `#7d9bff`
- **Volt:** light text-safe `#5f7a00` on paper / fill `#aacc00`; dark fill `#c6f135` with ink text. Used for: streak flame, correct answers, rank badges, progress completion — never buttons-to-click
- **Paper/ink:** light bg `#f4f6fb`, card `#ffffff`, fg `#0b1220`; dark bg `#080d18`, card `#0e1626`, fg `#edf1f8`
- **Muted text:** light `#5a6577`, dark `#93a1bb`
- **Border:** light `#d9deeb`, dark `#22304d`
- **Semantic:** success volt-dark `#4d7c0f` / `#c6f135`, warning `#b45309` / `#fbbf24`, error `#dc2626` / `#f87171`, info electric
- **Dark mode strategy:** navy depth instead of grey; primary lightened for contrast; volt gets brighter (it is the dark-mode signature)

## Spacing
- **Base unit:** 4px · **Density:** compact-comfortable (dashboards/tables stay scannable)
- **Scale:** 2 / 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64

## Layout
- **Approach:** grid-disciplined — 12-col shell, stat strip under nav, feed + right rail (subjects, leaderboard mini), practice screens centred 760px
- **Max content width:** 1200px shell
- **Radius:** sm 8, md 12, lg 16, pills for chips/buttons — rounder than A, clearly a different hand
- **Elevation:** flat + border; active/hover states lift by border-colour change, not shadow

## Motion
- **Approach:** intentional — score count-ups, streak ignition, progress fills (120–300ms, ease-out); respects `prefers-reduced-motion`
- **Easing:** enter ease-out, exit ease-in, progress linear-ish · **Duration:** micro 100ms, short 180ms, medium 300ms

## Component rules (apply across screens)
- QuestionCard → "arena card": subject chip (electric tint), Outfit title two-line clamp, mono metric row (votes ▲ / answers / comments), streak-adjacent "trending" flag in volt only when earned
- Buttons: pill, electric primary; volt NEVER a button (it means "already achieved")
- Practice results: mono scoreboard table, volt check on correct, red on wrong, big Space Grotesk % — the signature screen
- Tags: navy chips, mono `#tag`
- Focus visible: 2px electric outline offset 2px in both modes
