// "use client" means this page runs in the user's browser (on their phone),
// so the phone itself fetches the data. There is no server.
"use client";

import { useState } from "react";
import AirQualityView from "@/components/AirQualityView";
import Footer from "@/components/Footer";
import LocationPicker from "@/components/LocationPicker";
import type { Place } from "@/lib/geocoding";

export default function Home() {
  // null = no location chosen yet, so show the picker.
  const [place, setPlace] = useState<Place | null>(null);

  return (
    <>
      <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
        <h1 className="text-2xl font-semibold text-primary">Napas</h1>

        {place === null ? (
          <LocationPicker onSelect={setPlace} />
        ) : (
          <>
            {/* A new key for each place makes React start the view fresh. */}
            <AirQualityView key={`${place.latitude},${place.longitude}`} place={place} />
            <button type="button" onClick={() => setPlace(null)} className="text-primary underline">
              Change location
            </button>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
