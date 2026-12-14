import { useLocale } from "@/lib/locale-context";
import type { Bi } from "@/lib/i18n";
import type { FigureProps } from "./GuideFigure";

const PHASES: { date: Bi; items: Bi[] }[] = [
  { date: { en: "Sept. 2021", fr: "Sept. 2021" }, items: [{ en: "Law 25 adopted", fr: "Loi 25 adoptée" }] },
  { date: { en: "Sept. 22, 2022", fr: "22 sept. 2022" }, items: [
    { en: "A person in charge of privacy", fr: "Une personne responsable de la protection" },
    { en: "Serious incidents reported", fr: "Incidents graves déclarés" },
  ] },
  { date: { en: "Sept. 22, 2023", fr: "22 sept. 2023" }, items: [
    { en: "Clear consent and privacy policy", fr: "Consentement clair et politique" },
    { en: "Privacy impact assessments", fr: "Évaluations des facteurs relatifs à la vie privée" },
    { en: "Told about automated decisions", fr: "Informé des décisions automatisées" },
    { en: "Profiling and location off by default", fr: "Profilage et localisation désactivés par défaut" },
    { en: "Fines up to $25M or 4%", fr: "Amendes jusqu'à 25 M$ ou 4 %" },
  ] },
  { date: { en: "Sept. 22, 2024", fr: "22 sept. 2024" }, items: [{ en: "Right to take your data with you (portability)", fr: "Droit d'obtenir vos données (portabilité)" }] },
];

export function Loi25Timeline({ step }: FigureProps) {
  const { pick, locale } = useLocale();
  const shown = Math.min(step, PHASES.length);
  return (
    <div className="font-sans">
      <p className="text-[0.8rem] font-bold uppercase tracking-[0.12em] text-[#56635F]">{locale === "fr" ? "Adoptée en 2021, en vigueur en trois vagues" : "Adopted in 2021, in force in three waves"}</p>
      <ol className="list-none p-0 m-0 relative mt-4 grid gap-4 sm:grid-cols-4 sm:gap-3">
        <span aria-hidden="true" className="absolute left-[7px] top-1 bottom-1 w-[3px] bg-[#0B2A2F] sm:left-0 sm:right-0 sm:top-[7px] sm:bottom-auto sm:h-[3px] sm:w-auto" />
        {PHASES.map((ph, i) => {
          const on = i < shown;
          return (
            <li key={i} className={`list-none m-0 relative pl-7 sm:pl-0 sm:pt-7 transition-opacity duration-500 ${on ? "opacity-100" : "opacity-15"}`}>
              <span aria-hidden="true" className={`absolute left-0 top-0.5 sm:top-0 h-[17px] w-[17px] rounded-full border-[3px] border-[#0B2A2F] ${on ? (i === 2 ? "bg-signal" : "bg-[#0E6A70]") : "bg-[#ffffff]"}`} />
              <p className="font-bold text-[#0B2A2F]">{pick(ph.date)}</p>
              <ul className="mt-1.5 grid gap-1 list-none p-0 m-0">
                {ph.items.map((it, j) => (
                  <li key={j} className={`list-none m-0 font-sans ${on ? "fig-pop" : ""} border-l-[3px] ${i === 2 ? "border-signal" : "border-[#0E6A70]"} bg-[#ffffff] px-2 py-1 text-[0.88rem] leading-snug text-[#14181a]`}>{pick(it)}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-[0.78rem] text-[#56635F]">{locale === "fr" ? "Principales mesures pour les entreprises; liste non exhaustive." : "Main measures for businesses; not a complete list."}</p>
    </div>
  );
}
