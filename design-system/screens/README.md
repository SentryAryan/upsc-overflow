# Mix system — screen designs (ARY-180, REVISED for approval)

Visual designs for **every UPSC Overflow screen** under the revised Mix
decision (approval rejection 2026-12-14): **one shared Editorial foundation
everywhere; Arena is an accent treatment inside practice content only**,
light + dark for both. Designs only — no app code changed.

Claude Design was **not available** to the generating agent, so previews were
produced the same way as `design-system/preview-system-a.html` /
`preview-system-b.html`: standalone HTML (Google Fonts, Light/Dark toggle or
`?theme=dark`) plus headless-Chrome PNG screenshots.

## How to look

- Start at `preview/index.html` (links to everything), or open any file below.
- Screenshots: `screenshots/<page>-light.png` / `<page>-dark.png` (1280px wide).
- Regenerate after edits: `python3 generate_previews.py` from this folder
  (HTML only; screenshots re-render with headless Chrome).

## Boundary treatment — REVISED (needs your approval)

The first version kept the full two-palette, two-font Mix (different Arena
background, Space Grotesk/Outfit, pill buttons). That was **rejected**:
do not keep it without testing the signed-in flow Home → Test → Result → Home.
These revised previews implement the safer Mix you specified:

- **One shared foundation everywhere** — same Editorial neutrals/background
  (parchment light / deep green-ink dark), same card/border rhythm, same radii.
- **Same navbar/sidebar chrome** — topbar and sidebar tokens are locked to
  Editorial values in both scopes (mark, avatar, active-nav tint, the
  "Ask a question" button never recolour blue).
- **Same body font everywhere** — Instrument Sans; display stays Fraunces.
  No Space Grotesk / Outfit swap (both removed from the previews).
- **Editorial is the default look** for all reading screens.
- **Arena = accent inside practice content only** — electric blue primary for
  timers, scores and test actions; JetBrains Mono for timer numerals;
  **volt lime only for streaks/achievement** (result score, streak, rank —
  never a button, never chrome), as in ARY-179.

See `preview/transition.html`: the signed-in flow Home (Editorial) → Test
(Arena accent) → Result (volt achievement) → Home (Editorial) on one page —
the page never recolours, only the practice accent switches on/off.

## Reading screens — A Editorial (light + dark)

| Route | Screen | Preview | Screenshots |
|---|---|---|---|
| `/` | Home (masthead, feed, streak rail) | `preview/editorial-home.html` | `editorial-home-light/dark.png` |
| `/questions` | Questions (filters, sort tabs, pager) | `preview/editorial-questions.html` | `editorial-questions-light/dark.png` |
| `/question/[questionId]` | Question detail (accepted answer) | `preview/editorial-question-detail.html` | `editorial-question-detail-light/dark.png` |
| `/ask-question` | Ask a question (form + guidelines rail) | `preview/editorial-ask-question.html` | `editorial-ask-question-light/dark.png` |
| `/community` | Community (study circles) | `preview/editorial-community.html` | `editorial-community-light/dark.png` |
| `/conversation` | Conversations (inbox list) | `preview/editorial-conversation.html` | `editorial-conversation-light/dark.png` |
| `/conversation/[conversationId]` | Conversation detail (thread + composer) | `preview/editorial-conversation-detail.html` | `editorial-conversation-detail-light/dark.png` |
| `/chat` | Chat (assistant conversation) | `preview/editorial-chat.html` | `editorial-chat-light/dark.png` |
| `/chatbot` | Chatbot (embedded assistant panel) | `preview/editorial-chatbot.html` | `editorial-chatbot-light/dark.png` |
| `/subjects` | Subjects (syllabus shelves) | `preview/editorial-subjects.html` | `editorial-subjects-light/dark.png` |
| `/tags` | Tags (tag cards) | `preview/editorial-tags.html` | `editorial-tags-light/dark.png` |
| `/popular-subjects` | Popular subjects (ranked list) | `preview/editorial-popular-subjects.html` | `editorial-popular-subjects-light/dark.png` |
| `/popular-tags` | Popular tags (ranked list) | `preview/editorial-popular-tags.html` | `editorial-popular-tags-light/dark.png` |
| `/saved` | Saved (revision pile, subject tabs) | `preview/editorial-saved.html` | `editorial-saved-light/dark.png` |
| `/profile/[profileId]` | Profile (reputation stats, recent) | `preview/editorial-profile.html` | `editorial-profile-light/dark.png` |
| `/settings` | Settings (sidebar + toggles) | `preview/editorial-settings.html` | `editorial-settings-light/dark.png` |
| `/dashboard` | Dashboard (sidebar + stat cards) | `preview/editorial-dashboard.html` | `editorial-dashboard-light/dark.png` |

## Practice screens — Arena accent on the shared foundation (light + dark)

| Route | Screen | Preview | Screenshots |
|---|---|---|---|
| `/practice` | Practice hub (streak/accuracy/rank stats, sprints) | `preview/arena-practice.html` | `arena-practice-light/dark.png` |
| `/test` | Test runner (timer, options, question palette) | `preview/arena-test.html` | `arena-test-light/dark.png` |
| `/test/view` | Test view — result & review (scoreboard) | `preview/arena-test-view.html` | `arena-test-view-light/dark.png` |
| `/aiTest` | AI Test generator (form + preview) | `preview/arena-ai-test.html` | `arena-ai-test-light/dark.png` |
| `/aiTest/view` | AI Test view (generated paper review) | `preview/arena-ai-test-view.html` | `arena-ai-test-view-light/dark.png` |
| `/allTests` | All Tests (test list) | `preview/arena-all-tests.html` | `arena-all-tests-light/dark.png` |

## Shared chrome + boundary

| What | Preview | Screenshots |
|---|---|---|
| Navbar, SideBar, QuestionCard/TestCard, ui primitives — Editorial (reading) | `preview/shared-chrome-ed.html` | `shared-chrome-ed-light/dark.png` |
| Same shared chrome — Arena accent (practice) | `preview/shared-chrome-ar.html` | `shared-chrome-ar-light/dark.png` |
| Signed-in flow walkthrough Home → Test → Result → Home (shared foundation) | `preview/transition.html` | `transition-light/dark.png` |
| Index of all previews | `preview/index.html` | `index-light/dark.png` |

Every screen page carries the shared topbar; Settings/Dashboard use the
sidebar layout; shared chrome is also shown standalone in both scopes above.

## Files added (this folder)

- `generate_previews.py` — generator for all pages above
- `preview/*.html` — 27 preview pages (23 screens + 2 shared-chrome + transition + index)
- `screenshots/*.png` — 54 screenshots (every page, light + dark)

Tokens: the shared foundation is the exact ARY-178 System A Editorial values
from `design-system/system-a-editorial/tokens.css`. The Arena scope reuses
those foundation tokens and changes only `--primary`/`--ring`/`--accent`
(electric blue #2743D6 light / #7D9BFF dark), plus volt lime for achievement,
per `design-system/system-b-arena/tokens.css` — scoped per route by
`lib/design-scope.ts` (`practice`, `test`, `aiTest`, `allTests` → Arena accent).
Note: app code still carries the old full-swap scopes from ARY-179; aligning
`app/globals.css` to this accent-only treatment is implementation work that
starts only after you approve these designs.
