// The "More details" sections under the main reading. Each one is a <details> element:
// the browser's built-in "tap to expand" box. Opening and closing needs no React state, and it works
// with keyboards and screen readers out of the box.
"use client";

import { useState, type ReactNode } from "react";
import type { AirQualityReport } from "@/lib/airQuality";
import { getAqiCategory } from "@/lib/aqi";
import { AT_RISK_GROUPS, AQHI_LEVELS, readAqhi } from "@/lib/aqhi";
import type { CanadaAqhi } from "@/lib/canadaAqhi";
import type { Place } from "@/lib/geocoding";
import { dailyWorst, formatDay, formatHour, worstInNext24Hours } from "@/lib/forecast";
import { MASK_OPTIONS, MASK_PRICE_NOTE, SENSITIVE_GROUPS } from "@/lib/maskGuidance";
import { POLLUTANT_INFO, POLLUTANT_ORDER } from "@/lib/pollutants";
import NearbyStores from "./NearbyStores";

type Props = {
  place: Place;
  report: AirQualityReport;
  aqhi: CanadaAqhi | null; // official Canadian AQHI, or null outside Canada
};

export default function MoreDetails({ place, report, aqhi }: Props) {
  return (
    <div className="flex w-full flex-col gap-2 text-left">
      <Section title="What's in the air">
        <WhatsInTheAir report={report} showUsAqi={aqhi !== null} />
      </Section>
      <Section title="Forecast">
        <Forecast report={report} aqhi={aqhi} />
      </Section>
      <Section title="Mask guide">
        <MaskGuide inCanada={aqhi !== null} />
      </Section>
      <WhereToGetMasks place={place} />
      <Section title="About this data">
        <AboutThisData inCanada={aqhi !== null} />
      </Section>
    </div>
  );
}

// One expandable section. `onOpen` runs whenever the user opens it.
function Section(props: { title: string; children: ReactNode; onOpen?: () => void }) {
  const { title, children, onOpen } = props;
  return (
    <details
      className="group rounded-lg border border-border bg-surface"
      onToggle={(event) => {
        if (event.currentTarget.open) onOpen?.();
      }}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
        {title}
        {/* The arrow turns when the section is open. */}
        <span aria-hidden="true" className="text-primary transition-transform group-open:rotate-90 motion-reduce:transition-none">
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

// A small colored dot plus the AQHI level name in words.
function AqhiLevel({ aqhi }: { aqhi: number }) {
  const reading = readAqhi(aqhi);
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/20"
        style={{ backgroundColor: reading.color }}
      />
      {reading.display} · {AQHI_LEVELS[reading.level].name}
    </span>
  );
}

function WhatsInTheAir({ report, showUsAqi }: { report: AirQualityReport; showUsAqi: boolean }) {
  const main = POLLUTANT_INFO[report.mainPollutant];
  return (
    <>
      {showUsAqi && (
        <p className="flex flex-wrap items-center gap-x-1.5">
          U.S. AQI estimate: {report.aqi}, <Level aqi={report.aqi} />
        </p>
      )}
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

function Forecast({ report, aqhi }: { report: AirQualityReport; aqhi: CanadaAqhi | null }) {
  const worst = worstInNext24Hours(report.forecast);
  const days = dailyWorst(report.forecast);

  if (worst === null && !aqhi?.forecast.length) return <p>No forecast available right now.</p>;
  if (worst === null) return <AqhiForecast forecast={aqhi!.forecast} />;

  const worstIsGood = getAqiCategory(worst.aqi).level === "good";
  const isTomorrow = worst.time.slice(0, 10) !== report.forecast[0].time.slice(0, 10);

  return (
    <>
      {aqhi && aqhi.forecast.length > 0 && <AqhiForecast forecast={aqhi.forecast} />}
      {aqhi && <p className="font-medium">U.S. AQI estimate</p>}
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

// Environment Canada's official forecast: the highest AQHI for each period.
function AqhiForecast({ forecast }: { forecast: CanadaAqhi["forecast"] }) {
  return (
    <div>
      <p className="font-medium">Official AQHI forecast (highest of each period)</p>
      <ul className="flex flex-col divide-y divide-border">
        {forecast.map((item) => (
          <li key={item.period} className="flex items-center justify-between gap-3 py-2">
            <span>{item.period}</span>
            <AqhiLevel aqhi={item.aqhi} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function MaskGuide({ inCanada }: { inCanada: boolean }) {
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
        <span className="font-medium">{inCanada ? "People at risk:" : "Sensitive groups:"}</span>{" "}
        {inCanada ? AT_RISK_GROUPS : SENSITIVE_GROUPS}
      </p>
    </>
  );
}

function WhereToGetMasks({ place }: { place: Place }) {
  // Only search for stores once the section has been opened (it's slow, and most people
  // won't open it). After that, keep the results even if the section is closed again.
  const [opened, setOpened] = useState(false);

  return (
    <Section title="Where to get masks" onOpen={() => setOpened(true)}>
      {opened && <NearbyStores place={place} />}
      <p className="font-medium">Places that often sell masks</p>
      <ul className="flex list-disc flex-col gap-1 pl-5">
        <li>Pharmacies and drugstores</li>
        <li>Hardware stores (N95s are sold for dust and construction work: same masks)</li>
        <li>Supermarkets and online shops</li>
        <li>During wildfire smoke, local public health offices or the Red Cross sometimes hand out free N95s</li>
      </ul>
      <p>
        <span className="font-medium">Tip:</span> a real N95 has &ldquo;NIOSH&rdquo; printed on it.
      </p>
    </Section>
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
  {
    label: "Government of Canada: About the Air Quality Health Index",
    href: "https://www.canada.ca/en/environment-climate-change/services/air-quality-health-index/about.html",
  },
  {
    label: "Environment and Climate Change Canada: data licence",
    href: "https://eccc-msc.github.io/open-data/licence/readme_en/",
  },
  { label: "Open-Meteo Air Quality API", href: "https://open-meteo.com/en/docs/air-quality-api" },
  { label: "Copernicus Atmosphere Monitoring Service (CAMS)", href: "https://atmosphere.copernicus.eu" },
  { label: "GeoNames (city search)", href: "https://www.geonames.org" },
  { label: "OpenStreetMap (nearby stores)", href: "https://www.openstreetmap.org/copyright" },
];

function AboutThisData({ inCanada }: { inCanada: boolean }) {
  return (
    <>
      {inCanada && (
        <p>
          The main number is Canada&rsquo;s official Air Quality Health Index, measured at the
          nearest Environment Canada station. How we round it, its colors and the mask advice are
          Napas&rsquo;s own choices, not Environment Canada&rsquo;s.
        </p>
      )}
      <p>
        {inCanada ? "The U.S. AQI and pollutant levels are" : "This is"} an estimate from a
        computer model that covers the area in squares about 45 km wide.
        It updates a few times a day, so it can lag behind sudden smoke.{" "}
        <strong>If the air looks or smells smoky, trust your senses.</strong>
      </p>
      <p>
        <span className="font-medium">Your privacy:</span> Napas has no server and no accounts.
        Your location is sent only to the data services below, to look up air quality and nearby
        stores (rounded to about 1 km for the store search). Your last place is saved only on this
        phone, so Napas can open straight to it next time.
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
