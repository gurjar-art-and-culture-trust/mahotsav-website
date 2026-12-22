/* Serves the prerendered pages (dist/client) for Playwright, since `astro preview` does not support the
   Vercel adapter. The enquiry function is not served here: e2e tests stub /api/enquiry. */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = join(import.meta.dirname, '../dist/client');
const port = Number(process.argv[2] ?? 4321);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
};

async function file(path) {
  const full = join(root, normalize(decodeURIComponent(path)).replace(/^(\.\.[/\\])+/, ''));
  const info = await stat(full).catch(() => null);
  if (info?.isDirectory()) return file(join(path, 'index.html'));
  return info ? full : null;
}

createServer(async (req, res) => {
  const path = new URL(req.url ?? '/', 'http://x').pathname;
  const found = await file(path);
  const target = found ?? join(root, '404.html');
  res.writeHead(found ? 200 : 404, { 'Content-Type': types[extname(target)] ?? 'application/octet-stream' });
  res.end(await readFile(target));
}).listen(port, '127.0.0.1', () => console.log(`Serving dist/client on http://127.0.0.1:${port}`));
