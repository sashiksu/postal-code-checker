import { CountryPostalCode } from "./CountryPostalCode";

/**
 * Shape of `COUNTRIES`: raw records keyed by alpha-2 code.
 *
 * @example
 * const data: PostalCodeData = COUNTRIES;
 * Object.keys(data).length; // 249
 */
export type PostalCodeData = {
  [countryCode: string]: CountryPostalCode;
};
