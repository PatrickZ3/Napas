// "use client" means this page runs in the user's browser (on their phone),
// so the phone itself fetches the data. There is no server.
"use client";

import { useState, useSyncExternalStore } from "react";
import AirQualityView from "@/components/AirQualityView";
import Footer from "@/components/Footer";
import Logo from "@/components/Logo";
import StartScreen from "@/components/StartScreen";
import type { Place } from "@/lib/geocoding";
import { parseSavedPlace, readSavedPlace, savePlace, subscribeSavedPlace } from "@/lib/savedPlace";

export default function Home() {
  // The place saved on this phone last time (read safely from localStorage).
  // While the page is pre-built there's no phone yet, so it starts as null.
  const savedRaw = useSyncExternalStore(subscribeSavedPlace, readSavedPlace, () => null);

  // What the user picked during THIS visit. `undefined` = nothing picked yet, so use the saved place.
  const [chosen, setChosen] = useState<Place | null | undefined>(undefined);
  const place = chosen === undefined ? parseSavedPlace(savedRaw) : chosen;

  function choose(newPlace: Place) {
    setChosen(newPlace);
    savePlace(newPlace);
  }

  return (
    <>
      {place === null ? (
        <main className="flex flex-1 flex-col items-center">
          <StartScreen onSelect={choose} />
        </main>
      ) : (
        <>
          {/* Top bar: logo and name on the left, "Change location" on the right */}
          <header className="flex items-center justify-between border-b border-border bg-surface px-4 py-2">
            <span className="flex items-center gap-2 text-lg font-semibold">
              <Logo size={28} />
              Napas
            </span>
            <button
              type="button"
              onClick={() => setChosen(null)}
              className="-mr-2 rounded-lg px-2 py-2.5 text-sm font-medium text-primary"
            >
              Change location
            </button>
          </header>
          <main className="flex flex-1 flex-col items-center px-4 py-5 text-center">
            {/* A new key for each place makes React start the view fresh. */}
            <AirQualityView key={`${place.latitude},${place.longitude}`} place={place} />
          </main>
        </>
      )}
      <Footer />
    </>
  );
}
