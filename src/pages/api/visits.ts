/* GET /api/visits: how many page views gurjarmahotsav.com has had, for the live counter at the foot of every
   page. The spreadsheet script reads the number from Google Analytics and keeps it for 10 minutes, and Vercel's
   CDN keeps this answer for a minute, so a crowd of visitors makes one call to Google a minute, not one each.
   { count: null } when the sheet cannot say (not set up, Analytics not connected, or a script from before the
   count): the page then hides the counter. */
import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { countVisits } from '../../lib/sheets';

export const prerender = false;

export const GET: APIRoute = async () => {
  const url = getSecret('SHEETS_URL');
  const count = url ? await countVisits(url) : null;
  return Response.json(
    { count },
    { headers: { 'Cache-Control': count === null ? 'public, s-maxage=60' : 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' } },
  );
};
