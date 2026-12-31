/**
 * The front page as a poster: six ways to compose a day, each built from the shape of its story.
 *   hang      a price or a size that changed: objects hang from the name of the paper, drawn to scale
 *   interrupt a story with a voice in it: spoken words push the text out of the way
 *   doors     "N of N" of something shut or missing: N doors, and the reader can knock
 *   ledger    a list with an outcome each (promises, deadlines): the numbers wear the outcome
 *   calm      any other day, with no hand on it: one large thing on the plain sheet, everything else small
 *   round     one drawn picture with the text running around it (cover-art.ts)
 * Plain HTML strings: the same code draws them on the server, in React and in the example pages.
 * Every word comes from the summary or from the cover's own entry in cover-specs.ts.
 */
import { paperWords } from "./collage";
import { pencilHtml, type Pencil } from "./pencil";
import { firstLetter } from "./sheet";
import { typeHtml } from "./type";

export type Tone = "sky" | "sun" | "coral" | "black" | "white";
type Base = { tone: Tone; headline: string; dek: string; paras: string[]; by: string; credit: string; href: string; more: string };
export type HangCover = Base & { kind: "hang"; moods?: boolean; items: { value: number; label: string; note: string }[] };
export type InterruptCover = Base & { kind: "interrupt"; says: string[]; sayLabel: string };
export type DoorsCover = Base & { kind: "doors"; count: number; knock: string; each: string };
export type LedgerCover = Base & { kind: "ledger"; rows: { state: "done" | "moving" | "changed" | "none"; tag: string; what: string; note: string }[] };
/** A page no person composed: a real photo of the story's subject, else the announcement's own words, else the headline. Never two of them. */
export type CalmCover = Base & { kind: "calm"; quote: Pencil | null; image: { src: string; alt: string } | null; photo: string };
/** Words under the pencil and our headline below them. Made by hand for one story. */
export type QuoteCover = Base & { kind: "quote"; quote: Pencil };
/** One black-and-white object that carries the point, `tall` beside the words or `wide` above them. Made by hand for one story. */
export type ObjectCover = Base & { kind: "object"; shape: "tall" | "wide"; image: { src: string; alt: string; width: number; height: number }; shadow?: string; note?: { lead: string; text: string } };
export type Cover = QuoteCover | ObjectCover | CalmCover | HangCover | InterruptCover | DoorsCover | LedgerCover;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const paras = (p: string[]) => p.map(x => `<p>${esc(x)}</p>`).join("");
const foot = (c: Base) => `<p class="cv-by"><b>${esc(c.by)}</b> ${esc(c.credit)} <a href="${esc(c.href)}">${esc(c.more)}</a></p>`;
/** The lead voice of the composed pages (src/sheet.css), for the pages a person made. */
const lead = (c: Base) => `<h2 class="cv-h cv-dsp"><a href="${esc(c.href)}">${esc(c.headline)}</a></h2>`;
const opening = (p: string[]) => p.map((x, i) => (i ? `<p>${esc(x)}</p>` : firstLetter(x))).join("");
const title = (c: Base) => `<h2 class="cv-h"><a href="${esc(c.href)}">${typeHtml(c.headline)}</a></h2>`;

