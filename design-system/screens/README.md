# Mix system — screen designs (ARY-180, for approval)

Visual designs for **every UPSC Overflow screen** under the Mix decision
(ARY-178/179): **System A Editorial for reading screens, System B Arena for
practice screens, light + dark for both.** Designs only — no app code changed.

Claude Design was **not available** to the generating agent, so previews were
produced the same way as `design-system/preview-system-a.html` /
`preview-system-b.html`: standalone HTML (Google Fonts, Light/Dark toggle or
`?theme=dark`) plus headless-Chrome PNG screenshots.

## How to look

- Start at `preview/index.html` (links to everything), or open any file below.
- Screenshots: `screenshots/<page>-light.png` / `<page>-dark.png` (1280px wide).
- Regenerate after edits: `python3 generate_previews.py` from this folder
  (HTML only; screenshots re-render with headless Chrome).

## Boundary treatment (needs your approval)

Blueish Arena vs greenish Editorial can look odd crossing screens, so these
designs use the **softened treatment**: one shared neutral chrome foundation —
topbar, sidebar, brand mark, avatar and button geometry are **identical** in
both scopes. Crossing into practice swaps only the accent (forest → electric),
display font (Fraunces → Space Grotesk) and mono (IBM Plex Mono → JetBrains
Mono) inside the content area; surfaces keep the same card/border rhythm, so
shared chrome never recolours jarringly. **Volt lime stays achievement-only**
(scores, streaks, correct ticks, ranks — never a button, never chrome).
See `preview/transition.html`: Home (Editorial) → Practice (Arena) → Result
(Arena, volt) → Home (Editorial).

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

## Practice screens — B Arena (light + dark)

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
| Navbar, SideBar, QuestionCard/TestCard, ui primitives — Editorial skin | `preview/shared-chrome-ed.html` | `shared-chrome-ed-light/dark.png` |
| Same shared chrome — Arena skin | `preview/shared-chrome-ar.html` | `shared-chrome-ar-light/dark.png` |
| Boundary walkthrough (softened treatment) | `preview/transition.html` | `transition-light/dark.png` |
| Index of all previews | `preview/index.html` | `index-light/dark.png` |

Every screen page carries the shared topbar; Settings/Dashboard use the
sidebar layout; shared chrome is also shown standalone in both scopes above.

## Files added (this folder)

- `generate_previews.py` — generator for all pages above
- `preview/*.html` — 27 preview pages (23 screens + 2 shared-chrome + transition + index)
- `screenshots/*.png` — 54 screenshots (every page, light + dark)

Tokens are the exact ARY-178/179 values from
`design-system/system-a-editorial/tokens.css` and
`design-system/system-b-arena/tokens.css`, scoped per route by
`lib/design-scope.ts` (`practice`, `test`, `aiTest`, `allTests` → Arena).
