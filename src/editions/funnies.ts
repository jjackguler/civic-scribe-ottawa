/**
 * The Funnies: draw something, and it gets eyes, legs and a job, then walks across today's
 * headline. The film can be saved. Everything runs in this page; the drawing is never sent.
 */
import { FILM, HUES, cutOut, scene, type Character, type Hue, type Line } from "./alive";

type Locale = "en" | "fr";
/** A lent drawing touches the edges of its square. Give it a margin, in the middle of the paper. */
export function framed(d: Line[], side = 256, fill = 0.74): Line[] {
  const xs = d.flatMap(l => l.x), ys = d.flatMap(l => l.y), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const k = (side * fill) / Math.max(w, h, 1), ox = (side - w * k) / 2, oy = (side - h * k) / 2;
  return d.map(l => ({ x: l.x.map(v => (v - x0) * k + ox), y: l.y.map(v => (v - y0) * k + oy) }));
}

export type Guess = { guess: (img: Float32Array) => number[]; raster: (s: Line[]) => Float32Array; words: readonly string[]; samples: (word: string) => Line[][] };

/** What each of the twenty things the guesser knows says once it reaches the middle of the page. */
export const SAYS: Record<string, { en: string; fr: string }> = {
  cat: { en: "I knocked this story off the desk. Twice.", fr: "J'ai fait tomber cette nouvelle du bureau. Deux fois." },
  fish: { en: "Something about this story smells.", fr: "Il y a anguille sous roche." },
  house: { en: "I never leave home without the paper.", fr: "Je ne sors jamais sans mon journal." },
  tree: { en: "I used to be a newspaper. Long story.", fr: "Avant, j'étais un journal. Longue histoire." },
  flower: { en: "Good news makes me grow.", fr: "Les bonnes nouvelles me font pousser." },
  star: { en: "Five of me, please.", fr: "Mettez-en cinq comme moi." },
  bicycle: { en: "Two wheels, no brakes, one deadline.", fr: "Deux roues, zéro frein, une heure de tombée." },
  umbrella: { en: "I cover everything.", fr: "Je couvre tout." },
  sailboat: { en: "The wind changed. So did the story.", fr: "Le vent a tourné. La nouvelle aussi." },
  apple: { en: "One story a day keeps the rumours away.", fr: "Une nouvelle par jour éloigne les rumeurs." },
  cloud: { en: "Your files are fine. I checked.", fr: "Vos fichiers vont bien. J'ai regardé." },
  eyeglasses: { en: "I read the small print.", fr: "Moi, je lis les petits caractères." },
  ladder: { en: "Working my way up to the front page.", fr: "Je grimpe jusqu'à la une." },
  pizza: { en: "Hot off the press. Mind the cheese.", fr: "Tout frais, tout chaud. Attention au fromage." },
  snowman: { en: "I came out of the cold for this.", fr: "J'ai quitté le froid pour ça." },
  butterfly: { en: "I was a rough draft last week.", fr: "La semaine dernière, j'étais un brouillon." },
  key: { en: "I have the key facts.", fr: "J'ai la clé de l'affaire." },
  mushroom: { en: "This story grew overnight.", fr: "Cette nouvelle a poussé pendant la nuit." },
  car: { en: "I drive the story. The story does not drive me.", fr: "C'est moi qui conduis cette nouvelle." },
  moon: { en: "I work the night desk.", fr: "Je suis de l'équipe de nuit." },
};
const COPY = {
  en: { pad: "Drawing pad", start: "Draw anything here", mine: "I can't draw. Lend me one", undo: "Undo", clear: "Clear", go: "Bring it to life", again: "Again", eyes: "Eyes", film: "Save the film", still: "Save a picture", saving: "Filming, seven seconds…", saved: "Saved. It is yours.", cannot: "This browser can't save film. The picture works.", little: "Draw a little more first.", sees: (w: string) => `The desk sees this: ${w}.`, unsure: "The desk can't agree what this is. It is hired anyway.", any: "I came for the news. I stayed for the headlines.", by: "Drawn by a reader of aibroadsheet.com", colour: "Paper colour", hue: { coral: "Orange", sun: "Yellow", sky: "Blue", white: "White", fox: "Amber" }, show: "Your character walking across today's headline" },
  fr: { pad: "Feuille à dessin", start: "Dessinez ce que vous voulez", mine: "Je ne sais pas dessiner. Prêtez-m'en un", undo: "Annuler", clear: "Effacer", go: "Donnez-lui vie", again: "Encore", eyes: "Yeux", film: "Enregistrer le film", still: "Enregistrer une image", saving: "On tourne, sept secondes…", saved: "Enregistré. Il est à vous.", cannot: "Ce navigateur ne peut pas enregistrer le film. L'image fonctionne.", little: "Dessinez encore un peu.", sees: (w: string) => `La rédaction y voit ceci : ${w}.`, unsure: "La rédaction hésite, mais l'embauche quand même.", any: "Ici pour les nouvelles, encore là pour les titres.", by: "Dessiné sur aibroadsheet.com", colour: "Couleur du papier", hue: { coral: "Orange", sun: "Jaune", sky: "Bleu", white: "Blanc", fox: "Ambre" }, show: "Votre personnage marche sur le titre du jour" },
} as const;

