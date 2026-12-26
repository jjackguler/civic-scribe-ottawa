/**
 * A picture for a story that has no photo or film of its own (owner, 26 Dec 2026: "if there is no
 * photo or video, make one that fits the subject"). Cut paper, drawn in code: no image service, no
 * credits, nobody's face, nobody's logo, nobody else's rights.
 *
 * Each picture is a sentence of two words. The THING is what the story is about (a phone, a
 * chip, a town). The IDEA is what happened to it: it opened, it was stopped, it waits, two figures for it
 * don't match. The page designer picks both (scripts/newsroom/roles.ts); `figure` is a number from
 * the story and is always drawn to scale. The picture moves once when it appears, and not at all for
 * readers who ask for less motion.
 *
 * Pure strings, no React: the same code draws on the server, in the browser and in the example pages.
 * To add a thing: draw it in a 400 by 400 box around 0,0, standing on y = 200.
 */
import type { Bi } from "../lib/i18n";

export const IDEAS = ["show", "open", "stop", "wait", "grow", "less", "gap", "look", "weigh", "many", "join", "send", "plan"] as const;
export const THINGS = [
  "chip", "phone", "laptop", "bubble", "voice", "page", "book", "coins", "town", "parliament", "rack", "arm", "car", "heart", "lock", "key",
  "film", "note", "globe", "satellite", "bolt", "leaf", "glasses", "mic", "cube", "flask", "shield", "cap", "bag", "house", "pencil", "pointer", "atom", "gamepad",
] as const;
export const PICTURE_TONES = ["sun", "sky", "coral", "ink", "paper"] as const;
export type Idea = (typeof IDEAS)[number];
export type Thing = (typeof THINGS)[number];
export type PictureTone = (typeof PICTURE_TONES)[number];
/** `figure`: days for "wait" [days], part of a whole for "many" and "less" [part, whole], the two figures for "gap" [said, found]. */
export type StoryPicture = { idea: Idea; thing: Thing; other?: Thing; tone: PictureTone; figure?: number[] };

const INK = "#14171a", SUN = "#fbcb35", CORAL = "#ff7a5e", SKY = "#bcd8ee", PAPER = "#f6f4ed", STEEL = "#c9ced2";
/** body, accent, light, detail on the body, field, floor */
type C = { a: string; b: string; w: string; on: string; bg: string; fl: string; ln: string };
const TONES: Record<PictureTone, C> = {
  sun: { a: INK, b: CORAL, w: PAPER, on: SUN, bg: SUN, fl: "#e8b41d", ln: INK },
  sky: { a: INK, b: CORAL, w: PAPER, on: SUN, bg: SKY, fl: "#9fc4e0", ln: INK },
  coral: { a: INK, b: SUN, w: PAPER, on: SKY, bg: CORAL, fl: "#e9624a", ln: INK },
  ink: { a: SUN, b: CORAL, w: PAPER, on: INK, bg: INK, fl: "#262b30", ln: PAPER },
  paper: { a: INK, b: CORAL, w: "#ffffff", on: SUN, bg: "#e4e0d4", fl: "#cbc6b7", ln: INK },
};

