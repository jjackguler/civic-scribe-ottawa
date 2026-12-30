/** Places: scroll, and the camera flies from the whole world to one launch pad. The points are the day's stories and the stops of our first case. */
import { useEffect, useRef } from "react";
import { useLocale } from "@/lib/locale-context";
import { localePath } from "@/lib/seo";
import { placesIn } from "@/lib/places";
import { CHALLENGER } from "@/lib/immersive";
import { CHERNOBYL } from "@/lib/immersive-chernobyl";
import { TITANIC } from "@/lib/immersive-titanic";
import { photoFor } from "@/components/look/Photo";
import { creditLine, topicPhotoUrl } from "@/lib/topic-images";
import type { NewsroomSummary } from "@/lib/newsroom-types";
import type { Point } from "@/editions/world";

/** Metres east and north of the stack, and the camera stop each view appears at. From the case file's own positions. */
const STOPS: [string, number, number, 3 | 4, string][] = [
  ["perimeter_fence", 0, -309, 3, "perimeter-fence"], ["crawlerway_south", 0, -240, 3, "crawlerway-south"], ["aerial_120m", -85, -85, 3, "aerial-120m"],
  ["east_of_stack", 90, 0, 3, "east-of-stack"], ["flame_trench_edge", 0, 54, 3, "flame-trench-edge"], ["pad_apron", -36, -36, 4, "pad-apron"],
  ["launch_platform_deck", -15, -15, 4, "launch-platform-deck"], ["access_arm_white_room", -8, 8, 4, "access-arm-white-room"], ["right_booster_aft_joint", 15, 0, 4, "right-booster-aft-joint"],
];
const STEPS = {
  en: (n: number): [string, string][] => [
    ["Where the AI news happened", n > 1 ? `${n} stories, each at the first city it names. Scroll and the camera moves in. Tap a point to read it.` : "Scroll and the camera moves in. Tap a point to read it."],
    ["Canada", "Closer to home. The points that stay are the ones on this side of the ocean."],
    ["Florida", "One point on this coast is not from this week. It is from the morning of January 28, 1986."],
    ["Pad 39B", "700 metres of ground, as it stood at 11:38 on the morning Challenger was lost with its seven crew. Each point is a place to stand."],
    ["At the stack", "Closer in: the deck, the access arm, the joint the inquiry wrote about. No one's final moments are recreated."],
  ],
  fr: (n: number): [string, string][] => [
    ["Où l'actualité de l'IA s'est passée", n > 1 ? `${n} nouvelles, chacune dans la première ville qu'elle nomme. Faites défiler et la caméra s'approche. Touchez un point pour lire.` : "Faites défiler et la caméra s'approche. Touchez un point pour lire."],
    ["Canada", "Plus près de nous. Les points qui restent sont de ce côté-ci de l'océan."],
    ["Floride", "Un point de cette côte ne date pas de cette semaine. Il date du matin du 28 janvier 1986."],
    ["Pas de tir 39B", "700 mètres de terrain, tels qu'ils étaient à 11 h 38, le matin où Challenger a été perdue avec ses sept membres d'équipage. Chaque point est un endroit où se tenir."],
    ["Au pied de la navette", "Plus près : la plateforme, la passerelle, le joint dont parle l'enquête. Les derniers instants de personne ne sont recréés."],
  ],
};

