"use client";

import { useEffect, useState } from "react";
import { fetchAirQuality, type AirQualityReport } from "@/lib/airQuality";
import type { Place } from "@/lib/geocoding";

// The view is always in exactly one of these three states.
type ViewState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; report: AirQualityReport };

// Fetches and shows the air quality for one place.
// The page gives it a new `key` for every new place, so React starts it fresh
// (back in "loading") instead of us resetting the state by hand.
export default function AirQualityView({ place }: { place: Place }) {
  const [state, setState] = useState<ViewState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false; // stops us updating the view if the user already switched places

    fetchAirQuality(place.latitude, place.longitude)
      .then((report) => {
        if (!cancelled) setState({ status: "ready", report });
      })
      .catch((error: unknown) => {
        console.error(error);
        if (!cancelled) {
          setState({
            status: "error",
            message: "Couldn't load the air quality. Check your internet connection and try again.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [place.latitude, place.longitude]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div>
        <p className="text-lg">📍 {place.name}</p>
        {place.detail && <p className="text-sm opacity-70">{place.detail}</p>}
      </div>

      {state.status === "loading" && <p>Loading…</p>}

      {state.status === "error" && <p role="alert">{state.message}</p>}

      {state.status === "ready" && (
        <>
          <p className="text-6xl font-bold">{state.report.aqi}</p>
          <p>U.S. AQI · main pollutant: {state.report.mainPollutant}</p>
          <p className="text-sm opacity-70">
            Updated {state.report.updatedAt.replace("T", " ")} (local time)
          </p>
        </>
      )}
    </div>
  );
}
