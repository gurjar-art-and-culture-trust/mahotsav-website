/* The Mahotsav ID card a visitor gets once registered: 1080 x 1350 (the 4:5 shape WhatsApp and Instagram show
   whole), drawn on a canvas in the browser from the visitor's own details, so nothing but the form is sent
   anywhere. The Gurjar Mahotsav logo and a band of its leaf colours on ivory, "हम हैं गुर्जर महोत्सव में!",
   then a green panel with the photo (or initials), the name, "gotra · city" and "field · roles" under it, and the
   registration number on gold;
   the dates and the venue underneath. The photo is read with FileReader (a data: URL, which the site's
   content security policy allows), never uploaded. */
import logoUrl from '../assets/brand/gurjar-mahotsav-logo.svg?url';

export interface CardPerson {
  ref: string;
  name: string;
  gotra: string;
  city: string;
  /** Their field of work. */
  work: string;
  /** Every role they ticked, joined: "Visitor, Artist". */
  role: string;
  /** A data: URL of the visitor's photo, square. */
  photo?: string | undefined;
}

export interface CardCopy {
  hi: string;
  en: string;
  when: string;
  where: string;
  site: string;
  refLabel: string;
}

const W = 1080;
const H = 1350;

/* The site palette, read from theme.css so the card matches the page; the values after ?? are the same colours. */
function palette() {
  const root = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => root.getPropertyValue(name).trim() || fallback;
  return {
    pink: v('--leaf-pink', '#e1456e'),
    pinkDeep: v('--leaf-pink-deep', '#b43758'),
    orange: v('--leaf-orange', '#e56038'),
    gold: v('--leaf-gold', '#f0b62f'),
    sky: v('--leaf-sky', '#40add8'),
    violet: v('--leaf-violet', '#7b5da2'),
    maroon: v('--leaf-maroon', '#9a1326'),
    green: v('--leaf-green', '#124431'),
    greenMid: v('--leaf-green-mid', '#1f6b4f'),
  };
}

const images = new Map<string, Promise<HTMLImageElement | null>>();
function image(src: string) {
  let p = images.get(src);
  if (!p) {
    p = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
    images.set(src, p);
  }
  return p;
}

/* The card's fonts are the page's own (Martel and Mukta, self-hosted); a canvas only uses a font once loaded. */
async function fonts() {
  try {
    await Promise.all([
      document.fonts.load('900 62px Martel', 'हम हैं गुर्जर GM26'),
      document.fonts.load('800 60px Mukta', 'हम Asha AZ'),
      document.fonts.load('500 34px Mukta', 'हम Asha AZ'),
    ]);
  } catch {
    /* Draw with the fallback fonts. */
  }
}

function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/* Text on one line, made smaller until it fits the width. */
function fit(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  max: number,
  font: (px: number) => string,
  px: number,
  min: number,
) {
  let size = px;
  ctx.font = font(size);
  while (size > min && ctx.measureText(text).width > max) {
    size -= 2;
    ctx.font = font(size);
  }
  ctx.fillText(text, x, y, max);
}

