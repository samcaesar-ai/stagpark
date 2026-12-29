# Stag Park Caravan Site — website

A fast, fully-crawlable static website rebuilt from the original Canva design to fix the
SEO problems identified in the 8 Aug 2026 audit (score 28/100). No build step, no framework —
just HTML, one CSS file and a tiny bit of JavaScript. It will deploy anywhere.

## Preview locally

From this folder:

```bash
python3 -m http.server 8791
```

Then open <http://127.0.0.1:8791/>. (Use a server rather than opening the files directly, so the
`/assets/...` and page links resolve.)

## Deploy to Cloudflare Pages (from GitHub)

This repo (`samcaesar-ai/stagpark`) is ready to connect:

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Pick the `samcaesar-ai/stagpark` repo, production branch `main`.
3. Build settings: **Framework preset = None**, **Build command = (blank)**,
   **Build output directory = `/`**. (It's plain static files — nothing to build.)
4. Save & Deploy. Every `git push` to `main` then auto-deploys.

### Outstanding Cloudflare actions (dashboard / DNS — NOT fixable in this repo)

These are configuration steps in the Cloudflare dashboard. **Nothing in this repository can change
them** — no code change here will resolve them. Status verified 9 Aug 2026:

- [x] **`www.stagpark.co.uk`** — ✅ resolved. Now returns `200` and clean routes work
  (previously `522`). The `www` host has been connected.
- [ ] **`stagparkhamsterley.com` still serves the old Canva site (`200`), not a redirect.** Add a
  **path-preserving permanent (301) redirect** from `stagparkhamsterley.com/*` to
  `https://stagpark.co.uk/$1` (Cloudflare **Redirect Rules** or **Bulk Redirects**, "preserve path and
  query string" enabled). This transfers existing search equity and inbound links to the new domain.
- [ ] **Cloudflare is overriding `/robots.txt`.** The live `/robots.txt` currently blocks `GPTBot`,
  `ClaudeBot` and `Google-Extended`, even though the `robots.txt` in this repo explicitly allows them.
  This is Cloudflare's **Managed Robots / AI crawler content-signal** feature. Review it under the zone's
  **Security → Bots / Manage AI crawlers** (and any content-signals setting) and disable the override so
  the repository's `robots.txt` is served as written. Confirm afterwards that `curl https://stagpark.co.uk/robots.txt`
  matches the file in this repo.

After the domains are sorted, submit `https://stagpark.co.uk/sitemap.xml` in Google Search Console
and Bing Webmaster Tools.

## Content still worth refining

1. **Photos** — the images in `assets/img/` were extracted from the Canva PDF and are low-resolution
   placeholders. Drop in hi-res originals using the **same file names** and they'll appear automatically.
   Also replace `og-image.jpg` (1200×630, shown when the site is shared on social media/WhatsApp).
2. **Map coordinates** — the schema uses approximate coordinates (54.6566, −1.7736). If you want them
   exact, drop a pin on Google Maps and update `latitude`/`longitude` in the JSON-LD in `index.html`
   and `contact.html`.
3. **Pricing** — `pitches-and-pricing.html` shows the current guide prices. Update when rates change.

✅ *Pitchup booking link is wired to the live listing on every page.*
✅ *Review score (9.7/10) matches Pitchup; volatile totals (review count, "% recommend") are kept out
of the visible copy. The JSON-LD `aggregateRating` review count should be refreshed if it drifts far
from Pitchup.*
ℹ️ *There is no Facebook link on the site at present — deliberately omitted until a real page URL is provided.*

### Recommended Cloudflare settings (free, big wins)

- **Speed → Optimization → Image Resizing / Polish** — turn on **Polish (Lossy)** with **WebP**.
  Cloudflare then auto-serves modern image formats at the edge, so you keep simple `.jpg`/`.png`
  filenames but visitors get smaller WebP/AVIF. Best image-performance win with zero markup changes.
- **Auto Minify** isn't needed (files are already lean), but leave **Brotli** on (default).

### A note on URLs

Internal links and canonicals use **clean, extension-less URLs** (e.g. `/facilities`, not
`/facilities.html`) because Cloudflare Pages serves and redirects to that form automatically. The
files on disk keep their `.html` names. If you preview locally with `python3 -m http.server`, the
clean links will 404 (Python needs the `.html`); that's expected — it works correctly once deployed
to Pages.

## What's in here

```
index.html                 Home
pitches-and-pricing.html   Pitch types + pricing table
facilities.html            Facilities & site info
things-to-do.html          Local attractions (SEO: "things to do near Bishop Auckland")
hamsterley-forest.html     SEO: "caravan site near Hamsterley Forest"
dog-friendly.html          SEO: "dog friendly camping County Durham"
faq.html                   FAQ (with FAQPage schema for rich results)
contact.html               Contact & directions
404.html                   Friendly not-found page
robots.txt · sitemap.xml · llms.txt · site.webmanifest
assets/css/styles.css      All styling (edit brand colours at the top)
assets/js/main.js          Mobile menu only
assets/img/                Photos, favicon, OG image
```

## How the audit findings were addressed

| Audit finding | Status in this build |
|---|---|
| C1 Content client-side rendered (blank to crawlers) | **Fixed** — all content is real, server-served HTML |
| C2 Title tag was "Homepage" | **Fixed** — unique, keyworded titles per page |
| C3 No meta descriptions | **Fixed** — unique description on every page |
| H1 No structured data | **Fixed** — Campground/LocalBusiness, FAQPage, Breadcrumb, Review JSON-LD |
| H2 No phone number / contact on site | **Fixed** — click-to-call `tel:` on every page + contact page |
| H3 No robots.txt | **Fixed** — `robots.txt` with sitemap reference |
| H4 Reviews unused | **Fixed** — 9.7/10 rating + guest reviews on-page and in schema |
| M1 Generic OG image | **Fixed** — per-page OG/Twitter tags (swap in a branded og-image.jpg) |
| M2 No canonicals | **Fixed** — self-referencing canonical on every page |
| M3 Performance / CWV | **Fixed** — lightweight static pages, sized/lazy images, minimal JS |
| M4 Thin (3 pages) | **Fixed** — 8 pages incl. local-intent pages |
| M5 Image alt text | **Fixed** — descriptive alt on all images |
| L1 llms.txt | **Fixed** — `llms.txt` added |
| L2 og:locale / Twitter | **Fixed** — `en_GB` + Twitter cards |

## Still your job (off-site — the audit's #1 free win)

**Claim & optimise your Google Business Profile** (category: Campground/Caravan park) at
business.google.com — add photos, hours, the phone number and this website. It's the single
highest-ROI action for local search and can't be done in the website code.
