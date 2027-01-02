# AI Broadsheet: handoff for any new session

Read this first. It is the shared memory between Claude sessions (cloud, this computer, the
AI News project) and Codex. Update it at the end of any session that changes how things run.
Last updated: 31 Oct 2026 (Broadsheet v2 redesign on branch `broadsheet-v2`, PR open, not merged).
Last updated: 30 Nov 2026 (Body Lab added under /labs/body). Earlier: 3 Nov 2026 (fixed five desks, truthful summary labels, editor's book page; before that: newsroom
directives file, morning Canadian AI Brief, Output watch issue).

## AI Research Watch (1 Jan 2027)
- Owner: a recurring series that reads one study or one field account at a time. `/research-watch`, hidden until the first article is signed.
  How to add one: `docs/research-watch.md`. Drafts stay out of this public repository until the editor approves them.

## Section pages: stage, headlines, films (26 Dec 2026)
- Owner: News, Canada and Checked "bombard" the reader; bring back the sideways hero and the films; one design language; a simpler footer; tablet and phone.
- Rebuilt: /news, /canada, /reality-check, /originals, /dispatch, /week, /funding, /government, the front page's first screen and the footer. See "Section pages" in `docs/look.md`.
- /news and /canada no longer read the outside feed: they read the newsroom store (`getDeskNewsroom` for one desk) and answer 503 when it is empty.
- Checks: the end of `scripts/editions-test.ts`.
- **Composed pages (27 Dec 2026).** Owner: "design it like the SND award papers I gave you." Under the stage each section now has one
  composed newspaper page instead of rows (`src/editions/sheet.ts`, `src/sheet.css`), every page has a folio and a page turn, and the
  lead voice was Bodoni Moda; since 1 Jan 2027 it is Literata bold, because the owner turned Bodoni down. Rules and sources: "Composed pages" in `docs/look.md`.
- **One government page (27 Dec 2026).** Owner: "AI Ministry and Government are the same thing, merge them." `/government` holds the minister's
  releases, the rest of Ottawa, provinces, cities and tenders (`src/lib/releases.ts`); a part with nothing in it is left out, and the page says so when
  everything is federal. `/ministry` answers 301 to it, in French too.
- **The floating Keeper button is off the pages (27 Dec 2026).** The owner did not see what it was for, and it covered the text. `/ask`, its code and its menu line stay.
  `KeeperLauncher` is still in `src/components/Keeper.tsx`; `PageShell.tsx` says how to bring it back.
- **Funding (27 Dec 2026).** The large number counts only programs a reader can ask today (`openNow` in `src/lib/funding.ts`). Each program has its own
  `checked` day: change the day only after reading the official page. The regional fund's southern Ontario intake ends 19 January 2027.
