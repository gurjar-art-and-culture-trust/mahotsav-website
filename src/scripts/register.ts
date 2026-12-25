/* The registration form (components/RegisterForm.astro), on /register and in the homepage's Find Us section.
   One short form: name, gotra, phone (required) and city. "Register" sends it (form=register-1); the visitor is
   registered, with a number (GM26-0001) from the spreadsheet, and their ID card takes the form's place. If the
   send fails, the form stays as they filled it, with a message, to try again: the spreadsheet script reuses the
   row of the same phone, name and city, so a second try does not register anyone twice.
   The card can take a photo (kept in the browser), be shared to WhatsApp or downloaded, and is kept in this browser
   (number, name, gotra, city and the small photo, never the phone), so a visitor who comes back sees it again. */
import { wireEnquiryForm } from './enquiry-form';
import { drawCard, cardFile, readPhoto, type CardCopy, type CardPerson } from './id-card';

const KEY = 'gm26-registration';
const blank = (): CardPerson => ({ ref: '', name: '', gotra: '', city: '', role: '' });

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
  const form = box.querySelector<HTMLFormElement>('#reg-1');
  const done = box.querySelector<HTMLElement>('[data-reg-done]');
  const canvas = box.querySelector<HTMLCanvasElement>('[data-reg-card]');
  const picker = box.querySelector<HTMLInputElement>('[data-photo-input]');
  if (!form || !done || !canvas || !picker) return;

  const copy = JSON.parse(box.dataset['card'] ?? '{}') as CardCopy;

  let person: CardPerson = blank();

  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show = (which: 'form' | 'done', move = true) => {
    form.hidden = which !== 'form';
    done.hidden = which !== 'done';
    if (!move) return;
    box.querySelector<HTMLElement>(which === 'form' ? '#reg-h1' : '[data-reg-done-h]')?.focus({ preventScroll: true });
    box.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });
  };

  const setRef = (ref: string) => {
    person.ref = ref;
    for (const el of box.querySelectorAll<HTMLElement>('[data-reg-ref]')) el.textContent = ref;
  };

  const showPhoto = () => {
    for (const b of box.querySelectorAll<HTMLElement>('[data-photo-label]'))
      b.textContent = (person.photo ? b.dataset['change'] : b.dataset['add']) ?? '';
  };

  const paint = async () => {
    canvas.setAttribute('aria-label', `${box.dataset['cardLabel'] ?? ''}: ${person.name || ''} ${person.ref}`.trim());
    await drawCard(canvas, person, copy);
  };

  wireEnquiryForm(form, {
    onSent: (data, _say, answer) => {
      const said = (key: string) => String(data[key] ?? '').trim();
      person = { ...blank(), name: said('name'), gotra: said('gotra'), city: said('city') };
      setRef(answer.ref ?? '');
      keep(person);
      form.reset();
      showPhoto();
      show('done');
      void paint();
      document.dispatchEvent(new CustomEvent('gm:registered'));
      track('registration', { reg_step: 'number' });
    },
  });

  /* The photo on the card, read in the browser only. */
  for (const b of box.querySelectorAll<HTMLButtonElement>('[data-photo-pick]')) b.addEventListener('click', () => picker.click());
  picker.addEventListener('change', async () => {
    const file = picker.files?.[0];
    picker.value = '';
    if (!file) return;
    const photo = await readPhoto(file);
    if (!photo) return;
    person.photo = photo;
    showPhoto();
    keep(person);
    await paint();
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
    show('form');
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
