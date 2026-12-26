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

## A picture for every story (26 Dec 2026)
A real photo beside every story, or a picture made for that one story. Never a picture put together from a kit of icons:
the owner saw three and turned them down the same day.
- **The newsroom's own runs** look for a real photo (`scripts/newsroom/photo.ts`). The page designer names what a camera
  could see in the story; we search Wikimedia Commons, assessed quality images first; the code keeps CC0, public domain,
  CC BY and CC BY-SA files at least 1600 pixels wide, landscape, with no restriction noted and not used before. Then a model
  looks at up to six of them and picks one or none. No recognisable people, no logo of a company outside the story, nothing
  a reader would take for a place or product it is not. The file and its credit are kept with the story (`cover.art`).
- **None fits**: the story shows a photo from our library, as before. `NEWSROOM_PHOTOS=off` turns the search off.
- **A big story** can get an illustration made for it by hand (a 3D scene built in code, one idea, no faces, no logos). The
  newsroom cannot make these itself. Same field, with an empty licence; the credit then says we made it.
- Our own film or a hand-made cover still goes first.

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
