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

// --- For the "Mask guide" section (same ratings as docs/mask-guidance.md) ---

export type MaskOption = {
  name: string;
  stars: 1 | 2 | 3; // out of 3
  rating: string; // the rating in words, so stars are never the only signal
  note: string;
};

export const MASK_OPTIONS: MaskOption[] = [
  {
    name: "N95 / P100",
    stars: 3,
    rating: "Best",
    note: 'Look for "NIOSH" printed on it. When it seals well, it cuts the fine particles you breathe in at least 10 times. Head straps seal better than ear loops.',
  },
  {
    name: "KN95 / KF94",
    stars: 2,
    rating: "Good",
    note: "Canada treats these like an N95; the U.S. calls them a backup. Ear loops often seal less well.",
  },
  {
    name: "Surgical mask",
    stars: 1,
    rating: "Limited",
    note: "Not designed to seal to your face, so fine particles get in around the edges.",
  },
  {
    name: "Cloth mask, bandana or scarf",
    stars: 1,
    rating: "Limited",
    note: "Filters little of the fine particles in smoke and smog.",
  },
];

export const MASK_PRICE_NOTE = "A basic disposable mask is enough. Fit matters more than price.";

export const SENSITIVE_GROUPS =
  "Children, older adults, pregnant people, and people with asthma, COPD or heart disease.";
