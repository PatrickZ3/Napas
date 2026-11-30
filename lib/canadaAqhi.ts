// The ONLY file that talks to Environment and Climate Change Canada (ECCC) for the official AQHI.
// It finds the nearest AQHI station and its official forecast. Outside Canada there are
// no stations, so it returns null and the app uses the U.S. AQI instead.
//
// API: MSC GeoMet, https://api.weather.gc.ca (free, no key)
// Licence: ECCC Data Server End-use Licence, https://eccc-msc.github.io/open-data/licence/readme_en/
// Required credit: "Data Source: Environment and Climate Change Canada" (shown in the app).

const BASE_URL = "https://api.weather.gc.ca/collections";

const SEARCH_RADIUS_KM = 25; // only use a station this close
const MAX_AGE_HOURS = 6; // ignore readings older than this

export type CanadaAqhi = {
  value: number; // official AQHI, with decimals (e.g. 2.46)
  stationName: string; // e.g. "Toronto Downtown"
  distanceKm: number;
  observedAtText: string; // ECCC's own local-time text, e.g. "6:00 PM EST Sunday 29 November 2026"
  forecast: { period: string; aqhi: number }[]; // e.g. [{ period: "Tonight", aqhi: 3 }, ...]
};

export type Station = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  aqhi: number;
  observedAt: string; // UTC, e.g. "2026-11-29T23:00:00Z"
  observedAtText: string;
};

// Returns null when there's no recent station nearby, or if ECCC can't be reached.
// It never throws: the U.S. AQI still works without it.
export async function fetchCanadaAqhi(
  latitude: number,
  longitude: number,
): Promise<CanadaAqhi | null> {
  try {
    const stations = await fetchStationsNear(latitude, longitude);
    const nearest = pickNearestStation(stations, latitude, longitude, Date.now());
    if (nearest === null) return null;

    return {
      value: nearest.station.aqhi,
      stationName: nearest.station.name,
      distanceKm: nearest.distanceKm,
      observedAtText: nearest.station.observedAtText,
      forecast: await fetchForecast(nearest.station.id),
    };
  } catch (error) {
    console.warn("Couldn't load the Canadian AQHI; using the U.S. AQI instead.", error);
    return null;
  }
}

async function fetchStationsNear(latitude: number, longitude: number): Promise<Station[]> {
  // A box of about ±28 km around the point. pickNearestStation() then applies the exact 25 km limit.
  const bbox = [longitude - 0.35, latitude - 0.25, longitude + 0.35, latitude + 0.25]
    .map((n) => n.toFixed(4))
    .join(",");
  const params = new URLSearchParams({ f: "json", bbox, latest: "true", limit: "50" });

  const response = await fetch(`${BASE_URL}/aqhi-observations-realtime/items?${params}`);
  if (!response.ok) throw new Error(`AQHI request failed (HTTP ${response.status})`);
  const data: ObservationsResponse = await response.json();

  return data.features
    .filter((feature) => typeof feature.properties.aqhi === "number")
    .map((feature) => ({
      id: feature.properties.location_id,
      name: feature.properties.location_name_en,
      longitude: feature.geometry.coordinates[0], // GeoJSON order is [longitude, latitude]
      latitude: feature.geometry.coordinates[1],
      aqhi: feature.properties.aqhi as number,
      observedAt: feature.properties.observation_datetime,
      observedAtText: feature.properties.observation_datetime_text_en,
    }));
}

// The closest station within SEARCH_RADIUS_KM whose reading is recent enough, or null.
export function pickNearestStation(
  stations: Station[],
  latitude: number,
  longitude: number,
  now: number, // milliseconds, passed in so tests can use a fixed time
): { station: Station; distanceKm: number } | null {
  let best: { station: Station; distanceKm: number } | null = null;
  for (const station of stations) {
    const ageHours = (now - Date.parse(station.observedAt)) / 3_600_000;
    if (ageHours > MAX_AGE_HOURS) continue;
    const distanceKm = distanceInKm(latitude, longitude, station.latitude, station.longitude);
    if (distanceKm > SEARCH_RADIUS_KM) continue;
    if (best === null || distanceKm < best.distanceKm) best = { station, distanceKm };
  }
  return best;
}

// The official forecast: the latest "period" forecast for this station
// (e.g. Tonight / Tomorrow / Tomorrow Night / Day 3). Empty if it can't be loaded.
async function fetchForecast(stationId: string): Promise<{ period: string; aqhi: number }[]> {
  const params = new URLSearchParams({
    f: "json",
    location_id: stationId,
    aqhi_type: "AQHI-Forecast-Period",
    sortby: "-publication_datetime", // newest first
    limit: "1",
  });
  try {
    const response = await fetch(`${BASE_URL}/aqhi-forecasts-realtime/items?${params}`);
    if (!response.ok) return [];
    const data: ForecastResponse = await response.json();
    const periods = data.features[0]?.properties.forecast_period ?? {};

    // Keys are "period_1" … "period_5"; sort them so the order is right.
    return Object.keys(periods)
      .sort()
      .map((key) => periods[key])
      .filter((p) => typeof p.aqhi === "number")
      .map((p) => ({
        period: p.forecast_period_en === "Day 3" ? "Day after tomorrow" : p.forecast_period_en,
        aqhi: p.aqhi as number,
      }));
  } catch {
    return [];
  }
}

// Straight-line distance between two points on Earth (the "haversine" formula).
export function distanceInKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a)); // 6371 km = Earth's radius
}

// The parts of ECCC's answers we use.
type ObservationsResponse = {
  features: {
    geometry: { coordinates: [number, number] };
    properties: {
      location_id: string;
      location_name_en: string;
      aqhi: number | null;
      observation_datetime: string;
      observation_datetime_text_en: string;
    };
  }[];
};

type ForecastResponse = {
  features: {
    properties: {
      forecast_period: Record<string, { forecast_period_en: string; aqhi: number | null }>;
    };
  }[];
};
