import { validatePostalCode } from "../utils/validatePostalCode";

// Formats that are easy to get wrong. Each case asserts what the generated
// libaddressinput pattern does; if upstream changes one of these, the test
// says which country and which input moved.

type Cases = { valid: string[]; invalid: string[] };

const CASES: Record<string, Cases> = {
  FR: {
    // Five digits, leading zero kept; overseas departments use 97x/98x.
    valid: ["75008", "01000", "20000", "97100", "98000"],
    // Corsica's department codes (2A/2B) are not postal codes.
    invalid: ["7500", "750080", "2A000", "2B200", "F-75008"],
  },
  PT: {
    // NNNN-NNN; the hyphen is part of the format.
    valid: ["1000-001", "2725-079", "9500-123"],
    invalid: ["1000", "1000001", "1000 001", "1000-01"],
  },
  NL: {
    // Four digits (no leading zero), optional space, two letters; SA, SD, SS excluded.
    valid: ["1234 AB", "1234AB", "1234 ab", "9999 ZZ", "1000 SB"],
    invalid: ["0123 AB", "1234 SA", "1234 SD", "1234 SS", "1234", "1234 A", "12345 AB"],
  },
  BY: {
    valid: ["220050", "223016"],
    invalid: ["22005", "2200500", "BY220050"],
  },
  IR: {
    // Ten digits, optionally split 5-5 by a hyphen.
    valid: ["1193612345", "11936-12345"],
    invalid: ["11936", "11936 12345", "119361234"],
  },
  MC: {
    // Monaco uses the 980xx block only.
    valid: ["98000", "98020"],
    invalid: ["98100", "06000", "MC98000"],
  },
  AR: {
    // Full CPA: province letter, four digits, three letters.
    valid: ["C1070AAM", "B1000TBU", "c1070aam"],
    invalid: ["1070", "C1070", "1070AAM", "I1070AAM", "C1070AA"],
  },
  NI: {
    valid: ["52000", "11001"],
    invalid: ["5200", "520000", "NI52000"],
  },
  IL: {
    // Seven digits today; the older five-digit form is still accepted.
    valid: ["9614303", "96143"],
    invalid: ["961430", "96143030", "961-4303"],
  },
  SE: {
    // Optional space after the third digit; must stay a string to keep its form.
    valid: ["11455", "114 55", "98499"],
    invalid: ["1145", "114-55", "SE-114 55", "114555"],
  },
  US: {
    // Five-digit ZIP, or ZIP+4 joined by a hyphen or a space; leading zero kept.
    valid: ["02134", "95014", "22162-1010", "22162 1010"],
    invalid: ["2134", "22162-101", "22162-", "221621010", "22162-10100"],
  },
};

describe.each(Object.entries(CASES))("%s", (country, { valid, invalid }) => {
  it.each(valid)("accepts %p", (code) => {
    expect(validatePostalCode(country, code)).toBe(true);
  });

  it.each(invalid)("rejects %p", (code) => {
    expect(validatePostalCode(country, code)).toBe(false);
  });
});
