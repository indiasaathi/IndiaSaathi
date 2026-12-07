import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
// Fully static. The admin panel (/admin, Sveltia CMS) runs entirely in the browser and commits
// straight to GitHub with each admin's own access token, so there is no server code.
export default defineConfig({
  site: 'https://indiasaathi.com',
  trailingSlash: 'never',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/admin') && !page.includes('/keystatic'),
    }),
  ],
  build: {
    format: 'directory',
  },
});
