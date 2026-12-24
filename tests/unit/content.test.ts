import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const DATA = join(import.meta.dirname, '../../src/data');
const ASSETS = join(import.meta.dirname, '../../src/assets');
const STYLES = join(import.meta.dirname, '../../src/styles');

/** Copy may only come from the festival's own sites, its official channels and press it links to. */
/* drive.google.com: the festival's own Drive (the 2024 photos), not anyone's personal one. */
const SOURCE_HOSTS = [
  'gurjarmahotsav.com',
  'gurjarartandculturetrust.com',
  'www.youtube.com',
  'linktr.ee',
  'www.instagram.com',
  'drive.google.com',
];

type Entry = Record<string, unknown> & { id: string };
const collections = readdirSync(DATA)
  .filter((f) => f.endsWith('.json'))
  .map((f) => ({ file: f, entries: JSON.parse(readFileSync(join(DATA, f), 'utf8')) as Entry[] }));

describe('content collections', () => {
  it('finds every collection', () => {
    expect(collections.map((c) => c.file).sort()).toEqual(
      ['gallery', 'news', 'people', 'programme', 'social', 'sponsors', 'timeline'].map((n) => `${n}.json`),
    );
  });

  for (const { file, entries } of collections) {
    describe(file, () => {
      it('has unique ids', () => {
        const ids = entries.map((e) => e.id);
        expect(new Set(ids).size).toBe(ids.length);
      });

      it('names an official source for every entry', () => {
        for (const e of entries) {
          const host = new URL(String(e['source'])).hostname;
          expect(SOURCE_HOSTS, `${file} › ${e.id}`).toContain(host);
        }
      });

      it('points only at images that exist', () => {
        for (const e of entries) {
          for (const key of ['image', 'logo']) {
            const path = e[key];
            if (typeof path === 'string') expect(existsSync(join(ASSETS, path)), `${file} › ${e.id} › ${path}`).toBe(true);
          }
        }
      });

      it('uses https for every outbound link', () => {
        for (const e of entries) {
          for (const key of ['href', 'source']) {
            const url = e[key];
            if (typeof url === 'string') expect(url.startsWith('https://'), `${file} › ${e.id}`).toBe(true);
          }
        }
      });
    });
  }

  it('keeps the programme in day order with three slots each', () => {
    const days = collections.find((c) => c.file === 'programme.json')!.entries as unknown as { date: string; slots: unknown[] }[];
    expect(days.map((d) => d.date)).toEqual(['25', '26', '27']);
    for (const d of days) expect(d.slots).toHaveLength(3);
  });

  it('keeps the timeline in year order', () => {
    const years = collections.find((c) => c.file === 'timeline.json')!.entries.map((e) => Number(e['year']));
    expect([...years].sort((a, b) => a - b)).toEqual(years);
  });
});

describe('copy rules', () => {
  /* A speaker's company name and handle are theirs to keep, even when it uses one of the brief's words. */
  const all = [readFileSync(join(DATA, 'site.ts'), 'utf8'), ...collections.map((c) => JSON.stringify(c.entries))]
    .join('\n')
    .replace(/no?u?rish ?ev ?wellness/gi, '');

  it('does not use the design brief words as page copy', () => {
    for (const word of ['brotherhood', 'wellness', 'Four threads', 'भाईचारा', 'स्वास्थ्य']) {
      expect(all.toLowerCase()).not.toContain(word.toLowerCase());
    }
  });
});