export function mountFunnies(root: HTMLElement, o: { locale?: Locale; headline: string; date: string; brain: () => Promise<Guess>; name?: (word: string) => string }): () => void {
  const loc = o.locale ?? "en", L = COPY[loc];
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", text = "") => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const make = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let lines: Line[] = [], live: Line | null = null, hue: Hue = "coral", eyes = true, hero: Character | null = null, says: string = L.any, raf = 0, t0 = 0, busy = false, gone = false;

  root.replaceChildren();
  root.classList.add("ed-fun");
  const left = el("div", "ed-fun-l"), pad = el("canvas"), hint = el("p", "ed-fun-h", L.start), tools = el("div", "ed-row"), hues = el("div", "ed-hues");
  const right = el("div", "ed-fun-r"), show = el("canvas"), say = el("p", "ed-fun-s"), out = el("div", "ed-row");
  pad.setAttribute("role", "img"); pad.setAttribute("aria-label", L.pad);
  show.width = FILM.w; show.height = FILM.h; show.setAttribute("role", "img"); show.setAttribute("aria-label", L.show);
  say.setAttribute("role", "status"); hues.setAttribute("role", "group"); hues.setAttribute("aria-label", L.colour);
  const btn = (text: string, cls: string, fn: () => void) => { const b = el("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; };

  const q = pad.getContext("2d"), g = show.getContext("2d");
  const paint = () => {
    const w = pad.clientWidth;
    if (!q || !w) return;
    const d = Math.min(devicePixelRatio || 1, 2), k = w / 256;
    if (pad.width !== Math.round(w * d)) pad.width = pad.height = Math.round(w * d);
    q.setTransform(d * k, 0, 0, d * k, 0, 0);
    q.clearRect(0, 0, 256, 256);
    q.lineWidth = 7; q.lineCap = q.lineJoin = "round"; q.strokeStyle = "#14171a";
    for (const s of live ? [...lines, live] : lines) { q.beginPath(); q.moveTo(s.x[0], s.y[0]); s.x.forEach((x, i) => q.lineTo(x + 0.1, s.y[i])); q.stroke(); }
    hint.hidden = lines.length > 0 || !!live;
  };
  const where = (e: PointerEvent) => { const r = pad.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 256, ((e.clientY - r.top) / r.height) * 256]; };
  pad.addEventListener("pointerdown", e => { if (e.button) return; e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch { /* gone */ } const [x, y] = where(e); live = { x: [x], y: [y] }; paint(); });
  pad.addEventListener("pointermove", e => { if (!live) return; const [x, y] = where(e), n = live.x.length - 1; if (Math.hypot(x - live.x[n], y - live.y[n]) < 2) return; live.x.push(x); live.y.push(y); paint(); });
  const lift = () => { if (live) { lines = [...lines, live]; live = null; paint(); } };
  pad.addEventListener("pointerup", lift); pad.addEventListener("pointercancel", lift);

  const text = () => ({ headline: o.headline, says, by: L.by, date: o.date });
  const frame = (t: number) => { if (g && hero) scene(g, hero, t, text()); };
  const run = (now: number) => {
    if (gone || !hero) return;
    if (!t0) t0 = now;
    const t = (now - t0) / 1000;
    if (t >= FILM.sec) { t0 = 0; frame(FILM.sec - 0.05); if (!busy) { raf = window.setTimeout(() => { raf = requestAnimationFrame(run); }, 900) as unknown as number; } return; }
    frame(t);
    raf = requestAnimationFrame(run);
  };
  const halt = () => { cancelAnimationFrame(raf); clearTimeout(raf); t0 = 0; };
  const play = () => { halt(); if (calm) { frame(6.4); return; } raf = requestAnimationFrame(run); };
  const cut = () => { hero = cutOut(lines, hue, eyes, make); return !!hero; };
  const birth = async (quiet = false) => {
    if (!cut()) { say.textContent = L.little; return; }
    root.classList.add("is-alive");
    says = L.any; say.textContent = L.unsure;
    play();
    if (!quiet) show.scrollIntoView?.({ block: "nearest", behavior: calm ? "auto" : "smooth" });
    try {
      const m = await o.brain(), p = m.guess(m.raster(lines)), best = p.indexOf(Math.max(...p)), w = m.words[best];
      if (gone) return;
      if (p[best] >= 0.4) { says = SAYS[w]?.[loc] ?? L.any; say.textContent = L.sees(o.name?.(w) ?? w); }
    } catch { /* it walks without a job title */ }
  };
  const lend = async (quiet = false) => {
    try { const m = await o.brain(), w = m.words[Math.floor(Math.random() * m.words.length)], d = m.samples(w); lines = framed(d[Math.floor(Math.random() * d.length)]); live = null; paint(); await birth(quiet); } catch { /* offline: draw your own */ }
  };
  const give = (b: Blob | null, name: string) => { if (!b) return; const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10_000); };
  const film = () => {
    if (!hero || busy) return;
    const type = typeof MediaRecorder === "undefined" ? undefined : ["video/mp4;codecs=avc1.42E01E", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find(x => MediaRecorder.isTypeSupported(x));
    if (!type || !show.captureStream) { say.textContent = L.cannot; return; }
    halt(); busy = true; filmBtn.disabled = true; say.textContent = L.saving; frame(0);
    const stream = show.captureStream(FILM.fps), rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 5_000_000 }), bits: Blob[] = [];
    rec.ondataavailable = e => { if (e.data.size) bits.push(e.data); };
    rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); busy = false; filmBtn.disabled = false; if (gone) return; const base = type.split(";")[0]; give(new Blob(bits, { type: base }), `my-character.${base === "video/mp4" ? "mp4" : "webm"}`); say.textContent = L.saved; play(); };
    rec.start();
    raf = requestAnimationFrame(run);
    window.setTimeout(() => { if (rec.state !== "inactive") rec.stop(); }, FILM.sec * 1000 + 250);
  };
  const filmBtn = btn(L.film, "ed-btn is-full", film);
  const eyeBtn = btn(L.eyes, "ed-btn", () => { eyes = !eyes; eyeBtn.setAttribute("aria-pressed", String(eyes)); if (hero && cut()) play(); });
  eyeBtn.setAttribute("aria-pressed", "true");
  for (const h of Object.keys(HUES) as Hue[]) {
    const b = btn("", "ed-hue", () => { hue = h; [...hues.children].forEach(c => c.setAttribute("aria-pressed", String(c === b))); if (hero && cut()) play(); });
    b.style.background = HUES[h]; b.setAttribute("aria-label", L.hue[h]); b.setAttribute("aria-pressed", String(h === hue));
    hues.append(b);
  }
  tools.append(btn(L.go, "ed-btn is-full", () => { void birth(); }), btn(L.undo, "ed-btn", () => { lines = lines.slice(0, -1); paint(); }), btn(L.clear, "ed-btn", () => { lines = []; live = null; paint(); }), btn(L.mine, "ed-link", () => { void lend(); }));
  out.append(filmBtn, btn(L.still, "ed-btn", () => { if (!hero) return; halt(); frame(6.4); show.toBlob(b => { give(b, "my-character.png"); play(); }, "image/png"); }), eyeBtn, btn(L.again, "ed-link", play));
  const desk = el("div", "ed-fun-p");
  desk.append(pad, hint);
  left.append(desk, hues, tools);
  right.append(show, say, out);
  root.append(left, right);
  const size = new ResizeObserver(paint);
  size.observe(pad);
  // A lent drawing is already walking when the page opens, so nobody meets an empty stage.
  void lend(true);
  return () => { gone = true; halt(); size.disconnect(); root.replaceChildren(); root.classList.remove("ed-fun", "is-alive"); };
}
