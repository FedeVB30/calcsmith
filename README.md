# CalcSmith 🧮

**The zero-dependency static site generator for calculator websites that rank.**

Describe a calculator in one small JavaScript file — fields, formula, FAQ — and CalcSmith
builds a complete, fast, SEO-ready static site around it: semantic HTML, canonical URLs,
JSON-LD structured data (WebApplication + FAQPage + BreadcrumbList), sitemap, robots.txt,
dark mode, and a tiny client runtime that computes results as the user types. No frameworks,
no build chain, no `node_modules`*. Deploy the `dist/` folder anywhere.

> *Literally zero runtime and build dependencies. `npm install` installs nothing.

**Battle-tested, not theoretical:** CalcSmith is the generalized engine behind live niche
sites built with this exact pattern — [MeasureTwice](https://measuretwice-gilt.vercel.app)
(12 construction calculators) and [CuentasClaras](https://cuentasclaras-nine.vercel.app)
(7 Argentine finance calculators with build-time API data).

## Quickstart

```bash
git clone https://github.com/FedeVB30/calcsmith my-site
cd my-site
npm run dev        # build + preview at http://localhost:8080
```

Edit `site.config.mjs` (name, URL, colors, categories), then add calculators.

## Add a calculator in one file

Create `calculators/my-calc.mjs`:

```js
export default {
  slug: "loan-interest-calculator",
  category: "money",
  title: "Loan Interest Calculator — Total Cost of a Loan",
  h1: "Loan Interest Calculator",
  description: "Meta description that ranks.",
  intro: "One-line explanation shown under the title.",
  fields: [
    { id: "amount", label: "Loan amount", type: "number", min: 0, default: 10000 },
    { id: "rate", label: "Annual rate", type: "number", min: 0, default: 9, unit: "%" },
  ],
  compute(v) {
    if (v.amount == null || v.rate == null) return [];
    return [
      { label: "Yearly interest", value: v.amount * v.rate / 100, format: "currency" },
    ];
  },
  explanation: ["Paragraphs for the 'How it works' section — great for SEO."],
  faqs: [{ q: "A real question people search?", a: "A helpful answer. Rendered as FAQPage JSON-LD too." }],
};
```

Run `npm run build`. That's it — the page, the homepage card, the sitemap entry, the
structured data and the live-computing form all appear automatically.

`compute(v)` receives validated numeric values (or `null` for empty optional fields) and
returns result rows: `{ label, value, format?, hint? }` with formats `number` (default),
`currency`, `percent` (pass a fraction: `0.15` → `15%`), `integer`, or a plain string.

## Deploy

Any static host works. For Vercel: `npx vercel --prod` (a `vercel.json` is included).
For Netlify/Cloudflare Pages: publish directory `dist`, build command `node build.js`.
See [docs/deploy.md](docs/deploy.md).

## Monetize

Set `adsenseClientId` in `site.config.mjs` once your AdSense account is approved — the
loader tag is injected on every page and you manage placement with Auto ads. A
privacy-policy page (required by AdSense) is generated for you.

## Docs

- [Adding a calculator](docs/adding-a-calculator.md) — full field & result reference
- [Deploying](docs/deploy.md)
- [SEO basics for calculator sites](docs/seo-basics.md)

## CalcSmith Pro

The free version gives you the full engine and 3 example calculators. **CalcSmith Pro**
adds what takes weeks to research and write:

- **12+ ready-to-ship calculators** with researched SEO titles, explanations and FAQs
  (finance, construction, health, conversions)
- **Data-driven calculator pattern**: fetch live API data at build time with per-source
  fallback (the exact pattern behind CuentasClaras)
- **SEO playbook** for calculator sites: keyword research, interlinking, IndexNow script
- **AdSense integration guide** + launch checklist

→ **[Get CalcSmith Pro on Gumroad](https://gumroad.com/)** *(link goes live at launch)*

## License

MIT — build anything, including commercial sites. Attribution appreciated, not required.