function spaced(ctx: CanvasRenderingContext2D, em: number) {
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${em}em`;
}

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => [...w][0]!.toUpperCase())
    .join('') || 'GM';

export async function drawCard(canvas: HTMLCanvasElement, person: CardPerson, copy: CardCopy, withLogo = true) {
  await fonts();
  const c = palette();
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  /* Ivory, with the leaf colours in a band along the top. */
  ctx.fillStyle = '#fffaf2';
  ctx.fillRect(0, 0, W, H);
  const band = [c.pink, c.orange, c.gold, c.sky, c.violet, c.maroon, c.green];
  band.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect((i * W) / band.length, 0, W / band.length + 1, 22);
  });

  const logo = withLogo ? await image(logoUrl) : null;
  if (logo) ctx.drawImage(logo, (W - 380) / 2, 62, 380, (380 * 434) / 595);
  else {
    ctx.fillStyle = c.green;
    ctx.font = '900 96px Martel, serif';
    ctx.fillText('गुर्जर महोत्सव', W / 2, 250);
  }

  ctx.fillStyle = c.pinkDeep;
  fit(ctx, copy.hi, W / 2, 418, 940, (px) => `900 ${px}px Martel, serif`, 62, 40);
  ctx.fillStyle = c.green;
  spaced(ctx, 0.14);
  fit(ctx, copy.en.toUpperCase(), W / 2, 470, 900, (px) => `800 ${px}px Mukta, sans-serif`, 30, 22);
  spaced(ctx, 0);

  /* The green panel. */
  const top = 515;
  rounded(ctx, 60, top, W - 120, 700, 48);
  ctx.fillStyle = c.green;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = c.greenMid;
  ctx.beginPath();
  ctx.arc(W - 90, top + 40, 230, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(110, top + 700, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  /* The photo in a gold ring, or the initials. */
  const cx = W / 2;
  const cy = top + 172;
  const r = 130;
  ctx.fillStyle = c.gold;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const photo = person.photo ? await image(person.photo) : null;
  if (photo) {
    const side = Math.min(photo.naturalWidth, photo.naturalHeight);
    ctx.drawImage(photo, (photo.naturalWidth - side) / 2, (photo.naturalHeight - side) / 2, side, side, cx - r, cy - r, r * 2, r * 2);
  } else {
    ctx.fillStyle = c.pink;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.fillStyle = '#fff';
    ctx.font = '800 112px Mukta, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials(person.name), cx, cy + 6);
    ctx.textBaseline = 'alphabetic';
  }
  ctx.restore();

  ctx.fillStyle = '#fff';
  fit(ctx, person.name || 'Mahotsav guest', W / 2, top + 382, 860, (px) => `800 ${px}px Mukta, sans-serif`, 66, 36);
  const lines = [
    [person.gotra, person.city],
    [person.work, person.role],
  ].map((l) => l.filter(Boolean).join('  ·  '));
  ctx.fillStyle = 'rgb(255 255 255 / 0.82)';
  let y = top + 432;
  for (const l of lines.filter(Boolean)) {
    fit(ctx, l, W / 2, y, 860, (px) => `500 ${px}px Mukta, sans-serif`, 34, 24);
    y += 44;
  }

  /* The registration number on gold. */
  const pw = 600;
  const py = top + 532;
  rounded(ctx, (W - pw) / 2, py, pw, 140, 28);
  ctx.fillStyle = c.gold;
  ctx.fill();
  ctx.fillStyle = c.green;
  spaced(ctx, 0.2);
  ctx.font = '800 24px Mukta, sans-serif';
  ctx.fillText(copy.refLabel.toUpperCase(), W / 2, py + 44);
  spaced(ctx, 0.04);
  fit(ctx, person.ref, W / 2, py + 112, pw - 60, (px) => `900 ${px}px Martel, serif`, 62, 36);
  spaced(ctx, 0);

  /* Dates and venue. */
  ctx.fillStyle = c.green;
  ctx.font = '800 36px Mukta, sans-serif';
  ctx.fillText(copy.when, W / 2, 1272);
  ctx.fillStyle = c.greenMid;
  fit(ctx, `${copy.where}  ·  ${copy.site}`, W / 2, 1316, 940, (px) => `500 ${px}px Mukta, sans-serif`, 28, 20);
}

/* The card as a JPEG file. If a browser will not export a canvas with the logo on it, it is drawn again with
   the name written in its place. */
export async function cardFile(canvas: HTMLCanvasElement, person: CardPerson, copy: CardCopy): Promise<File | null> {
  const blob = (): Promise<Blob | null> =>
    new Promise((resolve) => {
      try {
        canvas.toBlob(resolve, 'image/jpeg', 0.92);
      } catch {
        resolve(null);
      }
    });
  let out = await blob();
  if (!out) {
    await drawCard(canvas, person, copy, false);
    out = await blob();
  }
  return out ? new File([out], `gurjar-mahotsav-2026-${person.ref || 'card'}.jpg`, { type: 'image/jpeg' }) : null;
}

/* A chosen photo, cropped square and made small (for the card, and to keep in this browser). */
export function readPhoto(file: File, side = 640): Promise<string | null> {
  return new Promise((resolve) => {
    if (!file.type.startsWith('image/')) return resolve(null);
    const reader = new FileReader();
    reader.onerror = () => resolve(null);
    reader.onload = async () => {
      const img = await image(String(reader.result));
      images.delete(String(reader.result));
      if (!img) return resolve(null);
      const s = Math.min(img.naturalWidth, img.naturalHeight);
      const out = document.createElement('canvas');
      out.width = out.height = Math.min(side, s);
      out.getContext('2d')!.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, out.width, out.height);
      try {
        resolve(out.toDataURL('image/jpeg', 0.86));
      } catch {
        resolve(null);
      }
    };
    reader.readAsDataURL(file);
  });
}
