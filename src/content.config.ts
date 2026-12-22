import { defineCollection, z } from 'astro:content';
import { file } from 'astro/loaders';

/** Every entry must say where its copy was taken from. */
const source = z.string().url();
/** Path of an image inside src/assets, e.g. "photos/mahotsav5.jpg". */
const asset = z.string().regex(/^(photos|video|sponsors|people|news)\/[\w.-]+\.(jpe?g|png)$/);
const hi = /[\u0900-\u097F]/;

const programme = defineCollection({
  loader: file('src/data/programme.json'),
  schema: z.object({
    day: z.string(),
    date: z.string(),
    month: z.string(),
    source,
    slots: z
      .array(
        z.object({
          time: z.string(),
          title: z.string(),
          text: z.string(),
          tag: z.string(),
          highlight: z.boolean().optional(),
          image: asset.optional(),
          alt: z.string().min(5).optional(),
        }),
      )
      .min(1),
  }),
});

const stages = defineCollection({
  loader: file('src/data/stages.json'),
  schema: z.object({ title: z.string().regex(hi), text: z.string().regex(hi), image: asset, source }),
});

const timeline = defineCollection({
  loader: file('src/data/timeline.json'),
  schema: z.object({ year: z.string().regex(/^\d{4}$/), title: z.string(), text: z.string(), image: asset.optional(), source }),
});

const gallery = defineCollection({
  loader: file('src/data/gallery.json'),
  schema: z.object({ image: asset, alt: z.string().min(5), shape: z.enum(['tall', 'wide', 'square']), source }),
});

/** Press coverage: newspaper clippings kept by the Trust (shown on this site) and stories on other sites (linked). */
const news = defineCollection({
  loader: file('src/data/news.json'),
  schema: z.object({
    title: z.string(),
    lang: z.enum(['en', 'hi']),
    /** YYYY or YYYY-MM; newest first. */
    date: z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/),
    publisher: z.string(),
    kind: z.enum(['clipping', 'article', 'video']),
    image: asset,
    /** The story on its own site; for a clipping, its page on the Trust's site. */
    href: z.string().url(),
    /** Order on the home page. */
    featured: z.number().int().positive().optional(),
    source,
  }),
});

const sponsors = defineCollection({
  loader: file('src/data/sponsors.json'),
  schema: z.object({ name: z.string(), href: z.string().url(), logo: asset, source }),
});

const social = defineCollection({
  loader: file('src/data/social.json'),
  schema: z.object({ label: z.string(), href: z.string().url(), source }),
});

/** Speakers, artists and organisers of Gurjar Mahotsav 2026, as announced on the Mahotsav's Instagram. */
const people = defineCollection({
  loader: file('src/data/people.json'),
  schema: z.object({
    name: z.string().min(2),
    category: z.string(),
    role: z.string().optional(),
    group: z.enum(['speaker', 'organiser']),
    image: asset,
    instagram: z.string().url().optional(),
    /** Order on the home page: featured speakers, and the organisers' leadership row. */
    featured: z.number().int().positive().optional(),
    lead: z.number().int().positive().optional(),
    source,
  }),
});

export const collections = { programme, stages, timeline, gallery, news, sponsors, social, people };
