/**
 * The picture beside a story. Owner, 26 Dec 2026, on a photo of a Toronto building beside a story
 * about OpenAI's Toronto office: "This photo is misleading! Never!" So a real photo runs only when it
 * shows the story's own subject (scripts/newsroom/photo.ts checks that) and its caption says what it is.
 * Every other story gets one of the still lifes below: we made them in code as 3D scenes, each stands
 * for a subject, and nobody can take one for a photo of the event. The 37 stock photos that were here
 * until that day are gone: a co-working space in Hull stood beside a story about OpenAI's staff, and a
 * data centre in India beside one about data centres in Canada.
 *
 * To add one: a 3D scene of one plain object on one colour, no faces, no logos, no lettering, saved as
 * public/img/scenes/<id>-960.webp and <id>-480.webp, and an entry here.
 *
 * Pure module: safe on the server and in the browser.
 */
import type { DeskId } from "./desks";
import { NEWSROOM_RAW, type StoryArt } from "./newsroom-types";

export type TopicImage = {
  id: string;
  /** Matched against the headline and text, case-insensitive, on word starts. */
  words: string[];
  /** What the picture shows, for screen readers and photo captions. */
  alt: { en: string; fr: string };
  /** The story's own photo or picture, kept in the newsroom's store. */
  art?: StoryArt;
};

/** The story's own photo or picture, in the place of one from the library. */
export const artImage = (id: string, a: StoryArt): TopicImage => ({ id: `art-${id}`, words: [], alt: a.alt, art: a });
export const imageAlt = (t: TopicImage, locale: "en" | "fr") => t.alt[locale];
/** A real photo, with its credit. Everything else is an illustration of ours. */
export const photoOf = (t: TopicImage): StoryArt | null => (t.art?.license ? t.art : null);
export const OURS_CREDIT = { en: "Illustration: AI Broadsheet, made in code with the help of AI", fr: "Illustration : AI Broadsheet, réalisée en code avec l'aide de l'IA" } as const;
/** A photo's caption says what it shows, so nobody has to guess. */
export const photoCaption = (a: StoryArt, locale: "en" | "fr") => `${locale === "fr" ? "Photo :" : "Photo:"} ${a.alt[locale].replace(/\.$/, "")}.`;
/** Caption and credit as one line of text, where it can't carry links. */
export const creditLine = (t: TopicImage, locale: "en" | "fr") => { const a = photoOf(t); return a ? `${photoCaption(a, locale)} ${a.author}, ${a.license}` : OURS_CREDIT[locale]; };

const scene = (id: string, words: string, en: string, fr: string): TopicImage => ({ id, words: words.split(","), alt: { en, fr } });

