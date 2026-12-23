import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, Eraser, Eye, Pencil, PlayCircle, SkipForward, Undo2 } from "lucide-react";
import { activityById } from "@/lib/young-lab";
import { useYoungProgress } from "@/lib/young-progress";
import { FinishPanel, RoundDots, usePlaying, useReducedMotion, useT } from "@/components/YoungLab";
import { INKS, SaveCard, Stage, useCanvas } from "@/components/young/Stage";
import { DOODLE_NAME, DOODLE_WORDS, OFF_LIST, SIDE, evidence, guess, offListDrawing, raster, sampleDrawings, type DoodleWord, type Stroke } from "@/lib/young/doodle";

const A = activityById("doodle-guess")!;
const ROUNDS = 4;
/** The first game always starts with the same four words, so the server and the browser agree. */
const FIRST: DoodleWord[] = ["house", "fish", "umbrella", "cat"];
const SURE = 0.6;
/** A mark this small is not a drawing yet. */
const enough = (s: Stroke[]) => s.reduce((n, k) => n + k.x.length, 0) >= 8;

type Shown = { p: number[]; img: Float32Array } | null;
type Made = { word: string; strokes: Stroke[]; said: string; sure: number };

function shuffled(): DoodleWord[] {
  const a = [...DOODLE_WORDS];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, ROUNDS);
}

/** Paint strokes (0 to 256) as one brush line. `upto` stops part way, to show a drawing being made. */
function ink(g: CanvasRenderingContext2D, strokes: Stroke[], x: number, y: number, size: number, width: number, upto = Infinity) {
  const k = size / 256;
  let left = upto;
  g.strokeStyle = INKS.ink; g.fillStyle = INKS.ink; g.lineWidth = width; g.lineCap = "round"; g.lineJoin = "round";
  for (const s of strokes) {
    if (left <= 0) return;
    g.beginPath();
    const n = Math.min(s.x.length, left);
    if (s.x.length === 1) { g.arc(x + s.x[0] * k, y + s.y[0] * k, width / 2, 0, 7); g.fill(); }
    else { for (let i = 0; i < n; i++) { const a = x + s.x[i] * k, b = y + s.y[i] * k; if (i) g.lineTo(a, b); else g.moveTo(a, b); } g.stroke(); }
    left -= s.x.length;
  }
}

/** Put a dataset drawing in the middle of the pad. */
function centred(d: Stroke[]): Stroke[] {
  const xs = d.flatMap(s => s.x), ys = d.flatMap(s => s.y), w = Math.max(...xs), h = Math.max(...ys);
  return d.map(s => ({ x: s.x.map(v => 28 + v * 0.78 + (255 - w) * 0.39), y: s.y.map(v => 28 + v * 0.78 + (255 - h) * 0.39) }));
}

