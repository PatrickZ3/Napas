"use client";

import { useState, type FormEvent } from "react";
import { searchPlaces, type Place, type SearchResult } from "@/lib/geocoding";

type Props = {
  onSelect: (place: Place) => void; // called when the user picks a location
};

// Lets the user choose a location: either the phone's location, or a city search.
export default function LocationPicker({ onSelect }: Props) {
  // --- "Use my location" ---
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  function handleUseMyLocation() {
    if (!("geolocation" in navigator)) {
      setLocationError("This browser can't share its location. Search for a city instead.");
      return;
    }
    setLocating(true);
    setLocationError(null);

    // The phone asks the user for permission here, only after they tapped the button.
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        onSelect({
          name: "Your location",
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        setLocating(false);
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? "Location is turned off for this app. Search for a city instead."
            : "Couldn't find your location. Search for a city instead.",
        );
      },
      // Give up after 10 seconds; a position up to 10 minutes old is fine.
      { timeout: 10_000, maximumAge: 10 * 60 * 1000 },
    );
  }

  // --- City search ---
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[] | null>(null); // null = haven't searched yet
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  async function handleSearch(event: FormEvent) {
    event.preventDefault(); // stop the browser from reloading the page on submit
    if (query.trim().length < 2) {
      setSearchError("Type at least 2 letters.");
      return;
    }
    setSearching(true);
    setSearchError(null);
    try {
      setResults(await searchPlaces(query));
    } catch (error) {
      console.error(error);
      setSearchError("Search didn't work. Check your internet connection and try again.");
    } finally {
      setSearching(false);
    }
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <button
        type="button"
        onClick={handleUseMyLocation}
        disabled={locating}
        className="rounded-lg bg-foreground px-4 py-3 font-medium text-background disabled:opacity-60"
      >
        {locating ? "Finding you…" : "📍 Use my location"}
      </button>
      {locationError && <p role="alert">{locationError}</p>}

      <form onSubmit={handleSearch} className="flex flex-col gap-2">
        <label htmlFor="city-search">or search for a city:</label>
        <div className="flex gap-2">
          <input
            id="city-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="e.g. Toronto"
            className="min-w-0 flex-1 rounded-lg border border-current/30 bg-transparent px-3 py-2"
          />
          <button
            type="submit"
            disabled={searching}
            className="rounded-lg border border-current/30 px-4 py-2 disabled:opacity-60"
          >
            {searching ? "…" : "Search"}
          </button>
        </div>
      </form>
      {searchError && <p role="alert">{searchError}</p>}

      {results && results.length === 0 && <p>No places found for “{query.trim()}”.</p>}
      {results && results.length > 0 && (
        <ul className="flex flex-col divide-y divide-current/15 rounded-lg border border-current/30 text-left">
          {results.map((place) => (
            <li key={place.id}>
              <button
                type="button"
                onClick={() => onSelect(place)}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left"
              >
                <span>
                  {place.name}
                  {place.detail && <span className="opacity-70">, {place.detail}</span>}
                </span>
                <span aria-hidden="true">›</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="text-xs opacity-60">
        Location data based on <a href="https://www.geonames.org" className="underline">GeoNames</a>
      </p>
    </div>
  );
}
