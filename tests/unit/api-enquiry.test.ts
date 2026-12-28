import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const secrets: Record<string, string> = { RESEND_API_KEY: 'test', SHEETS_URL: 'https://sheet.test/exec', SHEETS_SECRET: 's3cret' };
vi.mock('astro:env/server', () => ({ getSecret: (name: string) => secrets[name] }));

const { POST } = await import('../../src/pages/api/enquiry');

let calls: string[] = [];
const send = async (body: Record<string, string>) => {
  calls = [];
  const request = new Request('https://www.gurjarmahotsav.com/api/enquiry', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: '98765 43210', name: 'Asha', ...body }),
  });
  const res = await POST({ request } as Parameters<typeof POST>[0]);
  return { status: res.status, body: (await res.json()) as unknown };
};

describe('POST /api/enquiry: a registration is emailed once', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', async (url: string) => {
      calls.push(url.includes('resend') ? 'email' : 'sheet');
      return Response.json({ ok: true, ref: 'GM26-0001' });
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('step 1 goes to the sheet and the inbox', async () => {
    expect(await send({ form: 'register-1' })).toEqual({ status: 200, body: { ok: true, ref: 'GM26-0001' } });
    expect(calls).toEqual(['sheet', 'email']);
  });

  it('step 2 goes to the sheet only', async () => {
    expect(await send({ form: 'register-2', ref: 'GM26-0001' })).toEqual({ status: 200, body: { ok: true, ref: 'GM26-0001' } });
    expect(calls).toEqual(['sheet']);
  });

  it('step 2 is emailed when step 1 never arrived, so has no number', async () => {
    await send({ form: 'register-2' });
    expect(calls).toEqual(['sheet', 'email']);
  });

  it('other forms are still emailed', async () => {
    await send({ form: 'join', role: 'Visitor' });
    expect(calls.sort()).toEqual(['email', 'sheet']);
  });
});
