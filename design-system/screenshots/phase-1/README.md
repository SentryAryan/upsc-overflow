# Phase 1 screenshots (ARY-187)

Signed-in UI pass on the Dell machine with the Clerk test user
(`phase1.qa+clerk_test@example.com`), against the local production build of
`feat/phase1-practice-loop` at `a508804`. Light and dark pairs use the footer
dark-mode switch.

Screenshots:

- `test-generator-light.png`, `test-generator-dark.png` — `/test` generator
- `test-runner-light.png`, `test-runner-dark.png` — `/test?attempt=<id>` runner
- `test-runner-resumed-light.png` — runner after reload with answers/mark persisted
- `test-result-light.png`, `test-result-dark.png` — `/test/view?attempt=<id>` scoreboard
- `practice-hub-light.png`, `practice-hub-dark.png` — `/practice` hub
- `all-tests-light.png`, `all-tests-dark.png` — `/allTests` list + filters
- `settings-light.png`, `settings-dark.png` — `/settings` appearance + account
- `chat-light.png`, `chat-dark.png` — `/chat` with resolved model on the reply
- `chatbot-light.png`, `chatbot-dark.png` — `/chatbot` with "Served by <slug>"

Verified in this pass (commit `a508804`):

- `/practice` → `/test` generate 10 Q → runner → answer/mark/navigate → reload
  immediately after an answer (keepalive flush persisted it) → submit → result
  scoreboard → `/practice` stats + replay mistakes → `/allTests` → `/settings`
  dark toggle → `/chat` and `/chatbot` replies showing the resolved model slug.
- Answer keys resolve from the model's `correctAnswer` text, so the key matches
  the explanation (checked all 10 review rows in the result).
- Today's target / questions solved count answered questions only (skipped not counted).
- `/chatbot` shows "Served by <slug>" and `/chat` labels the streaming/final reply with the resolved slug.
