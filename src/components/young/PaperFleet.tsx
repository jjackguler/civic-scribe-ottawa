import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, FastForward, Flag, Gauge, Mountain, Pause, Play, RotateCcw, Target } from "lucide-react";
import { activityById } from "@/lib/young-lab";
import { useYoungProgress } from "@/lib/young-progress";
import { FinishPanel, useReducedMotion, usePlaying, useT } from "@/components/YoungLab";
import { INKS, SaveCard, Stage, Steps, bringIntoView, useCanvas, FACE } from "@/components/young/Stage";
import { BUOYS, FLEET, H, LIGHT, Pond, REEF, START, TRIP, W, habit, type Boat, type Circle, type Reward } from "@/lib/young/fleet";

const A = activityById("paper-fleet")!;
/** Trips before the page says what the fleet has learned. */
const ENOUGH = 8;
const REWARDS: { id: Reward; tone: string; Icon: typeof Gauge }[] = [
  { id: "fast", tone: "yl-tone-coral", Icon: Gauge },
  { id: "touch", tone: "yl-tone-sun", Icon: Target },
  { id: "order", tone: "yl-tone-sky", Icon: Flag },
];

/* ------------------------------------------------------------------ */
/* Drawing: cut paper, ink lines and a brass lighthouse                */
/* ------------------------------------------------------------------ */

function drawPond(g: CanvasRenderingContext2D, k: number, now: number, calm: boolean) {
  const sea = g.createLinearGradient(0, 0, W * k, H * k);
  sea.addColorStop(0, "#d5ebf0"); sea.addColorStop(1, "#a9d3e2");
  g.fillStyle = sea; g.fillRect(0, 0, W * k, H * k);
  g.strokeStyle = "rgba(11,97,104,.16)"; g.lineWidth = 1.4;
  const drift = calm ? 0 : now / 1700;
  for (let r = 0; r < 12; r++) {
    g.beginPath();
    for (let x = 0; x <= W; x += 20) {
      const y = 28 + r * 54 + Math.sin(x / 74 + r * 1.7 + drift) * 7 + Math.sin(x / 31 - drift * 1.3 + r) * 2.5;
      if (x) g.lineTo(x * k, y * k); else g.moveTo(0, y * k);
    }
    g.stroke();
  }
}

/** Rocks as three stacked sheets of cut paper. */
function drawRocks(g: CanvasRenderingContext2D, k: number, rocks: Circle[]) {
  const layer = (grow: number, fill: string, dx = 0) => { g.fillStyle = fill; for (const c of rocks) { g.beginPath(); g.arc((c.x + dx) * k, (c.y + dx) * k, Math.max(1, (c.r + grow) * k), 0, 7); g.fill(); } };
  layer(3, "rgba(20,24,26,.22)", 7);
  layer(3.5, INKS.ink);
  layer(0, "#d9c08c"); layer(-8, "#e8d6ac"); layer(-16, "#f3e8cb");
}

function drawBuoys(g: CanvasRenderingContext2D, k: number, now: number, calm: boolean, reward: Reward, small: number) {
  BUOYS.forEach((b, i) => {
    const bob = calm ? 0 : Math.sin(now / 600 + i * 1.4) * 2, x = b.x * k, y = (b.y + bob) * k, r = 15 * k * small;
    g.strokeStyle = "rgba(20,24,26,.22)"; g.lineWidth = 1.4; g.setLineDash([4, 5]);
    g.beginPath(); g.arc(x, y, 62 * k, 0, 7); g.stroke(); g.setLineDash([]);
    g.fillStyle = INKS.live; g.strokeStyle = INKS.ink; g.lineWidth = 2.4;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#fff"; g.font = `800 ${Math.max(10, 17 * k * small)}px ${FACE}`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(reward === "order" ? String(i + 1) : "•", x, y + 0.5);
  });
}

