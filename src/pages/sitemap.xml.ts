/* /sitemap.xml: the same index as /sitemap-index.xml (made by @astrojs/sitemap), as a file of its own. It was a
   redirect, and Search Console reports a redirected sitemap as "Couldn't fetch". */
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${new URL('/sitemap-0.xml', site).href}</loc></sitemap></sitemapindex>`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
