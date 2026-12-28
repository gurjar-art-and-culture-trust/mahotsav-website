/* Search engine helpers for Base.astro: the canonical address of a page and its schema.org data.

   Canonical addresses carry no trailing slash ("/register", not "/register/"): every link on the site, and the
   printed QR codes, use that form, and Vercel serves both, so the canonical tag tells Google which one to keep.
   The sitemap (astro.config.mjs) writes the same form, with its own copy of this rule. */
import { EVENT, TRUST } from '../data/site';

/** "/speakers/" → "/speakers"; the home page stays "/". */
export const canonicalPath = (pathname: string): string => (pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/');

interface GraphInput {
  site: URL;
  /** Canonical address of this page. */
  url: URL;
  title: string;
  description: string;
  image: { src: string; alt: string };
  /** Social profiles of the Trust and the Mahotsav (src/data/social.json), for sameAs. */
  profiles: string[];
  /** Names of the artists who performed, in the order the client gave. */
  performers: string[];
  /** Short name of the page for the breadcrumb trail; absent on the home page. */
  crumb?: string | undefined;
}

/** One @graph per page: the Trust, the website and the page itself everywhere; the festival itself on the home
    page; a breadcrumb trail (Home › page) on the others. Ids tie the nodes together, so Google reads them as
    one site run by the Trust. */
type Node = Record<string, unknown> & { '@type': string };

export function schemaGraph({ site, url, title, description, image, profiles, performers, crumb }: GraphInput): {
  '@context': string;
  '@graph': Node[];
} {
  const home = new URL('/', site).href;
  const id = (name: string) => `${home}#${name}`;
  const imageUrl = new URL(image.src, site).href;

  const trust = {
    '@type': 'Organization',
    '@id': id('trust'),
    name: TRUST.name,
    url: TRUST.website,
    logo: new URL('/images/trust-logo.png', site).href,
    email: TRUST.emails[0],
    sameAs: profiles.filter((href) => !href.includes('whatsapp')),
  };
  const website = {
    '@type': 'WebSite',
    '@id': id('website'),
    url: home,
    name: 'Gurjar Mahotsav',
    alternateName: ['Gujjar Mahotsav', 'गुर्जर महोत्सव', 'Gurjar Mahotsav 2026'],
    inLanguage: 'en-IN',
    publisher: { '@id': id('trust') },
  };
  const page = {
    '@type': 'WebPage',
    '@id': `${url.href}#webpage`,
    url: url.href,
    name: title,
    description,
    inLanguage: 'en-IN',
    isPartOf: { '@id': id('website') },
    primaryImageOfPage: { '@type': 'ImageObject', url: imageUrl, width: 1200, height: 630, caption: image.alt },
    ...(crumb ? { breadcrumb: { '@id': `${url.href}#breadcrumb` } } : { about: { '@id': id('event') } }),
  };
  const event = {
    '@type': 'Event',
    '@id': id('event'),
    name: 'Gurjar Mahotsav 2026',
    alternateName: ['Gujjar Mahotsav 2026', 'गुर्जर महोत्सव 2026', 'Gujjar Mela 2026'],
    description,
    url: home,
    startDate: EVENT.start,
    endDate: EVENT.end,
    /* Stays "scheduled" after the festival: schema.org has no "finished" status, and Google asks for the
       status to be left as it was once an event has taken place. */
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    isAccessibleForFree: true,
    inLanguage: ['hi', 'en'],
    location: {
      '@type': 'Place',
      name: 'Surajkund Mela Ground',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Surajkund Mela Ground',
        addressLocality: 'Faridabad',
        addressRegion: 'Haryana',
        addressCountry: 'IN',
      },
      hasMap: EVENT.mapsUrl,
    },
    image: [imageUrl],
    offers: {
      '@type': 'Offer',
      name: 'Free entry',
      price: 0,
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      url: new URL('/register', site).href,
    },
    organizer: { '@id': id('trust') },
    performer: performers.map((name) => ({ '@type': 'Person', name })),
  };
  const breadcrumb: Node = {
    '@type': 'BreadcrumbList',
    '@id': `${url.href}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Gurjar Mahotsav 2026', item: home },
      { '@type': 'ListItem', position: 2, name: crumb, item: url.href },
    ],
  };

  return { '@context': 'https://schema.org', '@graph': [trust, website, page, crumb ? breadcrumb : event] };
}
