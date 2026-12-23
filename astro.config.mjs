// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { LOCALES } from './src/i18n/locales.ts';

// Production domain. SITE_URL can override it (for example to test another domain).
const site = process.env.SITE_URL || 'https://artura-app.com';

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
  // Keep scripts in external files so the Content-Security-Policy can stay at script-src 'self'.
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [
    sitemap({
      // /start/ is the landing page of the ads and /learn/ the lessons of members: not pages for search engines.
      filter: (page) => !page.includes('/404') && !page.includes('/start') && !page.includes('/learn') && !page.includes('/redeem'),
      lastmod: new Date('2026-12-11'),
      // Pages that exist in several languages list each other (hreflang) in the sitemap too.
      i18n: { defaultLocale: 'en', locales: Object.fromEntries(LOCALES.map((l) => [l.code, l.tag])) },
    }),
  ],
});
