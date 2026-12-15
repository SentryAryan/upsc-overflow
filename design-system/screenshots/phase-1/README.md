# Phase 1 screenshots (ARY-187)

The signed-in UI pass needs a Clerk session, which the build environment does
not have. Take these screenshots on the Dell machine after pulling
`feat/phase1-practice-loop` at `15c441d`:

- `/test` generator and `/test?attempt=<id>` runner: light + dark
- `/test/view?attempt=<id>` result scoreboard: light + dark
- `/practice` hub: light + dark
- `/allTests`: light + dark
- `/settings`: light + dark
- `/chat` and `/chatbot`: resolved model shown on a reply

Live API smoke checks (unsigned, via route handlers with a stubbed Clerk user
id, against the real MongoDB and OpenRouter key) passed on 2026-12-15:
generation of 10 and 25 questions, resolved model slugs recorded, autosave,
resume without key leak, scoring (+2/-1/0), submit, edit-after-submit rejected
(409), list and stats aggregates.
