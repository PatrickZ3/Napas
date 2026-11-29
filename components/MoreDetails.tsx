// The "More details" sections under the main reading. Each one is a <details> element:
// the browser's built-in "tap to expand" box. It needs no React state, and it works
// with keyboards and screen readers out of the box.

import type { ReactNode } from "react";
import type { AirQualityReport } from "@/lib/airQuality";
import { getAqiCategory } from "@/lib/aqi";
import { dailyWorst, formatDay, formatHour, worstInNext24Hours } from "@/lib/forecast";
import { MASK_OPTIONS, MASK_PRICE_NOTE, SENSITIVE_GROUPS } from "@/lib/maskGuidance";
import { POLLUTANT_INFO, POLLUTANT_ORDER } from "@/lib/pollutants";

export default function MoreDetails({ report }: { report: AirQualityReport }) {
  return (
    <div className="flex w-full flex-col gap-2 text-left">
      <Section title="What's in the air">
        <WhatsInTheAir report={report} />
      </Section>
      <Section title="Forecast">
        <Forecast report={report} />
      </Section>
      <Section title="Mask guide">
        <MaskGuide />
      </Section>
      <Section title="Where to get masks">
        <WhereToGetMasks />
      </Section>
      <Section title="About this data">
        <AboutThisData />
      </Section>
    </div>
  );
}

// One expandable section.
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group rounded-lg border border-border bg-surface">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
        {title}
        {/* The arrow turns when the section is open. */}
        <span aria-hidden="true" className="text-primary transition-transform group-open:rotate-90">
          ›
        </span>
      </summary>
      <div className="flex flex-col gap-3 px-4 pb-4 text-sm">{children}</div>
    </details>
  );
}

// A small colored dot plus the level name in words (color is never the only signal).
function Level({ aqi }: { aqi: number }) {
  const category = getAqiCategory(aqi);
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/20"
        style={{ backgroundColor: category.color }}
      />
      {category.name}
    </span>
  );
}

function WhatsInTheAir({ report }: { report: AirQualityReport }) {
  const main = POLLUTANT_INFO[report.mainPollutant];
  return (
    <>
      <p>
        Mostly <strong>{main.name.toLowerCase()}</strong>: {main.description}.
      </p>
      <ul className="flex flex-col divide-y divide-border">
        {POLLUTANT_ORDER.map((pollutant) => {
          const aqi = report.pollutantAqi[pollutant];
          // Only 4 pollutants have an amount; SO₂ and CO only have a level.
          const amount =
            pollutant in report.concentrations
              ? report.concentrations[pollutant as keyof typeof report.concentrations]
              : null;
          return (
            <li key={pollutant} className="flex flex-wrap items-center justify-between gap-x-3 py-2">
              <span>{POLLUTANT_INFO[pollutant].name}</span>
              <span className="flex items-center gap-3 text-muted">
                {amount !== null && <span>{amount} μg/m³</span>}
                {aqi !== null ? <Level aqi={aqi} /> : <span>No data</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Forecast({ report }: { report: AirQualityReport }) {
  const worst = worstInNext24Hours(report.forecast);
  const days = dailyWorst(report.forecast);

  if (worst === null) return <p>No forecast available right now.</p>;

  const worstIsGood = getAqiCategory(worst.aqi).level === "good";
  const isTomorrow = worst.time.slice(0, 10) !== report.forecast[0].time.slice(0, 10);

  return (
    <>
      <div>
        <p className="font-medium">Next 24 hours</p>
        {worstIsGood ? (
          <p>Good the whole time.</p>
        ) : (
          <p className="flex flex-wrap items-center gap-x-1.5">
            Highest around {formatHour(worst.time)}
            {isTomorrow && " tomorrow"}: {worst.aqi}, <Level aqi={worst.aqi} />
          </p>
        )}
      </div>

      {days.length > 0 && (
        <div>
          <p className="font-medium">Next days (highest of each day)</p>
          <ul className="flex flex-col divide-y divide-border">
            {days.map((day) => (
              <li key={day.date} className="flex items-center justify-between gap-3 py-2">
                <span className="w-10">{formatDay(day.date)}</span>
                <span className="text-muted">up to {day.aqi}</span>
                <span className="ml-auto">
                  <Level aqi={day.aqi} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-xs text-muted">Times are local time at this location.</p>
    </>
  );
}

function MaskGuide() {
  return (
    <>
      <ul className="flex flex-col divide-y divide-border">
        {MASK_OPTIONS.map((mask) => (
          <li key={mask.name} className="flex flex-col gap-0.5 py-2">
            <span className="flex flex-wrap items-center justify-between gap-x-3">
              <span className="font-medium">{mask.name}</span>
              <span>
                <span aria-hidden="true" className="text-mint">
                  {"★".repeat(mask.stars)}
                  <span className="opacity-30">{"★".repeat(3 - mask.stars)}</span>
                </span>{" "}
                {mask.rating}
              </span>
            </span>
            <span className="text-muted">{mask.note}</span>
          </li>
        ))}
      </ul>
      <p>{MASK_PRICE_NOTE}</p>
      <p>
        <span className="font-medium">Sensitive groups:</span> {SENSITIVE_GROUPS}
      </p>
    </>
  );
}

function WhereToGetMasks() {
  return (
    <>
      <ul className="flex list-disc flex-col gap-1 pl-5">
        <li>Pharmacies and drugstores</li>
        <li>Hardware stores (N95s are sold for dust and construction work: same masks)</li>
        <li>Supermarkets and online shops</li>
        <li>During wildfire smoke, local public health offices or the Red Cross sometimes hand out free N95s</li>
      </ul>
      <p>
        <span className="font-medium">Tip:</span> a real N95 has &ldquo;NIOSH&rdquo; printed on it.
      </p>
    </>
  );
}

const SOURCES = [
  { label: "U.S. EPA / AirNow: AQI basics", href: "https://www.airnow.gov/aqi/aqi-basics/" },
  { label: "CDC NIOSH: wildfire smoke and respirators", href: "https://www.cdc.gov/niosh/bulletin/2025/wildfire-smoke.html" },
  { label: "U.S. EPA: reducing smoke exposure outdoors", href: "https://www.epa.gov/node/297125" },
  {
    label: "Public Health Agency of Canada: respirator masks during wildfire smoke",
    href: "https://www.canada.ca/en/public-health/services/publications/healthy-living/using-respirator-mask-during-wildfire-smoke-events.html",
  },
  { label: "Open-Meteo Air Quality API", href: "https://open-meteo.com/en/docs/air-quality-api" },
  { label: "Copernicus Atmosphere Monitoring Service (CAMS)", href: "https://atmosphere.copernicus.eu" },
  { label: "GeoNames (city search)", href: "https://www.geonames.org" },
];

function AboutThisData() {
  return (
    <>
      <p>
        This is an estimate from a computer model that covers the area in squares about 45 km wide.
        It updates a few times a day, so it can lag behind sudden smoke.{" "}
        <strong>If the air looks or smells smoky, trust your senses.</strong>
      </p>
      <div>
        <p className="font-medium">Sources</p>
        <ul className="flex list-disc flex-col gap-1 pl-5">
          {SOURCES.map((source) => (
            <li key={source.href}>
              <a href={source.href} className="text-primary underline" target="_blank" rel="noreferrer">
                {source.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