const box = (x: number, y: number, w: number, h: number, fill: string, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ""} fill="${fill}"/>`;
const dot = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const cut = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;
const line = (d: string, stroke: string, w: number) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const times = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join("");

const DRAW: Record<Thing, (c: C) => string> = {
  chip: c => times(6, i => { const p = -112 + i * 42; return box(p, -196, 18, 64, STEEL, 4) + box(p, 132, 18, 64, STEEL, 4) + box(-196, p, 64, 18, STEEL, 4) + box(132, p, 64, 18, STEEL, 4); })
    + box(-150, -150, 300, 300, c.a, 22) + times(4, i => line(`M${-105 + i * 70} -118v34l${i % 2 ? 20 : -14} 22v20`, c.on, 7) + dot(-105 + i * 70, -118, 9, i % 2 ? c.b : c.on) + line(`M${-105 + i * 70} 118v-34l${i % 2 ? -14 : 20} -22v-20`, c.on, 7) + dot(-105 + i * 70, 118, 9, i % 2 ? c.on : c.b))
    + box(-62, -62, 124, 124, c.b, 12) + times(9, i => dot(-32 + (i % 3) * 32, -32 + Math.floor(i / 3) * 32, i === 4 ? 13 : 8, i === 4 ? c.on === INK ? INK : c.w : INK)),
  phone: c => box(-108, -200, 216, 400, c.a, 38) + box(-90, -166, 180, 318, c.w, 14) + box(-30, -186, 60, 9, STEEL, 5) + cut("M-62 -118h112a16 16 0 0 1 16 16v58a16 16 0 0 1-16 16h-76l-30 30v-30h-6a16 16 0 0 1-16-16v-58a16 16 0 0 1 16-16z", c.b)
    + box(-44, -92, 88, 11, INK, 5) + box(-44, -66, 56, 11, INK, 5) + box(-62, 26, 124, 44, SKY, 14) + box(-62, 84, 78, 44, SUN, 14) + dot(46, 106, 20, INK),
  laptop: c => box(-168, -140, 336, 236, c.a, 20) + box(-146, -118, 292, 190, c.w, 6) + cut("M-214 200l34-104h360l34 104a14 14 0 0 1-14 10h-400a14 14 0 0 1-14-10z", STEEL) + box(-52, 172, 104, 14, "#8f979d", 7)
    + box(-122, -92, 116, 138, c.b, 6) + times(4, i => box(18, -86 + i * 32, [104, 78, 96, 52][i], 13, INK, 6)) + dot(-64, -24, 30, c.w),
  bubble: c => cut("M-158 -180h316a42 42 0 0 1 42 42v176a42 42 0 0 1-42 42h-150l-92 118 8-118h-82a42 42 0 0 1-42-42v-176a42 42 0 0 1 42-42z", c.a) + times(4, i => box(-146, -128 + i * 46, [270, 290, 210, 130][i], 18, i === 3 ? c.b : c.on, 9)),
  voice: c => times(9, i => { const h = [90, 190, 130, 300, 400, 250, 340, 160, 80][i]; return box(-196 + i * 45, -h / 2, 30, h, i % 3 === 1 ? c.b : i % 4 === 0 ? c.a : c.w === "#ffffff" ? c.a : c.w, 15); }),
  page: c => cut("M-140 -200h190l92 92v308h-282z", c.w) + cut("M50 -200v92h92z", STEEL) + box(-104, -146, 120, 24, c.b, 4) + times(6, i => box(-104, -84 + i * 40, [206, 188, 206, 160, 206, 96][i], 14, i === 3 ? c.b : INK, 7)),
  book: c => cut("M-204 -120q104-36 204 14q100-50 204-14v290q-104-30-204 22q-100-52-204-22z", c.a) + cut("M-186 -146q96-30 186 18v292q-90-46-186-20z", c.w) + cut("M186 -146q-96-30-186 18v292q90-46 186-20z", "#dcd8cb") + times(4, i => line(`M-150 ${-88 + i * 50}q60-10 118 12`, INK, 10) + (i < 3 ? line(`M32 ${-76 + i * 50}q58-22 118-12`, INK, 10) : "")) + cut("M96 -170h44v150l-22-22-22 22z", c.b),
  coins: c => [[-88, 150, 5], [96, 150, 3]].map(([x, y, n]) => times(n, i => `<ellipse cx="${x}" cy="${y - i * 44 + 12}" rx="92" ry="32" fill="${INK}"/><ellipse cx="${x}" cy="${y - i * 44}" rx="92" ry="32" fill="${i % 2 ? c.b : c.bg === SUN ? c.w : SUN}"/>`)).join("") + `<ellipse cx="-88" cy="-26" rx="52" ry="16" fill="none" stroke="${INK}" stroke-width="8"/><ellipse cx="96" cy="62" rx="52" ry="16" fill="none" stroke="${INK}" stroke-width="8"/>`,
  town: c => box(-200, 40, 84, 160, c.a) + box(-124, -30, 70, 230, c.b) + box(62, -70, 78, 270, c.a) + box(132, 20, 72, 180, c.w) + cut("M-14 200l8-300h24l8 300z", c.w) + cut("M-34 -112h80l-12 34h-56z", c.b) + box(-26, -128, 64, 18, c.w, 9) + cut("M2 -128l4-74 4 74z", c.w)
    + times(4, i => box(-184, 62 + i * 32, 18, 16, c.on) + (i % 2 ? "" : box(-150, 62 + i * 32, 18, 16, c.on))) + times(6, i => box(76, -50 + i * 38, 16, 20, i === 2 ? c.b : c.on) + (i === 1 || i === 4 ? "" : box(108, -50 + i * 38, 16, 20, c.on))) + times(5, i => box(-108, -8 + i * 40, 38, 12, INK)) + times(3, i => box(148, 46 + i * 44, 40, 14, INK)),
  parliament: c => box(-204, 40, 408, 160, c.a) + cut("M-204 40l28-52h352l28 52z", c.b) + box(-42, -96, 84, 296, c.a) + cut("M-50 -96l50-86 50 86z", c.b) + line("M0 -182v-26", c.ln, 6) + cut("M2 -210h42v24h-42z", CORAL) + dot(0, -58, 24, c.w) + line("M0 -58v-14M0 -58h10", INK, 5) + cut("M-20 200v-58a20 20 0 0 1 40 0v58z", c.on)
    + times(4, i => cut(`M${-184 + i * 34} 152v-52a11 11 0 0 1 22 0v52z`, c.on) + cut(`M${62 + i * 34} 152v-52a11 11 0 0 1 22 0v52z`, c.on)),
  rack: c => times(3, i => { const x = -200 + i * 138; return box(x, -180, 124, 380, i === 1 ? c.b : c.a, 10) + times(7, j => box(x + 14, -160 + j * 50, 96, 34, i === 1 ? INK : c.bg === INK ? INK : "#2f363c", 5) + dot(x + 32, -143 + j * 50, 6, (i + j) % 3 ? SUN : CORAL) + box(x + 52, -147 + j * 50, 44, 8, STEEL, 4)); }),
  arm: c => box(-180, 160, 180, 40, c.a, 8) + cut("M-150 160l24-84h72l24 84z", c.b) + line("M-90 76L-34 -104", c.a, 50) + line("M-34 -104L104 -64", c.a, 40) + dot(-90, 76, 40, c.w) + dot(-90, 76, 15, INK) + dot(-34, -104, 34, c.w) + dot(-34, -104, 12, INK) + dot(104, -64, 26, c.w) + line("M104 -64v40", c.a, 24) + line("M68 30v-46h72v46", c.a, 18) + box(72, 22, 66, 66, c.b === CORAL ? SUN === c.bg ? CORAL : SUN : CORAL, 4) + box(20, 172, 180, 28, STEEL, 6),
  car: c => cut("M-200 112v-52q4-34 44-42l54-10 60-74q14-16 38-16h74q26 0 40 20l46 66 30 10q18 8 18 34v64z", c.a) + cut("M-78 2l48-58q8-8 20-8h12v66z", SKY === c.bg ? c.w : SKY) + cut("M20 -64h48q14 0 22 12l36 54h-106z", SKY === c.bg ? c.w : SKY) + box(-6, -120, 52, 26, c.b, 10) + box(8, -96, 24, 14, STEEL) + dot(-112, 118, 48, INK) + dot(-112, 118, 22, STEEL) + dot(116, 118, 48, INK) + dot(116, 118, 22, STEEL) + box(-200, 56, 30, 20, c.on, 8) + line("M-150 -110q-40 20-54 66M-104 -150q-70 18-104 90", c.b, 10),
  heart: c => cut("M0 186C-64 128-196 60-196-52c0-66 48-114 104-114 40 0 72 20 92 58 20-38 52-58 92-58 56 0 104 48 104 114C196 60 64 128 0 186z", c.b === SUN ? INK : CORAL === c.bg ? INK : c.b) + line("M-164 6h84l30-72 44 138 34-90 18 24h118", c.w, 17),
  lock: c => line("M-78 0v-78a78 78 0 0 1 156 0v78", c.w === "#ffffff" ? "#8f979d" : c.w, 40) + box(-138, -16, 276, 216, c.a, 26) + dot(0, 72, 32, c.on) + cut("M-13 78h26l10 72h-46z", c.on),
  key: c => `<g transform="rotate(-38)">${dot(-112, 0, 90, c.a)}${dot(-128, 0, 34, c.bg)}${box(-40, -20, 250, 40, c.a, 6)}${box(118, 10, 28, 60, c.a, 4)}${box(168, 10, 28, 44, c.a, 4)}${box(-24, -20, 26, 40, c.b)}</g>`,
  film: c => box(-200, -140, 400, 280, c.a, 16) + times(8, i => box(-180 + i * 47, -126, 28, 26, c.w, 5) + box(-180 + i * 47, 100, 28, 26, c.w, 5)) + box(-180, -84, 360, 168, c.b, 6) + cut("M-34 -54l92 54-92 54z", c.w),
  note: c => box(-74, -160, 30, 296, c.a) + box(126, -196, 30, 292, c.a) + cut("M-74 -160L156 -196v70L-74 -90z", c.b) + `<ellipse cx="-104" cy="140" rx="64" ry="46" fill="${c.a}" transform="rotate(-18 -104 140)"/><ellipse cx="96" cy="100" rx="64" ry="46" fill="${c.a}" transform="rotate(-18 96 100)"/>`,
  globe: c => dot(0, 0, 196, c.a) + `<g fill="none" stroke="${c.on}" stroke-width="9"><ellipse rx="84" ry="196"/><path d="M0-196v392M-196 0h392M-168-100h336M-168 100h336"/></g>` + dot(-62, -100, 20, c.b) + dot(84, 0, 20, c.b) + dot(-16, 100, 20, c.b) + line("M-62 -100Q40 -110 84 0Q60 80 -16 100", c.b, 9),
  satellite: c => `<g transform="rotate(-24)">${box(-212, -56, 130, 112, c.b, 6)}${box(82, -56, 130, 112, c.b, 6)}${times(2, i => line(`M${-169 + i * 43} -56v112M${125 + i * 43} -56v112`, c.a, 7))}${line("M-212 0h130M82 0h130", c.a, 7)}${box(-66, -84, 132, 168, c.a, 14)}${box(-40, -56, 80, 54, c.on, 6)}${box(-82, -10, 164, 20, STEEL)}</g>` + cut("M22 108a86 86 0 0 0 128-58z", c.w) + line("M84 80l40 58", c.w, 10) + dot(128, 144, 14, c.w),
  bolt: c => cut("M46 -200L-136 40h104l-34 160L140 -62H30z", c.b === SUN ? c.a : c.bg === SUN ? c.a : SUN) + cut("M46 -200L-136 40h40L62 -168z", c.b),
  leaf: c => `<path transform="translate(0 6) scale(.092)" fill="${c.bg === CORAL ? INK : CORAL}" d="M-90 2030l45-863a95 95 0 0 0-111-98l-859 151 116-320a65 65 0 0 0-20-73l-941-762 212-99a65 65 0 0 0 34-79l-186-572 542 115a65 65 0 0 0 73-38l105-247 423 454a65 65 0 0 0 111-57l-204-1052 327 189a65 65 0 0 0 91-27l332-652 332 652a65 65 0 0 0 91 27l327-189-204 1052a65 65 0 0 0 111 57l423-454 105 247a65 65 0 0 0 73 38l542-115-186 572a65 65 0 0 0 34 79l212 99-941 762a65 65 0 0 0-20 73l116 320-859-151a95 95 0 0 0-111 98l45 863z"/>`,
  glasses: c => box(-200, -70, 176, 140, c.a, 44) + box(24, -70, 176, 140, c.a, 44) + box(-174, -46, 124, 92, SKY === c.bg ? c.w : SKY, 28) + box(50, -46, 124, 92, SKY === c.bg ? c.w : SKY, 28) + line("M-26 -14q26-24 52 0", c.a, 20) + line("M-196 -40l-14-50M196 -40l14-50", c.a, 20) + dot(180, -52, 11, c.b) + times(3, i => box(70, -22 + i * 20, [84, 60, 74][i], 9, INK, 4)),
  mic: c => line("M-108 -16a108 108 0 0 0 216 0", c.a, 22) + line("M0 92v72", c.a, 22) + box(-78, 160, 156, 34, c.a, 14) + box(-66, -200, 132, 232, c.b, 66) + times(4, i => line(`M-40 ${-140 + i * 38}h80`, INK, 9)),
  cube: c => cut("M0 -196L180 -96 0 4-180 -96z", c.b) + cut("M-180 -96L0 4v196l-180-100z", c.a) + cut("M180 -96L0 4v196l180-100z", c.a === INK ? "#343b41" : "#d8a51c") + line("M-90 -146L90 -46M90 -146L-90 -46M-90 -46v198M90 -46v198M-180 2L0 102 180 2", c.on, 6),
  flask: c => cut("M-52 -196h104v132l126 224a27 27 0 0 1-24 40h-308a27 27 0 0 1-24-40l126-224z", c.w) + cut("M-104 34h208l74 126a27 27 0 0 1-24 40h-308a27 27 0 0 1-24-40z", c.b) + box(-70, -200, 140, 26, c.a, 10) + dot(-46, 118, 18, c.w) + dot(36, 84, 12, c.w) + dot(66, 146, 22, c.w) + dot(4, -8, 10, c.b) + dot(-14, -58, 7, c.b),
  shield: c => cut("M0 -200q84 58 172 58v124q0 146-172 218q-172-72-172-218v-124q88 0 172-58z", c.a) + cut("M0 -160q66 44 138 48v94q0 118-138 178z", c.b) + line("M-74 4l52 54L78 -58", c.w, 30),
  cap: c => cut("M-112 -14v112q112 66 224 0v-112z", c.a) + cut("M0 -136L212 -40 0 56-212 -40z", c.a === INK ? "#2b3238" : "#e5b11f") + line("M0 -40L156 6v96", c.b, 11) + cut("M142 96h28l12 74h-52z", c.b) + dot(0, -40, 13, c.b),
  bag: c => line("M-72 -90v-34a72 72 0 0 1 144 0v34", c.ln, 20) + cut("M-150 -100h300l26 300h-352z", c.b) + cut("M-150 -100h70l-22 300h-74z", "rgba(20,23,26,.16)") + dot(-72, -56, 13, INK) + dot(72, -56, 13, INK) + cut("M-30 -10h110v92l-55 40-55-40z", c.w) + times(3, i => box(-10, 14 + i * 24, [70, 50, 62][i], 9, INK, 4)),
  house: c => box(98, -150, 40, 90, c.a) + box(-140, -40, 280, 240, c.w) + cut("M-200 -20L0 -190 200 -20l-26 30L0 -138-174 10z", c.a) + box(-36, 70, 72, 130, c.b, 4) + dot(18, 138, 7, INK) + box(-112, 24, 54, 54, SUN === c.bg ? SKY : SUN) + box(58, 24, 54, 54, SUN === c.bg ? SKY : SUN) + line("M-85 24v54M-112 51h54M85 24v54M58 51h54", INK, 6),
  pencil: c => `<g transform="rotate(40)">${box(-44, -200, 88, 60, CORAL === c.bg ? SUN : CORAL, 14)}${box(-44, -152, 88, 34, STEEL)}${box(-44, -118, 88, 214, c.bg === SUN ? c.w : SUN)}${box(-14, -118, 28, 214, c.bg === SUN ? "#dcd8cb" : "#e8b41d")}${cut("M-44 96h88L0 206z", "#ecd9b4")}${cut("M-17 164h34L0 206z", INK)}</g>`,
  pointer: c => cut("M-104 -200L148 40 34 48l64 126-58 28-62-128-82 80z", c.w === "#ffffff" ? INK : INK) + cut("M-78 -140L88 18 -4 24l68 130-18 9-66-134-58 56z", c.w),
  atom: c => `<g fill="none" stroke="${c.a}" stroke-width="15">${times(3, i => `<ellipse rx="196" ry="72" transform="rotate(${i * 60})"/>`)}</g>` + dot(0, 0, 44, c.b) + dot(196, 0, 19, c.b) + dot(-98, -170, 19, c.w) + dot(-98, 170, 19, c.w),
  gamepad: c => cut("M-110 -90h220q74 0 90 92l14 100q6 60-42 60-30 0-54-34l-34-44h-168l-34 44q-24 34-54 34-48 0-42-60l14-100q16-92 90-92z", c.a) + cut("M-124 -52h32v32h32v32h-32v32h-32v-32h-32v-32h32z", c.w) + dot(92, -40, 17, c.b) + dot(130, -4, 17, c.on) + dot(54, -4, 17, c.on) + dot(92, 32, 17, c.b),
};

/** Cut paper has a tooth. One small tile of it, repeated. */
const GRAIN = "iVBORw0KGgoAAAANSUhEUgAAAEgAAABIAgMAAAAog1vUAAAADFBMVEUAAAAAAAD///8AAADFTF0nAAAAA3RSTlMAIi6BEo8xAAADPklEQVR42jWSMaibZRSGn/Pd84eTUOX8IWoKIl+uscRBEKcOhZ6G3JI6/ZRO0iF1clJHB6FfQoToFEuFO8ZBcHQSBCkd6yboUETkDkIHHe6gttLbG4dc3/nlHZ732cO4fPT5pXsgtJ5Ffu2U1ZQylaCTTIIlwz6Zu0oABBr4hjTjz1O7X3nLG15JHH9YIFFQ6XYQoGQHp9ig6IIRsJDUEvgibXqIdRwADwBvOaIrh7p4AH4HCBJNHVYlgAP6kR2gmOLNlLPkkY7jHVZAgLLB4gp0TQllDGTOm34JToRRjCFWMAYzZJUlAyBICQGdCz1yzqyaJKmACmGeIO39+mDr8vT308W96aXTRy+9dXQZUIfV1wykJDz8FokN7aCIJvPiEwIDpIwUwGD/RjAHsHZCmwGQ1gMyzawoXGhajuCA5gtKiQWLhIInoCAkhUHMtMzptEnYDicJJiiA2qqPRsSn9CXTNxqdAGg4V4AGTd9w4i7w899cnsOT1cnuZjxydwG4kc/I1l6H5OwGgVQVFQobKIxJgHaLjci3RtQUzN/jME0Acs5BKA7QgaxolAG0oACEVZBhUBCJAtd6vjNul2AJkDEyilhqxBJgWGZScaOA75SqExDUc8wYhyNvz5KQmUE0udhV0K8qufaZyYAsmAIs3NivwiHZHW5QnydnUGZAPaLd0bnRtFmiJSGztEOOyhyT1ESwvA6ZVrq5vT25KNuGcXr5WzgaPo9aO/rAfjbFK1yovAJwtaJcUS8BUM1xsIL3wI0KQs5sCDHmIDAzYwx6XaMWgKGsWdNzik+64vge70v/wS9v5J9W3z/cPuJJ3CQkvZCNmaS7Q4BKU2xP/zi6yOb26XGVMZ4q9EBZ7GuYgtr/Jxy0Wg146UI6YGrQLyQYgzIYKjUcAnLW96yEhQVZDD4B9lkCIm6Ay7u94YwYE5QJVQimGUHooLZ4HYip9iT1+7objWSEt3uaoJDSmt6P25MK/v34uauJ+4MX9x7ywXftvWdHjzn559yrvx0dfwRA6YuCFARcKOui9EYyj7Vh0dUuTt4gLPOIZroKCOgLWC1iaC4wDpGtPcHf5IfHeqIn/peeAwhZGw40qZ4ddv4DawO6DwYS2hwAAAAASUVORK5CYII=";
const EASE = "cubic-bezier(.2,.8,.2,1)";
const deg = (n: number) => Math.round(n * 100) / 100;

/** Things stand on the floor: `s` is their size, `x` their middle, `y` the floor. */
const put = (id: string, x: number, y: number, s: number, cls = "") => `<g transform="translate(${deg(x)} ${deg(y - 200 * s)}) scale(${deg(s)})"><g class="${cls || "z"}"><use href="#${id}"/></g></g>`;

type Scene = { body: string; css?: string; floor?: boolean };
type Ctx = { c: C; p: StoryPicture; ghost: (t: Thing, x: number, y: number, s: number, w?: number) => string };
const clampInt = (n: number | undefined, lo: number, hi: number, def: number) => Math.max(lo, Math.min(hi, Math.round(n ?? def)));

const SCENE: Record<Idea, (x: Ctx) => Scene> = {
  // The thing itself, too large for the page.
  show: ({ c }) => ({ floor: false,
    body: `<circle class="d" cx="800" cy="470" r="402" fill="${c.bg === INK ? "#2b3238" : c.w}"/><g transform="rotate(-6 800 500)">${put("t", 800, 934, 2.08, "u")}</g>`,
    css: `.u{animation:u .9s ${EASE} both}.d{animation:f .7s ease-out both}`,
  }),
  // A door swings open: the thing is now there for people.
  open: ({ c }) => ({
    body: `<path fill="${c.bg === SUN || c.bg === INK ? SKY : SUN}" opacity=".6" d="M590 800h420l250 100H470z"/><path d="M566 96h468v704H566z" fill="${c.ln}"/><path d="M596 126h408v674H596z" fill="${c.bg === SUN ? SKY : c.bg === INK ? SKY : SUN}"/>${put("t", 800, 800, 0.94, "u")}
      <g class="dr"><path d="M596 126L338 40v846l258-86z" fill="${c.b}"/><path d="M560 190L384 140v240l176 14zM560 452l-176 4v300l176-54z" fill="${INK}" opacity=".16"/><circle cx="556" cy="462" r="15" fill="${INK}"/></g>`,
    css: `.dr{transform-origin:596px 460px;animation:dr 1.3s ${EASE} .15s both}@keyframes dr{0%{transform:scaleX(-1.55)}100%{transform:scaleX(1)}}.u{animation:f .5s ease-out .5s both}`,
  }),
  // A barrier comes down in front of it.
  stop: ({ c }) => ({
    body: `${put("t", 830, 780, 1.42)}<g filter="url(#s)"><path d="M250 330h92v500h-92z" fill="${c.ln}"/><path d="M214 806h164v44H214z" fill="${CORAL === c.bg ? SUN : CORAL}"/><g class="br"><path d="M280 520h1080v84H280z" fill="${PAPER}"/>${times(6, i => `<path d="M${330 + i * 180} 520h90l-36 84h-90z" fill="${CORAL === c.bg ? INK : CORAL}"/>`)}</g><circle cx="296" cy="562" r="46" fill="${SUN === c.bg ? CORAL : SUN}"/><circle cx="296" cy="562" r="15" fill="${INK}"/></g>`,
    css: `.br{transform-origin:296px 562px;animation:br 1.2s cubic-bezier(.5,0,.3,1.25) .2s both}@keyframes br{0%{transform:rotate(-62deg)}100%{transform:rotate(0)}}`,
  }),
  // One square for each day. The thing sits on top and waits for the last one.
  wait: ({ c, p }) => {
    const n = clampInt(p.figure?.[0], 3, 31, 14), cols = n <= 7 ? n : n <= 16 ? Math.ceil(n / 2) : Math.ceil(n / 3), rows = Math.ceil(n / cols), z = Math.min(128, 330 / rows, 980 / cols), g = 14, w = cols * (z + g) - g, x0 = 800 - w / 2, y0 = 820 - rows * (z + g) + g;
    return { floor: false,
      body: `${put("t", 800, y0 - 10, Math.min(1.12, (y0 - 70) / 400), "bob")}<g filter="url(#s)">${times(n, i => `<g class="q" style="animation-delay:${(0.25 + i * 1.5 / n).toFixed(2)}s" transform="translate(${deg(x0 + (i % cols) * (z + g))} ${deg(y0 + Math.floor(i / cols) * (z + g))})"><path d="M0 0h${deg(z)}v${deg(z)}H0z" fill="${i === n - 1 ? c.b : c.w}"/>${i === n - 1 ? "" : `<path d="M${deg(z * 0.26)} ${deg(z * 0.54)}l${deg(z * 0.17)} ${deg(z * 0.18)}L${deg(z * 0.76)} ${deg(z * 0.3)}" fill="none" stroke="${INK}" stroke-width="${deg(z * 0.1)}"/>`}</g>`)}</g>`,
      css: `.q{animation:f .25s ease-out both}` };
  },
  // Small, larger, largest.
  grow: ({ c }) => ({
    body: [[430, 0.5, 200], [710, 0.82, 130], [1120, 1.36, 60]].map(([x, s], i) => `<g class="g" style="animation-delay:${i * 0.28}s">${put("t", x, 800, s)}</g>`).join("") + `<path d="M330 560Q700 470 960 120" fill="none" stroke="${c.ln}" stroke-width="12" stroke-linecap="round" stroke-dasharray="2 30"/>`,
    css: `.g{animation:u .7s ${EASE} both}`,
  }),
  // What it was (dashed) and what is left, to scale.
  less: ({ p, ghost }) => {
    const [a, b] = p.figure && p.figure.length > 1 && p.figure[1] > p.figure[0] && p.figure[0] > 0 ? p.figure : [1, 2], k = Math.max(0.18, Math.sqrt(a / b));
    return { body: `${ghost(p.thing, 800, 800, 1.66)}<g transform="translate(800 800)"><g class="ls"><g transform="translate(-800 -800)">${put("t", 800, 800, 1.66 * k)}</g></g></g>`, css: `.ls{animation:ls 1.4s ${EASE} .3s both}@keyframes ls{0%{transform:scale(${deg(1 / k)})}100%{transform:scale(1)}}` };
  },
  // Two figures for one thing, side by side and to scale: what was said, what the document shows.
  gap: ({ c, p }) => {
    const [said, found] = p.figure && p.figure.length > 1 && p.figure[0] > 0 && p.figure[1] > 0 ? p.figure : [3, 2], top = Math.max(said, found), h = (v: number) => (v / top) * 470, unit = 470 / top;
    const col = (x: number, v: number, fill: string, k: number) => `<g class="c${k}"><path d="M${x} ${deg(800 - h(v))}h250v${deg(h(v))}h-250z" fill="${fill}"/>${times(Math.ceil(v) - 1, i => `<path d="M${x} ${deg(800 - (i + 1) * unit)}h250" stroke="${fill === INK ? c.on : INK}" stroke-width="7"/>`)}</g>`;
    const lo = Math.min(said, found), y1 = 800 - h(top), y2 = 800 - h(lo), xLow = said > found ? 850 : 500;
    return { body: `<g filter="url(#s)">${col(500, said, c.a === SUN ? SUN : INK, 1)}${col(850, found, c.b, 2)}</g><g class="late"><path d="M${xLow} ${deg(y1)}h250v${deg(y2 - y1)}h-250z" fill="none" stroke="${c.ln}" stroke-width="8" stroke-dasharray="22 16"/><path d="M430 ${deg(y1)}h740" stroke="${c.ln}" stroke-width="8" stroke-dasharray="22 16"/></g><g class="z1">${put("t", 625, 800 - h(said) - 8, 0.52, "z")}</g><g class="z2">${put("t", 975, 800 - h(found) - 8, 0.52, "z")}</g>`,
      css: `.c1,.c2{transform-origin:0 800px;animation:c 1s ${EASE} both}.c2{animation-delay:.35s}.late{animation:f .5s ease-out 1.2s both}.z1{animation:z1 1s ${EASE} both}.z2{animation:z2 1s ${EASE} .35s both}@keyframes z1{0%{transform:translateY(${deg(h(said) * 0.98)}px)}100%{transform:none}}@keyframes z2{0%{transform:translateY(${deg(h(found) * 0.98)}px)}100%{transform:none}}@keyframes c{0%{transform:scaleY(.02)}100%{transform:scaleY(1)}}` };
  },
  // A lens over it: somebody checked.
  look: ({ c }) => ({
    body: `${put("t", 700, 790, 1.4)}<g class="lk"><g filter="url(#s)"><path d="M1120 596l190 214" stroke="${c.ln}" stroke-width="62" stroke-linecap="round"/><circle cx="960" cy="420" r="248" fill="${c.ln}"/></g><circle cx="960" cy="420" r="212" fill="${c.bg === SUN ? SKY : SUN}"/><g clip-path="url(#l)"><g transform="translate(-520 -410) scale(2)">${put("t", 700, 790, 1.4)}</g><path d="${times(9, i => `M${760 + i * 50} 200v440M740 ${220 + i * 50}h440`)}" stroke="${INK}" stroke-width="3" opacity=".28"/></g><path d="M812 330a176 176 0 0 1 92-78" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" opacity=".8"/></g><defs><clipPath id="l"><circle cx="960" cy="420" r="212"/></clipPath></defs>`,
    css: `.lk{animation:lk 1.2s ${EASE} .1s both}@keyframes lk{0%{transform:translate(620px,150px)}100%{transform:none}}`,
  }),
  // Two things on one scale.
  weigh: ({ c }) => ({
    body: `<g filter="url(#s)"><path d="M776 240h48v540h-48z" fill="${c.ln}"/><path d="M640 772h320v40H640z" fill="${c.ln}"/><circle cx="800" cy="226" r="42" fill="${c.b}"/></g>
      <g class="wg" transform="rotate(-7 800 228)"><path d="M392 216h816v24H392z" fill="${c.ln}"/><g class="pn"><path d="M430 236L300 560h260z" fill="none" stroke="${c.ln}" stroke-width="8"/>${put("t", 430, 556, 0.72)}<path d="M276 556h308q-20 74-154 74t-154-74z" fill="${c.w}"/></g><g class="pn"><path d="M1170 236l-130 324h260z" fill="none" stroke="${c.ln}" stroke-width="8"/>${put("o", 1170, 556, 0.72)}<path d="M1016 556h308q-20 74-154 74t-154-74z" fill="${c.w}"/></g></g>`,
    css: `.wg{transform-origin:800px 228px;animation:wg 2.2s ease-in-out both}@keyframes wg{0%{transform:rotate(9deg)}45%{transform:rotate(-11deg)}75%{transform:rotate(-5deg)}100%{transform:rotate(-7deg)}}`,
  }),
  // So many of so many.
  many: ({ p }) => {
    const whole = clampInt(p.figure?.[1], 2, 40, 12), part = clampInt(p.figure?.[0], 0, whole, Math.ceil(whole / 3)), cols = Math.min(whole, Math.ceil(Math.sqrt(whole * 1.6))), rows = Math.ceil(whole / cols), z = Math.min(1060 / cols, 760 / rows), s = (z * 0.8) / 400;
    const at = (i: number) => [800 - (cols * z) / 2 + z * ((i % cols) + 0.5), 450 - (rows * z) / 2 + z * (Math.floor(i / cols) + 0.9)] as const;
    return { floor: false, body: times(whole, i => i < part ? `<g class="g" style="animation-delay:${(i * 0.9 / Math.max(1, part)).toFixed(2)}s">${put("t", ...at(i), s)}</g>` : `<g opacity=".2">${put("t", ...at(i), s)}</g>`), css: `.g{animation:f .3s ease-out both}` };
  },
  // Two parties, one ground.
  join: ({ c }) => ({ floor: false,
    body: `<g class="jl"><circle cx="560" cy="450" r="330" fill="${c.w}"/></g><g class="jr"><circle cx="1040" cy="450" r="330" fill="${c.b}"/></g><path class="late" d="M800 223.500a330 330 0 0 1 0 453a330 330 0 0 1 0-453z" fill="${c.a}"/><g class="jl">${put("t", 510, 630, 0.9)}</g><g class="jr">${put("o", 1090, 630, 0.9)}</g>`,
    css: `.jl{animation:jl 1.1s ${EASE} both}.jr{animation:jr 1.1s ${EASE} both}.late{animation:f .4s ease-out .8s both}@keyframes jl{0%{transform:translateX(-190px)}100%{transform:none}}@keyframes jr{0%{transform:translateX(190px)}100%{transform:none}}`,
  }),
  // On its way from one side to the other.
  send: ({ c }) => ({
    body: `<path d="M270 770Q290 480 560 400" fill="none" stroke="${c.ln}" stroke-width="16" stroke-linecap="round" stroke-dasharray="4 38"/><circle cx="270" cy="770" r="34" fill="${c.b}"/><circle cx="900" cy="430" r="286" fill="${c.w}"/><circle cx="900" cy="430" r="328" fill="none" stroke="${c.ln}" stroke-width="10" stroke-dasharray="26 20"/><g class="sd">${put("t", 900, 650, 1.1)}</g>`,
    css: `.sd{animation:sd 1.5s ${EASE} .1s both}@keyframes sd{0%{transform:translate(-680px,330px) scale(.5) rotate(-24deg)}55%{transform:translate(-300px,-60px) scale(.8) rotate(-12deg)}100%{transform:none}}.sd{transform-origin:900px 430px}`,
  }),
  // Half built, half still a drawing: a promise, a proposal, a plan.
  plan: ({ c, p, ghost }) => ({
    body: `<path d="${times(17, i => `M${i * 100} 0v900`)}${times(9, i => `M0 ${50 + i * 100}h1600`)}" stroke="${c.ln}" stroke-width="3" opacity=".14"/>${ghost(p.thing, 800, 800, 1.7, 5)}<defs><clipPath id="h"><path class="hp" d="M0 0h780l-60 900H0z"/></clipPath></defs><g clip-path="url(#h)">${put("t", 800, 800, 1.7)}</g><path class="hl" d="M780 60l-54 800" stroke="${c.b}" stroke-width="12"/>`,
    css: `.hp,.hl{animation:hp 1.5s ${EASE} .2s both}@keyframes hp{0%{transform:translateX(-620px)}100%{transform:none}}`,
  }),
};

