// Copies the photos and logos this site uses from their original sources into
// src/assets, so Astro can resize and convert them (AVIF/WebP) at build time.
// Run once with `npm run fetch:images`; the files are then kept in the repo.
import { mkdir, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'assets');
const TRUST = 'https://gurjarartandculturetrust.com/assets/';
const YT = (id) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;

/** [local path, source URL] */
const files = [
  ['logo.png', `${TRUST}logo.png`],
  ...[
    'mahotsav1.jpg',
    'mahotsav2.jpg',
    'mahotsav4.jpg',
    'mahotsav5.jpg',
    'mahotsav6.jpg',
    'mahotsav7.jpg',
    'mahotsav9.jpg',
    'krantiyatra1.jpg',
    'kratiyatra21-1.jpg',
    'krantiyatra1-3.jpg',
    'gurjarthali1.jpg',
    'gurjarthali9.jpg',
    'pari1-2.jpg',
    'GM24.jpg',
  ].map((f) => [`photos/${f}`, `${TRUST}${f}`]),
  ['photos/pr01.jpg', `${TRUST}pr01.JPG`],
  ['photos/tms1.jpg', `${TRUST}news/tms1.JPG`],
  ...['paras.jpg', 'Parashealth.jpg', 'Dhanshri.jpeg', '17heritage.png', 'SF.png', 'SSR.jpg'].map((f) => [`sponsors/${f}`, `${TRUST}${f}`]),
  ...['BNXJScjl2gk', 'psgrPwF7lhI', 'yuNdTDqauwo', 'jqd4HEXFdL4'].map((id) => [`video/${id}.jpg`, YT(id)]),
];

const exists = (p) =>
  access(p).then(
    () => true,
    () => false,
  );

let fetched = 0;
for (const [local, url] of files) {
  const dest = join(root, local);
  if (await exists(dest)) continue;
  const res = await fetch(url, { headers: { 'user-agent': 'gurjar-mahotsav-site-build' } });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  const type = res.headers.get('content-type') ?? '';
  if (!type.startsWith('image/')) throw new Error(`Not an image (${type}): ${url}`);
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, Buffer.from(await res.arrayBuffer()));
  fetched++;
  console.log(`✓ ${local}`);
}
console.log(`${fetched} fetched, ${files.length - fetched} already present.`);
