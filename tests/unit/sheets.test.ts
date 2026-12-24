import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { Enquiry } from '../../src/lib/enquiry';
import { deliver, formId, FORMS, saveEnquiry, type FormId } from '../../src/lib/sheets';

const enquiry: Enquiry = {
  form: 'enquiry',
  rating: '',
  name: 'Asha Gurjar',
  phone: '+91 98765 43210',
  email: '',
  city: 'Faridabad',
  role: 'Artist',
  organisation: '',
  message: '=IMPORTXML("http://x.example")',
};
const config = { url: 'https://script.google.com/macros/s/test/exec', secret: 's3cret' };
const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

/* Runs the real Apps Script file against a small stand-in for Google's services. */
function spreadsheet(secret: string | null = 's3cret') {
  const tabs: Record<string, unknown[][]> = {};
  const wrap = (name: string) => ({
    appendRow: (row: unknown[]) => tabs[name]!.push(row),
    setFrozenRows: () => {},
    getRange: () => ({ setFontWeight: () => {}, setNumberFormat: () => {} }),
  });
  const book = {
    getSheetByName: (name: string) => (tabs[name] ? wrap(name) : null),
    insertSheet: (name: string) => {
      tabs[name] = [];
      return wrap(name);
    },
  };
  const doPost = new Function(
    'SpreadsheetApp',
    'PropertiesService',
    'LockService',
    'ContentService',
    `${read('scripts/google-sheets.gs')}; return doPost;`,
  )(
    { openById: () => book, flush: () => {} },
    { getScriptProperties: () => ({ getProperty: (key: string) => (key === 'SECRET' ? secret : 'id') }) },
    { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    { createTextOutput: (text: string) => ({ setMimeType: () => text }), MimeType: {} },
  ) as (e: unknown) => string;
  const fetcher = vi.fn(async (_url: unknown, init?: RequestInit) => new Response(doPost({ postData: { contents: init?.body } })));
  return { tabs, fetcher: fetcher as unknown as typeof fetch };
}

describe('form labels', () => {
  it('every form on the site sends its own label', () => {
    const pages = {
      join: 'src/pages/join.astro',
      'find-us': 'src/components/Location.astro',
      'register-1': 'src/pages/register.astro',
      'register-2': 'src/pages/register.astro',
      feedback: 'src/pages/feedback.astro',
    };
    for (const [id, path] of Object.entries(pages)) expect(read(path)).toContain(`name="form" value="${id}"`);
  });

  it('falls back to Other Enquiries for anything unknown', () => {
    expect(formId('join')).toBe('join');
    expect(formId('toString')).toBe('enquiry');
    expect(formId(undefined)).toBe('enquiry');
  });
});

describe('saveEnquiry with the spreadsheet script', () => {
  it('writes each form to its own tab, under headings', async () => {
    const { tabs, fetcher } = spreadsheet();
    for (const id of Object.keys(FORMS) as FormId[]) await saveEnquiry(enquiry, id, config, fetcher);
    expect(Object.fromEntries(Object.entries(tabs).map(([name, rows]) => [name, rows.length]))).toEqual({
      'Join the Mahotsav': 2,
      'Register Interest': 2,
      Registrations: 3,
      Feedback: 2,
      'Other Enquiries': 2,
    });
    for (const [head, row] of Object.values(tabs)) expect(row).toHaveLength(head!.length);
  });

  it('marks the registration step and saves the feedback rating', async () => {
    const { tabs, fetcher } = spreadsheet();
    await saveEnquiry({ ...enquiry, form: 'register-1' }, 'register-1', config, fetcher);
    await saveEnquiry({ ...enquiry, form: 'feedback', rating: '5' }, 'feedback', config, fetcher);
    const [head, row] = tabs['Registrations']!;
    expect(row![head!.indexOf('Step')]).toBe("'Step 1");
    expect(row![head!.indexOf('Joining as')]).toBe('');
    expect(tabs['Feedback']![1]![tabs['Feedback']![0]!.indexOf('Rating')]).toBe("'5");
  });

  it('stores phones and formulas as plain text', async () => {
    const { tabs, fetcher } = spreadsheet();
    await saveEnquiry(enquiry, 'join', config, fetcher);
    const row = tabs['Join the Mahotsav']![1]!;
    expect(row[2]).toBe("'+91 98765 43210");
    expect(row[7]).toBe(`'${enquiry.message}`);
  });

  it('refuses a wrong secret, or any secret before setup', async () => {
    for (const s of ['other', null]) {
      const { tabs, fetcher } = spreadsheet(s);
      await expect(saveEnquiry(enquiry, 'join', config, fetcher)).rejects.toThrow('wrong secret');
      expect(tabs).toEqual({});
    }
  });

  it('treats an HTML page with status 200 as a failure', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('<html>Sign in</html>'));
    await expect(saveEnquiry(enquiry, 'join', config, fetcher)).rejects.toThrow('not JSON');
  });
});

describe('deliver', () => {
  it('succeeds when one delivery works, and logs the other', async () => {
    const log = vi.fn();
    expect(await deliver({ email: Promise.resolve(), 'Google Sheets': Promise.reject(new Error('down')) }, log)).toBe(true);
    expect(log).toHaveBeenCalledWith('Enquiry not delivered by Google Sheets:', expect.any(Error));
  });

  it('fails when nothing works', async () => {
    expect(await deliver({ email: Promise.reject(new Error('down')) }, vi.fn())).toBe(false);
  });
});
