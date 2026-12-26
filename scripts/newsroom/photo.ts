/**
 * A real photo for the story, or none (owner, 26 Dec 2026: the drawn icon pictures "failed").
 *
 * The page designer names what a camera could see in this story (a place, a building, an object).
 * We look for it on Wikimedia Commons, keep only files whose licence lets a site with advertising
 * use them, sharp and wide enough for the page, never one we have used before. Then a model looks
 * at the few that are left and picks the one that fits, or none. A story without a good photo keeps
 * a photo from our own small library (src/lib/topic-images.ts): never a weak one, never a drawing
 * from a kit.
 *
 * Free: the search and the files cost nothing. The look costs about one short model call.
 */
import type { StoryArt } from "../../src/lib/newsroom-types";
import type { Models } from "./models";

export type PhotoOrder = { search: string[]; shows: string };
export type Candidate = { page: string; title: string; about: string; author: string; license: string; licenseUrl: string; width: number; height: number; quality: boolean; thumb: (w: number) => string };
export type Found = { art: Omit<StoryArt, "file" | "small">; big: Uint8Array; small: Uint8Array };

const API = "https://commons.wikimedia.org/w/api.php";
const AGENT = "AIBroadsheetNewsroom/1.0 (https://aibroadsheet.ca)";
const SECONDS = 20_000;
/** Commons serves these widths from its cache. */
const BIG = 1280, SMALL = 500;
const MAX_LOOK = 6;

/** Licences that allow reuse on a site that carries ads, with credit. Never NC or ND, never "fair use". */
export function licenseOk(name: string): boolean {
  return /^(cc0(\s+1\.0)?|public domain|cc by(-sa)? [1-4]\.\d)( [a-z]{2,3})?$/i.test(name.trim());
}
const plain = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, " ").replace(/&lt;|&gt;/g, "").replace(/\s+/g, " ").trim();
/** What we never put beside a story, whatever the licence says (family-safe rule; no identifiable people). */
const NEVER = /\b(nude|nudity|naked|topless|erotic\w*|sex\w*|lingerie|bikini|swimsuit|fetish|corpse|dead|execution|gore|swastika|portrait|headshot|selfie|girl|boy|child|children|baby|model posing)\b/i;

