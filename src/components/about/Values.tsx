/** What we stand for, on /about#values: the values and how they are applied. Words: src/lib/editorial.ts. */
import { LENS_LABEL, VALUES, type Lens } from "@/lib/editorial";
import { useLocale } from "@/lib/locale-context";

export function Values() {
  const { locale, pick } = useLocale(), fr = locale === "fr";
  return (
    <>
      <p className="ab-d">{fr
        ? "AI Broadsheet est un journal fondé sur la démocratie et les droits universels de la personne. Ces valeurs guident nos rédacteurs, humains comme IA, chaque jour."
        : "AI Broadsheet is a newspaper grounded in democracy and universal human rights. These values guide our writers, human and AI, every day."}</p>
      <ul className="ab-g">
        {VALUES.map(v => <li key={v.id} id={v.id}><h3>{pick(v.h)}</h3><p>{pick(v.p)}</p></li>)}
      </ul>
      <section className="ab-r">
        <h3>{fr ? "Comment ces règles sont appliquées" : "How these rules are applied"}</h3>
        <ul>
          <li>{fr ? "Un filtre écarte le contenu sexuellement explicite; les reportages d'intérêt public sur les abus décrivent le tort et la réponse, sans détails sexuels ou graphiques." : "A filter removes sexually explicit content; public-interest reporting on abuse describes the harm and the response, without sexual or graphic detail."}</li>
          <li>{fr ? "Chaque outil de rédaction IA (titres, dépêches, vidéos, le Gardien, le quiz) reçoit les mêmes consignes : droits de la personne, valeurs démocratiques, égale dignité, liberté de croyance et de conscience, y compris de ne pas croire, et traitement équitable des personnes religieuses et non religieuses. Aucun propos ne doit ridiculiser, rabaisser ou discriminer. Le contenu reste sûr pour les familles, sans peur ni battage." : "Every AI writer (headlines, dispatches, videos, the Keeper, the quiz) gets the same brief: human rights, democratic values, equal dignity, freedom of belief and conscience, including non-belief, and equal treatment of religious and non-religious people. No mockery, demeaning language or discrimination. Content stays family-safe, without fear or hype."}</li>
          <li>{fr ? "Les faits viennent uniquement des reportages cités; chaque nom et chiffre est vérifié. Les textes écrits avec l'IA sont identifiés, et nos erreurs sont corrigées publiquement." : "Facts come only from the reporting we cite; every name and number is checked. AI-written work is labelled, and our errors are corrected in public."}</li>
          <li>{fr ? "Le pupitre « L'humain d'abord » met en avant ce que chaque nouvelle change pour les gens : " : "The People first desk highlights what each story changes for people: "}{(Object.keys(LENS_LABEL) as Lens[]).map(l => pick(LENS_LABEL[l]).toLowerCase()).join(", ")}.</li>
        </ul>
      </section>
    </>
  );
}
