import { describe, expect, it } from "vitest";
import { parseSavedPlace } from "./savedPlace";

describe("parseSavedPlace", () => {
  it("reads back a saved city", () => {
    const raw = JSON.stringify({ name: "Toronto", detail: "Ontario, Canada", countryCode: "CA", latitude: 43.7, longitude: -79.4 });
    expect(parseSavedPlace(raw)).toEqual({
      name: "Toronto", detail: "Ontario, Canada", countryCode: "CA", latitude: 43.7, longitude: -79.4,
    });
  });

  it('renames a saved "Your location" to "Your last location"', () => {
    const raw = JSON.stringify({ name: "Your location", latitude: 43.7, longitude: -79.4 });
    expect(parseSavedPlace(raw)?.name).toBe("Your last location");
  });

  it("returns null when nothing is saved", () => {
    expect(parseSavedPlace(null)).toBeNull();
  });

  it("returns null for broken or incomplete data", () => {
    expect(parseSavedPlace("not json")).toBeNull();
    expect(parseSavedPlace(JSON.stringify({ name: "Toronto" }))).toBeNull();
  });
});
