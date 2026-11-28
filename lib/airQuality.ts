// The ONLY file that talks to the air quality data provider (Open-Meteo).
// It asks for the data, then translates Open-Meteo's answer into our own simple
// format (AirQualityReport). If we ever switch providers, only this file changes.
//
// Docs: https://open-meteo.com/en/docs/air-quality-api
// Data: Open-Meteo, based on CAMS (Copernicus Atmosphere Monitoring Service) forecasts.
// It is a model estimate, not a reading from a sensor on your street.

const BASE_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";

// The six pollutants the U.S. AQI is built from.
export type Pollutant =
  | "pm2_5" // fine particles (smoke, smog)
  | "pm10" // coarser particles (dust)
  | "ozone" // a gas, often high on hot summer afternoons
  | "nitrogen_dioxide" // a gas, mostly from traffic
  | "sulphur_dioxide" // a gas, mostly from industry
  | "carbon_monoxide"; // a gas, from burning fuel

const POLLUTANTS: Pollutant[] = [
  "pm2_5",
  "pm10",
  "ozone",
  "nitrogen_dioxide",
  "sulphur_dioxide",
  "carbon_monoxide",
];

// OUR format. The rest of the app only ever sees this.
export type AirQualityReport = {
  aqi: number; // overall U.S. AQI (0–500)
  mainPollutant: Pollutant; // the pollutant with the highest AQI, i.e. the one causing the score
  pollutantAqi: Record<Pollutant, number | null>; // AQI score for each pollutant
  concentrations: {
    // amounts in the air, in μg/m³
    pm2_5: number | null;
    pm10: number | null;
    ozone: number | null;
    nitrogen_dioxide: number | null;
  };
  forecast: { time: string; aqi: number }[]; // hourly AQI from now on, local time
  updatedAt: string; // local time of the current reading, e.g. "2026-11-27T21:00"
};

// The parts of Open-Meteo's answer we use. Values can be null when the model has a gap.
type OpenMeteoResponse = {
  current: Record<string, number | string | null> & { time: string };
  hourly: { time: string[]; us_aqi: (number | null)[] };
};

export async function fetchAirQuality(
  latitude: number,
  longitude: number,
): Promise<AirQualityReport> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    // What we want right now: the overall AQI, the AQI per pollutant, and the amounts.
    current: [
      "us_aqi",
      ...POLLUTANTS.map((p) => `us_aqi_${p}`),
      "pm2_5",
      "pm10",
      "ozone",
      "nitrogen_dioxide",
    ].join(","),
    hourly: "us_aqi", // the AQI for every hour, for the forecast
    forecast_days: "5",
    timezone: "auto", // give times in the location's local time
  });

  const response = await fetch(`${BASE_URL}?${params}`);
  if (!response.ok) {
    throw new Error(`Air quality request failed (HTTP ${response.status})`);
  }
  const data: OpenMeteoResponse = await response.json();
  return toReport(data);
}

// Translate Open-Meteo's answer into our AirQualityReport.
function toReport(data: OpenMeteoResponse): AirQualityReport {
  const current = data.current;
  const aqi = asNumber(current.us_aqi);
  if (aqi === null) {
    throw new Error("No air quality data for this location right now");
  }

  // AQI per pollutant, and the main one = the highest score.
  const pollutantAqi = {} as Record<Pollutant, number | null>;
  let mainPollutant: Pollutant = "pm2_5";
  let highest = -1;
  for (const pollutant of POLLUTANTS) {
    const value = asNumber(current[`us_aqi_${pollutant}`]);
    pollutantAqi[pollutant] = value;
    if (value !== null && value > highest) {
      highest = value;
      mainPollutant = pollutant;
    }
  }

  // Forecast: keep hours from the current reading onward, skipping gaps.
  // Times are "YYYY-MM-DDTHH:MM" strings, so comparing them as text works.
  const forecast: { time: string; aqi: number }[] = [];
  data.hourly.time.forEach((time, i) => {
    const hourAqi = data.hourly.us_aqi[i];
    if (time >= current.time && hourAqi !== null) {
      forecast.push({ time, aqi: hourAqi });
    }
  });

  return {
    aqi,
    mainPollutant,
    pollutantAqi,
    concentrations: {
      pm2_5: asNumber(current.pm2_5),
      pm10: asNumber(current.pm10),
      ozone: asNumber(current.ozone),
      nitrogen_dioxide: asNumber(current.nitrogen_dioxide),
    },
    forecast,
    updatedAt: current.time,
  };
}

// Open-Meteo's values are numbers, or null when there's no data.
function asNumber(value: number | string | null | undefined): number | null {
  return typeof value === "number" ? value : null;
}
