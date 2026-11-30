"use client";

import { useEffect, useState } from "react";
import { getAqhiAdvice } from "@/lib/aqhi";
import { fetchAirQuality, type AirQualityReport } from "@/lib/airQuality";
import { fetchCanadaAqhi, type CanadaAqhi } from "@/lib/canadaAqhi";
import type { Place } from "@/lib/geocoding";
import { getAdvice } from "@/lib/maskGuidance";
import MoreDetails from "./MoreDetails";

// The view is always in exactly one of these three states.
type ViewState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; report: AirQualityReport; aqhi: CanadaAqhi | null };

// Fetches and shows the air quality for one place.
// The page gives it a new `key` for every new place, so React starts it fresh
// (back in "loading") instead of us resetting the state by hand.
export default function AirQualityView({ place }: { place: Place }) {
  const [state, setState] = useState<ViewState>({ status: "loading" });
  // Bumped by "Try again" to run the fetch below once more.
  const [attempt, setAttempt] = useState(0);

  function retry() {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }

  useEffect(() => {
    let cancelled = false; // stops us updating the view if the user already switched places

    // Only look for the Canadian AQHI if the place is in Canada. A searched place tells us
    // its country, so e.g. Detroit doesn't get the station across the river in Windsor.
    // For "Your location" the country is unknown, so we look, and the screen names the station.
    const mightBeInCanada = place.countryCode === undefined || place.countryCode === "CA";

    // Ask both services at the same time. The Canadian AQHI never fails the page:
    // outside Canada (or if ECCC is down) it's null and we show the U.S. AQI.
    Promise.all([
      fetchAirQuality(place.latitude, place.longitude),
      mightBeInCanada ? fetchCanadaAqhi(place.latitude, place.longitude) : Promise.resolve(null),
    ])
      .then(([report, aqhi]) => {
        if (!cancelled) setState({ status: "ready", report, aqhi });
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
  }, [place.latitude, place.longitude, place.countryCode, attempt]);

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <div>
        {/* The place is this screen's main heading (for screen readers too). */}
        <h1 className="text-lg">
          <span aria-hidden="true">📍 </span>
          {place.name}
        </h1>
        {place.detail && <p className="text-sm text-muted">{place.detail}</p>}
      </div>

      {/* Invisible on screen; tells screen readers when the reading has arrived. */}
      <p role="status" className="sr-only">
        {state.status === "loading" ? "Loading the air quality…" : state.status === "ready" ? "Air quality loaded." : ""}
      </p>

      {state.status === "loading" && <LoadingCard />}

      {state.status === "error" && (
        <div role="alert" className="flex w-full flex-col items-center gap-3 rounded-2xl border border-border bg-surface p-5">
          <p>{state.message}</p>
          <button
            type="button"
            onClick={retry}
            className="rounded-xl bg-primary px-5 py-2.5 font-semibold text-on-primary"
          >
            Try again
          </button>
        </div>
      )}

      {state.status === "ready" && (
        <>
          {state.aqhi ? (
            <AqhiResult aqhi={state.aqhi} report={state.report} />
          ) : (
            <UsAqiResult report={state.report} />
          )}
          <MoreDetails place={place} report={state.report} aqhi={state.aqhi} />
        </>
      )}
    </div>
  );
}

// A soft grey placeholder in the shape of the reading card, shown while loading.
function LoadingCard() {
  return (
    <div
      aria-hidden="true"
      className="flex w-full animate-pulse flex-col items-center gap-3 rounded-2xl border border-border bg-surface p-5 motion-reduce:animate-none"
    >
      <div className="h-14 w-36 rounded-xl bg-border" />
      <div className="h-5 w-28 rounded-lg bg-border" />
      <div className="mt-3 h-4 w-56 rounded-lg bg-border" />
    </div>
  );
}

// The reading card: colored dot, big number, level name and scale, then the
// headline message(s) passed in as `children`. Shared by both scales.
function Reading(props: {
  value: string;
  color: string;
  levelName: string;
  scale: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex w-full flex-col items-center gap-1 rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center gap-3">
        {/* The colored dot. It's decorative: the level name below says the same in words. */}
        <span
          aria-hidden="true"
          className="h-7 w-7 rounded-full ring-1 ring-black/20"
          style={{ backgroundColor: props.color }}
        />
        {/* Screen readers get the full label ("Air quality index 289") instead of a bare number. */}
        <span className="text-6xl font-bold" aria-hidden="true">
          {props.value}
        </span>
        <span className="sr-only">{props.label}</span>
      </div>
      <p className="text-xl font-semibold">{props.levelName}</p>
      <p className="text-xs text-muted">{props.scale}</p>
      <div className="mt-3 w-full">{props.children}</div>
    </div>
  );
}

function MaskAndTips({ mask, tips }: { mask: string; tips: string[] }) {
  return (
    <>
      <div className="flex w-full items-start gap-3 rounded-2xl bg-mint-soft px-4 py-3 text-left">
        <span aria-hidden="true">😷</span>
        <div>
          <p className="text-xs font-semibold tracking-wider text-mint-strong uppercase">Mask</p>
          <p>{mask}</p>
        </div>
      </div>
      {tips.length > 0 && (
        <ul className="flex w-full flex-col gap-2 rounded-2xl bg-sky-soft px-4 py-3 text-left text-sm">
          {tips.map((tip) => (
            <li key={tip}>• {tip}</li>
          ))}
        </ul>
      )}
    </>
  );
}

// Outside Canada: the U.S. AQI estimate from Open-Meteo.
function UsAqiResult({ report }: { report: AirQualityReport }) {
  const advice = getAdvice(report.aqi, report.mainPollutant);
  return (
    <>
      <Reading
        value={String(report.aqi)}
        color={advice.category.color}
        levelName={advice.category.name}
        scale="U.S. AQI"
        label={`Air quality index ${report.aqi}`}
      >
        <p className="text-lg">{advice.headline}</p>
      </Reading>
      <MaskAndTips mask={advice.mask} tips={advice.tips} />
      <p className="text-xs text-muted">
        Updated {report.updatedAt.replace("T", " ")} (local time)
      </p>
    </>
  );
}

// In Canada: the official AQHI from the nearest Environment Canada station.
function AqhiResult({ aqhi, report }: { aqhi: CanadaAqhi; report: AirQualityReport }) {
  // The AQHI doesn't say which pollutant is the cause, so the mask rule uses Open-Meteo's.
  const advice = getAqhiAdvice(aqhi.value, report.mainPollutant);
  const sameMessage = advice.general === advice.atRisk;

  return (
    <>
      <Reading
        value={advice.display}
        color={advice.color}
        levelName={advice.name}
        scale="Air Quality Health Index (Canada)"
        label={`Air Quality Health Index ${advice.display}`}
      >
        {sameMessage ? (
          <p className="text-lg">{advice.general}</p>
        ) : (
          <div className="flex flex-col gap-2 text-left">
            <p>
              <span className="font-medium">Everyone: </span>
              {advice.general}
            </p>
            <p>
              <span className="font-medium">People at risk: </span>
              {advice.atRisk}
            </p>
          </div>
        )}
      </Reading>
      <MaskAndTips mask={advice.mask} tips={advice.tips} />
      <p className="text-xs text-muted">
        Measured at {aqhi.stationName} station ({aqhi.distanceKm.toFixed(0)} km away) ·{" "}
        {aqhi.observedAtText}
        <br />
        Data Source: Environment and Climate Change Canada (
        <a
          href="https://eccc-msc.github.io/open-data/licence/readme_en/"
          className="text-primary underline"
          target="_blank"
          rel="noreferrer"
        >
          licence
        </a>
        )
      </p>
    </>
  );
}
