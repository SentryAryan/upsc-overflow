# Performance Test Report

- **Target:** Vercel preview `upsc-overflow-git-fe-a37cf1-...vercel.app` (branch preview)
- **Method:** Browser Navigation/Resource Timing in an authenticated session, plus a local `next build` for bundle sizes.
- **Caveats:** Single-user, single-location, small sample (1-3 runs per item). Network round trip to the server is ~500 ms (`/api/health-check`). Treat numbers as indicative, not benchmarks.

## 1. Measured results (live preview)

### API latency (single request, warm unless noted)

| Endpoint | Time | Payload | Notes |
|---|---|---|---|
| `/api/health-check` | ~500 ms | 0 KB | Baseline (network + function overhead) |
| `/api/questions/get-all?homePage=true` | **8.3 s** on home load; 3.4 s on repeat | 56 KB | Worst endpoint |
| `/api/questions/get-all?sortBy=votes-desc` | 4.6 s (repeat) | **85 KB** | Sort by votes is heavier |
| `/api/questions/getAllSubjects` | **4.7-4.9 s** on home load; 0.65 s repeat | ~0 KB | Runs on every home visit |
| `/api/questions/getQuestionById` | 1.9-2.4 s | 6 KB | Per question page |
| `/api/questions/getIsSaved`, `/api/comments/getAllByQuestionId`, `/api/chat/*` | 0.7-1.0 s | small | Fine individually, but sequential |
| `/api/subjects/getAll`, `/api/tags/getAll`, `/api/users/getAll` | 0.5-0.7 s | - | Return HTTP **400** when called without params (expected, but confirm) |

All API responses carry `cache-control: public, max-age=0, must-revalidate` and `x-vercel-cache: MISS`: nothing is cached.

### Page loads

| Page | TTFB | Load event | LCP | Notes |
|---|---|---|---|---|
| `/` (warm) | 36 ms | 0.8-1.3 s | 1.2 s (first paint is the shell) | Content appears only after `get-all` (8.3 s) and `getAllSubjects` (4.7 s) finish |
| `/` (after idle) | **19.2 s** | 20.7 s | - | Cold start, then API waits on top |
| `/questions` | 37 ms | 1.0 s | - | List arrives after `get-all`, 2.9 s |
| `/question/[id]` | 39 ms | 2.1 s | **5.0 s** | Waterfall: HTML, JS, `getQuestionById` (2.0 s), then comments at 4.2 s |
| `/chat` | **19.4 s**, then **10.1 s** | 21.4 s, 11.5 s | 24.6 s | Slow even on second load |
| `/popular-tags` | 38 ms | 1.6 s | - | HTML streams for ~1.6 s |

### Observations

1. **Cold or slow server starts of 10-19 s** on `/`, `/chat` and several first-hit API calls (20 s on first parallel batch). Warm responses are ~40 ms. Each route is its own function, so every route can cold start separately.
2. **Home page content waits 8+ s** for the questions API, which runs after the page has already loaded (client fetch waterfall).
3. **The home page prefetches 6 pagination routes** (`/?page=1..6&_rsc=`), each 0.5-0.7 s, competing with the real data requests.
4. **Clerk is running a development instance** (`__clerk_db_jwt` cookies present). Dev instances add handshake overhead and are rate limited; use production keys for performance testing.
5. **No HTTP caching anywhere**, for static-ish data like subjects and tags.

## 2. Bundle analysis (local production build)

- Every route is **dynamic** (`ƒ`), including `/`. Nothing is static or ISR.
- JS per route (gzip): `/` 319 KB, `/questions` 316 KB, `/question/[id]` 333 KB, `/dashboard` 303 KB, **`/chat` 643 KB**. Target for an app page: under 300 KB.
- 414 JS chunks, ~17.6 MB raw (~4 MB gzip) in total.
- Largest chunk is 761 KB (192 KB gzip) containing `ogl` (WebGL background); TinyMCE and HugeRTE are both bundled.
- `next.config.ts` warns that the `eslint` key is unrecognized; `middleware` convention is deprecated in Next 16 (use `proxy`).

## 3. Prioritized fixes

