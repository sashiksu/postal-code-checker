import { COUNTRIES } from "../assets/index";

/**
 * Every bundled ISO 3166-1 alpha-2 country code, as a string-literal union.
 *
 * @example
 * const code: CountryCode = "DE";
 */
export type CountryCode = Extract<keyof typeof COUNTRIES, string>;
