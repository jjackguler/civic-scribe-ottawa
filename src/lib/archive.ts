/**
 * The picture archive (owner, 1 Jan 2027: "the front page should have a bit more colour and more pictures, fun, not
 * like a blog, this is a newspaper"). Almost no story comes with a photo we may use, so a story can also be shown beside
 * an older thing that did a similar job: an encryption story beside an Enigma, a phone story beside a telephone dial.
 * It is never passed off as the story's own photo: every one carries the words "From the archive" and says what it is.
 * The one exception, `own`, really shows the company and the thing the story is about, and its caption gives the date.
 *
 * `test` reads the English headline only, and is narrow on purpose: no match, no picture.
 * Every file is public domain, CC0 or CC BY. Sources: docs/look.md, "The picture archive".
 * Pure module: the server, the browser and the tests use the same code.
 */
import type { Bi } from "./i18n";
import type { NewsroomSummary } from "./newsroom-types";

export type ArchiveTone = "ink" | "rose" | "pine" | "plum" | "sky" | "sun" | "lake" | "mint";
export type ArchivePicture = {
  id: string; width: number; height: number;
  /** A photo that fills its place, or a thing cut out of its background. */
  full: boolean;
  tone: ArchiveTone; test: RegExp; what: Bi; alt: Bi; credit: string; own?: true;
};

export const ARCHIVE: ArchivePicture[] = [
  {
    id: "rotor", width: 1194, height: 893, full: true, tone: "ink", test: /encrypt|cipher|cryptograph|post-quantum/i,
    what: { en: "The wheels of an Enigma, the German cipher machine, taken apart. They turned at every key press and changed the code.", fr: "Les rotors d'une Enigma, la machine à chiffrer allemande, démontés. Ils tournaient à chaque touche et changeaient le code." },
    alt: { en: "The toothed and wired wheels of an Enigma machine, side by side on a shaft", fr: "Les roues dentées et câblées d'une machine Enigma, alignées sur un axe" },
    credit: "National Cryptologic Museum, photo Daderot, CC0",
  },
  {
    id: "enigma", width: 900, height: 754, full: false, tone: "lake", test: /encrypt|cipher|cryptograph|post-quantum/i,
    what: { en: "Enigma, the German cipher machine of the Second World War. The code was broken all the same.", fr: "Enigma, la machine à chiffrer allemande de la Seconde Guerre mondiale. Son code a quand même été percé." },
    alt: { en: "A black Enigma machine in its wooden case, with round keys and lettered windows", fr: "Une machine Enigma noire dans son coffret de bois, avec des touches rondes et des lettres à voyants" },
    credit: "National Cryptologic Museum, photo Daderot, CC0",
  },
  {
    id: "launch", width: 1228, height: 890, full: true, tone: "ink", test: /\b(SpaceX|Starlink)\b/i, own: true,
    what: { en: "A SpaceX Falcon 9 takes Starlink satellites up from Cape Canaveral, 19 May 2023.", fr: "Une fusée Falcon 9 de SpaceX emporte des satellites Starlink depuis cap Canaveral, le 19 mai 2023." },
    alt: { en: "The path of a rocket drawn as one long arc of light across a night sky over water", fr: "La trajectoire d'une fusée, un long arc de lumière dans le ciel de nuit au-dessus de l'eau" },
    credit: "Charles & Maggie Boyer, CC0",
  },
  {
    id: "dial", width: 586, height: 586, full: false, tone: "rose", test: /\b(smart)?phones?\b/i,
    what: { en: "A British Post Office telephone dial. One finger, one number at a time.", fr: "Un cadran téléphonique de la poste britannique. Un doigt, un chiffre à la fois." },
    alt: { en: "A round metal telephone dial with red numbers and black letters", fr: "Un cadran de téléphone rond en métal, avec des chiffres rouges et des lettres noires" },
    credit: "Telephone Museum, Waltham, photo Daderot, CC0",
  },
  {
    id: "cards", width: 900, height: 482, full: false, tone: "pine", test: /\bsearch\b/i,
    what: { en: "Search, when it came in a drawer: copyright cards at the Library of Congress.", fr: "La recherche, quand elle tenait dans un tiroir : des fiches de droits d'auteur à la Bibliothèque du Congrès." },
    alt: { en: "A long card catalogue drawer packed with typed paper cards", fr: "Un long tiroir de fichier rempli de fiches en papier dactylographiées" },
    credit: "Photo Michael Holley, public domain",
  },
  {
    id: "waltz", width: 760, height: 760, full: false, tone: "plum", test: /\b(animat\w+|films?|movies?)\b/i,
    what: { en: "Eadweard Muybridge's picture disc, 1893. Spin it and the couple waltzes.", fr: "Le disque d'images d'Eadweard Muybridge, 1893. Faites-le tourner et le couple valse." },
    alt: { en: "A paper disc with thirteen drawings of a couple dancing, set in a ring", fr: "Un disque de papier avec treize dessins d'un couple qui danse, disposés en cercle" },
    credit: "Library of Congress, public domain",
  },
  {
    id: "balloon", width: 700, height: 956, full: false, tone: "sky", test: /\b(helium|balloons?)\b/i,
    what: { en: "The Montgolfier brothers' balloon, 1783. It flew on hot air, not helium.", fr: "Le ballon des frères Montgolfier, 1783. Il volait à l'air chaud, pas à l'hélium." },
    alt: { en: "An engraving of a richly decorated hot-air balloon", fr: "Gravure d'un ballon à air chaud richement décoré" },
    credit: "Old engraving, public domain",
  },
  {
    id: "core", width: 1000, height: 644, full: true, tone: "sun", test: /\b(chips?|semiconductors?|memory)\b/i,
    what: { en: "Computer memory from the 1960s, woven by hand. Each small ring holds a one or a zero.", fr: "De la mémoire d'ordinateur des années 1960, tissée à la main. Chaque petit anneau vaut un ou zéro." },
    alt: { en: "Close view of fine wires threaded through rows of tiny black rings", fr: "Gros plan de fils fins passés dans des rangées de petits anneaux noirs" },
    credit: "Steve Jurvetson, CC BY 2.0",
  },
  {
    id: "ticker", width: 640, height: 813, full: false, tone: "mint", test: /\b(stock (price|market)s?|stocks|investors|IPO|Wall Street)\b/i,
    what: { en: "Thomas Edison's stock ticker, 1873. Prices came out on a strip of paper.", fr: "Le téléscripteur boursier de Thomas Edison, 1873. Les cours sortaient sur une bande de papier." },
    alt: { en: "A brass printing machine under a glass dome, on a black base with a ring of keys", fr: "Une machine à imprimer en laiton sous une cloche de verre, sur un socle noir entouré de touches" },
    credit: "Smithsonian, photo Jaclyn Nash, public domain",
  },
];