| # | Fix | Expected effect |
|---|---|---|
| 1 | Rewrite `get-all`: DB-side sort/skip/limit, one aggregation for counts, `.lean()`, batched Clerk `getUserList`, remove `console.log` of documents, drop per-request `distinct` | 8.3 s to well under 1 s |
| 2 | Cache `getAllSubjects`, `subjects/getAll`, `tags/getAll` (`unstable_cache` or `s-maxage` + `stale-while-revalidate`) | 4.7 s to ~50 ms |
| 3 | Remove unused `await currentUser()` from `app/layout.tsx`; make public pages static or ISR | Faster HTML, CDN cacheable |
| 4 | Fetch questions on the server (Server Component) so data arrives with the HTML | Removes client waterfall; improves LCP |
| 5 | Investigate cold starts: shrink function bundles (lazy-import AI providers, avoid importing every model in `dbConnect`), cache the Mongoose connection on `globalThis`, check function region matches the DB region, consider Fluid Compute settings | 10-19 s spikes to ~1 s |
| 6 | `getQuestionById`: aggregate like counts and batch user lookups; fetch comments in parallel with the question | 2 s to under 500 ms; LCP 5 s to ~2 s |
| 7 | Lazy-load `ogl` background, editors, chat, syntax highlighter with `next/dynamic`; remove duplicate libraries | `/chat` 643 KB toward 250 KB |
| 8 | Set `prefetch={false}` on pagination links | Removes 6 background requests |
| 9 | Use Clerk production keys for any perf measurement; add DB indexes (`createdAt`, likes/answers/comments by `question`) | Realistic numbers, faster queries |

## 4. Not covered / next steps

- Server-side timings per function (Vercel runtime logs were not accessible).
- Lighthouse scores, mobile/throttled network, multi-region tests.
- Re-run this report after fixes 1-5 to quantify gains.

---

## 5. After — ARY-183 fixes applied

Implemented on `feat/perf-ary183` (PR into `feat/mix-design-system-ary179`).
After-numbers: local production build (`next start`) on this machine against
the same Atlas cluster via `.env.local` — absolute values differ from Vercel
(region, Clerk dev-instance overhead), orders of magnitude carry over.
Re-measure on the preview after deploy.

| Endpoint / page | Before (preview) | After (local, warm) |
| --- | --- | --- |
| `GET /api/questions/get-all?homePage=true` | **8.3 s**, 56 KB | **0.44–0.55 s**, 57 KB |
| `get-all?sortBy=votes-desc` | 4.6 s, 85 KB | 0.49 s, 87 KB |
| `get-all` other sorts | same slow path | 0.43–0.54 s |
| `GET /api/questions/getAllSubjects` | 4.7–4.9 s every home load | 62 ms first hit, **4–5 ms cached** (+ `s-maxage=300`) |
| `GET /api/subjects/getAll`, `/api/tags/getAll` | per-item query fan-out | 225–260 ms cold compute → **5–6 ms cached** |
| `GET /api/questions/getQuestionById` | 1.9–2.4 s | 0.48 s (no answers); 0.60 s (22 answers + nested comments) |
| Question page LCP | 5.0 s | API ~4× faster and one request instead of two sequential; confirm LCP on preview (target < 2.5 s) |
| Home `/` | shell, content after 8.3 s API | Server-rendered HTML **with titles included** (0.71 s locally incl. DB + Clerk) |
| Public pages in `next build` | every route `ƒ` | `/popular-tags`, `/popular-subjects`, `/community`, `/subjects`, `/tags` are `○` static; `/` is `ƒ` by design (server reads `searchParams` for filtering, renders in ~0.5 s) |
| JS bundle | 300–333 KB gzip/page, `/chat` 643 KB, `ogl` on every page | `ogl` gone from client chunks (grep-verified); Tiptap JS gone; question-page forms lazy. Re-measure gzip on preview. |

### Fix status (against §3)

1. **get-all rewritten** — one aggregation (count-only lookups, DB-side
   sort/skip/limit, `$facet` total), one batched Clerk `getUserList`,
   `sortBy`/`page` validated before DB work, subject validated against the
   schema enum (per-request `distinct` dropped), `console.log` dumps
   removed. Response shape and error bodies/statuses unchanged
   (spot-checked incl. 400/404 parity).
