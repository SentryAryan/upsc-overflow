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
