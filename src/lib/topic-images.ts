/**
 * Topic photos for the 88 seconds reel (owner, 19 Dec 2026: "88 seconds looks bland, no images;
 * use real images or realistic topic images, never people").
 *
 * A small library of real photographs from Wikimedia Commons, each free to reuse under the
 * licence named here (CC0, public domain, CC BY or CC BY-SA), cropped to 16:9 and served from
 * /img/topics/<id>.jpg. None shows an identifiable person. A slide with no video of ours and no
 * publisher photo we may use gets the photo whose keywords best match its headline and text,
 * else its desk's default; the credit line under the picture names the photographer and licence.
 *
 * To add a photo: pick one with no people on Commons, save it as 1280x720 JPEG in
 * public/img/topics/, with WebP copies 960 and 480 pixels wide beside it (<id>-960.webp,
 * <id>-480.webp), and add an entry below with its exact credit.
 *
 * Pure module: safe on the server and in the browser.
 */
import type { DeskId } from "./desks";
import { NEWSROOM_RAW, type StoryArt } from "./newsroom-types";

export type TopicImage = {
  id: string;
  /** Matched against the headline and text, case-insensitive, on word starts. */
  words: string[];
  /** Short description of the picture, for screen readers. */
  alt: string;
  /** The photographer or author, as Commons gives it. */
  author: string;
  license: string;
  licenseUrl: string;
  /** The file's page on Wikimedia Commons. */
  page: string;
  /** The story's own photo or picture, kept in the newsroom's store. */
  art?: StoryArt;
};

/** The story's own photo, in the place of one from the library. */
export const artImage = (id: string, a: StoryArt): TopicImage => ({ id: `art-${id}`, words: [], alt: a.alt.en, author: a.author, license: a.license, licenseUrl: a.licenseUrl, page: a.page, art: a });
export const imageAlt = (t: TopicImage, locale: "en" | "fr") => t.art?.alt[locale] ?? t.alt;
/** A picture we made for the story, not a photo. */
export const isOurs = (t: TopicImage) => !!t.art && !t.license;
export const OURS_CREDIT = { en: "Picture: AI Broadsheet, made in code with the help of AI", fr: "Image : AI Broadsheet, réalisée en code avec l'aide de l'IA" } as const;
/** The credit as one line of text, where it can't carry links. */
export const creditLine = (t: TopicImage, locale: "en" | "fr") => (isOurs(t) ? OURS_CREDIT[locale] : `${locale === "fr" ? "Photo d'illustration :" : "Illustrative photo:"} ${t.author}, ${t.license}`);

const C = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
const BY2 = ["CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/"] as const;
const BY3 = ["CC BY 3.0", "https://creativecommons.org/licenses/by/3.0/"] as const;
const BY4 = ["CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"] as const;
const SA2 = ["CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0/"] as const;
const SA3 = ["CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/"] as const;
const SA4 = ["CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"] as const;
const CC0 = ["CC0", "https://creativecommons.org/publicdomain/zero/1.0/"] as const;
const PD = ["Public domain", "https://commons.wikimedia.org/wiki/Commons:Licensing"] as const;

const img = (
  id: string,
  words: string,
  alt: string,
  author: string,
  [license, licenseUrl]: readonly [string, string],
  file: string,
): TopicImage => ({ id, words: words.split(","), alt, author, license, licenseUrl, page: C(file) });

