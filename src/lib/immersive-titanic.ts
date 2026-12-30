import type { Film, Still } from "@/lib/immersive";

// Titanic 1912: a case readers walk through in the browser. The walk is a self-contained page in
// public/lab-apps/titanic/ (no account, notes stay in the reader's own browser). Its models, people, sound
// and film are on the `immersive-media-titanic` branch and load through jsDelivr, pinned to a commit.

// The walk's own files name the same commit. After adding media, build the walk again with the new SHA and change it here;
// scripts/editions-test.ts holds the two together.
export const TITANIC_MEDIA = "81b64e2362147cea7acd6ddcad9e85e055d26832";
const media = (file: string) =>
  `https://cdn.jsdelivr.net/gh/jjackguler/civic-scribe-ottawa@${TITANIC_MEDIA}/immersive/titanic-1912/${file}`;
const picture = (name: string) => `/img/immersive/titanic-${name}`;

export const TITANIC_WALK = "/lab-apps/titanic/index.html";
export const TITANIC_CAPTIONS = "/lab-apps/titanic/film/titanic-1912.en.vtt";

const film: Film = {
  src: media("film/titanic-1912.mp4"),
  poster: "/lab-apps/titanic/film/titanic-1912.webp",
  title: "The night, in two minutes",
  specs: ["1600×900", "1 min 58 s", "Voice, sound and music", "English captions"],
  body: "From the open sea to the last boats: under the hull with the screws, the staircase hall, the look-out's view of the ice, the boat deck after midnight and the parting of the ship. The minute she broke, and how, come from what witnesses said and from where the wreck lies. The staging is ours.",
};

const stills: Still[] = [
  {
    src: picture("under.webp"),
    title: "Under the ship",
    caption: "The hull and the three screws. The light is added: the real sea was black.",
    alt: "The red underside of the hull with bronze propellers, seen from below among fish",
  },
  {
    src: picture("hall.webp"),
    title: "The staircase hall",
    caption: "A room of the kind she had, not a copy of a plan or a photograph.",
    alt: "People in evening dress in a wood-panelled hall with a wide staircase and a glass dome",
  },
  {
    src: picture("ice.webp"),
    title: "Before 11:40 p.m.",
    caption: "The iceberg's shape, size and path are estimated.",
    alt: "The bow of the ship passing close to a tall iceberg at night",
  },
  {
    src: picture("boats.webp"),
    title: "The boats",
    caption: "Twenty boats, with room for 1,178 people. There were 2,201 aboard.",
    alt: "A few white lifeboats, far apart, on a dark flat sea",
  },
];

