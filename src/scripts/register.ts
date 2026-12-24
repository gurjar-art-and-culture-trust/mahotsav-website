/* The registration form (components/RegisterForm.astro), on /register and in the homepage's Find Us section.
   It reads as one short form: name, gotra, phone (required), city and field of work, and "Register". That sends at once
   (form=register-1) and the visitor is registered, with a number (GM26-0001) from the spreadsheet. Then the
   rest opens in place, for their ID card: a photo (kept in the browser), the roles (Visitor ticked), email, group and a note,
   sent again with the first fields and the number (form=register-2). "Skip" goes straight to the card. If the
   first send failed, the details are opened anyway and the number goes with the card (or again on Skip).
   The card can be shared to WhatsApp or downloaded, and is kept in this browser (number, name, gotra, city, field,
   roles and the small photo, never the phone), so a visitor who comes back sees their card again. */
import { wireEnquiryForm, type Sent } from './enquiry-form';
import { drawCard, cardFile, initials, readPhoto, type CardCopy, type CardPerson } from './id-card';

const KEY = 'gm26-registration';
type Data = Record<string, FormDataEntryValue>;
const CARRY = ['phone', 'name', 'gotra', 'city', 'work'] as const;
const blank = (): CardPerson => ({ ref: '', name: '', gotra: '', city: '', work: '', role: '' });

const track = (event: string, detail: Record<string, string> = {}) => {
  const w = window as Window & { dataLayer?: unknown[] };
  w.dataLayer?.push({ event, ...detail });
};

const keep = (p: CardPerson) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* Storage full or blocked: the card still shows now. */
  }
};
const kept = (): CardPerson | null => {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<CardPerson> | null;
    return p && typeof p.ref === 'string' && p.ref ? { ...blank(), ...p, ref: p.ref } : null;
  } catch {
    return null;
  }
};

