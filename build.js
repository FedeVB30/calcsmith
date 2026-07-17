// CalcSmith — zero-dependency static site generator for calculator sites.
// Reads site.config.mjs + calculators/*.mjs, writes a complete site to dist/.
import { readdirSync, mkdirSync, writeFileSync, copyFileSync, rmSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath, pathToFileURL } from "url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, "dist");
const site = (await import(pathToFileURL(join(ROOT, "site.config.mjs")).href)).default;

/* ---------- load & validate calculators ---------- */
const calcDir = join(ROOT, "calculators");
const calcs = [];
for (const f of readdirSync(calcDir).filter(f => f.endsWith(".mjs")).sort()) {
  const mod = (await import(pathToFileURL(join(calcDir, f)).href)).default;
  validate(mod, f);
  calcs.push(mod);
}
if (calcs.length === 0) throw new Error("No calculators found in calculators/");

function validate(c, file) {
  const fail = msg => { throw new Error(`${file}: ${msg}`); };
  for (const k of ["slug", "title", "h1", "description", "intro", "category", "fields", "compute"])
    if (!c[k]) fail(`missing required property "${k}"`);
  if (!/^[a-z0-9-]+$/.test(c.slug)) fail(`slug "${c.slug}" must be lowercase letters, digits and dashes`);
  if (!site.categories.some(cat => cat.id === c.category))
    fail(`category "${c.category}" is not declared in site.config.mjs`);
  if (!Array.isArray(c.fields) || c.fields.length === 0) fail("fields must be a non-empty array");
  for (const fld of c.fields) {
    if (!fld.id || !fld.label) fail("every field needs id and label");
    if (!["number", "select"].includes(fld.type)) fail(`field "${fld.id}": type must be "number" or "select"`);
    if (fld.type === "select" && !Array.isArray(fld.options)) fail(`field "${fld.id}": select needs options[]`);
  }
  if (typeof c.compute !== "function") fail("compute must be a function");
  const dup = calcs.find(x => x.slug === c.slug);
  if (dup) fail(`duplicate slug "${c.slug}"`);
}

/* ---------- helpers ---------- */
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const url = path => `${site.url}${path}`;

function shell({ title, description, path, body, jsonLd = [] }) {
  const ld = jsonLd.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n");
  const adsense = site.adsenseClientId
    ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(site.adsenseClientId)}" crossorigin="anonymous"></script>`
    : "<!-- AdSense: set adsenseClientId in site.config.mjs once your account is approved -->";
  return `<!DOCTYPE html>
<html lang="${esc(site.language)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url(path))}">
<link rel="stylesheet" href="/style.css">
<link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🧮</text></svg>">
<style>:root{--accent:${site.colors.accent};--accent-dark:${site.colors.accentDark}}</style>
${adsense}
${ld}
${site.headExtra || ""}
</head>
<body>
<header class="site-header">
<nav><a class="brand" href="/">${esc(site.name)}</a>
<div class="navlinks">${site.categories.map(c => `<a href="/#${esc(c.id)}">${esc(c.title)}</a>`).join("")}</div>
</nav>
</header>
<main>
${body}
</main>
<footer class="site-footer">
<p>${esc(site.footerNote)}</p>
<p><a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · © ${new Date().getFullYear()} ${esc(site.name)}</p>
</footer>
<script src="/runtime.js" defer></script>
<script src="/formulas.js" defer></script>
</body>
</html>`;
}

function fieldHtml(f) {
  const help = f.help ? `<small class="help">${esc(f.help)}</small>` : "";
  const unit = f.unit ? `<span class="unit">${esc(f.unit)}</span>` : "";
  if (f.type === "select") {
    const opts = f.options.map(o =>
      `<option value="${esc(o.value)}"${o.value === f.default ? " selected" : ""}>${esc(o.label)}</option>`).join("");
    return `<div class="field"><label for="${esc(f.id)}">${esc(f.label)}</label><select id="${esc(f.id)}">${opts}</select>${help}</div>`;
  }
  const attrs = [
    f.min !== undefined ? `min="${f.min}"` : "",
    f.max !== undefined ? `max="${f.max}"` : "",
    `step="${f.step ?? "any"}"`,
    f.placeholder !== undefined ? `placeholder="${esc(f.placeholder)}"` : "",
    f.default !== undefined ? `value="${esc(f.default)}"` : "",
    "inputmode=\"decimal\"",
  ].filter(Boolean).join(" ");
  return `<div class="field"><label for="${esc(f.id)}">${esc(f.label)}</label><div class="inwrap"><input type="number" id="${esc(f.id)}" ${attrs}>${unit}</div>${help}</div>`;
}

