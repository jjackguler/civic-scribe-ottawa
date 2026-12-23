import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { ACTIVITY_ICON, useT } from "@/components/YoungLab";
import { activityById } from "@/lib/young-lab";
import { CHALLENGES, challengeFor } from "@/lib/young/challenges";
import { useHydrated } from "@/lib/labs-progress";

/** Today's question for the class. The server shows the first one; the device then picks by its own date. */
export function ClassChallenge() {
  const { pick, t } = useT();
  const hydrated = useHydrated();
  const c = hydrated ? challengeFor(new Date()) : CHALLENGES[0], a = activityById(c.game)!;
  const Icon = ACTIVITY_ICON[a.id];
  return (
    <section aria-labelledby="challenge" className="yl-card yl-tone-grape p-5 sm:p-7 grid gap-5 md:grid-cols-[auto_1fr_auto] md:items-center">
      <span className="grid place-items-center h-16 w-16 rounded-[18px] bg-white border-[3px] border-ink"><Icon className="h-8 w-8" aria-hidden="true" /></span>
      <div>
        <h2 id="challenge" className="font-extrabold">{t("Today's class challenge", "Le défi de classe du jour")}</h2>
        <p className="yl-title text-[1.45rem] sm:text-[1.8rem] leading-tight mt-1">{pick(c.ask)}</p>
      </div>
      <Link to="/labs/young/$activity" params={{ activity: a.id }} className="yl-btn yl-btn--ink justify-self-start">{pick(a.title)} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
    </section>
  );
}
