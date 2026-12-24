/* POST /api/enquiry: checks the form and emails it to the Mahotsav inbox through Resend and
   saves it to the Google spreadsheet.
   Answers JSON to the page's script, or a short HTML page when the form was sent without JS. */
import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { SECTIONS, EVENT } from '../../data/site';
import { checkEnquiry, sendEnquiry, DEFAULT_FROM, DEFAULT_TO } from '../../lib/enquiry';
import { deliver, formId, saveEnquiry } from '../../lib/sheets';

export const prerender = false;

const page = (status: number, message: string) =>
  new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Enquiry | Gurjar Mahotsav</title><body style="font-family:sans-serif;max-width:36rem;margin:4rem auto;padding:0 1.25rem;line-height:1.6"><p>${message}</p><p><a href="/#enquiry">Back to Gurjar Mahotsav</a></p></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );

export const POST: APIRoute = async ({ request }) => {
  const json = (request.headers.get('accept') ?? '').includes('application/json');
  const reply = (status: number, body: Record<string, unknown>, message: string) =>
    json ? Response.json(body, { status }) : page(status, message);
  const failed = `${SECTIONS.enquiry.failed} (${EVENT.email})`;

  /* Only this site's own pages may post here. */
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return reply(403, { ok: false }, failed);

  let input: Record<string, unknown>;
  try {
    input = (request.headers.get('content-type') ?? '').includes('application/json')
      ? await request.json()
      : Object.fromEntries(await request.formData());
  } catch {
    return reply(400, { ok: false }, failed);
  }

  const checked = checkEnquiry(input);
  /* Bots that filled the trap get a quiet "thank you" and nothing is sent. */
  if (!checked.ok && checked.spam) return reply(200, { ok: true }, SECTIONS.enquiry.sent);
  if (!checked.ok) return reply(422, { ok: false, errors: checked.errors }, Object.values(checked.errors).join(' '));

  const deliveries: Record<string, Promise<void>> = {};
  const apiKey = getSecret('RESEND_API_KEY');
  if (apiKey) {
    deliveries['email'] = sendEnquiry(checked.enquiry, {
      apiKey,
      to: getSecret('ENQUIRY_TO') ?? DEFAULT_TO,
      from: getSecret('ENQUIRY_FROM') ?? DEFAULT_FROM,
    });
  } else console.error('Enquiry not emailed: RESEND_API_KEY is not set.');

  const url = getSecret('SHEETS_URL');
  const secret = getSecret('SHEETS_SECRET');
  if (url && secret) deliveries['Google Sheets'] = saveEnquiry(checked.enquiry, formId(input['form']), { url, secret });
  else console.error('Enquiry not saved to Google Sheets: SHEETS_URL or SHEETS_SECRET is not set.');

  if (!Object.keys(deliveries).length) return reply(503, { ok: false }, failed);
  if (!(await deliver(deliveries, console.error))) return reply(502, { ok: false }, failed);
  return reply(200, { ok: true }, SECTIONS.enquiry.sent);
};