export const TITANIC = {
  slug: "titanic-1912",
  title: "Titanic, 14 April 1912",
  kicker: "Case file · North Atlantic",
  dek: "Walk the ship on her last night, from the boiler rooms to the boat deck. Then step back to the ocean around her, and see who had been warned about the ice and who heard the calls for help.",
  dateline: "North Atlantic · 11:30 p.m. to 2:20 a.m., ship's time",
  question:
    "Who knew about the ice, who heard the calls for help, and what stood between a warning and the people who needed it?",
  hero: picture("hero.webp"),
  heroSmall: picture("hero-s.webp"),
  heroAlt:
    "The Titanic under way at night on a calm sea under stars, lights on and smoke from her yellow and black funnels, in a computer-made reconstruction",
  og: picture("og.jpg"),
  deck: picture("deck.webp"),
  purpose:
    "This is a case study, not a drama. Films have shaped how most of us picture that night. We went back to the records of the 1912 inquiries and, with AI, a game engine and code, rebuilt the events in 3D, so it is easier to follow what happened and in what order.",
  contentNote:
    "This case is about the loss of the Titanic. The British inquiry counted 2,201 people aboard and 1,490 lives lost. You will see alarm on deck, water in the rooms, and the ship break and sink. Nobody is shown in the water, and no one's last moments are recreated. The people are generic figures, not portraits of anyone aboard.",
  status:
    "Built with AI and shared while editorial and subject-matter review continues. Corrections are welcome.",
  film,
  stills,
  steps: [
    {
      title: "Go aboard",
      body: "Walk the decks, the bridge, the wireless room, the engine room and the staircase hall. Move the clock and the ship changes with it.",
    },
    {
      title: "Go under",
      body: "See the hull and the screws from below, and the wreck on the sea floor.",
    },
    {
      title: "Read the wire",
      body: "One chart holds every ice warning and every distress call in the case: who sent it, who heard it, and when.",
    },
    {
      title: "Check us",
      body: "Every claim opens the record behind it. The whole case can also be read as text, without 3D.",
    },
  ],
  facts: [
    { k: "Format", v: "3D walk in your browser, a guided tour and a two-minute film" },
    { k: "Records", v: "34, mostly the British and US inquiries of 1912" },
    { k: "Sound", v: "AI-generated voice, effects and music. You choose it at the start" },
    { k: "Works on", v: "Computers, tablets and phones. Best on a computer" },
  ],
  howMade: [
    "The ship, the sea and the ice are built by code. Her main dimensions come from the British report. The rooms were modelled by script and lit in Blender.",
    "The film was made from the same scenes; two of its shots, in the staircase hall, were rendered in Unreal Engine 5.",
    "The code, scenes, narration script and source research were made with AI (Claude, made by Anthropic) and are disclosed here.",
    "The narrator, the effects and the music are AI-generated (ElevenLabs). Wireless in 1912 was Morse, so nothing was ever spoken: an AI voice reads only words the inquiries quote.",
    "The figures are from Microsoft's Rocketbox library (MIT License), re-dressed. Surface textures are from Poly Haven (CC0).",
  ],
  limits: [
    "It is a reconstruction, not footage. The hull form, funnels, rooms and furnishings are estimates, not drawn from the ship's plans.",
    "How she slowed, listed, broke and sank is illustrative between the times the inquiries give. Both inquiries of 1912 said she sank in one piece; some witnesses said she parted, and the wreck lies in two parts.",
    "The film says the ice opened her side for about 300 feet. That is the length of the damage in the British report, not of one opening: later sonar mapping of the wreck found six narrow ones.",
    "The film says no one woke the Californian's wireless operator while the rockets went up. He was woken in the morning, after the Titanic had sunk.",
    "The quotations were collected with an AI reading tool. A script then compared 65 of the 69 with the pages they cite, and they match; the other four were only read again by AI. A person has not yet compared them with the original pages.",
    "How far away the Californian was is still disputed, and the case shows the competing positions.",
    "No maritime historian has reviewed the case yet. On an older phone or laptop the 3D can run slowly; the text version covers the same story.",
  ],
  sources: [
    {
      label: "British inquiry report, 1912, as printed by the US Senate (govinfo.gov)",
      href: "https://www.govinfo.gov/app/details/SERIALSET-06179_00_00-019-0933-0000",
    },
    {
      label: "US Senate inquiry, 1912 (senate.gov)",
      href: "https://www.senate.gov/about/powers-procedures/investigations/titanic.htm",
    },
    {
      label:
        "Marine Accident Investigation Branch, reappraisal of the Californian evidence, 1992 (gov.uk)",
      href: "https://assets.publishing.service.gov.uk/media/54c15bf240f0b6158d000027/MAIBReport_ReappraisalOfEvidence-SSCalifornian-Titanic-1992.pdf",
    },
    {
      label: "NOAA, on the wreck (noaa.gov)",
      href: "https://sanctuaries.noaa.gov/maritime/titanic/expedition_results.html",
    },
    {
      label: "National Institute of Standards and Technology, on the damage to the hull (nist.gov)",
      href: "https://www.nist.gov/preserving-past/ships-and-space/science-showed-how-tiny-iron-flaw-doomed-titanic",
    },
    {
      label:
        "Titanic Inquiry Project: both 1912 inquiries as readable text (a volunteer transcription)",
      href: "https://www.titanicinquiry.org/",
    },
  ],
  updated: "2026-12-29",
};
