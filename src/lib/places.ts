/**
 * Where a story happens, read from its own words: the first cities it names. Coordinates are the
 * cities', rounded; nothing finer is ever shown. Unknown places simply get no point on the map.
 */
import type { Bi } from "./i18n";
import type { NewsroomSummary } from "./newsroom-types";

export type Place = { name: Bi; lon: number; lat: number };
const P = (en: string, lon: number, lat: number, fr = en): Place => ({ name: { en, fr }, lon, lat });

/** "London, Ont." and "Paris Hilton" are why some names carry a guard. */
const CITIES: { place: Place; re: RegExp }[] = [
  P("Ottawa", -75.7, 45.42), P("Toronto", -79.38, 43.65), P("Montreal", -73.57, 45.5, "Montréal"), P("Vancouver", -123.12, 49.28), P("Calgary", -114.07, 51.05),
  P("Edmonton", -113.49, 53.55), P("Winnipeg", -97.14, 49.9), P("Regina", -104.62, 50.45), P("Saskatoon", -106.67, 52.13), P("Halifax", -63.57, 44.65), P("Quebec City", -71.21, 46.81, "Québec"),
  P("Waterloo", -80.52, 43.47), P("Victoria", -123.37, 48.43), P("St. John's", -52.71, 47.56), P("Whitehorse", -135.05, 60.72), P("Yellowknife", -114.37, 62.45), P("Iqaluit", -68.52, 63.75),
  P("New York", -74.0, 40.71), P("Washington", -77.04, 38.9), P("Boston", -71.06, 42.36), P("Chicago", -87.63, 41.88), P("San Francisco", -122.42, 37.77), P("Seattle", -122.33, 47.61), P("Los Angeles", -118.24, 34.05),
  P("Las Vegas", -115.14, 36.17), P("Austin", -97.74, 30.27), P("Houston", -95.37, 29.76), P("Atlanta", -84.39, 33.75), P("Miami", -80.19, 25.76), P("Memphis", -90.05, 35.15), P("Detroit", -83.05, 42.33), P("Phoenix", -112.07, 33.45), P("Pittsburgh", -80.0, 40.44),
  P("London", -0.13, 51.5, "Londres"), P("Paris", 2.35, 48.86), P("Brussels", 4.35, 50.85, "Bruxelles"), P("Berlin", 13.4, 52.52), P("Munich", 11.58, 48.14), P("Geneva", 6.14, 46.2, "Genève"), P("Zurich", 8.54, 47.37), P("Amsterdam", 4.9, 52.37), P("Stockholm", 18.07, 59.33), P("Copenhagen", 12.57, 55.68, "Copenhague"), P("Dublin", -6.26, 53.35), P("Rome", 12.5, 41.9), P("Madrid", -3.7, 40.42), P("Vienna", 16.37, 48.21, "Vienne"), P("Warsaw", 21.01, 52.23, "Varsovie"), P("Kyiv", 30.52, 50.45), P("Istanbul", 28.98, 41.01),
  P("Beijing", 116.4, 39.9, "Pékin"), P("Shanghai", 121.47, 31.23), P("Shenzhen", 114.06, 22.54), P("Hong Kong", 114.17, 22.32), P("Taipei", 121.56, 25.03), P("Tokyo", 139.69, 35.69), P("Seoul", 126.98, 37.57, "Séoul"), P("Singapore", 103.82, 1.35, "Singapour"), P("New Delhi", 77.21, 28.61), P("Mumbai", 72.88, 19.08), P("Bengaluru", 77.59, 12.97), P("Dubai", 55.27, 25.2, "Dubaï"), P("Abu Dhabi", 54.37, 24.45), P("Riyadh", 46.68, 24.71, "Riyad"), P("Tel Aviv", 34.78, 32.08),
  P("Nairobi", 36.82, -1.29), P("Lagos", 3.38, 6.52), P("Cape Town", 18.42, -33.92, "Le Cap"), P("Cairo", 31.24, 30.04, "Le Caire"), P("Sydney", 151.21, -33.87), P("Melbourne", 144.96, -37.81), P("São Paulo", -46.63, -23.55), P("Buenos Aires", -58.38, -34.6), P("Mexico City", -99.13, 19.43, "Mexico"), P("Bogotá", -74.07, 4.71), P("Cape Canaveral", -80.6, 28.4),
].map(place => ({ place, re: new RegExp(`(?<![\\p{L}-])${place.name.en.replace(/\./g, "\\.")}(?!['’]s? (?:Post|Times|Journal|Tribune|Globe|Star|Sun)|,? (?:Ont|Ontario|Post|Times|Journal|Tribune|Globe|Star|Sun|Hilton|Dynamics|Consulting|Accord|Agreement)\\b)(?![\\p{L}-])`, "u") }));

/** The cities a summary names, in the order it names them (at most three). */
export function placesIn(s: Pick<NewsroomSummary, "en">): Place[] {
  const text = `${s.en.headline}. ${s.en.dek} ${s.en.news}`;
  return CITIES.map(c => ({ p: c.place, at: text.search(c.re) })).filter(x => x.at >= 0).sort((a, b) => a.at - b.at).slice(0, 3).map(x => x.p);
}