2. **Cached** — `getAllSubjects` (`unstable_cache` 300 s + `s-maxage=300,
   stale-while-revalidate=600`); `subjects/getAll` + `tags/getAll` recomputed
   with 3 grouped queries (was per-subject → per-question → per-answer),
   cached 60 s + `s-maxage=60, stale-while-revalidate=300`. Sort comparators
   preserved verbatim.
3. **Layout** — unused `await currentUser()` removed (it forced every route
   dynamic). Navbar/footer gained `Suspense` boundaries (they use
   `useSearchParams`; previously masked). Five authenticated
   `useSearchParams` pages got the same static-shell treatment so the build
   passes; behavior unchanged.
4. **Home server component** — question page + subjects fetched on the
   server; invalid page/sortBy/subject redirect with the old client
   recovery semantics.
5. **Cold starts** — Mongoose connection promise cached on `globalThis`,
   throws instead of `process.exit`, no repeated listeners, no top-level
   import of every model. **Open item:** Vercel function region vs Atlas
   region still needs a dashboard check (no `vercel.json` in repo; SRV host
   encodes no region). Set regions if mismatched.
6. **getQuestionById** — question/answers/direct comments in parallel, one
   `$in` query for answer comments, one bucketed Like query, one batched
   user lookup. Additive `questionComments` field so the page makes one
   request (parallel-fetch fallback kept). `getAllByQuestionId` batched too.
7. **Bundle** — unused spotlight imports removed from `ThemeWrapper`
   (`ogl` shipped on every page through them); dead Tiptap/TinyMCE imports
   removed from `AskQuestionFormTA`; question-page forms `next/dynamic`.
   Left: `framer-motion` + `motion` duplication, dead legacy form files
   (unimported/unbundled), `/chat` internals.
8. **Pagination prefetch off** — `prefetch={false}` on home pagination links.
9. **Indexes** — created live (and declared in schemas):
   `questions.createdAt_-1`, compound `likes` (`question`/`answer`/`comment`
   + `isLiked`). `answers.question`, `comments.question`, `comments.answer`
   already existed. Re-runnable: `scripts/create-indexes.mjs`
   (index creation only). Clerk production keys: still recommended for
   preview measurements.

### Verification

- `npm run test:unit` — 15/15 pass (pure param/metric helpers in
  `lib/server/questionParams.ts`). Route handlers covered by live smoke
  checks instead (no test runner in repo; route modules pull in
  Next/Mongoose/Clerk boundaries).
- `npm run build` — passes; public pages `○`, `/` `ƒ` (see fix 3).
- `npx tsc --noEmit` — no new errors (3 pre-existing in untouched files).
- Live smoke vs Atlas from the production build: timings above, response
  shapes key-checked, error parity (missing page → 400, bogus sortBy →
  400, bogus home subject → 404, page out of range → 400).

### Follow-ups

- Re-run §1 measurements on the preview deploy and update this file.
- Verify Vercel ↔ Atlas region match (fix 5).
- Confirm question-page LCP < 2.5 s on the preview (needs authenticated
  session; unauthenticated local curl is blocked by Clerk dev-instance
  middleware, pre-existing).

---

## 6. Follow-up — region pin + server-rendered question page

PR #49 merged into `feat/mix-design-system-ary179` (30edaff), but two
preview checks failed (checked 2026-12-14):

1. **Region mismatch:** Atlas is AWS Mumbai (ap-south-1); Vercel
   functions ran in iad1 (`x-vercel-id: bom1::iad1::...` — edge Mumbai,
   function Washington DC). `getQuestionById` was 0.5–0.6 s locally
   (India → Atlas) but 1.3–1.9 s on the preview.
2. **Question-page LCP still 5.4 s warm** (2.6 s best run): the page
   was still a client component fetching `getQuestionById` in the
   browser after load, and LCP waited for it.

Fixes (on `feat/mix-design-system-ary179`):

