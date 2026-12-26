import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Dices, Search } from "lucide-react";
import { activityById } from "@/lib/young-lab";
import { useYoungProgress } from "@/lib/young-progress";
import { FinishPanel, usePlaying, useReducedMotion, useT } from "@/components/YoungLab";
import { INKS, SaveCard, Stage, Steps, bringIntoView, useCanvas } from "@/components/young/Stage";
import { PIECES, PX, STEPS, THINGS, THING_NAME, album, closest, develop, type Thing } from "@/lib/young/static";

const A = activityById("from-static")!;

/** A 48 x 48 picture as a small ink-on-paper image, ready to be enlarged. */
export function sheet(pixels: ArrayLike<number>, scale: (v: number) => number = v => v): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = PX;
  const g = c.getContext("2d")!, d = g.createImageData(PX, PX);
  for (let i = 0; i < PX * PX; i++) {
    const v = Math.min(1, Math.max(0, scale(pixels[i])));
    d.data[i * 4] = 255 - v * 235; d.data[i * 4 + 1] = 253 - v * 229; d.data[i * 4 + 2] = 246 - v * 220; d.data[i * 4 + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  return c;
}

const ODD = ["none", "extra", "gap", "mixed"] as const;

function AlbumPicture({ p, on, label }: { p: Float32Array; on: boolean; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const g = ref.current?.getContext("2d"); if (g) { g.imageSmoothingQuality = "high"; g.drawImage(sheet(p, v => (v + 1) / 2), 0, 0, 96, 96); } }, [p]);
  return <canvas ref={ref} width={96} height={96} className={`yl-album ${on ? "is-match" : ""}`} role="img" aria-label={label} />;
}

