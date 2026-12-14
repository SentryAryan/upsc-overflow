#!/usr/bin/env python3
"""Generate Mix-system screen previews (ARY-180, revised). Designs only.

Run: python3 design-system/screens/generate_previews.py
Writes standalone HTML pages under design-system/screens/preview/.
Revised per approval rejection (2026-12-14): ONE shared foundation everywhere
(.scope-ar reuses the Editorial neutrals/background/fonts/radii). Arena is an
accent treatment inside practice content only: electric-blue primary for
timers, scores and test actions, JetBrains Mono (.tnum) for the timer numerals,
volt lime only for streaks/achievement. Topbar/sidebar chrome tokens are
locked to Editorial values in both scopes, so Home -> Test -> Result -> Home
never recolours.
Theme via ?theme=dark or the toggle (same mechanism as preview-system-a/b).
"""
import pathlib

OUT = pathlib.Path(__file__).parent / "preview"
FUTURE_OUT = pathlib.Path(__file__).parent / "future-concepts" / "preview"

# ARY-181: merge/develop note per future concept (shown in its banner).
FUTURE_NOTES = {
 "future-home.html": "Develop later: editorial masthead + streak/popular rails on Home, above the current QuestionCard feed (app/page.tsx).",
 "future-questions.html": "Merge later: subject chips, sort tabs (incl. Unanswered), tag filter rail and answer-writing club on /questions (app/questions/page.tsx).",
 "future-question-detail.html": "Develop later: accepted-answer highlighting on /question/[questionId] (current code has votes/comments, no accepted state).",
 "future-ask-question.html": "Merge later: guidelines rail + similar-questions rail beside AskQuestionFormTA on /ask-question.",
 "future-community-circles.html": "New functionality: study circles on /community. Today /community is a UserCard list (app/community/page.tsx) linking to profiles.",
 "future-conversations-inbox.html": "New functionality: thread inbox. Today /conversation is a UserCard list; clicking a user opens a 1-to-1 DM.",
 "future-group-conversation.html": "Merge later: group threads inside components/conversations/Chat.tsx (today 1-to-1 only).",
 "future-chat-assistant.html": "ARY-180 framing of /chat without chat tabs; current /chat adds the persisted chat-tab sidebar. Merge later if tabs are redesigned.",
 "future-chatbot-panel.html": "New functionality: docked assistant panel beside question pages. Today /chatbot is a standalone demo route (app/chatbot/page.tsx).",
 "future-subjects-shelves.html": "New landing: subject shelves at /subjects. Today /subjects shows questions for ?subject= only.",
 "future-tags-cards.html": "New landing: tag cards at /tags. Today /tags shows questions for ?tag= only.",
 "future-popular-subjects-ranked.html": "Merge later: ranked presentation + Follow on /popular-subjects PopularCards.",
 "future-popular-tags-ranked.html": "Merge later: ranked presentation + Follow on /popular-tags PopularCards.",
 "future-saved-tabs.html": "Merge later: per-subject counts on the SubjectFilter of /saved (filter itself already exists).",
 "future-profile-social.html": "Merge later: Follow/Message/reputation on Profile (components/Profile/Profile.tsx currently shows activity metrics only).",
 "future-settings.html": "New functionality: full Settings page. Today /settings is a stub (<div>page</div>).",
 "future-dashboard-stats.html": "Merge later: days-to-prelims / streak / weekly-plan stats. Today /dashboard renders Profile (app/dashboard/page.tsx).",
 "future-practice-hub.html": "New functionality: practice hub with streak/accuracy/rank. Today /practice is a dev demo (TestComponent props/button) — replace or supersede that route.",
 "future-test-runner.html": "Merge later: timed MCQ runner with question palette between generation and submit in the /test + /aiTest generator flow (today: 5 streamed questions + 5 text answers).",
 "future-test-result-scoreboard.html": "Merge later: computed score/rank scoreboard in the AI Test Viewer (/test/view) — viewer today shows questions, answers, AI review only.",
 "future-ai-test-generator-enhanced.html": "Merge later: question count, difficulty and error-log focus fields in the /test + /aiTest generator (today: subject + model only).",
 "future-ai-test-view-scoreboard.html": "Merge later: score/time/rank header in the AI Test Viewer (/aiTest/view). Develop one scoreboard with future-test-result-scoreboard.",
 "future-all-tests-enhanced.html": "New functionality: mocks, registration, retake/start from /allTests. Today /allTests lists the user's TestCards with SearchBar only.",
}

CSS = r"""
*{box-sizing:border-box}
.scope-ed{--background:#FAF6EE;--foreground:#1C2420;--card:#FFFDF7;--primary:#1E5B3F;--primary-foreground:#FAF6EE;
 --muted:#EFE8D6;--muted-foreground:#5C665E;--accent:#F3E7CF;--accent-foreground:#7C4A03;--border:#D8CFB8;
 --ring:#1E5B3F;--volt:#B45309;--volt-ink:#FFFDF7;--flag:#B45309;--bar-bg:#FAF6EEF2;--mark-bg:#1E5B3F;--mark-fg:#FAF6EE;
 --alt-av:#ECE3CB;--alt-av-fg:#1E5B3F;--ok-bg:#EAF3EC;--ok-fg:#175C37;--ok-bd:#B9D8C3;--warn-bg:#FBF0DC;--err-bg:#FDECEA;--err-fg:#9E2019;--err-bd:#F3C3BE;
 --font-display:"Fraunces",Georgia,serif;--font-sans:"Instrument Sans",system-ui,sans-serif;--font-mono:"IBM Plex Mono",monospace;
 --r-sm:6px;--r-md:10px;--r-lg:14px;--r-btn:10px;--glow:0 1px 2px rgba(28,36,32,.05)}
.dark .scope-ed{--background:#0F1713;--foreground:#EDE8DA;--card:#17211B;--primary:#8FD0A6;--primary-foreground:#0F1713;
 --muted:#1E2A23;--muted-foreground:#9DB3A4;--accent:#2A2013;--accent-foreground:#E8A33D;--border:#2A3A30;
 --ring:#8FD0A6;--volt:#E8A33D;--volt-ink:#141310;--flag:#E8A33D;--bar-bg:#0F1713F2;--mark-bg:#8FD0A6;--mark-fg:#0F1713;
 --alt-av:#22352A;--alt-av-fg:#EDE8DA;--ok-bg:#17301F;--ok-fg:#9BD8AF;--ok-bd:#2A4A34;--warn-bg:#2E2410;--err-bg:#331614;--err-fg:#FFA69E;--err-bd:#5C2A26;--glow:none}
/* Arena scope = SAME Editorial foundation (neutrals, fonts, radii) + blue practice accent only */
.scope-ar{--background:#FAF6EE;--foreground:#1C2420;--card:#FFFDF7;--primary:#2743D6;--primary-foreground:#FFFFFF;
 --muted:#EFE8D6;--muted-foreground:#5C665E;--accent:#E3E9FF;--accent-foreground:#2743D6;--border:#D8CFB8;
 --ring:#2743D6;--volt:#AACC00;--volt-ink:#334D00;--flag:#4D7C0F;--bar-bg:#FAF6EEF2;--mark-bg:#1E5B3F;--mark-fg:#FAF6EE;
 --alt-av:#ECE3CB;--alt-av-fg:#1E5B3F;--ok-bg:#EAF3EC;--ok-fg:#175C37;--ok-bd:#B9D8C3;--warn-bg:#FBF0DC;--err-bg:#FDECEA;--err-fg:#9E2019;--err-bd:#F3C3BE;
 --font-display:"Fraunces",Georgia,serif;--font-sans:"Instrument Sans",system-ui,sans-serif;--font-mono:"IBM Plex Mono",monospace;
 --r-sm:6px;--r-md:10px;--r-lg:14px;--r-btn:10px;--glow:0 1px 2px rgba(28,36,32,.05)}
.dark .scope-ar{--background:#0F1713;--foreground:#EDE8DA;--card:#17211B;--primary:#7D9BFF;--primary-foreground:#0F1713;
 --muted:#1E2A23;--muted-foreground:#9DB3A4;--accent:#1B2B52;--accent-foreground:#AEBFFF;--border:#2A3A30;
 --ring:#7D9BFF;--volt:#C6F135;--volt-ink:#0B1220;--flag:#C6F135;--bar-bg:#0F1713F2;--mark-bg:#8FD0A6;--mark-fg:#0F1713;
 --alt-av:#22352A;--alt-av-fg:#EDE8DA;--ok-bg:#17301F;--ok-fg:#9BD8AF;--ok-bd:#2A4A34;--warn-bg:#2E2410;--err-bg:#331614;--err-fg:#FFA69E;--err-bd:#5C2A26;--glow:none}
/* chrome lock: topbar/sidebar always carry Editorial tokens, never the Arena accent */
.scope-ar .topbar,.scope-ar .sidebar{--primary:#1E5B3F;--primary-foreground:#FAF6EE;--accent:#F3E7CF;--accent-foreground:#7C4A03;--ring:#1E5B3F;--mark-bg:#1E5B3F;--mark-fg:#FAF6EE;--alt-av:#ECE3CB;--alt-av-fg:#1E5B3F}
.dark .scope-ar .topbar,.dark .scope-ar .sidebar{--primary:#8FD0A6;--primary-foreground:#0F1713;--accent:#2A2013;--accent-foreground:#E8A33D;--ring:#8FD0A6;--mark-bg:#8FD0A6;--mark-fg:#0F1713;--alt-av:#22352A;--alt-av-fg:#EDE8DA}
.scope-ar .tnum{font-family:"JetBrains Mono",monospace}
body{margin:0;font-family:var(--font-sans);-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
.scope-ed,.scope-ar{background:var(--background);color:var(--foreground);font-family:var(--font-sans);min-height:100vh}
.scopewrap{min-height:0;background:transparent}
.frames>div{min-width:0}
/* shared chrome: identical foundation + geometry in both scopes (revised Mix) */
.topbar{position:sticky;top:0;z-index:10;display:flex;align-items:center;gap:24px;padding:12px 24px;background:var(--bar-bg);border-bottom:1px solid var(--border);backdrop-filter:blur(8px)}
.brand{display:flex;align-items:center;gap:10px;font-family:var(--font-display);font-weight:700;font-size:19px}
.mark{width:32px;height:32px;border-radius:9px;display:grid;place-items:center;background:var(--mark-bg);color:var(--mark-fg);font-family:var(--font-display);font-weight:700;font-size:18px;flex:none}
.nav{display:flex;gap:4px;margin-right:auto;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
.nav::-webkit-scrollbar{display:none}
.nav a{white-space:nowrap}
.nav a{white-space:nowrap;padding:8px 12px;font-size:14px;font-weight:500;color:var(--muted-foreground);border-radius:var(--r-sm)}
.nav a:hover{color:var(--foreground);background:var(--muted)}
.nav a.on{color:var(--accent-foreground);background:var(--accent);font-weight:650}
.topactions{display:flex;align-items:center;gap:10px}
.avatar{width:34px;height:34px;border-radius:999px;display:grid;place-items:center;background:var(--primary);color:var(--primary-foreground);font-size:12px;font-weight:700;flex:none}
.avatar.sm{width:28px;height:28px;font-size:10.5px}
.avatar.alt{background:var(--alt-av);color:var(--alt-av-fg)}
.avatar.alt2{background:var(--accent);color:var(--accent-foreground);border:1px solid var(--border)}
.btn{font-family:var(--font-sans);font-size:14px;font-weight:600;padding:9px 16px;border-radius:var(--r-btn);border:1px solid transparent;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.btn.primary{background:var(--primary);color:var(--primary-foreground)}
.btn.outline{background:transparent;color:var(--foreground);border-color:var(--border)}
.btn.ghost{background:transparent;color:var(--muted-foreground)}
.btn.volt{background:var(--volt);color:var(--volt-ink);font-family:var(--font-mono);font-size:12.5px}
.btn.danger{background:var(--err-bg);color:var(--err-fg);border-color:var(--err-bd)}
.shell{max-width:1180px;margin:0 auto;padding:8px 24px 56px}
.withside{display:grid;grid-template-columns:220px minmax(0,1fr);gap:24px;max-width:1180px;margin:0 auto;padding:20px 24px 56px;align-items:start}
.sidebar{background:var(--card);border:1px solid var(--border);border-radius:var(--r-lg);padding:14px;position:sticky;top:76px}
.sidebar a{display:flex;align-items:center;gap:9px;padding:9px 11px;border-radius:var(--r-sm);font-size:14px;font-weight:550;color:var(--muted-foreground)}
.sidebar a:hover{background:var(--muted);color:var(--foreground)}
.sidebar a.on{background:var(--accent);color:var(--accent-foreground);font-weight:650}
.sidebar .sfoot{border-top:1px solid var(--border);margin-top:10px;padding-top:10px}
.kicker{font-family:var(--font-mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--primary);font-weight:700;margin:0 0 10px}
.masthead{padding:30px 0 22px;border-bottom:1px solid var(--border)}
.masthead h1,.pagehead h1{font-family:var(--font-display);font-size:clamp(30px,4vw,46px);line-height:1.08;letter-spacing:-.02em;margin:0 0 10px;font-weight:650}
.pagehead{padding:26px 0 18px;border-bottom:1px solid var(--border);margin-bottom:20px}
.lede{font-size:17px;line-height:1.55;color:var(--muted-foreground);max-width:66ch;margin:0 0 18px}
.searchrow{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.searchbox{display:flex;align-items:center;gap:10px;flex:1 1 360px;max-width:540px;background:var(--card);border:1px solid var(--border);border-radius:var(--r-btn);padding:0 14px;height:44px}
.searchbox input{flex:1;border:0;outline:0;background:transparent;color:var(--foreground);font:inherit;font-size:14.5px}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.chip{font:inherit;font-size:13px;font-weight:550;padding:7px 13px;border-radius:999px;border:1px solid var(--border);background:var(--card);color:var(--muted-foreground);cursor:pointer}
.chip.on{background:var(--primary);color:var(--primary-foreground);border-color:var(--primary)}
.layout{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:26px;padding-top:24px;align-items:start}
.feedhead{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:12px}
.feedhead h2{font-family:var(--font-display);font-size:22px;margin:0}
.sort{font-size:13px;color:var(--muted-foreground)}
.qcard{background:var(--card);border:1px solid var(--border);border-radius:var(--r-lg);padding:18px 20px;margin-bottom:14px;box-shadow:var(--glow)}
.qcard:hover{border-color:var(--primary)}
.qcard.hot{border-left:3px solid var(--primary)}
.qmeta{display:flex;align-items:center;gap:10px;margin-bottom:7px;flex-wrap:wrap}
.subj{font-family:var(--font-mono);font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;font-weight:700;color:var(--accent-foreground);background:var(--accent);padding:4px 9px;border-radius:var(--r-sm)}
.flag{font-family:var(--font-mono);font-size:11px;color:var(--flag);font-weight:700}
.flag2{font-family:var(--font-mono);font-size:11px;color:var(--volt-ink);background:var(--volt);padding:3px 8px;border-radius:var(--r-sm);font-weight:700}
.time{margin-left:auto;font-family:var(--font-mono);font-size:11.5px;color:var(--muted-foreground)}
.qcard h3{font-family:var(--font-display);font-size:20px;line-height:1.3;margin:0 0 7px}
.qcard:hover h3{color:var(--primary)}
.excerpt{color:var(--muted-foreground);font-size:14.5px;line-height:1.58;margin:0 0 11px}
.tags{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px}
.tags span,.tagchip{font-family:var(--font-mono);font-size:11.5px;padding:5px 10px;border-radius:var(--r-sm);background:var(--muted);color:var(--muted-foreground);border:1px solid var(--border)}
.qfoot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--border)}
.byline{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted-foreground)}
.byline b{color:var(--foreground);font-weight:650}
.metrics{display:flex;gap:8px}
.metrics span{font-family:var(--font-mono);font-size:12px;font-weight:600;padding:6px 10px;border-radius:999px;background:var(--muted);border:1px solid var(--border);color:var(--foreground)}
.rail{display:flex;flex-direction:column;gap:14px}
.panel{background:var(--card);border:1px solid var(--border);border-radius:var(--r-lg);padding:18px}
.panel h4{font-family:var(--font-display);font-size:16px;margin:0 0 10px}
.panelnote{color:var(--muted-foreground);font-size:13.5px;line-height:1.55;margin:6px 0 10px}
.panelsub{font-family:var(--font-mono);font-size:11px;color:var(--muted-foreground);margin:8px 0 0}
.bar{height:8px;border-radius:999px;background:var(--muted);overflow:hidden}
.bar i{display:block;height:100%;background:var(--volt);border-radius:999px}
.bar.blue i{background:var(--primary)}
.list{list-style:none;margin:0;padding:0}
.list li{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border);font-size:14px}
.list li:last-child{border-bottom:0}
.list b,.list .score{margin-left:auto;font-family:var(--font-mono);font-size:12.5px}
.bignum{font-family:var(--font-display);font-size:50px;font-weight:700;letter-spacing:-.03em;line-height:1}
.statgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:16px}
.stat{background:var(--card);border:1px solid var(--border);border-radius:var(--r-lg);padding:16px 18px}
.stat .n{font-family:var(--font-display);font-size:32px;font-weight:700;line-height:1}
.stat .l{font-family:var(--font-mono);font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted-foreground);margin-top:6px}
.stat .d{font-size:12.5px;color:var(--muted-foreground);margin-top:4px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.card{background:var(--card);border:1px solid var(--border);border-radius:var(--r-lg);padding:18px;box-shadow:var(--glow)}
.card h3{font-family:var(--font-display);font-size:19px;margin:0 0 6px}
.detail{background:var(--card);border:1px solid var(--border);border-radius:var(--r-lg);padding:24px 26px;box-shadow:var(--glow)}
.detail h2{font-family:var(--font-display);font-size:clamp(21px,3vw,29px);line-height:1.25;margin:0 0 14px;max-width:38ch}
.answer{border:1px solid var(--border);border-radius:var(--r-md);padding:14px 16px;margin-bottom:12px;background:var(--card)}
.answer.accepted{border-left:3px solid var(--volt);background:var(--accent)}
.anshead{display:flex;align-items:center;gap:9px;margin-bottom:8px;font-size:13.5px;flex-wrap:wrap}
.anshead .mono{font-family:var(--font-mono);font-size:12px;color:var(--muted-foreground)}
.acceptedlabel{margin-left:auto;font-family:var(--font-mono);font-size:11px;font-weight:700;color:var(--flag);border:1px solid var(--flag);padding:4px 10px;border-radius:999px}
.answer p{font-size:15px;line-height:1.68;margin:0 0 8px;max-width:74ch}
.field{display:block;margin-bottom:13px;font-size:13.5px;font-weight:600}
.field small{color:var(--muted-foreground);font-weight:400}
.field input,.field select,.field textarea{width:100%;margin-top:6px;min-height:42px;padding:10px 12px;border-radius:var(--r-md);border:1px solid var(--border);background:var(--background);color:var(--foreground);font:inherit;font-size:14.5px}
.field textarea{resize:vertical}
.field input:focus,.field select:focus,.searchbox:focus-within,.field textarea:focus{outline:2px solid var(--ring);outline-offset:1px}
.btnrow{display:flex;gap:9px;flex-wrap:wrap;margin:14px 0}
.alerts p{font-size:13px;font-weight:600;padding:10px 13px;border-radius:var(--r-md);margin:0 0 8px;border:1px solid}
.alert.ok{color:var(--ok-fg);background:var(--ok-bg);border-color:var(--ok-bd)}
.alert.warn{background:var(--warn-bg);border-color:var(--border)}
.alert.err{color:var(--err-fg);background:var(--err-bg);border-color:var(--err-bd)}
.rowline{display:flex;align-items:center;gap:12px;padding:13px 16px;background:var(--card);border:1px solid var(--border);border-radius:var(--r-md);margin-bottom:10px}
.rowline .t{font-weight:650;font-size:15px}
.rowline .s{font-size:13px;color:var(--muted-foreground)}
.rowline .end{margin-left:auto;display:flex;align-items:center;gap:10px}
.mono{font-family:var(--font-mono)}
.pager{display:flex;gap:6px;justify-content:center;margin-top:18px}
.pager button{font:inherit;font-family:var(--font-mono);font-size:12.5px;min-width:36px;height:36px;border-radius:var(--r-sm);border:1px solid var(--border);background:var(--card);color:var(--muted-foreground)}
.pager button.on{background:var(--primary);color:var(--primary-foreground);border-color:var(--primary)}
.thread{display:flex;flex-direction:column;gap:10px;max-width:760px}
.bubble{max-width:78%;padding:11px 15px;border-radius:var(--r-lg);font-size:14.5px;line-height:1.6;border:1px solid var(--border);background:var(--card)}
.bubble.me{align-self:flex-end;background:var(--primary);color:var(--primary-foreground);border-color:var(--primary)}
.bubble .who{font-family:var(--font-mono);font-size:10.5px;opacity:.75;display:block;margin-bottom:3px}
.composer{display:flex;gap:10px;margin-top:14px;max-width:760px}
.composer input{flex:1;height:44px;border-radius:var(--r-btn);border:1px solid var(--border);background:var(--card);color:var(--foreground);padding:0 14px;font:inherit}
.opt{display:flex;gap:12px;align-items:flex-start;width:100%;text-align:left;background:var(--card);border:1px solid var(--border);border-radius:var(--r-md);padding:14px 16px;margin-bottom:10px;font:inherit;color:var(--foreground);cursor:pointer}
.opt .k{font-family:var(--font-mono);font-weight:700;width:28px;height:28px;flex:none;display:grid;place-items:center;border-radius:8px;background:var(--muted);border:1px solid var(--border);font-size:13px}
.opt.picked{border-color:var(--primary)}
.opt.picked .k{background:var(--primary);color:var(--primary-foreground)}
.opt.right{border-color:var(--ok-bd);background:var(--ok-bg)}
.opt.wrong{border-color:var(--err-bd);background:var(--err-bg)}
.palette{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.palette button{aspect-ratio:1;border-radius:var(--r-sm);border:1px solid var(--border);background:var(--card);color:var(--foreground);font-family:var(--font-mono);font-weight:700;font-size:13px}
.palette button.done{background:var(--primary);color:var(--primary-foreground);border-color:var(--primary)}
.palette button.now{outline:2px solid var(--ring);outline-offset:1px}
.palette button.right{background:var(--volt);color:var(--volt-ink);border-color:var(--volt)}
table.score{width:100%;border-collapse:collapse;font-size:14px}
table.score th{font-family:var(--font-mono);font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted-foreground);text-align:left;padding:10px 12px;border-bottom:1px solid var(--border)}
table.score td{padding:11px 12px;border-bottom:1px solid var(--border);font-variant-numeric:tabular-nums}
table.score td.m{font-family:var(--font-mono);font-weight:700}
.chk{color:var(--ok-fg);font-weight:700}.x{color:var(--err-fg);font-weight:700}
.switch{display:inline-flex;width:44px;height:24px;border-radius:999px;background:var(--primary);position:relative;flex:none}
.switch::after{content:"";position:absolute;top:3px;right:3px;width:18px;height:18px;border-radius:50%;background:var(--primary-foreground)}
.switch.off{background:var(--muted);border:1px solid var(--border)}
.switch.off::after{right:auto;left:3px;background:var(--muted-foreground)}
.tabs{display:flex;gap:4px;border-bottom:1px solid var(--border);margin-bottom:16px;flex-wrap:wrap}
.tabs a{padding:10px 14px;font-size:14px;font-weight:550;color:var(--muted-foreground)}
.tabs a.on{color:var(--primary);border-bottom:2px solid var(--primary);font-weight:700}
.scopefoot{max-width:1180px;margin:0 auto;padding:0 24px 26px;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;font-family:var(--font-mono);font-size:11px;color:var(--muted-foreground)}
.frames{display:grid;grid-template-columns:1fr 44px 1fr 44px 1fr 44px 1fr;gap:0;align-items:stretch;margin-top:8px}
.frame{border:1px solid var(--border);border-radius:var(--r-lg);overflow:hidden;background:var(--background)}
.frame .fh{padding:10px 14px;border-bottom:1px solid var(--border);font-family:var(--font-mono);font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted-foreground)}
.frame .fb{padding:16px}
.arrow{display:grid;place-items:center;font-size:22px;color:var(--muted-foreground)}
.mini-k{font-family:var(--font-mono);font-size:9.5px;letter-spacing:.12em;text-transform:uppercase;margin:0 0 6px}
.mini-t{font-size:16px;line-height:1.3;margin:0 0 8px}
.mini-p{font-size:12.5px;color:var(--muted-foreground);line-height:1.55;margin:0 0 10px}
@media (max-width:900px){.layout,.grid2,.grid3,.statgrid{grid-template-columns:1fr}.withside{grid-template-columns:1fr}.nav{display:none}.frames{grid-template-columns:1fr}.arrow{padding:6px}}
/* ARY-181: current-implementation notes, future-concept banner, honest stubs, counters */
.cnote{font-size:13px;line-height:1.6;color:var(--muted-foreground);border:1px dashed var(--border);border-radius:var(--r-md);padding:10px 14px;margin:14px 0;background:var(--card)}
.cnote b{color:var(--foreground)}
.futurebanner{background:var(--warn-bg);border-bottom:1px solid var(--border);color:var(--foreground);padding:14px 24px;font-size:14px;line-height:1.6}
.futurebanner b{font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--err-fg)}
.futurebanner .fgrid{max-width:1180px;margin:0 auto}
.stubbox{display:grid;place-items:center;border:1px dashed var(--border);border-radius:var(--r-lg);background:var(--card);padding:22px;color:var(--muted-foreground)}
.listhead{display:flex;align-items:center;justify-content:center;gap:14px;margin-bottom:22px;flex-wrap:wrap;text-align:center}
.pageicon{width:40px;height:40px;border-radius:999px;display:inline-grid;place-items:center;background:var(--accent);color:var(--primary);border:1px solid var(--border);font-size:17px;flex:none}
.sortrow{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted-foreground)}
.sortrow select{font:inherit;font-size:13px;padding:7px 10px;border-radius:var(--r-md);border:1px solid var(--border);background:var(--card);color:var(--foreground)}

"""

