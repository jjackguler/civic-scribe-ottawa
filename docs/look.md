# The look of the site

Two layers: the bright look (23 Dec 2026) and, on top of it, the editions design (24 Dec 2026, at the end of this file).

## The bright look

Chosen by the owner after four rounds of clickable previews: white page, orange, yellow and sky blue in
big flat fields, black in between, and the **Stack** as the front page.

- Colours are the site's own tokens, reset in `src/look.css` (loaded after `styles.css`), so every page
  follows. The front-page and story pieces there are all named `lk-*`; components live in `src/components/look/`.
- Light for everyone. Dark only when the reader picks it (`src/lib/theme.ts`).
- Text on sun, sky and coral is ink. Orange with dots belongs to Sir Jack only.

## Black, each time in another shape
A tab on the Daily Three and "In 30 seconds", bars over what we don't
know yet, one number as big as the page, a heavy double rule over a section, the 88 seconds band, one
black-and-white photo. Never two black fields touching.

## The front page keeps itself fresh
| Part | Where it comes from |
|---|---|
| Stack (8 cards) | newest newsroom summaries; Keep adds to /saved, dealt cards stay away on the next visit |
| Daily Three | first three questions of the day's quiz (`quiz.server.ts`); /quiz has the other two |
| We don't know yet | the `unknown` lines of the newest summaries (`openQuestionOf`) |
| The number | newest covers whose big word is a number (`figureOf`) |
| Canada, Worth your coffee | older summaries, with photos from `topic-images.ts` |

Clippings, followed questions, stamps and "learned this week" stay in the reader's browser
(`src/lib/look-store.ts`, keys start `aib-`). Nothing is sent.

## Photos
Every topic photo needs two WebP copies beside the JPEG: `<id>-960.webp` and `<id>-480.webp`
(`scripts/newsroom/frontpage-test.ts` fails without them). Credit and licence are shown under each photo.

## Off the front page
The video stage (videos are at /originals), the story bubbles (/today), the newsletter form (/newsletter)
and the long Canada and "Elsewhere" lists (/canada, /news). Their components are still in the code.

# The editions design (24 Dec 2026)

Chosen by the owner after example pages in the spirit of award-winning weekend papers ("Taslağı kur").
Principles taken from them, nothing copied: white paper and hairlines, one very large cut-paper picture with
the text running around it, numbers as pictures, a different layout for each kind of story.

**Voices.** Ink (`--font-masthead`, `--font-ink`, `--font-poster`) for names and headlines, cells (`--font-grid`) for
what machines say and count, Literata to read, Schibsted Grotesk for the small print. See "Two hands" below. Fonts are
self-hosted (OFL). No thin strokes anywhere (owner, 24 Dec 2026).

**Code.** `src/editions.css` (loaded after `look.css`; short class names only under `.ed`),
`src/components/editions/` (React), `src/editions/` (framework-free: map, pen, crossword, cartoon; each
loads only in the browser, only on its page). `scripts/editions-test.ts` runs in the production checks.

**Seven sections** (`src/lib/sections.ts`): News, Canada, Checked, Ideas, Places, Watch, Try it. Every page
of the site stays in the full menu and the footer under one of them. The Sir Jack Files are an archive at the
end of Watch, not on the front page.

## The front page dresses itself
| Part | Where it comes from |
|---|---|
| Lead | `pickLead` (`src/lib/cover-art.ts`): a drawn cover up to five days old, else a story whose cover word is a number, else the newest story with its photo |
| Box | one passage from the editor's book, labelled as his |
| Number, Stack, desks | as in the table above; a percentage also shows as 100 small figures |
| The Brief | five summaries after the stack |
| Map | the first city each summary names (`src/lib/places.ts`) |
| Skipped | a summary whose text is in the wrong language (`readsRight`) |

A new drawn cover is a picture in `public/img/editions` (under 110 KB) plus one entry in `COVER_ART`.

## New for readers
- **Pens** at the bottom of story and opinion pages: highlight, write by hand, leave a note, erase, save the
  marked lines as a picture. Two fingers scroll while writing. Marks stay in the browser (`aib-pen-v1:`).
- **The back page** (`/back-page`): a crossword cut from the newest headlines (one grid a day, no hand edits) and
  a drawing that gets eyes, legs and a line to say, walks across the headline and saves as a 7-second film.
  Drawn and filmed in the browser: nothing is uploaded, no service is called, no credits.
- **Places**: scroll and the camera flies from the world map to Pad 39B.

## Films
`public/films/vesuvius-scroll.mp4` opens Watch (32 s, drawn in code). Sources: Vesuvius Challenge, arXiv 2606.29085,
Smithsonian Magazine; facts checked 22 Dec 2026. `PANELS` in `FilmLead.tsx` gives a film on the shelves a cut-paper panel.

## The day's own front page (24 Dec 2026)

The story decides how the page looks. `src/editions/covers.ts` draws six kinds of page: things that hang to
scale (a price), speech that interrupts the text (a voice), doors to knock on (a count), a ledger (promises),
a photo cut into the shape of the day, and the drawn picture with text around it (`cover-art.ts`).

