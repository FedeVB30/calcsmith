# Deploying

CalcSmith outputs plain static files to `dist/`. Any static host serves them.

Before deploying, set `url` in `site.config.mjs` to your real domain — it feeds the
canonical URLs and the sitemap.

## Vercel (fastest)

```bash
npx vercel --prod
```

The included `vercel.json` sets the build command and output directory. Every
`git push` (if you connect the repo) or `vercel --prod` rebuilds the site.

## Netlify

Build command `node build.js`, publish directory `dist`. No plugins needed.

## Cloudflare Pages

Framework preset: None. Build command `node build.js`, output directory `dist`.

## GitHub Pages

Build locally (or in an Action) and push `dist/` to the `gh-pages` branch. Note that
project pages live under a subpath (`user.github.io/repo/`) — set `url` accordingly.

## After the first deploy

1. Verify the site in Google Search Console (add the verification meta tag via
   `headExtra` in `site.config.mjs`).
2. Submit `https://yourdomain.com/sitemap.xml` in Search Console.
3. Be patient: new sites typically take weeks to index and 6–12 months to build
   meaningful search traffic. That timeline is normal, not a failure.
