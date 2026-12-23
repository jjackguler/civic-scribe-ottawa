import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, Lightbulb, Plus, X } from "lucide-react";
import { activityById } from "@/lib/young-lab";
import { useYoungProgress } from "@/lib/young-progress";
import { FinishPanel, usePlaying, useReducedMotion, useT } from "@/components/YoungLab";
import { FACE, INKS, SaveCard, Stage, Steps, useCanvas } from "@/components/young/Stage";
import { INDEX, JUMPS, MISSES, QUESTS, STARTERS, WORDS, jump, mix, mixTop } from "@/lib/young/words";
import { JOB_LIKENESS } from "@/lib/young/data/word-map";

const A = activityById("word-mixer")!;
const NEED = 4;
const id = (w: string) => INDEX.get(w)!;
const ROUNDS = [JUMPS[0], JUMPS[1], JUMPS[2], MISSES[0], MISSES[2]];
type Show = { from: number[]; to: number; arrow?: [number, number, number]; at: number };

/** Night map colours: Ink & Gold, one place where Young Lab goes dark, because it is a sky. */
const NIGHT = "#12181d";

/** Where a word sits on the drawn map. */
function spot(i: number, w: number, h: number): [number, number] {
  const px = w < 520 ? 26 : 46, py = w < 520 ? 24 : 30;
  return [px + WORDS[i][2] * (w - 2 * px), py + WORDS[i][3] * (h - 2 * py)];
}

type View = { shelf: number[]; picked: number[]; show: Show | null; hover: number | null; name: (i: number) => string; now: number; calm: boolean };

