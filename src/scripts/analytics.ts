/* Google Tag Manager, on the live domain only, so local work, tests and previews never count as visits.
   A script file rather than Google's inline snippet, because the live CSP (vercel.json) blocks inline code. */
const GTM_ID = 'GTM-KN7ST46W';

if (/(^|\.)gurjarmahotsav\.com$/.test(location.hostname)) {
  const w = window as Window & { dataLayer?: unknown[] };
  w.dataLayer ??= [];
  w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.append(tag);
}
