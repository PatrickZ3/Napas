// Canada's Air Quality Health Index (AQHI): levels, colors, official health messages and mask advice.
//
// Source for the levels, the health messages and who is "at risk":
// Government of Canada, About the AQHI (page dated 2026-10-14):
// https://www.canada.ca/en/environment-climate-change/services/air-quality-health-index/about.html
//
// OUR OWN CHOICES (Environment Canada doesn't define these):
// - Rounding: decimals are rounded to the nearest whole number (minimum 1), and anything
//   above 10 is shown as "10+". A rounded 10 counts as High (the official ranges are
//   "7 to 10" for High and "10+" for Very High).
// - Colors: one color per number, approximating the blue → red official chart.
// - Mask advice per level (the official messages are about activity, not masks).

import type { Pollutant } from "./airQuality";
import { FIT_TIP, GAS_MASK_MESSAGE, YOUNG_CHILDREN_TIP } from "./maskGuidance";

export type AqhiLevel = "low" | "moderate" | "high" | "very_high";

type AqhiLevelInfo = {
  name: string; // shown next to the number, e.g. "Low risk"
  general: string; // official message for the general population
  atRisk: string; // official message for people at risk
  mask: string; // our mask advice
};

export const AQHI_LEVELS: Record<AqhiLevel, AqhiLevelInfo> = {
  low: {
    name: "Low risk",
    general: "Enjoy your usual outdoor activities.",
    atRisk: "Enjoy your usual outdoor activities.",
    mask: "No mask needed.",
  },
  moderate: {
    name: "Moderate risk",
    general:
      "Continue usual outdoor activities unless you have symptoms like coughing and throat irritation.",
    atRisk:
      "Consider reducing or rescheduling strenuous outdoor activities if you have symptoms like coughing or throat irritation.",
    mask: "No mask needed. Wear one if you'd like.",
  },
  high: {
    name: "High risk",
    general:
      "Consider reducing or rescheduling strenuous outdoor activities if you have symptoms like coughing and throat irritation.",
    atRisk: "Reduce or reschedule strenuous outdoor activities.",
    mask: "People at risk: an N95 or KN95 can help outdoors. Everyone else: your choice.",
  },
  very_high: {
    name: "Very high risk",
    general:
      "Reduce or reschedule strenuous outdoor activities, especially if you have symptoms like coughing and throat irritation.",
    atRisk: "Avoid strenuous activities outdoors.",
    mask: "Wear an N95 outdoors (KN95/KF94 if that's what you have).",
  },
};

export const AT_RISK_GROUPS =
  "Children, people over 65, pregnant people, and people with heart, lung or other health conditions.";

// Index 0 is AQHI 1, index 9 is AQHI 10, index 10 is "10+". Approximates the official chart.
const COLORS = [
  "#00CCFF", "#0099CC", "#006699", // 1–3 Low: blues
  "#FFFF00", "#FFCC00", "#FF9933", // 4–6 Moderate: yellow to orange
  "#FF6666", "#FF0000", "#CC0000", "#990000", // 7–10 High: reds
  "#660000", // 10+ Very high: dark red
];

export type AqhiReading = {
  rounded: number; // whole number, at least 1
  display: string; // what to show: "3", or "10+"
  level: AqhiLevel;
  color: string;
};

export function readAqhi(value: number): AqhiReading {
  const rounded = Math.max(1, Math.round(value));
  const level: AqhiLevel =
    rounded <= 3 ? "low" : rounded <= 6 ? "moderate" : rounded <= 10 ? "high" : "very_high";
  return {
    rounded,
    display: rounded > 10 ? "10+" : String(rounded),
    level,
    color: COLORS[Math.min(rounded, 11) - 1],
  };
}

const GASES: Pollutant[] = ["ozone", "nitrogen_dioxide", "sulphur_dioxide", "carbon_monoxide"];

export type AqhiAdvice = AqhiReading & AqhiLevelInfo & { tips: string[] };

// Same rules as the U.S. AQI advice (lib/maskGuidance.ts), mapped onto AQHI levels:
// High ≈ "Unhealthy for Sensitive Groups", Very high ≈ "Unhealthy" and worse.
// The AQHI doesn't say which pollutant is the cause, so we use Open-Meteo's main pollutant.
export function getAqhiAdvice(value: number, mainPollutant: Pollutant): AqhiAdvice {
  const reading = readAqhi(value);
  const info = AQHI_LEVELS[reading.level];
  const atLeastHigh = reading.level === "high" || reading.level === "very_high";
  const gasIsTheCause = GASES.includes(mainPollutant) && atLeastHigh;

  const tips: string[] = [];
  if (reading.level === "very_high" && !gasIsTheCause) tips.push(FIT_TIP);
  if (atLeastHigh) tips.push(YOUNG_CHILDREN_TIP);

  return { ...reading, ...info, mask: gasIsTheCause ? GAS_MASK_MESSAGE : info.mask, tips };
}
