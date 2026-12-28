import { describe, expect, it } from 'vitest';
import { canonicalPath, schemaGraph } from '../../src/lib/seo';

const site = new URL('https://www.gurjarmahotsav.com');
const base = {
  site,
  title: 'Gurjar Mahotsav 2026',
  description: 'Three days at Surajkund.',
  image: { src: '/og/home.jpg', alt: 'Gurjar Mahotsav' },
  profiles: ['https://www.instagram.com/gurjarmahotsav/', 'https://api.whatsapp.com/send?phone=919911990031'],
  performers: ['RD Dedha'],
};

describe('canonicalPath', () => {
  it('drops the trailing slash, but keeps the home page as /', () => {
    expect(canonicalPath('/speakers/')).toBe('/speakers');
    expect(canonicalPath('/speakers')).toBe('/speakers');
    expect(canonicalPath('/')).toBe('/');
  });
});

describe('schemaGraph', () => {
  it('puts the festival on the home page, run by the Trust', () => {
    const { '@graph': nodes } = schemaGraph({ ...base, url: new URL('/', site) });
    const event = nodes.find((n) => n['@type'] === 'Event');
    expect(event).toMatchObject({
      organizer: { '@id': 'https://www.gurjarmahotsav.com/#trust' },
      isAccessibleForFree: true,
      performer: [{ '@type': 'Person', name: 'RD Dedha' }],
    });
    expect(nodes.some((n) => n['@type'] === 'BreadcrumbList')).toBe(false);
  });

  it('gives other pages a breadcrumb trail and no event', () => {
    const { '@graph': nodes } = schemaGraph({ ...base, url: new URL('/speakers', site), crumb: 'Speakers & Artists' });
    expect(nodes.some((n) => n['@type'] === 'Event')).toBe(false);
    expect(nodes.find((n) => n['@type'] === 'BreadcrumbList')).toMatchObject({
      itemListElement: [{ item: 'https://www.gurjarmahotsav.com/' }, { item: 'https://www.gurjarmahotsav.com/speakers' }],
    });
  });

  it('lists the social profiles, but not the WhatsApp chat link', () => {
    const { '@graph': nodes } = schemaGraph({ ...base, url: new URL('/', site) });
    expect(nodes[0]).toMatchObject({ '@type': 'Organization', sameAs: ['https://www.instagram.com/gurjarmahotsav/'] });
  });
});