/** A round pendant with a face, `d` pixels wide in a 100-unit drawing. The mood goes with the price. */
function pendant(i: number, n: number, moods: boolean): string {
  const mood = !moods ? 0.5 : n < 2 ? 1 : i / (n - 1);
  const mouth = mood < 0.34 ? "M37 60q13 12 26 0" : mood < 0.9 ? "M39 63h22" : "M38 66q12-9 24 0";
  const brow = mood < 0.9 ? "" : `<path d="M30 33l11 4M70 33l-11 4" stroke="#14171a" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
  return `<svg viewBox="0 0 100 106" aria-hidden="true"><defs><radialGradient id="cvp${i}" cx=".36" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".62" stop-color="#f3f5f6"/><stop offset="1" stop-color="#c3cad1"/></radialGradient></defs><circle cx="50" cy="8" r="5" fill="none" stroke="#14171a" stroke-width="2.4"/><circle cx="50" cy="56" r="47" fill="url(#cvp${i})"/><circle cx="50" cy="56" r="40" fill="none" stroke="#d5dadf" stroke-width="1"/><g transform="translate(0 6)"><circle cx="38" cy="46" r="7.5" fill="#fff" stroke="#14171a" stroke-width="2"/><circle cx="62" cy="46" r="7.5" fill="#fff" stroke="#14171a" stroke-width="2"/><g class="cv-eyes"><circle cx="38" cy="46" r="3.6" fill="#14171a"/><circle cx="62" cy="46" r="3.6" fill="#14171a"/></g>${brow}<path d="${mouth}" stroke="#14171a" stroke-width="2.6" fill="none" stroke-linecap="round"/></g></svg>`;
}

function hang(c: HangCover): string {
  const top = Math.max(...c.items.map(x => x.value));
  // Area, not width, follows the number: twice the price is twice the paper.
  const obj = (x: HangCover["items"][number], i: number) => `<figure class="cv-hang is-${i === c.items.length - 1 ? 2 : i}" style="--d:${Math.sqrt(x.value / top).toFixed(3)}"><i aria-hidden="true"></i>${pendant(i, c.items.length, !!c.moods)}<figcaption><b>${esc(x.label)}</b>${esc(x.note)}</figcaption></figure>`;
  return `<div class="w cv-hw">${c.items.map(obj).join("")}<div class="cv-htx"><s aria-hidden="true"></s>${title(c)}<p class="cv-dek">${esc(c.dek)}</p><div class="cv-t">${paras(c.paras)}</div>${foot(c)}</div></div>`;
}

function interrupt(c: InterruptCover): string {
  const bubble = (t: string, i: number) => `<button type="button" class="cv-say is-${i % 4}" aria-label="${esc(c.sayLabel)}: ${esc(t)}"><span>${esc(t)}</span></button>`;
  const out: string[] = [];
  c.paras.forEach((p, i) => { if (c.says[i]) out.push(bubble(c.says[i], i)); out.push(`<p>${esc(p)}</p>`); });
  return `<div class="w">${title(c)}<p class="cv-dek">${esc(c.dek)}</p><div class="cv-t">${out.join("")}</div>${foot(c)}</div>`;
}

function doors(c: DoorsCover): string {
  const door = (i: number) => `<button type="button" class="cv-door" aria-label="${esc(c.each.replace("%n", String(i + 1)))}"><svg viewBox="0 0 100 190" aria-hidden="true"><path class="cv-f" fill="#3a4149" d="M0 0h100v190H0z"/><path class="cv-d" fill="#ff6f52" d="M7 7h86v183H7z"/><path d="M18 20h64v58H18zM18 92h28v80H18zM54 92h28v80H54z" fill="none" stroke="#14171a" stroke-opacity=".32" stroke-width="2.4"/><circle cx="85" cy="104" r="5" fill="#14171a"/><path d="M85 114l-3 9h6z" fill="#14171a"/><text x="50" y="66" text-anchor="middle">${i + 1}</text></svg></button>`;
  return `<div class="w">${title(c)}<div class="cv-row" role="group" aria-label="${esc(c.knock)}">${Array.from({ length: c.count }, (_, i) => door(i)).join("")}</div><p class="cv-knock" role="status">${esc(c.knock)}</p><div class="cv-dg"><p class="cv-dek">${esc(c.dek)}</p><div class="cv-t">${paras(c.paras)}</div></div>${foot(c)}</div>`;
}

function ledger(c: LedgerCover): string {
  return `<div class="w">${title(c)}<p class="cv-dek">${esc(c.dek)}</p><ol class="cv-led">${c.rows.map((r, i) => `<li class="is-${r.state}"><b aria-hidden="true">${i + 1}</b><div><small>${esc(r.tag)}</small><h3>${esc(r.what)}</h3><p>${esc(r.note)}</p></div></li>`).join("")}</ol>${foot(c)}</div>`;
}

/** The quiet page every story gets by itself. One thing is large: the photo, else the announcement's words, else our headline.
 *  The rest is small and keeps to one column, with an empty margin beside it that only carries the small print. */
function calm(c: CalmCover): string {
  const body = `<div class="cv-t">${paras(c.paras)}</div>`;
  if (c.quote) return `<div class="w cm">${pencilHtml(c.quote)}<h2 class="cm-h"><a href="${esc(c.href)}">${esc(c.headline)}</a></h2>${foot(c)}${body}</div>`;
  const pic = c.image ? `<img class="cm-i" src="${esc(c.image.src)}" alt="${esc(c.image.alt)}" fetchpriority="high">` : "";
  return `<div class="w cm">${pic}${c.photo ? `<p class="cv-ph">${esc(c.photo)}</p>` : ""}<h2 class="cv-h"><a href="${esc(c.href)}">${typeHtml(c.headline, { wide: c.image ? 13 : 38, narrow: c.image ? 54 : 74, plain: true })}</a></h2>${foot(c)}${body}</div>`;
}

function quote(c: QuoteCover): string {
  return `<div class="w">${pencilHtml(c.quote)}<div class="cv-qh">${lead(c)}<p class="cv-dek">${esc(c.dek)}</p></div><div class="cv-t">${opening(c.paras)}</div>${foot(c)}</div>`;
}

function object(c: ObjectCover): string {
  const pic = `<div class="cv-oi"><img src="${esc(c.image.src)}" alt="${esc(c.image.alt)}" width="${c.image.width}" height="${c.image.height}" fetchpriority="high">${c.shadow ? `<img class="cv-os" src="${esc(c.shadow)}" alt="">` : ""}</div>`;
  const note = c.note ? `<p class="cv-note"><b>${esc(c.note.lead)}</b> ${esc(c.note.text)}</p>` : "";
  return `<div class="w cv-ob">${pic}<div>${lead(c)}<p class="cv-dek">${esc(c.dek)}</p>${note}</div><div class="cv-t">${opening(c.paras)}</div>${foot(c)}</div>`;
}

export type Row = { headline: string; line: string; credit: string; href: string; image?: { src: string; alt: string } | null; photo?: string; /** No picture: the story's own word or number, cut out of paper. */ word?: string };
/** Stories under the day's page, one after another: nothing large, no colour, a hairline and air between them. */
export const rowsHtml = (rows: Row[]): string => rows.map(r => `<article class="qr"><div class="qr-m">${r.image ? `<img src="${esc(r.image.src)}" alt="${esc(r.image.alt)}" width="480" height="270" loading="lazy" decoding="async">` : r.word ? `<div class="qr-w" aria-hidden="true">${paperWords(r.word)}</div>` : ""}<small>${esc(r.credit)}${r.photo ? `<br>${esc(r.photo)}` : ""}</small></div><h3><a href="${esc(r.href)}">${esc(r.headline)}</a></h3><p>${esc(r.line)}</p></article>`).join("");

export function coverHtml(c: Cover): string {
  return c.kind === "quote" ? quote(c) : c.kind === "object" ? object(c) : c.kind === "calm" ? calm(c) : c.kind === "hang" ? hang(c) : c.kind === "interrupt" ? interrupt(c) : c.kind === "doors" ? doors(c) : ledger(c);
}

/** The small life of a cover: eyes that follow the pointer, words that hum, doors that rattle. All of it optional. */
export function wakeCover(root: HTMLElement, o: { play: (s: "hum" | "knock" | "creak") => void; answers?: string[] }): () => void {
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, off: (() => void)[] = [];
  const on = (el: EventTarget, n: string, f: (e: never) => void) => { el.addEventListener(n, f as EventListener); off.push(() => el.removeEventListener(n, f as EventListener)); };
  const eyes = [...root.querySelectorAll<SVGGElement>(".cv-eyes")];
  if (eyes.length && !calm) on(root, "pointermove", (e: PointerEvent) => eyes.forEach(g => {
    const b = g.getBoundingClientRect(), x = e.clientX - (b.left + b.width / 2), y = e.clientY - (b.top + b.height / 2), d = Math.hypot(x, y) || 1, k = Math.min(3.4, d / 40);
    g.setAttribute("transform", `translate(${((x / d) * k).toFixed(2)} ${((y / d) * k).toFixed(2)})`);
  }));
  root.querySelectorAll<HTMLElement>(".cv-say").forEach(b => on(b, "click", () => { o.play("hum"); if (!calm) { b.classList.remove("is-pop"); void b.offsetWidth; b.classList.add("is-pop"); } }));
  const say = root.querySelector<HTMLElement>(".cv-knock"), all = [...root.querySelectorAll<HTMLElement>(".cv-door")];
  let knocks = 0;
  all.forEach((d, i) => on(d, "click", () => {
    knocks++;
    o.play("knock");
    d.classList.remove("is-shake"); void d.offsetWidth; d.classList.add("is-shake");
    if (say && o.answers?.length) say.textContent = o.answers[Math.min(o.answers.length - 1, knocks - 1)].replace("%n", String(i + 1));
  }));
  return () => off.forEach(f => f());
}
