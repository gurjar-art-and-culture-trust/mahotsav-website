/* Progressive enhancement only: without JS every section is visible and usable. */
import { getCountdown, pad } from '../lib/countdown';
import { checkEnquiry, FIELDS, type Field } from '../lib/enquiry';

const root = document.documentElement;
root.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Loader (first visit per session): the Mahotsav logo writes itself in and its leaves bloom (2.6s, in CSS),
   it rests a moment, then flies onto the hero's logo (or the header logo when the hero's is not on screen)
   while the ivory screen slides up, and hands over to it as it lands.
   CSS hides it at 9s whatever happens. */
const loader = document.querySelector<HTMLElement>('[data-loader]');
if (loader) {
  const finish = () => {
    loader.remove();
    root.classList.remove('intro');
    try {
      sessionStorage.setItem('gact-loader-seen', '1');
    } catch {
      /* storage blocked: the loader simply plays again next time */
    }
  };
  const mark = loader.querySelector<HTMLElement>('[data-loader-logo]');
  if (reduce || !mark || getComputedStyle(loader).display === 'none') finish();
  else {
    root.classList.add('intro');
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
    const loaded = new Promise<void>((done) => {
      if (document.readyState === 'complete') done();
      else addEventListener('load', () => done(), { once: true });
    });
    void Promise.all([wait(2600), loaded])
      .then(() => wait(450))
      .then(() => {
        const hero = document.querySelector('.hero .gm-logo');
        const onScreen = hero && hero.getBoundingClientRect().bottom <= innerHeight;
        const logo = onScreen ? hero : document.querySelector('.brand__mark');
        if (logo) {
          /* Centre to centre, loader logo width to header logo width. */
          const a = mark.getBoundingClientRect();
          const b = logo.getBoundingClientRect();
          const s = b.width / a.width;
          const dx = b.left + b.width / 2 - (a.left + a.width / 2);
          const dy = b.top + b.height / 2 - (a.top + a.height / 2);
          loader.style.setProperty('--dx', `${dx}px`);
          loader.style.setProperty('--dy', `${dy}px`);
          loader.style.setProperty('--s', String(s));
        }
        loader.classList.add('is-leaving');
        /* The page's own logo fades in under the landing one. */
        setTimeout(() => root.classList.remove('intro'), 950);
        setTimeout(finish, 1250);
      });
  }
}

/* Phones keep the header out of sight on the first screen (base.css); it slides in once the page scrolls. */
const scrolled = (): void => {
  root.classList.toggle('is-scrolled', scrollY > 40);
};
scrolled();
addEventListener('scroll', scrolled, { passive: true });

/* Header band: scroll progress. Browsers with scroll-driven animations do it in CSS; others get --progress. */
const band = document.querySelector<HTMLElement>('.stitch-band');
if (band && !CSS.supports('animation-timeline: scroll()')) {
  let queued = false;
  const paint = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    band.style.setProperty('--progress', String(max > 0 ? Math.min(1, scrollY / max) : 0));
  };
  addEventListener(
    'scroll',
    () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(paint);
      }
    },
    { passive: true },
  );
  addEventListener('resize', paint);
  paint();
}

/* Enquiry forms: the pop-up ("Event Enquiry" opens it), the registration card in Find Us and the full form
   on /join. Each checks its fields in place and sends without leaving the page. */
function wireEnquiryForm(form: HTMLFormElement) {
  const status = form.querySelector<HTMLElement>('[data-enquiry-status]')!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const say = (message: string, tone: 'ok' | 'error' | '') => {
    status.textContent = message;
    status.dataset['tone'] = tone;
  };
  const showErrors = (errors: Partial<Record<Field, string>>) => {
    for (const name of FIELDS) {
      const el = form.elements.namedItem(name);
      if (!el) continue;
      /* A radio group (the role tiles on /join) reports on its fieldset; a single field on itself. */
      const group = el instanceof RadioNodeList ? form.querySelector<HTMLElement>(`[data-group="${name}"]`) : (el as HTMLElement);
      if (!group) continue;
      const id = `${group.id}-error`;
      document.getElementById(id)?.remove();
      group.removeAttribute('aria-invalid');
      group.removeAttribute('aria-describedby');
      const message = errors[name];
      if (message) {
        const note = document.createElement('p');
        note.className = 'field__error';
        note.id = id;
        note.textContent = message;
        if (el instanceof RadioNodeList) group.append(note);
        else {
          group.after(note);
          group.setAttribute('aria-invalid', 'true');
        }
        group.setAttribute('aria-describedby', id);
      }
    }
    /* Focus the first field with an error in page order (on /join the role tiles come before the name). */
    form.querySelector<HTMLElement>('[aria-invalid="true"], [data-group][aria-describedby] input')?.focus();
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const checked = checkEnquiry(data);
    if (!checked.ok && !checked.spam) {
      showErrors(checked.errors);
      say('', '');
      return;
    }
    showErrors({});
    button.disabled = true;
    say('Sending…', '');
    fetch(form.action, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
      .then(async (res) => {
        const body = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: Partial<Record<Field, string>> };
        if (res.ok && body.ok) {
          form.reset();
          say(form.dataset['sent'] ?? 'Sent.', 'ok');
        } else {
          if (body.errors) showErrors(body.errors);
          say(form.dataset['failed'] ?? 'Not sent.', 'error');
        }
      })
      .catch(() => say(form.dataset['failed'] ?? 'Not sent.', 'error'))
      .finally(() => {
        button.disabled = false;
      });
  });
  return say;
}