function calcPage(c) {
  const related = calcs.filter(x => x.category === c.category && x.slug !== c.slug).slice(0, 4);
  const cfg = {
    slug: c.slug,
    locale: site.locale,
    currency: site.currency,
    fields: c.fields.map(f => ({ id: f.id, type: f.type, required: f.required !== false })),
  };
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "WebApplication",
      name: c.h1, url: url(`/${c.slug}/`), applicationCategory: "UtilityApplication",
      operatingSystem: "Any", offers: { "@type": "Offer", price: "0" },
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: site.name, item: site.url },
        { "@type": "ListItem", position: 2, name: c.h1, item: url(`/${c.slug}/`) },
      ],
    },
  ];
  if (c.faqs?.length) jsonLd.push({
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: c.faqs.map(f => ({
      "@type": "Question", name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  });

  const body = `
<article class="calc">
<h1>${esc(c.h1)}</h1>
<p class="intro">${esc(c.intro)}</p>
<form class="calc-form" data-config='${JSON.stringify(cfg).replace(/'/g, "&#39;")}' autocomplete="off">
${c.fields.map(fieldHtml).join("\n")}
<div class="results" aria-live="polite"></div>
</form>
${c.explanation?.length ? `<section class="how"><h2>How it works</h2>${c.explanation.map(p => `<p>${esc(p)}</p>`).join("")}</section>` : ""}
${c.faqs?.length ? `<section class="faqs"><h2>FAQ</h2>${c.faqs.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}</section>` : ""}
${related.length ? `<section class="related"><h2>Related calculators</h2><ul>${related.map(r => `<li><a href="/${r.slug}/">${esc(r.h1)}</a></li>`).join("")}</ul></section>` : ""}
</article>`;
  return shell({ title: c.title, description: c.description, path: `/${c.slug}/`, body, jsonLd });
}

function indexPage() {
  const sections = site.categories.map(cat => {
    const items = calcs.filter(c => c.category === cat.id);
    if (!items.length) return "";
    return `<section id="${esc(cat.id)}"><h2>${esc(cat.title)}</h2><p class="blurb">${esc(cat.blurb)}</p>
<div class="cards">${items.map(c => `<a class="card" href="/${c.slug}/"><h3>${esc(c.h1)}</h3><p>${esc(c.intro)}</p></a>`).join("")}</div></section>`;
  }).join("\n");
  const body = `<div class="hero"><h1>${esc(site.name)}</h1><p>${esc(site.tagline)}</p></div>\n${sections}`;
  return shell({ title: `${site.name} — ${site.tagline}`, description: site.tagline, path: "/", body, jsonLd: [{ "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.url }] });
}

function textPage(title, path, paragraphs) {
  const body = `<article class="calc"><h1>${esc(title)}</h1>${paragraphs.map(p => `<p>${esc(p)}</p>`).join("")}</article>`;
  return shell({ title: `${title} — ${site.name}`, description: paragraphs[0], path, body });
}

/* ---------- write ---------- */
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

writeFileSync(join(OUT, "index.html"), indexPage());
for (const c of calcs) {
  mkdirSync(join(OUT, c.slug), { recursive: true });
  writeFileSync(join(OUT, c.slug, "index.html"), calcPage(c));
}

const about = site.aboutParagraphs ?? [
  `${site.name} is a collection of free online calculators. ${site.tagline}`,
  "Every calculator runs entirely in your browser — nothing you type is sent to a server.",
];
const privacy = site.privacyParagraphs ?? [
  "Your inputs never leave your browser: all calculations run locally on your device and are not transmitted or stored.",
  "This site may show ads served by third-party networks (such as Google AdSense) which may use cookies to personalize ads. You can opt out of personalized advertising in your ad settings.",
  "This site does not set cookies of its own and does not collect personal information.",
];
mkdirSync(join(OUT, "about"), { recursive: true });
writeFileSync(join(OUT, "about", "index.html"), textPage("About", "/about/", about));
mkdirSync(join(OUT, "privacy"), { recursive: true });
writeFileSync(join(OUT, "privacy", "index.html"), textPage("Privacy", "/privacy/", privacy));

// formulas.js — every calculator's compute() serialized for the browser
const fnSrc = c => {
  let src = c.compute.toString();
  if (/^\s*compute\s*\(/.test(src)) src = src.replace(/^\s*compute\s*/, "function ");
  return src;
};
writeFileSync(join(OUT, "formulas.js"),
  `window.CalcSmith = window.CalcSmith || {};\nwindow.CalcSmith.formulas = {\n${calcs.map(c => `  "${c.slug}": ${fnSrc(c)}`).join(",\n")}\n};\n`);

// sitemap + robots
const urls = ["/", ...calcs.map(c => `/${c.slug}/`), "/about/", "/privacy/"];
writeFileSync(join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${esc(url(u))}</loc></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${url("/sitemap.xml")}\n`);

// static assets
for (const f of ["style.css", "runtime.js"]) copyFileSync(join(ROOT, "static", f), join(OUT, f));
if (existsSync(join(ROOT, "static", "extra"))) {
  for (const f of readdirSync(join(ROOT, "static", "extra"))) copyFileSync(join(ROOT, "static", "extra", f), join(OUT, f));
}

console.log(`CalcSmith: built ${calcs.length} calculators + ${3} pages → dist/`);
