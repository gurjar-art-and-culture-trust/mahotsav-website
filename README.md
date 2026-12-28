# Gurjar Mahotsav 2026

Website for Gurjar Mahotsav, the festival of Gurjar art, culture, history and heritage presented by Gurjar Art & Culture Trust.
25, 26 & 27 December 2026 · Surajkund Mela Ground, Faridabad.

A static site built with [Astro](https://astro.build), with zero client frameworks and one small script that only adds enhancements.
Every section works without JavaScript.

## Getting started

Requires Node 22 (see `.nvmrc`).

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # type-check, then build to dist/
npm run preview      # serve dist/ on http://127.0.0.1:4321
```

## Content

All copy comes from the festival's own sources: [gurjarmahotsav.com](https://gurjarmahotsav.com), [gurjarartandculturetrust.com](https://gurjarartandculturetrust.com) and the official channels listed on the Trust's Linktree.
Do not write new copy here. Change the source first, then copy it in word for word.

| What                                            | Where                                                       |
| ----------------------------------------------- | ----------------------------------------------------------- |
| Event facts, hero, section headings, Trust info | `src/data/site.ts`                                          |
| Programme (three days)                          | `src/data/programme.json`                                   |
| Stage videos                                    | `src/data/stages.json`                                      |
| Initiatives                                     | `src/data/initiatives.json`                                 |
| Legacy timeline                                 | `src/data/timeline.json`                                    |
| Gallery, news, sponsors, social links           | `src/data/*.json`                                           |
| Photos and logos                                | `src/assets/` (`npm run fetch:images` downloads them again) |

Every JSON entry needs a `source` URL. The schemas in `src/content.config.ts` and the unit tests reject entries without one, entries from unknown hosts, and missing images.

## Design

The "Mitti" theme: clay, terracotta, wheat and mehendi green on a plastered mud wall, with kantha stitching, a charpai weave and clay pottery.
Styles are plain CSS: `src/styles/base.css` (layout and components) and `src/styles/theme.css` (the Mitti look).
Blue, indigo and purple are not allowed anywhere; a unit test checks every colour in the CSS.

## Quality checks

| Command                 | What it does                                                                           |
| ----------------------- | -------------------------------------------------------------------------------------- |
| `npm run lint`          | ESLint, Stylelint, Prettier                                                            |
| `npm test`              | Vitest: countdown logic, content sources, no-blue colour rule                          |
| `npm run validate:html` | html-validate on the built pages                                                       |
| `npm run test:e2e`      | Playwright on desktop and Pixel 7: sections, tabs, mobile menu, no-JS, axe WCAG 2.2 AA |
| `npm run lhci`          | Lighthouse CI: performance ≥ 90, accessibility, best practices and SEO ≥ 95            |
| `npm run check`         | All of the above, in order                                                             |

GitHub Actions (`.github/workflows/ci.yml`) runs lint, unit tests, the build, HTML validation and the Playwright + axe tests on every push and pull request. Lighthouse runs locally with `npm run lhci`.

## Deploying

The site is built for **Vercel**. Every page is prerendered as static HTML; the only server code is the
`src/pages/api/` endpoints (the forms and the two live counters), which become Vercel functions. `vercel.json` sets the security headers (CSP, HSTS)
and long-term caching. Set `SITE_URL` if the site is not served from `https://www.gurjarmahotsav.com`. The sitemap is made at
build time: `/sitemap-index.xml`, with the same index at `/sitemap.xml` (`src/pages/sitemap.xml.ts`; not a redirect,
which Search Console cannot fetch). Share images are drawn by `node scripts/og-images.mjs`.

### Search engines

Every page carries its title, description, canonical address (no trailing slash, the form every link and QR code
uses) and one block of structured data (`src/lib/seo.ts`): the Trust, the website, the page, and on the home page
the festival itself as an Event; other pages get a breadcrumb. The 404 page is `noindex` and left out of the sitemap.

- **Google**: the site is verified in Search Console through the `google-site-verification` meta tag in
  `src/layouts/Base.astro`. Submit `sitemap-index.xml` there once, and use URL inspection > Request indexing after a
  big change to a page.
- **Bing** (and DuckDuckGo, Yahoo and ChatGPT search, which use Bing): after a deploy that changes what pages say,
  run `npm run indexnow`. It sends the live sitemap's pages to IndexNow, which Bing, Yandex and others read. The key
  file is `public/<key>.txt`; the key is public by design.

### Analytics

`src/scripts/analytics.ts` loads Google Tag Manager on gurjarmahotsav.com only. A new tag added in Tag Manager that loads
from another domain is blocked until that domain is added to the CSP in `vercel.json`.

### Enquiry form (Resend)

Registration is one short form, sent and emailed once; its rows say **Step 1**. The endpoint still accepts the older second step
(`register-2`) from pages left open since before it was removed, and saves it to the same row without another email.

The enquiry form posts to `/api/enquiry`, which emails it through [Resend](https://resend.com) with the visitor's
address as Reply-To. Set these environment variables in the Vercel project:

| Variable         | Required   | Default                                                  |
| ---------------- | ---------- | -------------------------------------------------------- |
| `RESEND_API_KEY` | yes        | none: without it the form says it failed                 |
| `ENQUIRY_TO`     | no         | `gurjarmahotsav@gmail.com`                               |
| `SHEETS_URL`     | for Sheets | none: enquiries are only emailed                         |
| `SHEETS_SECRET`  | for Sheets | none: enquiries are only emailed                         |
| `ENQUIRY_FROM`   | no         | `Gurjar Mahotsav <support@gurjarartandculturetrust.com>` |

The sender must be on a domain verified in Resend. `gurjarartandculturetrust.com` is the verified domain, so mail goes
out from `support@gurjarartandculturetrust.com`; `ENQUIRY_FROM` can change it to another address on that domain.

### Google Sheets

Every form is also saved to one Google spreadsheet, each in its own tab: **Join the Mahotsav** (`/join`), **Registrations**
(`/register` and the same form in the homepage's Find Us section, one row per person) and **Feedback** (`/feedback`).
**Register Interest** holds entries from an older Find Us form. **Other Enquiries** catches anything without a known form label. The visitor sees "Thank you" if the email or the
sheet worked; a failure of either is in the Vercel function logs.

1. Create a blank spreadsheet in the Google account that should own the data. It can stay private.
2. Open **Extensions > Apps Script**, replace the sample code with `scripts/google-sheets.gs`, and save.
3. Pick `setup` in the toolbar and press **Run**. Allow access when Google asks. The tabs appear, and the
   Execution log shows a `SHEETS_SECRET=...` line.
4. **Deploy > New deployment > Web app**. Execute as **Me**, who has access **Anyone**. Copy the URL ending in `/exec`.
   ("Anyone" lets the website reach the script; it rejects every request without the secret.)
5. Set `SHEETS_URL` (the `/exec` URL) and `SHEETS_SECRET` in Vercel, then redeploy.

After editing the script, use **Deploy > Manage deployments > Edit > New version** so the URL stays the same.

The Registrations tab gives each person a number (**Reg no**, GM26-0001 upwards, counted in the script so a deleted
row's number is never reused) and keeps their **Gotra** in the last column. A plain GET
to the `/exec` URL answers only two numbers: registrations, for the live counter on the homepage and the form
(`/api/registrations`), and the site's page views since December 2026 from Google Analytics, for the "total visits"
counter at the foot of every page (`/api/visits`). Until the current script is deployed as a new version, the site
makes its own GM26-XXXXX numbers, a counter the script does not answer for stays hidden, and the gotra reaches only
the email.

The page views need, once, in the Apps Script editor: **Services > + > Google Analytics Data API > Add**, then run
`pageViews` once from the toolbar and allow the script to read Analytics (the script's owner must be able to view
the Analytics property, `GA_PROPERTY` at the top of the script), then deploy a new version. The script asks Analytics
at most every 10 minutes; Analytics itself takes a few hours to add new views.

For local testing, put the variables in a `.env` file (never committed).