FONTS = ('<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,650;9..144,700'
 '&family=IBM+Plex+Mono:wght@500;600;700&family=Instrument+Sans:wght@400;500;600;700'
 '&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">')

THEME_JS = """
<script>
const root=document.documentElement,p=new URLSearchParams(location.search);
function setTheme(t){if(t==='dark')root.classList.add('dark');else root.classList.remove('dark');
 const l=document.getElementById('themeLabel');if(l)l.textContent=t==='dark'?'Light':'Dark';}
let s=p.get('theme');if(!s){try{s=localStorage.getItem('uo-theme')}catch(e){}}
if(!s)s=(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';setTheme(s);
const b=document.getElementById('themeBtn');if(b)b.addEventListener('click',()=>setTheme(root.classList.contains('dark')?'light':'dark'));
</script>"""

NAV = [("Questions", "questions"), ("Practice", "practice"), ("Subjects", "subjects"), ("Community", "community"), ("Chat", "chat")]

def topbar(active=""):
    links = "".join(f'<a href="#" class="{"on" if k==active else ""}">{label}</a>' for label, k in NAV)
    return (f'<header class="topbar"><div class="brand"><span class="mark">U</span><span>UPSC Overflow</span></div>'
            f'<nav class="nav">{links}</nav><div class="topactions">'
            f'<button class="btn ghost" id="themeBtn" type="button">◐ <span id="themeLabel">Dark</span></button>'
            f'<button class="btn primary">Ask a question</button><span class="avatar">AS</span></div></header>')

def sidebar(active=""):
    items = [("Home", "home", "⌂"), ("Questions", "questions", "≡"), ("Saved", "saved", "⬔"),
             ("Dashboard", "dashboard", "▦"), ("Profile", "profile", "○"), ("Settings", "settings", "⚙")]
    links = "".join(f'<a href="#" class="{"on" if k==active else ""}">{ic} {label}</a>' for label, k, ic in items)
    return (f'<aside class="sidebar">{links}<div class="sfoot"><a href="#">◎ Help &amp; shortcuts</a>'
            f'<a href="#">Sign out</a></div></aside>')

def qcard(subj, title, excerpt, tags, name, ini, date, votes, answers, comments, flag="", hot=False, alt=""):
    taghtml = "".join(f"<span>#{t}</span>" for t in tags)
    fl = f'<span class="flag">{flag}</span>' if flag and not flag.startswith("Trending") else (f'<span class="flag2">{flag}</span>' if flag else "")
    return (f'<article class="qcard{" hot" if hot else ""}"><div class="qmeta"><span class="subj">{subj}</span>{fl}'
            f'<span class="time">{date}</span></div><h3>{title}</h3><p class="excerpt">{excerpt}</p>'
            f'<div class="tags">{taghtml}</div><div class="qfoot"><span class="byline"><span class="avatar sm {alt}">{ini}</span>'
            f'<b>{name}</b></span><span class="metrics"><span>▲ {votes}</span><span>▣ {answers} answers</span><span>◔ {comments}</span></span></div></article>')

def foot(route, scope_label):
    return f'<div class="scopefoot"><span>{route}</span><span>{scope_label} · design preview · no app code changed</span></div>'

def page(filename, title, scope_class, body, note):
    dest = FUTURE_OUT if filename.startswith("future-") else OUT
    if filename.startswith("future-"):
        merge = FUTURE_NOTES.get(filename, "Proposed functionality — develop or merge into a current screen later.")
        body = (f'<div class="futurebanner"><div class="fgrid"><b>Future concept — not a current screen</b><br>'
                f'{merge} Kept from ARY-180; current screen for this route is in ../preview/.</div></div>') + body
    html = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title><link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>{FONTS}<style>{CSS}</style></head>
<body><div class="{scope_class}">{body}{foot(note[0], note[1])}</div>{THEME_JS}</body></html>"""
    dest.mkdir(parents=True, exist_ok=True)
    (dest / filename).write_text(html, encoding="utf-8")
    print("wrote", filename)

QC1 = qcard("Polity", "How should I structure a mains answer on cooperative federalism with current examples?",
            "I keep writing generic GS-II points and scoring 6-7. Looking for a framework - introduction hook, body with constitutional provisions, and a conclusion tied to a recent event like GST Council disputes...",
            ["gs2", "federalism", "answer-writing"], "Priya Mehta", "PM", "2h ago", 48, 12, 31, "● Accepted answer", hot=True)
QC2 = qcard("Geography", "Western disturbances vs tropical cyclones - one diagram that finally makes both click?",
            "For the June attempt: formation, season, and rainfall pattern side by side. Particularly confused about the role of the subtropical jet in winter precipitation over north-west India...",
            ["physical-geography", "prelims", "diagrams"], "Rohan Khanna", "RK", "5h ago", 23, 4, 9, alt="alt")
QC3 = qcard("Economy", "Inflation targeting: is 4% still the right mandate when food inflation keeps breaching the band?",
            "RBI MPC kept rates unchanged citing food-led volatility. What do toppers argue in GS-III - framework credibility vs growth trade-off? Need data points, not opinions...",
            ["gs3", "rbi", "monetary-policy"], "Sana Naqvi", "SN", "8h ago", 61, 18, 44, "Trending", alt="alt2")

RAIL = """<aside class="rail">
<section class="panel"><p class="kicker">Revision streak</p><div class="bignum">12 <span style="font-size:17px;color:var(--muted-foreground)">days</span></div>
<p class="panelnote">Polity + Economy revision, 22 questions answered this week.</p><div class="bar"><i style="width:68%"></i></div>
<p class="panelsub">NEXT: GS-II MOCK · SAT 10:00 AM</p></section>
<section class="panel"><h4>Popular subjects</h4><ul class="list">
<li><span>Indian Polity</span><b>1,204</b></li><li><span>Modern History</span><b>986</b></li><li><span>Geography</span><b>873</b></li>
<li><span>Economy</span><b>761</b></li><li><span>Environment</span><b>642</b></li></ul></section>
<section class="panel"><h4>Top contributors this week</h4><ul class="list">
<li><span class="avatar sm">PM</span><span>Priya Mehta</span><b>2,418</b></li>
<li><span class="avatar sm alt">RK</span><span>Rohan Khanna</span><b>1,930</b></li>
<li><span class="avatar sm alt2">SN</span><span>Sana Naqvi</span><b>1,764</b></li></ul></section></aside>"""

def chips(items, on=0):
    return '<div class="chips">' + "".join(
        f'<button class="chip{" on" if i==on else ""}">{t}</button>' for i, t in enumerate(items)) + "</div>"

def head(kicker, h1, lede):
    return (f'<section class="masthead"><p class="kicker">{kicker}</p><h1>{h1}</h1>'
            f'<p class="lede">{lede}</p></section>')

# ---------- Editorial (A) screens ----------
def fut_ed_home():
    b = topbar("questions") + f"""<main class="shell">{head(
        "Tuesday · Prelims in 112 days · 4,218 questions asked", "The morning paper for your Prelims.",
        "Ask sharp questions, read topper-grade answers, and revise in a space that feels like a good newspaper - calm, credible, and built for long reading.")}
<div class="searchrow"><label class="searchbox"><span>⌕</span><input value="Article 370 vs 35A - what actually changed after 2019?" aria-label="Search"></label>
<button class="btn primary">Search</button><button class="btn outline">Advanced filters</button></div>
{chips(["All subjects","Polity","History","Geography","Economy","Environment","IR &amp; Defence"])}
<div class="layout"><section><div class="feedhead"><h2>Latest questions</h2><span class="sort">Sorted by <b>newest</b> ▾</span></div>{QC1}{QC2}{QC3}</section>{RAIL}</div></main>"""
    page("future-home.html", "Home (/) - Editorial - UPSC Overflow", "scope-ed", b, ("/", "A Editorial"))

def fut_ed_questions():
    b = topbar("questions") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Question bank</p><h1>Every question, newest first.</h1>
<p class="lede">Filter by subject or tag, sort by votes or unanswered, and pick up exactly where the community left off.</p>
<div class="searchrow"><label class="searchbox"><span>⌕</span><input value="federalism" aria-label="Search questions"></label>
<button class="btn outline">Filters ▾</button></div>{chips(["All","Polity","History","Geography","Economy","Environment","Science &amp; Tech"], 1)}</div>
<div class="layout"><section><div class="tabs"><a href="#" class="on">Newest</a><a href="#">Most voted</a><a href="#">Unanswered</a><a href="#">Most discussed</a></div>{QC1}{QC2}
<div class="pager"><button>←</button><button class="on">1</button><button>2</button><button>3</button><button>4</button><button>→</button></div></section>
<aside class="rail"><section class="panel"><h4>Filter by tag</h4><div class="tags"><span>#gs2</span><span>#prelims</span><span>#diagrams</span><span>#rbi</span><span>#mains-2026</span></div>
<p class="panelsub">1,204 QUESTIONS IN POLITY</p></section>
<section class="panel"><h4>Answer-writing club</h4><p class="panelnote">Daily 7:00 AM prompt. Today's: cooperative federalism, 150 words, 7 minutes.</p><button class="btn primary" style="width:100%;justify-content:center">Join today's prompt</button></section></aside></div></main>"""
    page("future-questions.html", "Questions (/questions) - Editorial", "scope-ed", b, ("/questions", "A Editorial"))

