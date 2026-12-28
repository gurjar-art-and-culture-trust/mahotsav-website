/* Tells Bing and the other IndexNow search engines (Yandex, Naver, Seznam; Bing feeds DuckDuckGo, Yahoo and
   ChatGPT search) that the site's pages have changed, so they crawl them again soon. Google does not read
   IndexNow: for Google, submit the sitemap in Search Console.

   Run it after a deploy that changes what pages say:  npm run indexnow
   It reads the live sitemap, so the deploy must have finished first.

   The key is not a secret: IndexNow checks it against public/<key>.txt on the site, which proves the site is
   ours. A new key only needs a new file there with the key as its only content. */
import { readdirSync } from 'node:fs';

const HOST = 'www.gurjarmahotsav.com';
const keyFile = readdirSync(new URL('../public/', import.meta.url)).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('No IndexNow key file (32 hex characters, .txt) in public/.');
const key = keyFile.slice(0, -4);

const sitemap = await (await fetch(`https://${HOST}/sitemap-0.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length) throw new Error('The live sitemap lists no pages.');

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${keyFile}`, urlList }),
});
/* 200: received. 202: received, key still being checked. Anything else is a problem worth reading. */
console.log(`IndexNow answered ${res.status} for ${urlList.length} pages.`);
if (res.status !== 200 && res.status !== 202) {
  console.log(await res.text());
  process.exitCode = 1;
}
