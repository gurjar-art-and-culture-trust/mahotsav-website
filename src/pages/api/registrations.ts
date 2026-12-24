/* GET /api/registrations: how many people have registered, for the live counter on the home page and /register.
   Reads the Registrations tab through the spreadsheet script and lets Vercel's CDN keep the answer for 15 seconds,
   so a crowd of visitors makes one call to Google every 15 seconds, not one each. { count: null } when the sheet
   cannot say (not set up, or still on a script from before the counter): the page then hides the counter. */
import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { countRegistrations } from '../../lib/sheets';

export const prerender = false;

export const GET: APIRoute = async () => {
  const url = getSecret('SHEETS_URL');
  const count = url ? await countRegistrations(url) : null;
  return Response.json(
    { count },
    { headers: { 'Cache-Control': count === null ? 'public, s-maxage=60' : 'public, max-age=0, s-maxage=15, stale-while-revalidate=60' } },
  );
};
