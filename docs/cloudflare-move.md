# Moving aibroadsheet.com from Lovable to Cloudflare

Status on 25 December 2026: prepared, not switched. The live site is still served by Lovable. Nothing in this
repository changes the domain; the owner's explicit yes comes first.

## What the trial copy showed (25 December 2026)
- Same code as the live site: 36 addresses gave the same status codes, titles and languages.
- Front page: first byte after about 0.10 s on the copy and 0.12 s on the live site (median of 15).
- Server work per page: median 26 ms, 90% under 85 ms, longest 764 ms. The free plan allows 10 ms, so the
  Workers Paid plan (5 USD a month, 30 million ms included) is needed.
- Two files came from Lovable's storage: the logo and a fallback for the brand font. Pages now use the copies in `public/`.
- Not tested: form deliveries, the Keeper's answers and voice, the editor tools. They need the keys below.

## Before the switch
1. Build and prepare: `npm run build`, then `node scripts/prepare-site-host.mjs`, then
   `npx wrangler deploy --config .output/server/wrangler.json`. This makes the Worker `aibroadsheet-site` with no public address.
2. The owner types the keys the live site uses into that Worker (Settings, Variables and Secrets, type Secret). Never in
   chat or in the repository. Names the code reads: `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `EDITOR_PASSCODE`,
   `SUBSCRIBE_WEBHOOK_URL`, `SUBSCRIBE_WEBHOOK_SECRET`, `TIP_WEBHOOK_URL`, `TIP_WEBHOOK_SECRET`, `ELEVENLABS_API_KEY`,
   `KEEPER_SIGNING_SECRET`, `CONVAI_API_KEY`, `CONVAI_CHARACTER_ID`. Only copy the ones set in Lovable; daily caps are optional.
3. Choose how a merge reaches readers: connect the Worker to this repository in Cloudflare (Settings, Builds). GitHub asks
   the owner to confirm by email. Until then a deploy is a manual step.
4. Download the original brand uploads from Lovable (`src/assets/*.asset.json` lists them) and keep them.

## The switch
Attach `aibroadsheet.com` and `www.aibroadsheet.com` to `aibroadsheet-site` as custom domains, replacing the two A records
that point to Lovable (`185.158.133.1`). Leave every MX and TXT record alone: they carry the email. The Worker sends
`www` and `http` to `https://aibroadsheet.com`.

Then check: front page, a story, a French page, a film, a Young Lab game, `/sitemap.xml`, `/rss.xml`, `/robots.txt`
(must not say `Disallow: /`), a form, and that no page answers with `X-Robots-Tag: noindex` by mistake.

## The way back
Detach the two custom domains and restore both A records (DNS only, not proxied). Keep the Lovable project
published until the new host has run without trouble for a while.

## What changes
- Lovable's visitor statistics stop. Cloudflare Web Analytics and the opt-in Google Analytics stay.
- Publishing no longer needs Lovable. `app.aibroadsheet.com` is a separate Worker and is not affected.
- The newsroom, film and watch jobs run in GitHub Actions and are not affected.
