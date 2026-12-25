/* POST /api/enquiry: checks the form and emails it to the Mahotsav inbox through Resend and
   saves it to the Google spreadsheet.
   Answers JSON to the page's script, or a short HTML page when the form was sent without JS.
   A registration also gets its number back ({ ok, ref }): the spreadsheet hands it out, so the sheet is saved first
   and the email (which shows the number) follows. When the sheet gives none, a GM26-XXXXX code is made here.
   Each registration is emailed once, at step 1. */
import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { SECTIONS, EVENT, QR_PAGES } from '../../data/site';
import { checkEnquiry, formFields, fromThisSite, newRef, sendEnquiry, DEFAULT_FROM, DEFAULT_TO } from '../../lib/enquiry';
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
  if (!fromThisSite(request.headers)) return reply(403, { ok: false }, failed);

  let input: Record<string, unknown>;
  try {
    input = (request.headers.get('content-type') ?? '').includes('application/json')
      ? await request.json()
      : formFields(await request.formData());
  } catch {
    return reply(400, { ok: false }, failed);
  }

  const checked = checkEnquiry(input);
  /* Bots that filled the trap get a quiet "thank you" and nothing is sent. */
  if (!checked.ok && checked.spam) return reply(200, { ok: true }, SECTIONS.enquiry.sent);
  if (!checked.ok) return reply(422, { ok: false, errors: checked.errors }, Object.values(checked.errors).join(' '));

  const enquiry = checked.enquiry;
  const form = formId(input['form']);
  const registering = form === 'register-1' || form === 'register-2';
  const deliveries: Record<string, Promise<void>> = {};

  const url = getSecret('SHEETS_URL');
  const secret = getSecret('SHEETS_SECRET');
  if (url && secret)
    deliveries['Google Sheets'] = saveEnquiry(enquiry, form, { url, secret }).then((saved) => {
      if (saved.ref) enquiry.ref = saved.ref;
    });
  else console.error('Enquiry not saved to Google Sheets: SHEETS_URL or SHEETS_SECRET is not set.');

  const apiKey = getSecret('RESEND_API_KEY');
  const sheet = deliveries['Google Sheets'];
  /* A number coming back with step 2 means step 1 arrived and was emailed: only the sheet gets the card details.
     Without one, step 1 never got through, so this is the team's first word of the visitor. */
  const emailed = form === 'register-2' && Boolean(enquiry.ref) && Boolean(sheet);
  if (apiKey && !emailed) {
    deliveries['email'] = (async () => {
      /* A registration's email carries its number, so it waits for the sheet to hand one out. */
      if (registering) {
        await sheet?.catch(() => {});
        enquiry.ref ??= newRef();
      }
      await sendEnquiry(enquiry, { apiKey, to: getSecret('ENQUIRY_TO') ?? DEFAULT_TO, from: getSecret('ENQUIRY_FROM') ?? DEFAULT_FROM });
    })();
  } else if (!apiKey) console.error('Enquiry not emailed: RESEND_API_KEY is not set.');

  if (!Object.keys(deliveries).length) return reply(503, { ok: false }, failed);
  if (!(await deliver(deliveries, console.error))) return reply(502, { ok: false }, failed);
  if (!registering) return reply(200, { ok: true }, SECTIONS.enquiry.sent);
  const ref = (enquiry.ref ??= newRef());
  return reply(200, { ok: true, ref }, `${QR_PAGES.register.doneTitle}. ${QR_PAGES.register.refLabel}: ${ref}`);
};