export function FlyMap({ items }: { items: NewsroomSummary[] }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const ref = useRef<HTMLDivElement>(null);
  // One story per city, newest first, so two points never sit on each other.
  const seen = new Set<string>();
  const stories = items.flatMap(s => { const p = placesIn(s)[0]; if (!p || seen.has(p.name.en)) return []; seen.add(p.name.en); return [{ s, p }]; }).slice(0, 12);
  const key = stories.map(x => x.s.id).join();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let stop = () => {}, gone = false;
    const points: Point[] = [
      ...stories.map(({ s, p }): Point => {
        const image = photoFor(s);
        return { name: p.name[locale], title: s[locale].headline, text: s[locale].dek, image: image ? topicPhotoUrl(image, 480) : undefined, credit: image ? creditLine(image, locale) : "", href: localePath(`/article/${s.slug[locale]}`, locale), link: fr ? "Lire la nouvelle" : "Read the story", at: { lon: p.lon, lat: p.lat } };
      }),
      { name: fr ? "Centrale de Tchernobyl" : "Chernobyl plant", title: CHERNOBYL.title, text: fr ? "Parcourez la salle de commande, la cour du réacteur 4 et Pripiat, puis suivez le nuage à travers l'Europe." : "Walk the control room, the yard of Unit 4 and Pripyat, then follow the cloud across Europe.", image: "/img/immersive/chernobyl-hero-s.webp", credit: fr ? "Reconstitution par ordinateur" : "Computer-made reconstruction", href: localePath(`/immersive/${CHERNOBYL.slug}`, locale), link: fr ? "Ouvrir le dossier (en anglais)" : "Open the case file", at: { lon: 30.099, lat: 51.389 } },
      { name: fr ? "Atlantique Nord" : "North Atlantic", title: TITANIC.title, text: fr ? "Parcourez le navire lors de sa dernière nuit, puis voyez qui avait été averti de la glace. Le point est la position envoyée par radio." : "Walk the ship on her last night, then see who had been warned about the ice. The point is the position she sent by wireless.", image: "/img/immersive/titanic-hero-s.webp", credit: fr ? "Reconstitution par ordinateur" : "Computer-made reconstruction", href: localePath(`/immersive/${TITANIC.slug}`, locale), link: fr ? "Ouvrir le dossier (en anglais)" : "Open the case file", at: { lon: -50.2333, lat: 41.7667 } },
      { name: fr ? "Cap Canaveral" : "Cape Canaveral", title: CHALLENGER.title, text: fr ? "Notre dossier immersif reconstitue le pas de tir 39B tel qu'il était ce matin-là. Continuez à défiler pour y aller." : "Our immersive case rebuilds Pad 39B as it stood that morning. Keep scrolling to go there.", image: "/img/editions/pad-crawlerway-south.webp", credit: fr ? "Reconstitution Unreal Engine" : "Unreal Engine reconstruction", href: localePath(`/immersive/${CHALLENGER.slug}`, locale), link: fr ? "Ouvrir le dossier" : "Open the case file", at: { lon: -80.620833, lat: 28.627222 } },
      ...STOPS.flatMap(([id, east, north, from, img]): Point[] => {
        const stop = CHALLENGER.stops.find(x => x.id === id);
        return stop ? [{ name: stop.name.replace(/, 147 ft$/, ""), title: stop.name, text: `${stop.where[0].toUpperCase()}${stop.where.slice(1)}.`, image: `/img/editions/pad-${img}.webp`, credit: fr ? "Reconstitution Unreal Engine, dossier Challenger (en anglais)" : "Unreal Engine reconstruction from our Challenger case", href: localePath(`/immersive/${CHALLENGER.slug}`, locale), link: fr ? "Se tenir ici" : "Stand here", at: { east, north, from } }] : [];
      }),
    ];
    void import("@/editions/world").then(async w => {
      const land = await w.loadLand();
      if (!gone) stop = w.mountFly(el, land, points, { close: fr ? "Fermer" : "Close", relief: "/img/editions/relief.webp" });
    }).catch(() => { /* the steps still read as text */ });
    return () => { gone = true; stop(); };
  }, [key, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="ed">
      <div className="fly" ref={ref}>
        <div className="stage">
          <canvas aria-hidden="true" />
          <div className="steps">{STEPS[locale](stories.length).map(([h, p]) => <div key={h} className="step"><h2>{h}</h2><p>{p}</p></div>)}</div>
          <div className="pts" />
          <aside className="tell" hidden aria-live="polite" />
        </div>
      </div>
    </div>
  );
}
