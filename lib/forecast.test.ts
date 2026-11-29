import { describe, expect, it } from "vitest";
import { dailyWorst, formatDay, formatHour, worstInNext24Hours, type HourlyAqi } from "./forecast";

// Builds an hourly forecast starting at `start` (e.g. "2026-11-29T21:00") from a list of AQIs.
function hours(start: string, aqis: number[]): HourlyAqi[] {
  const date = new Date(`${start}:00Z`);
  return aqis.map((aqi, i) => {
    const t = new Date(date.getTime() + i * 3600_000).toISOString().slice(0, 16);
    return { time: t, aqi };
  });
}

describe("worstInNext24Hours", () => {
  it("finds the highest hour", () => {
    const forecast = hours("2026-11-29T10:00", [30, 40, 120, 60]);
    expect(worstInNext24Hours(forecast)).toEqual({ time: "2026-11-29T12:00", aqi: 120 });
  });

  it("ignores hours beyond the next 24", () => {
    const forecast = hours("2026-11-29T00:00", [...Array(24).fill(20), 300]);
    expect(worstInNext24Hours(forecast)?.aqi).toBe(20);
  });

  it("picks the earlier hour on a tie", () => {
    const forecast = hours("2026-11-29T10:00", [50, 90, 90]);
    expect(worstInNext24Hours(forecast)?.time).toBe("2026-11-29T11:00");
  });

  it("returns null with no forecast", () => {
    expect(worstInNext24Hours([])).toBeNull();
  });
});

describe("dailyWorst", () => {
  it("skips today and gives each later day's highest AQI", () => {
    // Starts at 10 pm today: 2 hours today, then 24 hours tomorrow, then 24 the day after.
    const forecast = hours("2026-11-29T22:00", [
      500, 500, // today: ignored
      ...Array(23).fill(40), 85, // Nov 30: worst 85
      ...Array(24).fill(10), // Dec 1: worst 10
    ]);
    expect(dailyWorst(forecast)).toEqual([
      { date: "2026-11-30", aqi: 85 },
      { date: "2026-12-01", aqi: 10 },
    ]);
  });

  it("returns at most the requested number of days", () => {
    const forecast = hours("2026-11-29T00:00", Array(24 * 7).fill(30));
    expect(dailyWorst(forecast, 4)).toHaveLength(4);
  });
});

describe("formatHour", () => {
  it.each([
    ["2026-11-29T00:00", "12 am"],
    ["2026-11-29T09:00", "9 am"],
    ["2026-11-29T12:00", "12 pm"],
    ["2026-11-29T15:00", "3 pm"],
  ])("%s → %s", (time, expected) => {
    expect(formatHour(time)).toBe(expected);
  });
});

describe("formatDay", () => {
  it("gives the weekday of the date itself", () => {
    expect(formatDay("2026-11-30")).toBe("Mon");
    expect(formatDay("2026-12-06")).toBe("Sun");
  });
});
