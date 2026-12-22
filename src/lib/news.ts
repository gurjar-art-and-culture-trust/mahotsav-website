import { getCollection, type CollectionEntry } from 'astro:content';

export type Story = CollectionEntry<'news'>['data'] & { id: string };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2024-12" → "Dec 2024"; "2026" stays "2026". */
export const when = (date: string) => {
  const [y, m] = date.split('-');
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y;
};

/** Every story, newest first (stories of the same month keep the order of news.json). */
export async function getNews() {
  const all = (await getCollection('news')).map(({ id, data }) => ({ id, ...data }));
  /* A year with no month sorts above that year's months. Array sort is stable, so ties keep news.json order. */
  const key = (s: Story) => (s.date.length === 4 ? `${s.date}-99` : s.date);
  const stories = [...all].sort((a, b) => key(b).localeCompare(key(a)));
  return {
    stories,
    clippings: stories.filter((s) => s.kind === 'clipping'),
    online: stories.filter((s) => s.kind !== 'clipping'),
    featured: stories.filter((s) => s.featured).sort((a, b) => a.featured! - b.featured!),
  };
}
