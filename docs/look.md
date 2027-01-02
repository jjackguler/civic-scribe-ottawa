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

## How a story looks (owner, 26 Dec 2026: "2 ve 3 güzel", then on the page with the chairs: "always like this")
**One large thing per page.** The photo, the words, the object or the headline: never two of them. Around it, room.

By hand, for the few stories that earn it (`cover-specs.ts`):
1. **One object, black and white** (kind `object`, files in `public/img/objects`): a plain real thing that carries the fact,
   as big as the page allows, to scale when it stands for a number (100 chairs for about 100 people). Fine detail stays
   continuous; one large thing gets a halftone. No faces, logos, toys, robots or stock metaphors. If it needs explaining,
   use something else. It keeps its paper at night. An object belongs to its story: don't lend it to another one.
2. **The editor's pencil** (kind `pencil`): somebody's words, struck out and corrected after a person has read both sources.
   A test holds the count. Other colour fields (sky, coral, black) are for hand-made pages only.

**Since 1 Jan 2027 the front page no longer uses the calm page: see "Newspaper pages" at the end of this file.** The order of what is large (photo, words, headline) still holds.

Until then, by itself, for every other story. The plain sheet or the yellow one, black ink,
the same column as the page with the chairs, an empty margin that only holds the small print, text in two columns, no dek,
no cells in the headline (`plain` in `type.ts`). What is large, in this order:
1. A real photo of the story's own subject (`photo.ts`), wide and in black and white; the story page shows it as it was taken.
2. A sentence of the announcement, letter for letter (`scripts/newsroom/quote.ts`), at most 125 characters, with one pencil
   line under a phrase or a ring round a number. The headline is small below it. The words are cut from the official text by
   code; a model only picks one by number. No line from a wire, a customer story, a named person, an advert, or a story about
   harm or a dispute; no "we", no "you". Only in the language it was written in. The pencil never asks, corrects or strikes out.
3. The headline alone. That is a page, not a gap, and most days it is this one.

**White, then yellow** (`pickLeads` in `cover-art.ts`; owner, same day: "white and that yellow suit the page"). The front page opens
with a white page and a yellow one under it. Yellow goes on words, a headline or a quotation: a story with a photo has its picture
already, so it keeps the plain sheet and the next words story takes the second place. If the first page is a hand-made coloured
one, the second is white. In a longer run of pages every second one may be yellow; two never touch.

**After those two**: one composed page (`src/editions/sheet.ts`, see "Composed pages" below).
On the story's own page the headline is the large thing, so the quotation stays on the front page.

Tried on 26 Dec and turned down ("too cluttered"): a large quotation over a large headline, a dek and three columns, on a new
colour every day. The photo cut into kites and stars, prices hanging as pendants and speech bubbles no longer come up by themselves.

## Off the front page
The video stage (videos are at /originals), the 60 seconds (/app?sixty=1), the newsletter form (/newsletter)
and the long Canada and "Elsewhere" lists (/canada, /news). Their components are still in the code.

## The pages about the paper, and Listen (28 Dec 2026)
`/about` and `/standards`: the folio, one large statement, a few columns, then numbered chapters (`src/components/about/Chapters.tsx`, `<details>`).
Closed, a chapter is a red number, its name and one line. The whole text is in the page either way. The chapters are not under `.ed`, so the ledger's
stamps and the desk walkthrough keep their own look inside them. `/listen`: our show large, interviews on black, other podcasts in two columns, the rest behind a button.
Styles: the end of `src/sheet.css`. The large words use the sturdy cut like every other headline.

# The editions design (24 Dec 2026)

Chosen by the owner after example pages in the spirit of award-winning weekend papers ("Taslağı kur").
Principles taken from them, nothing copied: white paper and hairlines, one very large cut-paper picture with
the text running around it, numbers as pictures, a different layout for each kind of story.