/** Order matters on ties: earlier, more specific entries win. */
export const TOPIC_IMAGES: TopicImage[] = [
  img(
    "parliament",
    "parliament,ottawa,federal,minister,ministry,government of canada,house of commons,senate",
    "The Centre Block of Parliament Hill in Ottawa",
    "Wladyslaw",
    SA3,
    "Ottawa_-_ON_-_Parlamentsgebäude_(Centre_Block).jpg",
  ),
  img(
    "toronto",
    "toronto,ontario,waterloo,vector institute",
    "Toronto skyline at sunset",
    "Jchmrt",
    SA4,
    "Sunset_Toronto_Skyline_Panorama_from_Snake_Island.jpg",
  ),
  img(
    "montreal",
    "montreal,montréal,quebec,québec,mila",
    "Montreal at night",
    "Paolostefano1412",
    SA3,
    "Montreal_night_view.jpg",
  ),
  img(
    "eu",
    "european,europe,eu,brussels,ai act,commission",
    "The Berlaymont building in Brussels, seat of the European Commission",
    "EmDee",
    SA4,
    "Belgique_-_Bruxelles_-_Schuman_-_Berlaymont_-_01.jpg",
  ),
  img(
    "law",
    "court,lawsuit,rules,policy,policies,regulation,regulations,guidelines,sue,sued,judge,ruling,settle,settlement,ftc,regulator,fine,fined,law,legal,copyright",
    "A judge's gavel",
    "Blogtrepreneur",
    BY2,
    "Legal_Gavel_(27571702173).jpg",
  ),
  img(
    "car",
    "self-driving,driverless,autonomous vehicle,robotaxi,waymo,tesla,zoox,car,cars,vehicle",
    "A Waymo self-driving car in San Francisco",
    "Dllu",
    BY4,
    "Waymo_Jaguar_I-Pace_in_San_Francisco_2023_dllu.jpg",
  ),
  img(
    "drone",
    "drone,drones,uav,quadcopter",
    "A small drone in flight",
    "Iswoar",
    SA4,
    "A_drone_DJI_Mavic_2_Pro_flying.jpg",
  ),
  img(
    "humanoid",
    "humanoid,humanoids,figure ai,optimus,unitree,1x,household robot,home robot",
    "A small humanoid robot",
    "Kartverket",
    BY2,
    "UBTECH_Alpha_1PRO_Humanoid_Robot_-_hack4no_2016.jpg",
  ),
  img(
    "factory",
    "factory,factories,manufactur*,industrial,assembly,warehouse,logistics,robot arm,robotic arm,automation",
    "Industrial robot arms on an assembly line",
    "Mixabest",
    SA3,
    "KUKA_Industrial_Robots_IR.jpg",
  ),
  img(
    "toyrobot",
    "toy,toys,kids,children,child,teen,teens,minor,minors,parent,parents",
    "A hydraulic toy robot arm",
    "Scoid",
    SA4,
    "Side_view_of_a_hydraulic_toy_robot_arm.jpg",
  ),
  img(
    "classroom",
    "school,schools,student,students,classroom,teacher,teachers,education,university,universities,college,campus",
    "Rows of empty desks in a lecture hall",
    "Paul The Writer",
    CC0,
    "Rows_of_Desks_in_Lecture_Theatre.jpg",
  ),
  img(
    "mri",
    "hospital,hospitals,medical,medicine,patient,patients,clinic,radiolog*,scan,cancer,diagnos*",
    "An MRI scanner in an empty room",
    "Walter Davies",
    SA4,
    "An_MRI_scanner.JPG",
  ),
  img(
    "stethoscope",
    "health,doctor,doctors,nurse,mental health,therapy,wellbeing",
    "A stethoscope",
    "Jacek Halicki",
    SA4,
    "2023_Stetoskop.jpg",
  ),
  img(
    "gpu",
    "nvidia,gpu,gpus,graphics card,amd,cuda,blackwell",
    "An Nvidia graphics chip on its circuit board",
    "Diego3336",
    BY2,
    "NVidia_G71_GPU.jpg",
  ),
  img(
    "wafer",
    "chip,chips,semiconductor,semiconductors,tsmc,intel,wafer,foundry,fab",
    "A silicon wafer catching the light",
    "Windell Oskay",
    BY2,
    "Wafer_-_2.jpg",
  ),
  img(
    "datacentre",
    "data centre,data center,data centres,data centers,datacenter,compute,computing,server,servers,cloud,supercomputer,stargate",
    "Rows of server racks in a data centre",
    "PiDatacenters",
    SA4,
    "Racks_Amravati_Data_Center.jpg",
  ),
  img(
    "grid",
    "energy,power,electricity,grid,utility,utilities,nuclear,gas,megawatt,gigawatt,power bill",
    "High-voltage power lines at sunset",
    "Σ64",
    BY3,
    "Kashima_Power_Line_05.jpg",
  ),
  img(
    "wind",
    "climate,emission,emissions,renewable,carbon,green,sustainab*,water",
    "Wind turbines along a dike",
    "Denkrahm",
    BY4,
    "Afsluitdijk_-_wind_turbines.jpg",
  ),
  img(
    "lock",
    "security,cyber,cyberattack,hack,hacker,hackers,breach,ransomware,malware,password,scam,scams,fraud,phishing",
    "A padlock and chain",
    "Lacz02",
    SA4,
    "Padlock_with_chain.jpg",
  ),
  img(
    "cctv",
    "surveillance,facial recognition,face recognition,biometric,camera,cameras,police,tracking,privacy,spy",
    "Street surveillance cameras on a pole",
    "Pseudoautochiria",
    CC0,
    "Denny_&_Broad_SPD_Camera.jpg",
  ),
  img(
    "markets",
    "stock,stocks,shares,market,markets,investor,investors,ipo,valuation,billion,funding,raise,raises,raised,bubble,revenue,earnings",
    "An electronic stock board",
    "nappa",
    BY2,
    "Electronic_stock_board_in_Yaesu,_Tokyo_2007.jpg",
  ),
  img(
    "library",
    "book,books,author,authors,publisher,publishers,writer,writers,library,libraries,wikipedia,wikimedia",
    "Library bookshelves",
    "Guywelch2000",
    BY4,
    "Bookshelves_Suzzallo_Allen_Library_University_of_Washington_Seattle_Washington_2026.jpg",
  ),
  img(
    "newspapers",
    "news,newspaper,newspapers,journalism,journalist,journalists,media,press,publishing",
    "A stack of newspapers",
    "African Studies Centre Leiden",
    SA4,
    "ASC_Leiden_-_Library_-_South_African_newspaper_stack_of_Die_Burger_-_2012.jpg",
  ),
  img(
    "studio",
    "music,musician,musicians,song,songs,singer,suno,udio,spotify,audio,voice,voices,podcast",
    "A music studio mixing console",
    "Dayron Villaverde",
    CC0,
    "Recording_studio_console_for_DAW_work_(2016-03-23_15.01.29_by_DayronV_@pixabay_1290087).jpg",
  ),
  img(
    "filmcamera",
    "film,films,movie,movies,hollywood,cinema,video,videos,sora,veo,actor,actors,studio",
    "A cinema camera on set",
    "samsebeskazal",
    SA2,
    "Filming_The_Knick_130.jpg",
  ),
  img(
    "game",
    "game,games,gaming,gamer,gamers,xbox,playstation,nintendo,esports",
    "A video game controller",
    "Evan-Amos",
    PD,
    "Nintendo-Switch-Pro-Controller-FL.jpg",
  ),
  img(
    "earth",
    "space,satellite,satellites,orbit,nasa,rocket,spacex,weather,earth,forecast",
    "A satellite orbit around the Earth",
    "NASA Scientific Visualization Studio",
    PD,
    "NISAR_satellite_orbit_(SVS5615_-_2415).jpg",
  ),
  img(
    "math",
    "math,maths,mathematics,mathematician,proof,proofs,theorem,equation,physics,science,scientist,scientists,research,researchers,study,paper,papers",
    "Formulas on an old blackboard",
    "Roman Mager",
    CC0,
    "Formulas_on_an_old_blackboard_(Unsplash).jpg",
  ),
  img(
    "phone",
    "phone,phones,smartphone,iphone,android,app,apps,app store,mobile,siri,alexa",
    "A hand holding a smartphone",
    "Elexfedi",
    SA4,
    "Fediverse_smartphone_apps_(photo_by_Elena_Rossini).jpg",
  ),
  img(
    "code",
    "code,coding,coder,developer,developers,programming,programmer,software,open source,open-source,github,codex,claude code,cursor,api",
    "Code on a screen",
    "Sai Kiran Anagani",
    CC0,
    "CSS_code_on_a_screen_(Unsplash).jpg",
  ),
  img(
    "fiber",
    "internet,network,networks,broadband,telecom,5g,cable,cables,bandwidth",
    "Fibre-optic cable bundles",
    "Syced",
    CC0,
    "Fujikura_optic_fiber_at_Science_Museum.jpg",
  ),
  img(
    "office",
    "job,jobs,work,worker,workers,workplace,employee,employees,employer,hiring,hire,layoff,layoffs,career,careers,office,résumé,resume,recruit",
    "An empty open-plan office",
    "Influence Media",
    BY4,
    "C4DI_interior_coworking_space_2025.jpg",
  ),
  img(
    "laptop",
    "laptop,laptops,pc,computer,computers,mac,macbook,windows,copilot,browser,chrome,desktop,agent,agents",
    "A laptop on a desk",
    "Jon Konrath",
    BY2,
    "Anchorage_laptop_and_cola_on_desk_(41893905942).jpg",
  ),
  img(
    "keyboard",
    "chatbot,chatbots,chatgpt,gemini,claude,grok,llama,prompt,prompts,search,google",
    "Close-up of a laptop keyboard",
    "Bike756",
    PD,
    "Close_up_of_IBM_Laptop_Keyboard.JPG",
  ),
  img(
    "circuit",
    "hardware,device,devices,gadget,gadgets,wearable,glasses,electronics,sensor,sensors",
    "A green printed circuit board",
    "Peter Shanks",
    BY2,
    "Green_circuit_board_II_(2389301870).jpg",
  ),
  img(
    "city",
    "city,cities,smart city,urban,municipal,transit",
    "A city hall lit up at night, seen from the air",
    "SmartDrones Aarhus",
    CC0,
    "Aarhus_City_Hall_illuminated_by_green_lights_in_2021.jpg",
  ),
  img(
    "network",
    "model,models,neural,openai,anthropic,deepmind,llm,llms,training,benchmark,reasoning,agi,superintelligence",
    "An illustration of a neural network over a chip",
    "mikemacmarketing",
    BY2,
    "Artificial_Neural_Network_with_Chip.jpg",
  ),
];

