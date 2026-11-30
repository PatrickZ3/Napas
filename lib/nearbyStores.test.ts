import { describe, expect, it } from "vitest";
import { mapsLink, parseStores, roundForPrivacy, type NominatimResult } from "./nearbyStores";

// Downtown Toronto
const HERE = { lat: 43.6532, lon: -79.3832 };

// Builds a Nominatim-style result.
function result(
  id: number,
  name: string,
  lat: number,
  lon: number,
  category = "amenity",
  type = "pharmacy",
  address?: NominatimResult["address"],
): NominatimResult {
  return { osm_type: "node", osm_id: id, lat: String(lat), lon: String(lon), category, type, name, address };
}

const sample: NominatimResult[] = [
  result(1, "Far Pharmacy", 43.67, -79.39),
  result(2, "Near Pharmacy", 43.654, -79.383, "amenity", "pharmacy", { house_number: "465", road: "Yonge Street" }),
  result(3, "Corner Hardware", 43.66, -79.385, "shop", "hardware"),
  result(4, "", 43.6533, -79.3833), // no name: skipped
  result(5, "Greendale Drugs", 43.657, -79.38, "shop", "chemist"),
  result(6, "A Café Called Pharmacy", 43.6535, -79.3835, "amenity", "cafe"), // wrong kind: skipped
  result(7, "Way Out Pharmacy", 43.70, -79.38), // about 5 km away: skipped
  result(2, "Near Pharmacy", 43.654, -79.383), // duplicate: skipped
];

describe("parseStores", () => {
  const stores = parseStores(sample, HERE.lat, HERE.lon);

  it("keeps named pharmacies and hardware stores within 3 km, closest first, no duplicates", () => {
    expect(stores.map((s) => s.name)).toEqual([
      "Near Pharmacy",
      "Greendale Drugs",
      "Corner Hardware",
      "Far Pharmacy",
    ]);
  });

  it("labels the kind of store", () => {
    expect(stores.find((s) => s.name === "Greendale Drugs")?.kind).toBe("Pharmacy");
    expect(stores.find((s) => s.name === "Corner Hardware")?.kind).toBe("Hardware store");
  });

  it("builds the address when there is one", () => {
    expect(stores[0].address).toBe("465 Yonge Street");
    expect(stores.find((s) => s.name === "Far Pharmacy")?.address).toBeUndefined();
  });

  it("shows at most 5 stores", () => {
    const many = Array.from({ length: 9 }, (_, i) => result(100 + i, `P${i}`, 43.65 + i * 0.001, -79.38));
    expect(parseStores(many, HERE.lat, HERE.lon)).toHaveLength(5);
  });
});

describe("roundForPrivacy", () => {
  it("keeps 2 decimal places (about 1 km)", () => {
    expect(roundForPrivacy(43.65321)).toBe(43.65);
    expect(roundForPrivacy(-79.38789)).toBe(-79.39);
  });
});

describe("mapsLink", () => {
  it("opens Apple Maps at the store", () => {
    const [store] = parseStores(sample, HERE.lat, HERE.lon);
    expect(mapsLink(store)).toBe("https://maps.apple.com/?q=Near+Pharmacy&ll=43.654%2C-79.383");
  });
});
