import { POSTAL_CODE_REQUIRED } from "../assets/postalRequired";
import { AnyCountryCode } from "../types/AnyCountryCode";

import { getCountryByCode } from "./getCountryByCode";

/**
 * Whether a country requires a postal code in an address — for deciding
 * whether a form's postal-code field is mandatory, optional, or hidden.
 *
 * Generated from the `require` field of Google's libaddressinput data. A
 * country with no postal code system returns `false`, and so does a country
 * whose code exists but is optional (Ireland). Countries added through
 * `configure()` return `false`: upstream has no record for them.
 *
 * Accepts alpha-2 and alpha-3 codes, case-insensitively.
 *
 * @param countryCode - ISO 3166-1 alpha-2 or alpha-3 country code.
 * @returns `true` if required, `false` if not, `null` for an unknown country
 * (the same case in which `getCountryByCode` returns `null`).
 *
 * @example
 * requiresPostalCode("US");  // true
 * requiresPostalCode("GBR"); // true
 * requiresPostalCode("IE");  // false — Eircode exists but is optional
 * requiresPostalCode("AE");  // false — no postal code system
 * requiresPostalCode("ZZ");  // null  — unknown country
 */
export const requiresPostalCode = (countryCode: AnyCountryCode): boolean | null => {
  const alpha2 = getCountryByCode(countryCode)?.countryCode;
  if (!alpha2) return null;
  return POSTAL_CODE_REQUIRED.includes(alpha2);
};