- **Fewer pages (28 Dec 2026).** The owner chose five merges. Every old address answers 301, in French too; the route files stay as redirects.
  - `/dispatch` is `/news` (each summary keeps its own `/dispatch/<id>` or `/article/<slug>`).
  - `/podcast` and `/interviews` are parts of `/listen`: our own show first, then interviews, then other podcasts. The feed stays at `/podcast.xml`.
  - `/watch` (other channels' videos) is gone; it leads to `/originals`.
  - `/values` and `/manifesto` are chapters of `/about`; `/open-desk` and `/how-we-use-ai` are chapters of `/standards` ("How we work").
    The words live in `src/lib/about/` and `src/lib/editorial.ts`, the parts in `src/components/about/`. The signed manifesto (v1.0) was moved word for word.
    An address with a `#name` opens the chapter that holds it: AI labels link to `/standards#ai`.
  - `/today` is "60 seconds" in The Brief (`/app?sixty=1`): seven newsroom pieces, 8.5 seconds each, a pause button, no movement for readers who asked for less.

## Labs: the Laboratory, one 3D room with ten games (27 Dec 2026)
- Owner: "the labs should be like a real laboratory and work in beautiful 3D". `/labs/laboratory` (EN and FR), first card on `/labs`.
- The room is a self-contained page: `public/lab-apps/lab3d/` (plain modules, three.js r170, about 6 MB, English, French and
  Turkish). `?bench=wind` opens one bench, `?enter=1` the room, `?light=1` the version without 3D. No network calls beyond its
  own files, no account; progress stays in the browser (`aib-lab...` keys). No live lights: the light is baked into `lmA.webp` and `lmF.webp`.
- Each bench is `g/<id>.js` (panel), `g/<id>.logic.js` (the machine, no browser needed) and `g/<id>3d.js` (its moving parts); the first
  bench is `bead.js`, `brain.js` and the fifth `wind.js`, `seeds.js`. The words are in `text.js`, `stations.js` and each bench.
- The page around it: `src/routes/labs.laboratory.tsx` and `src/lib/laboratory.ts`. Pictures of the benches: `public/labs/laboratory/`.
- Serious and beautiful, never toys, mascots or cartoon icons. Each bench names the game that inspired it; nothing of theirs is copied.
- Test: `scripts/laboratory-test.ts` (texts match, every file is there, the machines do what the benches say).

## The mark (26 Dec 2026)
- Owner: "the b logo next to AI looks meaningless". The gold b no longer stands beside the name. The browser tab, the touch
  icon and the publisher logo are now AI in the nameplate's cells, drawn by `scripts/render-favicon.mjs`.
- The installed app and the iOS and Android apps still wear the gold b. The owner has not decided about those.

## Security basics (26 Dec 2026)
- `src/lib/request-guard.ts` runs around every server answer: size limit, content, framing and permissions headers. Only the
  paths in `FRAMEABLE` may be shown inside another site (teachers open them in Nearpod). A new page for class use goes there.
- Daily AI and voice limits go through `takeDaily` (`src/lib/daily-budget.ts`). A model call that a reader's browser starts
  passes `visitor` to `claudeJson`, so it has a limit per visitor and at most half of the day's budget.
- The newsroom job installs from `scripts/newsroom/package-lock.json`: change a package there with `npm install`, commit both files.
- Tests: `scripts/security-test.ts` (runs through `forms-test.ts`).

## Written from the source itself (26 Dec 2026)
- Owner: "why do we keep taking news from sources like TechCrunch and The Decoder? Let's write our own; if there is no
  photo or video, make one that fits the subject." So the newsroom starts from what a company or a government published
  itself, and newsrooms' reports are the second check.
- `news-sources.ts`: NVIDIA, Apple, Microsoft Source and Meta press rooms added; Microsoft's AI blog feed is dead and
  VentureBeat's stopped in August. Press-release wires (GlobeNewswire, Newswire.ca) are marked `wire` and come last.
- `pick.ts`: official releases of the last 72 hours lead, English and French twins are one story, a newsroom's report of
  the same event joins as a check. A story only newsrooms carry waits until research finds the document behind it.
- One line turns the old behaviour back on: `newsroom/DIRECTIVES.md`, Sources, `other newsrooms: also write`.
  Expect fewer stories on quiet days, and none on some holidays.
- Owner, same day: no reprinted articles, "it must be in our own news language; the structure of other publications can be
  used". The build now follows what agencies, Axios, BetaKit and The Logic share: one-sentence lead, why it matters
  second, details, the other side, what happens next, 200 to 400 words (`SectionKind` in `newsroom-types.ts`, `SHAPE` in
  `roles.ts`). Stories from before keep "What we know, and what we don't".
- Labels follow: "Announced by" instead of "Reported by" when every source is official, and the note under the story says so.
- Pictures: never a misleading photo (owner's rule). A real photo only of the story's own subject, else one of our own
  illustrations: "A picture for every story" in `docs/look.md`. The 37 stock photos are gone. No image model. Looking at
  photos is one extra call, only for the few stories that order one.

## The author's page (26 Dec 2026)
- `/authors`: the invitation to academics, published under their own names. It opened without the editor's book, because
  the owner confirmed The New Cave is in KDP Select, which forbids publishing its text digitally elsewhere.
- The invitation has no form of its own: it opens the reader's email to the editor or goes to `/tips`. The sheet that
  prints the visitor's name works in the browser only. Since 27 Dec 2026 five drawn people carry it by its edges
  (`scripts/authors/carriers.py`), chosen by the owner; arms straight up read as "hands up", so keep the grip.
- This repository is public: never push book text here, not on a branch either. The finished book pages are kept in the
  project's shared folder.

## Moving the newspaper to Cloudflare (25 Dec 2026)
- The site is still hosted by Lovable. A trial copy runs on the owner's Cloudflare account as the Worker
  `aibroadsheet-trial` (workers.dev, kept out of search). It is built from a copy of `main`, so it does not
  follow GitHub by itself.
- Steps, what is still missing and the way back: `docs/cloudflare-move.md`. Switching the domain needs the
  owner's explicit yes.

## Family-safe rule and takedowns (24 Dec 2026)
- Editor: "we do not carry obscene stories", after a TechCrunch piece with a kissing picture led Human stakes.
- To take down another outlet's story: add its id and headline to `src/lib/withdrawn.ts`, then publish. It leaves every
  list and feed in both languages, and its page answers 410.
- `notFamilySafe` in `src/lib/editorial.ts` keeps sexual matter off the news desk, the video desk and out of the newsroom.
  It reads the feed's whole excerpt and labels, also for outlets we show as a headline only. Reporting on harm (laws,
  victims of nude deepfakes) stays, always without the publisher's picture. It reads words, it cannot see a picture.

## Young Lab: four animated games (23 Dec 2026, branch `claude/young-lab-new-games`)
- Owner: "make Young Lab more animated and creative, extend it, adapt what is trending or make our own; schools
  use it". 14 games now. Each new one runs a real, small AI in the page (no server, no accounts, nothing typed or
  drawn is sent, no generated images), so what children see is the thing itself and not an acted-out animation.
  - `doodle-guess` (8 to 12): a network guesses the drawing live and shows the 28 x 28 squares it sees. Classroom
    trend behind it: Google's Quick, Draw!. Ours adds "which part convinced it?" and "fool it".
  - `paper-fleet` (8 to 12): 36 boats learn by trial and error; the class picks the reward and sees it backfire
    (our version of the boat race in OpenAI's "Faulty reward functions", 2016).
  - `word-mixer` (13 to 17): add two words on a real word map (trend: Infinite Craft), then find the habits in it.
  - `from-static` (13 to 17): a picture climbs out of static; copies versus two-tailed fish (after Kamb and Ganguli,
    arXiv 2412.20292).
- Code: engines in `src/lib/young/*.ts` (pure, no React), games in `src/components/young/`, `Stage.tsx` has the shared
  canvas, "Big screen for class" and card-saving pieces. Data files are made by `scripts/young-lab/build-data.py`.
- `scripts/young-lab-test.ts` runs in Production checks: if a change stops a game from doing what its page says, CI fails.
- "Today's class challenge" (`src/lib/young/challenges.ts`) changes once a day by date; no timer, no streak.
- AI or not? now shows what happens inside (fixed path versus learned dots); Teach the machine shows the search and
  the zones changing. Fixed: Chatbot rules crashed when a rule was removed while a test was running.
- **Look (owner, 23 Dec 2026: "the lab section looks very old", "add small, creative micro-interactions"):** /labs opens
  with a working toy (`src/components/labs/PocketGuesser.tsx`) and picture cards that each answer the pointer in their
  own way (`Playground.tsx`): organs swap, photos fan out, a paper boat sails along the path map. White page, flat
  yellow and sky fields, coral for small things, Newsreader heads, pill buttons, no hard shadows; CSS under "Labs,
  bright look". Black sits in between, each time in another shape (owner, same day: "keep the orange, use black in
  between in nice, different ways"): a tab on the drawing pad, one huge "14 games", a heavy double rule over the
  paths, one photo without its colour. Young Lab tones are sun, sky, coral and ink (black, at most one or two a
  page); the pale green is only for "that is right". Same palette as the new front page (Stack).
- Drawings: Quick, Draw! dataset (Google, CC BY 4.0). Word map: GloVe (Stanford, public domain licence). Credits are on the pages.

## Original content (23 Dec 2026, branch `claude/original-content`)
- Working idea, owner asked for more original content: "They said it. Did it happen?" Record the promise, read the
  document itself, say who it touches in Canada, give a date to check again.
- New guides `what-is-an-algorithm` and `ai-activities-for-the-classroom`; 2026 figures in `ai-and-jobs-in-canada`;
  `/week` catch-up edition (30 Nov to 20 Dec).
- `newsroom/DIRECTIVES.md`: max 3 a day, no "the excerpt" or "the sources" in reader text, no awards or opinion
  essays, no events older than 30 days. The 19 Dec temporary target is removed (it ended 21 Dec).
- Ledger drafts OD-0001, OD-0003 and OD-0006 carry evidence read on 23 Dec. They stay drafts until the owner sends
  the reply requests and signs.

## Catch-up target (19 Dec 2026)
- Owner's yes: `newsroom/DIRECTIVES.md` Daily target has `temporary max: 15` `until: 2026-12-22T00:00Z`
  (21 Dec, 7 PM Toronto) to fill the 15-19 Dec gap on the expiring API credit. After that the normal
  `max: 5` applies by itself; delete the two lines any time after. Parsed in `directives.ts`.

## Stuck event guard (19 Dec 2026)
- 15-19 Dec the desk published nothing: one event (`1k0nnvu`) failed without an outcome on every run, was picked
  again each time and used 29 of the 40 daily attempts. `run.ts` now rests an event after `MAX_TRIES_PER_DAY` (2)
  starts in a UTC day (`triesToday` in `attempts.ts`).

## Viral Check (19 Dec 2026, branch `claude/viral-check`)
- `/reality-check`: fast checks on viral AI images, videos and claims. Entries are data in
  `src/content/reality-check/<id>.json` (schema `src/lib/reality-check-schema.ts`, CI
  `scripts/reality-check-test.ts`). Results use the ledger's five Open Desk statuses; "refuted" shows
  as a red FALSE stamp. We name the claim, never the account; copy that calls people liars/frauds fails CI.
- An entry goes live only when a named human editor signs `approvedBy`; `null` = draft, off the site.
  The page, sitemap entry and menu link appear once the first entry is signed.
- House rules apply: no politics or political figures, nothing upsetting, no faces. Front-page slot:
  the front-page redesign thread adds it after merge.

## AI assistants (6 Dec 2026)
- Goal: be found and cited by ChatGPT, Claude, Gemini and Perplexity. `public/robots.txt` names their
  search and training bots (OAI-SearchBot, GPTBot, Claude-SearchBot, ClaudeBot, PerplexityBot,
  Google-Extended…) with the same rules as `*`, and lists the news sitemap. `/llms.txt`
  (`buildLlmsTxt` in `src/lib/feeds.server.ts`) is a Markdown map: key facts, guides, the 30 newest
  newsroom summaries, sections and the glossary. Keep its facts true when the site changes.
- Already in place before this: server-rendered pages, Article/FAQPage/NewsMediaOrganization/
  DefinedTerm JSON-LD, "In 30 seconds" summaries, a full sitemap.

## Newsroom clock (5 Dec 2026)
- GitHub dropped most of the Newsroom's scheduled runs (1–3 a day instead of 48), so many days had no
  news. `.github/workflows/newsroom-clock.yml` now starts `newsroom.yml` every 30 minutes and hands over
  to the next clock every ~5.5 h (its own cron only restarts a broken chain). Stop it from Actions →
  Newsroom clock → Disable. Spending is still capped by DIRECTIVES.md (max 5 a day) and NEWSROOM_DAILY_CAP.
- Desks: headlines over 110 characters are shortened instead of failing; single-outlet paragraphs get
  their [s1] marker back; copy desk 3 rewrites, translator 3 tries. Covers: five new abstract motifs
  (network, circuit, waves, contours, orbit), a topic default, and a required short line under the big word.

## Ground rules from the owner
- Post only from AI Broadsheet's own accounts. Never touch other brands the owner is logged
  into (for example taksim.ca).
- Never ask for or paste secrets in chat. Keys go into GitHub → Settings → Secrets → Actions.
- Don't send the owner's email address to any outside service.
- House rule for news: no stories that could upset people (accusations, crime and courts,
  death and violence, abuse, war and terror, elections). Sensitive but useful stories (health,
  money, security) publish without a human hold. See `scripts/newsroom/upsetting.ts`.
- Every fact comes from a named source; videos list sources on their end card and their page.
  Company statements are shown as claims.
- Red lines: no advertising content, no party politics or political figures, nothing that targets
  anyone, no racism or discrimination, no sexual content, no insults or swearing, nothing that
  mocks a religion, no legal risk. Real people's faces are never shown; quoted lines come only
  from real records. AI use is always disclosed.
- Tone: human-centred AI journalism, neither fear nor hype. Name people's worries plainly, then
  end on what the sources show people can do. Full charter: `src/lib/editorial.ts` and /about#values.
- Spend carefully: no Lovable credits (everything goes through GitHub), ElevenLabs is on the
  Creator plan (narration per episode, shared music and effects), no paid Gemini images, Suno only
  with a paid plan. No buying followers. Posting or archiving on social needs the owner's explicit yes.
- Talk to the owner in Turkish; narration and social captions are in English.

## Decided 25 Oct 2026
- **One working chat:** the Code session on **This computer**, opened in `Desktop\AI NEWS`. It does
  everything: code, videos, the site, and posting through the owner's logged-in Chrome. No API tokens
  are needed for posting that way; tokens (PR #24) are only for fully automatic posting and are parked.
- **Never post or share anything on social media without asking the owner first**, every time.
- Next project to add to the site: the owner's **immersive journalism** work (Unreal), from the
  same computer.

## Broadsheet v2 (31 Oct 2026, branch `broadsheet-v2`, awaiting the owner's review)
- Redesign: Newsreader serif headlines, warm paper, centred masthead + sticky section bar, text-first
  cards (other publishers' photos are off), new front page, desk, story, footer. The owner authorised
  a broad visual change this time; Ink & Gold is still confined to the logo and brand assets.
- Rights: every publisher is headline-and-link by default; TechCrunch allowed in full. See
  `docs/feed-terms.md`. Shared desk snapshot key is now `desk:v2`.
- Editor named everywhere as **Cem (Jack) Guler** (`SITE.editor.name`). Publisher GEN:A Labs links
  to buildgena.ca (footer, /about#ownership, JSON-LD). `SITE.publisher.mailingAddress` is a TODO (CASL).
- New pages: /how-we-use-ai (since 28 Dec 2026 a part of /standards), /canada (hub), /tips, /desk and /desk/<id> (Buildgena Studio pieces),
  rebuilt /about, /newsletter, /advertise ("Founding sponsors" of The Canadian AI Brief).
- Newsletter: The Canadian AI Brief (weekly). First-party form → `/api/subscribe` → secret
  `SUBSCRIBE_WEBHOOK_URL`; until it is set the form says "opening soon" with an email fallback.
- Studio: approved pieces are committed as `src/content/studio/<id>.json`; `scripts/studio-test.ts`
  validates them in CI. The example is only in `scripts/fixtures/studio/`.
- Dev preview without network: `AIB_NEWS_FIXTURE=1 npx vite dev` serves a fictional desk.
## Young Lab edutainment, step 1 (10 Nov 2026)
- Why: Young Lab pages are 7 of the site's top 10 (all five Explorers games), and 56 visits in 30 days came
  from app.nearpod.com, so teachers already use it in class. Plan: Claude Doc "Young Lab: edutainment yatırım planı".
- **Bit**, the Young Lab guide (`src/components/young/LabGuide.tsx`): code-drawn SVG bot with a speech
  bubble and a "Read it to me" button using the browser's own speechSynthesis (fixed lines only, nothing
  typed is read or sent). 15 Nov 2026: the owner rejected robots, mascots and cartoon icons, so the Bit robot was removed; LabGuide is now a plain "Lab note" card. Design brief: no mascot, editorial 3D objects (paper, glass, brass), site tokens.
- **AI or not?** now has three levels (6 cards each, `level` on `AI_OR_NOT` items): Warm-up, Trickier,
  Expert (adds a "Partly AI" answer). All levels are open; the stamp comes with the warm-up.
- **/labs/young/classroom** (Classroom mode): three steps, a five-lesson Explorers unit with "Open on the
  board", "Copy student link" and lesson-sheet links, a 45-minute lesson flow, Nearpod/Classroom/Teams
  steps. In the sitemap. Young Lab home: "I'm a teacher" goes there; the duplicate "All nine games" grid is gone.
- Next (not built): visual exit tickets at the end of each game, the Explorers unit map, Teach-the-machine 3D.
## 88 seconds (10 Nov 2026, branch `claude/88-seconds`)
- Front-page band `src/components/EightyEight.tsx`: up to 8 slides sharing 88 s. Order: Breaking (3+ outlets
  in 2 h) or Developing, told in our newsroom's words when we have a summary; then our newsroom summaries
  (last 48 h, newest first); other outlets' clusters (2+ sources) only fill a thin day, labelled "On our watch".
  Plays only on screen, pauses on hover/focus, no autoplay for reduced motion, ends with "You're up to date".
  Data refresh by themselves (news 90 s, newsroom 15 min). Sits below the story bubbles/breaking strip, above the hero.
  Each slide shows its desk (Canada, AI, Robotics, Tech, Human stakes) via `deskOfSummary` / `deskOf`.

## Micro-interactions, round 2 (27 Nov 2026, branch `claude/micro-interactions`)
- Builds on PR #58 (stamps, markers, lift, counters). All in `src/styles.css` ("Micro-interactions" block) and
  `src/components/Motion.tsx`; every one stops under prefers-reduced-motion; no new packages.
- Story-card headlines draw an underline from the left on hover/keyboard focus (`headline-sweep`); section bar:
  a brass mark slides in under the current section and follows the pointer (`.navlink`); a brass line at the top
  while a page loads (`RouteProgress`, only after 160 ms); a reading-progress hairline under the section bar on
  story, article, dispatch, learn, guide, editor, book, ledger and desk pages (`ReadingProgress`, pure CSS
  scroll timeline, hidden where unsupported); the section bar gains a soft shadow once the page scrolls.
- Buttons press in (`press`: Subscribe, share, copy, newsletter, Save story); ticks pop on copy/subscribe/save;
  the Saved counter bumps; lazy photos fade in when they arrive (`StoryImage`, browser-only `data-fade`, eager
  photos never held back); links in story text firm their underline on hover. No mascots or characters.

- Google reported "Soft 404": pages that say "not available" or "withdrawn" but answer 200. Now a
  withdrawn article answers 410, an unknown dispatch id 404, and a page whose data lookup failed or
  timed out 503 with Retry-After. Routes call `setPageStatus()` (`src/lib/http-status.ts`);
  `src/server.ts` applies it, because the router picks the SSR status itself.
- "Excluded by noindex" is expected for /story/*, /search, /saved, /more, the Young Lab passport
  and the empty /ledger and /desk lists. None of them is in the sitemap; don't "fix" them.

## Open Desk newsroom (6 Nov 2026, PR from `claude/project-thread-24p9f1`)
- AI Broadsheet stays the name; subtitle "an Open Desk newsroom". The ledger of tested claims
  (`/ledger`, records in `src/content/ledger/OD-NNNN.json`) leads the front page; other outlets'
  news follows under "On our watch". `/standards` is the Open Desk protocol v1.0 (8 Nov 2026):
  one stamp for the evidence result (Recorded, not yet tested · No conclusion yet · Supported by
  the evidence · Conflicting evidence · Refuted by the evidence) plus two small lines (stage,
  right of reply); four parts and a test plan per record; 5 business days to reply; a second
  reader on every verdict. Only a named human editor writes a result; CI
  (`scripts/ledger-test.ts`) enforces the rules. Full guide:
  `docs/open-desk.md`. No real records yet: the first five are the editor's job (Day 3–5 of the plan).

## Newsroom web research, drafts first (16 Nov 2026)
- Most feeds give a headline and no text, so events were skipped as "too little reporting".
  `scripts/newsroom/research.ts`: for up to 2 such events a run (6 a day, Canadian and focus
  topics first, each at most once in 3 days, `log/research.json` in the store) Claude searches
  the web (web_search tool). Only the passages it cites, verbatim, become the reporting, one
  source per cited page, named and linked. Its own wording is never a source.
- Owner's rule: researched articles never publish on their own. They wait in `drafts/`;
  `drafts/README.md` on the `newsroom` branch shows each one as it would read. Publish by adding
  the id to `approved.json`. `NEWSROOM_RESEARCH_REVIEW=off` lets them publish like the rest
  (only on the owner's word). Caps: `NEWSROOM_RESEARCH_PER_RUN` (default 2), `NEWSROOM_RESEARCH_DAILY`
  (default 6, spread evenly over the UTC day; 0 turns it off), model `NEWSROOM_RESEARCH_MODEL` (default: the writer).
- Cost: about $0.05-0.15 per researched event (search results are input tokens, plus $0.01 a search).

**Copy desk trim (17 Nov 2026).** From 16 to 17 Nov the desk published nothing: every draft, researched or not, failed the copy desk on 9-word overlaps or one unsupported word, even after two rewrites. `trimDraft` (roles.ts) is now the last resort: it only removes. It cuts the sentences that still copy an outlet's wording, name something the sources don't, or deny what they don't deny, and drops paragraphs without a source marker. It gives up when the headline fails, when more than 6 sentences or a quarter of the article would go, or when a check still fails. Cuts are listed in the copy desk's note. research.ts also blocks a few content-farm domains.

## First five ledger drafts (14 Nov 2026)
- `newsroom/ledger-drafts/OD-0001..0005.json`: Klarna, Amazon (Jassy), Shopify (Lütke), Salesforce
  (Benioff), IBM (Krishna). Not on the site. Valid records except the signature
  (`EDITOR SIGNS HERE`), the real reply-request time and the baseline figures. Steps and source
  checks: `newsroom/ledger-drafts/README.md`. CI: `scripts/ledger-drafts-test.ts` (drafts valid,
  no unsigned live record).

## New concept: AI, Robotics, Tech (15 Nov 2026)
- The five desks are now Canada, AI, Robotics, Tech, Human stakes (`src/lib/desks.ts`); the old
  ids rights/work → people, science/world → ai (301). Full concept: `docs/editorial-concept.md`.
- New `/week` page and front-page band: the editor's weekly six stories in the house format
  (what happened, the facts, the human stakes, source). Add a new edition at the top of
  `SHEET_EDITIONS` in `src/lib/week-sheet.ts` every Sunday.
- New feeds for the beats: IEEE Spectrum robotics, TechCrunch robotics and hardware.

## Five fixed desks, truthful labels, the editor's book (3 Nov 2026)
- (Superseded 15 Nov 2026, see above.) The site had exactly five sections: Canada, Rights & power, Work & culture, Research, World
  (`src/lib/desks.ts`). Every feed story, newsroom summary and video maps to one of them
  (`deskOf`, `deskOfSummary`, `deskOfOriginal`; World is the fallback). A new feed beat or topic
  never adds a menu entry, chip, sitemap URL or page. Old `/news?section=<topic>` links answer 301
  to their desk. Explainer shelves are fixed too (`originalSection` clamps unknown values).
- Newsroom pieces are "Newsroom summaries" / "Résumés de la rédaction": no byline, no "our
  articles", no "by AI Broadsheet"; the outlets are named and linked. `scripts/labels-test.ts`
  fails CI on those phrasings and the newsroom copy desk rejects drafts that claim the reporting
  (`OWN_REPORTING` in `scripts/newsroom/guard.ts`). "Our" is only for what we made.
- The editor's book: `/books/the-new-cave` (EN/FR), listed under "Books by the editor" on `/editor`,
  linked from the footer and /about only, never from news pages. Data in `src/lib/books.ts`.

## Newsroom directives (3 Nov 2026)
- The owner steers the newsroom with one plain file: **`newsroom/DIRECTIVES.md`** on `main`. Every
  Newsroom run reads it. To change it: open the file on GitHub, click the pencil, edit, "Commit
  changes". No code, no keys, no Lovable credits; the next run (about 30 minutes) uses it.
- Sections (keep the `##` headings; one item per line starting with `- `):
  - **Focus topics**: `label | keywords: a, b, c`. Canadian stories come first, then these.
  - **Banned topics**: same format; matching stories are skipped before any paid call. They add to
    the house rules, which stay in code and can't be switched off from this file.
  - **Tone**: one line each; told to the reporter, copy editor and translator.
  - **Daily target**: `min` (Output watch warns below it) and `max` (the desks stop for the day once
    reached). It never raises `NEWSROOM_DAILY_CAP` or the per-run guard.
  - **Morning brief**: the "Canadian AI Brief", a roundup of 3-6 separate Canadian stories in the
    first run between 06:00 and 11:00 Toronto time; skipped (with the reason in the log) when there
    are not enough. `on: no` turns it off.
- A line that can't be read keeps its default and shows as a yellow warning in the run.
- Since the same change: thin reports gather other outlets' reports of the same event before being
  skipped; Output watch also opens one issue, "Output watch: nothing published", when it fails, and
  closes it when output is back. Newsroom cron moved to :11 and :41 (GitHub was dropping most
  :00/:30 runs).
- Unblocked 3 Nov (after run 41638633098 published nothing): the fact guard lets ordinary dictionary
  words start a sentence ("Falling", "Hardware") and standard acronyms ("LLMs", "GPUs") through, but
  still rejects invented names and numbers. Official announcements (labs, companies, governments)
  whose feed excerpt is under 600 characters are read from their own page (`scripts/newsroom/fulltext.ts`:
  own site only, robots.txt obeyed, 8 pages and 60 s per run, no paid calls). Third-party reporting is
  never fetched; its bar is unchanged.

## Generative imagery withdrawn (29 Oct 2026)
- Owner decision: the three Sir Jack special editions made with Google Flow / Veo (Twenty-Three
  Minutes, The Panic That Wasn't, The Wrong Face) are off the site: removed from
  `originals/manifest.json` on `media`, and their `/video/...` pages answer 410 (`src/lib/gone.ts`).
  Social copies were not touched. New work uses code-drawn scenes only, no generated images or video.
- The `/dispatch` page is "Newsroom summaries", not "Our articles": its pieces are AI-assisted
  summaries of other outlets' reporting. Reserve "our articles" for our own reporting.

## Open Desk Journalism (28 Oct 2026)
- Owner approved a /about "How we work" section and a short home-page introduction linking
  to /about#how-we-work, using the existing typography, colours and layout components.
- Owner revised the public positioning: explain editorial leadership, the developing team,
  human-centred journalism and creative/immersive work. Open Desk Journalism combines editorial
  judgment, collaboration and new storytelling; do not promise to reveal the whole operation.
- Remove the public source directory and feed diagnostics/counts from About. Keep the working
  source configuration in code. Simplify standards to editorial principles without sourcing
  inventories, collection methods, model/vendor pipelines or numeric workflow thresholds.
  Keep article-level credits, AI labels and corrections. Do not claim worldwide first use.
- Jack leads editorial direction and is building a small team with volunteer university
  students, beginning with interviews and reporting projects. No institutional affiliation,
  team size or paid staffing is claimed.
- Explain immersive work as developing realistic 3D/360 journalism experiences with Unreal
  Engine, Blender and AI-assisted workflows, clearly identifying reconstructions and uncertainty.
- Distinguish automated routine coverage and source checks from human editorial responsibility;
  do not claim every automated item receives individual human review before publication.

## Immersive Journalism (added 26 Oct 2026)
- `/immersive` (hub) and `/immersive/<slug>` (case page) read from `src/lib/immersive.ts`.
  First case: `/immersive/challenger-1986`. The Dallas 1963 case is **not** published; the owner
  wants to review it first.
- The case page shows Unreal Engine output only: 10 stops (360° view and short film each), a
  walkthrough, the launch film and the teaser. Stop media is under `immersive/challenger-1986/unreal/`
  on `immersive-media`, with `manifest.json` (camera positions and what is estimated). The earlier
  browser (Three.js) build was taken off the site on 26 Oct at the owner's request. Render scripts are
  on the owner's PC: `Scripts\75_web_export.py`, `75_web_export.ps1`, `76_web_manifest.py`.
- Films, stills and 360° views live on branch `immersive-media` and load through jsDelivr pinned to
  its commit (`MEDIA_SHA` in `src/lib/immersive.ts`). To add media, commit there and bump the SHA.
- **Titanic, 14 April 1912** (`/immersive/titanic-1912`, 29 Dec 2026): walked in the browser, with a two-minute film. Its page is
  `src/routes/immersive.titanic-1912.tsx`, words in `src/lib/immersive-titanic.ts`, shared parts in `src/components/CaseBits.tsx`.
  The walk is a built, self-contained page in `public/lab-apps/titanic/` (do not edit by hand). Its source is not in this
  repository; the owner has it as `titanic-walk-source-v6.zip`, built with `VITE_ONLY=titanic-1912`, `VITE_MEDIA=<jsDelivr folder>`,
  `VITE_CASE_HOME` and `VITE_SERIES_HOME`. Models, people, sound and film are on branch `immersive-media-titanic`, pinned by
  `TITANIC_MEDIA`; a new commit there means building the walk again (a check holds the two together). After a new commit, fetch every file
  from jsDelivr once before merging: it refuses some files (429) the first time it is asked for many of them.
  Still open: a person compares the quotations with the original pages; a maritime historian reads it; the ElevenLabs plan is
  confirmed to allow this use.
  `/immersive/titanic-1912?walk=1` opens the walk at once (for shared links). On 29 Dec 2026 the claims were checked against the 1912
  reports: 65 of 69 quotations match by script, the other four were read by AI only, and no person has compared them yet.
- **Chernobyl, 26 April 1986** (`/immersive/chernobyl-1986`, 30 Dec 2026): walked in the browser like Titanic, with a one-minute film shot in
  the same 3D. Page `src/routes/immersive.chernobyl-1986.tsx`, words in `src/lib/immersive-chernobyl.ts`, the built walk in
  `public/lab-apps/chernobyl/` (do not edit by hand), media on branch `immersive-media-chernobyl`, pinned by `CHERNOBYL_MEDIA`. The walk's
  source is not in this repository; the owner has it as `chernobyl-walk-source.zip`, built with `VITE_ONLY=chernobyl-1986` and the same
  other settings as Titanic. `?walk=1` on the page's address opens the walk at once.
  On 30 Dec 2026 AI compared the 60 claims with their sources and corrected about 30 passages. Still open: a person compares the quotations
  with the original pages; a Russian speaker checks the translations; the Turkish papers and official records of 1986 are found; a
  nuclear engineer or historian reads it; the ElevenLabs plan is confirmed to allow this use.
- The Windows (Unreal) edition is on the owner's PC (`D:\Unreal Projects\AIB_Challenger1986\Build\Windows`,
  about 1.14 GB) and is not offered for download yet.

## Which session does what
| Work | Where |
|---|---|
| Code, site pages, newsroom, video production, publishing to the site | Cloud Code session (runs while the computer is off) |
| Instagram, TikTok, YouTube uploads, Search Console, AdSense, anything in the browser or on the desktop | Code session on **This computer** (Computer use + Claude in Chrome). Ask the owner before each post. |
| Planning, scripts, briefs | AI News project chat |

## Brand: Ink & Gold
One visual language everywhere; nothing off-kit is posted. Ink #16181A background, Paper #EFE8DA
text, Gold #D7B54A for our voice (the b logo, key phrase, big numbers), Red #D9412B only for news
(live dot, "The catch", stamps). Headlines in Bodoni Moda caps, text in Schibsted Grotesk, photos
black and white. Stamps: COMPANY CLAIM, NO HUMAN REVIEW, CHECKED, NOT YET PROVEN. The old Hüdhüd
identity and the old yellow are retired. The kit and brand files are on the owner's computer
(`Desktop\AI NEWS\AI-Broadsheet-Devam`: `brand/`, `social/kit/ink-gold-kit.html`).
Bio everywhere: "AI news, with the human stakes left in. One catch a day." Sign-off: "AI news. Humans in charge."

## The site
- aibroadsheet.com, TanStack Start, hosted by Lovable (project `8cf3a964-c242-4823-bdc2-f54267f264f9`).
  After a PR merges to `main`, Lovable syncs the commit; publish with Lovable `deploy_project`.
- Store branches: `newsroom` (articles, drafts, attempts), `media` (videos and
  `originals/manifest.json`, `originals/scheduled.json`).
- Every published video has its own page at `/video/<slug of its title>` (transcript, sources,
  VideoObject) and is listed in `sitemap.xml`.
- Analytics: Lovable project analytics; Cloudflare Web Analytics is also installed
  (`cloudflareAnalyticsToken` in `src/lib/site.ts`).
- Social profiles are in `src/lib/site.ts` (`social`).

## Pipelines
- **Newsroom** (`.github/workflows/newsroom.yml`, every 30 min, steered by `newsroom/DIRECTIVES.md`). Gemini writes; writer timeout
  280 s (`NEWSROOM_TIMEOUT_MS`). `NEWSROOM_REVIEW`: `auto` (default), `hold`, `off`.
- **Output watch** (`.github/workflows/output-watch.yml`, daily). Goes red when no article for
  24 h or no new video for 72 h. **When it is red, that is the first job of the day.**
- **Originals** (`.github/workflows/originals.yml`): daily news explainers.
- **The Sir Jack Files** (noir reels, branch `noir-run`, `scripts/originals/noir/`):
  1. Write `stories/<slug>.json` and draw its scenes in a new `scenes<N>.js` (add it to `reel.html`).
     Test locally: `node produce.mjs <slug> --mock && rm -rf build/<slug>/img && node render.mjs <slug> --stills …`.
  2. Put the slug in `queue.txt` and push `noir-run`: the workflow adds ElevenLabs voice, effects
     and music, renders, and uploads an artifact.
  3. Publish from branch `claude/noir-publish`: set `ENTRY`, `SOURCE_RUN`, `ARTIFACT` in
     `noir-publish.yml` (with `LIST: "false"` the files land on `media` for review), push.
  4. Watch the file from `media`, then add the manifest entry pinned to that files commit on
     jsDelivr (`https://cdn.jsdelivr.net/gh/jjackguler/civic-scribe-ottawa@<sha>/originals/files/<id>.mp4`).
- **YouTube Shorts** (`claude/noir-publish`, `noir-youtube.yml` + `scripts/originals/noir-publish/youtube.json`).
  Needs `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET` and `YOUTUBE_REFRESH_TOKEN` in GitHub
  secrets. **These are empty today**, so earlier uploads were done from the owner's computer.

## Social channels
- LinkedIn is the channel that brings readers: the owner's personal profile (about 1,940
  followers) shares the long films and tags AI Broadsheet. The "Introducing AI Broadsheet"
  carousel is live there. Posts went to 5 groups; some are waiting for admin approval.
- All accounts got the Ink & Gold avatar, banner, bio and UTM link on 18 Oct. Exception: the
  TikTok avatar and bio reverted twice (on 25 Oct the avatar was still a cartoon figure, not the
  Ink & Gold logo), so check them from the phone. The Instagram highlight
  covers (The Catch, Prove It, AI vs Real Life, About) aren't set yet, and there is no Threads
  account yet.
- Recurring series: The Catch, Prove It, AI vs Real Life, The Sir Jack Files.
- Automatic posting to Instagram, Facebook and LinkedIn is written but **not merged**: PR #24 (Ink & Gold explainers plus
  `.github/workflows/social.yml`, three runs a day). It posts only once these GitHub secrets
  exist: `META_PAGE_TOKEN`, `FB_PAGE_ID`, `IG_USER_ID`, `LINKEDIN_TOKEN`, `LINKEDIN_ORG_ID`
  (LinkedIn org 143990012). PR #23 was folded into #24.
- After every Facebook or Instagram post, check that the caption is not empty (Business Suite
  sometimes drops it). The Sir Jack Case 03 caption on Facebook is still empty.
- The Instagram grid still shows an old "NOV 3 ELECTION DAY" post (red line: elections). Archive
  it only after the owner says yes.
- Posting the 18 MB videos from the owner's Chrome (worked on 25 Oct):
  - YouTube Studio: fetch the mp4 from `raw.githubusercontent.com/.../media/originals/files/<id>.mp4`
    inside the page and put it on `input[name=Filedata]`. Title, description and tags come from
    `scripts/originals/noir-publish/youtube.json` on `claude/noir-publish`.
  - Instagram and TikTok block that fetch. Split the mp4 into 9 MB parts inside the session
    folder, upload each part to a hidden file input (10 MB per call), join them in the page with
    `new File(parts)` and hand that to the site's video input. Delete the parts afterwards.
  - Instagram: "Original" crop, the poster jpg as cover, "Add AI label" on. Line breaks in the
    caption need real Enter presses.
  - TikTok: type the description with real keystrokes (scripted text insertion crashes the
    editor), one hashtag at a time. "AI-generated content" is under "Show more". A new post
    shows "Only me" while it is under review, then turns to Everyone.
  - Every caption carries the AI disclosure and the source names.

## Podcast
"After the Headline": 2 episodes, feed at `aibroadsheet.com/podcast.xml`. It has not been submitted to
Spotify or Apple Podcasts yet; the owner does that.

## State on 25 Oct 2026
- Newsroom is publishing again after the 11–24 Oct outage: Gemini 503s, a two-source rule,
  150 s timeouts and drafts waiting for an approver. All four are fixed (#19, #20, #22, #30, #32).
  Output watch went red on 19–23 Oct and nobody acted on it.
- Latest videos: Sir Jack #12 *The Locked Room* (OpenAI takes frontier training offline) and
  #13 *The Table of Contents* (Meta Muse share links in public DNS). Both are on the site and,
  since 25 Oct, public on YouTube (shorts/YUONbChX5ZQ, shorts/hEo1XyKYRes), Instagram
  (reel/De5sjz0xWc1, reel/De5s2yqxm1f) and TikTok (video/7700437192111426824,
  video/7700437675630759176). Not posted to LinkedIn, Facebook or X.
- Captions for every video, per platform: `docs/social-kit.md`.
- AdSense: publisher `ca-pub-2619122418823802` is in `src/lib/ads.ts`, and `ads.txt` is generated.
  Serving is **off** in code (`ADSENSE_SERVING_ENABLED = false`). The account lives on
  **aibroadsheet@gmail.com**. On 25 Oct it said "Your account wasn't approved" (program
  policies, no more detail). Resubmitting means ticking the policy box, so that is the owner's call.
- Search Console: domain property `aibroadsheet.com` on **jjackguler@gmail.com** (not on
  aibroadsheet@gmail.com). Last 28 days to 22 Oct: 3 clicks, about 3,000 impressions, average
  position 55; top queries "ai news" and "what is an algorithm in ai". 264 pages indexed. 707
  pages are excluded by noindex: the `/story` and `/fr/story` summaries, noindex on purpose.
  84 more are "discovered, not indexed". Search Console's 3 clicks against Lovable's 366
  "Google" visits backs the automated-traffic suspicion.
- Traffic (Lovable, 10–24 Oct): about 2,000 visitors, but most look automated
  (`/news`, desktop, direct, 1 page). Google brought 366 visits. Social referrals were tiny.
- Held newsroom draft: Meta Muse (`drafts/1hxzldk.json`), left unpublished on purpose.

## Owner to-do (only the owner can do these)
- Add the YouTube secrets, and the Meta and LinkedIn secrets if PR #24 is merged.
- Submit the podcast feed to Spotify and Apple.
- TikTok: delete the Trump Jr. and Burger King videos for good, and make the Ohio video private (red lines).
- Answer the open LinkedIn Premium (1 month) question.
- Decide whether to resubmit AdSense (aibroadsheet@gmail.com → Home → policy box → Resubmit).
- Say yes or no to archiving the "NOV 3 ELECTION DAY" Instagram post.

## Ideas waiting
- Sir Jack candidates: France's CNAF risk-scoring algorithm ("The Second Suspicion Machine",
  follow-up to Rotterdam), the Mechanical Turk and Amazon, AlphaGo, ELIZA, and current human-rights
  and AI stories. Series idea: "They Said It Would Ruin Us".
- Three new bulletins in the style of the Netflix sample (waiting for the owner's approval).
- Topic sub-shelves on /originals (work, crime, privacy, philosophy, children, algorithms and
  justice). Character explainers (Pip & Quill sample) 2–3 a day if the budget allows.
- Answer the unanswered YouTube comment under the Titanic video.

## Next
1. Post #12 and #13 on LinkedIn (owner's profile, tag AI Broadsheet, links in the first
   comment), Facebook and X, with the captions in `docs/social-kit.md`. Ask the owner first.
2. Add UTM links to the bios (`?utm_source=instagram`, `tiktok`).
3. One Sir Jack case per day from the newsroom's best story. Post it on every platform the
   same day.
4. Find and filter the automated `/news` traffic so the visitor numbers mean something.

## Young Lab game end (21 Nov 2026)
- Every game page now ends with `src/components/young/GameEnd.tsx` under "The big idea": "Play next" (two games,
  unstamped first, same age group first, read only from this browser's stamps) and a "For teachers and parents"
  newsletter box. The box links to our `/subscribe` redirect with `utm_source=aibroadsheet&utm_medium=younglab&utm_campaign=<game id>`,
  so beehiiv's acquisition source shows which game brought each sign-up. Marked "leaves AI Broadsheet" like every outside link.
- Newsletter issue #1 is NOT to be sent yet: it waits for the owner's sponsor decision.

## Labs series "History, rebuilt by AI" (22 Nov 2026, branch `claude/labs-history-ep1`)
- **Owner decision (22 Nov 2026):** this series is the one exception to "Generative imagery withdrawn"
  (29 Oct). Generated video and stills are allowed here only: always labelled AI-generated, never
  presented as archival, never a real person's face (the people are invented and the page says so).
  Everything else on the site keeps the 29 Oct rule.
- Each episode rebuilds one moment from history with an AI tool, shows how it was made, and checks it
  against the record ("What the record says" vs "What the AI invented"), with a classroom task.
- `/labs/history` (series) and `/labs/history/<slug>` (episode) read from `src/lib/history-series.ts`
  (EN/FR). Card on `/labs` under Young Lab; both URLs are in the sitemap.
- Episode 1 `toronto-1921`: Genie 4 (Project Genie) tour of a 1921 lab and street, recorded 22 Nov.
  Stills in `public/labs/history/toronto-1921/` are screen grabs from the session.
  **Open:** the session video ("Video Only" download, in the owner's Downloads) is not on the site yet.
  Put it on the `media` branch, then set `video` on the episode (jsDelivr URL pinned to that commit).
  When `video` is empty the page shows the still and "The tour video will be added here."
- Design drafts (logo set, thumbnail, story explorer): Claude Design canvas
  "AI Broadsheet Labs — Genie 4 world model lesson". The Labs mark there is a draft and is not used on
  the site: the shared Logo stays as is.

## Labs "Canada Field Guide" (23 Nov 2026, branch `claude/labs-canada-field-guide`)
- **Owner decision (23 Nov 2026):** the generated-imagery exception above also covers this page, with
  the same rules (labelled AI-generated, no real person's face).
- `/labs/canada-field-guide`, data in `src/lib/canada-field-guide.ts` (EN/FR): 9 cards in 3 wings
  (Indigenous innovations, Canada's gifts, Canada's dinosaurs), 3 checked facts and a 3-question quiz
  each, sources on every card. The page has a free "field passport" anyone can play (stamps in
  localStorage, answers shuffled every attempt). Card on `/labs`; URL in the sitemap.
- The full 3D version is a Project Genie experience, owner's account, **Unlisted, remixing off**:
  `labs.google/fx/projectgenie/tools/projectgenie/e?experienceId=d6babe95-05ea-4e34-a23e-7db8a1336664`.
  It **cannot be embedded**: tested in an iframe on aibroadsheet.com, it loads signed out and Google
  says a Google AI Ultra plan is needed. Readers without that plan cannot play it at all; the page says so.
- Tour videos (EN and FR labels, 101 s, no sound) and poster are on the `media` branch,
  `labs/canada-field-guide/`, pinned via jsDelivr (`MEDIA_SHA`; 360 showcase (720p, under jsDelivr's 20 MB per-file limit) added 23 Nov at `5cdabf5e`; Journey version (360° turn then canoe ride, dinosaur tracking; `canada-field-guide-journey*.mp4`) at `fe5bccd6`, older files kept) (`MEDIA_SHA` in the data file). Built from
  "Video Only" downloads of the owner's Genie sessions; the invented camper who walks in near the end
  of the camp session was cut. Card stills in `public/labs/canada-field-guide/` are frames from the same
  sessions (canoe: the scene's start image, because the canoe never stays in view).
- **Open:** the three Indigenous cards should be reviewed by Algonquin Anishinaabe and Haudenosaunee
  educators; the page says this review is wanted.
- "From the editor's shelf" (`src/components/BookShelf.tsx`, The New Cave) now appears on `/labs` and on
  this page at the owner's request; `src/lib/books.ts` notes the change. Same rules as /books: says the
  editor wrote it, no ratings or superlatives, no commission.

## Labs "Body Lab" (30 Nov 2026, branch `claude/labs-body-lab`)
- **Owner decision (30 Nov 2026):** the generated-imagery exception for Labs also covers Body Lab, with the same rules
  (always labelled AI-generated, no real person's face). Pictures: Google Gemini (eye, ear, tongue, knee; free web app),
  Higgsfield GPT Image (fingertip, 2 credits); the heart is a 3D model made in Meshy (owner's plan, 35 credits) from a Gemini
  picture, simplified from 1.3 M to 145 k triangles (meshopt + WebP) and shipped as base64 in `heartmodel.js`.
- `/labs/body` + `/labs/body/<slug>` (`fingertip`, `eye`, `heart`, `ear`, `tongue`, `knee`), data in `src/lib/body-lab.ts`
  (EN/FR). Each page embeds a self-contained lab from `public/lab-apps/body/<slug>/` (`?embed=1&lang=`; the lab posts its
  height to the page). Shared engine `bodylab.js`/`bodylab.css` is copied into every lab folder; the heart also needs
  `heart3d.js`, `lib/` (three.js r170, GLTFLoader, meshopt decoder) and `heartmodel.js`. Labs run EN/FR/TR in the browser.
- Labs: hotspots with explanations, live simulations (touch receptors and fingerprint ridges, focus/pupil/rods and cones,
  3D heart with cutaway, valves, flow, ECG and conduction, cochlea place map with a playable tone, five tastes and smell,
  knee forces from instrumented implants). Every number is from the sources listed on its page; simulations are labelled
  simplified teaching models.
- 30-second vertical films (EN), rendered from the labs themselves (`?film=1`), and posters are on the `media` branch,
  `labs/body-lab/`, pinned via jsDelivr (`MEDIA_SHA` in the data file, commit `b11dfaf1`). Not posted on social; ask first.
- Source of the labs (engine, film renderer scripts) lives in the cloud session; the published copy is what is in `public/`.

## Labs: Field Trips, world model, Teach the Machine (27 Nov 2026, branch `claude/labs-field-trips`)
- Owner asked for meaningful edutainment in the Lab: Genie Interactive-Story-style lessons on space
  (Mars), the micro world (ants and bees) and physics (buoyancy). The earlier "first fire" video was
  rejected by the owner and is not published.
- `/labs/field-trips` + `/labs/field-trips/<slug>` (`mars`, `ant-sized`, `archimedes-harbour`), data in
  `src/lib/field-trips.ts` (EN/FR): 3-stage quiz, a true/false "spot the mistakes" game (each sentence
  says whether Genie or we wrote it), "What the machine got wrong" (only errors seen in our own
  sessions), classroom questions, sources. Works without a Genie account. `video`/`poster` fields are
  empty until the session recordings are on the `media` branch.
- `/labs/world-model`: toy world-model explainer (memory slider, re-imagined views). Runs client-side.
- `/labs/teach-the-machine`: float-or-sink classroom game. Students label 8 objects, a nearest-neighbour
  "machine" guesses 6 new ones (usually 3/6 right with correct teaching), then the density = 1 g/cm³
  line is shown. Printable lesson plan. Values are approximate and the page says so.
- Shared bits: `src/components/LabBits.tsx` (SectionHead, SourceList), `src/components/FieldTrips.tsx`
  (line-drawn horizons, no animals or people). Cards on `/labs`; all URLs in the sitemap.
- The Genie experiences (owner's account, private): Mars, Ant-Sized (`312af6c0-a085-4d5c-bd03-395a8984a5b9`),
  Archimedes' Harbour. On short browser windows Genie squeezes the question card into a small scroll box.
- **Open:** download the three Genie recordings ("Video Only"), cut, put them on `media`, fill `video`
  and `poster`.

## Google Analytics 4, opt-in only (21 Nov 2026)
- GA4 account "AI Broadsheet" under **aibroadsheet@gmail.com** (not the owner's personal Google account),
  property "aibroadsheet.com" (Toronto time, CAD), web stream "AI Broadsheet web", Measurement ID
  **G-WZ36E9TFRJ** in `SITE.gaMeasurementId`. Optional Google data sharing was switched off at setup.
- `src/lib/analytics.ts` + `src/components/StatsConsent.tsx`: a small bar asks "May we count your visit
  with Google Analytics?". Nothing loads from Google until the reader says yes. Never on Young Lab,
  editor tools, /app, previews (only on the aibroadsheet.com host), or for Global Privacy Control.
  Google signals and ad personalisation off; ad consent stays denied. /privacy#statistics explains it
  and has on/off controls; "off" deletes the _ga cookies.
- So GA counts only readers who agree. Cloudflare Web Analytics (cookieless, everyone) remains the
  source for total visits. The owner was asked whether to count everyone instead; default is opt-in.

## Newsletter school field (21 Nov 2026)
- beehiiv Subscribe Form `8ecd3002-f5e0-402e-bc97-acc6c330d971` (Audience → Subscribe forms): email + optional
  "School" (custom field, TEXT), no title/subtitle. `SITE.newsletter.embedFormId`; shown only on /newsletter
  by `src/components/BeehiivForm.tsx`, with beehiiv's attribution.js so utm_* tags reach beehiiv. If the
  script is blocked, the plain "Subscribe free" link to beehiiv shows instead.
- Young Lab "For teachers and parents" button now goes to /newsletter?utm_source=aibroadsheet&utm_medium=younglab
  &utm_campaign=<game id> (same tab), so teachers see the school field. Other sign-up buttons are unchanged.
- To list schools: beehiiv → Subscribers, filter or export by the "School" field.

## Front-page speed (24 Nov 2026)
- Measured from a real browser: server answers in 0.04–1.4 s, LCP 0.3 s. Cloudflare Web Analytics' "TTFB P75 55 s"
  is not what visitors get (low traffic, background tabs and automated loads skew it); verify before chasing it.
- The front page's loader now embeds a slim originals manifest (`slimOriginals`: no transcripts, three source names),
  about 100 KB less HTML; `useOriginals` refetches the full manifest right after hydration.
- `loadFrontPageNews` waits 300 ms (was 1 s) before serving the stored desk; a full build takes about 2 s anyway.

## 88 seconds with pictures, more of our own stories (27 Nov 2026, branch `claude/88-visuals-own-stories`)
- Owner: the 88 seconds band was text only and the newsroom read like Hugging Face's press office (9 of the
  latest 15 pieces). Every slide now has a picture (`SlideVisual` in `EightyEight.tsx`): our explainer video
  on the same story first (linked by `readMore`, or 3+ shared title words within 4 days; plays muted while
  the slide plays), else the newsroom piece's house cover, else a publisher photo only where `rights.ts`
  allows it, else a designed desk card (desk colours, one big number or name). The side list and the
  "You're up to date" card show thumbnails. Still no other publisher's photo without leave, no generated images.
- Newsroom output (1 piece in 6 days): nearly every draft failed the copy desk on false alarms. Fixed in
  `guard.ts`: numbers glued to words ("1,000-agent", "500-plus", "under-16s"), spelled tens ("Thirty-five"),
  "English-language", French place names (Chine, États-Unis, Asie), QA/SDK/HR acronyms, "the excerpts don't
  say" lines. Official releases need 12 shared words to count as copying (others 9). `trimDraft` may cut up
  to 10 sentences or a third (was 6 / a quarter).
- `pick.ts`: one lone-source announcement per outlet in 72 h and one per run (`LONE_OUTLET_HOURS`).

## Researched articles publish on their own (27 Nov 2026)
- Owner's decision (27 Nov 2026, replaces the 16 Nov "drafts first" rule): articles built from web research
  publish like every other article once they pass the desks. `NEWSROOM_RESEARCH_REVIEW=on` (or `hold`) as a
  GitHub Actions variable puts them back in drafts. The two waiting drafts (4n6wmw, 1oqxmnz) were approved.

## Empty Ledger off the front (28 Nov 2026, branch `claude/hide-empty-ledger`)
- Owner approved (site audit, 28 Nov): while `src/content/ledger/` holds no record, "The Ledger" is left out of the
  section bar and the full menu, and `LedgerFront` is not shown on the front page. Everything comes back on its
  own when the first OD record is committed. /ledger itself, the footer link and the Open Desk band stay.
- Audit and plan: `AI-Broadsheet/reports/rakip-kiyas-ve-duzeltme-plani-2026-11-28.md` in the AI News project files.

## Sir Jack band and 88 seconds photos (19 Dec 2026, branch `claude/sir-jack-band-88-photos`)
- Owner: "we had great videos, show the Sir Jack Files; 88 seconds is bland, give it real images, never people".
  Generated video is back for this series only: Sir Jack #16 and #17 are 3D cases animated with Google Flow (Veo),
  labelled in their credits and on /sir-jack ("Sir Jack's code"). #18 (recruits lured to a war) is uploaded to
  `media` but not listed: war stories are off the site unless the owner says otherwise.
- Front page: `SirJackBand` (newest 4 vertical cases) sits under 88 seconds; Sir Jack cases no longer repeat
  in the stage or its side column.
- 88 seconds: a slide with no video of ours got a stock photo from Commons until 26 Dec 2026; now one of our own
  illustrations (see the 26 Dec section).

## Standards desk: background passages and one rewrite (28 Nov 2026, merged 19 Dec 2026)
- The standards desk now gets our background passages (`background`), so a [bN] sentence is no longer failed as
  "not among the sources" (it killed every Canadian compute-fund story on 27 Nov).
- A standards failure (not the mechanical gate) gets one rewrite on its reasons (`standardsRewrite` in roles.ts:
  attribute one party's figures, say when sources disagree, cut unsupported consequences, never add facts),
  which must pass the copy desk's checks, then a second standards reading. Fail again and the event is turned down.

## Young Lab: first fixes after going live (24 Dec 2026, branch `claude/labs-live-fixes`)
- Checked on the live site in a real browser (1280 and 500 px wide, English and French). In the dark theme the
  "14 games" band on `/labs` had dark text on black; `.lab .lab-young` now sets white.
- On a phone the picture could be off screen when a press started it (Paper fleet, Picture from static): games call
  `bringIntoView` from `Stage.tsx`, and the result card now comes straight after the picture.
