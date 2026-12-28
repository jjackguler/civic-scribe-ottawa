/** Open Desk Journalism on /standards: why the desk exists, a claim walking through it, and what we promise. Words: src/lib/about/open-desk.ts. */
import { AIMS, COMMITMENTS, TARGETS } from "@/lib/about/open-desk";
import { CountUp } from "@/components/Motion";
import { DeskWalkthrough } from "@/components/DeskWalkthrough";
import { useLocale } from "@/lib/locale-context";

export function DeskAtWork() {
  const { locale, pick } = useLocale(), fr = locale === "fr";
  return (
    <>
      <p className="ab-d">{fr ? "Sept étapes, de la déclaration au résultat signé, puis la réouverture. Avancez à votre rythme." : "Seven steps, from the statement to the signed result, then the reopening. Go at your own pace."}</p>
      <DeskWalkthrough />
      <section className="ab-s grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]" aria-labelledby="why">
        <h3 id="why">{fr ? "Pourquoi" : "Why we do this"}</h3>
        <div className="prose-mw font-serif text-[1.12rem] leading-relaxed grid gap-4">
          <p>{fr
            ? "Quand une entreprise annonce qu'elle supprime des emplois « à cause de l'IA », la phrase fait le tour des médias en quelques heures. Presque personne ne vérifie ensuite si c'était vrai : si le travail a vraiment été automatisé, déplacé ailleurs, ou si l'IA servait d'explication commode. Et presque personne ne revient voir six mois plus tard."
            : "When a company says it is cutting jobs “because of AI”, the line travels through the news in hours. Almost nobody checks later whether it was true: whether the work was really automated, moved somewhere else, or whether AI was a convenient explanation. And almost nobody comes back six months on."}</p>
          <p>{fr
            ? "Ces annonces orientent des décisions réelles : ce qu'on étudie, où l'on postule, ce que les gouvernements réglementent. Nous voulons qu'elles restent au dossier, vérifiées, avec leur suite."
            : "Those announcements steer real decisions: what people study, where they apply, what governments regulate. We want them kept on the record, tested, and followed up."}</p>
          <p className="font-sans text-[1rem]"><strong>{fr ? "Notre promesse :" : "Our promise:"}</strong> {fr ? "nous ne suivons pas seulement ce qui a été dit, mais les preuves qui l'appuient et ce qui s'est passé ensuite." : "we follow not only what was said, but the evidence behind it and what happened next."}</p>
        </div>
      </section>
      <section className="ab-s" aria-labelledby="aims">
        <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <h3 id="aims">{fr ? "Ce que nous visons" : "What we aim for"}</h3>
          <ol className="grid gap-4 sm:grid-cols-2">
            {AIMS.map((a, n) => (
              <li key={a.en} className="border-t-2 border-ink pt-3">
                <span className="font-mono text-[0.8rem] text-muted-ink">0{n + 1}</span>
                <p className="mt-1 text-[1.02rem] leading-relaxed">{pick(a)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

export function Promises() {
  const { locale, pick } = useLocale(), fr = locale === "fr";
  return (
    <>
      <section className="ab-s" aria-labelledby="commitments">
        <h3 id="commitments">{fr ? "Six engagements" : "Six commitments"}</h3>
        <ol className="mt-6 grid gap-x-10 gap-y-7 md:grid-cols-2">
          {COMMITMENTS.map((c, n) => (
            <li key={c.h.en} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3">
              <span className="hl text-[2rem] leading-none text-brass-ink tabular-nums">{n + 1}</span>
              <div>
                <h4>{pick(c.h)}</h4>
                <p className="mt-1.5 text-[0.98rem] leading-relaxed text-ink/85">{pick(c.p)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="ab-s bg-night text-white px-5 sm:px-8 py-10" aria-labelledby="targets">
        <h3 id="targets">{fr ? "Nos cibles pour la première saison" : "Our targets for the first season"}</h3>
        <p className="mt-2 text-white/70 max-w-[62ch]">{fr ? "Ce sont des objectifs, pas des résultats. Nous publierons ce que nous atteignons, et ce que nous manquons." : "These are goals, not results. We will publish what we reach, and what we miss."}</p>
        <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {TARGETS.map((t) => (
            <li key={t.h.en} className="border-t border-white/25 pt-3">
              <p className="hl text-[3rem] leading-none text-brass"><CountUp to={t.n} />{t.suffix}</p>
              <p className="mt-2 text-[0.95rem] text-white/80 leading-snug">{pick(t.h)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-[0.9rem] text-white/70">{fr ? "Notre premier thème : l'IA et l'emploi. D'autres suivront (économie, droits) quand ce pupitre aura fait ses preuves." : "Our first beat: AI and work. Others (the economy, rights) follow once this desk has proved itself."}</p>
      </section>
      <section className="ab-s grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]" aria-labelledby="limits">
        <h3 id="limits">{fr ? "Ce que nous ne prétendons pas" : "What we don't claim"}</h3>
        <ul className="grid gap-3 text-[1.02rem] leading-relaxed list-disc pl-5">
          <li>{fr ? "Nous n'avons pas inventé la citation des sources, la correction publique ou la responsabilité humaine. Ce que nous ajoutons, c'est une vérification écrite avant le résultat, un verdict qui attend la fin du droit de réponse, et un calendrier de retour fixé dès l'ouverture." : "We did not invent citing sources, public corrections or human responsibility. What we add is a test written before the result, a verdict that waits for the right of reply, and return dates set when the record opens."}</li>
          <li>{fr ? "Un résultat n'est pas une note de vérité sur une entreprise : il porte sur une affirmation précise, à une date précise. Une déclaration absente du registre n'a pas été évaluée." : "A result is not a truth score for a company: it is about one claim, at one date. A statement that is not in the ledger has not been assessed."}</li>
          <li>{fr ? "Une méthode ne garantit pas l'absence d'erreur. Quand nous nous trompons, la correction est datée et publique." : "A method is no guarantee against error. When we get it wrong, the correction is dated and public."}</li>
        </ul>
      </section>
    </>
  );
}