def fut_ed_question_detail():
    b = topbar("questions") + f"""<main class="shell"><section class="detail"><p class="kicker">Question thread · Polity</p>
<h2>Distinguish between a constitutional amendment under Article 368 and an ordinary law - with exceptions.</h2>
<div class="qfoot" style="border-top:0;padding-top:0;margin-bottom:14px"><span class="byline"><span class="avatar sm">PM</span><b>Priya Mehta</b><span>· Jan 14, 2026</span></span>
<span class="metrics"><span>▲ 212</span><span>▣ 9 answers</span><span>◔ 64</span></span></div>
<p class="excerpt" style="font-size:15.5px">Syllabus: GS-II, Indian Constitution. What exactly changes in procedure - and which ordinary laws look like amendments but are not, under Articles 2-4, 169 and 239A?</p>
<div class="tags"><span>#gs2</span><span>#constitution</span><span>#article-368</span></div></section>
<div style="height:16px"></div>
<section class="detail"><div class="answer accepted"><div class="anshead"><span class="avatar sm">PM</span><b>Priya Mehta</b><span class="mono">· 212 votes</span><span class="acceptedlabel">✓ Accepted</span></div>
<p><b>Ordinary law</b> is made under the relevant legislative entry (Article 246 with the Seventh Schedule) and needs a simple majority. <b>Article 368</b> amendments change the Constitution itself, need the special majority in each House, and mostly escape Article 13 review (<i>Kesavananda Bharati</i>).</p>
<p>Three exceptions rank high in mains: <b>(1)</b> laws under Articles 2-4, 169, 239A are <i>not</i> deemed amendments under 368; <b>(2)</b> state ratification is needed for the federal provisions in the proviso; <b>(3)</b> the basic-structure limit applies only to 368 amendments.</p>
<p style="color:var(--muted-foreground);font-style:italic">Topper tip: close with Minerva Mills / I.R. Coelho as the "so what" - examiners reward the limit, not just the procedure.</p></div>
<div class="answer"><div class="anshead"><span class="avatar sm alt">RK</span><b>Rohan Khanna</b><span class="mono">· 96 votes</span></div>
<p>Short version for prelims: 368 = special majority + President's assent + basic-structure review. Ordinary law = entry + simple majority + Part III review. The 24th Amendment (1971) is the pivot - it expressly empowered Parliament to amend, overriding <i>Golaknath</i>.</p></div>
<div class="field"><span>Your answer <small>(cite a provision or a case - copy-paste opinions get downvoted)</small></span><textarea rows="3">Add the amendment date + the case...</textarea></div>
<div class="btnrow"><button class="btn primary">Post answer</button><button class="btn outline">Save draft</button></div></section></main>"""
    page("future-question-detail.html", "Question detail (/question/[questionId]) - Editorial", "scope-ed", b, ("/question/[questionId]", "A Editorial"))

def fut_ed_ask():
    b = topbar("questions") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Ask the community</p><h1>Ask a question worth answering.</h1>
<p class="lede">Specific titles get replies in hours. "Polity doubt" gets silence. Show your attempt, name the syllabus area, and pick tags toppers use.</p></div>
<div class="layout"><section class="card">
<label class="field"><span>Title <small>(be specific - "How do I..." beats "Polity doubt")</small></span><input value="Difference between Article 368 and ordinary law?"></label>
<label class="field"><span>Subject</span><select><option>Indian Polity</option><option>Modern History</option><option>Geography</option><option>Economy</option></select></label>
<label class="field"><span>Details <small>(what you tried, where you got stuck)</small></span><textarea rows="5">I have read the basic-structure chapter twice but...&#10;&#10;My attempt: an amendment changes the Constitution; an ordinary law does not. Where does the 42nd Amendment fit?</textarea></label>
<label class="field"><span>Tags <small>(up to 5, comma separated)</small></span><input value="gs2, constitution, article-368"></label>
<div class="alerts"><p class="alert warn">! You have 2 unsaved edits in this draft.</p></div>
<div class="btnrow"><button class="btn primary">Post question</button><button class="btn outline">Save draft</button><button class="btn ghost">Cancel</button></div></section>
<aside class="rail"><section class="panel"><h4>Before you post</h4><ul class="list"><li><span>✓ Title names the concept</span></li><li><span>✓ Attempt shown, not just the question</span></li><li><span>✓ One subject, max 5 tags</span></li><li><span>No PYQ dumps without your analysis</span></li></ul></section>
<section class="panel"><h4>Similar questions</h4><p class="panelnote"><b style="color:var(--foreground)">"Article 368 vs ordinary law - exceptions?"</b> - 9 answers, accepted answer exists.</p><button class="btn outline">Review before posting</button></section></aside></div></main>"""
    page("future-ask-question.html", "Ask a question (/ask-question) - Editorial", "scope-ed", b, ("/ask-question", "A Editorial"))

def fut_ed_community():
    b = topbar("community") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Community</p><h1>Study circles, not comment sections.</h1>
<p class="lede">Small, subject-wise circles with pinned plans and weekly answer-writing. Pick one, introduce yourself with your target year, and post your first attempt.</p>
<div class="searchrow"><label class="searchbox"><span>⌕</span><input placeholder="Search circles - e.g. GS-II mains" aria-label="Search community"></label><button class="btn primary">Search</button></div></div>
<div class="grid3">
<div class="card"><p class="kicker">GS-II · Mains writers</p><h3>Constitution &amp; Governance Circle</h3><p class="excerpt">Daily 150-word prompts, Sunday peer review. 312 members, target 2026.</p><div class="qfoot"><span class="byline"><span class="avatar sm">PM</span><b>Priya Mehta</b></span><span class="metrics"><span>312 members</span></span></div><div class="btnrow"><button class="btn primary">Join circle</button></div></div>
<div class="card"><p class="kicker">Prelims · Revision</p><h3>90-Day Polity Sprint</h3><p class="excerpt">One chapter a day, 25-question evening quiz, error log on Sundays. 186 members.</p><div class="qfoot"><span class="byline"><span class="avatar sm alt">RK</span><b>Rohan Khanna</b></span><span class="metrics"><span>186 members</span></span></div><div class="btnrow"><button class="btn outline">View plan</button></div></div>
<div class="card"><p class="kicker">Interview · Personality test</p><h3>PT Prep Room</h3><p class="excerpt">DAF-based rapid-fire sessions every Saturday. Bring your hobbies, be ready to defend them.</p><div class="qfoot"><span class="byline"><span class="avatar sm alt2">SN</span><b>Sana Naqvi</b></span><span class="metrics"><span>97 members</span></span></div><div class="btnrow"><button class="btn outline">View plan</button></div></div></div>
<section class="panel" style="margin-top:16px"><h4>Active now</h4><ul class="list">
<li><span class="avatar sm">PM</span><span><b>Priya Mehta</b> posted today's GS-II prompt</span><b>2m</b></li>
<li><span class="avatar sm alt">RK</span><span><b>Rohan Khanna</b> shared a geography diagram sheet</span><b>19m</b></li>
<li><span class="avatar sm alt2">SN</span><span><b>Sana Naqvi</b> answered 3 economy questions</span><b>41m</b></li></ul></section></main>"""
    page("future-community-circles.html", "Community (/community) - Editorial", "scope-ed", b, ("/community", "A Editorial"))

def fut_ed_conversations():
    b = topbar("community") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Conversations</p><h1>Your circles, in one inbox.</h1>
<p class="lede">Group threads from your community circles - prompts, peer reviews and Sunday debriefs, without the noise of a public feed.</p></div>
<section class="card" style="padding:6px 18px">
<div class="rowline" style="border:0"><span class="avatar sm">PM</span><span><span class="t">Constitution &amp; Governance Circle</span><br><span class="s">Priya: today's prompt is federalism + GST Council. 150 words by 9 PM.</span></span><span class="end"><span class="mono" style="font-size:12px;color:var(--muted-foreground)">9:12 AM</span><span class="flag2">3</span></span></div>
<div class="rowline" style="border:0"><span class="avatar sm alt">RK</span><span><span class="t">90-Day Polity Sprint</span><br><span class="s">Rohan: chapter 6 quiz at 7 PM - error log template pinned above.</span></span><span class="end"><span class="mono" style="font-size:12px;color:var(--muted-foreground)">8:40 AM</span></span></div>
<div class="rowline" style="border:0"><span class="avatar sm alt2">SN</span><span><span class="t">PT Prep Room</span><br><span class="s">Sana: Saturday rapid-fire list is up. DAF hobbies first.</span></span><span class="end"><span class="mono" style="font-size:12px;color:var(--muted-foreground)">Yesterday</span></span></div>
<div class="rowline" style="border:0"><span class="avatar sm alt">AS</span><span><span class="t">Economy Daily</span><br><span class="s">You: posted your inflation-targeting answer for review.</span></span><span class="end"><span class="mono" style="font-size:12px;color:var(--muted-foreground)">Yesterday</span></span></div></section>
<div class="btnrow"><button class="btn primary">+ New conversation</button><button class="btn outline">Browse circles</button></div></main>"""
    page("future-conversations-inbox.html", "Conversations (/conversation) - Editorial", "scope-ed", b, ("/conversation", "A Editorial"))

def fut_ed_conversation_detail():
    b = topbar("community") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Conversation · Constitution &amp; Governance Circle</p><h1 style="font-size:32px">Today: cooperative federalism, 150 words.</h1></div>
<section class="card"><div class="thread">
<div class="bubble"><span class="who">PRIYA MEHTA · ADMIN · 9:02 AM</span>Today's prompt: "Cooperative federalism is a constitutional ideal strained by fiscal practice." Examine. 150 words, cite one provision and one recent GST Council dispute.</div>
<div class="bubble me"><span class="who">YOU · 9:20 AM</span>Draft posted: intro with Art. 279A, body on GST Council voting weights, conclusion on the Finance Commission as corrective. Peer review welcome.</div>
<div class="bubble"><span class="who">ROHAN KHANNA · 9:31 AM</span>Strong structure. Add the 101st Amendment's weighted-vote detail - examiners reward the working, not just the label.</div>
<div class="bubble"><span class="who">SANA NAQVI · 9:47 AM</span>Agreed. Also one line on Art. 262 river-water disputes as the stress test. I'll pin both after 9 PM.</div>
</div><div class="composer"><input value="Posting my revised draft in 10 minutes..." aria-label="Message"><button class="btn primary">Send</button></div>
<p class="panelsub" style="margin-top:12px">312 MEMBERS · PINNED: PROMPT + ERROR-LOG TEMPLATE</p></section></main>"""
    page("future-group-conversation.html", "Conversation detail (/conversation/[conversationId]) - Editorial", "scope-ed", b, ("/conversation/[conversationId]", "A Editorial"))

def fut_ed_chat():
    b = topbar("chat") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Assistant chat</p><h1 style="font-size:34px">Ask the assistant, keep the receipt.</h1>
<p class="lede">Quick concept checks and answer outlines. Anything the assistant drafts still needs your own examples before it goes near a mains sheet.</p></div>
<section class="card"><div class="thread">
<div class="bubble me"><span class="who">YOU</span>Give me a 5-point outline for "basic structure protects federalism" with cases.</div>
<div class="bubble"><span class="who">ASSISTANT · THINKING</span><b>Outline:</b> (1) <i>Kesavananda</i> - basic structure doctrine; (2) <i>S.R. Bommai</i> - federalism as basic feature; (3) Art. 368 proviso - state ratification for federal provisions; (4) <i>Minerva Mills</i> - balance as structure; (5) conclusion - federalism limits amendment power, not governance.<br><span style="color:var(--muted-foreground);font-size:12.5px">Check: S.R. Bommai (1994) indeed lists federalism among basic features.</span></div>
<div class="bubble me"><span class="who">YOU</span>Turn point 3 into a mains-ready paragraph.</div>
<div class="bubble"><span class="who">ASSISTANT</span>The proviso to Article 368 requires ratification by at least half the State Legislatures for amendments touching federal provisions - Seventh Schedule entries, State representation in Parliament, and Articles 241-279A. Federalism here is not declaratory: it is a procedural veto...</div>
</div><div class="composer"><input placeholder="Ask a follow-up..." aria-label="Chat message"><button class="btn primary">Send ↑</button><button class="btn ghost">Stop</button></div></section></main>"""
    page("future-chat-assistant.html", "Chat (/chat) - Editorial", "scope-ed", b, ("/chat", "A Editorial"))

def fut_ed_chatbot():
    b = topbar("chat") + f"""<main class="shell"><div class="layout" style="padding-top:26px"><section class="card">
<p class="kicker">UPSC assistant · embedded panel</p><h3 style="margin-bottom:10px">Same assistant, right where you study.</h3>
<div class="thread">
<div class="bubble"><span class="who">ASSISTANT</span>Stuck mid-answer? Paste your paragraph and I'll mark structure, gaps and one stronger example.</div>
<div class="bubble me"><span class="who">YOU</span>[paragraph pasted] Is the conclusion too generic?</div>
<div class="bubble"><span class="who">ASSISTANT</span>Yes - it restates the intro. Swap in a forward pointer: "The test for 2026 is whether GST Council practice matches its constitutional design."</div>
</div><div class="composer"><input placeholder="Paste a paragraph for review..." aria-label="Chatbot message"><button class="btn primary">Send</button></div></section>
<aside class="rail"><section class="panel"><h4>While you write</h4><p class="panelnote">The chatbot panel stays docked next to question pages in the app - this preview shows it as the full /chatbot route.</p>
<div class="alert ok" style="padding:10px 13px;border-radius:var(--r-md);border:1px solid;font-size:13px;font-weight:600;color:var(--ok-fg);background:var(--ok-bg);border-color:var(--ok-bd)">✓ Draft reviewed - structure marked.</div></section></aside></div></main>"""
    page("future-chatbot-panel.html", "Chatbot (/chatbot) - Editorial", "scope-ed", b, ("/chatbot", "A Editorial"))

def fut_ed_subjects():
    b = topbar("subjects") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Subjects</p><h1>The syllabus, shelf by shelf.</h1>
<p class="lede">Browse by GS paper and optional. Counts update as the community posts - start where your mock error log is longest.</p>
<div class="searchrow"><label class="searchbox"><span>⌕</span><input placeholder="Search subjects - e.g. polity" aria-label="Search subjects"></label></div></div>
<div class="grid3">
<div class="card"><p class="kicker">GS-I</p><h3>Modern History</h3><p class="excerpt">Freedom struggle, post-1947 consolidation, world history threads.</p><div class="qfoot"><span class="metrics"><span>986 questions</span></span><button class="btn outline">Browse</button></div></div>
<div class="card"><p class="kicker">GS-II</p><h3>Indian Polity</h3><p class="excerpt">Constitution, governance, social justice. The most-answered shelf.</p><div class="qfoot"><span class="metrics"><span>1,204 questions</span></span><button class="btn outline">Browse</button></div></div>
<div class="card"><p class="kicker">GS-III</p><h3>Economy</h3><p class="excerpt">Money, banking, agriculture, infrastructure - data-first threads.</p><div class="qfoot"><span class="metrics"><span>761 questions</span></span><button class="btn outline">Browse</button></div></div>
<div class="card"><p class="kicker">GS-I</p><h3>Geography</h3><p class="excerpt">Physical geography with diagram drills every Friday.</p><div class="qfoot"><span class="metrics"><span>873 questions</span></span><button class="btn outline">Browse</button></div></div>
<div class="card"><p class="kicker">GS-III</p><h3>Environment &amp; Ecology</h3><p class="excerpt">Acts, conventions, protected areas - map-based revision sets.</p><div class="qfoot"><span class="metrics"><span>642 questions</span></span><button class="btn outline">Browse</button></div></div>
<div class="card"><p class="kicker">Optional</p><h3>Public Administration</h3><p class="excerpt">Theory + Indian administration, topper answer bank pinned.</p><div class="qfoot"><span class="metrics"><span>418 questions</span></span><button class="btn outline">Browse</button></div></div></div></main>"""
    page("future-subjects-shelves.html", "Subjects (/subjects) - Editorial", "scope-ed", b, ("/subjects", "A Editorial"))

def fut_ed_tags():
    b = topbar("subjects") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Tags</p><h1>Find threads by the tag toppers use.</h1>