/** Order matters on ties: earlier, more specific entries win. */
export const TOPIC_IMAGES: TopicImage[] = [
  scene("law", "court,courts,lawsuit,lawsuits,sue,sued,sues,judge,judges,ruling,settle,settlement,tribunal,copyright,antitrust,fine,fined,trial,legal",
    "A yellow balance weighs a white cube against a red ball", "Une balance jaune pèse un cube blanc et une boule rouge"),
  scene("rules", "parliament,ottawa,federal,minister,ministry,government,government of canada,senate,congress,european,europe,eu,brussels,ai act,commission,rules,policy,policies,regulation,regulations,regulator,guidelines,law,laws,agency,bill",
    "A rubber stamp above a blank page with one red mark", "Un tampon au-dessus d'une page vide portant une marque rouge"),
  scene("robot", "robot,robots,robotic,robotics,humanoid,humanoids,self-driving,driverless,robotaxi,waymo,vehicle,vehicles,car,cars,drone,drones,factory,factories,manufactur*,industrial,warehouse,automation",
    "A yellow mechanical gripper holds an egg", "Une pince mécanique jaune tient un œuf"),
  scene("health", "health,hospital,hospitals,medical,medicine,patient,patients,clinic,doctor,doctors,nurse,therapy,wellbeing,radiolog*,scan,cancer,diagnos*,gene",
    "A red stethoscope on a pale table", "Un stéthoscope rouge sur une table claire"),
  scene("chip", "chip,chips,nvidia,gpu,gpus,amd,cuda,semiconductor,semiconductors,tsmc,intel,wafer,foundry,hardware,device,devices,gadget,gadgets,wearable,electronics,sensor,sensors,quantum,photonics",
    "A black computer chip stands on brass legs", "Une puce noire debout sur des pattes de laiton"),
  scene("energy", "data centre,data center,data centres,data centers,energy,power,electricity,grid,utility,utilities,nuclear,megawatt,gigawatt,climate,emission,emissions,carbon,water,cloud,server,servers,supercomputer,compute",
    "A light bulb glows at the end of a long red cable", "Une ampoule brille au bout d'un long câble rouge"),
  scene("security", "security,cyber,cyberattack,hack,hacker,hackers,breach,ransomware,malware,password,scam,scams,fraud,phishing,surveillance,facial recognition,biometric,camera,cameras,police,tracking,privacy,spy,safety",
    "A shut brass padlock with a steel shackle", "Un cadenas de laiton fermé"),
  scene("money", "stock,stocks,shares,market,markets,investor,investors,ipo,valuation,billion,million,funding,raise,raises,raised,bubble,revenue,earnings,price,prices,buys,acquire,acquires,purchase,deal",
    "Four stacks of coins, each taller than the last", "Quatre piles de pièces, de plus en plus hautes"),
  scene("school", "school,schools,student,students,classroom,teacher,teachers,education,university,universities,college,campus,course,kids,children,child,teen,teens,parent,parents,learn,learning",
    "A giant yellow pencil draws a wavy line", "Un crayon jaune géant trace une ligne ondulée"),
  scene("culture", "music,musician,musicians,song,songs,singer,suno,udio,spotify,podcast,film,films,movie,movies,hollywood,cinema,video,videos,sora,veo,actor,actors,book,books,author,authors,publisher,publishers,writer,writers,library,news,newspaper,journalism,journalist,journalists,media,game,games,gaming",
    "A pile of coloured books wears black headphones", "Une pile de livres colorés porte un casque noir"),
  scene("work", "job,jobs,work,worker,workers,workplace,employee,employees,employer,hiring,hire,layoff,layoffs,career,careers,office,resume,recruit,staff,union,booth,company,companies,business,businesses,firm,firms",
    "A blue mug beside a blank work badge on a red cord", "Une tasse bleue près d'un badge vierge au bout d'un cordon rouge"),
  scene("research", "research,researcher,researchers,study,paper,papers,science,scientist,scientists,math,maths,mathematics,proof,theorem,physics,survey,benchmark,experiment,test,tests,finds",
    "A glass flask of red liquid between two small tubes", "Une fiole de liquide rouge entre deux petites éprouvettes"),
  scene("code", "code,coding,coder,developer,developers,programming,programmer,software,open source,open-source,github,codex,claude code,cursor,api,language",
    "One big white keyboard key with a red return arrow", "Une grosse touche blanche avec une flèche de retour rouge"),
  scene("apps", "phone,phones,smartphone,iphone,android,app,apps,app store,mobile,apple,browser,chrome,windows,laptop,computer,search",
    "A phone with coloured tiles; one has dropped to the floor", "Un téléphone aux tuiles colorées, dont une est tombée"),
  scene("agent", "agent,agents,assistant,assistants,copilot,autonomous,automate,automates,task,tasks",
    "A white computer mouse with a brass wind-up key", "Une souris blanche avec une clé de remontage en laiton"),
  scene("chat", "chatbot,chatbots,chatgpt,gemini,claude,grok,voice,voices,talk,talking,talks,siri,alexa,conversation,companion,friend,prompt,prompts",
    "Two tin cans joined by a string, a toy telephone", "Deux boîtes de conserve reliées par une ficelle, un téléphone pour jouer"),
  scene("model", "model,models,neural,openai,anthropic,deepmind,llm,llms,training,reasoning,agi,superintelligence,llama,qwen",
    "A tall, slightly crooked tower of coloured blocks", "Une haute tour de cubes colorés, un peu de travers"),
];

/** Each desk's picture when nothing in the text matches. */
const DESK_DEFAULT: Record<DeskId, string> = { canada: "rules", ai: "model", robotics: "robot", tech: "chip", people: "work" };

/** WebP, 960 or 480 pixels wide. */
export const topicPhotoUrl = (t: TopicImage, width: 960 | 480) => (t.art ? `${NEWSROOM_RAW}/${(width === 960 ? t.art.file : t.art.small).replace(/^\/+/, "")}` : `/img/scenes/${t.id}-${width}.webp`);

const norm = (s: string) =>
  ` ${s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-]+/g, " ")} `;

/**
 * The picture that fits a story best: the most keyword hits in the headline (counted double) and text,
 * skipping pictures already used in the same reel (`taken`) while another one still fits.
 */
export function topicImageFor(
  headline: string,
  text: string,
  desk: DeskId,
  taken: Set<string> = new Set(),
  /** The page designer's own pick for this story. */
  pick?: string,
): TopicImage {
  const chosen = pick && !taken.has(pick) ? TOPIC_IMAGES.find((x) => x.id === pick) : undefined;
  if (chosen) return chosen;
  const h = norm(headline);
  const t = norm(text);
  const hits = (hay: string, w: string) => {
    const stem = w.endsWith("*");
    const k = norm(stem ? w.slice(0, -1) : w).trim();
    return hay.includes(` ${k}${stem ? "" : " "}`) || (!stem && hay.includes(` ${k}s `)) ? 1 : 0;
  };
  let best: TopicImage | null = null;
  let bestScore = 0;
  for (const im of TOPIC_IMAGES) {
    if (taken.has(im.id)) continue;
    const score = im.words.reduce((n, w) => n + 2 * hits(h, w) + hits(t, w), 0);
    if (score > bestScore) {
      best = im;
      bestScore = score;
    }
  }
  if (best) return best;
  const byId = (id: string) => TOPIC_IMAGES.find((x) => x.id === id)!;
  const fallback = byId(DESK_DEFAULT[desk] ?? "model");
  if (!taken.has(fallback.id)) return fallback;
  // Every keyword match and the desk default are used: any picture not yet in the reel.
  return TOPIC_IMAGES.find((x) => !taken.has(x.id)) ?? fallback;
}
