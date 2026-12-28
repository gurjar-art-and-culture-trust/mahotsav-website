import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const secrets: Record<string, string> = { SHEETS_URL: 'https://sheet.test/exec', SHEETS_SECRET: 's3cret' };
vi.mock('astro:env/server', () => ({ getSecret: (name: string) => secrets[name] }));

const { GET, POST } = await import('../../src/pages/api/visits');

const site = new URL('https://www.gurjarmahotsav.com');
const CHROME = 'Mozilla/5.0 (Linux; Android 14; CUBOT X30) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
let total = 0;
let added = 0;

const post = async (headers: Record<string, string>) => {
  const request = new Request('https://www.gurjarmahotsav.com/api/visits', { method: 'POST', headers });
  const res = await POST({ request, site } as unknown as Parameters<typeof POST>[0]);
  return { cache: res.headers.get('Cache-Control'), body: (await res.json()) as unknown };
};

describe('/api/visits', () => {
  beforeEach(() => {
    total = 41;
    added = 0;
    vi.stubGlobal('fetch', async (_url: string, init?: RequestInit) => {
      if (init?.method === 'POST') {
        added++;
        return Response.json({ ok: true, visits: ++total });
      }
      return Response.json({ ok: true, registrations: 3, visits: total });
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('GET answers the total, kept for 15 seconds by the CDN', async () => {
    const res = await GET({} as Parameters<typeof GET>[0]);
    expect(await res.json()).toEqual({ count: 41 });
    expect(res.headers.get('Cache-Control')).toContain('s-maxage=15');
  });

  it('a visit from a page of the site counts once, and is never cached', async () => {
    expect(await post({ Origin: site.origin, 'User-Agent': CHROME })).toEqual({ cache: 'no-store', body: { count: 42 } });
    expect(added).toBe(1);
  });

  it('another site, a local copy or a crawler gets the total without adding to it', async () => {
    const googlebot = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
    for (const headers of [
      { Origin: 'https://example.com', 'User-Agent': CHROME },
      { Origin: 'http://localhost:4330', 'User-Agent': CHROME },
      { 'User-Agent': CHROME },
      { Origin: site.origin, 'User-Agent': googlebot },
      { Origin: site.origin, 'User-Agent': 'Mozilla/5.0 HeadlessChrome/131.0' },
    ])
      expect((await post(headers)).body).toEqual({ count: 41 });
    expect(added).toBe(0);
  });
});
