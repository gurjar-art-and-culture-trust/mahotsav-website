/* The registration form (components/RegisterForm.astro), on /register and in the homepage's Find Us section.
   One short form: name, gotra, phone (required) and city. "Register" shows "You are registered" at once and sends
   the form (form=register-1) behind it, since the spreadsheet takes 2 to 5 seconds to answer. So that nobody is
   told so and then lost, each registration waits in this browser (scripts/outbox.ts) until the server has it: it
   is tried three times, again when the connection returns, and again on the next visit. If all three tries fail
   while the message is still up, the form comes back filled in, with an error.
   Once sent, this browser remembers only that someone registered, so a visitor who comes back sees the same
   message (and RegisterBar stays away). */
import { wireEnquiryForm } from './enquiry-form';
import { deliver, drop, put, waiting, type Fields } from './outbox';

const KEY = 'gm26-registration';

const remember = (yes: boolean) => {
  try {
    if (yes) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    /* Storage full or blocked: the message still shows now. */
  }
};
const remembered = () => {
  try {
    return Boolean(localStorage.getItem(KEY));
  } catch {
    return false;
  }
};

export function wireRegister(box: HTMLElement) {
  const form = box.querySelector<HTMLFormElement>('#reg-1');
  const done = box.querySelector<HTMLElement>('[data-reg-done]');
  if (!form || !done) return;

  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show = (which: 'form' | 'done', move = true) => {
    form.hidden = which !== 'form';
    done.hidden = which !== 'done';
    if (!move) return;
    box.querySelector<HTMLElement>(which === 'form' ? '#reg-h1' : '[data-reg-done-h]')?.focus({ preventScroll: true });
    box.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });
  };

  /* The registration the message on screen is about, and one that came back to the form to be tried again. */
  let current = '';
  let returned = '';

  const send = async (id: string) => {
    const result = await deliver(form.action, id);
    if (result === 'sent') {
      (window as Window & { dataLayer?: unknown[] }).dataLayer?.push({ event: 'registration', reg_step: 'number' });
      return;
    }
    if (result === 'busy') return;
    /* Only while its message is still up: never over a form someone else is filling in. It stays in the outbox. */
    const item = waiting().find((w) => w.id === id);
    if (id !== current || done.hidden || !item) return;
    returned = id;
    remember(false);
    for (const [name, value] of Object.entries(item.data)) {
      const field = form.elements.namedItem(name);
      if (field instanceof HTMLInputElement) field.value = value;
    }
    show('form');
    say(form.dataset['failed'] ?? 'Not sent.', 'error');
  };

  const say = wireEnquiryForm(form, {
    onSubmit: (data) => {
      /* A second try replaces the first, in case they corrected something. */
      if (returned) drop(returned);
      returned = '';
      const fields: Fields = {};
      for (const [name, value] of Object.entries(data)) fields[name] = String(value);
      current = put(fields);
      remember(true);
      form.reset();
      show('done');
      document.dispatchEvent(new CustomEvent('gm:registered'));
      void send(current);
    },
  });
  done.querySelector('[data-reg-again]')?.addEventListener('click', () => show('form'));

  if (remembered()) {
    /* Also clears the name and photo an earlier version kept here for the ID card. */
    remember(true);
    show('done', false);
  }

  /* Anything an earlier visit could not send, now and whenever the connection comes back. */
  const flush = () => waiting().forEach((w) => void send(w.id));
  flush();
  window.addEventListener('online', flush);
}
