/* Draws the share images (1200 x 630) shown when a link is sent on WhatsApp, Facebook and so on.
   Run `node scripts/og-images.mjs` after changing the dates, venue or photos here, then commit public/og. */
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const file = (path) => readFileSync(new URL(`../${path}`, import.meta.url));
const data = (path, type) => `data:${type};base64,${file(path).toString('base64')}`;
const font = (family, weight, name) =>
  ['latin', 'devanagari']
    .map(
      (set) =>
        `@font-face{font-family:${family};font-weight:${weight};src:url(${data(
          `node_modules/@fontsource/${name}/files/${name}-${set}-${weight}-normal.woff2`,
          'font/woff2',
        )});unicode-range:${set === 'latin' ? 'U+0000-00FF,U+2000-206F' : 'U+0900-097F,U+200C-200D,U+25CC'}}`,
    )
    .join('');
const fonts = font('Mukta', 700, 'mukta') + font('Mukta', 800, 'mukta') + font('Martel', 900, 'martel');
const logo = file('src/assets/brand/gurjar-mahotsav-logo.svg').toString();

const css = `${fonts}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;display:flex;overflow:hidden;font:700 30px/1.3 Mukta;position:relative}
.panel{width:640px;padding:44px 40px 56px 60px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.photo{flex:1;background-size:cover}
.band{position:absolute;inset:auto 0 0;height:14px;background:linear-gradient(90deg,#329570 25%,#f5b218 0 50%,#ea3e69 0 75%,#17b0e4 0)}
.place{margin-top:6px}
.home{background:#fffaf0;color:#26301a}
.home svg{width:440px;height:auto;display:block}
.home .dates{font:900 37px/1.3 Martel;color:#8f1f45;margin-top:26px;white-space:nowrap}
.register{background:#8f1f45;color:#fffaf0}
.register .chip{background:#fffaf0;border-radius:20px;padding:12px 20px}
.register svg{width:160px;height:auto;display:block}
.register h1{font:900 54px/1.2 Martel;margin:24px 0 16px}
.register .btn{background:#f5b218;color:#26301a;font-weight:800;font-size:32px;border-radius:14px;padding:10px 30px;margin-top:24px}`;

const place = 'Surajkund Mela Ground, Faridabad';
const dates = '25, 26 &amp; 27 December 2026';
const images = {
  home: `<div class="panel">${logo}<p class="dates">${dates}</p><p class="place">${place}</p></div>
    <div class="photo" style="background-image:url(${data('src/assets/photos/gm25-women-dancing.jpg', 'image/jpeg')});background-position:50% 40%"></div>`,
  register: `<div class="panel"><div class="chip">${logo}</div><h1>Register for Gurjar Mahotsav 2026</h1><p>${dates}</p><p>${place}</p><p class="btn">Register Now</p></div>
    <div class="photo" style="background-image:url(${data('src/assets/photos/gm25-wide-colours.jpg', 'image/jpeg')});background-position:50% 60%"></div>`,
};

mkdirSync(new URL('../public/og', import.meta.url), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, body] of Object.entries(images)) {
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style><body class="${name}">${body}<div class="band"></div>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og/${name}.jpg`, type: 'jpeg', quality: 84 });
}
await browser.close();
