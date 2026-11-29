// Turns a U.S. AQI number into its official level, name and color.
//
// Source: U.S. EPA / AirNow, "AQI Basics": https://www.airnow.gov/aqi/aqi-basics/
// The six levels, their number ranges and their colors are the EPA's official ones.

export type AqiLevel =
  | "good"
  | "moderate"
  | "usg" // Unhealthy for Sensitive Groups
  | "unhealthy"
  | "very_unhealthy"
  | "hazardous";

export type AqiCategory = {
  level: AqiLevel;
  name: string; // shown to the user, always next to the color
  color: string; // EPA's official color for this level
  max: number; // the highest AQI in this level
};

// In order from best to worst. The order matters: see isAtLeast() below.
export const AQI_CATEGORIES: AqiCategory[] = [
  { level: "good", name: "Good", color: "#00E400", max: 50 },
  { level: "moderate", name: "Moderate", color: "#FFFF00", max: 100 },
  { level: "usg", name: "Unhealthy for Sensitive Groups", color: "#FF7E00", max: 150 },
  { level: "unhealthy", name: "Unhealthy", color: "#FF0000", max: 200 },
  { level: "very_unhealthy", name: "Very Unhealthy", color: "#8F3F97", max: 300 },
  // The scale officially tops out at 500, but readings can go higher; they're still Hazardous.
  { level: "hazardous", name: "Hazardous", color: "#7E0023", max: Infinity },
];

export function getAqiCategory(aqi: number): AqiCategory {
  // The first level whose maximum is at or above the AQI.
  // `?? last` is only a safety net; Infinity means it always finds one.
  return AQI_CATEGORIES.find((category) => aqi <= category.max) ?? AQI_CATEGORIES.at(-1)!;
}

// True if `level` is as bad as `threshold` or worse, e.g. isAtLeast("unhealthy", "usg") → true.
export function isAtLeast(level: AqiLevel, threshold: AqiLevel): boolean {
  const order = AQI_CATEGORIES.map((category) => category.level);
  return order.indexOf(level) >= order.indexOf(threshold);
}
