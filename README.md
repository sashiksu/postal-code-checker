# 📮 postal-code-checker

**Validate postal codes and ZIP codes for 249 countries. TypeScript-first. Zero dependencies.**

[![npm version](https://img.shields.io/npm/v/postal-code-checker.svg)](https://www.npmjs.com/package/postal-code-checker)
[![npm downloads](https://img.shields.io/npm/dm/postal-code-checker.svg)](https://www.npmjs.com/package/postal-code-checker)
[![bundle size](https://img.shields.io/bundlephobia/minzip/postal-code-checker.svg)](https://bundlephobia.com/package/postal-code-checker)
[![types](https://img.shields.io/npm/types/postal-code-checker.svg)](https://www.npmjs.com/package/postal-code-checker)
[![zero dependencies](https://img.shields.io/badge/dependencies-0-success.svg)](./package.json)
[![license](https://img.shields.io/npm/l/postal-code-checker.svg)](./LICENSE)

<p align="center">
  <img src="https://raw.githubusercontent.com/sashiksu/postal-code-checker/master/docs/hero.gif" alt="Validating postal codes for 249 countries in real time" width="480" />
</p>

**Prefer to try before installing?**

<p align="center">
  <a href="https://sashiksu.github.io/postal-code-checker/">
    <img src="https://img.shields.io/badge/%F0%9F%9A%80%20%20Launch%20the%20Live%20Demo-171717?style=for-the-badge&labelColor=171717&color=ff6b35" alt="Launch the Live Demo" height="56" />
  </a>
</p>

Browse the full 249-country dataset, run single and batch validations, and edit live code right in the browser — no install required.

Powered by Google's [`libaddressinput`](https://github.com/google/libaddressinput) — the same dataset behind Chromium, Android, and Google Pay address forms.

<details>
<summary><b>Contents</b></summary>

- [Quick start](#-quick-start)
- [Why postal-code-checker?](#-why-postal-code-checker)
- [Use cases](#-use-cases)
- [API Reference](#-api-reference)
- [Types](#️-types)
- [Migration Guide](#-migration-guide)
- [Roadmap](#️-roadmap)
- [Data Sources](#-data-sources)
- [Contributing](#-contributing)
- [License](#-license)

</details>

---

## ⚡ Quick start

```bash
npm install postal-code-checker
```

```ts
import { validatePostalCode, validatePostalCodes } from "postal-code-checker";

validatePostalCode("US", "90210");          // → true
validatePostalCode("CA", "k1a 0t6");         // → true  (case + whitespace tolerant)
validatePostalCode("GBR", "SW1A 1AA");       // → true  (alpha-3 works too)

validatePostalCodes("US", ["12345", "oops"]); // → [true, false]
```

List the supported countries, for a country picker:

```ts
import { getAllCountries } from "postal-code-checker";

getAllCountries(); // → [{ countryName: "Andorra", countryCode: "AD" }, … 249 entries]
```

It validates the **format** of a postal code, not whether the code or address actually exists.

Works in **React, Next.js, Vue, Svelte, Angular, Node.js, Deno, Bun, and plain browser JS** — no framework assumptions. In Angular, Next.js and Vite it loads as native ESM: no CommonJS warning and no `process` polyfill.

---

## 💡 Why postal-code-checker?

Most postal-code libraries ship a hand-written list of regexes. Someone typed
them in once, and they drift quietly as postal authorities change formats.

**This one is generated, not typed.** Every pattern is regenerated from Google's
first-party [`libaddressinput`](https://github.com/google/libaddressinput)
Address Data Service — the dataset behind Chromium, Android, and Google Pay
address forms — and the release is **blocked if the bundled data has drifted
from upstream**. `src/assets/index.ts` carries a snapshot date, and
`npm run sync:check` fails the publish if it is stale. The data is not a
one-time import; it is a build output with a provenance trail.

That is what the rest of the feature list rests on:

- 🌍 **249 countries** — the full ISO 3166-1 alpha-2 and alpha-3 list, including
  the countries that have **no postal system at all**, where the correct answer
  is "this field does not apply" rather than a false rejection.
- 🔄 **Regenerated per release, drift-gated** — a stale dataset cannot ship.
- 📋 **Batch API** — `validatePostalCodes(country, codes[])` returns an index-aligned `boolean[]`. Designed for CSV imports, bulk address uploads, and form arrays.
- 🧩 **Extensible at runtime** — `configure()` registers your own countries or
  overrides a bundled one. Codes outside ISO 3166-1 (Kosovo, internal region
  codes) work without forking the package.
- 🔎 **More than a boolean** — `format()` returns the canonical storable form,
  `guessCountries()` infers candidates from a bare code.
- 🔤 **Alpha-2 and alpha-3 both work** — call with `"US"` or `"USA"`, `"GB"` or `"GBR"`. No branching at your call sites.
- ✨ **Forgiving input** — case-insensitive and whitespace-tolerant. `"k1a 0t6"`, `" K1A 0T6 "`, and `"K1A0T6"` all validate equivalently where the country allows it.
- 🪶 **Zero dependencies, TypeScript-first, dual ESM + CommonJS** — bundled
  `.d.ts`, no `@types/*` install, `import` and `require()` both resolve through
  a strict `exports` map.
- 🌐 **Framework-agnostic** — React, Next.js, Vue, Svelte, Angular, Node.js, Deno, Bun, plain browser JS.

---

## 🧩 Use cases

<details>
<summary><b>Ecommerce checkout — validate ZIP before hitting your address API</b></summary>

```ts
import { validatePostalCode } from "postal-code-checker";

function onZipBlur(country: string, zip: string) {
  if (!validatePostalCode(country, zip)) {
    return "Please check your postal code.";
  }
  // safe to POST to /address-lookup
}
```

</details>

<details>
<summary><b>React Hook Form — drop-in custom validator</b></summary>

```tsx
import { useForm } from "react-hook-form";
import { validatePostalCode } from "postal-code-checker";

const { register } = useForm<{ country: string; postal: string }>();

<input
  {...register("postal", {
    validate: (value, { country }) =>
      validatePostalCode(country, value) || "Invalid postal code",
  })}
/>
```

</details>

<details>
<summary><b>CSV / bulk import sanity check — batch API</b></summary>

```ts
import { validatePostalCodes } from "postal-code-checker";

const rows = await parseCsv("./addresses.csv");
const postals = rows.map((r) => r.postal);
const results = validatePostalCodes("US", postals);

const bad = rows.filter((_, i) => !results[i]);
console.log(`${bad.length} rows need review`);
```

Batch calls avoid N regex compiles — one country lookup, N matches. Index-aligned output so you can zip results back to input rows.

</details>

<details>
<summary><b>Next.js server action — country-aware validation</b></summary>

```ts
"use server";
import { validatePostalCode } from "postal-code-checker";

export async function submitAddress(data: FormData) {
  const country = String(data.get("country"));
  const postal = String(data.get("postal"));
  if (!validatePostalCode(country, postal)) {
    return { error: "Invalid postal code for that country" };
  }
  // persist…
}
```

</details>

<details>
<summary><b>Address autocomplete fallback — when no API is available</b></summary>

```ts
import { getCountryByCode } from "postal-code-checker";

const country = getCountryByCode("DE");
// country.examplePostalCodes → ["10115"]  ← use as placeholder
// country.postalCodePatterns → anchored regex strings, safe to render
```

</details>

---

## 📚 API Reference

### `validatePostalCode(countryCode, postalCode): boolean`

Validates a single postal code against a country. Accepts both alpha-2 and alpha-3 ISO 3166-1 codes. Input is trimmed and uppercased before matching, so `"k1a 0t6"`, `" K1A 0T6 "`, and `"K1A0T6"` all validate equivalently where the country allows it.

### `validatePostalCodes(countryCode, postalCodes): boolean[]`

Validates an array of postal codes against one country and returns an index-aligned array of results. Unique to this package — use it for CSV imports, bulk address uploads, and form arrays.

### `format(countryCode, postalCode): string | null` — _new in 2.1_

Returns the canonical form of a valid postal code (trimmed, uppercased), ready to store in a database. Returns `null` when the input doesn't match the country's pattern or the country has no postal code system. Accepts alpha-2 and alpha-3.

```ts
format("CA", "k1a 0t6"); // → "K1A 0T6"
format("US", "  12345 "); // → "12345"
format("US", "ABC12");    // → null
```

### `guessCountries(postalCode): CountryOption[]` — _new in 2.1_

Given a postal code with no country context, returns every country whose pattern accepts the input. Sorted alphabetically by `countryName` — ready to render as a picker. Countries with no postal code system are excluded.

```ts
guessCountries("K1A 0T6");
// → [{ countryName: "Canada", countryCode: "CA" }]

guessCountries("12345");
// → [{ countryName: "Algeria", ... }, { countryName: "Germany", ... }, ...]
```

### `inferSubdivision(countryCode, postalCode): Subdivision[]` — _new in 2.3_

Resolves a postal code to the state or province it belongs to — for auto-filling a region field from a ZIP, offline, with no API call. The postal code is validated first, so an invalid code never returns a wrong guess. Always an array sorted by code: subdivision prefixes overlap, so some codes genuinely belong to more than one region.

```ts
inferSubdivision("US", "90210");   // → [{ code: "CA", name: "California" }]
inferSubdivision("CA", "K1A 0T6"); // → [{ code: "ON", name: "Ontario" }, { code: "QC", name: "Quebec" }]
inferSubdivision("US", "999999");  // → []  (not a valid US ZIP)
```

`code` is the ISO 3166-2 subdivision code without the country prefix (`"CA"`, not `"US-CA"`).

### `getSubdivisions(countryCode): Subdivision[]` — _new in 2.3_

Every subdivision the dataset knows for a country, sorted by code — ready to render as a picker. `[]` when there is no data.

### `hasSubdivisionData(countryCode): boolean` — _new in 2.3_

Whether subdivision data exists for a country. Use it to tell "no data for this country" apart from "the code matched nothing" — both make `inferSubdivision` return `[]`.

### `isInSubdivision(countryCode, postalCode, subdivision): boolean` — _new in 2.3_

Whether a postal code is valid **and** belongs to a specific subdivision (the unprefixed ISO 3166-2 code). Kept separate from `validatePostalCode` so consumers who only validate never bundle the subdivision dataset.

```ts
isInSubdivision("US", "90210", "CA"); // → true
isInSubdivision("US", "90210", "NY"); // → false
```

### `getPostalLabel(countryCode): string` — _new in 2.3_

The name a country uses for its postal code, for labelling a form field per country instead of showing "ZIP code" worldwide. Defaults to `"postal code"`.

```ts
getPostalLabel("US"); // → "ZIP code"
getPostalLabel("IN"); // → "PIN code"
getPostalLabel("IE"); // → "Eircode"
getPostalLabel("DE"); // → "postal code"
```

> **Subdivision coverage.** The upstream dataset publishes subdivision postal prefixes for **24 of 249 countries** — including the US, Canada, Brazil, India, Japan, Australia and Mexico, but **not** the UK, Germany, France or China. `inferSubdivision` returns `[]` for the rest; use `hasSubdivisionData()` to tell that apart from a validation failure. Subdivision data is tree-shaken out of the default import, so consumers who only validate pay nothing for it.

### `requiresPostalCode(countryCode): boolean | null` — _new in 2.4_

Whether a country requires a postal code in an address, for deciding whether to make the field mandatory, optional, or hide it. Generated from the libaddressinput `require` field. Returns `null` for an unknown country, the same case in which `getCountryByCode` returns `null`.

```ts
requiresPostalCode("US");  // → true
requiresPostalCode("GBR"); // → true  (alpha-3 works too)
requiresPostalCode("IE");  // → false (Eircode exists but is optional)
requiresPostalCode("AE");  // → false (no postal code system)
requiresPostalCode("ZZ");  // → null  (unknown country)
```

### `getCountryByCode(countryCode): Country | null`

Returns the full country record (patterns, example codes, name, 2-letter code) or `null` if unknown. Accepts alpha-2 or alpha-3. `postalCodePatterns` is a `string[]` — most countries have one entry, some (e.g. GB with BFPO) have several.

### `getAllCountries(): CountryOption[]`

Returns `{ countryName, countryCode }[]` for every supported country, sorted alphabetically.

### `configure(config): void` — _new in 2.1_

Registers a user-supplied country dataset in one call, typically at app boot. Each entry either replaces a built-in country (when the alpha-2 key matches) or adds a brand-new country. Every utility in the package honors the override immediately — no call-site changes needed.

```ts
import { configure, validatePostalCode } from "postal-code-checker";

configure({
  countries: {
    // Kosovo — not in ISO 3166-1, so not in the bundled dataset
    XK: {
      patterns: ["/^(?:[1-7]\\d{4})$/"],
      example: ["10000", "20000"],
      country: "Kosovo",
      alpha3: "XKX",
    },
  },
});

validatePostalCode("XK", "10000");  // → true
validatePostalCode("XKX", "10000"); // → true (alpha-3 works)
```

Replace semantics per country, idempotent across calls, and a fail-fast `ConfigurationError` on bad input. Full guide: [`docs/CONFIGURATION.md`](./docs/CONFIGURATION.md).

> **SSR / multi-tenant:** `configure()` is a module-level singleton and isn't designed for per-request overrides. If you need that, [open an issue](https://github.com/sashiksu/postal-code-checker/issues/new) describing your use case.

### `resetConfig(): void` — _new in 2.1_

Discards any active `configure()` override and restores the bundled defaults. Primary use cases: test teardown (`afterEach(resetConfig)`), scenario switching, HMR.

```ts
afterEach(() => {
  resetConfig();
});
```

### `usePostalCodeValidation()` — _deprecated since 1.1.0_

Retained for backward compatibility; delegates to the top-level `validatePostalCode`. Kept functional in 2.x; scheduled for removal in 3.0. Prefer the top-level exports in new code.

---

## 🏷️ Types

```typescript
type CountryCode = string; // ISO 3166-1 alpha-2 ("US") or alpha-3 ("USA")

type AnyCountryCode = CountryCode | (string & {});
// preserves autocomplete for known codes while accepting runtime-added ones

type Country = {
  postalCodePatterns: string[];  // regex strings wrapped in slashes, e.g. "/^\\d{5}$/"
  examplePostalCodes: string[];
  isGenericRegex: boolean;
  countryName: string;
  countryCode: AnyCountryCode;
};

// Shape accepted by configure()
type PostalCodeConfig = {
  countries: {
    [countryCode: string]: {
      patterns: string[];   // each entry wrapped in slashes, e.g. "/^\\d{5}$/"
      example: string[];
      country: string;
      alpha3?: string;      // optional 3-letter uppercase alpha-3 code
    };
  };
};
```

---

## 🔄 Migration Guide

> **Coming from a different postal-code library?** See [`docs/SWITCHING.md`](./docs/SWITCHING.md) — covers the common one-line equivalents, batch API migration, and the argument-order gotcha that trips most swaps.

### From v1.x → v2.0 (data-shape breaking change)

v2.0 switches to Google's `libaddressinput` dataset and renames the regex field on the `Country` record. The runtime API (`validatePostalCode`, `validatePostalCodes`, `getCountryByCode`, `getAllCountries`) is unchanged — but anything reading `country.postalCodeRegex` directly needs an update.

**Before (v1.x):**

```ts
const country = getCountryByCode("US");
const regex = new RegExp(country.postalCodeRegex.slice(1, -1));
regex.test("12345");
```

**After (v2.0):**

```ts
const country = getCountryByCode("US");
const ok = country.postalCodePatterns.some((wrapped) =>
  new RegExp(wrapped.slice(1, -1)).test("12345")
);
```

If you were only calling `validatePostalCode` / `validatePostalCodes`, nothing changes — normalization and return types are identical.

**Also note:**
- `country.countryName` values follow Google's canonical spelling — e.g. `"United States"` (was `"United States of America"`), `"Russia"` (was `"Russian Federation"`). Update any string pins in tests or UI copy.
- A handful of previously-orphan alpha-3 codes (Åland, Martinique, Réunion, Puerto Rico, etc.) now resolve correctly through `getCountryByCode`.

### From `usePostalCodeValidation` (v1.0.x) → `validatePostalCode` (v1.1.0+)

```js
// Before
import { usePostalCodeValidation } from "postal-code-checker";
const { validatePostalCode } = usePostalCodeValidation();

// After
import { validatePostalCode } from "postal-code-checker";
```

The `usePostalCodeValidation` name followed React's hook naming convention, which confused non-React users and tripped the `react-hooks/rules-of-hooks` lint rule even though it's not an actual hook. The new direct API works identically in React, Node.js, Vue, Angular, Svelte, or plain JavaScript.

`usePostalCodeValidation` still exists in 2.x and delegates to the new implementation. Scheduled for removal in 3.0.

---

## 🗺️ Roadmap

### ✅ Shipped

- `requiresPostalCode()` — whether a country's addresses require a postal code, generated from upstream data _(2.4.0)_
- JSDoc `@example` on every public export, shipped in the bundled `.d.ts` _(2.4.0)_
- ES2020 build target — smaller bundle, no ES5 helpers _(2.4.0)_
- `inferSubdivision()` + `getSubdivisions()` + `hasSubdivisionData()` + `isInSubdivision()` — resolve a postal code to its state/province from Google's `sub_zips` prefixes (24 countries) _(2.3.0)_
- `getPostalLabel()` — the name a country uses for its postal code, for per-country form labels _(2.3.0)_
- `exports` map + native `.mjs` ESM build; `NOTICE` data license corrected to CC-BY 4.0 _(2.2.0)_
- `configure()` + `resetConfig()` — user-supplied country overrides and brand-new countries via a single-place config _(2.1.0)_
- `format()` — canonical storable form, or `null` if invalid _(2.1.0)_
- `guessCountries()` — countries whose pattern accepts an input _(2.1.0)_
- Swap data source to Google `libaddressinput` _(2.0.0)_
- Reproducible data pipeline — `sync:data` + `sync:check` guard against upstream drift _(2.0.0)_
- `postalCodePatterns: string[]` — support countries with multiple valid patterns _(2.0.0)_
- Interactive demo site at [sashiksu.github.io/postal-code-checker](https://sashiksu.github.io/postal-code-checker/) _(2.0.0)_
- Full ISO 3166-1 coverage (249 countries, zero generic fallbacks) _(2.0.0)_
- Batch validation (`validatePostalCodes`) _(1.1.0)_
- Case + whitespace tolerant input _(1.1.0)_
- ISO 3166-1 alpha-3 support _(1.1.0)_
- Full unit-test coverage of utility functions _(1.1.0)_

### 🔜 Planned

- `createValidator()` factory for SSR / multi-tenant use cases (if demand shows up)
- Removal of deprecated `usePostalCodeValidation` _(3.0.0)_

---

## 📊 Data Sources

Postal code patterns, country names, example codes, and subdivision prefixes come from Google's [`libaddressinput`](https://github.com/google/libaddressinput) project, fetched from `https://chromium-i18n.appspot.com/ssl-aggregate-address/data/<CC>`. The same dataset powers address forms in Chromium, Android, and Google Pay. `libaddressinput` licenses its source code under Apache-2.0 and its **data under CC-BY 4.0**; only the data is used here, so CC-BY 4.0 applies.

`scripts/sync-postal-data.ts` regenerates `src/assets/index.ts` from upstream; `npm run sync:check` runs in CI and in `prepublishOnly` to block releases whose on-disk data has drifted from the script's output.

See [`NOTICE`](./NOTICE) for the upstream CC-BY 4.0 data attribution.

Prior to v2.0.0, data was sourced from the European Central Bank (ECB), retrieved 4 Aug 2024.

---

## 🤝 Contributing

Pull requests welcome. See **[`CONTRIBUTING.md`](./CONTRIBUTING.md)** for local setup, the country-data workflow (upstream-first via `libaddressinput`), and maintainer sync steps.

Quick start:

1. Branch from `master`: `git checkout -b feature/<short-desc>` or `bugfix/<short-desc>`.
2. Add or update tests under `src/__tests__/` for any behavior change.
3. Follow existing style — `npm run prettier` and `npm run lint` ship configs.
4. Open a PR targeting `master`.

Found a bug, missing country, or want to propose a feature? Use the [structured issue templates](./.github/ISSUE_TEMPLATE). For security issues, see [`SECURITY.md`](./SECURITY.md).

---

## 📄 License

[MIT](./LICENSE)
