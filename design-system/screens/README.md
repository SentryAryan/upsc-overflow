# Mix system — screen designs (ARY-181: current-accurate + future concepts)

Corrected after ARY-180 approval rejection (2026-12-14). Two explicitly
separate sets — nothing proposed is presented as an existing screen:

- **Current screens** (`preview/`, `screenshots/`) — 23 routes redesigned from
  the real `app/**/page.tsx` + the components each page renders. Every page
  carries a dashed "Current implementation —" note citing its source files.
  Sample names/numbers are illustrative only.
- **Future concepts** (`future-concepts/`) — the ARY-180 generated/invented
  designs, kept verbatim (moved, not deleted), each labelled
  "Future concept — not a current screen" with a develop/merge note.
  See `future-concepts/README.md`.

Revised Mix (ARY-180 revision, kept): one shared Editorial foundation
everywhere; Arena is an accent treatment inside practice content only.
Volt lime appears only in future concepts (runner/result scoreboard) —
current screens have no score, streak or rank. Designs only — no app
code changed. Implementation starts only after approval.

Claude Design was **not available**, so previews are standalone HTML
(Google Fonts, Light/Dark toggle or `?theme=dark`) plus headless-Chrome
PNG screenshots (1280px wide), same method as ARY-180. Regenerate:
`python3 generate_previews.py` from this folder (current + future HTML),
then re-render screenshots with headless Chrome.

## Per-route manifest — current vs future