<p class="lede">Tags are the filing system. Follow the ones on your error log and the feed starts doing revision for you.</p>
<div class="searchrow"><label class="searchbox"><span>⌕</span><input placeholder="Search tags - e.g. gs2" aria-label="Search tags"></label><button class="btn outline">Sort: most used ▾</button></div></div>
<div class="grid3">
<div class="card"><span class="tagchip">#gs2</span><p class="panelnote" style="margin-top:10px">Governance + polity mains threads. 842 questions.</p><button class="btn outline">Follow tag</button></div>
<div class="card"><span class="tagchip">#prelims</span><p class="panelnote" style="margin-top:10px">Statement-based elimination drills. 1,517 questions.</p><button class="btn outline">Follow tag</button></div>
<div class="card"><span class="tagchip">#diagrams</span><p class="panelnote" style="margin-top:10px">Map and process diagrams for GS-I/III. 203 questions.</p><button class="btn outline">Follow tag</button></div>
<div class="card"><span class="tagchip">#answer-writing</span><p class="panelnote" style="margin-top:10px">Daily prompts and peer review. 466 questions.</p><button class="btn primary">Following ✓</button></div>
<div class="card"><span class="tagchip">#rbi</span><p class="panelnote" style="margin-top:10px">Monetary policy, MPC statements. 158 questions.</p><button class="btn outline">Follow tag</button></div>
<div class="card"><span class="tagchip">#mains-2026</span><p class="panelnote" style="margin-top:10px">This cycle's high-yield threads. 391 questions.</p><button class="btn outline">Follow tag</button></div></div></main>"""
    page("future-tags-cards.html", "Tags (/tags) - Editorial", "scope-ed", b, ("/tags", "A Editorial"))

def fut_ed_popular_subjects():
    b = topbar("subjects") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Popular subjects</p><h1>Where the community is working now.</h1>
<p class="lede">Ranked by questions + answers this month. Popularity is a hint, not a syllabus - check your error log first.</p></div>
<section class="card" style="padding:6px 18px">
<div class="rowline" style="border:0"><span class="bignum" style="font-size:24px">01</span><span><span class="t">Indian Polity</span><br><span class="s">GS-II · Constitution, governance, social justice</span></span><span class="end"><span class="metrics"><span>▲ 1,204 questions</span><span>6,310 answers</span></span></span></div>
<div class="rowline" style="border:0"><span class="bignum" style="font-size:24px">02</span><span><span class="t">Modern History</span><br><span class="s">GS-I · Freedom struggle to 1947 and after</span></span><span class="end"><span class="metrics"><span>986 questions</span><span>4,902 answers</span></span></span></div>
<div class="rowline" style="border:0"><span class="bignum" style="font-size:24px">03</span><span><span class="t">Geography</span><br><span class="s">GS-I/III · Physical + Indian geography diagrams</span></span><span class="end"><span class="metrics"><span>873 questions</span><span>3,377 answers</span></span></span></div>
<div class="rowline" style="border:0"><span class="bignum" style="font-size:24px">04</span><span><span class="t">Economy</span><br><span class="s">GS-III · RBI, budgets, agriculture data</span></span><span class="end"><span class="metrics"><span>761 questions</span><span>2,940 answers</span></span></span></div>
<div class="rowline" style="border:0"><span class="bignum" style="font-size:24px">05</span><span><span class="t">Environment</span><br><span class="s">GS-III · Acts, conventions, protected areas</span></span><span class="end"><span class="metrics"><span>642 questions</span><span>2,208 answers</span></span></span></div></section></main>"""
    page("future-popular-subjects-ranked.html", "Popular subjects (/popular-subjects) - Editorial", "scope-ed", b, ("/popular-subjects", "A Editorial"))

def fut_ed_popular_tags():
    b = topbar("subjects") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Popular tags</p><h1>The tags carrying this month.</h1>
<p class="lede">Ranked by use this month. Follow three, unfollow the noise - your saved feed follows your tags.</p></div>
<section class="card" style="padding:6px 18px">
<div class="rowline" style="border:0"><span class="tagchip">#prelims</span><span class="s">Statement-elimination drills + PYQ threads</span><span class="end"><span class="mono"><b>1,517</b> uses</span><button class="btn ghost">Follow</button></span></div>
<div class="rowline" style="border:0"><span class="tagchip">#gs2</span><span class="s">Governance and polity mains answers</span><span class="end"><span class="mono"><b>842</b> uses</span><button class="btn ghost">Follow</button></span></div>
<div class="rowline" style="border:0"><span class="tagchip">#answer-writing</span><span class="s">Daily prompts, peer review, topper models</span><span class="end"><span class="mono"><b>466</b> uses</span><button class="btn primary">Following ✓</button></span></div>
<div class="rowline" style="border:0"><span class="tagchip">#mains-2026</span><span class="s">This cycle's high-yield topics</span><span class="end"><span class="mono"><b>391</b> uses</span><button class="btn ghost">Follow</button></span></div>
<div class="rowline" style="border:0"><span class="tagchip">#diagrams</span><span class="s">GS-I/III map and process diagrams</span><span class="end"><span class="mono"><b>203</b> uses</span><button class="btn ghost">Follow</button></span></div></section></main>"""
    page("future-popular-tags-ranked.html", "Popular tags (/popular-tags) - Editorial", "scope-ed", b, ("/popular-tags", "A Editorial"))

def fut_ed_saved():
    b = topbar("questions") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Saved</p><h1>Your revision pile, not a graveyard.</h1>
<p class="lede">Bookmarked questions and answers, grouped by subject. Clear one a day and the pile stays a tool instead of guilt.</p>
<div class="tabs"><a href="#" class="on">All saved (37)</a><a href="#">Polity (12)</a><a href="#">Geography (9)</a><a href="#">Economy (8)</a><a href="#">History (8)</a></div>
{QC1}{QC2}</main>"""
    page("future-saved-tabs.html", "Saved (/saved) - Editorial", "scope-ed", b, ("/saved", "A Editorial"))

def fut_ed_profile():
    b = topbar("") + f"""<main class="shell"><section class="detail"><div class="anshead" style="margin-bottom:4px">
<span class="avatar" style="width:56px;height:56px;font-size:19px">PM</span>
<span><span style="font-family:var(--font-display);font-size:28px;font-weight:650">Priya Mehta</span><br>
<span style="color:var(--muted-foreground);font-size:14px">@priya.m · New Delhi · Target 2026 · Optional: Political Science</span></span>
<span class="end" style="margin-left:auto"><button class="btn primary">Follow</button><button class="btn outline">Message</button></span></div>
<p class="excerpt" style="margin-top:10px">Answer-writing mentor in the Constitution Circle. GS-II diagrams are my love language. Currently revising polity error log #4.</p>
<div class="btnrow"><span class="metrics"><span>2,418 reputation</span><span>#07 this week</span><span>214 accepted answers</span></span></div></section>
<div class="statgrid" style="margin-top:16px">
<div class="stat"><div class="n">214</div><div class="l">Accepted answers</div></div>
<div class="stat"><div class="n">312</div><div class="l">Circle members led</div></div>
<div class="stat"><div class="n">86%</div><div class="l">Answer acceptance</div></div>
<div class="stat"><div class="n">41d</div><div class="l">Longest streak</div></div></div>
<section class="card"><h3>Recent answers</h3><ul class="list">
<li><span>How to structure cooperative federalism answers</span><b>▲ 48</b></li>
<li><span>Article 368 vs ordinary law - exceptions</span><b>▲ 212</b></li>
<li><span>GST Council voting weights, explained simply</span><b>▲ 67</b></li></ul></section></main>"""
    page("future-profile-social.html", "Profile (/profile/[profileId]) - Editorial", "scope-ed", b, ("/profile/[profileId]", "A Editorial"))

def fut_ed_settings():
    b = topbar("") + f"""<div class="withside">{sidebar("settings")}<main><div class="pagehead" style="padding-top:6px"><p class="kicker">Settings</p><h1 style="font-size:34px">Preferences, account, quiet hours.</h1></div>
<section class="card" style="margin-bottom:14px"><h3>Reading</h3>
<div class="rowline" style="border:0"><span><span class="t">Dark mode</span><br><span class="s">Follows your device by default</span></span><span class="end"><span class="switch"></span></span></div>
<div class="rowline" style="border:0"><span><span class="t">Serif headlines</span><br><span class="s">Editorial screens use Fraunces display type</span></span><span class="end"><span class="switch"></span></span></div>
<div class="rowline" style="border:0"><span><span class="t">Compact question cards</span><br><span class="s">Fit more of the feed on one screen</span></span><span class="end"><span class="switch off"></span></span></div></section>
<section class="card" style="margin-bottom:14px"><h3>Notifications</h3>
<div class="rowline" style="border:0"><span><span class="t">Answer accepted</span><br><span class="s">When the community accepts your answer</span></span><span class="end"><span class="switch off"></span></span></div>
<div class="rowline" style="border:0"><span><span class="t">Daily prompt at 7:00 AM</span><br><span class="s">Your circle's answer-writing prompt</span></span><span class="end"><span class="switch"></span></span></div></section>
<section class="card"><h3>Account</h3><div class="btnrow"><button class="btn outline">Change email</button><button class="btn outline">Download my data</button><button class="btn danger">Delete account</button></div></section></main></div>"""
    page("future-settings.html", "Settings (/settings) - Editorial", "scope-ed", b, ("/settings", "A Editorial"))

def fut_ed_dashboard():
    b = topbar("") + f"""<div class="withside">{sidebar("dashboard")}<main><div class="pagehead" style="padding-top:6px"><p class="kicker">Dashboard · Aryan S.</p><h1 style="font-size:34px">Today's paper, at a glance.</h1></div>
<div class="statgrid">
<div class="stat"><div class="n">112</div><div class="l">Days to Prelims</div><div class="d">Target: daily 25 questions</div></div>
<div class="stat"><div class="n">12d</div><div class="l">Revision streak</div><div class="d">Best: 41 days</div></div>
<div class="stat"><div class="n">68%</div><div class="l">This week's plan</div><div class="d">Polity + Economy</div></div>
<div class="stat"><div class="n">37</div><div class="l">Saved to revise</div><div class="d">Clear 1 a day</div></div></div>
<div class="layout" style="padding-top:0"><section class="card"><h3>This week's reading</h3><ul class="list">
<li><span>GS-II mock debrief - federalism gaps</span><b>Sat</b></li>
<li><span>Polity error log #4 review</span><b>Sun</b></li>
<li><span>Geography diagram drill (Friday set)</span><b>Fri</b></li></ul>
<div class="btnrow"><button class="btn primary">Open practice</button><button class="btn outline">Review saved</button></div></section>
<aside class="rail"><section class="panel"><h4>Continue reading</h4><p class="panelnote">Article 368 exceptions thread - accepted answer unread marking resolved.</p><button class="btn outline" style="width:100%;justify-content:center">Resume thread</button></section></aside></div></main></div>"""
    page("future-dashboard-stats.html", "Dashboard (/dashboard) - Editorial", "scope-ed", b, ("/dashboard", "A Editorial"))

# ---------- Arena (B) screens ----------
def fut_ar_practice():
    b = topbar("practice") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Practice arena</p><h1>12 questions. 9 minutes. Beat yesterday.</h1>
<p class="lede">Timed sprints by subject, mocks every Saturday, and an error log that feeds tomorrow's set. Volt marks what you have already earned - blue is what you do next.</p>
<div class="statgrid">
<div class="stat"><div class="n">12<span style="font-size:16px;color:var(--primary)">D</span></div><div class="l">Streak</div><div class="d">72% of today's target</div></div>
<div class="stat"><div class="n">87%</div><div class="l">Last sprint accuracy</div><div class="d">GS-II · 25 Qs</div></div>
<div class="stat"><div class="n">#07</div><div class="l">Weekly rank</div><div class="d">Out of 4,218 aspirants</div></div>
<div class="stat"><div class="n">1,842</div><div class="l">Questions solved</div><div class="d">+64 this week</div></div></div></div>
<div class="grid2"><section class="card"><p class="kicker">Today's sprint</p><h3>Daily 25 - Polity sprint</h3>
<p class="panelnote">25 questions · 18 minutes · GS-II · timed, no pausing. Error log auto-filled after.</p>
<div class="bar blue" style="margin:10px 0"><i style="width:72%"></i></div><p class="panelsub">72% OF TODAY'S TARGET · 6 QUESTIONS LEFT</p>
<div class="btnrow"><button class="btn primary">Start sprint →</button><button class="btn outline">View error log</button></div></section>
<section class="card"><p class="kicker">This week</p><h3>Saturday grand mock</h3>
<p class="panelnote">Full GS-I + GS-II · 100 questions · rank published Sunday 8 AM.</p>
<div class="btnrow"><span class="metrics"><span>Sat 10:00 AM</span><span>1,204 registered</span></span></div>
<div class="btnrow"><button class="btn outline">Register</button><button class="btn ghost">Past papers</button></div></section></div>
<div class="grid3" style="margin-top:14px">
<div class="card"><p class="kicker">Subject sprint</p><h3>Economy rapid-fire</h3><p class="excerpt">15 questions, 10 minutes. RBI + budget data.</p><button class="btn outline">Start · 15 Qs</button></div>
<div class="card"><p class="kicker">Subject sprint</p><h3>Geography maps</h3><p class="excerpt">20 questions, 15 minutes. Rivers, passes, NP.</p><button class="btn outline">Start · 20 Qs</button></div>
<div class="card"><p class="kicker">Revision</p><h3>Error-log replay</h3><p class="excerpt">Your 31 missed questions, re-shuffled.</p><button class="btn primary">Replay mistakes</button></div></div></main>"""
    page("future-practice-hub.html", "Practice (/practice) - Arena", "scope-ar", b, ("/practice", "Arena accent"))

def fut_ar_test():
    b = topbar("practice") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Test runner · Daily 25</p>
<div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap"><h1 style="font-size:34px;margin:0">Polity sprint - question 14/25</h1>
<span class="metrics" style="margin-left:auto"><span class="tnum" style="font-size:15px;padding:9px 16px">⏱ 07:42 left</span></span></div>
<div class="bar blue" style="margin-top:14px"><i style="width:56%"></i></div></div>
<div class="layout" style="padding-top:0"><section>
<div class="qmeta"><span class="subj">GS-II · Polity</span><span class="flag">-1.0 negative</span><span class="time">Q14 · 0.8 min avg</span></div>
<h2 style="font-family:var(--font-display);font-size:23px;line-height:1.35;margin:0 0 16px">Which of the following are NOT deemed amendments under Article 368?</h2>
<button class="opt picked"><span class="k">A</span><span>1 and 2 only - Laws under Articles 2-4 and 169</span></button>
<button class="opt"><span class="k">B</span><span>2 and 4 only - State reorganisation laws</span></button>
<button class="opt"><span class="k">C</span><span>1, 3 and 4 - Including the 42nd Amendment</span></button>
<button class="opt"><span class="k">D</span><span>None - all laws touching the Constitution use 368</span></button>
<div class="btnrow"><button class="btn outline">← Previous</button><button class="btn primary">Save &amp; next →</button><button class="btn ghost">Mark for review</button><button class="btn danger" style="margin-left:auto">Submit test</button></div></section>
<aside class="rail"><section class="panel"><h4>Question palette</h4><div class="palette">
<button class="done">1</button><button class="done">2</button><button class="done">3</button><button>4</button><button class="done">5</button>
<button>6</button><button class="done">7</button><button class="done">8</button><button>9</button><button class="done">10</button>
<button class="done">11</button><button>12</button><button class="done">13</button><button class="now">14</button><button>15</button>
<button>16</button><button>17</button><button>18</button><button>19</button><button>20</button></div>
<p class="panelsub">13 ANSWERED · 7 LEFT · BLUE = ANSWERED · OUTLINE = CURRENT</p></section>
<section class="panel"><h4>Live accuracy</h4><div class="bignum" style="font-size:36px">87%</div><p class="panelnote">Last sprint. This test counts once submitted.</p></section></aside></div></main>"""
    page("future-test-runner.html", "Test (/test) - Arena", "scope-ar", b, ("/test", "Arena accent"))

def fut_ar_test_view():
    b = topbar("practice") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Test viewer · Your attempt</p><h1 style="font-size:34px">Daily 25 - result &amp; review.</h1></div>
<div class="statgrid">
<div class="stat"><div class="n">87%</div><div class="l">Score</div><div class="d">21 / 25 correct</div></div>
<div class="stat"><div class="n" style="color:var(--err-fg)">3</div><div class="l">Wrong (-3.0)</div><div class="d">Review below</div></div>
<div class="stat"><div class="n">1</div><div class="l">Skipped</div><div class="d">Q19 · maps</div></div>
<div class="stat"><div class="n">#07</div><div class="l">Rank this week</div><div class="d">Volt = earned today ✓</div></div></div>
<section class="card" style="margin-bottom:14px"><h3>Scoreboard</h3><table class="score"><tr><th>#</th><th>Topic</th><th>Your answer</th><th>Correct</th><th>Verdict</th></tr>
<tr><td class="m">Q3</td><td>Article 368 exceptions</td><td>A</td><td>A</td><td class="chk">✓ +2.0</td></tr>
<tr><td class="m">Q11</td><td>GST Council voting</td><td>B</td><td>C</td><td class="x">✕ -1.0</td></tr>
<tr><td class="m">Q19</td><td>Protected areas map</td><td>-</td><td>D</td><td>Skipped</td></tr>
<tr><td class="m">Q24</td><td>RBI MPC mandate</td><td>C</td><td>C</td><td class="chk">✓ +2.0</td></tr></table></section>
<button class="opt wrong"><span class="k">Q11</span><span><b>GST Council weighted voting - Union 1/3, States 2/3, decision needs 3/4 majority.</b><br><span style="color:var(--muted-foreground)">You picked B. Correct: C. Added to error log for tomorrow's replay.</span></span></button>
<div class="btnrow"><button class="btn primary">Back to practice</button><button class="btn outline">Replay mistakes (4)</button><button class="btn ghost">Share scoreboard</button></div></main>"""
    page("future-test-result-scoreboard.html", "Test view (/test/view) - Arena", "scope-ar", b, ("/test/view", "Arena accent"))