/** The whole drawing as one SVG document. `still` leaves the movement out (share cards, tests). */
export function pictureSvg(p: StoryPicture, o: { still?: boolean } = {}): string {
  const c = TONES[p.tone] ?? TONES.sun, other = p.other ?? p.thing;
  const ghost = (t: Thing, x: number, y: number, s: number, w = 6) => `<g class="gh" transform="translate(${deg(x)} ${deg(y - 200 * s)}) scale(${deg(s)})" stroke-width="${w}">${DRAW[t](c)}</g>`;
  const scene = SCENE[p.idea]({ c, p, ghost });
  const css = `.gh *{fill:none!important;stroke:${c.ln}!important;stroke-width:inherit;stroke-dasharray:15 12}`
    + (o.still ? "" : `${scene.css ?? ""}@keyframes u{0%{transform:translateY(70px);opacity:0}100%{transform:none;opacity:1}}@keyframes f{0%{opacity:0}100%{opacity:1}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" preserveAspectRatio="xMidYMid slice"><style>${css}</style><defs><g id="t" filter="url(#s)">${DRAW[p.thing](c)}</g>${other !== p.thing || p.idea === "weigh" || p.idea === "join" ? `<g id="o" filter="url(#s)">${DRAW[other](c)}</g>` : ""}<filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="7" dy="9" stdDeviation="5" flood-color="#14171a" flood-opacity=".3"/></filter><pattern id="n" width="72" height="72" patternUnits="userSpaceOnUse"><image width="72" height="72" href="data:image/png;base64,${GRAIN}"/></pattern></defs><path d="M0 0h1600v900H0z" fill="${c.bg}"/>${scene.floor === false ? "" : `<path d="M0 800h1600v100H0z" fill="${c.fl}"/>`}${scene.body}<path d="M0 0h1600v900H0z" fill="url(#n)" opacity=".5"/></svg>`.replace(/\n\s*/g, "");
}

/** For an <img>: only the characters a data address can't carry are escaped, so it stays small. */
export const pictureUrl = (p: StoryPicture, o: { still?: boolean } = {}) => `data:image/svg+xml,${pictureSvg(p, o).replace(/"/g, "'").replace(/%/g, "%25").replace(/#/g, "%23").replace(/</g, "%3C").replace(/>/g, "%3E").replace(/\s+/g, " ")}`;

const NAME: Record<Thing, Bi> = {
  chip: { en: "a computer chip", fr: "une puce électronique" }, phone: { en: "a phone", fr: "un téléphone" }, laptop: { en: "a laptop", fr: "un ordinateur portable" }, bubble: { en: "a speech bubble", fr: "une bulle de texte" },
  voice: { en: "a sound wave", fr: "une onde sonore" }, page: { en: "a printed page", fr: "une page imprimée" }, book: { en: "an open book", fr: "un livre ouvert" }, coins: { en: "stacks of coins", fr: "des piles de pièces" },
  town: { en: "a city skyline with a tall tower", fr: "une ville et sa grande tour" }, parliament: { en: "a parliament building", fr: "un parlement" }, rack: { en: "rows of servers", fr: "des rangées de serveurs" }, arm: { en: "an industrial arm holding a block", fr: "un bras industriel qui tient un bloc" },
  car: { en: "a car with sensors on its roof", fr: "une voiture avec des capteurs sur le toit" }, heart: { en: "a heart with a pulse line", fr: "un cœur et son tracé" }, lock: { en: "a padlock", fr: "un cadenas" }, key: { en: "a key", fr: "une clé" },
  film: { en: "a strip of film", fr: "une pellicule" }, note: { en: "a musical note", fr: "une note de musique" }, globe: { en: "a globe", fr: "un globe" }, satellite: { en: "a satellite", fr: "un satellite" },
  bolt: { en: "a lightning bolt", fr: "un éclair" }, leaf: { en: "a maple leaf", fr: "une feuille d'érable" }, glasses: { en: "smart glasses", fr: "des lunettes connectées" }, mic: { en: "a microphone", fr: "un micro" },
  cube: { en: "a cube made of blocks", fr: "un cube fait de blocs" }, flask: { en: "a laboratory flask", fr: "une fiole de laboratoire" }, shield: { en: "a shield", fr: "un bouclier" }, cap: { en: "a graduation cap", fr: "un mortier de diplômé" },
  bag: { en: "a shopping bag", fr: "un sac d'achats" }, house: { en: "a house", fr: "une maison" }, pencil: { en: "a pencil", fr: "un crayon" }, pointer: { en: "a mouse pointer", fr: "un pointeur de souris" },
  atom: { en: "an atom", fr: "un atome" }, gamepad: { en: "a game controller", fr: "une manette de jeu" },
};
const num = (n: number, lang: "en" | "fr") => (lang === "fr" ? String(n).replace(".", ",") : String(n));

/** What the picture shows, for people who don't see it. */
export function pictureAlt(p: StoryPicture, lang: "en" | "fr"): string {
  const t = NAME[p.thing][lang], o = NAME[p.other ?? p.thing][lang], fr = lang === "fr", f = p.figure ?? [];
  const say: Record<Idea, Bi> = {
    show: { en: t, fr: t }, open: { en: `a door opening on ${t}`, fr: `une porte qui s'ouvre sur ${t}` }, stop: { en: `a barrier coming down in front of ${t}`, fr: `une barrière qui s'abaisse devant ${t}` },
    wait: { en: `${t} waiting on top of ${clampInt(f[0], 3, 31, 14)} squares, one for each day`, fr: `${t} qui attend au-dessus de ${clampInt(f[0], 3, 31, 14)} cases, une par jour` }, grow: { en: `${t} in three sizes, each larger than the last`, fr: `${t} en trois tailles, de plus en plus grandes` },
    less: { en: `${t}, much smaller than its dashed outline`, fr: `${t}, en bien plus petit que son contour pointillé` },
    gap: { en: `two columns drawn to scale with ${t} on each, one ${num(f[0] ?? 3, lang)} high and the other ${num(f[1] ?? 2, lang)}`, fr: `deux colonnes à l'échelle portant chacune ${t}, l'une haute de ${num(f[0] ?? 3, lang)} et l'autre de ${num(f[1] ?? 2, lang)}` },
    look: { en: `a magnifying glass over ${t}`, fr: `une loupe sur ${t}` }, weigh: { en: `scales with ${t} on one side and ${o} on the other`, fr: `une balance avec ${t} d'un côté et ${o} de l'autre` },
    many: { en: `a grid of ${clampInt(f[1], 2, 40, 12)}, each ${t}, with ${clampInt(f[0], 0, 40, 4)} of them standing out`, fr: `une grille de ${clampInt(f[1], 2, 40, 12)} images, chacune ${t}, dont ${clampInt(f[0], 0, 40, 4)} ressortent` },
    join: { en: `two overlapping circles, one with ${t} and one with ${o}`, fr: `deux cercles qui se croisent, l'un avec ${t}, l'autre avec ${o}` }, send: { en: `${t} travelling along a dotted line to its place`, fr: `${t} qui suit une ligne pointillée jusqu'à sa place` }, plan: { en: `${t}, half built and half still a drawing`, fr: `${t}, à moitié construit et à moitié en dessin` },
  };
  return `${fr ? "Image en papier découpé : " : "Cut-paper picture: "}${say[p.idea][lang]}`;
}

const has = <T extends string>(list: readonly T[], v: unknown): v is T => (list as readonly unknown[]).includes(v);
/** A picture order from the page designer, or null when a word in it is unknown. Figures must be real numbers in a drawable range. */
export function readPicture(raw: unknown): StoryPicture | null {
  const r = raw as Partial<Record<keyof StoryPicture, unknown>> | null | undefined;
  if (!r || typeof r !== "object" || !has(IDEAS, r.idea) || !has(THINGS, r.thing)) return null;
  const nums = Array.isArray(r.figure) ? r.figure.filter((n): n is number => typeof n === "number" && Number.isFinite(n) && n >= 0).slice(0, 2) : [];
  let idea = r.idea;
  const ok = idea === "wait" ? nums.length >= 1 && nums[0] >= 3 && nums[0] <= 31 : idea === "gap" ? nums.length === 2 && nums[0] > 0 && nums[1] > 0 && nums[0] !== nums[1] && Math.max(...nums) <= 40 : idea === "many" ? nums.length === 2 && nums[1] >= 2 && nums[1] <= 40 && nums[0] <= nums[1] : idea === "less" ? nums.length === 2 && nums[0] > 0 && nums[0] < nums[1] : true;
  // These four are drawn to scale: without their figures they would say something the story doesn't.
  if (!ok) idea = "show";
  const other = has(THINGS, r.other) && r.other !== r.thing ? r.other : undefined;
  if ((idea === "weigh" || idea === "join") && !other) idea = "show";
  const figured = ok && ["wait", "gap", "many", "less"].includes(idea);
  return { idea, thing: r.thing, ...(other && (idea === "weigh" || idea === "join") ? { other } : {}), tone: has(PICTURE_TONES, r.tone) ? r.tone : "sun", ...(figured ? { figure: nums } : {}) };
}

/** The first match wins: products and places before the big general words. */
const WORDS: [RegExp, Thing][] = [
  [/\b(quantum|qubits?|physic\w+)\b/i, "atom"], [/\b(glasses|headset|AR|VR|wearable)\b/, "glasses"], [/\b(satellites?|orbit\w*|space)\b/i, "satellite"], [/\b(voice|speech|transcri\w+|audio|duplex)\b/i, "voice"], [/\b(music|songs?|melod\w+)\b/i, "note"],
  [/\b(videos?|films?|animation|movies?)\b/i, "film"], [/\b(cars?|vehicles?|robotaxis?|self-driving|autonomous driving)\b/i, "car"], [/\b(robots?|robotics?|humanoids?|cobots?|factor(y|ies)|manufactur\w+)\b/i, "arm"], [/\b(chips?|GPUs?|semiconductors?|processors?|TPUs?|memory|kernels?)\b/i, "chip"],
  [/\b(data cent(re|er)s?|servers?|compute|supercomput\w+)\b/i, "rack"], [/\b(energy|electricity|power|grid|megawatts?)\b/i, "bolt"], [/\b(schools?|students?|teachers?|universit\w+|graduat\w+)\b/i, "cap"], [/\b(course|literacy|books?|learn\w*|training for)\b/i, "book"],
  [/\b(health|patients?|medical|hospitals?|heart|disease)\b/i, "heart"], [/\b(security|attacks?|defen[cs]e|cyber\w*|safeguards?|safety)\b/i, "shield"], [/\b(privacy|encrypt\w+|passwords?|personal data)\b/i, "lock"], [/\b(law|bill|regulat\w+|minister|parliament|federal|government|policy|strategy)\b/i, "parliament"],
  [/\b(Toronto|Montr[eé]al|Vancouver|Calgary|Ottawa|city|cities|office)\b/, "town"], [/\b(fund\w*|million|billion|invest\w*|price|costs?|grants?)\b/i, "coins"], [/\b(shopping|retail\w*|stores?|buy)\b/i, "bag"], [/\b(games?|gaming|players?)\b/i, "gamepad"],
  [/\b(cells?|proteins?|chemi\w+|science|scientists?|research\w*|stud(y|ies))\b/i, "flask"], [/\b(agents?|browser|computer use|click\w*)\b/i, "pointer"], [/\b(phones?|iPhone|Siri|app|apps|mobile)\b/i, "phone"], [/\b(home|homes|housing)\b/i, "house"], [/\b(open[- ](source|weight)|datasets?|models?)\b/i, "cube"],
  [/\b(writ\w+|editor|draw\w*|design\w*|image|images)\b/i, "pencil"], [/\b(report|paper|document|rules|terms)\b/i, "page"], [/\b(chat\w*|assistants?|convers\w+)\b/i, "bubble"], [/\b(countries|global|world|international|European?)\b/i, "globe"], [/\b(Canad\w+)\b/, "leaf"],
];
const VERBS: [RegExp, Idea][] = [
  [/\b(delays?|delayed|waits?|postpon\w+|pauses?)\b/i, "wait"], [/\b(bans?|blocks?|stops?|halts?|withdraws?|pulls?|orders? .* to stop|removes?|ends?)\b/i, "stop"], [/\b(opens?|opening|launch\w*|releases?|introduc\w+|available|unveils?|offers?|rolls? out|adds?)\b/i, "open"],
  [/\b(propos\w+|plans?|to build|will build|promis\w+|draft|consult\w+)\b/i, "plan"], [/\b(rais\w+|expands?|grow\w*|boosts?|doubles?|record)\b/i, "grow"], [/\b(stud(y|ies)|finds?|tests?|research\w*|checks?|measures?|says?|shows?)\b/i, "look"], [/\b(ships?|sends?|moves?|deliver\w*)\b/i, "send"],
];
/** When the page designer gives no usable order: the picture the headline itself asks for. `id` only varies the colour. */
export function pictureFor(headline: string, text: string, id: string): StoryPicture {
  const thing = WORDS.find(([re]) => re.test(headline))?.[1] ?? WORDS.find(([re]) => re.test(text))?.[1] ?? "page";
  const verb = VERBS.find(([re]) => re.test(headline))?.[1] ?? "show";
  return { idea: verb === "wait" ? "stop" : verb, thing, tone: PICTURE_TONES[[...id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7) % PICTURE_TONES.length] };
}
