/* The live registration counter (components/RegCount.astro). Asks /api/registrations for the number when the
   page loads and every 30 seconds while the tab is visible, and rolls each digit to its new place. The
   counters stay hidden until a number arrives. A registration made on this page adds one at once
   (the 'gm:registered' event from scripts/register.ts), before the next answer confirms it. */

const EVERY = 30_000;
let started = false;
let shown: number | null = null;

/** The number as Indians write it: 1,23,456. */
export const formatCount = (n: number) => n.toLocaleString('en-IN');

/* One column per digit, each a strip of 0 to 9 that slides; commas stand still. */
function draw(box: HTMLElement, n: number, roll: boolean) {
  const text = formatCount(n);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (box.dataset['len'] !== String(text.length)) {
    box.dataset['len'] = String(text.length);
    box.replaceChildren(
      ...[...text].map((ch) => {
        const col = document.createElement('span');
        if (!/\d/.test(ch)) {
          col.className = 'odo__sep';
          col.textContent = ch;
          return col;
        }
        col.className = 'odo__col';
        const strip = document.createElement('span');
        strip.className = 'odo__strip';
        for (let d = 0; d <= 9; d++) {
          const digit = document.createElement('span');
          digit.textContent = String(d);
          strip.append(digit);
        }
        col.append(strip);
        return col;
      }),
    );
  }
  const strips = [...box.querySelectorAll<HTMLElement>('.odo__strip')];
  const digits = [...text].filter((ch) => /\d/.test(ch)).map(Number);
  const place = () =>
    strips.forEach((s, i) => {
      s.style.transitionDelay = calm ? '0s' : `${(strips.length - 1 - i) * 0.08}s`;
      s.style.transform = `translateY(-${digits[i]! * 10}%)`;
    });
  /* The first time, the digits start at 0 and roll up to the number. */
  if (roll && !calm) requestAnimationFrame(() => requestAnimationFrame(place));
  else place();
}

function show(n: number) {
  const first = shown === null;
  if (n === shown) return;
  shown = n;
  for (const counter of document.querySelectorAll<HTMLElement>('[data-reg-count]')) {
    const box = counter.querySelector<HTMLElement>('[data-odo]');
    const said = counter.querySelector<HTMLElement>('[data-odo-text]');
    if (!box) continue;
    counter.hidden = false;
    draw(box, n, first);
    if (said) said.textContent = formatCount(n);
  }
}

async function ask() {
  try {
    const res = await fetch('/api/registrations', { headers: { Accept: 'application/json' } });
    const body = (await res.json()) as { count?: unknown };
    const n = body.count;
    /* Never roll backwards: a cached answer can be a few seconds older than a registration made here. */
    if (typeof n === 'number' && Number.isInteger(n) && n >= 0) show(Math.max(n, shown ?? 0));
  } catch {
    /* Offline or no counter: stay as it is. */
  }
}

export function startRegCount() {
  if (started || !document.querySelector('[data-reg-count]')) return;
  started = true;
  void ask();
  let timer = window.setInterval(() => void ask(), EVERY);
  document.addEventListener('visibilitychange', () => {
    window.clearInterval(timer);
    if (document.visibilityState === 'visible') {
      void ask();
      timer = window.setInterval(() => void ask(), EVERY);
    }
  });
  document.addEventListener('gm:registered', () => {
    if (shown !== null) show(shown + 1);
  });
}