def fut_ar_ai_test():
    b = topbar("practice") + f"""<main class="shell"><div class="pagehead"><p class="kicker">AI test generator</p><h1 style="font-size:34px">A fresh set, in your weak spots.</h1>
<p class="lede">Generated from your error log and syllabus tags. Review the paper before it becomes a timed test - nothing auto-submits.</p></div>
<div class="layout" style="padding-top:0"><section class="card">
<label class="field"><span>Subject</span><select><option>Indian Polity (GS-II)</option><option>Modern History</option><option>Economy</option></select></label>
<div class="grid2"><label class="field"><span>Questions</span><select><option>25</option><option>50</option><option>100</option></select></label>
<label class="field"><span>Difficulty</span><select><option>Mixed - prelims standard</option><option>Easy - concept check</option><option>Hard - elimination traps</option></select></label></div>
<label class="field"><span>Focus <small>(from error log: Article 368, GST Council, MPC)</small></span><input value="Amendment procedure, fiscal federalism, monetary policy"></label>
<div class="btnrow"><button class="btn primary">Generate test</button><button class="btn outline">Surprise me</button></div></section>
<aside class="rail"><section class="panel"><h4>Generated preview</h4><p class="panelnote">25 questions · 18 minutes · 4 from your error log · answers hidden until submitted.</p>
<div class="alert ok" style="padding:10px 13px;border-radius:var(--r-md);border:1px solid;font-size:13px;font-weight:600;color:var(--ok-fg);background:var(--ok-bg);border-color:var(--ok-bd)">✓ Paper ready - Q1: Article 368 exceptions.</div></section></aside></div></main>"""
    page("future-ai-test-generator-enhanced.html", "AI Test (/aiTest) - Arena", "scope-ar", b, ("/aiTest", "Arena accent"))

def fut_ar_ai_test_view():
    b = topbar("practice") + f"""<main class="shell"><div class="pagehead"><p class="kicker">AI test viewer · Generated paper</p><h1 style="font-size:34px">Polity set - read-only review.</h1>
<p class="lede">The generated paper as delivered: questions, your picks, and the marked key. Wrong answers went to your error log automatically.</p></div>
<div class="statgrid">
<div class="stat"><div class="n">72%</div><div class="l">Score</div><div class="d">18 / 25 correct</div></div>
<div class="stat"><div class="n">4</div><div class="l">From error log</div><div class="d">3 now correct ✓</div></div>
<div class="stat"><div class="n">14:06</div><div class="l">Your time</div><div class="d">Limit 18:00</div></div>
<div class="stat"><div class="n">#19</div><div class="l">Set rank</div><div class="d">1,204 aspirants</div></div></div>
<button class="opt right"><span class="k">Q1</span><span><b>Not deemed amendments under Article 368?</b><br><span style="color:var(--muted-foreground)">Your pick A · Correct A ✓ +2.0 - error-log topic cleared.</span></span></button>
<button class="opt wrong"><span class="k">Q7</span><span><b>GST Council decision majority?</b><br><span style="color:var(--muted-foreground)">Your pick B · Correct C ✕ -1.0 - stays in error log.</span></span></button>
<div class="btnrow"><button class="btn primary">Generate a new set</button><button class="btn outline">Back to all tests</button></div></main>"""
    page("future-ai-test-view-scoreboard.html", "AI Test view (/aiTest/view) - Arena", "scope-ar", b, ("/aiTest/view", "Arena accent"))

def fut_ar_all_tests():
    b = topbar("practice") + f"""<main class="shell"><div class="pagehead"><p class="kicker">All tests</p><h1 style="font-size:34px">Every set you have taken - and the next ones.</h1>
<div class="searchrow"><label class="searchbox"><span>⌕</span><input placeholder="Search tests - e.g. GS-II mock" aria-label="Search tests"></label><button class="btn outline">Filter ▾</button></div>
{chips(["All","Sprints","Mocks","AI-generated","Bookmarked"],0)}</div>
<section class="card" style="padding:6px 18px">
<div class="rowline" style="border:0"><span><span class="t">Daily 25 - Polity sprint</span><br><span class="s">25 Qs · 18 min · GS-II</span></span><span class="end"><span class="flag2">87% · #07</span><button class="btn outline">Retake</button></span></div>
<div class="rowline" style="border:0"><span><span class="t">Saturday Grand Mock - GS-I + II</span><br><span class="s">100 Qs · 120 min · rank Sunday</span></span><span class="end"><span class="metrics"><span>Sat 10:00 AM</span></span><button class="btn primary">Register</button></span></div>
<div class="rowline" style="border:0"><span><span class="t">AI set - Amendment procedure</span><br><span class="s">25 Qs · from error log · 72%</span></span><span class="end"><span class="metrics"><span>72%</span></span><button class="btn outline">View</button></span></div>
<div class="rowline" style="border:0"><span><span class="t">Economy rapid-fire</span><br><span class="s">15 Qs · 10 min · RBI data</span></span><span class="end"><button class="btn outline">Start</button></span></div></section></main>"""
    page("future-all-tests-enhanced.html", "All Tests (/allTests) - Arena", "scope-ar", b, ("/allTests", "Arena accent"))

# ---------- Shared chrome (both scopes) ----------
def chrome(scope_class, which):
    label = "Editorial (reading)" if which == "ed" else "Arena accent (practice)"
    body = topbar("questions") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Shared chrome · {label}</p>
<h1 style="font-size:32px">Navbar, sidebar, cards &amp; primitives - {label}.</h1>
<p class="lede">One shared foundation in both scopes (revised Mix): same neutrals/background, same topbar/sidebar tokens, same body and display fonts, same radii. On practice screens only the primary turns electric blue inside content (timers, scores, test actions); volt/marigold stays achievement-only.</p></div>
<div class="withside" style="padding:0;max-width:none">{sidebar("home")}<div>
<section class="card" style="margin-bottom:14px"><h3>QuestionCard / TestCard</h3>{QC1}</section>
<section class="card" style="margin-bottom:14px"><h3>UI primitives</h3>
<div class="btnrow"><button class="btn primary">Ask a question</button><button class="btn outline">Save draft</button><button class="btn ghost">Cancel</button><button class="btn volt">✓ 87% · 12-day streak</button><button class="btn danger">Delete</button></div>
<div class="tags"><span class="tagchip">#gs2</span><span class="tagchip">#prelims</span><span class="subj">Polity</span><span class="tagchip">Trending</span></div>
<label class="field"><span>Search / input</span><input value="Article 368 vs ordinary law?"></label>
<div class="alerts"><p class="alert ok">✓ Answer posted. Priya earned 40 reputation.</p><p class="alert err">✕ Title needs at least 15 characters.</p></div>
<div class="rowline" style="border:0"><span class="t">Notifications on</span><span class="end"><span class="switch"></span></span></div>
<div class="bar" style="margin:8px 0"><i style="width:72%"></i></div>
<div class="pager"><button class="on">1</button><button>2</button><button>3</button></div></section>
<section class="card"><h3>TestCard row</h3>
<div class="rowline" style="border:0"><span><span class="t">Daily 25 - Polity sprint</span><br><span class="s">25 Qs · 18 min · GS-II</span></span><span class="end"><span class="flag2">87%</span><button class="btn primary">Start</button></span></div></section>
</div></div></main>"""
    page(f"shared-chrome-{which}.html", f"Shared chrome - {label}", scope_class, body, ("/ (all routes)", label))

# ---------- Transition page (mixed scopes on one page) ----------
def transition():
    mini_ed1 = """<p class="mini-k" style="color:var(--flag)">Home · Editorial</p>
<p class="mini-t" style="font-family:var(--font-display);font-weight:650">The morning paper for your Prelims.</p>
<p class="mini-p">Parchment, forest accent, Fraunces. Latest questions + accepted answers.</p>
<span class="metrics"><span>▲ 48</span><span>▣ 12 answers</span></span>"""
    mini_ar1 = """<p class="mini-k" style="color:var(--primary)">Practice · Arena accent</p>
<p class="mini-t" style="font-family:var(--font-display);font-weight:650">12 questions. 9 minutes.</p>
<p class="mini-p">Same parchment paper and fonts. Blue only: timer, score, test action.</p>
<div class="bar blue"><i style="width:72%"></i></div><p class="panelsub">72% OF TARGET · 6 LEFT</p>"""
    mini_ar2 = """<p class="mini-k" style="color:var(--flag)">Result · Arena accent</p>
<p class="mini-t" style="font-family:var(--font-display);font-weight:650;font-size:22px">87% <span style="color:var(--flag)">✓</span></p>
<p class="mini-p">Volt appears only here - achievement: score, streak, rank.</p>
<span class="flag2">12-day streak ✓</span>"""
    mini_ed2 = """<p class="mini-k" style="color:var(--flag)">Home again · Editorial</p>
<p class="mini-t" style="font-family:var(--font-display);font-weight:650">Back to the paper.</p>
<p class="mini-p">Same topbar, same mark, same avatar, same page. Blue accent simply switches off.</p>
<span class="metrics"><span>Saved (37)</span><span>Streak 12d</span></span>"""
    def frame(inner, fh):
        return f'<div class="frame"><div class="fh">{fh}</div><div class="fb">{inner}</div></div>'
    body = f"""<div style="max-width:1240px;margin:0 auto;padding:26px 24px 10px">
<p class="kicker" style="color:var(--primary)">Mix boundary · shared foundation (revised)</p>
<h1 style="font-family:var(--font-display);font-size:38px;margin:0 0 10px;letter-spacing:-.02em">One app, one page - blue only while you practice.</h1>
<p style="color:var(--muted-foreground);font-size:16px;line-height:1.6;max-width:78ch;margin:0 0 6px">Revised after rejection of the full two-palette, two-font Mix: the signed-in flow Home → Test → Result → Home keeps <b style="color:var(--foreground)">one shared foundation</b> - same parchment neutrals/background, same topbar/sidebar chrome tokens, same body font (Instrument Sans), same display font (Fraunces) and same radii everywhere. Editorial is the default look; Arena is now only an accent inside practice content - electric blue for the timer, score and test actions, JetBrains Mono for timer numerals, volt lime only for streaks and achievement on the result screen.</p></div>
<div class="frames" style="max-width:1240px;margin:14px auto 0;padding:0 24px">
<div class="scope-ed scopewrap">{frame(mini_ed1, "1 · / Home — Editorial")}</div><div class="arrow">→</div>
<div class="scope-ar scopewrap">{frame(mini_ar1, "2 · /test — Arena accent")}</div><div class="arrow">→</div>
<div class="scope-ar scopewrap">{frame(mini_ar2, "3 · Result — Arena accent")}</div><div class="arrow">→</div>
<div class="scope-ed scopewrap">{frame(mini_ed2, "4 · / Home — Editorial")}</div></div>
<div style="max-width:1240px;margin:0 auto;padding:16px 24px 30px"><div class="grid3">
<div class="card"><p class="kicker">Stays the same</p><p class="excerpt" style="margin:0">Background and neutrals, topbar + sidebar, mark, avatar, fonts (body + display), radii, button sizes.</p></div>
<div class="card"><p class="kicker">Accent only, in practice content</p><p class="excerpt" style="margin:0">Primary turns electric blue for timers, scores and test actions; timer numerals in JetBrains Mono. Chrome tokens never change.</p></div>
<div class="card"><p class="kicker">Never crosses</p><p class="excerpt" style="margin:0">Volt lime: result scores, streaks, correct ticks, rank badges. Never a button, never chrome.</p></div></div></div>"""
    html = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Transition - Mix boundary - UPSC Overflow</title><link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>{FONTS}<style>{CSS}</style></head>
<body><div class="scope-ed" style="background:var(--background)">{body}
<div class="scopefoot"><span>Home → Test → Result → Home (signed-in flow)</span><span>Shared foundation · Arena accent only · light/dark via toggle</span></div></div>{THEME_JS}</body></html>"""
    (OUT / "transition.html").write_text(html, encoding="utf-8")
    print("wrote transition.html")

def index():
    rows = [(s, r, sc, f) for s, r, sc, f in SCREENS]
    links = "".join(f'<div class="rowline" style="border:0"><span><span class="t">{s}</span><br><span class="s">{r}</span></span>'
                    f'<span class="end"><span class="mono" style="font-size:11px">{sc}</span><a class="btn outline" href="{f}">Open preview</a></span></div>'
                    for s, r, sc, f in rows)
    body = topbar("") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Mix design system · all screens</p>
