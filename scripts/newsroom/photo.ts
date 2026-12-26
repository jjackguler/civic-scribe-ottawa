/**
 * A real photo of the story's own subject, or none. Owner, 26 Dec 2026, on a photo of a Toronto
 * building beside a story about OpenAI's Toronto office: "This photo is misleading! Never!"
 *
 * The page designer names the one thing the story is about, when a camera can see it: a product,
 * a machine, a spacecraft, a building. Most stories have none. We look for it on Wikimedia Commons
 * and keep only files whose own title or description names that thing, whose licence lets a site with
 * advertising use them, sharp and wide enough, never one we have used before. Then a model looks at
 * the few that are left and must confirm that the photo shows that very thing. The caption says what
 * it shows. Every other story gets one of our own illustrations (src/lib/topic-images.ts), which
 * nobody can take for a photo of the event.
 *
 * Free: the search and the files cost nothing. The look costs about one short model call.
 */
import type { StoryArt } from "../../src/lib/newsroom-types";
import type { Models } from "./models";

/** `subject`: the thing itself, by the name the article gives it. */
export type PhotoOrder = { search: string[]; subject: string };
export type Candidate = { page: string; title: string; about: string; author: string; license: string; licenseUrl: string; width: number; height: number; quality: boolean; thumb: (w: number) => string };
export type Found = { art: Omit<StoryArt, "file" | "small">; big: Uint8Array; small: Uint8Array };

const API = "https://commons.wikimedia.org/w/api.php";
const AGENT = "AIBroadsheetNewsroom/1.0 (https://aibroadsheet.com)";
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

/** The words that name a thing: "Waymo Jaguar I-Pace" gives waymo, jaguar, i-pace. */
const LOOSE = new Set("the and for with new its our les des une aux office offices building headquarters company data center centre system product model service".split(" "));
const nameWords = (s: string) => plain(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9-]+/).filter(w => w.length > 1 && !LOOSE.has(w));
/** Every word of the name stands in the text. */
export const names = (text: string, subject: string) => { const have = new Set(nameWords(text)), want = nameWords(subject); return want.length > 0 && want.every(w => have.has(w)); };
/** A city, a province or a country is where a story happens, never what a photo beside it may stand for. */
const PLACE = /^(toronto|ottawa|montr[eé]al|vancouver|calgary|edmonton|winnipeg|halifax|waterloo|qu[eé]bec|ontario|alberta|british columbia|saskatchewan|manitoba|canada|san francisco|silicon valley|california|new york|washington|london|paris|brussels|berlin|beijing|shanghai|tokyo|seoul|taipei|india|china|europe|the? ?(united states|united kingdom)|u\.?s\.?a?|u\.?k\.?)( (skyline|downtown|city|street|streets|centre|center|financial district|office|offices))*$/i;

