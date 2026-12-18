// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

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
      // /start/ is the landing page of the ads, not a page for search engines.
      filter: (page) => !page.includes('/404') && !page.includes('/start'),
      lastmod: new Date('2026-12-11'),
    }),
  ],
});