<h1 style="font-size:36px">Every UPSC Overflow screen, one foundation.</h1>
<p class="lede">17 reading screens in Editorial (the default look), 6 practice screens with the Arena accent only (blue timer/score/test actions on the same foundation), shared chrome in both, and the signed-in flow Home → Test → Result → Home. Each page has its own Light/Dark toggle (or add ?theme=dark). Screenshots live in ../screenshots/.</p>
<div class="btnrow"><a class="btn primary" href="transition.html">Signed-in flow walkthrough →</a><a class="btn outline" href="shared-chrome-ed.html">Shared chrome (reading)</a><a class="btn outline" href="shared-chrome-ar.html">Shared chrome (practice accent)</a></div></div>
<section class="card" style="padding:6px 18px">{links}</section></main>"""
    page("index.html", "All screens index - Mix - UPSC Overflow", "scope-ed", body, ("design-system/screens/preview/", "Mix"))

SCREENS = [
    ("Home", "/", "A Editorial", "future-home.html"),
    ("Questions", "/questions", "A Editorial", "future-questions.html"),
    ("Question detail", "/question/[questionId]", "A Editorial", "future-question-detail.html"),
    ("Ask a question", "/ask-question", "A Editorial", "future-ask-question.html"),
    ("Community", "/community", "A Editorial", "future-community-circles.html"),
    ("Conversations", "/conversation", "A Editorial", "future-conversations-inbox.html"),
    ("Conversation detail", "/conversation/[conversationId]", "A Editorial", "future-group-conversation.html"),
    ("Chat", "/chat", "A Editorial", "future-chat-assistant.html"),
    ("Chatbot", "/chatbot", "A Editorial", "future-chatbot-panel.html"),
    ("Subjects", "/subjects", "A Editorial", "future-subjects-shelves.html"),
    ("Tags", "/tags", "A Editorial", "future-tags-cards.html"),
    ("Popular subjects", "/popular-subjects", "A Editorial", "future-popular-subjects-ranked.html"),
    ("Popular tags", "/popular-tags", "A Editorial", "future-popular-tags-ranked.html"),
    ("Saved", "/saved", "A Editorial", "future-saved-tabs.html"),
    ("Profile", "/profile/[profileId]", "A Editorial", "future-profile-social.html"),
    ("Settings", "/settings", "A Editorial", "future-settings.html"),
    ("Dashboard", "/dashboard", "A Editorial", "future-dashboard-stats.html"),
    ("Practice", "/practice", "Arena accent", "future-practice-hub.html"),
    ("Test runner", "/test", "Arena accent", "future-test-runner.html"),
    ("Test view / result", "/test/view", "Arena accent", "future-test-result-scoreboard.html"),
    ("AI Test generator", "/aiTest", "Arena accent", "future-ai-test-generator-enhanced.html"),
    ("AI Test view", "/aiTest/view", "Arena accent", "future-ai-test-view-scoreboard.html"),
    ("All Tests", "/allTests", "Arena accent", "future-all-tests-enhanced.html"),
]


# ---------- ARY-181: CURRENT-accurate screens
# Current-screen sample cards: real QuestionCard has no accepted/trending/hot flags.
QCC1 = qcard("Polity", "How should I structure a mains answer on cooperative federalism with current examples?",
            "I keep writing generic GS-II points and scoring 6-7. Looking for a framework - introduction hook, body with constitutional provisions, and a conclusion tied to a recent event like GST Council disputes...",
            ["gs2", "federalism", "answer-writing"], "Priya Mehta", "PM", "2h ago", 48, 12, 31)
QCC3 = qcard("Economy", "Inflation targeting: is 4% still the right mandate when food inflation keeps breaching the band?",
            "RBI MPC kept rates unchanged citing food-led volatility. What do toppers argue in GS-III - framework credibility vs growth trade-off? Need data points, not opinions...",
            ["gs3", "rbi", "monetary-policy"], "Sana Naqvi", "SN", "8h ago", 61, 18, 44, alt="alt2")
# These override the ARY-180 definitions above. The ARY-180 invented designs are
# preserved verbatim as fut_* functions writing future-*.html (see FUTURE_NOTES).
# Sample names/numbers below are illustrative only.

REAL_NAV = [("Home", "home"), ("Ask Question", "ask"), ("Ask AI", "chat"), ("Test", "practice"),
            ("All Tests", "tests"), ("Conversations", "conversation"), ("Dashboard", "dashboard"),
            ("Saved", "saved"), ("Community", "community"), ("Popular Tags", "popular-tags"),
            ("Popular Subjects", "popular-subjects")]

def topbar(active=""):
    links = "".join(f'<a href="#" class="{"on" if k == active else ""}">{label}</a>' for label, k in REAL_NAV)
    return (f'<header class="topbar"><div class="brand"><span class="mark">U</span><span>UPSC Overflow</span></div>'
            f'<nav class="nav">{links}</nav><div class="topactions">'
            f'<button class="btn ghost" id="themeBtn" type="button">◐ <span id="themeLabel">Dark</span></button>'
            f'<span class="avatar">AS</span></div></header>')

def footer():
    # app/layout.tsx renders ScrollNavigationMenu + Footerdemo on every route.
    return ('<div class="scopefoot" style="border-top:1px solid var(--border);padding-top:16px">'
            '<span>UPSC Overflow — community platform for UPSC aspirants</span>'
            '<span>© 2025 UPSC Overflow. All rights reserved.</span></div>')

def cnote(text):
    return f'<p class="cnote"><b>Current implementation —</b> {text}</p>'

def listhead(icon, title):
    return (f'<div class="listhead"><span class="pageicon">{icon}</span>'
            f'<h1 style="font-family:var(--font-display);font-size:clamp(28px,4vw,42px);margin:0">{title}</h1></div>')

def searchsort(placeholder="Search questions, tags, or subjects...", sort_options=("Latest", "Most Votes", "Most Answers", "Most Comments", "Most Tags"), pager=True):
    opts = "".join(f"<option>{o}</option>" for o in sort_options)
    pg = '<div class="pager" style="margin:4px 0 10px"><button class="on">1</button><button>2</button><button>3</button><button>→</button></div>' if pager else ""
    return (f'<label class="searchbox" style="margin:0 auto;width:min(540px,100%);flex:none"><span>⌕</span><input value="" placeholder="{placeholder}" aria-label="Search"></label>'
            f'{pg}<div class="sortrow">Sort by: <select>{opts}</select></div>')

def subjectchips(subjects=("Indian Polity", "Modern History", "Geography", "Economy", "Environment"), on=0):
    return '<div class="chips" style="justify-content:center;margin:0 0 6px">' + "".join(
        f'<button class="chip{" on" if i == on else ""}">{s}</button>' for i, s in enumerate(subjects)) + "</div>"

def usercard(name, ini, firstq, more, subjects, tags, email, counts, alt=""):
    subj = "".join(f"<span>{s}</span>" for s in subjects)
    tg = "".join(f"<span>#{t}</span>" for t in tags)
    return (f'<article class="qcard"><div class="anshead" style="margin-bottom:6px">'
            f'<span class="avatar sm {alt}">{ini}</span><h3 style="margin:0;font-size:19px">{name}</h3>'
            f'</div>'
            f'<p class="excerpt" style="margin-bottom:8px">{firstq}'
            + (f'<br><span style="font-size:12.5px">+{more} more questions</span>' if more else "")
            + f'</p><div class="tags">{subj}</div><div class="tags">{tg}</div>'
            f'<div class="qfoot"><span class="byline">✉ {email}</span>'
            f'<span class="metrics"><span>▣ {counts[0]} questions</span><span>◔ {counts[1]} answers</span><span>◍ {counts[2]} comments</span></span></div></article>')

USER1 = usercard("Priya Mehta", "PM", "How should I structure a mains answer on cooperative federalism?", 11,
                 ["Indian Polity", "Geography"], ["gs2", "federalism"], "priya@example.com", (48, 212, 64))
USER2 = usercard("Rohan Khanna", "RK", "Western disturbances vs tropical cyclones — one diagram?", 6,
                 ["Geography", "Environment"], ["prelims", "diagrams"], "rohan@example.com", (23, 96, 31), alt="alt")

def popularcard(titlechip, firstq, more, metrics, chips, kind):
    ch = "".join(f"<span>{c}</span>" for c in chips)
    return (f'<article class="qcard"><div class="anshead" style="margin-bottom:6px">'
            f'<span class="tagchip">{titlechip}</span>'
            f'<span class="mono" style="margin-left:auto;font-size:12px;color:var(--muted-foreground)">{kind}</span></div>'
            f'<p class="excerpt" style="margin-bottom:8px">{firstq}'
            + (f'<br><span style="font-size:12.5px">+{more} more questions</span>' if more else "")
            + f'</p><div class="tags">{ch}</div>'
            f'<div class="qfoot"><span class="byline">Click opens all questions in this {kind}</span>'
            f'<span class="metrics"><span>{metrics[0]} questions</span><span>{metrics[1]} answers</span><span>{metrics[2]} comments</span></span></div></article>')

def profile_body(ini, name, note):
    sec = lambda t, items: (f'<section class="card"><h3>{t}</h3><ul class="list">'
                            + "".join(f'<li><span>{a}<br><small style="color:var(--muted-foreground)">{b}</small></span><b>{c}</b></li>' for a, b, c in items)
                            + "</ul></section>")
    return f"""<main class="shell" style="max-width:1020px">{cnote(note)}
<div class="anshead" style="margin:10px 0 4px"><span class="avatar" style="width:52px;height:52px;font-size:17px">{ini}</span>
<span><span style="font-family:var(--font-display);font-size:30px;font-weight:650">{name}</span><br>
<span style="color:var(--muted-foreground);font-size:14px">Overview of your activity and engagement</span></span></div>
<div class="statgrid" style="grid-template-columns:repeat(3,1fr);margin-top:16px">
<div class="stat"><div class="n">48</div><div class="l">Questions</div></div>
<div class="stat"><div class="n">212</div><div class="l">Answers</div></div>
<div class="stat"><div class="n">64</div><div class="l">Comments</div></div>
<div class="stat"><div class="n">1,204</div><div class="l">Upvotes</div></div>
<div class="stat"><div class="n">37</div><div class="l">Downvotes</div></div>
<div class="stat"><div class="n">1,167</div><div class="l">Net Votes</div></div></div>
<div class="grid2">
<section class="card"><h3>▤ Top Subjects <span class="flag2" style="margin-left:6px">2</span></h3>
<div class="tags" style="margin-top:8px"><span>Indian Polity(31)</span><span>Geography(17)</span></div>
<p class="panelsub">CHIP CLICK → /subjects?subject=…</p></section>
<section class="card"><h3># Top Tags <span class="flag2" style="margin-left:6px">3</span></h3>
<div class="tags" style="margin-top:8px"><span>#gs2(22)</span><span>#federalism(9)</span><span>#prelims(8)</span></div>
<p class="panelsub">CHIP CLICK → /tags?tag=…</p></section></div>
<div class="grid3" style="margin-top:14px">
{sec("Recent Questions", [("Structuring cooperative federalism answers", "Polity", "Jan 14, 2026"), ("Article 368 vs ordinary law?", "Polity", "Jan 12, 2026")])}
{sec("Recent Answers", [("Ordinary law needs a simple majority; Article 368 needs the special majority…", "Answer", "Jan 15, 2026")])}
{sec("Recent Comments", [("Add the 101st Amendment weighted-vote detail here…", "Comment", "Jan 15, 2026")])}
</div>
<div class="grid2" style="margin-top:14px">
<section class="card"><h3>Activity by Month</h3><div class="stubbox" style="min-height:90px">Coming soon</div></section>
<section class="card"><h3>Engagement Breakdown</h3><div class="stubbox" style="min-height:90px">Coming soon</div></section></div></main>"""

def ed_home():
    b = topbar("home") + f"""<main class="shell" style="max-width:880px"><div style="padding-top:22px">
{listhead("⌂", "Home(3)")}
{cnote("app/page.tsx: heading “Home(n)”, SearchBar, HomePagination, SubjectFilter, SortFilter (Latest / Most Votes / Most Answers / Most Comments / Most Tags), then QuestionCard list. No masthead, streak rail or popular-subjects rail exists on Home today — see future-home. Sample counts illustrative.")}
<div style="display:flex;flex-direction:column;gap:18px;align-items:center">
{searchsort()}
{subjectchips()}
<div style="width:100%">{QCC1}{QC2}{QCC3}</div></div></div></main>""" + footer()
    page("editorial-home.html", "Home (/) — CURRENT — Editorial", "scope-ed", b, ("/ · current screen", "A Editorial"))

def ed_questions():
    b = topbar("") + f"""<main class="shell" style="max-width:880px"><div style="padding-top:22px">
{listhead("⌕", 'Search results for "federalism"(2)')}
{cnote("app/questions/page.tsx: heading is the search query + count, then SearchBar, HomePagination, SortFilter, QuestionCards. No subject chips, sort tabs or filter rail today — see future-questions.")}
<div style="display:flex;flex-direction:column;gap:18px;align-items:center">{searchsort()}{QCC1}{QC2}</div></div></main>""" + footer()
    page("editorial-questions.html", "Questions (/questions) — CURRENT", "scope-ed", b, ("/questions · current screen", "A Editorial"))

def ed_question_detail():
    b = topbar("home") + f"""<main class="shell" style="max-width:880px"><div style="padding-top:22px">
{listhead("?", "Question Details")}
{cnote("app/question/[questionId]/page.tsx (1,734 lines): question card with save (bookmark), author-only edit/delete, subject + tags, asker byline and like/dislike/answer/comment metrics; answers with vote arrows and nested comments (authors can edit/delete); “Your Answer” expands AnswerFormTA via “Give Answer”. There is no accepted-answer concept in current code — see future-question-detail.")}
<section class="detail" style="margin-top:18px">
<div class="anshead"><span class="subj">Indian Polity</span><span class="end" style="margin-left:auto"><button class="btn ghost" title="Save">🔖 Saved</button><button class="btn ghost" title="Edit question (author)">✎</button><button class="btn ghost" title="Delete question (author)">🗑</button></span></div>
<h2 style="margin-top:6px">How should I structure a mains answer on cooperative federalism with current examples?</h2>
<p class="excerpt" style="font-size:15px">I keep writing generic GS-II points and scoring 6–7. Constitutional provisions first, then a recent GST Council example, then the Finance Commission as corrective?</p>
<div class="tags"><span>#gs2</span><span>#federalism</span><span>#answer-writing</span></div>
<div class="qfoot"><span class="byline"><span class="avatar sm">PM</span><b>Priya Mehta</b><span>· Jan 14, 2026</span></span>
<span class="metrics"><span>▲ 48</span><span>▣ 12 answers</span><span>◔ 31 comments</span></span></div></section>
<div style="height:14px"></div><section class="detail">
<div class="answer"><div class="anshead"><span class="avatar sm">PM</span><b>Priya Mehta</b><span class="mono">· Jan 15, 2026</span>
<span class="end" style="margin-left:auto"><span class="metrics"><span>▲ 212</span><span>▼</span></span></span></div>
<p><b>Ordinary law</b> is made under the relevant legislative entry (Article 246 with the Seventh Schedule) and needs a simple majority. <b>Article 368</b> amendments change the Constitution itself and need the special majority in each House.</p>
<p style="color:var(--muted-foreground)"><span class="mono" style="font-size:12px">◔ 18 comments</span> · “Add Minerva Mills as the closing limit…” — Rohan Khanna</p></div>
<div class="answer"><div class="anshead"><span class="avatar sm alt">RK</span><b>Rohan Khanna</b><span class="mono">· Jan 15, 2026</span>
<span class="end" style="margin-left:auto"><span class="metrics"><span>▲ 96</span><span>▼</span></span></span></div>
<p>Short version for prelims: 368 = special majority + assent + basic-structure review. Ordinary law = entry + simple majority + Part III review.</p></div>
<div class="btnrow"><button class="btn outline">Your Answer</button><button class="btn primary">Give Answer</button></div>
<p class="panelsub">EXPANDED STATE SHOWS ANSWERFORMTA (RICH TEXT) + POST BUTTON · “No answers yet. Be the first to answer!” WHEN EMPTY</p>
</section></div></main>""" + footer()
    page("editorial-question-detail.html", "Question detail (/question/[questionId]) — CURRENT", "scope-ed", b, ("/question/[questionId] · current screen", "A Editorial"))

def ed_ask():
    b = topbar("ask") + f"""<main class="shell" style="max-width:760px"><div style="padding-top:22px">
{listhead("?", "Ask Question")}
<p class="lede" style="text-align:center;margin:8px auto 20px">Share your question with the community and get expert answers</p>
{cnote("app/ask-question/page.tsx + components/Forms/AskQuestionFormTA.tsx: single form only — Question (title), Question Description (rich-text editor; text, media, table or code required), Subject, TagsInput, Submit. No guidelines rail or similar-questions rail today — see future-ask-question.")}
<section class="card">
<label class="field"><span>Question</span><input value="Difference between Article 368 and ordinary law?" placeholder="Enter your question"></label>
<label class="field"><span>Question Description</span><textarea rows="6">I have read the basic-structure chapter twice but…

