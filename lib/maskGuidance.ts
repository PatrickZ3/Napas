// All mask advice in one place: every message and every rule.
// The human-readable version, with the reasoning, is docs/mask-guidance.md.
//
// Sources:
// - AQI levels: U.S. EPA / AirNow, https://www.airnow.gov/aqi/aqi-basics/
// - N95 is the most protective; masks don't filter gases; fit and facial hair; no masks under age 2:
//   CDC NIOSH, https://www.cdc.gov/niosh/bulletin/2025/wildfire-smoke.html
// - KN95 as a backup to N95; a poorly fitting respirator can be as bad as none:
//   U.S. EPA, https://www.epa.gov/node/297125
// - KN95/KF94 as N95 equivalents: Public Health Agency of Canada,
//   https://www.canada.ca/en/public-health/services/publications/healthy-living/using-respirator-mask-during-wildfire-smoke-events.html
//
// OUR OWN CHOICES (not official rules): the exact wording, which level each mask
// message starts at, and treating all four gases the same (the sources say masks
// don't filter gases in general).

import type { Pollutant } from "./airQuality";
import { getAqiCategory, isAtLeast, type AqiCategory, type AqiLevel } from "./aqi";

// Headline + mask line for each level.
export const LEVEL_MESSAGES: Record<AqiLevel, { headline: string; mask: string }> = {
  good: {
    headline: "Air quality is good. Have a nice day!",
    mask: "No mask needed.",
  },
  moderate: {
    headline: "Air quality is okay for most people.",
    mask: "No mask needed. Wear one if you'd like.",
  },
  usg: {
    headline: "Sensitive groups should take it easier outside.",
    mask: "Sensitive groups: an N95 or KN95 can help outdoors. Everyone else: your choice.",
  },
  unhealthy: {
    headline: "Everyone should limit time outside.",
    mask: "Wear an N95 outdoors (KN95/KF94 if that's what you have).",
  },
  very_unhealthy: {
    headline: "Limit time outside as much as you can.",
    mask: "Wear an N95, KN95 or P100 outdoors.",
  },
  hazardous: {
    headline: "Stay indoors if you can.",
    mask: "If you must go out, wear an N95 or P100.",
  },
};

// Masks filter particles, not gases. When a gas causes the bad air, a mask helps less.
export const GAS_MASK_MESSAGE =
  "Masks help less with this type of pollution. Reducing outdoor activity helps more.";

export const FIT_TIP =
  "Make sure your mask covers your nose and chin and seals around the edges. Facial hair stops a mask from sealing.";

export const YOUNG_CHILDREN_TIP =
  "Masks aren't recommended for children under 2. Keep them indoors when the air is bad.";

const GASES: Pollutant[] = ["ozone", "nitrogen_dioxide", "sulphur_dioxide", "carbon_monoxide"];

export type Advice = {
  category: AqiCategory; // level, name and color
  headline: string;
  mask: string;
  tips: string[]; // extra lines, only when the air is bad
};

export function getAdvice(aqi: number, mainPollutant: Pollutant): Advice {
  const category = getAqiCategory(aqi);
  const { headline, mask } = LEVEL_MESSAGES[category.level];

  // Only matters once we'd recommend a mask (Unhealthy for Sensitive Groups and worse).
  const gasIsTheCause = GASES.includes(mainPollutant) && isAtLeast(category.level, "usg");

  const tips: string[] = [];
  if (isAtLeast(category.level, "unhealthy") && !gasIsTheCause) tips.push(FIT_TIP);
  if (isAtLeast(category.level, "usg")) tips.push(YOUNG_CHILDREN_TIP);

  return {
    category,
    headline,
    mask: gasIsTheCause ? GAS_MASK_MESSAGE : mask,
    tips,
  };
}
