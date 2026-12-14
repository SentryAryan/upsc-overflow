# Future concepts — proposed functionality, NOT current screens

Kept from ARY-180 per user direction 2026-12-14 ("keep the generated
screens too … develop them as new functionalities or merging them with
current implementations"). Each preview carries a banner:
"Future concept — not a current screen" + how it could be developed
later or merged into the current implementation. Nothing here exists in
the app today. Current-accurate designs are in `../preview/`.

| Future concept | Preview | Develop / merge note |
|---|---|---|
| Home masthead + streak/popular rails | `preview/future-home.html` | Later: rails above the current QuestionCard feed (`app/page.tsx`) |
| Questions extras | `preview/future-questions.html` | Later: subject chips, sort tabs (incl. Unanswered), tag rail, answer club on `/questions` |
| Accepted-answer detail | `preview/future-question-detail.html` | Later: accepted state on `/question/[questionId]` (none today) |
| Ask-question guidelines rail | `preview/future-ask-question.html` | Later: rails beside AskQuestionFormTA on `/ask-question` |
| Community study circles | `preview/future-community-circles.html` | New functionality; today `/community` is a UserCard list |
| Conversations inbox | `preview/future-conversations-inbox.html` | New functionality; today `/conversation` is a user list opening 1-to-1 DMs |
| Group conversation thread | `preview/future-group-conversation.html` | Later: group threads in `components/conversations/Chat.tsx` (1-to-1 today) |
| Chat assistant (ARY-180 framing) | `preview/future-chat-assistant.html` | Superseded by current `/chat` chat-tab design; revisit if tabs redesigned |
| Chatbot docked panel | `preview/future-chatbot-panel.html` | New functionality; today `/chatbot` is a standalone demo route |
| Subjects shelves landing | `preview/future-subjects-shelves.html` | New landing; today `/subjects` shows questions for `?subject=` |
| Tags cards landing | `preview/future-tags-cards.html` | New landing; today `/tags` shows questions for `?tag=` |
| Popular subjects ranked + Follow | `preview/future-popular-subjects-ranked.html` | Later: ranked/Follow presentation of PopularCards |
| Popular tags ranked + Follow | `preview/future-popular-tags-ranked.html` | Later: ranked/Follow presentation of PopularCards |
| Saved per-subject count tabs | `preview/future-saved-tabs.html` | Later: counts on `/saved` SubjectFilter (filter exists today) |
| Profile social | `preview/future-profile-social.html` | Later: Follow/Message/reputation on Profile.tsx (metrics only today) |
| Full Settings | `preview/future-settings.html` | New functionality; today `/settings` is a `<div>page</div>` stub |
| Separate stats Dashboard | `preview/future-dashboard-stats.html` | Later: stats header; today `/dashboard` renders Profile |
| Practice hub | `preview/future-practice-hub.html` | New functionality; today `/practice` is a TestComponent dev demo — supersede that route |
| Timed test runner + palette | `preview/future-test-runner.html` | Later: timed MCQ mode between generation and submit in `/test` + `/aiTest` flow |
| Test result scoreboard | `preview/future-test-result-scoreboard.html` | Later: computed score/rank in AI Test Viewer (`/test/view`) |
| AI Test generator enhanced | `preview/future-ai-test-generator-enhanced.html` | Later: count/difficulty/error-log focus fields (today subject + model only) |
| AI Test view scoreboard | `preview/future-ai-test-view-scoreboard.html` | Later: score header in viewer; develop one scoreboard with the row above |
| All Tests enhanced | `preview/future-all-tests-enhanced.html` | New functionality: mocks/register/retake; today `/allTests` is a TestCard list |

Screenshots: `screenshots/future-*-light.png` / `-dark.png` (1280px wide).
File history: ARY-180 bodies preserved verbatim in
`../generate_previews.py` as `fut_*` functions writing `future-*.html`
here; their ARY-180 screenshots were moved (git-renamed) from
`../screenshots/` and re-rendered with the banner.