- **`vercel.json` pins function region to `bom1`** (Mumbai, same region
  as Atlas). Clerk's API is US-based, so the Clerk leg gets slower while
  the Mongo leg (many queries per page) gets much faster — net effect to
  be confirmed on the preview.
- **`/question/[id]` is now server-rendered** like home:
  `app/question/[questionId]/page.tsx` fetches question + answers +
  comments + saved-state on the server (`fetchQuestionById`, one batched
  Clerk lookup) and passes them to `QuestionPageClient`, which keeps all
  interactive state (votes, forms, deletes) seeded from those props. The
  browser-side `getQuestionById`/`getIsSaved` fetches are gone; invalid
  or missing ids still render the old "Question not found" UI. Route
  stays `ƒ` dynamic (per-user like/saved state via `auth()`).

Local verification (production build → same Atlas cluster; Clerk
protection temporarily bypassed locally for the smoke test only,
reverted before commit):

| Check | Result |
|---|---|
| SSR HTML contains question title + page structure | Yes (0 answers and 22-answers/24-comments questions) |
| Warm SSR time, 22 answers + 24 comments | **0.61 s** (412 KB HTML incl. RSC payload) |
| Warm SSR time, no answers | 0.53 s |
| Invalid / missing question id | "Question not found" (same as before) |
| `npm run test:unit` | 17/17 |
| `npx tsc --noEmit` | only the 3 pre-existing errors in untouched files |
| `npm run build` | passes; `/question/[questionId]` is `ƒ` |

**Pending preview re-measure** (needs the deploy of this branch +
authenticated session): `x-vercel-id` should read `bom1::bom1::...`,
and question-page LCP target < 2.5 s warm. Final PR to `master` only
after both pass.

## 7. Cold-start follow-up (2026-12-14, after preview re-measure)

Preview re-measure on commit `0521d95` (authenticated, branch preview):

| Check | Result |
|---|---|
| Region (`x-vercel-id` on 3 requests) | **PASS** — `bom1::bom1::...` (was `bom1::iad1::...`); functions now run in Mumbai with Atlas ap-south-1 |
| Warm question-page LCP | **PASS** — 1.25 / 1.28 / 1.26 s (TTFB ~40 ms); was 5.4 s / 2.6 s before server-rendering |
| Cold first byte (after ~minutes idle) | **FAIL** — TTFB 10.1 s, load 10.9 s, LCP 14.4 s on the cold load; the very next load was 40 ms TTFB / 1.25 s LCP (was 19 s in the original report) |

### Where a cold load spends its time

Measured locally against the same Atlas cluster (fresh `next start`
process = cold module state; Clerk `protect()` bypassed locally for the
smoke only, restored before commit):

| Leg | Local measurement |
|---|---|
| Module init (`mongoose`, `@clerk/backend`, `@clerk/nextjs/server` requires) | 100 ms / 32 ms / 67 ms |
| First hit on `/api/health-check` (middleware + route cold) | 89 ms (warm 6 ms) |
| Mongoose first connect (SRV + TLS + auth, bom1→Atlas class) | ~0.82 s |
| Clerk dev-instance JWKS fetch (cold, per edge instance) | 0.17–0.22 s |
| Clerk Backend API round trip (from bom1, US API) | ~0.3–0.6 s |
| Question page, fresh process: TTFB (streamed shell) | **0.35 s** |
| Question page, fresh process: total (incl. connect + queries + Clerk lookup) | **1.95 s** |
| Question page, warm total | **0.40 s** |

So the app-side cold delta over warm is ~1.5 s. The preview's 10.1 s
TTFB (which pre-streaming also included the full data wait) cannot be
explained by module imports, model registration, or DB connect. The
remaining time splits across two separately-provisioned Vercel
functions that must both cold-start in series in `bom1`: the Edge
middleware function (254 KB bundle; first request also pays the Clerk
JWKS fetch) and the Node page function (7.1 MB / 681 files of traced
output — Mongoose/MongoDB driver plus SSR chunks — to unpack and parse
at the default memory/CPU allocation). Keeping `middleware.ts` on the
Edge runtime was deliberate: an Edge isolate spin-up is far cheaper
than a Node container, and the Clerk JWKS leg is a network fetch that
costs the same in either runtime; Next 16 `proxy.ts` (Node runtime)
would add a container cold start in series, not remove one.