export function readOrder(raw: unknown): PhotoOrder | null {
  const r = raw as { search?: unknown; shows?: unknown } | null;
  if (!r || typeof r !== "object" || !Array.isArray(r.search)) return null;
  const search = r.search.filter((x): x is string => typeof x === "string").map(x => x.replace(/["|:\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60)).filter(x => x.length > 2).slice(0, 3);
  return search.length ? { search, shows: typeof r.shows === "string" ? r.shows.slice(0, 200) : "" } : null;
}

/** Keep the files we may use and would want to: right licence, landscape, large, no restriction noted. */
export function usable(pages: unknown[], used: Set<string>): Candidate[] {
  const out: Candidate[] = [];
  for (const p of pages as { title?: string; index?: number; imageinfo?: { width?: number; height?: number; mime?: string; thumburl?: string; descriptionurl?: string; extmetadata?: Record<string, { value?: unknown }> }[] }[]) {
    const i = p.imageinfo?.[0], x = i?.extmetadata ?? {}, v = (k: string) => plain(String(x[k]?.value ?? ""));
    if (!i?.width || !i.height || !i.thumburl || !i.descriptionurl) continue;
    if (!/^image\/(jpeg|webp)$/.test(i.mime ?? "")) continue;
    const page = i.descriptionurl, title = (p.title ?? "").replace(/^File:/, "").replace(/\.\w+$/, "");
    const license = v("LicenseShortName"), author = v("Artist").slice(0, 80), about = v("ImageDescription").slice(0, 240);
    const url = new URL(i.thumburl);
    if (url.protocol !== "https:" || !/(^|\.)wikimedia\.org$/.test(url.hostname) || !/\/\d+px-/.test(url.pathname)) continue;
    const ratio = i.width / i.height;
    if (used.has(page) || !licenseOk(license) || v("Restrictions") || i.width < 1600 || ratio < 1.25 || ratio > 2.4) continue;
    if (!author && !/^(cc0|public domain)/i.test(license)) continue;
    if (NEVER.test(`${title} ${about}`)) continue;
    const base = `${url.origin}${url.pathname}`;
    out.push({ page, title, about, author: author || "Wikimedia Commons", license, licenseUrl: safeLicense(v("LicenseUrl")), width: i.width, height: i.height, quality: /quality|featured|valued/.test(v("Assessments")), thumb: w => base.replace(/\/\d+px-/, `/${w}px-`) });
  }
  return out;
}
const safeLicense = (u: string) => /^https?:\/\/creativecommons\.org\//.test(u) ? u.replace(/^http:/, "https:") : "https://commons.wikimedia.org/wiki/Commons:Licensing";

async function get(url: string, transport: typeof fetch): Promise<Response | null> {
  try {
    const res = await transport(url, { headers: { "user-agent": AGENT }, signal: AbortSignal.timeout(SECONDS) });
    return res.ok ? res : null;
  } catch { return null; }
}

async function search(words: string, assessed: boolean, transport: typeof fetch): Promise<unknown[]> {
  const q = new URLSearchParams({
    action: "query", format: "json", formatversion: "2", generator: "search", gsrnamespace: "6", gsrlimit: "10",
    gsrsearch: `${words} filetype:bitmap filew:>1600${assessed ? ' incategory:"Quality images"' : ""}`,
    prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: String(BIG),
    iiextmetadatafilter: "Artist|LicenseShortName|LicenseUrl|Restrictions|Assessments|ImageDescription",
  });
  const res = await get(`${API}?${q}`, transport);
  const body = (await res?.json().catch(() => null)) as { query?: { pages?: { index?: number }[] } } | null | undefined;
  return (body?.query?.pages ?? []).sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
}

const LOOK = `You are the photo editor at AI Broadsheet, a news site read by families. You see numbered photos and one story. Pick the ONE photo a good newspaper would print beside this story, or none.
Pick a photo only if all of this is true:
- A reader sees at once what it has to do with the story. A loose mood picture is a no.
- It is sharp, well lit, well composed and looks like today.
- No person can be recognised in it. No nudity, violence, accident or anything sexual or upsetting.
- No sign, logo or product of a company that is not in the story.
- It cannot be mistaken for something it is not: a photo of another office, product or event that a reader would take for the one in the story is a no.
Be strict: "none" is a good answer and a weak photo is not.
Return {"pick": the number, or 0 for none, "why": a few words, "alt_en": what the photo shows, at most 15 words, naming the place when the description gives it, "alt_fr": the same in Canadian French}.`;

export async function findPhoto(m: Models, story: { id: string; headline: string; news: string }, order: PhotoOrder, used: Set<string>, transport: typeof fetch = fetch): Promise<{ found: Found | null; note: string }> {
  const seen = new Set<string>(), list: Candidate[] = [];
  for (const assessed of [true, false]) {
    for (const words of order.search) {
      if (list.length >= MAX_LOOK) break;
      for (const c of usable(await search(words, assessed, transport), used)) if (!seen.has(c.page) && list.length < MAX_LOOK * 2) { seen.add(c.page); list.push(c); }
    }
  }
  if (!list.length) return { found: null, note: `photo: nothing usable on Commons for "${order.search.join('", "')}"` };
  const look = [...list.filter(c => c.quality), ...list.filter(c => !c.quality)].slice(0, MAX_LOOK);
  const thumbs = (await Promise.all(look.map(async c => ({ c, img: await jpeg(c.thumb(SMALL), transport) })))).filter((x): x is { c: Candidate; img: Uint8Array } => !!x.img);
  if (!thumbs.length) return { found: null, note: "photo: the files could not be fetched" };
  const r = await m.json<{ pick?: unknown; why?: unknown; alt_en?: unknown; alt_fr?: unknown }>("designer", "writer", LOOK,
    JSON.stringify({ story: { headline: story.headline, news: story.news }, wanted: order.shows, photos: thumbs.map((t, i) => ({ number: i + 1, title: t.c.title, description: t.c.about })) }),
    { id: story.id, attempt: 1, images: thumbs.map(t => ({ type: "image/jpeg" as const, data: Buffer.from(t.img).toString("base64") })) }, 500);
  const n = Number(r?.pick), hit = Number.isInteger(n) ? thumbs[n - 1] : undefined;
  if (!hit) return { found: null, note: `photo: none of ${thumbs.length} fits${r?.why ? ` (${String(r.why).slice(0, 80)})` : ""}` };
  const big = await jpeg(hit.c.thumb(BIG), transport);
  if (!big) return { found: null, note: "photo: the chosen file could not be fetched" };
  const s = (v: unknown) => (typeof v === "string" && v.trim() ? v.replace(/\s+/g, " ").trim().slice(0, 160) : hit.c.title);
  return { found: { big, small: hit.img, art: { alt: { en: s(r?.alt_en), fr: s(r?.alt_fr) }, author: hit.c.author, license: hit.c.license, licenseUrl: hit.c.licenseUrl, page: hit.c.page } }, note: `photo: ${hit.c.title.slice(0, 60)} (${hit.c.author}, ${hit.c.license})` };
}

/** The file, only if it really is a JPEG of a sane size. */
async function jpeg(url: string, transport: typeof fetch): Promise<Uint8Array | null> {
  const res = await get(url, transport);
  if (!res) return null;
  const b = new Uint8Array(await res.arrayBuffer());
  return b.length > 5_000 && b.length < 3_000_000 && b[0] === 0xff && b[1] === 0xd8 ? b : null;
}