/** The designer's order, only when the article itself names the subject and it is a thing, not a town. */
export function readOrder(raw: unknown, article: string): PhotoOrder | null {
  const r = raw as { search?: unknown; subject?: unknown } | null;
  if (!r || typeof r !== "object" || !Array.isArray(r.search)) return null;
  const search = r.search.filter((x): x is string => typeof x === "string").map(x => x.replace(/["|:\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60)).filter(x => x.length > 2).slice(0, 3);
  const subject = typeof r.subject === "string" ? r.subject.replace(/\s+/g, " ").trim().slice(0, 80) : "";
  return search.length && subject && !PLACE.test(subject) && names(article, subject) ? { search, subject } : null;
}

/** Keep the files we may use and that say they show the subject: right licence, landscape, large, no restriction noted. */
export function usable(pages: unknown[], used: Set<string>, subject: string): Candidate[] {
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
    if (NEVER.test(`${title} ${about}`) || !names(`${title} ${about}`, subject)) continue;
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

const LOOK = `You are the photo editor at AI Broadsheet, a news site read by families. One rule comes before all others: a photo beside our story must never mislead. You see numbered photos, one story and its subject. Pick the ONE photo that shows that very subject, or none.
Pick a photo only if all of this is true:
- It shows the subject itself: the same product, machine, spacecraft or building, not another one like it, not an older version, not the town or the kind of place. The photo's own title or description says so.
- A reader who sees only the photo and the headline would believe nothing false: not that this is the new office, the new product or the event when it is not.
- It is sharp, well lit and well composed. No person can be recognised. Nothing violent, sexual or upsetting.
"None" is the usual answer. If you hesitate, answer none.
Return {"pick": the number, or 0 for none, "same": true only if it is the very subject and not something like it, "why": a few words, "shows_en": what the photo shows, at most 18 words, with its name, and the place and year when the description gives them, "shows_fr": the same in Canadian French}.`;

export async function findPhoto(m: Models, story: { id: string; headline: string; news: string }, order: PhotoOrder, used: Set<string>, transport: typeof fetch = fetch): Promise<{ found: Found | null; note: string }> {
  const seen = new Set<string>(), list: Candidate[] = [];
  for (const assessed of [true, false]) {
    for (const words of order.search) {
      if (list.length >= MAX_LOOK) break;
      for (const c of usable(await search(words, assessed, transport), used, order.subject)) if (!seen.has(c.page) && list.length < MAX_LOOK * 2) { seen.add(c.page); list.push(c); }
    }
  }
  if (!list.length) return { found: null, note: `photo: no usable file on Commons names ${order.subject}` };
  const look = [...list.filter(c => c.quality), ...list.filter(c => !c.quality)].slice(0, MAX_LOOK);
  const thumbs = (await Promise.all(look.map(async c => ({ c, img: await jpeg(c.thumb(SMALL), transport) })))).filter((x): x is { c: Candidate; img: Uint8Array } => !!x.img);
  if (!thumbs.length) return { found: null, note: "photo: the files could not be fetched" };
  const r = await m.json<{ pick?: unknown; same?: unknown; why?: unknown; shows_en?: unknown; shows_fr?: unknown }>("designer", "writer", LOOK,
    JSON.stringify({ story: { headline: story.headline, news: story.news }, subject: order.subject, photos: thumbs.map((t, i) => ({ number: i + 1, title: t.c.title, description: t.c.about })) }),
    { id: story.id, attempt: 1, images: thumbs.map(t => ({ type: "image/jpeg" as const, data: Buffer.from(t.img).toString("base64") })) }, 500);
  const n = Number(r?.pick), s = (v: unknown) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, 180) : ""), en = s(r?.shows_en), fr = s(r?.shows_fr);
  // No plain yes or no caption, no photo: a reader is always told what a photo shows.
  const hit = r?.same === true && en && fr && Number.isInteger(n) ? thumbs[n - 1] : undefined;
  if (!hit) return { found: null, note: `photo: none of ${thumbs.length} shows ${order.subject}${r?.why ? ` (${String(r.why).slice(0, 80)})` : ""}` };
  const big = await jpeg(hit.c.thumb(BIG), transport);
  if (!big) return { found: null, note: "photo: the chosen file could not be fetched" };
  return { found: { big, small: hit.img, art: { alt: { en, fr }, author: hit.c.author, license: hit.c.license, licenseUrl: hit.c.licenseUrl, page: hit.c.page } }, note: `photo: ${hit.c.title.slice(0, 60)} (${hit.c.author}, ${hit.c.license})` };
}

/** The file, only if it really is a JPEG of a sane size. */
async function jpeg(url: string, transport: typeof fetch): Promise<Uint8Array | null> {
  const res = await get(url, transport);
  if (!res) return null;
  const b = new Uint8Array(await res.arrayBuffer());
  return b.length > 5_000 && b.length < 3_000_000 && b[0] === 0xff && b[1] === 0xd8 ? b : null;
}
