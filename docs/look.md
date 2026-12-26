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
| Canada, Worth your coffee | older summaries, with their own picture if they have one |

Clippings, followed questions, stamps and "learned this week" stay in the reader's browser
(`src/lib/look-store.ts`, keys start `aib-`). Nothing is sent.

## Its own picture, or none (26 Dec 2026)
**Never a misleading photo** (owner's rule). A photo of a Toronto building stood beside a story about OpenAI's Toronto
office; a reader takes it for the office. "Illustrative photo" in small print does not repair that.
- **A real photo** runs only when it shows the story's own subject: that product, machine, spacecraft or building. Never
  something like it, never the town. `scripts/newsroom/photo.ts` holds the line: the article must name the subject, the
  Commons file must name it too, a model must confirm it is the very thing, and the caption says what it shows. Licences:
  CC0, public domain, CC BY, CC BY-SA. No recognisable people. `NEWSROOM_PHOTOS=off` turns the search off.
- **Everything else** runs in one of the two ways below, or on its headline alone. The 17 still lifes made in 3D on 26 Dec
  were turned down the same day ("are we making a newspaper with children's toys?"), and nothing stands in for a photo.
- **A big story** can get an illustration made for it by hand, kept with the story (`cover.art`, empty licence).
- Never a picture put together from a kit of flat icons: the owner turned that down on 26 Dec too.
- The 37 stock photos used until 26 Dec 2026 are gone. Beside live stories they showed, among others, a co-working space in
  Hull for OpenAI's staff, a data centre in India for one in Canada and somebody else's phone for a new phone.
- Our own film or a hand-made cover still goes first.

## Two ways to show a story (owner, 26 Dec 2026: "2 ve 3 güzel")
One treatment per story, whichever carries its point.
1. **The editor's pencil** (`src/editions/pencil.ts`, `src/pencil.css`): the announcement's own words, large, in the body
   face, named and linked above. A pencil line under one phrase, or a ring round one with a number.
   - Automatic (`scripts/newsroom/quote.ts`): the words are cut from the official text by code, a model only picks one by
     number, so they are letter for letter or absent. No line from a wire, a customer story, a named person, an advert, or
     a story about harm or a dispute; no "we", no "you". Only in the language it was written in.
   - The pencil never asks, corrects or strikes out by itself. That says somebody is wrong, so a person reads both sources
     and writes the page by hand (`cover-specs.ts`, kind `pencil`). A test holds the count.
   - Field by day: paper, sun, black, sky (`QUOTE_TONES`). The pencil is `--pencil`.
2. **One object, black and white** (`cover-specs.ts`, kind `object`, files in `public/img/objects`): a plain real thing
   that carries the fact, as big as the page allows, to scale when it stands for a number (100 chairs for about 100
   people). By hand, for the few stories that have one. Fine detail stays continuous; one large thing gets a halftone.
   No faces, logos, toys, robots or stock metaphors. If it needs explaining, use the pencil. Keeps its paper at night.
- No line at all: the headline fills the page (`cutCover` with no image). That is a page, not a gap.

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
