# AI Research Watch

A recurring series (the owner, 1 Jan 2027). Each article reads one study or one first-hand account of AI.
Addresses: `/research-watch`, `/research-watch/<slug>`, and the same under `/fr`.

**The one rule of the page:** a reader always sees whose words they are reading. Academic research, a practitioner's observation and
our own analysis each have a name in the margin beside the text. Our closing section, "The AI Broadsheet perspective", lies on a white
field of its own. What we propose is called our proposal.

## Add an article
1. Read the original in full. Write down what you could not read (an abstract is not the paper).
2. Copy `scripts/fixtures/research-watch/example-study.json`, rename it to the slug and fill it in. **Keep the draft outside this
   repository until the editor approves it: the repository is public.**
3. Give every stretch of text a `voice`: `source` only for what the source itself says, `ours` for everything else, examples included.
   `tag` changes the small line under the name ("Our example, not the paper's").
4. Write the `note`: what kind of text it is, what we read, and whether we repeated anything.
5. After approval: set `publishedAt`, `approvedBy` (a person's name) and `aiAssisted` (true prints the AI label), and put the file in
   `src/content/research-watch/`. The series page, the menu, Ideas, the sitemap and `/llms.txt` follow by themselves.

`scripts/research-watch-test.ts` runs in the production checks and stops a file that breaks these rules.

## How it is made
`src/lib/research-watch-schema.ts` (rules), `src/editions/research.ts` (the pages, as strings), `src/research.css`, and the two routes.
On the series page the newest article stands on white, the next on yellow, older ones are quiet rows. An academic source opens on sky,
a practitioner's on yellow. French is optional: without it the French address shows the English text, says so, and points search engines to the English page.
No byline is claimed: in the structured data the author is AI Broadsheet.
