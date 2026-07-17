// Everything about YOUR site lives here. The generator reads this file at build time.
export default {
  // Basics
  name: "MyCalcSite",
  tagline: "Fast, free calculators that just work.",
  url: "https://example.com", // no trailing slash — used for canonical URLs and sitemap
  language: "en", // <html lang="">
  locale: "en-US", // number formatting (Intl.NumberFormat)
  currency: "USD", // used by results with format: "currency"

  // Look & feel (CSS custom properties — see static/style.css)
  colors: {
    accent: "#0369a1", // links, buttons, highlights
    accentDark: "#38bdf8", // same, in dark mode
  },

  // Categories shown on the homepage, in this order.
  // Every calculator declares `category` matching an id here.
  categories: [
    { id: "everyday", title: "Everyday", blurb: "Quick math for daily life." },
    { id: "money", title: "Money", blurb: "Interest, growth and savings." },
  ],

  // Footer
  footerNote: "Results are estimates for informational purposes only.",

  // Monetization — leave empty until your AdSense account is approved.
  // When set (e.g. "ca-pub-1234567890123456"), the AdSense loader tag is
  // injected on every page. Ad placement is then managed from your AdSense
  // dashboard (Auto ads) — no template changes needed.
  adsenseClientId: "",

  // Optional: HTML snippet injected before </head> on every page.
  // Use it for analytics, site verification meta tags, etc.
  headExtra: "",
};
