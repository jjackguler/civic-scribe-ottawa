/**
 * The announcement's own words, set large beside a story we wrote from it (owner, 26 Dec 2026: "2 ve 3 güzel",
 * the editor's pencil and the black-and-white object; docs/look.md, "Two ways to show a story").
 *
 * The line is never written by a model. This file cuts the official text into whole sentences and keeps the few that
 * can stand alone; the page designer only answers with a number from that list and with a phrase to mark. So a line on
 * the page is a sentence of the source, letter for letter, or there is none and the story runs on its headline.
 *
 * What the pencil may do without a person: a line under a phrase, or a ring round one that holds a number. It never
 * asks, corrects or strikes out: that says somebody is wrong, and only a person may say it (src/lib/cover-specs.ts).
 */
import type { DispatchSource } from "../../src/lib/dispatch-types";
import type { CoverQuote } from "../../src/lib/newsroom-types";
import { HYPE } from "./guard";
import { upsettingReasons } from "./upsetting";

/** Longer than this, the line can't be large on the page and still leave it calm. */
const MAX = 125;
const MIN = 40, MOST = 12;
export const MARK_MAX = 24;

/** A full stop after these does not end a sentence. */
const SHORT = /(?:^|[\s(])(?:Inc|Ltd|Corp|Co|Dr|Mr|Mrs|Ms|St|No|vs|approx|al|e\.g|i\.e|U\.S|U\.K|B\.C|M|MM|Mme|art|p|[A-Z]|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec|janv|févr|avr|juill|déc)\.$/;
/** Leans on the sentence before it, so it can't stand alone. */
const LEANS = /^(?:To get started|For it|And|But|Or|So|Yet|However|Moreover|Furthermore|Also|Additionally|Instead|Still|Then|Thus|Therefore|Meanwhile|This|That|These|Those|It|They|He|She|His|Her|Their|Its|Such|Both|Here|There|While|For example|In addition|As a result|In doing so|Along the way|Other|Another|Among them|Et|Mais|Or|Donc|Ainsi|Toutefois|Cependant|De plus|En outre|Par ailleurs|Ce|Cet|Cette|Ces|Cela|Il|Elle|Ils|Elles|Son|Sa|Ses|Leurs?|Par exemple|Pour sa part)\b/;
/** Salesmanship. Set in large type it would be an advertisement. */
const SALES = /\b(best|leading|leader|world[- ]class|excited|thrilled|proud\w*|pleased|delighted|honou?red|innovative|groundbreaking|ground-breaking|powerful|seamless\w*|cutting[- ]edge|state[- ]of[- ]the[- ]art|trusted|fastest|smartest|most (?:advanced|capable|powerful|intelligent)|award\w*|empower\w*|unlock\w*|transform\w*|world['’]s first|next[- ]generation|exceptional|remarkable|amazing|beautiful\w*|vision|chef de file|fiers?|fières?|heureux|ravis?|exceptionnel\w*|remarquable\w*|de pointe|novateur\w*|novatrice\w*)\b/i;
/** "We" in large type on our page would read as this newspaper, and "you" is how an advertisement speaks. */
const PERSONS = /\b(we|our|ours|us|you|yours?|nous|notre|nos|vous|votre|vos)\b/i;
const FURNITURE = /https?:|www\.|@|\/CNW\/|NEWSWIRE|forward-looking|prospectifs?|cookies?|subscribe|sign up|learn more|read more|click|en savoir plus|abonnez|©|all rights reserved|media contact/i;
/** One side of a quarrel, or people getting hurt: nobody's line goes in large type. */
const NOT_LARGE = /\b(violen\w*|threaten\w*|suicid\w*|self-harm|victims?|dissident|requisition\w*|dispute\w*|lawsuit\w*|unlawful\w*|layoffs?|mises? à pied|victimes?|litige\w*)\b/i;
/** A wire carries anybody's release: its name does not say whose words these are. */
const WIRE = /newswire|business ?wire|pr ?newswire|cision|cnw|accesswire|ein presswire/i;
const CUSTOMER = /customer[-_]?stor|case[-_]?stud|success[-_]?stor|testimonial/i;

const tidy = (s: string) => s.replace(/[\u2060\u200b\u00ad]/g, "").replace(/[^\S\n]+/g, " ").trim();

/** What stands outside quotation marks. A person's quote can run over several sentences, and the ones in the middle carry no marks of their own. */
export const unquoted = (text: string): string => text.split(/\n/).map(b => b
  .replace(/“[^”]*(?:”|$)|«[^»]*(?:»|$)|(?<=^|[\s(])"[^"]*(?:"|$)/g, " \u0000 ")).join("\n");

/** Whole sentences of a text, in order. A line break always ends one. */
export function sentences(text: string): string[] {
  const out: string[] = [];
  for (const block of tidy(text).split(/\s*\n+\s*/)) {
    let from = 0;
    for (const m of block.matchAll(/[.!?…]+["”»’)]*(?=\s+["“«(]?[\p{Lu}\d])/gu)) {
      const end = m.index + m[0].length, s = block.slice(from, end).trim();
      if (SHORT.test(s)) continue;
      out.push(s);
      from = end;
    }
    const rest = block.slice(from).trim();
    if (rest) out.push(rest);
  }
  return out;
}

const stands = (s: string) =>
  s.length >= MIN && s.length <= MAX && /^[\p{Lu}\d]/u.test(s) && /[^.]\.$/.test(s) && !/["“”«»:;?!…[\]*\u0000]/.test(s)
  && !LEANS.test(s) && !SALES.test(s) && !HYPE.test(s) && !FURNITURE.test(s)
  && !PERSONS.test(s);

export type Line = { text: string; source: DispatchSource };

/** The lines the page designer may choose from: at most twelve, all of them whole sentences of an official text. */
export function linesFrom(sources: DispatchSource[], excerpts: string[], headline = ""): Line[] {
  const all = [headline, ...sources.map((s, i) => `${s.title} ${excerpts[i] ?? ""}`)].join("\n");
  if (upsettingReasons(all).length || NOT_LARGE.test(all)) return [];
  const out: Line[] = [];
  sources.forEach((source, i) => {
    if (!source.official || WIRE.test(`${source.outlet} ${source.url}`) || CUSTOMER.test(source.url)) return;
    // The excerpt may stop in the middle of a sentence, so its last one only counts when it ends like one.
    for (const text of sentences(unquoted(excerpts[i] ?? ""))) if (stands(text) && (excerpts[i] ?? "").includes(text) && !out.some(l => l.text === text)) out.push({ text, source });
  });
  return out.slice(0, MOST);
}

/** The phrase to mark: in the line once, on word edges, short, and not a person's name. */
export function markIn(line: string, phrase: unknown): string | undefined {
  if (typeof phrase !== "string") return undefined;
  const p = tidy(phrase).replace(/^[\s.,]+|[\s.,]+$/g, "");
  if (p.length < 2 || p.length > MARK_MAX || p.split(" ").length > 4) return undefined;
  const at = line.indexOf(p);
  if (at < 0 || line.indexOf(p, at + 1) >= 0) return undefined;
  if (/[\p{L}\d]/u.test(line[at - 1] ?? "") || /[\p{L}\d]/u.test(line[at + p.length] ?? "")) return undefined;
  // Never half a number: not the "189" of 6,189, not the "19" of 19.9%.
  if (/\d[.,\u00a0\u202f ]$/.test(line.slice(0, at)) && /^\d/.test(p) || /\d$/.test(p) && /^(?:[.,\u00a0\u202f ]?\d|\s?%)/.test(line.slice(at + p.length))) return undefined;
  // A name alone is not a phrase; "Tamil script" is one.
  if (!/\d/.test(p) && at > 0 && p.split(" ").every(w => /^\p{Lu}/u.test(w))) return undefined;
  return p;
}

const NUMBER = /[$€]?\d[\d.,\u00a0\u202f ]*\d(?:\s?[%×x]\b|%)?|\d+\s?(?:%|×)|\b\d+\b/g;
/** Without a usable phrase from the designer: the line's only number with the word after it, or no mark. */
function onlyNumber(line: string): string | undefined {
  const all = [...line.matchAll(NUMBER)].map(m => m[0].trim());
  if (all.length !== 1) return undefined;
  const after = line.slice(line.indexOf(all[0]) + all[0].length).match(/^\s(percent|per cent|pour cent|times|million|billion|milliards?|millions?|years|months|weeks|days|people|jobs|staff|mois|jours|ans|personnes|emplois)\b/i);
  return markIn(line, all[0] + (after?.[0] ?? "")) ?? markIn(line, all[0]);
}

/** The designer's answer, checked. `pick` is a line's number, from 1. Anything else gives no quote. */
export function quoteFrom(lines: Line[], pick: unknown, mark?: unknown): { en?: CoverQuote; fr?: CoverQuote } | undefined {
  const line = typeof pick === "number" && Number.isInteger(pick) ? lines[pick - 1] : undefined;
  if (!line) return undefined;
  const m = markIn(line.text, mark) ?? onlyNumber(line.text), s = line.source;
  // A French sentence stands on the French page, an English one on the English page: we never set our own translation in quotation marks.
  return { [s.lang === "fr" ? "fr" : "en"]: { text: line.text, ...(m ? { mark: m } : {}), outlet: s.outlet, url: s.url, at: s.publishedAt } };
}
