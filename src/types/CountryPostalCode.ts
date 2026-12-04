/**
 * One country's raw record in `COUNTRIES`. Empty `patterns` means the country
 * has no postal code system.
 *
 * @example
 * const de: CountryPostalCode = COUNTRIES.DE;
 * // { patterns: ["/^(?:\\d{5})$/"], example: ["26133", "53225"], isGenericRegex: false, country: "Germany" }
 */
export type CountryPostalCode = {
  patterns: string[];
  example: string[];
  isGenericRegex: boolean;
  country: string;
};
