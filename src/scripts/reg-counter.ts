/* The live counters (components/RegCount.astro): people registered (hero, registration form) and page visits
   (the foot of every page). Each asks its endpoint, /api/registrations or /api/visits, for the number when the
   page loads and every 30 seconds while the tab is visible, and rolls each digit to its new place. The counters
   stay hidden until a number arrives. A registration made on this page adds one at once (the 'gm:registered'
   event from scripts/register.ts), before the next answer confirms it. The first visits answer also counts this
   page, once per browser tab. */

type Source = 'registrations' | 'visits';
const EVERY = 30_000;
let started = false;
const shown: Partial<Record<Source, number>> = {};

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

function show(source: Source, n: number) {
  const first = shown[source] === undefined;
  if (n === shown[source]) return;
  shown[source] = n;
  for (const counter of document.querySelectorAll<HTMLElement>(`[data-reg-count="${source}"]`)) {
    const box = counter.querySelector<HTMLElement>('[data-odo]');
    const said = counter.querySelector<HTMLElement>('[data-odo-text]');
    if (!box) continue;
    counter.hidden = false;
    draw(box, n, first);
    if (said) said.textContent = formatCount(n);
  }
}

/** Asks for a count, or with POST counts this page's visit as well. True once a number has come back. */
async function ask(source: Source, method: 'GET' | 'POST' = 'GET') {
  try {
    const res = await fetch(`/api/${source}`, { method, headers: { Accept: 'application/json' } });
    const body = (await res.json()) as { count?: unknown };
    const n = body.count;
    if (typeof n !== 'number' || !Number.isInteger(n) || n < 0) return false;
    /* Never roll backwards: a cached answer can be a few seconds older than a registration or visit made here. */
    show(source, Math.max(n, shown[source] ?? 0));
    return true;
  } catch {
    /* Offline or no counter: stay as it is. */
    return false;
  }
}

/* A page counts once per browser tab: reloading it, or coming back to it, does not count again. Automated
   browsers (tests, crawlers that run scripts) never count; the endpoint turns away known crawlers as well. */
const SEEN = `gm-visit:${location.pathname.replace(/\/+$/, '') || '/'}`;
function seen() {
  try {
    return navigator.webdriver || sessionStorage.getItem(SEEN) !== null;
  } catch {
    return false; /* storage blocked: count every load */
  }
}
async function countVisit() {
  if (!(await ask('visits', 'POST'))) return;
  try {
    sessionStorage.setItem(SEEN, '1');
  } catch {
    /* storage blocked */
  }
}

export function startRegCount() {
  if (started) return;
  const sources = (['registrations', 'visits'] as const).filter((s) => document.querySelector(`[data-reg-count="${s}"]`));
  if (!sources.length) return;
  started = true;
  for (const source of sources) void (source === 'visits' && !seen() ? countVisit() : ask(source));
  const askAll = () => sources.forEach((source) => void ask(source));
  let timer = window.setInterval(askAll, EVERY);
  document.addEventListener('visibilitychange', () => {
    window.clearInterval(timer);
    if (document.visibilityState === 'visible') {
      askAll();
      timer = window.setInterval(askAll, EVERY);
    }
  });
  document.addEventListener('gm:registered', () => {
    if (shown.registrations !== undefined) show('registrations', shown.registrations + 1);
  });
}
