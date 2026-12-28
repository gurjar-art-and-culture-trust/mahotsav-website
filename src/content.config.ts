import { defineCollection, z } from 'astro:content';
import { file } from 'astro/loaders';

/** Every entry must say where its copy was taken from. */
const source = z.string().url();
/** Path of an image inside src/assets, e.g. "photos/mahotsav5.jpg". */
const asset = z.string().regex(/^(photos|sponsors|people|news)\/[\w.-]+\.(jpe?g|png)$/);

const programme = defineCollection({
  loader: file('src/data/programme.json'),
  schema: z.object({
    day: z.string(),
    date: z.string(),
    month: z.string(),
    source,
    /** A ceremony on this day and its chief guest. `time` is left out where the organisers do not want one shown. */
    ceremony: z
      .object({
        label: z.string(),
        time: z.string().optional(),
        by: z.string(),
        guest: z.string(),
        role: z.string(),
        /** Where the details and the guest's title come from. */
        from: z.string().min(10),
      })
      .optional(),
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

const timeline = defineCollection({
  loader: file('src/data/timeline.json'),
  schema: z.object({ year: z.string().regex(/^\d{4}$/), title: z.string(), text: z.string(), image: asset.optional(), source }),
});

/** Home gallery: a bento grid of photos, each opening in a full-screen viewer. */
const gallery = defineCollection({
  loader: file('src/data/gallery.json'),
  schema: z.object({
    image: asset,
    alt: z.string().min(5),
    /** Short line shown on the photo and in the viewer. */
    caption: z.string(),
    year: z
      .string()
      .regex(/^\d{4}$/)
      .optional(),
    shape: z.enum(['big', 'tall', 'wide', 'square']),
    source,
  }),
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
    /** Order under Key Speakers on the home page (ministers, leaders and known figures). */
    featured: z.number().int().positive().optional(),
    /** Order at the start of Artists & Performance on the home page. */
    artist: z.number().int().positive().optional(),
    /** Order in Mahotsav Team. An organiser without one stays in the data but is off the site for now. */
    lead: z.number().int().positive().optional(),
    source,
  }),
});

export const collections = { programme, timeline, gallery, news, sponsors, social, people };
