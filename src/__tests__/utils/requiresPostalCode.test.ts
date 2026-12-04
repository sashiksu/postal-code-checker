import { COUNTRIES } from "../../assets/index";
import { POSTAL_CODE_REQUIRED } from "../../assets/postalRequired";
import { configure } from "../../utils/configure";
import { requiresPostalCode } from "../../utils/requiresPostalCode";
import { resetConfig } from "../../utils/resetConfig";

describe("requiresPostalCode", () => {
  afterEach(() => resetConfig());

  it("returns true where the country requires a postal code", () => {
    expect(requiresPostalCode("US")).toBe(true);
    expect(requiresPostalCode("GB")).toBe(true);
    expect(requiresPostalCode("DE")).toBe(true);
  });

  it("returns false for a country with no postal code system", () => {
    expect(requiresPostalCode("AE")).toBe(false);
    expect(requiresPostalCode("HK")).toBe(false);
  });

  it("returns false where a postal code exists but is optional", () => {
    // Ireland has Eircodes, but upstream does not mark them as required.
    expect(requiresPostalCode("IE")).toBe(false);
  });

  it("accepts alpha-3 and lowercase codes", () => {
    expect(requiresPostalCode("USA")).toBe(true);
    expect(requiresPostalCode("usa")).toBe(true);
    expect(requiresPostalCode("us")).toBe(true);
    expect(requiresPostalCode("ARE")).toBe(false);
  });

  it("returns null for an unknown country, like getCountryByCode", () => {
    expect(requiresPostalCode("ZZ")).toBeNull();
    expect(requiresPostalCode("ZZZ")).toBeNull();
    expect(requiresPostalCode("")).toBeNull();
  });

  it("returns false for a country added through configure()", () => {
    configure({ countries: { XK: { patterns: ["/^\\d{5}$/"], example: ["10000"], country: "Kosovo" } } });
    expect(requiresPostalCode("XK")).toBe(false);
  });

  it("returns false when configure() removes a country's postal code system", () => {
    configure({ countries: { US: { patterns: [], example: [], country: "United States" } } });
    expect(requiresPostalCode("US")).toBe(false);
  });
});

describe("POSTAL_CODE_REQUIRED data", () => {
  it("is sorted, unique and lists only known countries", () => {
    expect([...POSTAL_CODE_REQUIRED].sort()).toEqual([...POSTAL_CODE_REQUIRED]);
    expect(new Set(POSTAL_CODE_REQUIRED).size).toBe(POSTAL_CODE_REQUIRED.length);
    for (const code of POSTAL_CODE_REQUIRED) expect(COUNTRIES).toHaveProperty(code);
  });

  it("never marks a country with no postal code pattern as required", () => {
    for (const code of POSTAL_CODE_REQUIRED) {
      expect(COUNTRIES[code as keyof typeof COUNTRIES].patterns.length).toBeGreaterThan(0);
    }
  });
});