My attempt: an amendment changes the Constitution; an ordinary law does not. Where does the 42nd Amendment fit?</textarea></label>
<label class="field"><span>Subject</span><select><option>Indian Polity</option><option>Modern History</option><option>Geography</option><option>Economy</option></select></label>
<label class="field"><span>Tags</span><input value="gs2, constitution, article-368" placeholder="Add tags…"></label>
<div class="btnrow"><button class="btn primary">Submit</button></div></section></div></main>""" + footer()
    page("editorial-ask-question.html", "Ask a question (/ask-question) — CURRENT", "scope-ed", b, ("/ask-question · current screen", "A Editorial"))

def ed_community():
    b = topbar("community") + f"""<main class="shell" style="max-width:880px"><div style="padding-top:22px">
{listhead("👥", "Community(2)")}
{cnote("app/community/page.tsx: heading “Community(n)”, SearchBar, HomePagination, SortFilter (users: Most Questions/Answers/Comments/Subjects/Tags), then UserCard list — avatar + name, first question (+N more), up to 3 subject chips, up to 3 tag chips, email + counts footer. Card click → /profile/[userId]. No study circles today — see future-community-circles.")}
<div style="display:flex;flex-direction:column;gap:18px;align-items:center">
{searchsort(sort_options=("Most Questions", "Most Answers", "Most Comments", "Most Subjects", "Most Tags"))}
<div style="width:100%">{USER1}{USER2}</div></div></div></main>""" + footer()
    page("editorial-community.html", "Community (/community) — CURRENT (user list)", "scope-ed", b, ("/community · current screen", "A Editorial"))

def ed_conversations():
    b = topbar("conversation") + f"""<main class="shell" style="max-width:880px"><div style="padding-top:22px">
{listhead("👥", "Community(2)")}
{cnote("app/conversation/page.tsx is a second user list, not an inbox: same heading “Community(n)” (signed-in user excluded), SearchBar, pagination, SortFilter (users), UserCards with isConversation — card click opens the 1-to-1 DM at /conversation/[conversationId]. There is no thread/inbox list today — see future-conversations-inbox.")}
<div style="display:flex;flex-direction:column;gap:18px;align-items:center">
{searchsort(sort_options=("Most Questions", "Most Answers", "Most Comments", "Most Subjects", "Most Tags"))}
<div style="width:100%">{USER1}{USER2}</div>
<p class="panelsub">CARD CLICK (CONVERSATION MODE) → /conversation/&lt;yourId&gt;::&lt;theirId&gt; · 1-TO-1 DM</p></div></div></main>""" + footer()
    page("editorial-conversation.html", "Conversations (/conversation) — CURRENT (user list)", "scope-ed", b, ("/conversation · current screen", "A Editorial"))

def ed_conversation_detail():
    b = topbar("conversation") + f"""<main class="shell" style="max-width:760px"><div style="padding-top:22px">
{cnote("app/conversation/[conversationId]/page.tsx + components/conversations/Chat.tsx: 1-to-1 direct message with one receiver (header shows receiver full name + “Grow together”), “Load Previous Messages” (paginated, 5 at a time), sender/receiver bubbles with copy + reactions, composer “Type your message…” + Send. Group conversation from ARY-180 is kept as future-group-conversation.")}
<section class="card"><div class="anshead"><span class="avatar sm">RK</span><b>Rohan Khanna</b><span class="mono">· Grow together</span>
<span class="end" style="margin-left:auto"><button class="btn outline">Load Previous Messages</button></span></div>
<div class="thread" style="margin-top:12px;max-width:none">
<div class="bubble"><span class="who">ROHAN KHANNA</span>Hello! Try one of these messages to get started — shared my geography diagram sheet here.</div>
<div class="bubble me"><span class="who">YOU</span>Thanks — reviewing it with the subtropical jet note tonight.</div>
<div class="bubble"><span class="who">ROHAN KHANNA</span>Page 2 has the western-disturbance rainfall split. Tell me if the diagram labels are readable.</div>
</div><div class="composer" style="max-width:none"><input placeholder="Type your message..." aria-label="Message"><button class="btn primary">Send ↑</button></div></section></div></main>""" + footer()
    page("editorial-conversation-detail.html", "Conversation detail (/conversation/[conversationId]) — CURRENT (1-to-1 DM)", "scope-ed", b, ("/conversation/[conversationId] · current screen", "A Editorial"))

def ed_chat():
    b = topbar("chat") + f"""<main class="shell"><div style="padding-top:22px">
{cnote("app/chat/page.tsx: Aceternity sidebar of persisted chat tabs (“New Chat”, “Fetch More”, tab list from /api/chat/getAllTabs), messages with collapsible reasoning (“Thinking…”), copy action, SelectModelForm (shared model list), textarea composer with Send / Stop. Shown here as sidebar + main column, as in the app.")}
<div class="grid2" style="grid-template-columns:240px 1fr;align-items:start">
<aside class="panel"><div class="btnrow" style="margin-top:0"><button class="btn primary" style="flex:1;justify-content:center">+ New Chat</button></div>
<ul class="list"><li><span><b>New Chat Tab</b><br><small style="color:var(--muted-foreground)">Basic structure outline</small></span></li>
<li><span>GS-III inflation points</span></li><li><span>Map practice plan</span></li></ul>
<div class="btnrow"><button class="btn outline">+ Fetch More</button></div></aside>
<section class="card"><div class="anshead"><span class="kicker" style="margin:0">Assistant chat</span>
<span class="end" style="margin-left:auto"><select aria-label="Model"><option>TNG: DeepSeek R1T2 Chimera (free)</option><option>Google: Gemini 2.5 Pro</option><option>xAI: Grok 4 Fast (free)</option></select></span></div>
<div class="thread" style="max-width:none;margin-top:10px">
<div class="bubble me"><span class="who">YOU</span>Give me a 5-point outline for “basic structure protects federalism” with cases.</div>
<div class="bubble"><span class="who">ASSISTANT · THINKING… ▾</span><b>Outline:</b> (1) <i>Kesavananda</i>; (2) <i>S.R. Bommai</i> — federalism as basic feature; (3) Art. 368 proviso ratification; (4) <i>Minerva Mills</i>; (5) conclusion.<br><span style="color:var(--muted-foreground);font-size:12.5px">⧉ Copy</span></div>
<div class="bubble me"><span class="who">YOU</span>Turn point 3 into a mains-ready paragraph.</div></div>
<div class="composer" style="max-width:none"><input placeholder="Message…" aria-label="Chat message"><button class="btn primary">Send ↑</button><button class="btn ghost">Stop</button></div></section></div></div></main>""" + footer()
    page("editorial-chat.html", "Chat (/chat) — CURRENT (chat tabs + assistant)", "scope-ed", b, ("/chat · current screen", "A Editorial"))

def ed_chatbot():
    b = topbar("chat") + f"""<main class="shell" style="max-width:820px"><div style="padding-top:22px">
{listhead("✦", "Chatbot")}
{cnote("app/chatbot/page.tsx (ChatBotDemo): standalone demo route — ai-elements Conversation with sources/reasoning blocks and copy/refresh actions, PromptInput with attachments, model select (models imported from app/chat), web-search toggle and submit. It is not a docked panel next to question pages — see future-chatbot-panel.")}
<section class="card"><div class="thread" style="max-width:none">
<div class="bubble"><span class="who">ASSISTANT · REASONING ▾</span>Your conclusion restates the intro. Swap in a forward pointer tied to GST Council practice…<br><span style="color:var(--muted-foreground);font-size:12.5px">Sources: Article 279A · 101st Amendment</span></div>
<div class="bubble me"><span class="who">YOU</span>Is the conclusion too generic? [paragraph pasted]</div>
<div class="bubble"><span class="who">ASSISTANT</span>Yes — restructure it as: intro hook → provisions → one GST dispute → Finance Commission corrective.<br><span style="color:var(--muted-foreground);font-size:12.5px">⧉ Copy · ↻ Refresh</span></div></div>
<div class="composer" style="max-width:none"><button class="btn ghost" title="Add attachments">＋</button><input placeholder="Message the assistant…" aria-label="Chatbot message"><button class="btn ghost">🌐 Web search</button><select aria-label="Model"><option>Gemini 2.5 Pro</option><option>Grok 4 Fast (free)</option></select><button class="btn primary">Submit ↑</button></div></section></div></main>""" + footer()
    page("editorial-chatbot.html", "Chatbot (/chatbot) — CURRENT (demo route)", "scope-ed", b, ("/chatbot · current screen", "A Editorial"))

def ed_subjects():
    b = topbar("") + f"""<main class="shell" style="max-width:880px"><div style="padding-top:22px">
{listhead("▤", 'Questions in subject = "Indian Polity"(2)')}
{cnote("app/subjects/page.tsx is a filtered question list, not subject shelves: heading shows the ?subject= value + count, then SearchBar, HomePagination (?subject=), SortFilter, QuestionCards. Reached by clicking a subject chip anywhere. Shelves landing kept as future-subjects-shelves.")}
<div style="display:flex;flex-direction:column;gap:18px;align-items:center">{searchsort()}{QCC1}{QC2}</div></div></main>""" + footer()
    page("editorial-subjects.html", "Subjects (/subjects) — CURRENT (questions in subject)", "scope-ed", b, ("/subjects · current screen", "A Editorial"))

def ed_tags():
    b = topbar("") + f"""<main class="shell" style="max-width:880px"><div style="padding-top:22px">
{listhead("#", 'Questions tagged with "#gs2"(2)')}
{cnote("app/tags/page.tsx is a filtered question list, not tag cards: heading shows the ?tag= value + count, then SearchBar, HomePagination (?tag=), SortFilter, QuestionCards. Reached by clicking a tag chip anywhere. Tag-cards landing kept as future-tags-cards.")}
<div style="display:flex;flex-direction:column;gap:18px;align-items:center">{searchsort()}{QCC1}{QCC3}</div></div></main>""" + footer()
    page("editorial-tags.html", "Tags (/tags) — CURRENT (questions with tag)", "scope-ed", b, ("/tags · current screen", "A Editorial"))

def ed_popular_subjects():
    b = topbar("popular-subjects") + f"""<main class="shell" style="max-width:880px"><div style="padding-top:22px">
{listhead("▤", "Popular Subjects(3)")}
{cnote("app/popular-subjects/page.tsx: heading + count, SearchBar, HomePagination, SortFilter (subjects), then PopularCard list — subject name, first question (+N more), questions/answers/comments metrics, tag chips linking to /tags. No ranked 01–05 table or Follow buttons today — see future-popular-subjects-ranked.")}
<div style="display:flex;flex-direction:column;gap:18px;align-items:center">
{searchsort(sort_options=("Most Questions", "Most Answers", "Most Comments", "Most Tags"))}
<div style="width:100%">
{popularcard("Indian Polity", "How should I structure a mains answer on cooperative federalism?", 30, (1204, 6310, 2105), ["#gs2", "#federalism", "#constitution"], "subject")}
{popularcard("Geography", "Western disturbances vs tropical cyclones — one diagram?", 18, (873, 3377, 1102), ["#prelims", "#diagrams"], "subject")}
</div></div></div></main>""" + footer()
    page("editorial-popular-subjects.html", "Popular subjects (/popular-subjects) — CURRENT", "scope-ed", b, ("/popular-subjects · current screen", "A Editorial"))

def ed_popular_tags():
    b = topbar("popular-tags") + f"""<main class="shell" style="max-width:880px"><div style="padding-top:22px">
{listhead("#", "Popular Tags(3)")}
{cnote("app/popular-tags/page.tsx: heading + count, SearchBar, HomePagination, SortFilter (tags), then PopularCard list — tag name, first question (+N more), questions/answers/comments metrics, subject chips linking to /subjects. No ranked table or Follow buttons today — see future-popular-tags-ranked.")}
<div style="display:flex;flex-direction:column;gap:18px;align-items:center">
{searchsort(sort_options=("Most Questions", "Most Answers", "Most Comments", "Most Subjects"))}
<div style="width:100%">
{popularcard("#prelims", "Statement-based elimination drills — best method?", 44, (1517, 7204, 2610), ["Indian Polity", "Geography"], "tag")}
{popularcard("#gs2", "Governance + polity mains threads — daily prompt?", 21, (842, 3910, 1408), ["Indian Polity"], "tag")}
</div></div></div></main>""" + footer()
    page("editorial-popular-tags.html", "Popular tags (/popular-tags) — CURRENT", "scope-ed", b, ("/popular-tags · current screen", "A Editorial"))

def ed_saved():
    b = topbar("saved") + f"""<main class="shell" style="max-width:880px"><div style="padding-top:22px">
{listhead("🔖", "Saved Questions(2)")}
{cnote("app/saved/page.tsx: heading “Saved Questions(n)”, SearchBar, HomePagination, SubjectFilter, SortFilter (saved type: Latest(saved) / Earliest(saved) / Latest(created) / Most Votes…), then QuestionCards. No per-subject count tabs today — see future-saved-tabs.")}
<div style="display:flex;flex-direction:column;gap:18px;align-items:center">
{searchsort(sort_options=("Latest (saved)", "Earliest (saved)", "Latest (created)", "Most Votes", "Most Answers"))}
{subjectchips()}
<div style="width:100%">{QCC1}{QC2}</div></div></div></main>""" + footer()
    page("editorial-saved.html", "Saved (/saved) — CURRENT", "scope-ed", b, ("/saved · current screen", "A Editorial"))

def ed_profile():
    b = topbar("") + profile_body("PM", "Priya Mehta",
        "components/Profile/Profile.tsx (used by /profile/[profileId] and /dashboard): avatar + full name, “Overview of your activity and engagement”, six MetricCards (Questions, Answers, Comments, Upvotes, Downvotes, Net Votes), Top Subjects / Top Tags chip cards with counts, Recent Questions / Answers / Comments lists, and two “Coming soon” chart placeholders (Activity by Month, Engagement Breakdown). No Follow/Message buttons, reputation or streak today — see future-profile-social. Sample values illustrative.") + footer()
    page("editorial-profile.html", "Profile (/profile/[profileId]) — CURRENT (mirrors Profile.tsx)", "scope-ed", b, ("/profile/[profileId] · current screen", "A Editorial"))

def ed_dashboard():
    b = topbar("dashboard") + profile_body("AS", "Aryan Srivastava",
        "app/dashboard/page.tsx renders only &lt;Profile /&gt; (components/Profile/Profile.tsx, signed-in user, no props) — so /dashboard today IS the Profile screen above. The separate stats dashboard from ARY-180 (days-to-prelims, streak, weekly plan) is kept as future-dashboard-stats.") + footer()
    page("editorial-dashboard.html", "Dashboard (/dashboard) — CURRENT (= Profile)", "scope-ed", b, ("/dashboard · current screen", "A Editorial"))

def ed_settings():
    b = topbar("") + f"""<main class="shell" style="max-width:760px"><div style="padding-top:22px">
{cnote("app/settings/page.tsx currently returns only &lt;div&gt;page&lt;/div&gt; — there is no settings UI, sidebar or toggles in the app today. What you see below is the honest current screen (shared navbar/footer chrome from app/layout.tsx + the stub). The full Settings design from ARY-180 is kept as future-settings.")}
<div class="stubbox" style="min-height:220px"><div><div style="font-family:var(--font-display);font-size:44px">page</div>
<p class="panelsub" style="margin-top:8px">APP/SETTINGS/PAGE.TSX → RETURN (&lt;DIV&gt;PAGE&lt;/DIV&gt;)</p></div></div>
</div></main>""" + footer()
    page("editorial-settings.html", "Settings (/settings) — CURRENT (stub)", "scope-ed", b, ("/settings · current screen (stub)", "A Editorial"))

def _generator_body(route, note):
    return topbar("practice") + f"""<main class="shell" style="max-width:820px"><div style="padding-top:22px">
{listhead("🧠", "AI Test Generator")}
{cnote(note)}
<section class="card" style="margin-top:16px">
<p class="field" style="margin-bottom:4px"><span>Select Subject</span></p>
<label class="field"><select><option>Indian Polity</option><option>Modern History</option><option>Geography</option><option>Economy</option></select></label>
<p class="field" style="margin-bottom:4px"><span>Select Model</span></p>
<label class="field"><select><option>TNG: DeepSeek R1T2 Chimera (free)</option><option>Google: Gemini 2.5 Pro</option><option>xAI: Grok 4 Fast (free)</option><option>NVIDIA: Nemotron Nano 9B V2 (free)</option><option>Z.AI: GLM 4.5 Air (free)</option></select></label>
<div class="btnrow"><button class="btn outline">Generate Test Questions</button><span class="panelsub" style="align-self:center">GENERATING… WHILE STREAMING</span></div>
<p class="panelsub">STEP 1 — BEFORE GENERATION (SUBJECT + MODEL SELECTS, GENERATE BUTTON)</p></section>
<section class="card" style="margin-top:14px">
<p class="kicker">Generated Questions</p>
<div class="opt"><span class="k">1</span><span>Which of the following are NOT deemed amendments under Article 368?</span></div>
<div class="opt"><span class="k">2</span><span>Consider the GST Council voting weights. Which statements are correct?</span></div>
<p class="panelsub">STEP 2 — AFTER GENERATION (STREAMED QUESTIONS, THEN ANSWER TEXTAREAS)</p>
<h3 style="margin-top:16px;text-align:center">Your Answers</h3>
<label class="field"><span>Answer 1</span><textarea rows="2" placeholder="Enter your answer 1"></textarea></label>
<label class="field"><span>Answer 2</span><textarea rows="2" placeholder="Enter your answer 2"></textarea></label>
<label class="field"><span>Answer 3</span><textarea rows="2" placeholder="Enter your answer 3"></textarea></label>
<label class="field"><span>Answer 4</span><textarea rows="2" placeholder="Enter your answer 4"></textarea></label>
<label class="field"><span>Answer 5</span><textarea rows="2" placeholder="Enter your answer 5"></textarea></label>
<div class="btnrow"><button class="btn outline">Submit</button></div>
<p class="panelsub">GIVEANSWERSFORM — 5 TEXT ANSWERS (MAX 500 CHARS EACH) → SUBMIT GENERATES AI REVIEW</p></section>
</div></main>""" + footer()

def ar_test():
    b = _generator_body("/test",
        "app/test/page.tsx: “AI Test Generator” — SelectSubjectForTest + SelectModelForm, “Generate Test Questions” streams 5 questions (useChat), then GiveAnswersForm collects 5 text answers and submits for an AI review. There is no timer, MCQ options or question palette today — the timed runner is kept as future-test-runner.")
    page("arena-test.html", "Test (/test) — CURRENT (AI Test Generator)", "scope-ar", b, ("/test · current screen", "Arena accent"))

def ar_ai_test():
    b = _generator_body("/aiTest",
        "app/aiTest/page.tsx is a near-identical copy of the /test generator: same “AI Test Generator” heading, subject/model selects, 5 streamed questions, 5 text answers, AI review on submit. ARY-180's extra fields (question count, difficulty, error-log focus) are kept as future-ai-test-generator-enhanced.")
    page("arena-ai-test.html", "AI Test (/aiTest) — CURRENT (AI Test Generator)", "scope-ar", b, ("/aiTest · current screen", "Arena accent"))

def _viewer_body(route, title, note, answers_available=True):
    ans = """<div class="opt"><span class="k">A1</span><span><b>Answer 1:</b> Laws under Articles 2–4 and 169 are not deemed amendments under Article 368…</span></div>
