import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import vercel from '@astrojs/vercel';

// https://astro.build/config
// Every public page is prerendered at build time. Only the Keystatic admin (/keystatic,
// /api/keystatic) runs on demand, which is what the Vercel adapter is for.
export default defineConfig({
  site: 'https://indiasaathi.com',
  trailingSlash: 'never',
  adapter: vercel(),
  integrations: [
    react(),
    markdoc(),
    keystatic(),
    sitemap({
      filter: (page) => !page.includes('/keystatic') && !page.includes('/admin'),
    }),
  ],
  redirects: {
    '/admin': '/keystatic',
  },
  build: {
    format: 'directory',
  },
});