- **By hand:** read the story, find its shape, add its id to `COVERS` in `src/lib/cover-specs.ts` in both
  languages. Only the headline, one line and labels are written there; the text comes from the summary, and
  every figure must be in it. It leads for a day and a half.
- **On its own:** "from $X to $Y" hangs, a quote in the headline interrupts, a number stands giant, and any
  other day gets its photo cut to one of six shapes on one of four papers.
- **Lamps:** `src/editions/lamps.ts`. Newest films as lit lamps; watched ones go out. The reader picks lamp,
  drawn circle or cut square. Posters load only when the band is near. Clock: Ottawa time.
- **Sound:** `src/editions/sound.ts`, made in the browser, only after the reader does something, one switch
  in the pen tray.
- **The New Cave** has no section. Passages are articles in Ideas (`HEADS`, `CAVE`) and stand in a news story
  only when picked by hand (`BESIDE` in `src/lib/new-cave.ts`).

## Two papers and a case of type (24 Dec 2026)

- **Day and night.** The day version is newsprint (`--paper`), never pure white; anything lying on the page uses `--sheet`. At night a colour field goes nearly black and its colour moves into the letters on it. Both are in `src/paper.css`. The switch is the small lamp at the top of every page (`ThemeToggle`); the reader's choice stays in their browser. Day is the default (owner, 23 Dec 2026).
- **Two hands** (owner, 24 Dec 2026: "fonts for the age of AI, fitting our concept"). What a machine says or counts is set in cells: numbers, prices, model names, AI itself, quoted words. What the paper says is set in ink. The name follows the same idea: AI in cells, Broadsheet in ink. `hands()` in `src/editions/type.ts` picks the words, so nobody has to.
- Before this the owner turned down a stretched name and old newspaper lettering (shop sign, blackletter, stencil, wood type). Do not bring those back.
- **The lights in the name** (owner, 24 Dec 2026: "now and then the AI should be LED, colourful"). In the header, "AI" becomes a small LED board for about five seconds, then waits in ink. Six shows in `src/editions/led.ts`, one of them a face that winks. By night the letters stay lit. Off for readers who ask for less motion, off screen and in a hidden tab.
- **One family.** Martian Grotesk for the ink, and our own drawing of the same letters on a grid, 15 cells to the em (`src/fonts/grid.woff2`). Running text stays Literata, small print Schibsted Grotesk. Cells are for large sizes only, 24px and up.
- The licence is in `src/fonts/OFL-MartianGrotesk.txt`. `type-metrics.ts` and `nameplate.ts` are read from the same files.

# The author's page (25 Dec 2026)

Asked for by the owner: a page like the ones that win newspaper design awards, one writer and one picture at a time,
opening with a passage from his book, open to academics under their own names. `/authors` shows the newest page,
`/authors/<slug>` keeps each one. It is a menu line under Ideas, not an eighth section.

- **Content:** `PAGES` in `src/lib/authors.ts`. A page has a day and a signature: it appears by itself on its day (Ottawa
  time) once `approvedBy` names an editor. `null` is a draft, seen in development only (or with `VITE_AUTHOR_DRAFTS=1`
  in a preview build). When no new page is due, the last one stays.
- **Unsigned text still travels in the site's code.** Before merging to main, take out pages nobody has signed.
- **Drawings** (owner, 25 Dec 2026: the first 3D cave was "not very good", make them like award-winning graphics):
  flat ink on newsprint, one colour, one idea that is understood in a second. The headline is part of the drawing
  (`stage`): inside the cave, beside the hand, or in the light from the door. No 3D, no gradients, no faces.
  Four files per page in `public/img/authors`: `<slug>.webp` (2880 wide), `-tall` (1170 wide, phones), `-s` (720 x 405)
  and `<slug>.jpg` (1200 x 675, share card). They are drawn in code: `scripts/authors/README.md`.
- **One figure, once** (owner, 25 Dec 2026): the seated person belongs to the cave drawing only. No repeats in panels or
  on other pages; where a panel needs weight, use type. The person sits on a line of their own with clear paper under
  it: no letter may touch the figure. Look at an enlarged crop before showing it.
- **The woven cave** (owner, 25 Dec 2026: "part of it made with the writing, and the person in the middle, the same"):
  with `woven`, the passage itself is part of the wall. From 1200px the text stands left and right of the person, cut to
  the cave's outline; up to 600px the opening hangs over the person and narrows towards them; in between, two plain
  columns. It is live text in the book's order, cut with `shape-outside`. The outlines come from `cave.py`, `css()`.
- **Book text** is exact. `scripts/authors-test.ts` keeps a fingerprint of every passage and counts the words taken.
- **The invitation** has no form of its own: it opens the reader's email to the editor or goes to `/tips`. The sheet
  that prints the visitor's name works in the browser only.
- Style sheet: `src/authors.css`, loaded only by these two routes.
