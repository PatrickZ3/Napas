import { describe, expect, it } from "vitest";
import { getAqiCategory, isAtLeast } from "./aqi";

describe("getAqiCategory", () => {
  // Check both edges of every level, so an off-by-one mistake is caught.
  it.each([
    [0, "Good"],
    [50, "Good"],
    [51, "Moderate"],
    [100, "Moderate"],
    [101, "Unhealthy for Sensitive Groups"],
    [150, "Unhealthy for Sensitive Groups"],
    [151, "Unhealthy"],
    [200, "Unhealthy"],
    [201, "Very Unhealthy"],
    [300, "Very Unhealthy"],
    [301, "Hazardous"],
    [500, "Hazardous"],
    [750, "Hazardous"], // above the official scale is still Hazardous
  ])("AQI %i is %s", (aqi, name) => {
    expect(getAqiCategory(aqi).name).toBe(name);
  });
});

describe("isAtLeast", () => {
  it("compares levels from best to worst", () => {
    expect(isAtLeast("unhealthy", "usg")).toBe(true);
    expect(isAtLeast("usg", "usg")).toBe(true);
    expect(isAtLeast("moderate", "usg")).toBe(false);
  });
});