export function DoodleGuess() {
  const { fr, pick, t } = useT();
  const { award } = useYoungProgress();
  const reduce = useReducedMotion();
  usePlaying();
  const [words, setWords] = useState<DoodleWord[]>(FIRST);
  const [at, setAt] = useState(0);
  const [results, setResults] = useState<(boolean | null)[]>(() => Array(ROUNDS).fill(null));
  const [phase, setPhase] = useState<"draw" | "trick" | "done">("draw");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [shown, setShown] = useState<Shown>(null);
  const [why, setWhy] = useState(false);
  const [lent, setLent] = useState(false);
  const [thing, setThing] = useState(OFF_LIST[0].id);
  const [made, setMade] = useState<Made[]>([]);
  const [first, setFirst] = useState(false);
  const padRef = useRef<HTMLCanvasElement>(null), eyeRef = useRef<HTMLCanvasElement>(null);
  const live = useRef<Stroke | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const play = useRef<{ d: Stroke[]; n: number; total: number } | null>(null);
  const headRef = useRef<HTMLHeadingElement>(null), nextRef = useRef<HTMLButtonElement>(null);
  const word = words[at], target = DOODLE_WORDS.indexOf(word);
  strokesRef.current = strokes;

  const look = useCallback((s: Stroke[]) => {
    if (!enough(s)) { setShown(null); return; }
    const img = raster(s);
    setShown({ p: guess(img), img });
  }, []);

  /* ---------- the drawing pad ---------- */
  const pad = useCanvas(padRef, (g, w, h, dt) => {
    g.fillStyle = "#fffdf6"; g.fillRect(0, 0, w, h);
    // faint squares: the grid the machine will squeeze the drawing into
    g.strokeStyle = "rgba(20,24,26,.05)"; g.lineWidth = 1;
    g.beginPath();
    for (let i = 1; i < SIDE; i++) { const p = Math.round((i * w) / SIDE) + 0.5; g.moveTo(p, 0); g.lineTo(p, h); g.moveTo(0, p); g.lineTo(w, p); }
    g.stroke();
    const line = Math.max(5, w * 0.02);
    const p = play.current;
    if (p) {
      p.n += dt * Math.max(26, p.total / 2.2);
      ink(g, p.d, 0, 0, w, line, Math.floor(p.n));
      if (p.n >= p.total) { play.current = null; setStrokes(p.d); look(p.d); }
      return;
    }
    ink(g, strokesRef.current, 0, 0, w, line);
    if (live.current) ink(g, [live.current], 0, 0, w, line);
  });
  const { redraw } = pad;
  useEffect(() => { redraw(); }, [strokes, redraw]);

  /* ---------- what it sees ---------- */
  const best = useMemo(() => (shown ? shown.p.map((p, i) => ({ p, i })).sort((a, b) => b.p - a.p) : []), [shown]);
  const heat = useMemo(() => (why && shown && best.length ? evidence(shown.img, best[0].i) : null), [why, shown, best]);
  const eye = useCanvas(eyeRef, (g, w) => {
    const c = w / SIDE;
    for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
      const v = shown?.img[y * SIDE + x] ?? 0, q = heat?.[y * SIDE + x] ?? 0;
      g.fillStyle = "#fffdf6"; g.fillRect(x * c, y * c, c + 0.5, c + 0.5);
      if (q > 0.08) { g.fillStyle = `rgba(245,196,0,${Math.min(0.95, q)})`; g.fillRect(x * c, y * c, c + 0.5, c + 0.5); }
      if (v > 0.02) { g.fillStyle = `rgba(20,24,26,${v})`; g.fillRect(x * c, y * c, c - 0.6, c - 0.6); }
    }
  }, true);
  const eyeRedraw = eye.redraw;
  useEffect(() => { eyeRedraw(); }, [shown, heat, eyeRedraw]);

  const point = (e: React.PointerEvent) => {
    const r = padRef.current!.getBoundingClientRect();
    return [Math.min(256, Math.max(0, ((e.clientX - r.left) / r.width) * 256)), Math.min(256, Math.max(0, ((e.clientY - r.top) / r.height) * 256))];
  };
  const asked = useRef(0);
  const down = (e: React.PointerEvent) => {
    if (play.current || (e.pointerType === "mouse" && e.button !== 0)) return;
    padRef.current?.setPointerCapture(e.pointerId);
    const [x, y] = point(e);
    live.current = { x: [x], y: [y] }; setLent(false); redraw();
  };
  const move = (e: React.PointerEvent) => {
    const s = live.current;
    if (!s) return;
    const [x, y] = point(e), n = s.x.length - 1;
    if (Math.hypot(x - s.x[n], y - s.y[n]) < 1.6) return;
    s.x.push(x); s.y.push(y); redraw();
    // guess while the pen moves, a few times a second
    const now = performance.now();
    if (now - asked.current > 90) { asked.current = now; look([...strokesRef.current, s]); }
  };
  const up = () => {
    const s = live.current;
    if (!s) return;
    live.current = null;
    const all = [...strokesRef.current, s];
    setStrokes(all); look(all);
  };

  const wipe = () => { play.current = null; live.current = null; setStrokes([]); setShown(null); setWhy(false); setLent(false); };
  const undo = () => { const s = strokes.slice(0, -1); setStrokes(s); look(s); };
  const lend = (d: Stroke[]) => {
    const c = centred(d);
    wipe(); setLent(true);
    if (reduce) { setStrokes(c); look(c); return; }
    play.current = { d: c, n: 0, total: c.reduce((n, s) => n + s.x.length, 0) };
  };

  const right = phase === "draw" && !!shown && best[0].i === target && best[0].p >= SURE;
  const [won, setWon] = useState(false);
  // Once it has guessed right, extra lines don't take the point away.
  useEffect(() => { if (right) setWon(true); }, [right]);
  useEffect(() => { if (won) nextRef.current?.focus({ preventScroll: true }); }, [won]);

  const keep = (label: string) => { if (shown) setMade(m => [...m, { word: label, strokes, said: pick(DOODLE_NAME[DOODLE_WORDS[best[0].i]]), sure: best[0].p }]); };
  const next = (ok: boolean) => {
    if (ok) keep(pick(DOODLE_NAME[word]));
    setResults(r => r.map((v, i) => (i === at ? ok : v)));
    wipe(); setWon(false);
    if (at + 1 < ROUNDS) setAt(at + 1); else setPhase("trick");
    headRef.current?.focus({ preventScroll: true });
  };
  const finish = () => {
    keep(t("something not on its list", "une chose absente de sa liste"));
    setFirst(award("doodle-guess", results.filter(Boolean).length));
    setPhase("done");
  };
  const replay = () => { setWords(shuffled()); setAt(0); setResults(Array(ROUNDS).fill(null)); setMade([]); wipe(); setWon(false); setPhase("draw"); };

  if (phase === "done") {
    const trick = made[made.length - 1];
    return (
      <FinishPanel a={A} firstTime={first} onReplay={replay} headline={t("You drew. It guessed. You know why.", "Tu as dessiné. Elle a deviné. Tu sais pourquoi.")}>
        <p>{t("The machine never sees a cat or a guitar. It sees 784 little squares and picks the closest of its twenty words. It has no word for \"I don't know\", so when it meets something new it still answers, and it can sound very sure.", "La machine ne voit jamais un chat ni une guitare. Elle voit 784 petits carrés et choisit le plus proche de ses vingt mots. Elle n'a pas de mot pour « je ne sais pas » : devant du nouveau, elle répond quand même, et elle peut avoir l'air très sûre.")}</p>
        {trick && (
          <div className="mt-5">
            <SaveCard file="young-lab-doodle" make={() => ({
              kicker: t("DOODLE GUESSER", "DEVINE MON DESSIN"), tone: INKS.sky,
              title: t(`It said "${trick.said}", ${Math.round(trick.sure * 100)}% sure.`, `Elle a dit « ${trick.said} », sûre à ${Math.round(trick.sure * 100)} %.`),
              note: t("I drew something it had never learned. A machine can be sure and still be wrong.", "J'ai dessiné une chose qu'elle n'a jamais apprise. Une machine peut être sûre et se tromper."),
              art: (g, x, y, w, h) => { const s = Math.min(w, h) - 60; g.fillStyle = "#fffdf6"; g.fillRect(x, y, w, h); ink(g, trick.strokes, x + (w - s) / 2, y + (h - s) / 2, s, 12); },
            })} />
          </div>
        )}
      </FinishPanel>
    );
  }

  const trickName = pick(OFF_LIST.find(o => o.id === thing)!.name);
  return (
    <Stage label={t("Doodle guesser", "Devine mon dessin")}>
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(300px,400px)] lg:items-start">
        <div className="min-w-0">
          {phase === "draw" ? <RoundDots total={ROUNDS} at={at} results={results} /> : <p className="font-extrabold">{t("Last round: fool it", "Dernière manche : piège-la")}</p>}
          <h2 ref={headRef} tabIndex={-1} className="yl-title text-[1.9rem] sm:text-[2.4rem] leading-[1.05] mt-2 outline-none">
            {phase === "draw"
              ? <>{t("Draw a ", "Dessine : ")}<span key={word} className="yl-word yl-pop">{pick(DOODLE_NAME[word])}</span></>
              : t("Draw something it doesn't know", "Dessine une chose qu'elle ne connaît pas")}
          </h2>
          <p className="mt-2 text-[1.05rem] leading-relaxed">
            {phase === "draw"
              ? t("Use your finger, a pen or the mouse. It guesses while you draw. Take all the time you like.", "Avec le doigt, un stylet ou la souris. Elle devine pendant que tu dessines. Prends tout ton temps.")
              : t("It only knows twenty words. Draw anything else: a guitar, a banana, your shoe. What does it say, and how sure is it?", "Elle ne connaît que vingt mots. Dessine autre chose : une guitare, une banane, ta chaussure. Que dit-elle, et à quel point est-elle sûre?")}
          </p>

          <div className={`yl-pad mt-4 ${won ? "is-won" : ""}`}>
            <canvas ref={padRef} className="block w-full aspect-square touch-none cursor-crosshair" role="img"
              aria-label={t("Drawing pad. If you can't draw here, press Watch someone draw it.", "Feuille à dessin. Si tu ne peux pas dessiner ici, appuie sur Regarder quelqu'un le dessiner.")}
              onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
            {strokes.length === 0 && !lent && <span className="yl-pad-hint" aria-hidden="true"><Pencil className="h-6 w-6" />{t("draw here", "dessine ici")}</span>}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="yl-chip" disabled={!strokes.length} onClick={undo}><Undo2 className="h-4 w-4" aria-hidden="true" />{t("Undo", "Annuler")}</button>
            <button type="button" className="yl-chip" disabled={!strokes.length} onClick={wipe}><Eraser className="h-4 w-4" aria-hidden="true" />{t("Start over", "Recommencer")}</button>
            {phase === "draw"
              ? <button type="button" className="yl-chip" onClick={() => { const s = sampleDrawings(word); lend(s[Math.floor(Math.random() * s.length)]); }}><PlayCircle className="h-4 w-4" aria-hidden="true" />{t("Watch someone draw it", "Regarder quelqu'un le dessiner")}</button>
              : OFF_LIST.map(o => <button key={o.id} type="button" className="yl-chip" onClick={() => { setThing(o.id); lend(offListDrawing(o.id)); }}><PlayCircle className="h-4 w-4" aria-hidden="true" />{t(`Watch: ${o.name.en}`, `Regarder : ${o.name.fr}`)}</button>)}
          </div>
        </div>

        <div className="grid gap-4 lg:sticky lg:top-24">
          <div className={`yl-card p-5 ${won ? "yl-tone-mint" : "bg-white"}`}>
            <p className="font-extrabold">{t("The machine says", "La machine dit")}</p>
            <ol className="mt-3 grid gap-2" aria-hidden={!shown}>
              {(shown ? best.slice(0, 4) : [0, 1, 2, 3].map(i => ({ p: 0, i: -1 - i }))).map(b => (
                <li key={b.i} className="yl-guess">
                  <span className={`yl-guess-bar ${b.i === target && phase === "draw" ? "is-target" : ""}`} style={{ transform: `scaleX(${Math.max(0.015, b.p)})` }} aria-hidden="true" />
                  <span className="relative font-extrabold text-[1.15rem]">{b.i < 0 ? "…" : pick(DOODLE_NAME[DOODLE_WORDS[b.i]])}</span>
                  <span className="relative font-bold tabular-nums">{b.i < 0 ? "" : fr ? `${Math.round(b.p * 100)} %` : `${Math.round(b.p * 100)}%`}</span>
                </li>
              ))}
            </ol>
            <p className="mt-3 min-h-[3.2em] leading-relaxed" aria-live="polite">
              {won ? <strong>{t(`Got it: ${pick(DOODLE_NAME[word])}!`, `Trouvé : ${pick(DOODLE_NAME[word])}!`)}</strong>
                : !shown ? t("Waiting for a drawing.", "J'attends un dessin.")
                  : phase === "trick" ? t(`It has to pick one of its twenty words. It picked ${pick(DOODLE_NAME[DOODLE_WORDS[best[0].i]])}.`, `Elle doit choisir un de ses vingt mots. Elle a choisi : ${pick(DOODLE_NAME[DOODLE_WORDS[best[0].i]])}.`)
                    : t("Not yet. What would make it clearer?", "Pas encore. Qu'est-ce qui le rendrait plus clair?")}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {phase === "draw" ? (won
                ? <button ref={nextRef} type="button" className="yl-btn yl-btn--ink" onClick={() => next(true)}>{at + 1 < ROUNDS ? t("Next drawing", "Dessin suivant") : t("Now fool it", "Maintenant, piège-la")} <ArrowRight className="h-5 w-5" aria-hidden="true" /></button>
                : <button type="button" className="yl-chip" onClick={() => next(false)}><SkipForward className="h-4 w-4" aria-hidden="true" />{t("Skip this one", "Passer celui-ci")}</button>)
                : <button type="button" className="yl-btn yl-btn--ink" disabled={!shown} onClick={finish}><Check className="h-5 w-5" aria-hidden="true" />{t("I fooled it", "Je l'ai piégée")}</button>}
            </div>
            {phase === "trick" && lent && shown && <p className="mt-3 text-[0.95rem]">{t(`That was a ${trickName}, drawn by a player.`, `C'était : ${trickName}, dessinée par quelqu'un.`)}</p>}
          </div>

          <div className="yl-card yl-tone-sun p-5">
            <p className="font-extrabold">{t("What it really sees", "Ce qu'elle voit vraiment")}</p>
            <div className="mt-3 grid grid-cols-[132px_1fr] gap-4 items-start">
              <canvas ref={eyeRef} className="block w-[132px] h-[132px] rounded-[8px] border-[3px] border-ink" role="img" aria-label={t("Your drawing squeezed into 28 by 28 squares", "Ton dessin réduit à 28 carrés sur 28")} />
              <div>
                <p className="text-[0.95rem] leading-snug">{t("28 × 28 squares, light or dark. No colours, no names, no idea what a cat is.", "28 × 28 carrés, clairs ou foncés. Ni couleurs, ni noms, aucune idée de ce qu'est un chat.")}</p>
                <button type="button" className="yl-chip mt-3" aria-pressed={why} disabled={!shown} onClick={() => setWhy(v => !v)}><Eye className="h-4 w-4" aria-hidden="true" />{t("Which part convinced it?", "Quelle partie l'a convaincue?")}</button>
              </div>
            </div>
            {why && shown && <p className="mt-3 text-[0.95rem] leading-snug">{t("Yellow squares helped the most. We found them by covering one patch at a time and asking again.", "Les carrés jaunes ont le plus aidé. On les trouve en cachant un bout à la fois et en redemandant.")}</p>}
          </div>

          <details className="yl-card bg-white p-4">
            <summary className="font-extrabold cursor-pointer min-h-[44px] flex items-center">{t("The twenty words it knows", "Les vingt mots qu'elle connaît")}</summary>
            <p className="mt-1 leading-relaxed">{DOODLE_WORDS.map(w => pick(DOODLE_NAME[w])).join(", ")}.</p>
            <p className="mt-2 text-[0.92rem] text-muted-ink leading-relaxed">
              {t("A small neural network we trained on 258,000 drawings from Google's Quick, Draw! dataset (CC BY 4.0). It has about 34,000 numbers and runs in this page. On drawings it had never seen, it was right about 9 times in 10. Your drawing is never saved or sent.", "Un petit réseau de neurones que nous avons entraîné avec 258 000 dessins du jeu de données Quick, Draw! de Google (CC BY 4.0). Il compte environ 34 000 nombres et fonctionne dans cette page. Sur des dessins jamais vus, il avait raison environ 9 fois sur 10. Ton dessin n'est ni enregistré ni envoyé.")}
            </p>
          </details>
        </div>
      </div>
    </Stage>
  );
}
