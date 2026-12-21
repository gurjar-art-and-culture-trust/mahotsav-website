/* Progressive enhancement only: without JS every section is visible and usable. */
import { getCountdown, pad } from '../lib/countdown';

const root = document.documentElement;
root.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Loader: fades out soon after the page is interactive (CSS removes it at 1.6s regardless). */
const loader = document.querySelector<HTMLElement>('[data-loader]');
if (loader) {
  setTimeout(
    () => {
      loader.classList.add('is-done');
      setTimeout(() => loader.remove(), 700);
    },
    reduce ? 0 : 450,
  );
}

/* Countdown */
const box = document.querySelector<HTMLElement>('[data-countdown]');
if (box?.dataset['start'] && box.dataset['end']) {
  const start = Date.parse(box.dataset['start']);
  const end = Date.parse(box.dataset['end']);
  const units = (['days', 'hours', 'minutes', 'seconds'] as const).map((u) => box.querySelector<HTMLElement>(`[data-unit="${u}"]`));
  const status = box.querySelector<HTMLElement>('[data-status]');
  box.classList.add('is-ticking');
  const tick = (): void => {
    const now = Date.now();
    const state = getCountdown(now, start, end);
    if (state.phase !== 'before') {
      box.classList.add('is-live');
      if (status) status.textContent = state.phase === 'live' ? 'Gurjar Mahotsav 2026 · Live' : 'Gurjar Mahotsav 2026';
      return;
    }
    [state.days, state.hours, state.minutes, state.seconds].forEach((v, i) => {
      const el = units[i];
      if (el) el.textContent = pad(v);
    });
    setTimeout(tick, 1000 - (now % 1000));
  };
  tick();
}

/* Scroll reveal, with a small stagger for siblings. */
const reveals = document.querySelectorAll<HTMLElement>('.reveal');
if ('IntersectionObserver' in window && !reduce) {
  reveals.forEach((el) => {
    const sibs = [...(el.parentElement?.children ?? [])].filter((c) => c.classList.contains('reveal'));
    const i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty('--d', `${Math.min(i, 6) * 0.08}s`);
  });
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('is-in'));
}

/* Count-up numbers when the stats come into view. */
const counters = document.querySelectorAll<HTMLElement>('[data-count]');
if (counters.length && 'IntersectionObserver' in window && !reduce) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target as HTMLElement;
        const to = Number(el.dataset['count']);
        const t0 = performance.now();
        const step = (t: number): void => {
          const p = Math.min((t - t0) / 1400, 1);
          el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        io.unobserve(el);
      });
    },
    { threshold: 0.6 },
  );
  counters.forEach((el) => io.observe(el));
}

/* Tabs: WAI-ARIA pattern with arrow keys, Home and End. */
document.querySelectorAll<HTMLElement>('[role="tablist"]').forEach((list) => {
  const tabs = [...list.querySelectorAll<HTMLElement>('[role="tab"]')];
  const select = (tab: HTMLElement, focus = false): void => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls') ?? '');
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const map: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
      const to = map[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const next = tabs[(to + tabs.length) % tabs.length];
      if (next) select(next, true);
    });
  });
  if (tabs[0]) select(tabs[0]);
});

/* Mobile menu. */
const toggle = document.querySelector<HTMLButtonElement>('.nav-toggle');
const menu = document.getElementById('primary-nav');
if (toggle && menu) {
  toggle.hidden = false;
  const set = (open: boolean): void => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => set(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) set(false);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      set(false);
      toggle.focus();
    }
  });
  matchMedia('(min-width: 1081px)').addEventListener('change', (m) => {
    if (m.matches) set(false);
  });
}
