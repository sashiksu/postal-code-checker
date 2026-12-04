import { AnyCountryCode } from "./AnyCountryCode";

/**
 * Full country record returned by `getCountryByCode()`.
 *
 * @example
 * const de: Country | null = getCountryByCode("DE");
 * de?.postalCodePatterns; // ["/^(?:\\d{5})$/"]
 * de?.examplePostalCodes; // ["26133", "53225"]
 */
export type Country = {
  postalCodePatterns: string[];
  examplePostalCodes: string[];
  isGenericRegex: boolean;
  countryName: string;
  countryCode: AnyCountryCode;
};
