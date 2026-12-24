// @ts-check
import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

/* Every page is prerendered (static). Only src/pages/api/enquiry.ts runs on demand, as a Vercel function. */
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://www.gurjarmahotsav.com',
  adapter: vercel(),
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always', format: 'directory' },
  compressHTML: true,
  prefetch: false,
  /* Never inline a component's <script>: the Content-Security-Policy in vercel.json allows scripts from this
     site and one hashed inline script only, so an inlined script is blocked on the live site (the hero reels,
     About's mela, the gallery viewer, the Join scene and the donate band all stopped). Astro inlines scripts
     under Vite's assetsInlineLimit, so it is 0 here. */
  vite: { build: { assetsInlineLimit: 0 } },
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      ENQUIRY_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      SHEETS_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
      SHEETS_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
      ENQUIRY_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
