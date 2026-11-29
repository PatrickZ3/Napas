// Plain-language names and descriptions for each pollutant, for the "What's in the air" section.
import type { Pollutant } from "./airQuality";

export const POLLUTANT_INFO: Record<Pollutant, { name: string; description: string }> = {
  pm2_5: {
    name: "Fine particles (PM2.5)",
    description: "tiny bits of smoke and smog that can reach deep into the lungs",
  },
  pm10: {
    name: "Coarse particles (PM10)",
    description: "dust and other larger particles",
  },
  ozone: {
    name: "Ozone (O₃)",
    description: "a gas that forms when pollution reacts in sunlight, often highest on hot afternoons",
  },
  nitrogen_dioxide: {
    name: "Nitrogen dioxide (NO₂)",
    description: "a gas mainly from traffic and burning fuel",
  },
  sulphur_dioxide: {
    name: "Sulphur dioxide (SO₂)",
    description: "a gas mainly from industry and burning fuel",
  },
  carbon_monoxide: {
    name: "Carbon monoxide (CO)",
    description: "a gas from burning fuel",
  },
};

// The order to list them in: particles first, since they're what masks help with.
export const POLLUTANT_ORDER: Pollutant[] = [
  "pm2_5",
  "pm10",
  "ozone",
  "nitrogen_dioxide",
  "sulphur_dioxide",
  "carbon_monoxide",
];
