# The bright look (23 Dec 2026)

Chosen by the owner after four rounds of clickable previews: white page, orange, yellow and sky blue in
big flat fields, black in between, and the **Stack** as the front page.

- Colours are the site's own tokens, reset in `src/look.css` (loaded after `styles.css`), so every page
  follows. The front-page and story pieces there are all named `lk-*`; components live in `src/components/look/`.
- Light for everyone. Dark only when the reader picks it (`src/lib/theme.ts`).
- Text on sun, sky and coral is ink. Orange with dots belongs to Sir Jack only.

## Black, each time in another shape
A slanted field behind the stack, a tab on the Daily Three and "In 30 seconds", bars over what we don't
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
