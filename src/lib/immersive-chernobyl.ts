import type { Film, Still } from "@/lib/immersive";

// Chernobyl 1986: a case readers walk through in the browser, made and served like the Titanic one
// (src/lib/immersive-titanic.ts). The walk is a self-contained page in public/lab-apps/chernobyl/; its models,
// people, sound and film are on the `immersive-media-chernobyl` branch and load through jsDelivr, pinned to a commit.

// The walk's own files name the same commit. After adding media, build the walk again with the new SHA and change it here;
// scripts/editions-test.ts holds the two together.
export const CHERNOBYL_MEDIA = "89393c8276a3d250f5afc539d48e6892542f1d04";
const media = (file: string) =>
  `https://cdn.jsdelivr.net/gh/jjackguler/civic-scribe-ottawa@${CHERNOBYL_MEDIA}/immersive/chernobyl-1986/${file}`;
const picture = (name: string) => `/img/immersive/chernobyl-${name}`;

export const CHERNOBYL_WALK = "/lab-apps/chernobyl/index.html";
export const CHERNOBYL_CAPTIONS = "/lab-apps/chernobyl/film/chernobyl-1986.en.vtt";

const film: Film = {
  src: media("film/chernobyl-1986.mp4"),
  poster: "/lab-apps/chernobyl/film/chernobyl-1986.webp",
  title: "Walk through it, in a minute",
  specs: ["1600×900", "1 min 10 s", "Voice and sound", "English captions"],
  body: "The control room before the test and at 1:23 a.m., the reactor hall, the yard of Unit 4 during the fire, a street in Pripyat as the buses load, and the gate at Forsmark in Sweden. Every shot is the same 3D you can walk through on this page.",
};

const stills: Still[] = [
  {
    src: picture("hall.webp"),
    title: "The reactor hall",
    caption:
      "The hall over the core, with the fuel channel caps in the floor. Rebuilt from published descriptions, not from plans.",
    alt: "Workers in white in a tall hall with a round floor of coloured square caps and a refuelling machine",
  },
  {
    src: picture("pripyat.webp"),
    title: "Pripyat, 27 April",
    caption:
      "Buses for the evacuation. The street is of the kind the town had, not a real address.",
    alt: "People with bags walk beside red and orange buses between blocks of flats on a sunny day",
  },
  {
    src: picture("empty.webp"),
    title: "After the buses",
    caption: "The town was empty about two and a half hours after the first buses left.",
    alt: "An empty street with trees and blocks of flats in evening light",
  },
  {
    src: picture("forsmark.webp"),
    title: "Forsmark, Sweden, 28 April",
    caption: "Workers set off the radiation monitor at the gate. The leak was not Swedish.",
    alt: "A tiled corridor with a yellow radiation monitor gate and people waiting",
  },
];

