# Artura website

The marketing and content site for **Artura**, the app that teaches art history one masterpiece a day.
Static site built with [Astro](https://astro.build), in English, designed for search engines and AI assistants (SEO and GEO).

## What is in it

| Page | Path | Source |
|---|---|---|
| Home | `/` | `src/views/Home.astro` |
| 560 artwork lessons | `/artworks/<slug>/` | `src/pages/artworks/[slug].astro` |
| Artwork index | `/artworks/` | `src/views/ArtworksIndex.astro` |
| 29 movement pages + index | `/movements/…` | `src/pages/movements/[slug].astro`, `src/views/MovementsIndex.astro` |
| Best art history apps (8 apps compared) | `/best-art-history-apps/` | `src/views/Compare.astro` |
| Artura vs DailyArt | `/artura-vs-dailyart/` | `src/views/Versus.astro` |
| About (editorial standards, images, corrections) | `/about/` | `src/views/About.astro` |
| `robots.txt`, `llms.txt`, `llms-full.txt` | | `src/pages/*.txt.ts` |
| Sitemap | `/sitemap-index.xml` | `@astrojs/sitemap` |
| Paid path for ads (not indexed) | `/start/` | `src/pages/start.astro`, `src/scripts/funnel.ts` |
| Lessons of Artura Pro members (not indexed) | `/learn/` | `src/pages/learn.astro`, `src/scripts/learn.ts`, `/learn/lessons/<slug>.json` |

There is deliberately **no pricing section** and no prices on the content pages: they vary by country and change often. The only place a price shows is the last step of `/start/`, where it is read live from RevenueCat.

## Commands

Requires Node 22.23.4 or later (Astro 7).

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npm run preview
```

The production domain is `https://artura-app.com`, set in `astro.config.mjs` and used for canonical URLs, the sitemap, Open Graph, JSON-LD, robots.txt and llms.txt. To build for another domain, override it with `SITE_URL`:

```bash
SITE_URL=https://www.example.com npm run build
```

## Content

- **Artworks and movements** come from the app's catalog (`artura/catalog`): lessons, quizzes, true/false facts, image manifest and movements. `npm run sync-catalog` regenerates `src/data/catalog.json` (set `CATALOG_DIR` if the app repo is not next to this one). The generated file is committed so the site builds on its own. `review_notes` are never copied.
- **Artwork images** are loaded from the app's public Supabase storage. Credits and licenses come from the manifest and are shown on every artwork page.
- **Movement introductions**: `src/data/movements.ts`.
- **App comparison facts**: the texts are in `src/i18n/en/compare.json` (and its translations), the list of apps and the date of the last check in `src/data/competitors.ts`. Update the date when you re-check.
- **Shared facts** (store links, publisher, email, dates, OS versions): `src/config.ts`. Setting `APP.appStore` to null shows "Coming soon" in place of the App Store button. `APP.link` (https://artura-app.com/get/) opens the right store for the phone, through the redirects in `vercel.json`: the header button uses it on phones and tablets, and `public/img/qr-get-the-app.svg` encodes it for visitors on a computer. Regenerate that QR code if the link changes.
- **Default share image**: `public/og-default.jpg`, made by `scripts/make-og.mjs` (needs the Figtree TTF installed).

## Languages

Six pages exist in 31 languages: home, artwork index, movement index, the two comparisons and About. English is at the root (`/about/`), every other language under its code (`/fr/about/`, `/pt-br/about/`). The pages of each artwork and each movement, `/start/` and `/learn/` are in English only.

- **Languages**: `src/i18n/locales.ts` (URL code, language tag, name).
- **Texts**: `src/i18n/en/*.json` is the source; each language has the same files in `src/i18n/<code>/`. A text missing from a language is shown in English.
- **Pages**: one view per page in `src/views/`, used by `src/pages/<page>.astro` (English) and `src/pages/[lang]/<page>.astro` (the other languages).
- **Marks** such as `{artworks}` or `{date}` are filled in at build time. Translations must keep them, and the HTML tags, exactly.
- `node scripts/i18n-check.mjs` checks every language against English (missing texts, marks, tags, titles and descriptions too long). Run it after changing an English text, then update the same key in each language.
- Arabic and Hebrew are displayed right to left (`dir="rtl"`). The site font (Figtree) only has Latin letters: Greek, Cyrillic, Arabic, Hebrew, Japanese and Korean use the font of the visitor's device.

## SEO / GEO checklist (what is done)

- Static HTML, one H1 per page, no skipped heading levels, question-shaped H2s, an answer in the first lines of each page (`.article-summary`), visible FAQ sections.
- Titles of about 50–60 characters and descriptions of 150–160, canonical URLs, Open Graph and Twitter tags, `lang` of the page, consistent trailing slashes, sitemap with `lastmod`.
- The six translated pages carry `hreflang` links to each language (and `x-default` to English), in the page and in the sitemap, and a list of languages in the footer. No redirect by browser language.
- JSON-LD in one `@graph` per page: Organization, WebSite, MobileApplication, BreadcrumbList, Article (dates, word count, `speakable`), Painting/Sculpture/VisualArtwork, FAQPage, ItemList.
- `robots.txt` welcomes search and AI crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended, Applebot-Extended…), blocks Bytespider, declares a Content-Signal and the sitemap.
- `llms.txt` and `llms-full.txt` generated from the same data as the pages.
- E-E-A-T: About page with editorial standards, image licensing, comparison methodology, conflict-of-interest disclosure and corrections policy; visible "Updated" dates.
- Performance: self-hosted variable Figtree with `font-display: swap`, WebP images with width/height, lazy loading below the fold, preloaded hero image, no client framework (two small scripts: artwork loupe and quiz).
- Security and cache headers in `vercel.json` (Vercel, the host) and the same rules in `public/_headers` (Netlify / Cloudflare Pages format).

## The paid path (`/start/`)

Where ads land. It retells the app's onboarding for the web (questions, a five-painting test, a program), asks for an e-mail address, then sells Artura Pro. It is kept apart from the rest of the site: not indexed, not in the sitemap, no navigation.

- **Payment**: RevenueCat Web Billing (Stripe behind it), with `@revenuecat/purchases-js`. Plans and prices come from the RevenueCat offering `web` (packages Annual and Monthly); a free trial shows by itself if the product has one. Settings are in `FUNNEL` in `src/config.ts`.
- **Keys**: the production key is used on `artura-app.com` only. Vercel previews and `localhost` use the sandbox key (test cards, nothing charged). `?preview` shows sample prices without calling RevenueCat.
- **Into the app**: after the payment the page shows RevenueCat's redemption link, which opens the app and gives it Artura Pro. Redemption links must be enabled in the Web Billing settings of RevenueCat, and the app must be a version that handles them.
- **Account**: the e-mail step also offers "Continue with Apple" and "Continue with Google", the app's own sign-in (Supabase, by id token). The account id becomes the RevenueCat customer, so the app finds Artura Pro on sign-in, with no link. Each button shows once `FUNNEL.supabaseKey` and its id (`googleClientId`, `appleServicesId`) are set; the site's origin must be listed on the Google OAuth client, and on the Apple Services ID (also listed in Supabase › Authentication › Apple).
- **Course preview**: after "Looking can be learned", the visitor picks one of `FUNNEL.courses` and plays the beginning of its lesson, as in the app's onboarding (`src/scripts/lesson.ts`, the same player as `/learn/`).
- **Offer**: plans, Free or Pro (`FUNNEL.compare`), what happens after the payment, the money-back guarantee (`FUNNEL.refundDays`) and the questions (`FUNNEL.faq`). Keep the answers in line with the terms on vikstudios.com.
- **After the payment**: the last screen adapts to the device: App Store or Google Play button on a phone, QR code on a computer; "sign in with the same account" after Apple or Google sign-in, the redemption link after an e-mail-only purchase; and a link to `/learn/`.
- **Android**: the Android app signs in with Google only, so Android visitors are not offered Apple (they could not find their purchase in the app).
- **Meta pixel**: `FUNNEL.metaPixel` (the dataset "Artura"); empty turns it off. It loads only after the visitor accepts the banner.
- **Headers**: `/start/` has its own Content-Security-Policy in `vercel.json` (Stripe, RevenueCat, Meta, Google and Apple sign-in, Supabase); every other page keeps the strict one.
- **Legal**: the terms (with the 14-day refund the page promises) and the privacy policy are on vikstudios.com.

## The lessons of members (`/learn/`)

The 560 lessons played as in the app (one step at a time, the camera on each detail, the quiz and true or false), with the library by movement, a search, the next lesson and progress kept in the browser. Access: sign in with the app's Apple or Google account, or the purchase made in the same browser; Artura Pro is read from RevenueCat (entitlement `premium`). The menu links to RevenueCat's page to manage a web subscription. The content itself is public (the indexed lessons are `/artworks/<slug>/`), so this page is a convenience for members, not a lock. `?preview` opens the library without an account, except on the production domain.

## Deployment (Vercel)

The site is deployed on Vercel from the `main` branch. `vercel.json` sets the build, the trailing-slash redirects (`/about` → `/about/`) and the response headers. The domain `artura-app.com` (registered at IONOS) points to Vercel; `www.artura-app.com` redirects to it. No environment variable is needed. Every push to `main` deploys to production; other branches get preview URLs.

## Before going live

- [ ] Submit `https://artura-app.com/sitemap-index.xml` to Google Search Console and Bing Webmaster Tools.
- [x] App Store and Google Play links in `src/config.ts`.
- [ ] Add a privacy policy page (and link it from the footer) — required by the stores anyway.
- [ ] If the domain is behind Cloudflare, turn off "Block AI bots" / managed robots.txt, or it will override `robots.txt`.
- [ ] Re-check competitor facts in `src/i18n/en/compare.json` and update the date in `src/data/competitors.ts`.