**Voices.** Ink (`--font-masthead`, `--font-ink`, `--font-poster`) for names and headlines, cells (`--font-grid`) for
what machines say and count, Literata to read, Schibsted Grotesk for the small print. See "Two hands" below. Fonts are
self-hosted (OFL). No thin strokes anywhere (owner, 24 Dec 2026). The display serif of the composed pages is set in its sturdiest cut for that reason (see "Composed pages").

**Code.** `src/editions.css` (loaded after `look.css`; short class names only under `.ed`),
`src/components/editions/` (React), `src/editions/` (framework-free: map, pen, crossword, cartoon; each
loads only in the browser, only on its page). `scripts/editions-test.ts` runs in the production checks.

**Eight sections** (`src/lib/sections.ts`): News, Canada, Checked, Ideas, Lab, Immersive, Open Desk, Watch. Every page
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

The film about the paper itself (2 min 2 s, 27 Dec 2026) is `OwnFilm.tsx`, under the shelves of Watch at `/originals#our-film`, with a link in the page's head. The MP4 is on the
`media` branch in `films/`, pinned by commit (under 20 MB, jsDelivr's limit). It is not in `originals/manifest.json`, so it stays off the
front page's lamps, the feeds and the app. It shows the author's page as it looked that day: change the film when that page changes.

## The day's own front page (24 Dec 2026)

`src/editions/covers.ts` draws the pages. By hand: an object, the pencil, things that hang to scale (a price), speech that
interrupts the text (a voice), doors to knock on (a count), a ledger (promises), and the drawn picture with text around
it (`cover-art.ts`). New ones follow "How a story looks" above.

- **By hand:** read the story, find its shape, add its id to `COVERS` in `src/lib/cover-specs.ts` in both
  languages. Only the headline, one line and labels are written there; the text comes from the summary, and
  every figure must be in it. It leads for a day and a half.
- **On its own:** a newspaper page (see "Newspaper pages", 1 Jan 2027).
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

## Section pages (26 Dec 2026)
Owner: the front page is good, but News, Canada, Checked and the rest drowned in text and links, felt fake, and lost the films. "The hero and
the sideways turning were beautiful." "Keep one design language." One order on every section page, in `src/stage.css`:

1. **The stage** (`src/editions/stage.ts`): pages side by side, one large thing on each. Black for a film, white and yellow for our summaries. It
   is the front page's first hero (until 24 Dec) in today's type. A native row that scrolls and snaps; arrows, keys, one line for each page. It turns by itself once
   through, only on a wide screen with a mouse, and stops for good at the first touch. A film plays where it stands.
2. **The composed page** (since 27 Dec, below), and behind "Older stories" the rest as headlines: the day and the source in the margin, a hairline between them.
3. **A rail of films** on black. The full-screen player is `src/editions/player.ts` (the lamps use it too).

- What stands where is decided in `src/lib/panels.ts`, one pure module for the server, the browser and the tests.
- No other outlet's headline and no advertisement on the front page, News or Canada. The outlets we summarize are named beside each headline, and linked inside
  the summary. Links that leave the site: official releases on /government, official pages on /funding, evidence on /reality-check, sources on /week.
- Checked: only a claim signed as false gets the red ring.
- One number on yellow, as big as the page: the open funding programs on Canada.
- Three layouts: computer, tablet (1040 px and down), phone (760 px and down). The stage's height leaves room for its own arrows on the first screen.
- The footer (`.ft`): the name, seven sections, five links; every other page is folded under "All pages".
- The lamps are back since 30 Dec 2026, as the first row of the front page (see "Moving collages").

# Composed pages (27 Dec 2026)

Owner: "design this paper like the SND award papers I gave you: page structure, fonts, outsize, use of image and graphic, spacing."
Principles only, nothing copied. Code: `src/editions/sheet.ts`, `src/sheet.css`, `sheetOf` and `figureOf` in `src/lib/panels.ts`.

| What we do | Where the principle was seen |
|---|---|
| Folio: the name of the page, its sections, its number; at the foot, the pages before and after it with large numerals (`Folio`, `Turn`) | de Volkskrant's folio lines, Weekendavisen's index strip |
| A white page set into the black; one film at its side | Politico Europe's white pages held by one strong picture; the owner's "words on black are a good language" |
| A short thick bar over the standfirst, hairlines between columns, a first letter over three lines | Politico Europe, de Volkskrant |
| One number as wide as the page; "n % of …" also as a hundred lamps | de Volkskrant's 170 and its rows of lamps |
| The stack of chairs leaves the page at the top | the owner's own page; Weekendavisen's dragon, de Volkskrant's cat |
| "False." and the 6 of the funding programs, as large as their page | the same |

- **One thing on a page is outsized.** Everything else keeps to twelve columns, 40 px apart.
- **Four voices, one job each:** Literata in its bold (`--font-display-serif`) for the lead, a number, a first letter; AIB Ink for the second
  story and poster words; Literata regular for text and the quiet story; Schibsted Grotesk for the standfirst and small print.
- **Bodoni Moda is gone for good** (owner, 1 Jan 2027, about the headlines: "don't use this font"). No serif with hairlines comes back in its place: the display weight is 700 to 800.
- An outsized figure is always whole, with air around it (owner, 27 Dec 2026, about a 6 that ran under the band above). Never crop one for effect.
- **A share is drawn only when the cover line says "of …"** (`figureOf`). Growth, prices and names are never drawn as lamps.
- The verdict is that large only for a check the editor signed as false.
- The lead's columns come from the story (`getSheetText`), at most about 130 words. Without it the page uses the summary.
- Tablet keeps the white and black sides; the phone is one column with the film running off the right edge.

# Moving collages (30 Dec 2026)
Owner: "Why did we break this layout, it was beautiful, let's go back to it." "Don't remove the name Lab." "Immersive Journalism and Open Desk are what
sets us apart." "Very creative collages, moving, on every page." "Not only our own films." "The films as lamps can stand at the very top, like stories."
"I don't want an AI paper that is empty text."

**The front page, top to bottom:** films as lamps (tap one, it plays) → the pages that turn sideways, now stories drawn as collages with two films
between them (`frontStage`) → the white page → the yellow page → *Immersive Journalism* → The Brief → the number → the Stack → *Open Desk* → your page,
desks, map, back page → *Lab* → Canada, guides, letter. The composed page of 27 Dec stays on News and Canada, not here.

**A scene** (`src/editions/collage.ts`, `src/collage.css`): one word as large as the page, one old picture cut out with a white edge and printed in dots,
torn newsprint, flat colours. Pieces settle a few times a second (`steps()`), like paper moved by hand. It plays while it is in view, again when tapped,
and stands finished for a reader who wants no motion. The newsprint is our own past summaries.

| Where | Picture | Rights |
|---|---|---|
| News | Newspaper press, R. Hoe & Co., old print | public domain |
| Canada | *Shooting the Rapids*, Frances Anne Hopkins, 1879 | public domain |
| Immersive | RMS Titanic, F. G. O. Stuart, 10 April 1912 | public domain |
| Open Desk | Imperial 55 typewriter | CC0 |
| Watch | *The Horse in Motion*, Eadweard Muybridge, 1878, all eleven strides | public domain |
| 1 million satellites | Earth, Apollo 17, NASA, 1972 | public domain |
| AI-written complaints | figure from *Lawyer Going to Court*, Thomas Couture, about 1860 | public domain |
| Checked, Lab, legs and wheels | drawn in code: a magnifying glass, glass letters, letters that walk | ours |

- **An old picture is never passed off as a photo of the news.** It is cut out, printed in dots, and named in a small line with its year. No face is changed.
  Check the licence on the picture's own Wikimedia Commons page before using a new one; share-alike licences (CC BY-SA) stay out.
- **Every new story moves without anyone drawing it:** its number rolls on paper strips (`paperNumber`), or its headline is cut out word by word
  (`paperWords`). Names, prices and numbers are the coral pieces. A scene for one story: draw it, then name it in `src/lib/scenes.ts`.
- **A picture never covers a word, and two pictures never run into each other** (owner, 1 Jan 2027: "pictures, titles, places like Ideas and The Brief run into each other").
  A scene is a small grid: the word in `.kg-hd`, the picture in `.kg-pc`, a running strip in `.kg-ft`. Each part cuts off what leaves it, so it holds in the middle of a movement too.
  The magnifying glass stands beside the claim, never on it. Loose papers keep a gap. Only the press and its strip, a ship and its waves, and the typewriter and its page touch: each is one thing.
- On a phone a page of the stage is as wide as the phone: no edge of the next page shows.
- A picture belongs to its place: the horse is Watch, the ship is Immersive. Don't lend them out.
- Only `transform`, `opacity` and `clip-path` move. A scene out of view is paused.

# Newspaper pages (1 Jan 2027)
Owner, about the white page, the yellow page and The Brief: "These parts have no newspaper identity. The top is good. We have to build one here, one that
holds whoever comes in. Moving collages, for example. Like the news sites that won SND awards." The lamps, the sliding screen and everything above stay as they are.
Code: `src/editions/front.ts` (the pages), `src/editions/cuts.ts` (the collages), `src/front.css`.

**Seen where** (Society for News Design, digital winners of 2025 and 2026; principles only, nothing copied):

| Principle | Where it was praised or seen |
|---|---|
| Design and reporting made together; a small moment that stays in the memory | The New York Times, World's Best-Designed Digital 2026 (judges) |
| Type, drawing and moving pictures as one voice, with restraint | The Washington Post, 2025 (judges) |
| Every story has its own colour field and its own picture; pieces are numbered | The Pudding, 2025 (judges, and its front page) |

**Three pages, each composed in its own way, never one template three times:**
1. **Page 1, white.** The serif headline over the full measure, a collage that runs off the left edge, two columns of text, and what we don't know yet in the side column.
2. **Page 2, yellow.** A collage as wide as the window, the headline in ink, the story as three numbered facts (`thirty` of the article), then the open questions.
3. **Page 3, The Brief.** Five stories built like an apartment block: one large flat, one tall, three small; picture on top in one and at the foot in the next; every floor ends level.

Each page has a folio (subject, day, page number between a thick and a thin rule) and ends with the way to the next page. The names of the pages are ours, not a reader's task: everything also works as one long scroll.

**What this changes from 26 Dec:** these three parts are no longer quiet rows with an empty margin, and something moves on each of them. Still true: no photo but the story's
own subject, the picture never covers the article's text, white then yellow and never two yellow, no thin strokes, a reader who wants no motion sees finished pictures.

**The collages make themselves.** Every new story gets one from its own word or number (`cutFor`), so no picture can mislead:
- *By subject*, when the headline says so: a strip cipher that rolls into the word (encryption, passwords), open boxes whose contents hop and never get out (sandboxes),
  exactly as many slips as the story counts (10 to 100), a number on rolling strips with its line under it.
- *By its word*: letters on their own papers, rows running against each other, a sheet that changes the colour of the word, letters that step up one by one. Neighbours never move alike.
- *By hand* (`BY_HAND`), for a story a person has read: two opposite papers that both get the stamp, letters that rise.
- A subject cut is for its subject only. Add one when a subject comes back often, not for a single day.
- Only `transform`, `opacity` and `clip-path` move, a few steps a second, and only while in view.

## Colour and pictures on the front page (2 Jan 2027)
Owner, 1 Jan 2027: "the front page should have a bit more colour and more pictures, fun, not like a blog, this is a newspaper." The top
(ears, name, lamps, sliding screen) stays. What read as a blog was below it: one story to a band, band after band, and almost no photo,
because 0 of 123 stories came with a picture we may use. So:

- **Page 1 holds five stories**, not one: the lead with a large picture, the second story on a yellow field inside the page, three short ones at the foot.
- **Page 2, "Then and now"** (`PicturePage`): three to seven recent stories on a wall of fields, each beside a thing from the archive.
- **Page 3** is The Brief, **page 4** the idea, the cat and the desks on three fields, **page 5** Canada with a picture of a thing Canada made. A page
  with nothing to show is left out and the numbers close up. Canada's stories are kept for its page.
- **The guides** are an index, like the last page of an almanac, not six cards.
- **Eight fields** in `src/front.css`: ink, pine, plum, lake, rose, mint, sky, sun. Coral stays for small things; no orange field. The deep ones keep their colour
  at night, the light ones go dark and hand it to their letters. Two neighbours never share a field.
- Words stand under a picture, never on it. Fields touch without a gap and without a frame: no cards, no shadows, no round corners.

### The picture archive
`src/lib/archive.ts`. An old thing that once did a similar job, chosen by a narrow word test on the English headline; no match, no picture. Every one
says "From the archive" first, then what it is. Only `own` may say "Photo": it shows the story's own subject, with the date. This does not
loosen "Its own picture, or none": an archive picture is never captioned as the story's photo, never shows a person who can be recognised from
today, and never stands on the story's own page. To add one: a file in `public/img/archive`, its entry, its licence here.

| File | What | From (Wikimedia Commons) | Licence |
| --- | --- | --- | --- |
| rotor | Enigma rotor, taken apart | ENIGMA Wired Rotor - National Cryptologic Museum - DSC07768.JPG, Daderot | CC0 |
| enigma | Enigma machine | T ENIGMA - National Cryptologic Museum - DSC07756.JPG, Daderot | CC0 |
| launch | Falcon 9 with Starlink satellites, 19 May 2023 | SpaceX, Falcon 9 Starlink 6-3, May 19 2023 (52911023850).jpg, Charles & Maggie Boyer | CC0 |
| dial | British telephone dial | GPO 10H47 rotary dial, Britain - Telephone Museum - DSC08170.jpg, Daderot | CC0 |
| cards | Copyright card drawer, Library of Congress | Copyright Card Catalog Drawer.jpg, Michael Holley | Public domain |
| waltz | Muybridge's picture disc, 1893 | Phenakistoscope 3g07690u.jpg, Library of Congress | Public domain |
| balloon | Montgolfier balloon, 1783 | Montgolfier 1783 LA2-Blitz-0246 blank.jpg | Public domain |
| core | Core memory, 1960s | Primitive Magnetic Memory.jpg, Steve Jurvetson | CC BY 2.0 |
| ticker | Edison's stock ticker, 1873 | Thomas Edison stock ticker NMAH-JN2014-3625.jpg, Jaclyn Nash | Public domain |
| canadarm | Canadarm2, 16 February 2022 | ISS-66 The International Space Station's Canadarm2 robotic arm.jpg, NASA | Public domain |

What moves: the disc is spun thirteen stops to a turn, so the couple really waltzes; the dial is dialled and runs back; the balloon rides; the rocket draws its arc once.

### Copyright first (2 Jan 2027)
Owner: "never, ever take a work from somewhere exactly as it is and use it. Copyright first."
- Anything drawn for the paper is drawn by us, from nothing. No tracing, no work copied with a few changes, no look-alike of a known work or character.
  Keep the file that drew it in the repository, so that its origin can be shown.
- The cat on the front and back page had its outline from a player of Google's Quick, Draw! (CC BY 4.0), without a credit beside it. It was replaced on
  2 Jan 2027 by a cat of our own (`scripts/assets/cat.py`).
- The back page still lends Quick, Draw! drawings to readers who can't draw; `DrawingCredit` names the source beside them.
- Freely licensed archive pictures stay, always with their source beside them (owner, 2 Jan 2027: "Kaynağıyla kalsın").
