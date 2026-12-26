/**
 * Free, public RSS/Atom feeds used by the AI news desk.
 * We only store and show: headline, a short summary, the source name,
 * the publish time, a link back to the original, and the publisher's own
 * photo (with credit). Full articles always stay on the publisher's site.
 *
 * Every feed below was checked on 2026-10-06 (company press rooms on 2026-12-26); the live state of
 * each one is shown on the About page under "Desk status".
 * To add a source: append an entry. A feed that fails never blocks the rest.
 */

export type Region = "canada" | "world";
/** Topic desks, modelled on how trade publications organise AI coverage. */
export type Topic =
  | "agents" | "applications" | "immersive" | "data" | "infrastructure" | "research"
  | "people" | "responsible" | "policy" | "business" | "sustainability" | "robotics" | "health"
  | "tech" | "society";
/** "beat" = a specialist newsroom (VR, robotics, data centres): shown on its topic desk; on the front page only when the story is about AI. */
export type Kind = "news" | "gov" | "lab" | "analysis" | "trending" | "beat";
export type Level = "federal" | "provincial" | "municipal";

export type NewsSource = {
  id: string;
  name: string;
  url: string;
  /** Publisher home page, shown on the About page. */
  home: string;
  region: Region;
  lang: "en" | "fr";
  kind: Kind;
  /** General feeds (not AI-only) are filtered down to AI stories. */
  aiOnly: boolean;
  /** Government level, for government feeds. */
  level?: Level;
  /** Official releases from the Minister of AI and Digital Innovation. */
  minister?: boolean;
  /** Feeds that rarely change are re-checked every 30 minutes instead of every 8. */
  slow?: boolean;
  /** How to read the source. Defaults to RSS/Atom. */
  format?: "rss" | "anthropic-html" | "links-html" | "hn" | "hf-papers";
  /** For "links-html": the site origin, a regex for post paths, and where the date is. */
  links?: { origin: string; path: string; date: "text" | "id-yymmdd" };
  /** Rewrite links from a CMS origin to the public site: [from, to]. */
  linkRewrite?: [string, string];
  /** Specialist newsroom: every item is kept and filed under this topic desk. */
  beat?: Topic;
  /** A press-release wire: anyone can pay to be on it, so the newsroom reads it after the labs, companies and governments. */
  wire?: boolean;
  /** For labs and wires: hours between two newsroom pieces built from this source alone (pick.ts, LONE_OUTLET_HOURS when not set). */
  restHours?: number;
};

const GC_NEWS = "https://api.io.canada.ca/io-server/gc/news";
const GC_Q = "sort=publishedDate&orderBy=desc&format=atom&atomtitle=x";