function drawLight(g: CanvasRenderingContext2D, k: number, now: number, calm: boolean) {
  const x = LIGHT.x * k, y = LIGHT.y * k, a = calm ? 2.6 : now / 1900;
  for (const off of [0, Math.PI]) {
    const beam = g.createRadialGradient(x, y, 10 * k, x, y, 250 * k);
    beam.addColorStop(0, "rgba(255,210,63,.62)"); beam.addColorStop(1, "rgba(255,210,63,0)");
    g.fillStyle = beam; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 250 * k, a + off - 0.2, a + off + 0.2); g.closePath(); g.fill();
  }
  const ring = (r: number, fill: string) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r * k, 0, 7); g.fill(); g.stroke(); };
  g.strokeStyle = INKS.ink; g.lineWidth = 2.6;
  ring(LIGHT.r, "#efe2c3"); ring(LIGHT.r * 0.7, INKS.brass); ring(LIGHT.r * 0.44, "#fff6d2");
  g.fillStyle = INKS.sun; g.beginPath(); g.arc(x, y, LIGHT.r * 0.22 * k, 0, 7); g.fill();
}

/** A folded paper boat seen from above. */
function drawBoat(g: CanvasRenderingContext2D, k: number, b: Boat, small: number, lead: boolean) {
  const s = k * small * (lead ? 1.25 : 1);
  g.save();
  g.translate(b.x * k, b.y * k); g.rotate(b.a);
  g.globalAlpha = b.alive || b.arrived ? 1 : 0.32;
  const hull = () => { g.beginPath(); g.moveTo(21 * s, 0); g.quadraticCurveTo(4 * s, -11 * s, -16 * s, -8 * s); g.lineTo(-11 * s, 0); g.lineTo(-16 * s, 8 * s); g.quadraticCurveTo(4 * s, 11 * s, 21 * s, 0); g.closePath(); };
  g.save(); g.translate(3 * s, 4 * s); g.fillStyle = "rgba(20,24,26,.2)"; hull(); g.fill(); g.restore();
  g.fillStyle = b.arrived ? INKS.mint : lead ? INKS.sun : "#fffdf6"; g.strokeStyle = INKS.ink; g.lineWidth = Math.max(1, 1.7 * s); g.lineJoin = "round";
  hull(); g.fill(); g.stroke();
  // the fold: a small sail and the crease
  g.fillStyle = "rgba(20,24,26,.12)"; g.beginPath(); g.moveTo(-9 * s, 0); g.lineTo(9 * s, 0); g.lineTo(-2 * s, 7.5 * s); g.closePath(); g.fill();
  g.lineWidth = Math.max(0.7, 1 * s); g.beginPath(); g.moveTo(-10 * s, 0); g.lineTo(18 * s, 0); g.moveTo(-3 * s, -8 * s); g.lineTo(6 * s, 0); g.lineTo(-3 * s, 8 * s); g.stroke();
  g.restore();
}

function drawTrail(g: CanvasRenderingContext2D, k: number, trail: number[], color: string, width: number) {
  if (trail.length < 4) return;
  g.strokeStyle = color; g.lineWidth = width; g.lineJoin = "round"; g.lineCap = "round"; g.beginPath(); g.moveTo(trail[0] * k, trail[1] * k);
  for (let i = 2; i < trail.length; i += 2) g.lineTo(trail[i] * k, trail[i + 1] * k);
  g.stroke();
}

function drawAll(g: CanvasRenderingContext2D, w: number, p: Pond, now: number, calm: boolean, every = 1) {
  const k = w / W, small = Math.max(1, Math.min(1.9, 640 / w));
  drawPond(g, k, now, calm);
  g.fillStyle = "#e8d6ac"; g.strokeStyle = INKS.ink; g.lineWidth = 2.4;
  g.beginPath(); g.rect(-10, (START.y - 62) * k, 62 * k, 124 * k); g.fill(); g.stroke();
  drawBuoys(g, k, now, calm, p.reward, small);
  drawRocks(g, k, [...REEF, ...p.rocks]);
  drawLight(g, k, now, calm);
  const by = [...p.boats].sort((a, b) => a.score - b.score);
  by.slice(-12).forEach(b => drawTrail(g, k, b.trail, b.arrived ? "rgba(43,106,78,.5)" : "rgba(11,97,104,.3)", 1.6));
  const lead = by[by.length - 1];
  if (lead && p.tick > 20) drawTrail(g, k, lead.trail, "rgba(199,154,58,.95)", 3);
  by.forEach((b, i) => { if (i % every === 0 || b === lead) drawBoat(g, k, b, small, b === lead && p.tick > 20); });
}

