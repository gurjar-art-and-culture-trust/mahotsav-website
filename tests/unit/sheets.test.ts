import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { Enquiry } from '../../src/lib/enquiry';
import { countRegistrations, countVisits, deliver, formId, FORMS, readCounts, saveEnquiry, type FormId } from '../../src/lib/sheets';

const enquiry: Enquiry = {
  form: 'enquiry',
  rating: '',
  name: 'Asha Gurjar',
  gotra: '',
  phone: '+91 98765 43210',
  email: '',
  city: 'Faridabad',
  role: 'Artist',
  organisation: '',
  message: '=IMPORTXML("http://x.example")',
};
const config = { url: 'https://script.google.com/macros/s/test/exec', secret: 's3cret' };
const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

/* Google Analytics' runReport, answering this many page views; leave it out for a script without the service. */
type Analytics = { Properties: { runReport: (request: unknown, property: string) => unknown } };
const analytics = (views: () => number) => {
  const runReport = vi.fn<(request: unknown, property: string) => unknown>(() => ({
    rows: [{ metricValues: [{ value: String(views()) }] }],
  }));
  return { Properties: { runReport } };
};

/* Runs the real Apps Script file against a small stand-in for Google's services. */
function spreadsheet(secret: string | null = 's3cret', ga?: Analytics) {
  const tabs: Record<string, unknown[][]> = {};
  const props: Record<string, string | null> = { SECRET: secret, SPREADSHEET_ID: 'id' };
  const wrap = (name: string) => ({
    appendRow: (row: unknown[]) => tabs[name]!.push(row),
    setFrozenRows: () => {},
    getLastRow: () => tabs[name]!.length,
    getLastColumn: () => tabs[name]![0]?.length ?? 0,
    /* Like Sheets, reading a cell back drops the leading apostrophe. */
    getDataRange: () => ({ getValues: () => tabs[name]!.map((row) => row.map((v) => (typeof v === 'string' ? v.replace(/^'/, '') : v))) }),
    getRange: (row: number | string, column = 1) => ({
      setFontWeight: () => {},
      setNumberFormat: () => {},
      setValues: ([values]: unknown[][]) => tabs[name]![Number(row) - 1]!.splice(column - 1, values!.length, ...values!),
    }),
  });
  const book = {
    getSheetByName: (name: string) => (tabs[name] ? wrap(name) : null),
    insertSheet: (name: string) => {
      tabs[name] = [];
      return wrap(name);
    },
  };
  const cached: Record<string, string> = {};
  const { doPost, doGet } = new Function(
    'SpreadsheetApp',
    'PropertiesService',
    'LockService',
    'ContentService',
    'CacheService',
    'AnalyticsData',
    `${read('scripts/google-sheets.gs')}; return { doPost, doGet };`,
  )(
    { openById: () => book, flush: () => {} },
    {
      getScriptProperties: () => ({
        getProperty: (key: string) => props[key] ?? null,
        setProperty: (key: string, value: string) => (props[key] = value),
      }),
    },
    { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    { createTextOutput: (text: string) => ({ setMimeType: () => text }), MimeType: {} },
    { getScriptCache: () => ({ get: (key: string) => cached[key] ?? null, put: (key: string, value: string) => (cached[key] = value) }) },
    ga,
  ) as { doPost: (e: unknown) => string; doGet: () => string };
  /* A POST is a form; a plain GET asks for the registration count. */
  const fetcher = vi.fn(
    async (_url: unknown, init?: RequestInit) =>
      new Response(init?.method === 'POST' ? doPost({ postData: { contents: init.body } }) : doGet()),
  );
  return { tabs, props, cached, fetcher: fetcher as unknown as typeof fetch };
}

describe('form labels', () => {
  it('every form on the site sends its own label', () => {
    const pages = {
      join: 'src/pages/join.astro',
      'register-1': 'src/components/RegisterForm.astro',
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
      Registrations: 2,
      Feedback: 2,
      'Other Enquiries': 2,
    });
    for (const [head, row] of Object.values(tabs)) expect(row).toHaveLength(head!.length);
  });

  it('marks the registration step and saves the feedback rating', async () => {
    const { tabs, fetcher } = spreadsheet();
    const registering = { ...enquiry, form: 'register-1', gotra: 'Bhati' } as const;
    expect(await saveEnquiry(registering, 'register-1', config, fetcher)).toEqual({ ref: 'GM26-0001' });
    expect(await saveEnquiry({ ...enquiry, form: 'feedback', rating: '5' }, 'feedback', config, fetcher)).toEqual({});
    const [head, row] = tabs['Registrations']!;
    expect(row![head!.indexOf('Step')]).toBe("'Step 1");
    expect(head!.slice(-2)).toEqual(['Reg no', 'Gotra']);
    expect(row!.slice(-2)).toEqual(["'GM26-0001", "'Bhati"]);
    expect(row![head!.indexOf('Joining as')]).toBe('');
    expect(tabs['Feedback']![1]![tabs['Feedback']![0]!.indexOf('Rating')]).toBe("'5");
  });

  it('step 2 fills in the same person’s step 1 row, and only that one', async () => {
    const { tabs, fetcher } = spreadsheet();
    const send = (step: 'register-1' | 'register-2', name: string, message = '') =>
      saveEnquiry({ ...enquiry, name, message }, step, config, fetcher);
    await send('register-1', 'Asha');
    await send('register-1', 'Ravi');
    const received = (tabs['Registrations']![1]![0] = new Date(0));
    /* Step 2 keeps the number step 1 was given. */
    expect(await send('register-2', 'Asha', 'Namaste')).toEqual({ ref: 'GM26-0001' });
    const head = tabs['Registrations']![0]!;
    const rows = () => tabs['Registrations']!.slice(1).map((r) => [r[1], r[2], r[head.indexOf('Message')], r[head.indexOf('Reg no')]]);
    expect(rows()).toEqual([
      ["'Step 2", "'Asha", "'Namaste", "'GM26-0001"],
      ["'Step 1", "'Ravi", '', "'GM26-0002"],
    ]);
    expect(tabs['Registrations']![1]![0]).toBe(received);
    /* Nobody waiting under that name: a new row with a new number, and the finished one stays as it was. */
    await send('register-2', 'Asha', 'Again');
    expect(rows()).toHaveLength(3);
    expect(rows()[0]).toEqual(["'Step 2", "'Asha", "'Namaste", "'GM26-0001"]);
    expect(rows()[2]).toEqual(["'Step 2", "'Asha", "'Again", "'GM26-0003"]);
  });

  it('never hands out a number twice, even after a row is deleted', async () => {
    const { tabs, props, fetcher } = spreadsheet();
    const register = (name: string, form: 'register-1' | 'register-2' = 'register-1', ref?: string) =>
      saveEnquiry({ ...enquiry, name, ...(ref ? { ref } : {}) }, form, config, fetcher);
    expect(await register('Asha')).toEqual({ ref: 'GM26-0001' });
    tabs['Registrations']!.splice(1, 1);
    expect(await register('Ravi')).toEqual({ ref: 'GM26-0002' });
    expect(props['REG_NO']).toBe('2');
    /* Step 2 whose step 1 row is gone keeps the number the visitor already has; a made-up one is replaced. */
    expect(await register('Zed', 'register-2', 'GM26-ABCDE')).toEqual({ ref: 'GM26-ABCDE' });
    expect(await register('Zoe', 'register-2', '=1+1')).toEqual({ ref: 'GM26-0003' });
  });

  it('adds the Reg no and Gotra columns to a Registrations tab made before them, and numbers on from its rows', async () => {
    const { tabs, fetcher } = spreadsheet();
    const old = ['Received', 'Step', 'Name', 'Phone', 'Email', 'City / State', 'Joining as', 'Organisation / Group', 'Message'];
    const earlier = [new Date(0), "'Step 2", "'Old", "'1", '', '', '', '', ''];
    tabs['Registrations'] = [[...old], [...earlier]];
    expect(await saveEnquiry({ ...enquiry, name: 'New' }, 'register-1', config, fetcher)).toEqual({ ref: 'GM26-0002' });
    expect(tabs['Registrations']![0]).toEqual([...old, 'Reg no', 'Gotra']);
    expect(tabs['Registrations']![1]).toEqual(earlier);
  });

  it('answers a GET with the number of registrations, and nothing else', async () => {
    const { fetcher } = spreadsheet();
    expect(await countRegistrations(config.url, fetcher)).toBe(0);
    await saveEnquiry({ ...enquiry, name: 'Asha' }, 'register-1', config, fetcher);
    await saveEnquiry({ ...enquiry, name: 'Ravi' }, 'register-1', config, fetcher);
    await saveEnquiry(enquiry, 'join', config, fetcher);
    expect(await countRegistrations(config.url, fetcher)).toBe(2);
    const body = await (await fetcher(config.url)).json();
    expect(body).toEqual({ ok: true, registrations: 2, visits: null });
  });

  it('reads the page views of the site from Google Analytics, and asks again only every 10 minutes', async () => {
    const ga = analytics(() => 5321);
    const { cached, fetcher } = spreadsheet('s3cret', ga);
    expect(await readCounts(config.url, fetcher)).toEqual({ registrations: 0, visits: 5321 });
    expect(await countVisits(config.url, fetcher)).toBe(5321);
    expect(ga.Properties.runReport).toHaveBeenCalledTimes(1);
    const [request, property] = ga.Properties.runReport.mock.calls[0]!;
    expect(property).toBe('properties/571565407');
    expect(request).toMatchObject({
      metrics: [{ name: 'screenPageViews' }],
      dimensionFilter: { filter: { fieldName: 'hostName', stringFilter: { value: 'gurjarmahotsav.com' } } },
    });
    /* After 10 minutes the cache lets the number go, and Analytics is asked again. */
    delete cached['VIEWS'];
    expect(await countVisits(config.url, fetcher)).toBe(5321);
    expect(ga.Properties.runReport).toHaveBeenCalledTimes(2);
  });

  it('keeps the last number when Analytics stops answering, and has none before it ever has', async () => {
    let fail = false;
    const ga = analytics(() => {
      if (fail) throw new Error('quota');
      return 812;
    });
    const { cached, props, fetcher } = spreadsheet('s3cret', ga);
    expect(await countVisits(config.url, fetcher)).toBe(812);
    fail = true;
    delete cached['VIEWS'];
    expect(await countVisits(config.url, fetcher)).toBe(812);
    delete props['VIEWS'];
    expect(await countVisits(config.url, fetcher)).toBeNull();
    /* The registrations still come through. */
    expect(await countRegistrations(config.url, fetcher)).toBe(0);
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

describe('countRegistrations', () => {
  it('leaves the visit count null on a script from before it, and keeps the registrations', async () => {
    const old = vi.fn(async () => new Response(JSON.stringify({ ok: true, registrations: 210 })));
    expect(await readCounts(config.url, old)).toEqual({ registrations: 210, visits: null });
  });

  it('is null when the sheet cannot say', async () => {
    const answers = [
      () => new Response('<html>Sign in</html>'),
      () => new Response(JSON.stringify({ ok: true, registrations: -1 })),
      () => new Response(JSON.stringify({ ok: false, error: 'x' })),
      () => new Response(JSON.stringify({ ok: true, registrations: 3 }), { status: 500 }),
      () => {
        throw new Error('offline');
      },
    ];
    for (const answer of answers)
      expect(
        await countRegistrations(
          config.url,
          vi.fn(async () => answer()),
        ),
      ).toBeNull();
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