export const archiveSrc = (p: ArchivePicture) => `/img/archive/${p.id}.webp`;
const LABEL = { en: "From the archive", fr: "Tiré des archives" };
/** Every archive picture says so first. A photo of the story's own subject says "Photo". */
export const archiveLabel = (p: ArchivePicture, l: "en" | "fr") => (p.own ? "Photo" : LABEL[l]);

type Told = Pick<NewsroomSummary, "id" | "createdAt"> & { en: { headline: string } };
/** The first picture in the archive that fits the story, if any. */
export const archiveFor = (s: Told, used: Set<string> = new Set()): ArchivePicture | null => ARCHIVE.find(p => !used.has(p.id) && p.test.test(s.en.headline)) ?? null;

export type Pair<S> = { story: S; picture: ArchivePicture };
const DAYS = 16 * 86_400_000;
/** The picture page: the newest story for each picture, no picture and no story twice. Two or fewer make no page. */
export function pairsFor<S extends Told>(items: S[], usedPictures: string[] = [], max = 7): Pair<S>[] {
  if (!items.length) return [];
  const used = new Set(usedPictures), now = Date.parse(items[0].createdAt), out: Pair<S>[] = [];
  for (const story of items) {
    if (out.length === max || now - Date.parse(story.createdAt) > DAYS) break;
    const picture = archiveFor(story, used);
    if (picture) { used.add(picture.id); out.push({ story, picture }); }
  }
  // Six make three rows of two, seven make two, three and two: never one alone in a row.
  if (out.length < 3) return [];
  // The place on the left at the top is the widest: a photo of the story's own subject goes there, else any photo.
  const own = out.findIndex(p => p.picture.own), wide = own >= 0 ? own : out.findIndex(p => p.picture.full);
  return wide > 0 ? [out[wide], ...out.slice(0, wide), ...out.slice(wide + 1)] : out;
}