<div class="opt"><span class="k">A2</span><span><b>Answer 2:</b> Union weight 1/3, States 2/3; decision needs 3/4 majority…</span></div>""" if answers_available else '<p class="panelnote">Answers not available</p>'
    return topbar("practice") + f"""<main class="shell" style="max-width:820px"><div style="padding-top:22px">
{listhead("🧠", "AI Test Viewer")}
{cnote(note)}
<div class="btnrow"><button class="btn outline">Generate New Test</button></div>
<section class="card" style="margin-bottom:14px"><h3 style="text-align:center">Test Questions</h3>
<div class="answer"><p>1. Which of the following are NOT deemed amendments under Article 368?<br>2. Consider the GST Council voting weights. Which statements are correct?</p></div></section>
<section class="card" style="margin-bottom:14px"><h3 style="text-align:center">Your Answers</h3>{ans}</section>
<section class="card"><h3 style="text-align:center">AI Review</h3>
<div class="answer"><p>Your answers correctly identify the Article 368 exceptions. On GST Council voting, revisit the weighted-majority rule — see the review note above. <span style="color:var(--muted-foreground)">(AI-generated review text, rendered markdown)</span></p></div></section>
</div></main>""" + footer()

def ar_test_view():
    b = _viewer_body("/test/view", "AI Test Viewer",
        "app/test/view/page.tsx: “AI Test Viewer” — subject/model/date meta, then three stacked sections: Test Questions (rendered markdown), Your Answers (or “Answers not available”), AI Review. “Generate New Test” button. No score, rank or scoreboard today — see future-test-result-scoreboard.")
    page("arena-test-view.html", "Test view (/test/view) — CURRENT (AI Test Viewer)", "scope-ar", b, ("/test/view · current screen", "Arena accent"))

def ar_ai_test_view():
    b = _viewer_body("/aiTest/view", "AI Test Viewer",
        "app/aiTest/view/page.tsx: same “AI Test Viewer” as /test/view (fetched via /api/test/getTestById?testId=) — Test Questions, Your Answers, AI Review sections + “Generate New Test”. No score/time/rank stats today — see future-ai-test-view-scoreboard.")
    page("arena-ai-test-view.html", "AI Test view (/aiTest/view) — CURRENT (AI Test Viewer)", "scope-ar", b, ("/aiTest/view · current screen", "Arena accent"))

def ar_practice():
    b = topbar("practice") + f"""<main class="shell" style="max-width:760px"><div style="padding-top:22px">
{cnote("app/practice/page.tsx is a developer demo, not a practice hub: it holds propA/propB/propC state, renders &lt;TestComponent propA propB /&gt; (components/test/TestComponen.tsx prints “TestComponent {propA} {propB}”), and one Button that increments propC — which is not passed to the test component. No streak, accuracy, rank or sprints exist here — see future-practice-hub.")}
<div class="stubbox" style="min-height:260px"><div style="text-align:center">
<div style="font-size:18px;margin-bottom:18px">TestComponent&nbsp;&nbsp;</div>
<button class="btn outline">Change The prop which is not passed to the test component</button>
<p class="panelsub" style="margin-top:14px">CENTERED COLUMN · MIN-H-SCREEN · LIVE STATE DEMO ONLY</p></div></div>
</div></main>""" + footer()
    page("arena-practice.html", "Practice (/practice) — CURRENT (dev demo)", "scope-ar", b, ("/practice · current screen (dev demo)", "Arena accent"))

def testcard(title, preview, subject, model, date, n):
    return (f'<article class="qcard"><div class="anshead"><span class="subj">AI Generated Test</span>'
            f'<span class="mono" style="margin-left:auto;font-size:12px;color:var(--muted-foreground)">{date}</span></div>'
            f'<h3 style="font-size:18px">{title}</h3>'
            f'<p class="excerpt" style="margin-bottom:6px"><b style="color:var(--foreground)">Questions Preview:</b><br>{preview}<br>'
            f'<span style="font-size:12.5px">+{n} more questions...</span></p>'
            f'<div class="tags"><span>{subject}</span></div>'
            f'<div class="qfoot"><span class="byline">🤖 AI Generated</span>'
            f'<span class="metrics"><span>Model: {model}</span></span></div></article>')

def ar_all_tests():
    b = topbar("tests") + f"""<main class="shell" style="max-width:880px"><div style="padding-top:22px">
{listhead("🏠", "All Tests")}
{cnote("app/allTests/page.tsx: heading “All Tests”, SearchBar only (HomePagination / SubjectFilter / SortFilter are commented out in code), then TestCard list of the signed-in user's generated tests — “AI Generated Test”, Questions Preview, subject chip, model + created date footer. Click → /test/view?testId=. No mocks, registration or retake buttons today — see future-all-tests-enhanced.")}
<div style="display:flex;flex-direction:column;gap:18px;align-items:center">
<label class="searchbox" style="margin:0 auto;width:min(540px,100%);flex:none"><span>⌕</span><input placeholder="Search questions, tags, or subjects..." aria-label="Search"></label>
<div style="width:100%">
{testcard("Polity — amendment procedure", "1. Which are NOT deemed amendments under Article 368?", "Indian Polity", "Gemini 2.5 Pro", "Jan 15, 2026", 3)}
{testcard("Economy — monetary policy", "1. RBI MPC mandate under the 2016 amendment?", "Economy", "DeepSeek R1T2 Chimera", "Jan 12, 2026", 3)}
</div></div></div></main>""" + footer()
    page("arena-all-tests.html", "All Tests (/allTests) — CURRENT (TestCard list)", "scope-ar", b, ("/allTests · current screen", "Arena accent"))

def chrome(scope_class, which):
    label = "Editorial (reading)" if which == "ed" else "Arena accent (practice)"
    body = topbar("home") + f"""<main class="shell" style="max-width:880px"><div style="padding-top:22px">
{cnote(f"Real shared chrome (app/layout.tsx, every route): ScrollNavigationMenu navbar — {', '.join(t for t, _ in REAL_NAV)} — plus centered main column and Footerdemo footer. There is no app sidebar except inside /chat (chat-tabs rail). This page shows the navbar, footer, and the real card components (QuestionCard, UserCard, TestCard, PopularCard) in the {label} skin.")}
<div style="display:flex;flex-direction:column;gap:18px">
<section class="card"><h3>QuestionCard</h3>{QCC1}</section>
<section class="card"><h3>UserCard</h3>{USER2}</section>
<section class="card"><h3>TestCard</h3>{testcard("Polity — amendment procedure", "1. Which are NOT deemed amendments under Article 368?", "Indian Polity", "Gemini 2.5 Pro", "Jan 15, 2026", 3)}</section>
<section class="card"><h3>PopularCard</h3>{popularcard("Indian Polity", "How should I structure a mains answer on cooperative federalism?", 30, (1204, 6310, 2105), ["#gs2"], "subject")}</section>
<section class="card"><h3>UI primitives</h3>
<div class="btnrow"><button class="btn primary">Submit</button><button class="btn outline">Generate Test Questions</button><button class="btn ghost">Cancel</button><button class="btn danger">Delete</button></div>
<div class="tags"><span class="tagchip">#gs2</span><span class="subj">Indian Polity</span></div>
<label class="field"><span>Search / input</span><input value="Article 368 vs ordinary law?"></label>
<div class="alerts"><p class="alert ok">✓ Answer posted.</p><p class="alert err">✕ Title is required.</p></div>
<div class="pager"><button class="on">1</button><button>2</button><button>3</button></div></section></div></div></main>""" + footer()
    page(f"shared-chrome-{which}.html", f"Shared chrome (current) — {label}", scope_class, body, ("/ (all routes) · current chrome", label))

def transition():
    mini1 = """<p class="mini-k" style="color:var(--flag)">1 · Home · Editorial (current)</p>
<p class="mini-t" style="font-family:var(--font-display);font-weight:650">Home(3)</p>
<p class="mini-p">SearchBar, pagination, subject chips, sort, QuestionCards. “Latest questions” feed.</p>
<span class="metrics"><span>▲ 48</span><span>▣ 12 answers</span></span>"""
    mini2 = """<p class="mini-k" style="color:var(--primary)">2 · /test · Arena accent (current)</p>
<p class="mini-t" style="font-family:var(--font-display);font-weight:650">AI Test Generator</p>
<p class="mini-p">Select Subject + Select Model, then “Generate Test Questions”. Same page, same fonts — blue accent only.</p>
<span class="metrics"><span>5 questions</span><span>5 answers</span></span>"""
    mini3 = """<p class="mini-k" style="color:var(--primary)">3 · /test/view · Arena accent (current)</p>
<p class="mini-t" style="font-family:var(--font-display);font-weight:650">AI Test Viewer</p>
<p class="mini-p">Test Questions → Your Answers → AI Review. No score/rank in current code (scoreboard = future concept).</p>
<span class="metrics"><span>AI Review</span></span>"""
    mini4 = """<p class="mini-k" style="color:var(--flag)">4 · Home again · Editorial</p>
<p class="mini-t" style="font-family:var(--font-display);font-weight:650">Back to the paper.</p>
<p class="mini-p">Same topbar, same mark, same avatar, same page. Blue accent simply switches off.</p>
<span class="metrics"><span>Saved Questions</span></span>"""
    def frame(inner, fh):
        return f'<div class="frame"><div class="fh">{fh}</div><div class="fb">{inner}</div></div>'
    body = f"""<div style="max-width:1240px;margin:0 auto;padding:26px 24px 10px">
<p class="kicker" style="color:var(--primary)">Mix boundary · shared foundation · current screens only</p>
<h1 style="font-family:var(--font-display);font-size:38px;margin:0 0 10px;letter-spacing:-.02em">One app, one page — blue only while you generate a test.</h1>
<p style="color:var(--muted-foreground);font-size:16px;line-height:1.6;max-width:78ch;margin:0 0 6px">Audited flow (ARY-181): Home → /test AI Test Generator → /test/view AI Test Viewer → Home. One shared Editorial foundation everywhere; Arena is only an accent inside practice content. Volt lime appears only in the kept future concepts (runner/result scoreboard) — current screens have no score, streak or rank.</p></div>
<div class="frames" style="max-width:1240px;margin:14px auto 0;padding:0 24px">
<div class="scope-ed scopewrap">{frame(mini1, "1 · / Home — Editorial")}</div><div class="arrow">→</div>
<div class="scope-ar scopewrap">{frame(mini2, "2 · /test — Arena accent")}</div><div class="arrow">→</div>
<div class="scope-ar scopewrap">{frame(mini3, "3 · /test/view — Arena accent")}</div><div class="arrow">→</div>
<div class="scope-ed scopewrap">{frame(mini4, "4 · / Home — Editorial")}</div></div>
<div style="max-width:1240px;margin:0 auto;padding:16px 24px 30px"><div class="grid3">
<div class="card"><p class="kicker">Stays the same</p><p class="excerpt" style="margin:0">Navbar + footer, mark, avatar, fonts (body + display), radii, background.</p></div>
<div class="card"><p class="kicker">Accent only, in practice content</p><p class="excerpt" style="margin:0">Primary turns electric blue for generator/viewer actions. Chrome tokens never change.</p></div>
<div class="card"><p class="kicker">Not in current screens</p><p class="excerpt" style="margin:0">Volt lime scores/streaks/ranks and the timed runner live only in future-concepts/.</p></div></div></div>"""
    html = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Transition — current flow Home → Test → Viewer → Home</title><link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>{FONTS}<style>{CSS}</style></head>
<body><div class="scope-ed" style="background:var(--background)">{body}
<div class="scopefoot"><span>Home → /test → /test/view → Home (current screens)</span><span>Shared foundation · Arena accent only · light/dark via toggle</span></div></div>{THEME_JS}</body></html>"""
    (OUT / "transition.html").write_text(html, encoding="utf-8")
    print("wrote transition.html")

CURRENT_SCREENS = [
    ("Home", "/", "A Editorial", "editorial-home.html"),
    ("Questions (search results)", "/questions", "A Editorial", "editorial-questions.html"),
    ("Question detail", "/question/[questionId]", "A Editorial", "editorial-question-detail.html"),
    ("Ask a question", "/ask-question", "A Editorial", "editorial-ask-question.html"),
    ("Community (user list)", "/community", "A Editorial", "editorial-community.html"),
    ("Conversations (user list → DM)", "/conversation", "A Editorial", "editorial-conversation.html"),
    ("Conversation detail (1-to-1 DM)", "/conversation/[conversationId]", "A Editorial", "editorial-conversation-detail.html"),
    ("Chat (chat tabs + assistant)", "/chat", "A Editorial", "editorial-chat.html"),
    ("Chatbot (demo)", "/chatbot", "A Editorial", "editorial-chatbot.html"),
    ("Subjects (questions in subject)", "/subjects", "A Editorial", "editorial-subjects.html"),
    ("Tags (questions with tag)", "/tags", "A Editorial", "editorial-tags.html"),
    ("Popular subjects", "/popular-subjects", "A Editorial", "editorial-popular-subjects.html"),
    ("Popular tags", "/popular-tags", "A Editorial", "editorial-popular-tags.html"),
    ("Saved", "/saved", "A Editorial", "editorial-saved.html"),
    ("Profile", "/profile/[profileId]", "A Editorial", "editorial-profile.html"),
    ("Settings (stub today)", "/settings", "A Editorial", "editorial-settings.html"),
    ("Dashboard (= Profile today)", "/dashboard", "A Editorial", "editorial-dashboard.html"),
    ("Practice (dev demo today)", "/practice", "Arena accent", "arena-practice.html"),
    ("Test — AI Test Generator", "/test", "Arena accent", "arena-test.html"),
    ("Test view — AI Test Viewer", "/test/view", "Arena accent", "arena-test-view.html"),
    ("AI Test — AI Test Generator", "/aiTest", "Arena accent", "arena-ai-test.html"),
    ("AI Test view — AI Test Viewer", "/aiTest/view", "Arena accent", "arena-ai-test-view.html"),
    ("All Tests (TestCard list)", "/allTests", "Arena accent", "arena-all-tests.html"),
]

FUTURES = [
    ("Home masthead + streak/popular rail", "future-home.html"),
    ("Questions extras (chips, tabs, filter rail, answer club)", "future-questions.html"),
    ("Question detail with accepted answer", "future-question-detail.html"),
    ("Ask-question guidelines rail", "future-ask-question.html"),
    ("Community study circles", "future-community-circles.html"),
    ("Conversations inbox (group threads)", "future-conversations-inbox.html"),
    ("Group conversation thread", "future-group-conversation.html"),
    ("Chat assistant (ARY-180 framing)", "future-chat-assistant.html"),
    ("Chatbot docked panel", "future-chatbot-panel.html"),
    ("Subjects shelves landing", "future-subjects-shelves.html"),
    ("Tags cards landing", "future-tags-cards.html"),
    ("Popular subjects ranked + Follow", "future-popular-subjects-ranked.html"),
    ("Popular tags ranked + Follow", "future-popular-tags-ranked.html"),
    ("Saved per-subject count tabs", "future-saved-tabs.html"),
    ("Profile social (Follow/Message/reputation)", "future-profile-social.html"),
    ("Full Settings", "future-settings.html"),
    ("Separate stats Dashboard", "future-dashboard-stats.html"),
    ("Practice hub (streak/accuracy/rank sprints)", "future-practice-hub.html"),
    ("Timed test runner + question palette", "future-test-runner.html"),
    ("Test result scoreboard", "future-test-result-scoreboard.html"),
    ("AI Test generator enhanced (count/difficulty/focus)", "future-ai-test-generator-enhanced.html"),
    ("AI Test view scoreboard", "future-ai-test-view-scoreboard.html"),
    ("All Tests enhanced (mocks/register/retake)", "future-all-tests-enhanced.html"),
]

def index():
    links = "".join(f'<div class="rowline" style="border:0"><span><span class="t">{s}</span><br><span class="s">{r}</span></span>'
                    f'<span class="end"><span class="mono" style="font-size:11px">{sc}</span><a class="btn outline" href="{f}">Open preview</a></span></div>'
                    for s, r, sc, f in CURRENT_SCREENS)
    flinks = "".join(f'<div class="rowline" style="border:0"><span><span class="t">{s}</span></span>'
                     f'<span class="end"><span class="mono" style="font-size:11px">FUTURE CONCEPT</span><a class="btn outline" href="../future-concepts/preview/{f}">Open preview</a></span></div>'
                     for s, f in FUTURES)
    body = topbar("") + f"""<main class="shell"><div class="pagehead"><p class="kicker">Mix design system · audited against the app (ARY-181)</p>
<h1 style="font-size:36px">Current screens first — future concepts kept separate.</h1>
<p class="lede">23 current screens redesigned from the real app/**/page.tsx + components (each page carries a “Current implementation” note). The ARY-180 invented designs are preserved below as future concepts — none of them is a current screen. Sample names/numbers are illustrative only.
 Each page has its own Light/Dark toggle (or add ?theme=dark). Screenshots live in ../screenshots/ (current) and ../future-concepts/screenshots/.</p>
<div class="btnrow"><a class="btn primary" href="transition.html">Current flow: Home → Test → Viewer → Home →</a><a class="btn outline" href="shared-chrome-ed.html">Shared chrome (reading)</a><a class="btn outline" href="shared-chrome-ar.html">Shared chrome (practice accent)</a></div></div>
<section class="card" style="padding:6px 18px"><h3 style="margin:12px 0 6px">Current screens (23 routes)</h3>{links}</section>
<section class="card" style="padding:6px 18px;margin-top:16px"><h3 style="margin:12px 0 6px">Future concepts — not current screens (23)</h3>
<p class="panelnote">Proposed functionality from ARY-180, kept for later development or merging into current screens. See ../future-concepts/README.md.</p>{flinks}</section></main>""" + footer()
    page("index.html", "Index — current screens + future concepts — Mix", "scope-ed", body, ("design-system/screens/preview/", "Mix · ARY-181"))


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    FUTURE_OUT.mkdir(parents=True, exist_ok=True)
    # Future concepts first (ARY-180 bodies preserved verbatim, relabelled future-*)
    fut_ed_home(); fut_ed_questions(); fut_ed_question_detail(); fut_ed_ask(); fut_ed_community(); fut_ed_conversations()
    fut_ed_conversation_detail(); fut_ed_chat(); fut_ed_chatbot(); fut_ed_subjects(); fut_ed_tags(); fut_ed_popular_subjects()
    fut_ed_popular_tags(); fut_ed_saved(); fut_ed_profile(); fut_ed_settings(); fut_ed_dashboard()
    fut_ar_practice(); fut_ar_test(); fut_ar_test_view(); fut_ar_ai_test(); fut_ar_ai_test_view(); fut_ar_all_tests()
    # Current screens (ARY-181, audited)
    ed_home(); ed_questions(); ed_question_detail(); ed_ask(); ed_community(); ed_conversations()
    ed_conversation_detail(); ed_chat(); ed_chatbot(); ed_subjects(); ed_tags(); ed_popular_subjects()
    ed_popular_tags(); ed_saved(); ed_profile(); ed_settings(); ed_dashboard()
    ar_practice(); ar_test(); ar_test_view(); ar_ai_test(); ar_ai_test_view(); ar_all_tests()
    chrome("scope-ed", "ed"); chrome("scope-ar", "ar"); transition(); index()
    print("current:", len(list(OUT.glob('*.html'))), "html | future:", len(list(FUTURE_OUT.glob('*.html'))), "html")
