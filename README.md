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

The site is built for **Vercel**. Every page is prerendered as static HTML; the only server code is
`src/pages/api/enquiry.ts`, which becomes a Vercel function. `vercel.json` sets the security headers (CSP, HSTS)
and long-term caching. Set `SITE_URL` if the site is not served from `https://gurjarmahotsav.com`.

### Enquiry form (Resend)

The enquiry form posts to `/api/enquiry`, which emails it through [Resend](https://resend.com) with the visitor's
address as Reply-To. Set these environment variables in the Vercel project:

| Variable         | Required | Default                                                  |
| ---------------- | -------- | -------------------------------------------------------- |
| `RESEND_API_KEY` | yes      | none: without it the form says it failed                 |
| `ENQUIRY_TO`     | no       | `gurjarmahotsav@gmail.com`                               |
| `ENQUIRY_FROM`   | no       | `Gurjar Mahotsav <support@gurjarartandculturetrust.com>` |

The sender must be on a domain verified in Resend. `gurjarartandculturetrust.com` is the verified domain, so mail goes
out from `support@gurjarartandculturetrust.com`; `ENQUIRY_FROM` can change it to another address on that domain.

For local testing, put the variables in a `.env` file (never committed).
