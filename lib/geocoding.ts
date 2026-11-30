// The ONLY file that talks to the city search provider (Open-Meteo Geocoding).
// It turns "Toronto" into a list of matching places with their coordinates.
//
// Docs: https://open-meteo.com/en/docs/geocoding-api
// Location data is based on GeoNames (https://www.geonames.org), which we credit in the app.

const BASE_URL = "https://geocoding-api.open-meteo.com/v1/search";

// A place the app can show air quality for.
export type Place = {
  name: string; // e.g. "Toronto"
  detail?: string; // e.g. "Ontario, Canada", to tell same-named places apart
  countryCode?: string; // e.g. "CA". Unknown for "Your location".
  latitude: number;
  longitude: number;
};

// A search result is a Place plus an id (React needs a unique key for each item in a list).
export type SearchResult = Place & { id: number };

// The parts of Open-Meteo's answer we use. `results` is missing when nothing matches.
type GeocodingResponse = {
  results?: {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    admin1?: string; // province or state
    country?: string;
    country_code?: string; // ISO code, e.g. "CA"
  }[];
};

export async function searchPlaces(query: string): Promise<SearchResult[]> {
  const params = new URLSearchParams({
    name: query.trim(),
    count: "8",
    language: "en",
  });

  const response = await fetch(`${BASE_URL}?${params}`);
  if (!response.ok) {
    throw new Error(`City search failed (HTTP ${response.status})`);
  }
  const data: GeocodingResponse = await response.json();

  return (data.results ?? []).map((result) => ({
    id: result.id,
    name: result.name,
    // Join the province/state and country, skipping whichever is missing.
    detail: [result.admin1, result.country].filter(Boolean).join(", ") || undefined,
    countryCode: result.country_code,
    latitude: result.latitude,
    longitude: result.longitude,
  }));
}
