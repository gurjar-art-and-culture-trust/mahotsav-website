import { afterEach, describe, expect, it, vi } from 'vitest';

const secrets: Record<string, string> = { SHEETS_URL: 'https://sheet.test/exec' };
vi.mock('astro:env/server', () => ({ getSecret: (name: string) => secrets[name] }));

const { GET } = await import('../../src/pages/api/visits');

const get = async (sheet: object) => {
  vi.stubGlobal('fetch', async () => Response.json(sheet));
  const res = await GET({} as Parameters<typeof GET>[0]);
  return { cache: res.headers.get('Cache-Control'), body: (await res.json()) as unknown };
};

describe('GET /api/visits', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('answers the page views, kept for a minute by the CDN', async () => {
    const { cache, body } = await get({ ok: true, registrations: 210, visits: 5321 });
    expect(body).toEqual({ count: 5321 });
    expect(cache).toContain('s-maxage=60');
  });

  it('answers null, never the registrations, when Analytics is not connected', async () => {
    expect((await get({ ok: true, registrations: 210, visits: null })).body).toEqual({ count: null });
    expect((await get({ ok: true, registrations: 210 })).body).toEqual({ count: null });
  });
});
