# Adding a calculator

Every calculator is one file in `calculators/`. Drop the file in, run `npm run build`,
and the page, homepage card, sitemap entry and structured data are generated.

## Required properties

| Property | What it is |
|---|---|
| `slug` | URL path (`/my-slug/`). Lowercase letters, digits, dashes. Put your main keyword here. |
| `category` | Must match a category `id` declared in `site.config.mjs`. |
| `title` | The `<title>` tag. Pattern that works: `Main Keyword — Benefit (Qualifier)`. Keep under ~60 chars. |
| `h1` | On-page heading, usually shorter than `title`. |
| `description` | Meta description, ~150 chars, include the keyword and what the user gets. |
| `intro` | One sentence under the h1. |
| `fields` | Array of inputs (see below). |
| `compute` | The formula (see below). |

Optional: `explanation` (array of paragraphs → "How it works" section) and
`faqs` (array of `{q, a}` → FAQ section + FAQPage JSON-LD). **Use both** — they are
where the SEO value lives.

## Fields

```js
// number input
{ id: "rate", label: "Annual rate", type: "number",
  min: 0, max: 100, step: "any",   // validation attrs (optional)
  default: 8,                       // pre-filled value (optional but recommended —
                                    // the page then shows a live result immediately)
  placeholder: "8", unit: "%",      // cosmetic (optional)
  help: "Small hint under the input", // optional
  required: false }                 // default true; when false, empty → null

// select
{ id: "freq", label: "Compounding", type: "select", default: "12",
  options: [ { value: "12", label: "Monthly" }, { value: "1", label: "Yearly" } ] }
```

## compute(v)

Runs in the browser on every keystroke. `v` maps field ids to numbers (selects give
strings; optional empty fields give `null`). Return an array of rows — the first row is
rendered big:

```js
compute(v) {
  if (v.amount == null) return [];        // not enough input yet → no results shown
  return [
    { label: "Monthly payment", value: 123.45, format: "currency" },
    { label: "Rate as percent", value: 0.153, format: "percent" }, // fraction in, "15.3%" out
    { label: "Verdict", value: "Worth it" },                        // strings pass through
    { label: "Note", value: 42, hint: "Small gray text under the row" },
  ];
}
```

Formats: `number` (default, 2 decimals), `currency` (uses `site.config.mjs` locale +
currency), `percent` (expects a fraction), `integer`. Values are formatted with
`Intl.NumberFormat`, so they localize automatically.

Rules for `compute`: it is serialized into a plain browser script, so keep it
self-contained — no imports, no references to variables outside the function. `Math.*`
is fine.

## Checklist for a page that ranks

- [ ] Slug = the exact phrase people search ("mortgage-payoff-calculator")
- [ ] Title ≤ 60 chars with the keyword first
- [ ] 2–3 `explanation` paragraphs that actually teach the formula
- [ ] 2–4 `faqs` answering real related searches
- [ ] Sensible `default` values so visitors see a live result instantly
