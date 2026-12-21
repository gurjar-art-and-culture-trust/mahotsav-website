import { defineCollection, z } from 'astro:content';
import { file } from 'astro/loaders';

/** Every entry must say where its copy was taken from. */
const source = z.string().url();
/** Path of an image inside src/assets, e.g. "photos/mahotsav5.jpg". */
const asset = z.string().regex(/^(photos|video|sponsors)\/[\w.-]+\.(jpe?g|png)$/);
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
        }),
      )
      .min(1),
  }),
});

const stages = defineCollection({
  loader: file('src/data/stages.json'),
  schema: z.object({ title: z.string().regex(hi), text: z.string().regex(hi), image: asset, source }),
});

const initiatives = defineCollection({
  loader: file('src/data/initiatives.json'),
  schema: z.object({ hi: z.string().regex(hi), title: z.string(), text: z.string(), href: z.string().url(), image: asset, source }),
});

const timeline = defineCollection({
  loader: file('src/data/timeline.json'),
  schema: z.object({ year: z.string().regex(/^\d{4}$/), title: z.string(), text: z.string(), image: asset, source }),
});

const gallery = defineCollection({
  loader: file('src/data/gallery.json'),
  schema: z.object({ image: asset, alt: z.string().min(5), shape: z.enum(['tall', 'wide', 'square']), source }),
});

const news = defineCollection({
  loader: file('src/data/news.json'),
  schema: z.object({
    meta: z.string(),
    title: z.string(),
    lang: z.enum(['en', 'hi']),
    href: z.string().url(),
    more: z.string(),
    image: asset.optional(),
    lead: z.boolean().optional(),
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

export const collections = { programme, stages, initiatives, timeline, gallery, news, sponsors, social };