// Order matters on a cold start: feeds higher in the list are fetched first.
export const NEWS_SOURCES: NewsSource[] = [
  // ── Government of Canada: the AI minister and federal announcements ──────
  { id: "min-en", name: "Minister of AI and Digital Innovation", url: `${GC_NEWS}/en/v2?minister=honevansolomon&pick=40&${GC_Q}`, home: "https://www.canada.ca/en/innovation-science-economic-development.html", region: "canada", lang: "en", kind: "gov", aiOnly: true, level: "federal", minister: true },
  { id: "min-fr", name: "Ministre de l'IA et de l'Innovation numérique", url: `${GC_NEWS}/fr/v2?minister=honevansolomon&pick=40&${GC_Q}`, home: "https://www.canada.ca/fr/innovation-sciences-developpement-economique.html", region: "canada", lang: "fr", kind: "gov", aiOnly: true, level: "federal", minister: true },
  { id: "gc-en", name: "Government of Canada", url: `${GC_NEWS}/en/v2?pick=100&${GC_Q}`, home: "https://www.canada.ca/en/news.html", region: "canada", lang: "en", kind: "gov", aiOnly: false, level: "federal" },
  { id: "gc-fr", name: "Gouvernement du Canada", url: `${GC_NEWS}/fr/v2?pick=100&${GC_Q}`, home: "https://www.canada.ca/fr/nouvelles.html", region: "canada", lang: "fr", kind: "gov", aiOnly: false, level: "federal" },

  // ── Canadian newsrooms ──────────────────────────────────────────────────
  { id: "betakit", name: "BetaKit", url: "https://betakit.com/feed/", home: "https://betakit.com", region: "canada", lang: "en", kind: "news", aiOnly: false },
  { id: "globe-tech", name: "The Globe and Mail", url: "https://www.theglobeandmail.com/arc/outboundfeeds/rss/category/business/technology/", home: "https://www.theglobeandmail.com", region: "canada", lang: "en", kind: "news", aiOnly: false },
  { id: "cbc-tech", name: "CBC News", url: "https://www.cbc.ca/webfeed/rss/rss-technology", home: "https://www.cbc.ca/news/science", region: "canada", lang: "en", kind: "news", aiOnly: false },
  { id: "cbc-politics", name: "CBC News", url: "https://www.cbc.ca/webfeed/rss/rss-politics", home: "https://www.cbc.ca/news/politics", region: "canada", lang: "en", kind: "news", aiOnly: false },
  { id: "global-tech", name: "Global News", url: "https://globalnews.ca/tech/feed/", home: "https://globalnews.ca/tech/", region: "canada", lang: "en", kind: "news", aiOnly: false },
  { id: "lapresse", name: "La Presse", url: "https://www.lapresse.ca/affaires/techno/rss", home: "https://www.lapresse.ca/affaires/techno/", region: "canada", lang: "fr", kind: "news", aiOnly: false },
  { id: "rc-techno", name: "Radio-Canada", url: "https://ici.radio-canada.ca/info/rss/techno/en-continu", home: "https://ici.radio-canada.ca/techno", region: "canada", lang: "fr", kind: "news", aiOnly: false },

  // ── International newsrooms ─────────────────────────────────────────────
  { id: "techcrunch", name: "TechCrunch", url: "https://techcrunch.com/category/artificial-intelligence/feed/", home: "https://techcrunch.com/category/artificial-intelligence/", region: "world", lang: "en", kind: "news", aiOnly: true },
  { id: "verge", name: "The Verge", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", home: "https://www.theverge.com/ai-artificial-intelligence", region: "world", lang: "en", kind: "news", aiOnly: true },
  { id: "mittr", name: "MIT Technology Review", url: "https://www.technologyreview.com/topic/artificial-intelligence/feed", home: "https://www.technologyreview.com/topic/artificial-intelligence/", region: "world", lang: "en", kind: "news", aiOnly: true },
  { id: "wired", name: "Wired", url: "https://www.wired.com/feed/tag/ai/latest/rss", home: "https://www.wired.com/tag/artificial-intelligence/", region: "world", lang: "en", kind: "news", aiOnly: true },
  { id: "ars", name: "Ars Technica", url: "https://arstechnica.com/ai/feed/", home: "https://arstechnica.com/ai/", region: "world", lang: "en", kind: "news", aiOnly: true },
  { id: "ieee", name: "IEEE Spectrum", url: "https://spectrum.ieee.org/feeds/topic/artificial-intelligence.rss", home: "https://spectrum.ieee.org/topic/artificial-intelligence/", region: "world", lang: "en", kind: "news", aiOnly: true },
  { id: "decoder", name: "The Decoder", url: "https://the-decoder.com/feed/", home: "https://the-decoder.com", region: "world", lang: "en", kind: "news", aiOnly: true },

  // ── What the tech community is reading (popularity signals) ────────────
  { id: "hn", name: "Hacker News", url: "https://hn.algolia.com/api/v1/search_by_date?query=AI&tags=story&hitsPerPage=40", home: "https://news.ycombinator.com", region: "world", lang: "en", kind: "trending", aiOnly: true, format: "hn" },
  { id: "hf-papers", name: "Hugging Face Papers", url: "https://huggingface.co/api/daily_papers?limit=30", home: "https://huggingface.co/papers", region: "world", lang: "en", kind: "trending", aiOnly: true, format: "hf-papers", slow: true },

  // ── AI labs and company blogs ───────────────────────────────────────────
  { id: "anthropic", name: "Anthropic", url: "https://www.anthropic.com/news", home: "https://www.anthropic.com/news", region: "world", lang: "en", kind: "lab", aiOnly: true, format: "anthropic-html" },
  { id: "openai", name: "OpenAI", url: "https://openai.com/news/rss.xml", home: "https://openai.com/news/", region: "world", lang: "en", kind: "lab", aiOnly: true },
  { id: "deepmind", name: "Google DeepMind", url: "https://deepmind.google/blog/feed", home: "https://deepmind.google/discover/blog/", region: "world", lang: "en", kind: "lab", aiOnly: true },
  { id: "google-ai", name: "Google AI", url: "https://blog.google/technology/ai/rss/", home: "https://blog.google/technology/ai/", region: "world", lang: "en", kind: "lab", aiOnly: true },
  // Labs and model makers without (or in addition to) the big newsrooms: their own announcements, first-hand.
  // Press-release wires (added 2026-11-16): companies and organizations publish these releases for media
  // to reuse, so the newsroom may read the release page itself (scripts/newsroom/fulltext.ts). The issuing
  // company is the announcing party; every claim is written in its name. The feeds carry teasers only.
  { id: "globenewswire-ai", name: "GlobeNewswire", url: "https://www.globenewswire.com/RssFeed/subjectcode/88-Artificial%20Intelligence/feedTitle/GlobeNewswire%20-%20Artificial%20Intelligence", home: "https://www.globenewswire.com", region: "world", lang: "en", kind: "lab", aiOnly: true, wire: true, restHours: 72 },
  { id: "newswire-ca", name: "Newswire.ca", url: "https://www.newswire.ca/rss/news-releases-list.rss", home: "https://www.newswire.ca", region: "canada", lang: "en", kind: "lab", aiOnly: false, wire: true, restHours: 72 },
  // Company press rooms (added 26 Dec 2026, owner's request: write from what companies publish themselves, not from
  // other outlets' reports). General rooms: only their AI items are kept. Terms: docs/feed-terms.md.
  { id: "nvidia", name: "NVIDIA", url: "https://nvidianews.nvidia.com/releases.xml", home: "https://nvidianews.nvidia.com", region: "world", lang: "en", kind: "lab", aiOnly: false, slow: true },
  { id: "apple-news", name: "Apple", url: "https://www.apple.com/newsroom/rss-feed.rss", home: "https://www.apple.com/newsroom/", region: "world", lang: "en", kind: "lab", aiOnly: false, slow: true },
  { id: "microsoft", name: "Microsoft", url: "https://news.microsoft.com/source/feed/", home: "https://news.microsoft.com/source/", region: "world", lang: "en", kind: "lab", aiOnly: false, slow: true },
  { id: "meta", name: "Meta", url: "https://about.fb.com/news/feed/", home: "https://about.fb.com/news/", region: "world", lang: "en", kind: "lab", aiOnly: false, slow: true },
  { id: "msr", name: "Microsoft Research", url: "https://www.microsoft.com/en-us/research/feed/", home: "https://www.microsoft.com/en-us/research/blog/", region: "world", lang: "en", kind: "lab", aiOnly: false, slow: true },
  { id: "apple-ml", name: "Apple Machine Learning Research", url: "https://machinelearning.apple.com/rss.xml", home: "https://machinelearning.apple.com/", region: "world", lang: "en", kind: "lab", aiOnly: true, slow: true },
  { id: "huggingface", name: "Hugging Face", url: "https://huggingface.co/blog/feed.xml", home: "https://huggingface.co/blog", region: "world", lang: "en", kind: "lab", aiOnly: true, restHours: 72 },

  // ── Specialist beats: immersive tech, robotics, data centres ───────────
  { id: "robotreport", name: "The Robot Report", url: "https://www.therobotreport.com/feed/", home: "https://www.therobotreport.com", region: "world", lang: "en", kind: "beat", aiOnly: false, beat: "robotics", slow: true },
  // Added 15 Nov 2026 for the Robotics and Tech desks (Rundown-style concept); not yet checked from the newsroom's network.
  { id: "ieee-robotics", name: "IEEE Spectrum", url: "https://spectrum.ieee.org/feeds/topic/robotics.rss", home: "https://spectrum.ieee.org/topic/robotics/", region: "world", lang: "en", kind: "beat", aiOnly: false, beat: "robotics", slow: true },
  { id: "tc-robotics", name: "TechCrunch", url: "https://techcrunch.com/category/robotics/feed/", home: "https://techcrunch.com/category/robotics/", region: "world", lang: "en", kind: "beat", aiOnly: false, beat: "robotics", slow: true },
  { id: "tc-hardware", name: "TechCrunch", url: "https://techcrunch.com/category/hardware/feed/", home: "https://techcrunch.com/category/hardware/", region: "world", lang: "en", kind: "beat", aiOnly: false, beat: "tech", slow: true },
  { id: "dcd", name: "DatacenterDynamics", url: "https://www.datacenterdynamics.com/en/rss/", home: "https://www.datacenterdynamics.com", region: "world", lang: "en", kind: "beat", aiOnly: false, beat: "infrastructure", slow: true },
  { id: "vector", name: "Vector Institute", url: "https://vectorinstitute.ai/feed/", home: "https://vectorinstitute.ai", region: "canada", lang: "en", kind: "lab", aiOnly: true, slow: true },

  // Added 2026-10-17 (owner's request): technology beyond AI, and psychology and society.
  { id: "verge-all", name: "The Verge", url: "https://www.theverge.com/rss/index.xml", home: "https://www.theverge.com", region: "world", lang: "en", kind: "beat", aiOnly: false, beat: "tech", slow: true },
  { id: "ars-all", name: "Ars Technica", url: "https://feeds.arstechnica.com/arstechnica/index", home: "https://arstechnica.com", region: "world", lang: "en", kind: "beat", aiOnly: false, beat: "tech", slow: true },
  { id: "psypost", name: "PsyPost", url: "https://www.psypost.org/feed/", home: "https://www.psypost.org", region: "world", lang: "en", kind: "beat", aiOnly: false, beat: "society", slow: true },
  { id: "conversation", name: "The Conversation", url: "https://theconversation.com/global/articles.atom", home: "https://theconversation.com", region: "world", lang: "en", kind: "beat", aiOnly: false, beat: "society", slow: true },
  { id: "pew", name: "Pew Research Center", url: "https://www.pewresearch.org/feed/", home: "https://www.pewresearch.org", region: "world", lang: "en", kind: "beat", aiOnly: false, beat: "society", slow: true },

  // ── Provincial and municipal governments (AI items only) ────────────────
  { id: "ontario", name: "Government of Ontario", url: "https://news.ontario.ca/opo/en/rss/news.rss", home: "https://news.ontario.ca", region: "canada", lang: "en", kind: "gov", aiOnly: false, level: "provincial", slow: true },
  { id: "bc-gov", name: "Government of B.C.", url: "https://news.gov.bc.ca/feed", home: "https://news.gov.bc.ca", region: "canada", lang: "en", kind: "gov", aiOnly: false, level: "provincial", slow: true },
  { id: "toronto", name: "City of Toronto", url: "https://www.toronto.ca/news/feed/", home: "https://www.toronto.ca/news/", region: "canada", lang: "en", kind: "gov", aiOnly: false, level: "municipal", slow: true },
  { id: "calgary", name: "City of Calgary", url: "https://newsroom.calgary.ca/feed/", home: "https://newsroom.calgary.ca", region: "canada", lang: "en", kind: "gov", aiOnly: false, level: "municipal", slow: true },
  // Added 2026-10-07 after testing each feed (see docs/feed-terms.md for terms of use).
  { id: "alberta", name: "Government of Alberta", url: "https://www.alberta.ca/NewsRoom/newsroom.cfm?numDaysBack=365&deptID=0", home: "https://www.alberta.ca/news", region: "canada", lang: "en", kind: "gov", aiOnly: false, level: "provincial", slow: true },
  { id: "quebec", name: "Gouvernement du Québec", url: "https://www.quebec.ca/fil-de-presse.rss", home: "https://www.quebec.ca/nouvelles", region: "canada", lang: "fr", kind: "gov", aiOnly: false, level: "provincial", slow: true },
  { id: "ottawa", name: "City of Ottawa", url: "https://ottawa.ca/en/news.rss", home: "https://ottawa.ca/en/news", region: "canada", lang: "en", kind: "gov", aiOnly: false, level: "municipal", slow: true },
  { id: "opc", name: "Office of the Privacy Commissioner of Canada", url: "https://www.priv.gc.ca/en/rss/news/", home: "https://www.priv.gc.ca/en/", region: "canada", lang: "en", kind: "gov", aiOnly: false, level: "federal", slow: true },
  // Added 29 Oct 2026 for the rights desk (now Human stakes); not yet checked from the newsroom's network.
  { id: "ploughshares", name: "Project Ploughshares", url: "https://ploughshares.ca/feed/", home: "https://ploughshares.ca", region: "canada", lang: "en", kind: "analysis", aiOnly: false, slow: true },
  { id: "citizenlab", name: "Citizen Lab", url: "https://citizenlab.ca/feed/", home: "https://citizenlab.ca", region: "canada", lang: "en", kind: "analysis", aiOnly: false, slow: true },
  { id: "canadabuys-ai", name: "CanadaBuys — AI tenders", url: "https://canadabuys.canada.ca/en/search-feed?words=%22artificial%20intelligence%22&status%5B87%5D=87", home: "https://canadabuys.canada.ca/en/tender-opportunities", region: "canada", lang: "en", kind: "gov", aiOnly: true, level: "federal", slow: true },

  // ── Local newsrooms (AI stories about cities and provinces) ─────────────
  { id: "cbc-toronto", name: "CBC Toronto", url: "https://www.cbc.ca/webfeed/rss/rss-canada-toronto", home: "https://www.cbc.ca/news/canada/toronto", region: "canada", lang: "en", kind: "news", aiOnly: false, slow: true },
  { id: "cbc-ottawa", name: "CBC Ottawa", url: "https://www.cbc.ca/webfeed/rss/rss-canada-ottawa", home: "https://www.cbc.ca/news/canada/ottawa", region: "canada", lang: "en", kind: "news", aiOnly: false, slow: true },
  { id: "cbc-montreal", name: "CBC Montreal", url: "https://www.cbc.ca/webfeed/rss/rss-canada-montreal", home: "https://www.cbc.ca/news/canada/montreal", region: "canada", lang: "en", kind: "news", aiOnly: false, slow: true },
  { id: "cbc-bc", name: "CBC British Columbia", url: "https://www.cbc.ca/webfeed/rss/rss-canada-britishcolumbia", home: "https://www.cbc.ca/news/canada/british-columbia", region: "canada", lang: "en", kind: "news", aiOnly: false, slow: true },

  // ── Analysis, newsletters and research writing ──────────────────────────
  { id: "the-batch", name: "The Batch", url: "https://charonhub.deeplearning.ai/rss/", home: "https://www.deeplearning.ai/the-batch/", region: "world", lang: "en", kind: "analysis", aiOnly: true, slow: true, linkRewrite: ["https://charonhub.deeplearning.ai/", "https://www.deeplearning.ai/the-batch/"] },
  { id: "importai", name: "Import AI", url: "https://importai.substack.com/feed", home: "https://importai.substack.com", region: "world", lang: "en", kind: "analysis", aiOnly: true, slow: true },
  { id: "oneuseful", name: "One Useful Thing", url: "https://www.oneusefulthing.org/feed", home: "https://www.oneusefulthing.org", region: "world", lang: "en", kind: "analysis", aiOnly: true, slow: true },
  { id: "lastweekin", name: "Last Week in AI", url: "https://lastweekin.ai/feed", home: "https://lastweekin.ai", region: "world", lang: "en", kind: "analysis", aiOnly: true, slow: true },
  { id: "gradient", name: "The Gradient", url: "https://thegradient.pub/rss/", home: "https://thegradient.pub", region: "world", lang: "en", kind: "analysis", aiOnly: true, slow: true },
  { id: "allbusiness", name: "AllBusiness", url: "https://www.allbusiness.com/feeds/feed.rss", home: "https://www.allbusiness.com", region: "world", lang: "en", kind: "analysis", aiOnly: false, slow: true },
];

/** Followed but without a public feed — linked from the About page. */
export const NO_FEED_SOURCES = [
  { name: "Stanford HAI", home: "https://hai.stanford.edu/news" },
  { name: "TIME — AI", home: "https://time.com/section/tech/" },
  { name: "The Wall Street Journal — Tech", home: "https://www.wsj.com/tech" },
  // Checked 2026-10-07: no working news feed. Their news reaches us through BetaKit, The Globe and Mail and CBC.
  { name: "Mila", home: "https://mila.quebec/en/news" },
  { name: "Amii", home: "https://www.amii.ca/updates-insights" },
  { name: "Cohere", home: "https://cohere.com/blog" },
  // Checked 2026-12-26: the AI category feed has had nothing new since 27 August 2026 (its last items were sponsored posts).
  { name: "VentureBeat", home: "https://venturebeat.com/category/ai/" },
];
