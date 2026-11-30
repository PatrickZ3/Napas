// "use client" means this page runs in the user's browser (on their phone),
// so the phone itself fetches the data. There is no server.
"use client";

import { useState } from "react";
import AirQualityView from "@/components/AirQualityView";
import Footer from "@/components/Footer";
import Logo from "@/components/Logo";
import StartScreen from "@/components/StartScreen";
import type { Place } from "@/lib/geocoding";

export default function Home() {
  // null = no location chosen yet, so show the start screen.
  const [place, setPlace] = useState<Place | null>(null);

  return (
    <>
      {place === null ? (
        <main className="flex flex-1 flex-col items-center">
          <StartScreen onSelect={setPlace} />
        </main>
      ) : (
        <>
          {/* Top bar: logo and name on the left, "Change location" on the right */}
          <header className="flex items-center justify-between border-b border-border bg-surface px-4 py-3">
            <span className="flex items-center gap-2 text-lg font-semibold">
              <Logo size={28} />
              Napas
            </span>
            <button
              type="button"
              onClick={() => setPlace(null)}
              className="text-sm font-medium text-primary"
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
