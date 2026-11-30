// Remembers the last place the user picked, so Napas opens straight to it next time.
// It's saved in the browser's localStorage: ONLY on this phone, never sent anywhere.

import type { Place } from "./geocoding";

const KEY = "napas:lastPlace";

// Reads the saved place as text. localStorage can throw (e.g. in private browsing), so be careful.
export function readSavedPlace(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function savePlace(place: Place): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(place));
  } catch {
    // Saving is a nice-to-have; the app works without it.
  }
}

// Lets React re-read the saved place if another tab changes it.
export function subscribeSavedPlace(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

// Turns the saved text back into a Place, or null if there's nothing valid saved.
export function parseSavedPlace(raw: string | null): Place | null {
  if (!raw) return null;
  try {
    const place = JSON.parse(raw);
    const valid =
      typeof place?.name === "string" &&
      typeof place.latitude === "number" &&
      typeof place.longitude === "number";
    if (!valid) return null;
    // A saved "Your location" is where the user WAS, so say so honestly.
    return place.name === "Your location" ? { ...place, name: "Your last location" } : place;
  } catch {
    return null;
  }
}
