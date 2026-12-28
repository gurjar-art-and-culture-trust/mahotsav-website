/* Saves each enquiry as a row in the Trust's Google spreadsheet, one tab per form.
   The spreadsheet runs scripts/google-sheets.gs as a web app; this posts to it with a shared secret. */
import { REF, type Enquiry } from './enquiry';

/* The hidden "form" field of each form, and the tab its rows go to. */
export const FORMS = {
  join: 'Join the Mahotsav',
  'find-us': 'Register Interest', // the older Find Us form, for pages still open in someone's browser
  'register-1': 'Registrations',
  'register-2': 'Registrations',
  feedback: 'Feedback',
  enquiry: 'Other Enquiries',
} as const;
export type FormId = keyof typeof FORMS;

/* An unknown or missing label still gets saved, under Other Enquiries. */
export const formId = (value: unknown): FormId =>
  typeof value === 'string' && Object.hasOwn(FORMS, value) ? (value as FormId) : 'enquiry';

/* /register sends at each step, so someone who stops after the first is still saved. The spreadsheet script
   puts step 2 in that person's step 1 row. */
const STEPS: Partial<Record<FormId, string>> = { 'register-1': 'Step 1', 'register-2': 'Step 2' };

export interface SheetConfig {
  url: string;
  secret: string;
}

/* Saves the row. A registration comes back with its number (GM26-0001) once the sheet runs the current script;
   an older script answers without one, and the endpoint then makes its own. */
export async function saveEnquiry(e: Enquiry, form: FormId, config: SheetConfig, fetcher: typeof fetch = fetch): Promise<{ ref?: string }> {
  /* These two never ask for a role, so the default one would be misleading. */
  const asksRole = form !== 'register-1' && form !== 'feedback';
  const res = await fetcher(config.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...e, role: asksRole ? e.role : '', step: STEPS[form] ?? '', secret: config.secret, sheet: FORMS[form] }),
    signal: AbortSignal.timeout(10_000),
  });
  /* Apps Script answers 200 even when it fails (often with an HTML page), so only {"ok":true} counts. */
  const body = await res.text();
  let saved: { ok?: unknown; error?: unknown; ref?: unknown } = {};
  try {
    saved = JSON.parse(body) as typeof saved;
  } catch {
    /* an HTML error or sign-in page: handled below */
  }
  if (!res.ok || saved?.ok !== true) {
    throw new Error(
      `Google Sheets answered ${res.status}: ${String(saved?.error ?? 'not JSON; check the web app URL and its access setting')}`,
    );
  }
  return typeof saved.ref === 'string' && REF.test(saved.ref) ? { ref: saved.ref } : {};
}

/* A count the script sent: a whole number, 0 or more, or null. */
const asCount = (n: unknown) => (typeof n === 'number' && Number.isInteger(n) && n >= 0 ? n : null);

/* The two live counts: people registered (one row each in the Registrations tab) and page visits. The script
   answers a plain GET, with no secret, since it gives nothing but the numbers. Each is null when the sheet is
   unset, unreachable, or runs a script from before that count (it then leaves it out, or answers an HTML error
   page). */
export async function readCounts(
  url: string,
  fetcher: typeof fetch = fetch,
): Promise<{ registrations: number | null; visits: number | null }> {
  try {
    const res = await fetcher(url, { signal: AbortSignal.timeout(8_000) });
    const body = (await res.json()) as { ok?: unknown; registrations?: unknown; visits?: unknown };
    if (res.ok && body.ok === true) return { registrations: asCount(body.registrations), visits: asCount(body.visits) };
  } catch {
    /* offline, or not JSON: below */
  }
  return { registrations: null, visits: null };
}

export const countRegistrations = async (url: string, fetcher: typeof fetch = fetch) => (await readCounts(url, fetcher)).registrations;
export const countVisits = async (url: string, fetcher: typeof fetch = fetch) => (await readCounts(url, fetcher)).visits;

/* Counts one page visit and answers the new total, or null when the script could not (an older script answers
   "unknown sheet"). Needs the secret, so only the website's own endpoint can add to the count. */
export async function addVisit(config: SheetConfig, fetcher: typeof fetch = fetch): Promise<number | null> {
  try {
    const res = await fetcher(config.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: config.secret, visit: true }),
      signal: AbortSignal.timeout(8_000),
    });
    const body = (await res.json()) as { ok?: unknown; visits?: unknown };
    return res.ok && body.ok === true ? asCount(body.visits) : null;
  } catch {
    return null;
  }
}

/* Runs the deliveries (email, sheet) side by side. One that works is enough, since the enquiry has reached the
   team and asking the visitor to send it again would only duplicate it. Every failure goes to `log`. */
export async function deliver(tasks: Record<string, Promise<void>>, log: (message: string, error: unknown) => void) {
  const names = Object.keys(tasks);
  const results = await Promise.allSettled(Object.values(tasks));
  results.forEach((r, i) => r.status === 'rejected' && log(`Enquiry not delivered by ${names[i]}:`, r.reason));
  return results.some((r) => r.status === 'fulfilled');
}