export function wireRegister(box: HTMLElement) {
  const f1 = box.querySelector<HTMLFormElement>('#reg-1');
  const f2 = box.querySelector<HTMLFormElement>('#reg-2');
  const done = box.querySelector<HTMLElement>('[data-reg-done]');
  const canvas = box.querySelector<HTMLCanvasElement>('[data-reg-card]');
  const picker = box.querySelector<HTMLInputElement>('[data-photo-input]');
  if (!f1 || !f2 || !done || !canvas || !picker) return;

  const copy = JSON.parse(box.dataset['card'] ?? '{}') as CardCopy;
  const ok = f2.querySelector<HTMLElement>('[data-reg-ok]')!;
  const later = f2.querySelector<HTMLElement>('[data-reg-later]')!;
  const status = f2.querySelector<HTMLElement>('[data-enquiry-status]')!;
  const skip = f2.querySelector<HTMLButtonElement>('[data-reg-skip]')!;
  const preview = f2.querySelector<HTMLImageElement>('[data-photo-img]')!;
  const previewInitials = f2.querySelector<HTMLElement>('[data-photo-initials]')!;

  let person: CardPerson = blank();
  /* Did the first send reach the server? If not, the card's send (or Skip) still sends the number. */
  let saved = false;
  let step1: Data = {};

  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show = (which: 'one' | 'two' | 'done', move = true) => {
    f1.hidden = which !== 'one';
    f2.hidden = which !== 'two';
    done.hidden = which !== 'done';
    if (!move) return;
    const heading = which === 'one' ? '#reg-h1' : which === 'two' ? '#reg-h2' : '[data-reg-done-h]';
    box.querySelector<HTMLElement>(heading)?.focus({ preventScroll: true });
    box.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });
  };

  const setRef = (ref: string) => {
    person.ref = ref;
    for (const el of box.querySelectorAll<HTMLElement>('[data-reg-ref]')) el.textContent = ref;
    const carry = f2.querySelector<HTMLInputElement>('[data-carry="ref"]');
    if (carry) carry.value = ref;
  };

  const showPhoto = () => {
    preview.hidden = !person.photo;
    if (person.photo) preview.src = person.photo;
    previewInitials.textContent = initials(person.name);
    previewInitials.hidden = Boolean(person.photo);
    for (const b of box.querySelectorAll<HTMLElement>('[data-photo-label]'))
      b.textContent = (person.photo ? b.dataset['change'] : b.dataset['add']) ?? '';
  };

  const paint = async () => {
    canvas.setAttribute('aria-label', `${box.dataset['cardLabel'] ?? ''}: ${person.name || ''} ${person.ref}`.trim());
    await drawCard(canvas, person, copy);
  };

  /* After the number: the visitor is registered; open the card details. */
  const details = (data: Data, sent: boolean, answer: Sent = {}) => {
    saved = sent;
    step1 = data;
    for (const key of CARRY) {
      const carry = f2.querySelector<HTMLInputElement>(`[data-carry="${key}"]`);
      if (carry) carry.value = String(data[key] ?? '');
    }
    const said = (key: string) => String(data[key] ?? '').trim();
    person = { ...blank(), name: said('name'), gotra: said('gotra'), city: said('city'), work: said('work'), photo: person.photo };
    setRef(answer.ref ?? '');
    ok.hidden = !sent;
    later.hidden = sent;
    showPhoto();
    show('two');
    if (sent) {
      document.dispatchEvent(new CustomEvent('gm:registered'));
      track('registration', { reg_step: 'number' });
    }
  };

  const finish = (answer: Sent = {}) => {
    if (answer.ref) setRef(answer.ref);
    if (!saved) document.dispatchEvent(new CustomEvent('gm:registered'));
    const roles = [...f2.querySelectorAll<HTMLInputElement>('input[name="role"]:checked')].map((r) => r.value);
    person.role = roles.join(', ');
    keep(person);
    f1.reset();
    f2.reset();
    saved = false;
    step1 = {};
    show('done');
    void paint();
    track('registration', { reg_step: 'card' });
  };

  wireEnquiryForm(f1, { onSent: (d, _say, answer) => details(d, true, answer), onFailed: (d) => details(d, false) });
  wireEnquiryForm(f2, { onSent: (_d, _say, answer) => finish(answer) });

  /* Skip: straight to the card, unless the number never arrived; then send it once more first. */
  skip.addEventListener('click', () => {
    if (saved) return finish();
    skip.disabled = true;
    status.textContent = 'Sending…';
    status.dataset['tone'] = '';
    fetch(f1.action, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(step1),
    })
      .then(async (res) => {
        const body = (await res.json().catch(() => ({}))) as { ok?: boolean; ref?: unknown };
        if (res.ok && body.ok) finish(typeof body.ref === 'string' ? { ref: body.ref } : {});
        else throw new Error(String(res.status));
      })
      .catch(() => {
        status.textContent = f2.dataset['failed'] ?? 'Not sent.';
        status.dataset['tone'] = 'error';
      })
      .finally(() => {
        skip.disabled = false;
      });
  });

  /* The photo: chosen on the details step or on the card, read in the browser only. */
  for (const b of box.querySelectorAll<HTMLButtonElement>('[data-photo-pick]')) b.addEventListener('click', () => picker.click());
  picker.addEventListener('change', async () => {
    const file = picker.files?.[0];
    picker.value = '';
    if (!file) return;
    const photo = await readPhoto(file);
    if (!photo) return;
    person.photo = photo;
    showPhoto();
    if (!done.hidden) {
      keep(person);
      await paint();
    }
  });

  const shareText = () =>
    (box.dataset['shareText'] ?? '').replace('{ref}', person.ref).replace('{url}', box.dataset['shareUrl'] ?? location.href);
  const download = (file: File) => {
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  /* Share: the phone's share sheet with the card attached (WhatsApp is in it); where a browser cannot share
     files, the card is downloaded and WhatsApp opens with the message, to attach it. */
  done.querySelector('[data-card-share]')?.addEventListener('click', async () => {
    const file = await cardFile(canvas, person, copy);
    const text = shareText();
    track('registration_share', { method: 'share' });
    if (file && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text });
        return;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
      }
    }
    if (file) download(file);
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });
  done.querySelector('[data-card-download]')?.addEventListener('click', async () => {
    const file = await cardFile(canvas, person, copy);
    if (file) download(file);
    track('registration_share', { method: 'download' });
  });

  done.querySelector('[data-reg-again]')?.addEventListener('click', () => {
    person = blank();
    showPhoto();
    show('one');
  });

  /* Back again: show the card kept in this browser. */
  const before = kept();
  if (before) {
    person = before;
    setRef(before.ref);
    showPhoto();
    show('done', false);
    void paint();
  }
}
