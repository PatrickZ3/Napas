"use client";

import { useEffect, useState } from "react";
import { fetchAirQuality, type AirQualityReport } from "@/lib/airQuality";
import type { Place } from "@/lib/geocoding";
import { getAdvice } from "@/lib/maskGuidance";
import MoreDetails from "./MoreDetails";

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
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <div>
        <p className="text-lg">📍 {place.name}</p>
        {place.detail && <p className="text-sm text-muted">{place.detail}</p>}
      </div>

      {state.status === "loading" && <p>Loading…</p>}

      {state.status === "error" && <p role="alert">{state.message}</p>}

      {state.status === "ready" && <Result report={state.report} />}
    </div>
  );
}

// The air quality itself: number, level, headline, mask advice and tips.
function Result({ report }: { report: AirQualityReport }) {
  const advice = getAdvice(report.aqi, report.mainPollutant);

  return (
    <>
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-3">
          {/* The colored dot. It's decorative: the level name below says the same in words. */}
          <span
            aria-hidden="true"
            className="h-7 w-7 rounded-full ring-1 ring-black/20"
            style={{ backgroundColor: advice.category.color }}
          />
          <span className="text-6xl font-bold" aria-label={`Air quality index ${report.aqi}`}>
            {report.aqi}
          </span>
        </div>
        <p className="text-xl font-semibold">{advice.category.name}</p>
        <p className="text-xs text-muted">U.S. AQI</p>
      </div>

      <p className="text-lg">{advice.headline}</p>

      <p className="w-full rounded-lg border border-border bg-mint-soft px-4 py-3">
        <span aria-hidden="true">😷 </span>
        {advice.mask}
      </p>

      {advice.tips.length > 0 && (
        <ul className="flex w-full flex-col gap-2 rounded-lg bg-sky-soft px-4 py-3 text-left text-sm">
          {advice.tips.map((tip) => (
            <li key={tip}>• {tip}</li>
          ))}
        </ul>
      )}

      <p className="text-xs text-muted">
        Updated {report.updatedAt.replace("T", " ")} (local time)
      </p>

      <MoreDetails report={report} />
    </>
  );
}