export function FromStatic() {
  const { pick, t } = useT();
  const { award } = useYoungProgress();
  const reduce = useReducedMotion();
  usePlaying();
  const [thing, setThing] = useState<Thing>("fish");
  const [seed, setSeed] = useState(2);
  const [piece, setPiece] = useState(0);
  const [frames, setFrames] = useState<Float32Array[] | null>(null);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [did, setDid] = useState({ copy: false, fresh: false, odd: false });
  const [odd, setOdd] = useState<(typeof ODD)[number] | null>(null);
  const [first, setFirst] = useState<boolean | null>(null);
  const cvRef = useRef<HTMLCanvasElement>(null), pos = useRef(0), run = useRef(false), shownStep = useRef(-1);
  const ready = !!frames && step >= STEPS && !busy;
  const match = useMemo(() => (frames ? closest(frames[STEPS], thing) : null), [frames, thing]);
  const isCopy = !!match && match.gap < 0.03;

  const cv = useCanvas(cvRef, (g, w, h, dt) => {
    // the darkroom tray
    g.fillStyle = "#2a2320"; g.fillRect(0, 0, w, h);
    const m = Math.round(w * 0.045);
    if (run.current && frames) {
      // slow at first, slower again when the picture is deciding what to be
      const near = Math.abs(pos.current - STEPS * 0.5) < STEPS * 0.2 ? 11 : 20;
      pos.current = Math.min(STEPS, pos.current + dt * near);
      const s = Math.floor(pos.current);
      if (s !== shownStep.current) { shownStep.current = s; setStep(s); }
      if (pos.current >= STEPS) { run.current = false; setBusy(false); }
    }
    g.save();
    g.beginPath(); g.rect(m, m, w - 2 * m, h - 2 * m); g.clip();
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
    if (frames) {
      const s = Math.floor(pos.current), k = pos.current - s;
      g.globalAlpha = 1; g.drawImage(sheet(frames[s]), m, m, w - 2 * m, h - 2 * m);
      if (k > 0 && s < STEPS) { g.globalAlpha = k; g.drawImage(sheet(frames[s + 1]), m, m, w - 2 * m, h - 2 * m); g.globalAlpha = 1; }
    } else { g.fillStyle = "#fffdf6"; g.fillRect(m, m, w - 2 * m, h - 2 * m); }
    g.restore();
    g.strokeStyle = INKS.brass; g.lineWidth = 3; g.strokeRect(m - 1.5, m - 1.5, w - 2 * m + 3, h - 2 * m + 3);
  }, !busy);
  const { redraw } = cv;
  useEffect(() => { redraw(); }, [step, frames, redraw]);

  const make = useCallback((th: Thing, sd: number, pc: number, play = true) => {
    const f = develop(th, sd, PIECES[pc]);
    setFrames(f); setOdd(null);
    if (play && !reduce) { pos.current = 0; shownStep.current = 0; setStep(0); run.current = true; setBusy(true); }
    else { pos.current = STEPS; run.current = false; setBusy(false); setStep(STEPS); }
    if (play) bringIntoView(cvRef.current, reduce);
  }, [reduce]);
  // A step is ticked when the picture is there to see, not when the button is pressed.
  useEffect(() => { if (ready && match) setDid(d => ({ ...d, copy: d.copy || (piece === 0 && isCopy), fresh: d.fresh || (piece > 0 && !isCopy) })); }, [ready, match, isCopy, piece]);
  // Show pure static as soon as the page is ready, so there is something to look at before the first press.
  useEffect(() => { setFrames(develop("fish", 2, 0)); pos.current = 0; setStep(0); }, []);

  const scrub = (v: number) => { run.current = false; setBusy(false); pos.current = v; shownStep.current = v; setStep(v); };
  const go = () => make(thing, seed, piece);
  const another = () => { const s = seed + 1; setSeed(s); make(thing, s, piece); };
  const pickThing = (th: Thing) => { setThing(th); make(th, seed, piece); };
  const pickPiece = (pc: number) => { setPiece(pc); make(thing, seed, pc); };

  const pieceName = [t("The whole picture", "Toute l'image"), t("Big pieces", "Grands morceaux"), t("Small pieces", "Petits morceaux")];
  const oddName: Record<(typeof ODD)[number], string> = {
    none: t("Looks fine to me", "Ça me semble bien"), extra: t("Extra parts", "Des parties en trop"), gap: t("Lines that don't meet", "Des lignes qui ne se rejoignent pas"), mixed: t("Two drawings stuck together", "Deux dessins collés ensemble"),
  };

  if (first !== null) {
    const f = frames!;
    return (
      <FinishPanel a={A} firstTime={first} onReplay={() => { setFirst(null); setDid({ copy: false, fresh: false, odd: false }); setPiece(0); setSeed(seed + 1); make(thing, seed + 1, 0, false); scrub(0); }} headline={t("Every AI picture starts as static.", "Chaque image d'IA commence par du bruit.")}>
        <p>{t("The machine never draws a line. It wipes away a little static, again and again, leaving whatever looks most like the pictures it has seen. Big picture makers do this with many millions of pictures, so they can surprise you. They also work partly in small pieces, which is one reason hands with six fingers turn up.", "La machine ne trace jamais une ligne. Elle efface un peu de bruit, encore et encore, en gardant ce qui ressemble le plus aux images qu'elle a vues. Les grandes machines à images le font avec des millions d'images, alors elles peuvent te surprendre. Elles travaillent aussi en partie par petits morceaux : c'est une des raisons des mains à six doigts.")}</p>
        <p className="mt-2 text-[0.92rem] text-muted-ink">{t("Source for the \"small pieces\" idea: Kamb and Ganguli, Stanford, 2025 (arXiv 2412.20292).", "Source de l'idée des « petits morceaux » : Kamb et Ganguli, Stanford, 2025 (arXiv 2412.20292).")}</p>
        <div className="mt-5">
          <SaveCard file="young-lab-from-static" make={() => ({
            kicker: t("PICTURE FROM STATIC", "DU BRUIT À L'IMAGE"), tone: INKS.coral,
            title: isCopy ? t("Out of pure static, a picture.", "Du bruit pur, une image.") : t(`Nobody drew this ${THING_NAME[thing].en}.`, `Personne n'a dessiné ceci : ${THING_NAME[thing].fr}.`),
            note: t("It came out of pure static, one small step at a time.", "L'image est sortie du bruit pur, un petit pas à la fois."),
            art: (g, x, y, w, h) => {
              g.fillStyle = "#2a2320"; g.fillRect(x, y, w, h); g.imageSmoothingQuality = "high";
              const big = Math.min(w - 40, h * 0.68), sm = Math.min((w - 80) / 3, h - big - 60);
              g.drawImage(sheet(f[STEPS]), x + (w - big) / 2, y + 20, big, big);
              [0, 18, 26].forEach((s, i) => g.drawImage(sheet(f[s]), x + (w - (sm * 3 + 40)) / 2 + i * (sm + 20), y + big + 40, sm, sm));
            },
          })} />
        </div>
      </FinishPanel>
    );
  }

  const all = did.copy && did.fresh && did.odd;
  return (
    <Stage label={t("Picture from static", "Du bruit à l'image")}>
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0">
          <h2 className="yl-title text-[1.7rem] sm:text-[2.1rem] leading-[1.08]">{t("What should appear?", "Que doit-il apparaître?")}</h2>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={t("What to make", "Quoi créer")}>
            {THINGS.map(x => <button key={x} type="button" className="yl-chip" aria-pressed={thing === x} onClick={() => pickThing(x)}>{pick(THING_NAME[x])}</button>)}
          </div>
          <div className="yl-tray mt-4">
            <canvas ref={cvRef} className="block w-full aspect-square" role="img" aria-label={step === 0 ? t("Pure static", "Du bruit pur") : ready ? t(`A ${THING_NAME[thing].en}, made from static`, `Image créée à partir du bruit : ${THING_NAME[thing].fr}`) : t(`Step ${step} of ${STEPS}: a ${THING_NAME[thing].en} is appearing`, `Étape ${step} sur ${STEPS} : ${THING_NAME[thing].fr} apparaît`)} />
          </div>
          <label className="block mt-4 font-bold">
            <span className="flex justify-between gap-3"><span>{t("Go back in time", "Remonte le temps")}</span><span className="tabular-nums">{t(`step ${step} of ${STEPS}`, `étape ${step} sur ${STEPS}`)}</span></span>
            <input type="range" min={0} max={STEPS} value={step} onChange={e => scrub(Number(e.target.value))} className="yl-range w-full" />
            <span className="flex justify-between text-[0.88rem]" aria-hidden="true"><span>{t("all static", "que du bruit")}</span><span>{t("clear", "net")}</span></span>
          </label>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" className="yl-btn yl-btn--big yl-btn--ink" disabled={busy} onClick={go}>{t("Clear the static", "Efface le bruit")}</button>
            <button type="button" className="yl-btn" disabled={busy} onClick={another}><Dices className="h-5 w-5" aria-hidden="true" />{t("New static", "Nouveau bruit")}</button>
          </div>
        </div>

        <div className="grid gap-5 min-w-0">
          {ready && match && (
            <div className={`yl-card yl-deal p-5 ${isCopy ? "yl-tone-sun" : "yl-tone-mint"}`} aria-live="polite">
              <p className="yl-title text-[1.35rem] leading-tight">{isCopy ? t(`That's a copy of drawing ${match.index + 1}.`, `C'est une copie du dessin ${match.index + 1}.`) : t("That one is new.", "Celle-là est nouvelle.")}</p>
              <p className="mt-1 leading-relaxed">{isCopy
                ? t("Out of pure static came a drawing it had already seen. With so few examples, looking at the whole picture makes it a copycat.", "Du bruit pur est sorti un dessin déjà vu. Avec si peu d'exemples, regarder toute l'image en fait une copieuse.")
                : t(`It isn't in the album. The closest is drawing ${match.index + 1}. Each piece made its own choice, so parts of different drawings met.`, `Elle n'est pas dans l'album. La plus proche est le dessin ${match.index + 1}. Chaque morceau a fait son choix, alors des bouts de dessins différents se sont rencontrés.`)}</p>
              {!isCopy && (
                <>
                  <p className="mt-3 font-extrabold inline-flex items-center gap-2"><Search className="h-5 w-5" aria-hidden="true" />{t("What went wrong in it?", "Qu'est-ce qui cloche?")}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ODD.map(o => <button key={o} type="button" className="yl-chip" aria-pressed={odd === o} onClick={() => { setOdd(o); if (o !== "none") setDid(d => ({ ...d, odd: true })); }}>{oddName[o]}</button>)}
                  </div>
                  {odd && <p className="mt-3 leading-relaxed">{odd === "none" ? t("Lucky static! Press New static and look for one that went wrong.", "Bon bruit! Appuie sur Nouveau bruit et cherches-en une qui cloche.") : t("Good eye. No piece knew what the others were doing. Does your neighbour see the same thing?", "Bon œil. Aucun morceau ne savait ce que faisaient les autres. Ton voisin voit-il la même chose?")}</p>}
                </>
              )}
              {all && <button type="button" className="yl-btn yl-btn--ink mt-4" onClick={() => setFirst(award("from-static", 3))}>{t("Get my stamp", "Obtenir mon tampon")} <ArrowRight className="h-5 w-5" aria-hidden="true" /></button>}
            </div>
          )}

          <Steps items={[
            { done: did.copy, text: t("Clear the static looking at the whole picture.", "Efface le bruit en regardant toute l'image.") },
            { done: did.fresh, text: t("Switch to pieces and make one that isn't in the album.", "Passe aux morceaux et crée une image absente de l'album.") },
            { done: did.odd, text: t("Look closely. What went wrong in it?", "Regarde de près. Qu'est-ce qui cloche?") },
          ]} />

          <fieldset className="yl-card bg-white p-5">
            <legend className="sr-only">{t("How much does it look at?", "Que regarde-t-elle?")}</legend>
            <p className="font-extrabold">{t("How much does it look at in one go?", "Que regarde-t-elle d'un seul coup?")}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {pieceName.map((n, i) => (
                <button key={n} type="button" className="yl-tile bg-white !flex flex-col items-center gap-2 text-center" aria-pressed={piece === i} disabled={busy} onClick={() => pickPiece(i)}>
                  <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden="true"><rect x="2" y="2" width="44" height="44" fill="none" stroke="var(--ink)" strokeWidth="3" />{i === 0 ? <rect x="5" y="5" width="38" height="38" fill="var(--yl-coral)" /> : i === 1 ? <rect x="12" y="10" width="23" height="23" fill="var(--yl-coral)" stroke="var(--ink)" strokeWidth="2" /> : <rect x="18" y="16" width="11" height="11" fill="var(--yl-coral)" stroke="var(--ink)" strokeWidth="2" />}</svg>
                  <span className="font-bold leading-tight">{n}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="yl-card bg-white p-5">
            <p className="font-extrabold">{t(`Its whole album: 24 drawings (${THING_NAME[thing].en})`, `Tout son album : 24 dessins (${THING_NAME[thing].fr})`)}</p>
            <p className="text-[0.95rem] leading-snug mt-1">{t("This is everything the machine has ever seen.", "C'est tout ce que la machine a vu de sa vie.")}</p>
            <div className="mt-3 grid grid-cols-6 sm:grid-cols-8 gap-1.5">
              {frames && album(thing).map((p, i) => <AlbumPicture key={`${thing}-${i}`} p={p} on={ready && match?.index === i} label={t(`Drawing ${i + 1}`, `Dessin ${i + 1}`)} />)}
            </div>
            <p className="mt-3 text-[0.88rem] text-muted-ink">{t("Drawings by players of Quick, Draw!, Google (CC BY 4.0). A small set we selected.", "Dessins de joueurs de Quick, Draw!, Google (CC BY 4.0). Une petite sélection.")}</p>
          </div>
        </div>
      </div>
    </Stage>
  );
}