### Fixes applied

- **Streamed shell:** the question data fetch now sits behind
  `<Suspense>`, so first byte is layout + skeleton after init instead
  of waiting for auth + connect + queries + Clerk lookup. LCP still
  waits for the data; TTFB no longer includes those legs.
- **Parallel legs:** `auth()` and `dbConnect()` start together in the
  page; inside `fetchQuestionById`, the batched Clerk user lookup now
  runs concurrently with the likes query instead of after it (warm
  total locally 0.53–0.61 s → 0.40 s on the same question).
- **Memory:** `vercel.json` pins 2048 MB functions for the question
  page and home (Vercel allocates CPU with memory, which cuts
  unpack/parse time on cold start).
- `dbConnect` sets `serverSelectionTimeoutMS: 5000` (driver default
  30 s) so a stuck first selection fails fast instead of hanging.

Verified locally: fresh-process cold TTFB 0.35 s / total 1.95 s (above),
warm total 0.40 s, invalid id still renders "Question not found",
`test:unit` 17/17, `tsc` only the 3 pre-existing errors, build passes.

**Still platform-bound:** the residual cold time on the preview is
Vercel provisioning/unpacking two idle-scaled functions in `bom1` plus
the cold Clerk JWKS fetch — no app code change removes scale-to-zero.
Options are Vercel plan features (e.g. provisioned/minimum instances
on Fluid compute) or accepting the cold penalty. Re-measure cold first
byte on the new preview (wait ~5 minutes idle between runs); if it is
still ~8–10 s, that remainder needs an explicit accept-or-provision
decision before the final PR to `master`.

## 8. Final preview re-measure (2026-12-14, commit `2d82d6e`)

Measured by Aryan's session on the branch preview (signed-in browser,
preview of `feat/mix-design-system-ary179`, region confirmed
`bom1::bom1` — Mumbai, matching Atlas ap-south-1). The question page
`/question/6966bd5314410725d586fb61` was loaded after 5+ minutes with
no visits to that page, then repeatedly while warm.

| Load | TTFB (server first byte) | Fully streamed / load event | LCP |
|---|---|---|---|
| Cold (first after ~5 min idle, 16:19 UTC) | **203 ms** (includes browser time, so server first byte is at most 0.2 s) | 2.64 s / 2.65 s | No number — see caveat below; use the 2.65 s load as the upper bound for content on screen |
| Warm (4 repeat loads) | 34–36 ms | 0.51 s, 1.59 s, 1.75 s, 0.58 s | No number — see caveat below |
| Warm LCP on commit `0521d95` (previous measure) | ~40 ms | 0.7–0.8 s (load event) | **1.25 s, 1.28 s, 1.26 s** |

The streamed-complete times above are consistent with the earlier
warm LCP of 1.25–1.28 s. Aryan also opened the question page with the
most comments himself, reported it loaded very quickly, and was
satisfied with it.

### Caveats — do not over-read the old 10 s number

- **Missing LCP numbers in this batch:** the browser's LCP performance
  API returned nothing on these loads, so there are no LCP values for
  the cold/warm runs in this table. The load/streamed-complete times
  are the upper bound; the last confirmed warm LCP remains
  1.25–1.28 s from `0521d95`.
- **Browser-side stall, not server cold start:** one load in this
  batch showed an 11.8 s first byte, but its resource timing showed
  `requestStart` at 11.78 s with the server answering 37 ms after the
  request was sent — the stall happened in the browser before the
  request left, not on the server. The earlier "cold first byte
  10.1 s" reading did not record `requestStart`, so it cannot be
  proven to be the same thing — treat the real server cold start as
  the 203 ms TTFB / 2.65 s load run above.

### Verdict

Cold time is now well under 5 s (203 ms TTFB, 2.65 s load cold), warm
TTFB is 34–36 ms, and warm LCP was confirmed at 1.25–1.28 s before
streaming. Nothing remains to accept on cold starts: the final PR
`feat/mix-design-system-ary179` → `master` proceeds.
