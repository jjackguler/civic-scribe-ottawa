import { useEffect, useRef, useState } from "react";
import { ArrowRight, CalendarClock, Check, HelpCircle, Megaphone, Search, ShieldCheck } from "lucide-react";
import { CLAIM_CASES, CLAIM_LABEL, activityById, type ClaimVerdict } from "@/lib/young-lab";
import { useYoungProgress } from "@/lib/young-progress";
import { FinishPanel, ICONS, RoundDots, usePlaying, useT } from "@/components/YoungLab";

const A = activityById("claim-check")!;
const CHOICES: { v: ClaimVerdict; tone: string }[] = [
  { v: "backed", tone: "yl-tone-mint" },
  { v: "not-yet", tone: "yl-tone-sun" },
  { v: "mixed", tone: "yl-tone-coral" },
];

export function ClaimCheck() {
  const { pick, t } = useT();
  const { award } = useYoungProgress();
  usePlaying();
  const [i, setI] = useState(0);
  const [vote, setVote] = useState<ClaimVerdict | null>(null);
  const [results, setResults] = useState<(boolean | null)[]>(() => Array(CLAIM_CASES.length).fill(null));
  const [done, setDone] = useState<null | { first: boolean }>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const claimRef = useRef<HTMLParagraphElement>(null);
  const c = CLAIM_CASES[i];
  const Icon = ICONS[c.icon] ?? Megaphone;
  const answered = vote !== null;
  const right = answered && vote === c.verdict;

  useEffect(() => { if (answered) nextRef.current?.focus({ preventScroll: true }); }, [answered]);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } claimRef.current?.focus({ preventScroll: true }); }, [i]);

  const choose = (v: ClaimVerdict) => {
    if (answered) return;
    setVote(v);
    setResults(r => r.map((x, n) => (n === i ? v === c.verdict : x)));
  };
  const next = () => {
    if (i + 1 >= CLAIM_CASES.length) { setDone({ first: award("claim-check", results.filter(Boolean).length) }); return; }
    setVote(null); setI(i + 1);
  };
  const replay = () => { setI(0); setVote(null); setResults(Array(CLAIM_CASES.length).fill(null)); setDone(null); };

  if (done) {
    return (
      <FinishPanel a={A} firstTime={done.first} onReplay={replay} headline={t("A claim is not a fact until someone checks.", "Une affirmation n'est pas un fait tant qu'on ne l'a pas vérifiée.")}>
        <p>{t("You used the three questions real reporters use on AI claims. Try them on the next ad or headline you see.", "Tu as utilisé les trois questions des vrais journalistes face aux affirmations sur l'IA. Essaie-les sur la prochaine pub ou le prochain titre que tu verras.")}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          <li className="yl-chip pointer-events-none yl-tone-sky"><Megaphone className="h-4 w-4" aria-hidden="true" />{t("Who says it?", "Qui le dit?")}</li>
          <li className="yl-chip pointer-events-none yl-tone-sky"><Search className="h-4 w-4" aria-hidden="true" />{t("What's the evidence?", "Quelle est la preuve?")}</li>
          <li className="yl-chip pointer-events-none yl-tone-sky"><CalendarClock className="h-4 w-4" aria-hidden="true" />{t("When can we check again?", "Quand revérifier?")}</li>
        </ul>
      </FinishPanel>
    );
  }

  return (
    <div className="grid gap-6 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <div className="min-w-0">
        <RoundDots total={CLAIM_CASES.length} at={i} results={results} />
        <article key={c.id} className="yl-card yl-deal yl-tone-sky p-5 sm:p-7 mt-4">
          <div className="flex items-start gap-4">
            <span className="grid place-items-center h-16 w-16 shrink-0 rounded-[18px] bg-white border-[3px] border-ink"><Icon className="h-8 w-8" aria-hidden="true" /></span>
            <div className="min-w-0">
              <p className="font-extrabold text-[0.95rem]">{pick(c.who)}</p>
              <p ref={claimRef} tabIndex={-1} className="mt-1 text-[1.2rem] sm:text-[1.35rem] leading-snug font-bold outline-none">{pick(c.claim)}</p>
            </div>
          </div>
          <p className="mt-5 font-extrabold">{t("Clues", "Indices")}</p>
          <ul className="mt-2 grid gap-2">
            {c.clues.map((clue, n) => (
              <li key={n} className="flex gap-3 items-start rounded-[14px] bg-white border-2 border-ink p-3 text-[1.02rem] leading-relaxed">
                <Search className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />{pick(clue)}
              </li>
            ))}
          </ul>
        </article>

        {!answered ? (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3" role="group" aria-label={t("Is this claim backed?", "Cette affirmation est-elle prouvée?")}>
            {CHOICES.map(ch => (
              <button key={ch.v} type="button" className={`yl-btn yl-btn--big ${ch.tone}`} onClick={() => choose(ch.v)}>{pick(CLAIM_LABEL[ch.v])}</button>
            ))}
          </div>
        ) : (
          <div className="yl-card yl-deal bg-white p-5 sm:p-6 mt-6" aria-live="polite">
            <p className={`inline-flex items-center gap-2 rounded-full border-[3px] border-ink px-3 py-1 font-extrabold ${right ? "yl-tone-mint" : "yl-tone-sun"}`}>
              {right ? <Check className="h-5 w-5" aria-hidden="true" /> : <HelpCircle className="h-5 w-5" aria-hidden="true" />}
              {right ? t("Good call!", "Bien vu!") : t(`We'd say: ${CLAIM_LABEL[c.verdict].en}`, `On dirait : ${CLAIM_LABEL[c.verdict].fr}`)}
            </p>
            <p className="mt-3 text-[1.1rem] leading-relaxed">{pick(c.why)}</p>
            <p className="mt-3 flex gap-3 items-start text-[1.05rem] leading-relaxed">
              <span className="grid place-items-center h-8 w-8 shrink-0 rounded-full yl-tone-sky border-2 border-ink"><Megaphone className="h-4 w-4" aria-hidden="true" /></span>
              <span><strong>{t("A reporter would ask: ", "Un journaliste demanderait : ")}</strong>{pick(c.ask)}</span>
            </p>
            <div>
              <button ref={nextRef} type="button" className="yl-btn yl-btn--big yl-btn--ink mt-5" onClick={next}>
                {i + 1 >= CLAIM_CASES.length ? t("Finish", "Terminer") : t("Next claim", "Affirmation suivante")} <ArrowRight className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      <aside className="yl-card bg-white p-5">
        <p className="flex items-center gap-2 font-extrabold text-[1.1rem]"><ShieldCheck className="h-5 w-5" aria-hidden="true" />{t("The three questions", "Les trois questions")}</p>
        <ol className="mt-3 grid gap-2 text-[1rem] leading-relaxed list-decimal pl-5">
          <li>{t("Who says it? The company, or someone outside?", "Qui le dit? L'entreprise, ou quelqu'un d'extérieur?")}</li>
          <li>{t("What's the evidence? Can others check it?", "Quelle est la preuve? D'autres peuvent-ils la vérifier?")}</li>
          <li>{t("When can we check again?", "Quand pourra-t-on revérifier?")}</li>
        </ol>
        <p className="mt-4 text-[0.95rem] leading-relaxed">{t("\"Not yet\" doesn't mean false. It means: write it down and check later. That's how the AI Broadsheet Open Desk works.", "« Pas encore » ne veut pas dire faux. Ça veut dire : on le note et on revérifie plus tard. C'est ainsi que fonctionne l'Open Desk d'AI Broadsheet.")}</p>
        <p className="mt-3 text-[0.85rem] text-muted-ink">{t("All companies in this game are made up.", "Toutes les entreprises de ce jeu sont inventées.")}</p>
      </aside>
    </div>
  );
}
