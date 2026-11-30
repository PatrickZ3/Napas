// The ONLY file that looks up nearby stores. It uses Nominatim, OpenStreetMap's free search
// service, to find pharmacies and hardware stores near a location: places that often sell N95s.
// OpenStreetMap doesn't know what's in stock, so the app tells people to call ahead.
//
// Nominatim: https://nominatim.org/release-docs/latest/api/Search/ (free, no key, CORS allowed)
// Usage policy: https://operations.osmfoundation.org/policies/nominatim/
//   - at most 1 request per second → we search pharmacies, wait, then hardware stores
//   - credit OpenStreetMap in the app → "Store data © OpenStreetMap contributors"
// Data © OpenStreetMap contributors, ODbL licence: https://www.openstreetmap.org/copyright
//
// (We first tried OpenStreetMap's "Overpass" service, but its free server was often
// overloaded and turned requests away, so Nominatim is the more reliable choice.)
//
// PRIVACY: the location is rounded to about 1 km before it's sent, so the exact spot
// never leaves the phone. Distances are worked out on the phone with the exact location.
//
// NEUTRAL BY DESIGN: stores are sorted only by distance. No favorites, no shopping links.

import { distanceInKm } from "./canadaAqhi";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const RADIUS_KM = 3;
const MAX_STORES = 5;
const TIMEOUT_MS = 15_000; // give up after 15 seconds and show the general list instead
const PAUSE_MS = 1100; // Nominatim allows at most 1 request per second

export type StoreKind = "Pharmacy" | "Hardware store";

export type Store = {
  id: string;
  name: string;
  kind: StoreKind;
  address?: string; // e.g. "465 Yonge Street", when OpenStreetMap has it
  latitude: number;
  longitude: number;
  distanceKm: number;
};

// 2 decimal places ≈ 1.1 km north–south, so the exact location stays private.
export function roundForPrivacy(value: number): number {
  return Math.round(value * 100) / 100;
}

// Throws if the search fails or takes too long; the app then shows the general list instead.
// `signal` lets the screen cancel the search if the user leaves.
export async function fetchNearbyStores(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<Store[]> {
  // Cancel everything if it takes too long, or if the screen cancels it.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  signal?.addEventListener("abort", () => controller.abort());

  try {
    const pharmacies = await search("pharmacy", latitude, longitude, controller.signal);
    await wait(PAUSE_MS, controller.signal);
    // If the hardware search fails, still show the pharmacies.
    const hardware = await search("hardware store", latitude, longitude, controller.signal).catch(
      (error) => {
        if (controller.signal.aborted) throw error;
        return [];
      },
    );
    return parseStores([...pharmacies, ...hardware], latitude, longitude);
  } finally {
    clearTimeout(timer);
  }
}

// One Nominatim search inside a box of about ±3 km around the (rounded) location.
async function search(
  what: string,
  latitude: number,
  longitude: number,
  signal: AbortSignal,
): Promise<NominatimResult[]> {
  const lat = roundForPrivacy(latitude);
  const lon = roundForPrivacy(longitude);
  const dLat = RADIUS_KM / 111; // 1° of latitude ≈ 111 km
  const dLon = RADIUS_KM / (111 * Math.cos((lat * Math.PI) / 180)); // longitude degrees shrink away from the equator

  const params = new URLSearchParams({
    q: what,
    format: "jsonv2",
    viewbox: [lon - dLon, lat + dLat, lon + dLon, lat - dLat].map((n) => n.toFixed(4)).join(","),
    bounded: "1", // only results inside the box
    limit: "40",
    addressdetails: "1",
  });

  const response = await fetch(`${NOMINATIM_URL}?${params}`, { signal });
  if (!response.ok) throw new Error(`Store search failed (HTTP ${response.status})`);
  return response.json();
}

// Turns Nominatim's answers into our Store list: named pharmacies and hardware stores
// within 3 km, closest first. Distances use the EXACT location, which never leaves the phone.
export function parseStores(results: NominatimResult[], latitude: number, longitude: number): Store[] {
  const stores: Store[] = [];
  const seen = new Set<string>(); // the same store can come back from both searches

  for (const result of results) {
    const kind = storeKind(result);
    const id = `${result.osm_type}/${result.osm_id}`;
    if (!result.name || kind === null || seen.has(id)) continue;
    seen.add(id);

    const lat = Number(result.lat); // Nominatim sends coordinates as text
    const lon = Number(result.lon);
    const distanceKm = distanceInKm(latitude, longitude, lat, lon);
    if (distanceKm > RADIUS_KM) continue; // the box's corners reach a bit further than 3 km

    const street = [result.address?.house_number, result.address?.road].filter(Boolean).join(" ");
    stores.push({
      id,
      name: result.name,
      kind,
      address: street || undefined,
      latitude: lat,
      longitude: lon,
      distanceKm,
    });
  }
  return stores.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, MAX_STORES);
}

// Only keep the kinds of places we searched for (a text search can return other things).
function storeKind(result: NominatimResult): StoreKind | null {
  if (result.category === "amenity" && result.type === "pharmacy") return "Pharmacy";
  if (result.category === "shop" && result.type === "chemist") return "Pharmacy";
  if (result.category === "shop" && (result.type === "hardware" || result.type === "doityourself")) {
    return "Hardware store";
  }
  return null;
}

// A link that opens the store in Apple Maps (on other devices it opens in the browser).
export function mapsLink(store: Store): string {
  const params = new URLSearchParams({ q: store.name, ll: `${store.latitude},${store.longitude}` });
  return `https://maps.apple.com/?${params}`;
}

// Waits `ms` milliseconds, unless cancelled first.
function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

// The parts of Nominatim's answer we use.
export type NominatimResult = {
  osm_type: string; // "node", "way" or "relation"
  osm_id: number;
  lat: string;
  lon: string;
  category: string; // e.g. "amenity" or "shop"
  type: string; // e.g. "pharmacy" or "hardware"
  name: string;
  address?: { house_number?: string; road?: string };
};
