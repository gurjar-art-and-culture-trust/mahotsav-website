// @ts-check
import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

/* Every page is prerendered (static). Only src/pages/api/enquiry.ts runs on demand, as a Vercel function. */
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://gurjarmahotsav.com',
  adapter: vercel(),
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always', format: 'directory' },
  compressHTML: true,
  prefetch: false,
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      ENQUIRY_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      ENQUIRY_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