const dialog = document.querySelector<HTMLDialogElement>('[data-enquiry-dialog]');
const dialogForm = dialog?.querySelector<HTMLFormElement>('[data-enquiry]');
if (dialog && dialogForm && typeof dialog.showModal === 'function') {
  const say = wireEnquiryForm(dialogForm);
  const status = dialogForm.querySelector<HTMLElement>('[data-enquiry-status]')!;
  for (const trigger of document.querySelectorAll<HTMLElement>('[data-open-enquiry]')) {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      /* Close the phone menu first if the button was inside it. */
      const navToggle = document.querySelector<HTMLButtonElement>('.nav-toggle');
      if (navToggle?.getAttribute('aria-expanded') === 'true') navToggle.click();
      dialog.showModal();
    });
  }
  dialog.querySelector('[data-enquiry-close]')?.addEventListener('click', () => dialog.close());
  /* A click on the dimmed backdrop (outside the panel) closes it too. */
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    const inside = event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom;
    if (!inside) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (status.dataset['tone'] === 'ok') say('', '');
  });
}
document.querySelectorAll<HTMLFormElement>('[data-enquiry]').forEach((f) => {
  if (f !== dialogForm) wireEnquiryForm(f);
});

/* Countdown. Each digit rolls: the old one slides up and out, the new one rolls in, and every change
   takes the next of the logo's six leaf colours (data-c, styled in theme.css). */
const LEAVES = 6;
let leaf = 0;
const roll = (el: HTMLElement, text: string): void => {
  if (el.dataset['v'] === text) return;
  const first = el.dataset['v'] === undefined;
  if (first) el.replaceChildren(...[...text].map(() => Object.assign(document.createElement('span'), { className: 'dg' })));
  [...text].forEach((ch, i) => {
    const slot = el.children[i] as HTMLElement | undefined;
    if (!slot || slot.dataset['v'] === ch) return;
    slot.dataset['v'] = ch;
    const old = slot.lastElementChild;
    const digit = document.createElement('i');
    digit.textContent = ch;
    leaf = (leaf % LEAVES) + 1;
    digit.dataset['c'] = String(leaf);
    if (!first && !reduce) {
      digit.className = 'is-in';
      old?.classList.add('is-out');
      setTimeout(() => old?.remove(), 600);
    } else old?.remove();
    slot.append(digit);
  });
  el.dataset['v'] = text;
};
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
      if (el) roll(el, pad(v));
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
    if (i > 0) el.style.setProperty('--d', `${Math.min(i, 6) * 0.05}s`);
  });
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        // Also reveal anything already scrolled past (anchor jumps, fast scrolling).
        if (e.isIntersecting || e.boundingClientRect.bottom < 0) {
          e.target.classList.add('is-in');
          if (e.target.hasAttribute('data-slider')) e.target.querySelectorAll(':scope > .reveal').forEach((c) => c.classList.add('is-in'));
          io.unobserve(e.target);
        }
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  // Cards in a slider sit side by side off-screen on phones, so reveal them with the slider.
  const targets = new Set<HTMLElement>();
  reveals.forEach((el) => {
    const slider = el.parentElement?.closest<HTMLElement>('[data-slider]');
    targets.add(slider && el.parentElement === slider ? slider : el);
  });
  targets.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('is-in'));
}

/* Slider dots: show which card is in view on phones (decorative; swiping does the work). */
document.querySelectorAll<HTMLElement>('[data-slider]').forEach((slider) => {
  const items = [...slider.children] as HTMLElement[];
  if (items.length < 2) return;
  const dots = document.createElement('div');
  dots.className = 'slider-dots';
  dots.setAttribute('aria-hidden', 'true');
  dots.innerHTML = '<i></i>'.repeat(items.length);
  slider.after(dots);
  const marks = [...dots.children];
  let frame = 0;
  const update = (): void => {
    frame = 0;
    const max = slider.scrollWidth - slider.clientWidth;
    const start = slider.getBoundingClientRect().left + parseFloat(getComputedStyle(slider).paddingLeft);
    let on = items.findIndex((it) => it.getBoundingClientRect().right > start + it.offsetWidth / 2);
    if (slider.scrollLeft >= max - 4) on = items.length - 1;
    marks.forEach((m, i) => m.classList.toggle('is-on', i === Math.max(on, 0)));
  };
  slider.addEventListener('scroll', () => (frame ||= requestAnimationFrame(update)), { passive: true });
  update();
});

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

/* Footer logos: write the words and open the leaves the first time each comes into view. */
document.querySelectorAll<HTMLElement>('[data-logo-anim]').forEach((el) => {
  if (!('IntersectionObserver' in window) || reduce) {
    el.classList.add('is-in');
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        el.classList.add('is-in');
        io.disconnect();
      }
    },
    { threshold: 0.4 },
  );
  io.observe(el);
});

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
      const map: Record<string, number> = {
        ArrowRight: i + 1,
        ArrowDown: i + 1,
        ArrowLeft: i - 1,
        ArrowUp: i - 1,
        Home: 0,
        End: tabs.length - 1,
      };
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