| Route | Current implementation (page + main components) | Current-accurate design shows | Future concept kept |
|---|---|---|---|
| `/` | `app/page.tsx`: "Home(n)", SearchBar, HomePagination, SubjectFilter, SortFilter, QuestionCard list | Same list pattern, Mix skin | `future-home` masthead + streak/popular rails |
| `/questions` | `app/questions/page.tsx`: `Search results for "q"(n)`, SearchBar, pagination, SortFilter, QuestionCards | Search-results heading + list | `future-questions` chips/tabs/filter rail/club |
| `/question/[questionId]` | `app/question/[questionId]/page.tsx`: "Question Details", question card (save/edit/delete author), answers + nested comments, "Your Answer" → AnswerFormTA. No accepted-answer state | Question + answers + Give Answer toggle | `future-question-detail` accepted-answer framing |
| `/ask-question` | `app/ask-question/page.tsx` + `AskQuestionFormTA`: "Ask Question" + subtitle, Question / Description (rich text) / Subject / Tags / Submit | Single form, no rails | `future-ask-question` guidelines + similar rails |
| `/community` | `app/community/page.tsx`: "Community(n)", SearchBar, pagination, SortFilter(users), UserCard list → `/profile/[id]` | UserCard list (first question, subject/tag chips, counts) | `future-community-circles` study circles |
| `/conversation` | `app/conversation/page.tsx`: same "Community(n)" user list (self excluded), UserCards `isConversation` → DM | User list in conversation mode | `future-conversations-inbox` group-thread inbox |
| `/conversation/[id]` | `app/conversation/[conversationId]/page.tsx` + `components/conversations/Chat.tsx`: 1-to-1 DM, receiver header, "Load Previous Messages", "Type your message…" | 1-to-1 DM thread + composer | `future-group-conversation` group thread |
| `/chat` | `app/chat/page.tsx`: chat-tab sidebar (New Chat / Fetch More, `/api/chat/*Tab`), reasoning/copy messages, SelectModelForm, Send/Stop | Sidebar tabs + assistant column | `future-chat-assistant` ARY-180 framing |
| `/chatbot` | `app/chatbot/page.tsx` (`ChatBotDemo`): Conversation (sources/reasoning, copy/refresh), PromptInput (attachments, model select, web search) | Standalone demo route | `future-chatbot-panel` docked panel |
| `/subjects` | `app/subjects/page.tsx`: `Questions in subject = "x"(n)`, SearchBar, pagination(?subject), SortFilter, QuestionCards | Filtered question list | `future-subjects-shelves` shelves landing |
| `/tags` | `app/tags/page.tsx`: `Questions tagged with "#x"(n)`, pagination(?tag), SortFilter, QuestionCards | Filtered question list | `future-tags-cards` tag-cards landing |
| `/popular-subjects` | `app/popular-subjects/page.tsx`: "Popular Subjects(n)", SearchBar, pagination, SortFilter(subjects), PopularCard list | PopularCard list (metrics + tag chips) | `future-popular-subjects-ranked` ranked + Follow |
| `/popular-tags` | `app/popular-tags/page.tsx`: "Popular Tags(n)", same chrome, PopularCard list | PopularCard list (metrics + subject chips) | `future-popular-tags-ranked` ranked + Follow |
| `/saved` | `app/saved/page.tsx`: "Saved Questions(n)", SearchBar, pagination, SubjectFilter, SortFilter(saved), QuestionCards | Saved list with subject filter | `future-saved-tabs` per-subject count tabs |
| `/profile/[profileId]` | `app/profile/[profileId]/page.tsx` → `components/Profile/Profile.tsx`: avatar+name, "Overview…", MetricCards (Questions/Answers/Comments/Up/Down votes/Net), Top Subjects/Tags, Recent Q/A/C, 2× "Coming soon" charts | Mirror of Profile.tsx | `future-profile-social` Follow/Message/reputation |
| `/settings` | `app/settings/page.tsx`: stub only — `return (<div>page</div>)` | Honest stub in shared chrome, labelled as stub | `future-settings` full Settings |
| `/dashboard` | `app/dashboard/page.tsx`: renders only `<Profile />` (signed-in user) | Profile screen (same as /profile) | `future-dashboard-stats` separate stats dashboard |
| `/practice` | `app/practice/page.tsx`: dev demo — `TestComponent propA propB` + Button incrementing unpassed propC | Dev-demo stub centred, labelled | `future-practice-hub` streak/accuracy/rank hub |
| `/test` | `app/test/page.tsx`: "AI Test Generator" — SelectSubjectForTest + SelectModelForm, streams 5 questions, GiveAnswersForm (5 text answers) → AI review | Generator step 1 + generated/answers step 2 | `future-test-runner` timed MCQ runner + palette; `future-ai-test-generator-enhanced` count/difficulty/focus |
| `/test/view` | `app/test/view/page.tsx`: "AI Test Viewer" — Test Questions / Your Answers / AI Review sections, Generate New Test | Viewer sections, no score math | `future-test-result-scoreboard` score/rank scoreboard |
| `/aiTest` | `app/aiTest/page.tsx`: near-identical copy of `/test` generator | Same generator design | `future-ai-test-generator-enhanced` (shared) |
| `/aiTest/view` | `app/aiTest/view/page.tsx`: same viewer, fetched via `/api/test/getTestById` | Same viewer sections | `future-ai-test-view-scoreboard` score/time/rank header |
| `/allTests` | `app/allTests/page.tsx`: "All Tests", SearchBar only (pagination/filters commented out), TestCard list of user's tests | TestCard list (preview, subject, model, date) | `future-all-tests-enhanced` mocks/register/retake |

Shared chrome (all routes): `app/layout.tsx` renders ScrollNavigationMenu
(Home, Ask Question, Ask AI, Test, All Tests, Conversations, Dashboard,
Saved, Community, Popular Tags, Popular Subjects) + centred main +
Footerdemo footer. No app sidebar except inside `/chat`. See
`preview/shared-chrome-ed.html` / `shared-chrome-ar.html`.
Current flow walkthrough: `preview/transition.html`
(Home → /test generator → /test/view viewer → Home).

## Files

- `generate_previews.py` — generator for current + future pages (ARY-181 section at end)
- `preview/*.html` — 27 current pages (23 routes + 2 shared-chrome + transition + index)
- `screenshots/*.png` — 54 current screenshots (light + dark)
- `future-concepts/preview/*.html` — 23 future-concept pages
- `future-concepts/screenshots/*.png` — 46 future-concepts screenshots (light + dark)

Tokens: shared foundation = exact ARY-178 System A Editorial values
(`design-system/system-a-editorial/tokens.css`); Arena accent changes only
primary/ring/accent (electric blue) inside practice content, per
`design-system/system-b-arena/tokens.css`, scoped by `lib/design-scope.ts`.
