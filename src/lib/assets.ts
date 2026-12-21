import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/**/*.{jpg,jpeg,png}', { eager: true });

/** Resolve a content path such as "photos/mahotsav5.jpg" to its imported image. */
export function asset(path: string): ImageMetadata {
  const hit = files[`/src/assets/${path}`];
  if (!hit) throw new Error(`Missing image in src/assets: ${path}`);
  return hit.default;
}