/** Each desk's picture when nothing in the text matches. */
const DESK_DEFAULT: Record<DeskId, string> = {
  canada: "parliament",
  ai: "network",
  robotics: "factory",
  tech: "circuit",
  people: "office",
};

export const topicImageUrl = (t: TopicImage) => `/img/topics/${t.id}.jpg`;
/** The same photo as WebP, 960 or 480 pixels wide: 5 to 100 KB instead of up to 255 KB. */
export const topicPhotoUrl = (t: TopicImage, width: 960 | 480) => (t.art ? `${NEWSROOM_RAW}/${(width === 960 ? t.art.file : t.art.small).replace(/^\/+/, "")}` : `/img/topics/${t.id}-${width}.webp`);

const norm = (s: string) =>
  ` ${s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-]+/g, " ")} `;

/**
 * The best photo for a story: the most keyword hits in the headline (counted double) and text,
 * skipping photos already used in the same reel (`taken`) while another one still fits.
 */
export function topicImageFor(
  headline: string,
  text: string,
  desk: DeskId,
  taken: Set<string> = new Set(),
): TopicImage {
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
  const fallback = byId(DESK_DEFAULT[desk] ?? "network");
  if (!taken.has(fallback.id)) return fallback;
  // Every keyword match and the desk default are used: any photo not yet in the reel.
  return TOPIC_IMAGES.find((x) => !taken.has(x.id)) ?? fallback;
}
