/* /api/visits: the page-visit count for the live counter at the foot of every page.
   GET answers the total. Like /api/registrations, Vercel's CDN keeps the answer for 15 seconds, so a crowd makes
   one call to Google every 15 seconds, not one each.
   POST counts one visit and answers the new total. The page sends it once per page per browser tab
   (scripts/reg-counter.ts). Only a POST from a page of the live site counts. One from another site, a preview
   deployment, a local copy or a known crawler gets the total without adding to it.
   { count: null } when the sheet cannot say (not set up, or still on a script from before the visit count): the
   page then hides the counter. */
import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { addVisit, countVisits } from '../../lib/sheets';

export const prerender = false;

/* Crawlers that run a page's scripts (Google and Bing render pages) and speed testers. "\bbot\b" leaves phone
   names such as CUBOT alone. */
const ROBOT = /\bbot\b|bot\/|crawl|spider|slurp|headless|lighthouse|inspectiontool|gtmetrix|ptst/i;

export const GET: APIRoute = async () => {
  const url = getSecret('SHEETS_URL');
  const count = url ? await countVisits(url) : null;
  return Response.json(
    { count },
    { headers: { 'Cache-Control': count === null ? 'public, s-maxage=60' : 'public, max-age=0, s-maxage=15, stale-while-revalidate=60' } },
  );
};

export const POST: APIRoute = async ({ request, site }) => {
  const url = getSecret('SHEETS_URL');
  const secret = getSecret('SHEETS_SECRET');
  const fromSite = !!site && request.headers.get('origin') === site.origin;
  const person = !ROBOT.test(request.headers.get('user-agent') ?? '');
  let count: number | null = null;
  if (url && secret && fromSite && person) count = await addVisit({ url, secret });
  if (url && count === null) count = await countVisits(url);
  return Response.json({ count }, { headers: { 'Cache-Control': 'no-store' } });
};