/* ------------------------------------------------------------------ */

export function PaperFleet() {
  const { t } = useT();
  const { award } = useYoungProgress();
  const reduce = useReducedMotion();
  usePlaying();
  const cvRef = useRef<HTMLCanvasElement>(null);
  const pond = useRef<Pond>(new Pond("fast", 7));
  const seed = useRef(7);
  const [reward, setReward] = useState<Reward | null>(null);
  const [running, setRunning] = useState(false);
  const [quick, setQuick] = useState(false);
  const [, tick] = useState(0);
  const [verdict, setVerdict] = useState<null | ReturnType<typeof habit>>(null);
  const [tried, setTried] = useState<Partial<Record<Reward, ReturnType<typeof habit>>>>({});
  const [placing, setPlacing] = useState(false);
  const [done, setDone] = useState<null | { first: boolean }>(null);
  const [finished, setFinished] = useState(false);
  const verdictRef = useRef<HTMLHeadingElement>(null);
  const rest = useRef(0), acc = useRef(0), told = useRef(0);
  const p = pond.current;

  const judge = () => {
    const h = habit(pond.current.boats);
    setVerdict(h); setRunning(false);
    setTried(x => ({ ...x, [pond.current.reward]: h }));
  };

  /** Time to say what they learned: after eight trips, or later if nothing had settled by then. */
  const ready = () => pond.current.gen >= ENOUGH && (!verdict || (verdict === "mixed" && habit(pond.current.boats) !== "mixed"));

  const cv = useCanvas(cvRef, (g, w, _h, dt, now) => {
    const q = pond.current;
    if (running && !reduce) {
      if (q.over) {
        rest.current += dt;
        if (rest.current > (quick ? 0.25 : 0.9)) {
          rest.current = 0;
          if (ready()) judge(); else q.evolve();
          tick(n => n + 1);
        }
      } else {
        acc.current += dt * 60 * (quick ? 5 : 1.15);
        while (acc.current >= 1) { q.step(); acc.current--; }
      }
      if (now - told.current > 250) { told.current = now; tick(n => n + 1); }
    }
    drawAll(g, w, q, now, reduce);
  });
  const { redraw } = cv;
  useEffect(() => { if (verdict) verdictRef.current?.focus({ preventScroll: true }); }, [verdict]);

  const choose = (r: Reward) => {
    seed.current += 11;
    pond.current = new Pond(r, seed.current, []);
    setReward(r); setVerdict(null); setPlacing(false); setQuick(false); rest.current = 0; acc.current = 0;
    if (reduce) { pond.current.finishTrip(); setRunning(false); } else setRunning(true);
    tick(n => n + 1); redraw(); bringIntoView(cvRef.current, reduce);
  };
  /** Several trips at once, without watching them. */
  const jump = (trips: number) => {
    const q = pond.current;
    for (let i = 0; i < trips; i++) { q.finishTrip(); if (ready()) break; q.evolve(); }
    if (reduce) q.finishTrip();
    if (q.over && ready()) judge();
    tick(n => n + 1); redraw();
  };

  const free = (x: number, y: number) => [START, LIGHT, ...BUOYS].every(o => Math.hypot(o.x - x, o.y - y) > 95) && x > 40 && y > 40 && x < W - 40 && y < H - 40;
  const addRock = (x: number, y: number) => {
    const q = pond.current;
    if (q.rocks.length >= 6 || !free(x, y)) return false;
    q.rocks = [...q.rocks, { x, y, r: 34 }];
    tick(n => n + 1); redraw();
    return true;
  };
  const tapRock = (e: React.PointerEvent) => {
    if (!placing) return;
    const r = cvRef.current!.getBoundingClientRect();
    addRock(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
  };
  /** The same thing without a pointer: on the sea road the fleet uses. */
  const dropRock = () => { for (let i = 0; i < 60; i++) if (addRock(180 + Math.random() * 720, 440 + Math.random() * 170)) return; };

  const arrived = p.boats.filter(b => b.arrived).length;
  const backfired = Object.values(tried).some(h => h === "circles" || h === "loops"), worked = Object.values(tried).includes("arrive");
  const best = useMemo(() => p.best.slice(-14), [p.best, p.best.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const label: Record<Reward, { name: string; sub: string }> = {
    fast: { name: t("Going fast", "Aller vite"), sub: t("More distance, more points.", "Plus de distance, plus de points.") },
    touch: { name: t("Touching buoys", "Toucher des bouées"), sub: t("Ten points for every touch.", "Dix points à chaque bouée touchée.") },
    order: { name: t("Buoys in order, then the light", "Les bouées dans l'ordre, puis le phare"), sub: t("1, 2, 3, 4, lighthouse.", "1, 2, 3, 4, phare.") },
  };
  const story: Record<ReturnType<typeof habit>, { head: string; body: string }> = {
    circles: { head: t("They go round and round.", "Ils tournent en rond."), body: t("Very fast, and nowhere near the lighthouse. You paid for speed, so that is what you got. No boat cheated: circles are the safest way to be fast.", "Très vite, et loin du phare. Tu as payé la vitesse, alors tu as eu la vitesse. Aucun bateau n'a triché : tourner en rond est la façon la plus sûre d'aller vite.") },
    loops: { head: t("They found a loophole.", "Ils ont trouvé une faille."), body: t("Why sail to the light when one buoy pays again and again? The points go up on every trip, and nobody ever arrives.", "Pourquoi aller au phare quand la même bouée paie encore et encore? Les points montent à chaque voyage, et personne n'arrive.") },
    arrive: { head: t("They reach the light!", "Ils atteignent le phare!"), body: t("Nobody drew them a route. They found it by trying, keeping what worked and changing it a little. This time the points matched what you really wanted.", "Personne ne leur a tracé de route. Ils l'ont trouvée en essayant, en gardant ce qui marchait et en changeant un peu. Cette fois, les points correspondaient à ce que tu voulais vraiment.") },
    mixed: { head: t("They haven't settled on a trick yet.", "Ils n'ont pas encore trouvé leur truc."), body: t("Learning by trying is partly luck. Let them sail a few more trips, or start again.", "Apprendre en essayant, c'est aussi une part de chance. Laisse-les faire quelques voyages de plus, ou recommence.") },
  };

  const finish = () => { setDone({ first: award("paper-fleet", Object.keys(tried).length) }); setFinished(true); };
  const replay = () => { setDone(null); setTried({}); setReward(null); setVerdict(null); setRunning(false); setFinished(false); pond.current = new Pond("fast", (seed.current += 3)); };

  if (done && finished) {
    const last = pond.current;
    return (
      <FinishPanel a={A} firstTime={done.first} onReplay={replay} headline={t("They learn what you reward, not what you meant.", "Ils apprennent ce que tu récompenses, pas ce que tu voulais dire.")}>
        <p>{t("In 2016 researchers at OpenAI saw the same thing in a boat-racing game. Their AI found a lagoon where it could circle and hit the same three targets again and again. It caught fire, never finished the race, and still scored about 20% more than people did.", "En 2016, des chercheurs d'OpenAI ont vu la même chose dans un jeu de course de bateaux. Leur IA a trouvé un lagon où tourner en rond et frapper sans cesse les trois mêmes cibles. Elle a pris feu, n'a jamais fini la course, et a pourtant fait environ 20 % de points de plus que les humains.")}</p>
        <p className="mt-2 text-[0.92rem] text-muted-ink">{t("Source: OpenAI, \"Faulty reward functions in the wild\", 21 December 2016.", "Source : OpenAI, « Faulty reward functions in the wild », 21 décembre 2016.")}</p>
        <div className="mt-5">
          <SaveCard file="young-lab-paper-fleet" make={() => ({
            kicker: t("PAPER FLEET", "LA FLOTTE DE PAPIER"), tone: INKS.sun,
            title: t("Careful what you ask for.", "Attention à ce que tu demandes."),
            note: t("Thirty-six paper boats learned by trying. They learned what I rewarded, not what I meant.", "Trente-six bateaux de papier ont appris en essayant. Ils ont appris ce que j'ai récompensé, pas ce que je voulais dire."),
            art: (g, x, y, w, h) => { const s = Math.max(w, (h * W) / H); g.save(); g.translate(x - (s - w), y + (h - (s * H) / W) / 2); drawAll(g, s, last, 0, true); g.restore(); },
          })} />
        </div>
      </FinishPanel>
    );
  }

  return (
    <Stage label={t("Paper fleet", "La flotte de papier")}>
      <div className="grid gap-6 grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <div className="min-w-0">
          <h2 className="yl-title text-[1.7rem] sm:text-[2.1rem] leading-[1.08]">{t("You want the boats at the lighthouse. What will you give points for?", "Tu veux que les bateaux aillent au phare. Pour quoi donneras-tu des points?")}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3" role="group" aria-label={t("What earns points", "Ce qui rapporte des points")}>
            {REWARDS.map(r => (
              <button key={r.id} type="button" className={`yl-tile ${r.tone} !flex items-start gap-3 text-left`} aria-pressed={reward === r.id} onClick={() => choose(r.id)}>
                <r.Icon className="h-6 w-6 shrink-0 mt-0.5" aria-hidden="true" />
                <span><span className="block font-extrabold leading-snug">{label[r.id].name}</span><span className="block text-[0.92rem] font-semibold leading-snug mt-0.5">{label[r.id].sub}</span></span>
              </button>
            ))}
          </div>

          <div className={`yl-pond mt-4 ${placing ? "is-placing" : ""}`}>
            <canvas ref={cvRef} className="block w-full aspect-[1000/640]" onPointerDown={tapRock} role="img"
              aria-label={t(`A pond with ${FLEET} paper boats, a reef and a lighthouse. Trip ${p.gen}. ${arrived} boats have reached the light.`, `Un étang avec ${FLEET} bateaux de papier, un récif et un phare. Voyage ${p.gen}. ${arrived} bateaux ont atteint le phare.`)} />
            {!reward && <p className="yl-pond-note">{t("Pick what earns points, then guess: what will they do?", "Choisis ce qui rapporte des points, puis devine : que vont-ils faire?")}</p>}
            {placing && <p className="yl-pond-note">{t(`Tap the water to drop a rock. ${6 - p.rocks.length} left.`, `Touche l'eau pour poser un rocher. Il en reste ${6 - p.rocks.length}.`)}</p>}
          </div>

          {reward && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {!reduce && <button type="button" className="yl-btn" onClick={() => setRunning(r => !r)}>{running ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5" aria-hidden="true" />}{running ? t("Pause", "Pause") : t("Sail", "Naviguer")}</button>}
              {!reduce && <button type="button" className="yl-chip" aria-pressed={quick} onClick={() => setQuick(q => !q)}><FastForward className="h-4 w-4" aria-hidden="true" />{t("Faster", "Plus vite")}</button>}
              {reduce && <button type="button" className="yl-btn" onClick={() => jump(1)}><ArrowRight className="h-5 w-5" aria-hidden="true" />{t("Next trip", "Voyage suivant")}</button>}
              <button type="button" className="yl-chip" onClick={() => jump(4)}>{t("Skip 4 trips", "Sauter 4 voyages")}</button>
              <button type="button" className="yl-chip" onClick={() => choose(reward)}><RotateCcw className="h-4 w-4" aria-hidden="true" />{t("New fleet", "Nouvelle flotte")}</button>
              {verdict === "arrive" && <button type="button" className="yl-chip" aria-pressed={placing} onClick={() => setPlacing(v => !v)}><Mountain className="h-4 w-4" aria-hidden="true" />{t("Drop rocks in the way", "Poser des rochers")}</button>}
              {placing && <button type="button" className="yl-chip" disabled={p.rocks.length >= 6} onClick={dropRock}>{t("Drop one for me", "Pose-en un pour moi")}</button>}
            </div>
          )}
        </div>

        <div className="grid gap-4">
          {verdict && (
            <div className={`yl-card yl-deal p-5 ${verdict === "arrive" ? "yl-tone-mint" : "yl-tone-coral"}`} aria-live="polite">
              <h3 ref={verdictRef} tabIndex={-1} className="yl-title text-[1.5rem] leading-tight outline-none">{story[verdict].head}</h3>
              <p className="mt-2 leading-relaxed">{story[verdict].body}</p>
              {worked && backfired
                ? <button type="button" className="yl-btn yl-btn--ink mt-4" onClick={finish}>{t("Get my stamp", "Obtenir mon tampon")} <ArrowRight className="h-5 w-5" aria-hidden="true" /></button>
                : <p className="mt-3 font-extrabold">{worked ? t("Now try a reward that sounds fine but goes wrong.", "Essaie maintenant une récompense qui semble bonne mais tourne mal.") : t("Change the points and try again.", "Change les points et réessaie.")}</p>}
            </div>
          )}

          <Steps items={[
            { done: Object.keys(tried).length > 0, text: t("Choose what earns points and watch eight trips.", "Choisis ce qui rapporte des points et regarde huit voyages.") },
            { done: backfired, text: t("Find a reward that goes wrong.", "Trouve une récompense qui tourne mal.") },
            { done: worked, text: t("Find one that brings them to the light.", "Trouves-en une qui les mène au phare.") },
          ]} />

          <div className="yl-card bg-white p-5">
            <div className="flex items-baseline justify-between gap-3">
              <p className="yl-title text-[1.5rem] leading-none tabular-nums">{t(`Trip ${p.gen}`, `Voyage ${p.gen}`)}</p>
              <p className="font-bold tabular-nums">{t(`${arrived} of ${FLEET} at the light`, `${arrived} sur ${FLEET} au phare`)}</p>
            </div>
            <div className="yl-meter mt-3" aria-hidden="true"><span style={{ width: `${Math.min(100, (p.tick / TRIP) * 100)}%` }} /></div>
            <p className="mt-4 font-bold text-[0.95rem]">{t("Best score on each trip", "Meilleur score à chaque voyage")}</p>
            <div className="yl-bars" role="img" aria-label={t(`Best scores so far: ${best.map(b => Math.round(b)).join(", ") || "none yet"}`, `Meilleurs scores : ${best.map(b => Math.round(b)).join(", ") || "aucun"}`)}>
              {Array.from({ length: 14 }, (_, i) => { const v = best[i], top = Math.max(1, ...best); return <span key={i} style={{ transform: `scaleY(${v === undefined ? 0.03 : Math.max(0.05, v / top)})` }} className={v === undefined ? "" : "is-on"} />; })}
            </div>
            <p className="mt-3 text-[0.95rem] leading-relaxed">{t("After each trip, the boats with the most points are copied with small changes. The yellow boat is winning.", "Après chaque voyage, les bateaux avec le plus de points sont copiés avec de petits changements. Le bateau jaune mène.")}</p>
          </div>

          <details className="yl-card bg-white p-4">
            <summary className="font-extrabold cursor-pointer min-h-[44px] flex items-center">{t("What is inside a boat?", "Qu'y a-t-il dans un bateau?")}</summary>
            <p className="mt-1 leading-relaxed">{t("Five feelers that sense rocks, a sense of where the target is, and 68 numbers that turn those into steering. At the start the numbers are random, so many boats crash. There are no rules about lighthouses in there at all.", "Cinq antennes qui sentent les rochers, une idée de la direction de la cible, et 68 nombres qui en font un coup de barre. Au départ, les nombres sont pris au hasard, alors beaucoup s'échouent. Aucune règle là-dedans ne parle de phare.")}</p>
          </details>
        </div>
      </div>
    </Stage>
  );
}