describe('colour rules', () => {
  const css = readdirSync(STYLES)
    .filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(join(STYLES, f), 'utf8'))
    .join('\n');

  const hue = (r: number, g: number, b: number): { h: number; s: number } => {
    const [R, G, B] = [r / 255, g / 255, b / 255];
    const max = Math.max(R, G, B);
    const min = Math.min(R, G, B);
    const l = (max + min) / 2;
    const d = max - min;
    if (d === 0) return { h: 0, s: 0 };
    const s = d / (1 - Math.abs(2 * l - 1));
    let h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
    h *= 60;
    return { h: h < 0 ? h + 360 : h, s };
  };

  it('contains no blue, indigo or purple', () => {
    /* Exceptions: the GACT logo's own sky-blue on the brand stripes only: the loader stripe (#12b0e2, as on
       the Trust website) and the four-leaf-colour band under the header (#17b0e4).
       Also the site palette (the Gurjar Mahotsav logo's leaf colours and the scroll bar colours, which paint
       the hero and give each section its wall and accent): it sits in one block marked
       leaf-colours:start / leaf-colours:end in theme.css, and every other sheet uses its variables. */
    const leaves = /\/\* leaf-colours:start \*\/[\s\S]*?\/\* leaf-colours:end \*\//;
    expect(css).toMatch(leaves);
    const site = css
      .replace(leaves, '')
      .replace(/(\.loader__band \{[^}]*?)#12b0e2/, '$1')
      .replace(/(\.stitch-band::after \{[^}]*?)#17b0e4/, '$1');
    expect(site.length).toBe(css.replace(leaves, '').length - 14);
    const colours = [
      ...[...site.matchAll(/#([0-9a-f]{6})\b/gi)].map((m) => {
        const x = m[1]!;
        return [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)] as const;
      }),
      ...[...site.matchAll(/rgb\((\d+) (\d+) (\d+)/g)].map((m) => [Number(m[1]), Number(m[2]), Number(m[3])] as const),
    ];
    expect(colours.length).toBeGreaterThan(20);
    const blue = colours.filter(([r, g, b]) => {
      const { h, s } = hue(r, g, b);
      return h >= 170 && h <= 320 && s > 0.12;
    });
    expect(blue).toEqual([]);
  });
});

describe('mobile-first rules', () => {
  const sheets = readdirSync(STYLES)
    .filter((f) => f.endsWith('.css'))
    .map((f) => ({ file: f, css: readFileSync(join(STYLES, f), 'utf8') }));

  it('styles phones by default and only adds min-width queries for larger screens', () => {
    for (const { file, css } of sheets) {
      const queries = [...css.matchAll(/@media([^{]+)\{/g)].map((m) => m[1]!.trim());
      const desktopFirst = queries.filter((q) => /max-width|width\s*<|<=\s*\d/.test(q));
      expect(desktopFirst, file).toEqual([]);
    }
  });

  it('keeps the menu breakpoint in step with the script', () => {
    const script = readFileSync(join(import.meta.dirname, '../../src/scripts/main.ts'), 'utf8');
    const scriptQuery = script.match(/matchMedia\('\((min-width: \d+px)\)'\)\.addEventListener/)?.[1];
    expect(scriptQuery).toBe('min-width: 1081px');
    expect(sheets.find((s) => s.file === 'base.css')!.css).toContain(`@media (${scriptQuery}) {\n  .primary-nav ul`);
  });
});

describe('no festival imagery', () => {
  // The Mahotsav is a cultural event, not a religious festival: no diyas, marigold torans, petals or rangoli-style mandalas.
  const SRC = join(import.meta.dirname, '../../src');
  const files = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.(astro|css|ts|svg)$/.test(f))
    .map((f) => ({ file: f, text: readFileSync(join(SRC, f), 'utf8') }));

  it('keeps diya, toran, petal and mandala motifs out of the design', () => {
    const found = files
      .filter(({ text }) => /\b(diya|toran|petal|marigold|rangoli|mandana|mandala|flicker)\b/i.test(text))
      .map((f) => f.file);
    expect(found).toEqual([]);
  });
});

describe('security headers', () => {
  it('allows the one inline head script by its exact hash', async () => {
    const { createHash } = await import('node:crypto');
    const layout = readFileSync(join(import.meta.dirname, '../../src/layouts/Base.astro'), 'utf8');
    const code = layout.match(/<script is:inline>([^<]*)<\/script>/)?.[1];
    expect(code).toBe(
      "document.documentElement.classList.add('js');try{if(sessionStorage.getItem('gact-loader-seen'))document.documentElement.classList.add('seen')}catch{/* storage blocked */}",
    );
    const hash = createHash('sha256').update(code!).digest('base64');
    const headers = readFileSync(join(import.meta.dirname, '../../vercel.json'), 'utf8');
    expect(headers).toContain(`script-src 'self' 'sha256-${hash}'`);
  });
});