export const CHERNOBYL = {
  slug: "chernobyl-1986",
  title: "Chernobyl, 26 April 1986",
  kicker: "Case file · Soviet Ukraine and Europe",
  dek: "Walk the control room, the yard of Unit 4 and the streets of Pripyat. Then follow the cloud across Europe, and see who measured it, who decided what to say, and when people were told.",
  dateline: "Unit 4 · from 1:23 a.m., Moscow time, to 14 May",
  question:
    "The cloud reached Sweden before the news did. Who knew what was in the air, who decided what to say, and how did the world find out?",
  hero: picture("hero.webp"),
  heroSmall: picture("hero-s.webp"),
  heroAlt:
    "The broken building of Unit 4 at night with fires on its roofs and fire engines in the yard, in a computer-made reconstruction",
  og: picture("og.jpg"),
  deck: picture("deck.webp"),
  purpose:
    "This is a case study, not a drama. Most of us know that night from films and television. We went back to the international reports, the Politburo papers and the Swedish measurements and, with AI and code, rebuilt the places in 3D, so it is easier to follow what happened, who knew it, and when.",
  contentNote:
    "This case is about a nuclear accident that killed people and moved many thousands from their homes. You will hear alarms and an explosion, and see a fire and an evacuation. No injury or death is shown. The people are generic figures, not portraits of anyone who was there.",
  status:
    "Built with AI and shared while editorial and subject-matter review continues. Corrections are welcome.",
  film,
  stills,
  steps: [
    {
      title: "Stand there",
      body: "Five places to walk: the control room, the reactor hall, the yard of Unit 4 at night, Pripyat, and the Forsmark power station in Sweden.",
    },
    {
      title: "Follow the cloud",
      body: "A 3D map of Europe, from 26 April to 14 May 1986: where the wind took it, and where the rain brought it down.",
    },
    {
      title: "See who knew",
      body: "What was said in private, what was said in public, and what was only worked out years later, kept apart.",
    },
    {
      title: "Check us",
      body: "Every claim opens the record behind it. The whole case can also be read as text, without 3D.",
    },
  ],
  facts: [
    { k: "Format", v: "3D walk in your browser, a guided tour and a one-minute film" },
    { k: "Records", v: "45, from UN and OECD reports to Politburo papers" },
    { k: "Sound", v: "AI-generated voices and effects. You choose it at the start" },
    { k: "Works on", v: "Computers, tablets and phones. Best on a computer" },
  ],
  howMade: [
    "The places are built by code and lit in the browser. Positions, sizes and furnishings are estimates wherever no published figure was found.",
    "The code, scenes, narration script and source research were made with AI (Claude, made by Anthropic) and are disclosed here.",
    "The narrator, the voices, the announcements and the effects are AI-generated (ElevenLabs). None of them is a recording from 1986. Voices reading documents say only what the record holds, in translation where the record is Russian.",
    "The film was made from the same scenes readers walk through.",
    "The figures are from Microsoft's Rocketbox library (MIT License), re-dressed. Surface textures are from Poly Haven (CC0).",
  ],
  limits: [
    "It is a reconstruction, not footage. The rooms, streets, vehicles and the shape of the damage are estimates, not drawn from the plant's plans.",
    "The cloud on the map is a simplified picture drawn from published maps and dates, not a weather model.",
    "The claims were compared with their sources by AI in December 2026, and about 30 passages were corrected. A person has not yet compared the quotations with the original pages.",
    "The part about Turkey rests mostly on later accounts. We have not seen the newspapers or the official papers of 1986, and the case marks those passages as unverified.",
    "No nuclear engineer or historian has reviewed the case, and no Russian speaker has checked the translations. On an older phone or laptop the 3D can run slowly; the text version covers the same story.",
  ],
  sources: [
    {
      label: "IAEA, INSAG-7: the revised account of the cause, 1992 (iaea.org)",
      href: "https://pub.iaea.org/MTCD/publications/PDF/Pub913e_web.pdf",
    },
    {
      label: "UNSCEAR 2008, Annex D: the release and the health effects (unscear.org)",
      href: "https://www.unscear.org/unscear/uploads/documents/publications/UNSCEAR_2008_Annex-D-CORR.pdf",
    },
    {
      label: "OECD Nuclear Energy Agency, Chernobyl: assessment of impacts, 2002 (oecd-nea.org)",
      href: "https://www.oecd-nea.org/rp/chernobyl/c01.html",
    },
    {
      label: "National Security Archive: Politburo papers in translation (gwu.edu)",
      href: "https://nsarchive.gwu.edu/node/3330",
    },
    {
      label:
        "Swedish radiation protection institute, report 86-12, 1986 (stralsakerhetsmyndigheten.se)",
      href: "https://www.stralsakerhetsmyndigheten.se/publikationer/rapporter/stralskydd/1986/198612/",
    },
    {
      label: "IAEA, Convention on Early Notification of a Nuclear Accident, 1986 (iaea.org)",
      href: "https://www.iaea.org/publications/documents/treaties/convention-early-notification-nuclear-accident",
    },
  ],
  updated: "2026-12-30",
};
