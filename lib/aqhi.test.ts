import { describe, expect, it } from "vitest";
import { AQHI_LEVELS, getAqhiAdvice, readAqhi } from "./aqhi";
import { distanceInKm, pickNearestStation, type Station } from "./canadaAqhi";
import { FIT_TIP, GAS_MASK_MESSAGE, YOUNG_CHILDREN_TIP } from "./maskGuidance";

describe("readAqhi", () => {
  it.each([
    [0.2, "1", "low"], // never below 1
    [2.46, "2", "low"],
    [3.4, "3", "low"],
    [3.5, "4", "moderate"],
    [6.4, "6", "moderate"],
    [6.5, "7", "high"],
    [10.4, "10", "high"], // a rounded 10 is still High
    [10.5, "10+", "very_high"],
    [14, "10+", "very_high"],
  ])("%d shows as %s (%s)", (value, display, level) => {
    const reading = readAqhi(value);
    expect(reading.display).toBe(display);
    expect(reading.level).toBe(level);
  });
});

describe("getAqhiAdvice", () => {
  it("low: official message, no mask, no tips", () => {
    const advice = getAqhiAdvice(2, "pm2_5");
    expect(advice.general).toBe("Enjoy your usual outdoor activities.");
    expect(advice.mask).toBe("No mask needed.");
    expect(advice.tips).toEqual([]);
  });

  it("high: mask for people at risk, children tip", () => {
    const advice = getAqhiAdvice(8, "pm2_5");
    expect(advice.atRisk).toBe("Reduce or reschedule strenuous outdoor activities.");
    expect(advice.mask).toBe(AQHI_LEVELS.high.mask);
    expect(advice.tips).toEqual([YOUNG_CHILDREN_TIP]);
  });

  it("very high: N95 for everyone, fit tip and children tip", () => {
    const advice = getAqhiAdvice(11, "pm2_5");
    expect(advice.mask).toBe(AQHI_LEVELS.very_high.mask);
    expect(advice.tips).toEqual([FIT_TIP, YOUNG_CHILDREN_TIP]);
  });

  it("high with ozone as the cause: masks help less, no fit tip", () => {
    const advice = getAqhiAdvice(11, "ozone");
    expect(advice.mask).toBe(GAS_MASK_MESSAGE);
    expect(advice.tips).not.toContain(FIT_TIP);
  });
});

describe("pickNearestStation", () => {
  const now = Date.parse("2026-11-29T23:30:00Z");
  const station = (name: string, latitude: number, longitude: number, observedAt = "2026-11-29T23:00:00Z"): Station => ({
    id: name, name, latitude, longitude, aqhi: 3, observedAt, observedAtText: "",
  });

  it("picks the closest station", () => {
    const result = pickNearestStation(
      [station("Far", 43.75, -79.23), station("Near", 43.67, -79.39)],
      43.65, -79.38, now,
    );
    expect(result?.station.name).toBe("Near");
  });

  it("ignores stations more than 25 km away", () => {
    expect(pickNearestStation([station("Hamilton", 43.26, -79.87)], 43.65, -79.38, now)).toBeNull();
  });

  it("ignores readings older than 6 hours", () => {
    const old = station("Old", 43.66, -79.38, "2026-11-29T10:00:00Z");
    expect(pickNearestStation([old], 43.65, -79.38, now)).toBeNull();
  });

  it("returns null with no stations (e.g. outside Canada)", () => {
    expect(pickNearestStation([], 39.9, 116.4, now)).toBeNull();
  });
});

describe("distanceInKm", () => {
  it("Toronto to Ottawa is about 350 km", () => {
    expect(distanceInKm(43.65, -79.38, 45.42, -75.7)).toBeGreaterThan(340);
    expect(distanceInKm(43.65, -79.38, 45.42, -75.7)).toBeLessThan(360);
  });
});