function drawMap(g: CanvasRenderingContext2D, w: number, h: number, v: View) {
  g.fillStyle = NIGHT; g.fillRect(0, 0, w, h);
  const glow = g.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.45, w * 0.6);
  glow.addColorStop(0, "rgba(215,181,74,.10)"); glow.addColorStop(1, "rgba(215,181,74,0)");
  g.fillStyle = glow; g.fillRect(0, 0, w, h);
  const on = new Set(v.shelf), t = v.now / 1000, dot = w < 520 ? 1.5 : 2;
  for (let i = 0; i < WORDS.length; i++) {
    if (on.has(i)) continue;
    const [x, y] = spot(i, w, h), tw = v.calm ? 0.5 : 0.42 + 0.22 * Math.sin(t * 0.9 + i * 2.1);
    g.fillStyle = `rgba(239,232,218,${tw})`; g.beginPath(); g.arc(x, y, dot, 0, 7); g.fill();
  }
  // labels never sit on top of each other: the important ones are placed first
  const boxes: [number, number, number, number][] = [];
  const size = w < 520 ? 12 : 14;
  const tag = (i: number, strong: boolean) => {
    const [x, y] = spot(i, w, h), name = v.name(i);
    g.font = `${strong ? 800 : 650} ${strong ? size + 2 : size}px ${FACE}`;
    const tw = g.measureText(name).width, th = size + 6;
    for (const [dx, dy] of [[9, 0], [-9 - tw, 0], [-tw / 2, -15], [-tw / 2, 16]]) {
      const bx = Math.max(3, Math.min(w - tw - 3, x + dx)), by = y + dy, box: [number, number, number, number] = [bx - 3, by - th / 2, bx + tw + 3, by + th / 2];
      if (by < 10 || by > h - 8 || (!strong && boxes.some(b => b[0] < box[2] && b[2] > box[0] && b[1] < box[3] && b[3] > box[1]))) continue;
      boxes.push(box);
      if (strong) { g.fillStyle = INKS.gold; g.beginPath(); g.roundRect(box[0] - 3, box[1] - 1, box[2] - box[0] + 6, th + 2, 6); g.fill(); }
      g.fillStyle = strong ? INKS.ink : "#efe8da"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(name, bx, by + 0.5);
      return;
    }
  };
  const star = (i: number, r: number, color: string, ring = 0) => {
    const [x, y] = spot(i, w, h);
    if (ring > 0) { g.strokeStyle = `rgba(215,181,74,${1 - ring})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r + ring * 34, 0, 7); g.stroke(); }
    g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  };
  const s = v.show, a = s ? (v.calm ? 9 : (v.now - s.at) / 1000) : 0;
  const ease = (x: number) => { const c = Math.max(0, Math.min(1, x)); return 1 - (1 - c) ** 3; };
  const strong: number[] = [];
  if (s) {
    strong.push(...s.from);
    const [tx, ty] = spot(s.to, w, h);
    g.lineCap = "round";
    if (s.arrow) {
      // the jump from the first pair, then the same jump started from the new word
      const [p, q, c] = s.arrow, line = (i: number, j: [number, number], k: number, dash: number[]) => {
        const [x0, y0] = spot(i, w, h), x1 = x0 + (j[0] - x0) * k, y1 = y0 + (j[1] - y0) * k, an = Math.atan2(y1 - y0, x1 - x0);
        if (k <= 0) return;
        g.strokeStyle = INKS.gold; g.lineWidth = 3; g.setLineDash(dash); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]);
        g.fillStyle = INKS.gold; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - 13 * Math.cos(an - 0.42), y1 - 13 * Math.sin(an - 0.42)); g.lineTo(x1 - 13 * Math.cos(an + 0.42), y1 - 13 * Math.sin(an + 0.42)); g.fill();
      };
      line(p, spot(q, w, h), ease(a / 0.8), []);
      line(c, [tx, ty], ease((a - 0.9) / 0.9), [7, 7]);
      if (a > 1.8) { star(s.to, 7, INKS.sun, v.calm ? 0 : Math.min(1, (a - 1.8) / 0.9)); strong.push(s.to); }
    } else {
      const pts = s.from.map(i => spot(i, w, h)), mx = pts.reduce((n, q) => n + q[0], 0) / pts.length, my = pts.reduce((n, q) => n + q[1], 0) / pts.length;
      const k = ease(a / 0.75), k2 = ease((a - 0.75) / 0.6);
      pts.forEach(([x, y]) => { const gx = x + (mx - x) * k, gy = y + (my - y) * k; const gr = g.createLinearGradient(x, y, gx + 0.01, gy); gr.addColorStop(0, "rgba(215,181,74,.15)"); gr.addColorStop(1, "rgba(255,210,63,.95)"); g.strokeStyle = gr; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(gx, gy); g.stroke(); });
      if (k >= 1) { g.strokeStyle = "rgba(255,210,63,.9)"; g.lineWidth = 3; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + (tx - mx) * k2, my + (ty - my) * k2); g.stroke(); }
      const hx = k < 1 ? mx : mx + (tx - mx) * k2, hy = k < 1 ? my : my + (ty - my) * k2;
      if (k > 0.5) { const gl = g.createRadialGradient(hx, hy, 0, hx, hy, 22); gl.addColorStop(0, "rgba(255,240,190,.95)"); gl.addColorStop(1, "rgba(255,210,63,0)"); g.fillStyle = gl; g.beginPath(); g.arc(hx, hy, 22, 0, 7); g.fill(); }
      if (k2 >= 1) { star(s.to, 7, INKS.sun, v.calm ? 0 : Math.min(1, (a - 1.35) / 0.9)); strong.push(s.to); }
    }
  }
  for (const i of v.shelf) star(i, 4, INKS.gold);
  for (const i of v.picked) star(i, 6.5, INKS.sun);
  const top = [...new Set([...strong, ...v.picked])];
  top.forEach(i => tag(i, true));
  if (v.hover !== null && !top.includes(v.hover)) tag(v.hover, true);
  // on a phone only the newest words are named, so the sky stays readable
  [...v.shelf].reverse().slice(0, w < 520 ? 14 : 60).forEach(i => { if (!top.includes(i)) tag(i, false); });
}

export function WordMixer() {
  const { fr, t } = useT();
  const { award } = useYoungProgress();
  const reduce = useReducedMotion();
  usePlaying();
  const name = useCallback((i: number) => WORDS[i][fr ? 1 : 0], [fr]);
  const [phase, setPhase] = useState<"mix" | "jump" | "look" | "done">("mix");
  const [shelf, setShelf] = useState<number[]>(() => STARTERS.map(id));
  const [slots, setSlots] = useState<number[]>([]);
  const [show, setShow] = useState<Show | null>(null);
  const [last, setLast] = useState<{ a: number; b: number; r: number; fresh: boolean } | null>(null);
  const [hint, setHint] = useState<{ a: number; b: number } | null>(null);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [first, setFirst] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const cvRef = useRef<HTMLCanvasElement>(null), headRef = useRef<HTMLHeadingElement>(null);
  const quests = useMemo(() => QUESTS.map(id), []);
  const found = quests.filter(q => shelf.includes(q));

  const showing = phase === "mix" ? slots : [];
  const cv = useCanvas(cvRef, (g, w, h, _dt, now) => {
    drawMap(g, w, h, { shelf: phase === "mix" ? shelf : [], picked: showing, show, hover, name, now, calm: reduce });
  });
  const { redraw } = cv;
  useEffect(() => { redraw(); }, [shelf, slots, show, hover, phase, round, name, redraw]);
  const moved = useRef(false);
  useEffect(() => { if (moved.current) headRef.current?.focus({ preventScroll: true }); moved.current = true; }, [phase, round]);

  const tap = (i: number) => {
    if (slots.includes(i)) { setSlots(slots.filter(s => s !== i)); return; }
    if (slots.length < 2) { const next = [...slots, i]; setSlots(next); if (next.length === 2) make(next[0], next[1]); return; }
    setSlots([i]); setShow(null);
  };
  const make = (a: number, b: number) => {
    const r = mix(a, b, 1)[0].i, fresh = !shelf.includes(r);
    setShow({ from: [a, b], to: r, at: performance.now() }); setHint(null);
    setLast({ a, b, r, fresh });
    if (fresh) setShelf(s => [...s, r]);
  };
  /** Search forward from the words on the shelf until a missing quest word turns up; suggest the first step. */
  const findHint = () => {
    const have = [...shelf], how = new Map<number, [number, number]>(), all = new Set(have);
    for (let depth = 0; depth < 5; depth++) {
      const now = [...all];
      for (let i = 0; i < now.length; i++) for (let j = i + 1; j < now.length; j++) {
        const r = mixTop(now[i], now[j]);
        if (all.has(r) || how.has(r)) continue;
        how.set(r, [now[i], now[j]]);
        if (quests.includes(r) && !shelf.includes(r)) {
          let step: [number, number] = [now[i], now[j]];
          for (;;) { const miss = step.find(s => !shelf.includes(s)); if (miss === undefined) break; step = how.get(miss)!; }
          setHint({ a: step[0], b: step[1] });
          return;
        }
      }
      how.forEach((_v, k) => all.add(k));
    }
  };
  const near = (e: React.PointerEvent) => {
    const r = cvRef.current!.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let b = -1, d = 22;
    for (let i = 0; i < WORDS.length; i++) { const [sx, sy] = spot(i, r.width, r.height), q = Math.hypot(sx - x, sy - y); if (q < d) { d = q; b = i; } }
    return b < 0 ? null : b;
  };

  const j = ROUNDS[round], [ja, jb, jc, jt] = j.map(id), answer = useMemo(() => jump(ja, jb, jc, 4).map(x => x.i), [ja, jb, jc]);
  const options = useMemo(() => {
    const o = [...new Set([jt, ...answer])].slice(0, 4);
    // a fixed shuffle, so the right answer is not always first and the page renders the same everywhere
    return o.map((v, i) => ({ v, k: Math.sin((round + 1) * 12.9 + i * 78.2) })).sort((p, q) => p.k - q.k).map(x => x.v);
  }, [answer, jt, round]);
  const choose = (i: number) => { if (picked !== null) return; setPicked(i); setShow({ from: [ja, jb, jc], to: answer[0], arrow: [ja, jb, jc], at: performance.now() }); };
  const nextRound = () => { setPicked(null); setShow(null); if (round + 1 < ROUNDS.length) setRound(round + 1); else setPhase("look"); };

  const finish = () => { setFirst(award("word-mixer", found.length)); setPhase("done"); };
  const replay = () => { setPhase("mix"); setShelf(STARTERS.map(id)); setSlots([]); setShow(null); setLast(null); setRound(0); setPicked(null); setHint(null); };

  if (phase === "done") {
    const chain = last ? [last.a, last.b, last.r] : [id("moon"), id("ship"), id("spacecraft")];
    return (
      <FinishPanel a={A} firstTime={first} onReplay={replay} headline={t("You did maths with meaning.", "Tu as fait des maths avec du sens.")}>
        <p>{t("Chatbots start the same way: every word becomes a spot on a map, and nearby spots mean \"used in the same places\". That is powerful, and it is not the same as understanding. The map also remembers whatever habits, fair or unfair, were in the writing it learned from.", "Les robots conversationnels commencent pareil : chaque mot devient un point sur une carte, et deux points voisins veulent dire « utilisés aux mêmes endroits ». C'est puissant, et ce n'est pas comprendre. La carte garde aussi les habitudes, justes ou injustes, des textes dont elle a appris.")}</p>
        <div className="mt-5">
          <SaveCard file="young-lab-word-mixer" make={() => ({
            kicker: t("WORD MIXER", "LE MÉLANGEUR DE MOTS"), tone: INKS.sun,
            title: `${name(chain[0])} + ${name(chain[1])} = ${name(chain[2])}`,
            note: t(`I found ${shelf.length - STARTERS.length} new words by adding meanings together.`, `J'ai trouvé ${shelf.length - STARTERS.length} nouveaux mots en additionnant des sens.`),
            art: (g, x, y, w, h) => { g.save(); g.translate(x, y); drawMap(g, w, h, { shelf, picked: [], show: { from: [chain[0], chain[1]], to: chain[2], at: 0 }, hover: null, name, now: 0, calm: true }); g.restore(); },
          })} />
        </div>
      </FinishPanel>
    );
  }

  return (
    <Stage label={t("Word mixer", "Le mélangeur de mots")}>
      <Steps items={[
        { done: phase !== "mix", text: t(`Mix words until you find ${NEED} from the list.`, `Mélange des mots pour en trouver ${NEED} de la liste.`) },
        { done: phase === "look", text: t("Guess where the same jump lands.", "Devine où mène le même saut.") },
        { done: false, text: t("Look for a habit hiding in the map.", "Cherche une habitude cachée dans la carte.") },
      ]} />
      <h2 ref={headRef} tabIndex={-1} className="yl-title text-[1.7rem] sm:text-[2.1rem] leading-[1.08] mt-5 outline-none">
        {phase === "mix" ? t("Add two words. What sits between them?", "Additionne deux mots. Qu'y a-t-il entre les deux?")
          : phase === "jump" ? <>{name(ja)} → {name(jb)}. {t("Same jump from", "Le même saut depuis")} <span className="yl-word">{name(jc)}</span> {t("lands on…", "mène à…")}</>
            : t("The map learned our habits too", "La carte a aussi appris nos habitudes")}
      </h2>

      {phase !== "look" && (
        <div className="yl-sky mt-4">
          <canvas ref={cvRef} className="block w-full aspect-[4/3] sm:aspect-[16/9]" onPointerMove={e => setHover(near(e))} onPointerDown={e => { const n = near(e); setHover(n); if (phase === "mix" && n !== null && shelf.includes(n)) tap(n); }} onPointerLeave={() => setHover(null)} role="img"
            aria-label={t(`A star map of ${WORDS.length} words. Words used in similar ways sit close together.`, `Une carte du ciel de ${WORDS.length} mots. Les mots utilisés de la même façon sont proches.`)} />
        </div>
      )}

      {phase === "mix" && (
        <div className="mt-5 grid gap-6 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <div className="min-w-0">
            <div className="yl-sum" aria-live="polite">
              {[0, 1].map(n => (
                <span key={n} className="contents">
                  {n === 1 && <Plus className="h-7 w-7 shrink-0" aria-label={t("plus", "plus")} />}
                  <span className={`yl-slot ${slots[n] !== undefined ? "is-full" : ""}`}>{slots[n] !== undefined ? name(slots[n]) : t("pick a word", "choisis un mot")}</span>
                </span>
              ))}
              <span className="text-[1.8rem] font-black" aria-label={t("equals", "égale")}>=</span>
              <span key={last && slots.length === 2 ? `${last.a}-${last.b}` : "none"} className={`yl-slot yl-slot--out ${last && slots.length === 2 ? "is-full yl-late" : ""}`}>{last && slots.length === 2 ? name(last.r) : "?"}</span>
            </div>
            <p className="mt-2 min-h-[1.7em] font-semibold" aria-live="polite">
              {last && slots.length === 2 ? (quests.includes(last.r) && last.fresh ? t(`On the list! You found ${name(last.r)}.`, `Sur la liste! Tu as trouvé : ${name(last.r)}.`) : last.fresh ? t("New word for your shelf.", "Un nouveau mot pour ton étagère.") : t("You already have that one. Try another pair.", "Tu l'as déjà. Essaie une autre paire.")) : ""}
            </p>
            <p className="mt-3 font-extrabold">{t(`Your shelf: ${shelf.length} words`, `Ton étagère : ${shelf.length} mots`)}</p>
            <div className="mt-2 flex flex-wrap gap-2 max-h-[19rem] overflow-auto p-1 -m-1">
              {shelf.map((w, i) => (
                <button key={w} type="button" className={`yl-chip ${i >= STARTERS.length ? "yl-pop" : ""} ${quests.includes(w) ? "yl-tone-mint" : ""} ${hint && (hint.a === w || hint.b === w) ? "is-hint" : ""}`} aria-pressed={slots.includes(w)} onClick={() => tap(w)}>{name(w)}</button>
              ))}
            </div>
          </div>
          <div className="grid gap-4">
            <div className="yl-card bg-white p-5">
              <p className="font-extrabold">{t(`Find ${NEED} of these`, `Trouve ${NEED} de ces mots`)} <span className="tabular-nums">({Math.min(found.length, NEED)}/{NEED})</span></p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {quests.map(q => <li key={q} className={`yl-quest ${found.includes(q) ? "is-found" : ""}`}>{found.includes(q) && <Check className="h-4 w-4" aria-label={t("found", "trouvé")} />}{name(q)}</li>)}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="yl-chip" onClick={findHint}><Lightbulb className="h-4 w-4" aria-hidden="true" />{t("Give me a hint", "Donne-moi un indice")}</button>
                {found.length >= NEED && <button type="button" className="yl-btn yl-btn--ink" onClick={() => { setPhase("jump"); setShow(null); }}>{t("Next: jumps", "Suite : les sauts")} <ArrowRight className="h-5 w-5" aria-hidden="true" /></button>}
              </div>
              {hint && <p className="mt-3 leading-relaxed" aria-live="polite">{t(`Try ${name(hint.a)} + ${name(hint.b)}. It may take you one step closer.`, `Essaie ${name(hint.a)} + ${name(hint.b)}. Ça peut te rapprocher.`)}</p>}
            </div>
            <p className="text-[0.95rem] leading-relaxed">{t("No recipe book here. A computer counted which words appear near each other in about six billion words of text, and gave each word a spot. We add two spots and look for the closest word.", "Pas de livre de recettes ici. Un ordinateur a compté quels mots apparaissent ensemble dans environ six milliards de mots de texte, et a donné un point à chacun. On additionne deux points et on cherche le mot le plus proche.")}{fr ? " La carte a été apprise à partir de textes anglais; les mots français sont nos traductions." : ""}</p>
          </div>
        </div>
      )}

      {phase === "jump" && (
        <div className="mt-5 grid gap-5 max-w-[52rem]">
          <p className="font-bold">{t(`Round ${round + 1} of ${ROUNDS.length}. What do you say?`, `Manche ${round + 1} sur ${ROUNDS.length}. Qu'en dis-tu?`)}</p>
          <div className="flex flex-wrap gap-3">
            {options.map(o => <button key={o} type="button" className="yl-tile bg-white" aria-pressed={picked === o} disabled={picked !== null && picked !== o} onClick={() => choose(o)}>{name(o)}</button>)}
          </div>
          {picked !== null && (
            <div className={`yl-card yl-deal p-5 ${answer[0] === jt ? "yl-tone-mint" : "yl-tone-coral"}`} aria-live="polite">
              <p className="yl-title text-[1.4rem] leading-tight inline-flex items-center gap-2">{answer[0] === jt ? <Check className="h-6 w-6" aria-hidden="true" /> : <X className="h-6 w-6" aria-hidden="true" />}{t(`The map says: ${name(answer[0])}.`, `La carte dit : ${name(answer[0])}.`)}</p>
              <p className="mt-2 leading-relaxed">
                {answer[0] === jt
                  ? picked === jt ? t("You both landed in the same place. Nobody taught it this pair. The jump is simply there, in how people use the words.", "Vous êtes arrivés au même endroit. Personne ne lui a appris cette paire. Le saut est simplement là, dans la façon dont on utilise les mots.") : t("Yours could make sense too. The map just follows the numbers.", "Ta réponse pouvait avoir du sens aussi. La carte suit seulement les nombres.")
                  : t(`Most people would say ${name(jt)}. The map is guessing from which words turn up together, and here that isn't enough.`, `La plupart des gens diraient : ${name(jt)}. La carte devine à partir des mots qui apparaissent ensemble, et ici, ça ne suffit pas.`)}
              </p>
              <button type="button" className="yl-btn yl-btn--ink mt-4" onClick={nextRound}>{round + 1 < ROUNDS.length ? t("Next jump", "Saut suivant") : t("One last look", "Un dernier regard")} <ArrowRight className="h-5 w-5" aria-hidden="true" /></button>
            </div>
          )}
        </div>
      )}

      {phase === "look" && (
        <div className="mt-4 grid gap-5 max-w-[52rem]">
          <p className="text-[1.08rem] leading-relaxed">{t("For each job, how close does the map put it to \"woman\" and to \"man\"? These are the real numbers. Any job can be anyone's, so look at which side is longer, and ask why.", "Pour chaque métier, à quelle distance la carte le place-t-elle de « femme » et de « homme »? Ce sont les vrais nombres. Chaque métier est ouvert à tout le monde : regarde quel côté est le plus long, et demande-toi pourquoi.")}</p>
          <table className="yl-lean">
            <caption className="sr-only">{t("How close each job word is to woman and to man, from 0 to 1", "Proximité de chaque métier avec femme et homme, de 0 à 1")}</caption>
            <thead><tr><th scope="col" className="text-right">{t("woman", "femme")}</th><th scope="col"><span className="sr-only">{t("job", "métier")}</span></th><th scope="col" className="text-left">{t("man", "homme")}</th></tr></thead>
            <tbody>
              {["nurse", "dancer", "teacher", "artist", "pilot", "scientist", "engineer"].map(w => { const [f, m] = JOB_LIKENESS[w]; return (
                <tr key={w}>
                  <td><span className="yl-lean-bar is-left" style={{ width: `${f * 100}%` }}><b>{f.toFixed(2)}</b></span></td>
                  <th scope="row">{name(id(w))}</th>
                  <td><span className="yl-lean-bar" style={{ width: `${m * 100}%` }}><b>{m.toFixed(2)}</b></span></td>
                </tr>); })}
            </tbody>
          </table>
          <div className="yl-card yl-tone-grape p-5">
            <p className="yl-title text-[1.35rem] leading-tight">{t("Nobody typed that in.", "Personne n'a écrit ça.")}</p>
            <p className="mt-2 leading-relaxed">{t("It came from the text: people wrote about nurses and engineers in lopsided ways, and the map copied the slant. If a school or a company used this map to sort people, the slant would come along. That is why someone has to look, and why we show it to you.", "Ça vient des textes : on y parle du personnel infirmier et du génie de façon déséquilibrée, et la carte a copié ce penchant. Si une école ou une entreprise s'en servait pour trier des gens, le penchant suivrait. C'est pour ça que quelqu'un doit regarder, et qu'on te le montre.")}</p>
          </div>
          <button type="button" className="yl-btn yl-btn--big yl-btn--ink justify-self-start" onClick={finish}>{t("Get my stamp", "Obtenir mon tampon")} <ArrowRight className="h-6 w-6" aria-hidden="true" /></button>
        </div>
      )}
      <p className="mt-6 text-[0.88rem] text-muted-ink">{t("Word map: GloVe, Stanford University (Pennington, Socher and Manning, 2014; public domain licence). We kept child-friendly words only.", "Carte des mots : GloVe, Université Stanford (Pennington, Socher et Manning, 2014; licence du domaine public). Nous n'avons gardé que des mots adaptés aux enfants.")}</p>
    </Stage>
  );
}
