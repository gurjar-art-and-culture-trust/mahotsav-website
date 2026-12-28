import { getCollection, type CollectionEntry } from 'astro:content';

export type Person = CollectionEntry<'people'>['data'] & { id: string };

/** Speaker categories in page order, with the plural heading each one gets. Speakers come first, then the
   artists and performers (STAGE below). */
export const CATEGORIES: [category: string, heading: string][] = [
  ['Guest', 'Guests'],
  ['Public Life', 'Public life'],
  ['Education', 'Education'],
  ['Advocate', 'Advocates'],
  ['Health & Care', 'Health & care'],
  ['Social Worker', 'Social workers'],
  ['Business', 'Business'],
  ['Partner', 'Partners'],
  ['Sports', 'Sports'],
  ['Poet & Writer', 'Poets & writers'],
  ['Film & Music', 'Film & music'],
  ['Actor', 'Actors'],
  ['Singer', 'Singers'],
  ['Artist', 'Artists'],
  ['Comedian', 'Comedians'],
  ['Dancer', 'Dancers'],
  ['Influencer', 'Influencers'],
  ['Model', 'Models'],
  ['Designer', 'Designers'],
  ['Makeup Artist', 'Makeup artists'],
];

/** The categories shown under Artists & Performance on the home page; the rest are under Key Speakers. */
export const STAGE = new Set([
  'Poet & Writer',
  'Film & Music',
  'Actor',
  'Singer',
  'Artist',
  'Comedian',
  'Dancer',
  'Influencer',
  'Model',
  'Designer',
  'Makeup Artist',
]);

export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const byName = (a: Person, b: Person) => a.name.localeCompare(b.name);

export async function getPeople() {
  const all = (await getCollection('people')).map(({ id, data }) => ({ id, ...data }));
  const speakers = all.filter((p) => p.group === 'speaker');
  const organisers = all.filter((p) => p.group === 'organiser');
  const groups = CATEGORIES.map(([category, heading]) => ({
    category,
    heading,
    id: slug(category),
    people: speakers.filter((p) => p.category === category).sort(byName),
  })).filter((g) => g.people.length);
  const known = new Set(CATEGORIES.map(([c]) => c));
  const unknown = speakers.filter((p) => !known.has(p.category));
  if (unknown.length) throw new Error(`Speaker category without a heading: ${unknown.map((p) => p.category).join(', ')}`);
  return {
    speakers,
    groups,
    /** Key Speakers, in the order the client gave. */
    featured: speakers.filter((p) => p.featured).sort((a, b) => a.featured! - b.featured!),
    /** The first artists under Artists & Performance, in the order the client gave. */
    artists: speakers.filter((p) => p.artist).sort((a, b) => a.artist! - b.artist!),
    /* Mahotsav Team: the organisers with a `lead` number, in that order. The client cut the team down to
       these on 2026-12-28; the others stay in people.json, and a `lead` number brings one back. */
    team: organisers.filter((p) => p.lead).sort((a, b) => a.lead! - b.lead!),
  };
}

/* The colour (tone-0 to tone-5) of card `i` in a home rail of `count` cards. They run through the six in
   turn, but the rail loops (scripts/people-row.ts), so the last card never takes the first card's colour:
   the join would show two of a colour side by side. */
export const railTone = (i: number, count: number): number => (i > 0 && i === count - 1 && i % 6 === 0 ? 3 : i % 6);
