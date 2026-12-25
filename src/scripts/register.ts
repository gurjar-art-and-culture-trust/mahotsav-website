/* The registration form (components/RegisterForm.astro), on /register and in the homepage's Find Us section.
   One short form: name, gotra, phone (required) and city. "Register" sends it (form=register-1), and "You are
   registered" takes the form's place. If the send fails, the form stays as they filled it, with a message, to try
   again: the spreadsheet script reuses the row of the same phone, name and city, so a second try does not register
   anyone twice. This browser remembers only that someone registered, so a visitor who comes back sees the same
   message (and RegisterBar stays away). */
import { wireEnquiryForm } from './enquiry-form';

const KEY = 'gm26-registration';

const remember = () => {
  try {
    localStorage.setItem(KEY, '1');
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

  wireEnquiryForm(form, {
    onSent: () => {
      remember();
      form.reset();
      show('done');
      document.dispatchEvent(new CustomEvent('gm:registered'));
      (window as Window & { dataLayer?: unknown[] }).dataLayer?.push({ event: 'registration', reg_step: 'number' });
    },
  });
  done.querySelector('[data-reg-again]')?.addEventListener('click', () => show('form'));

  if (remembered()) {
    /* Also clears the name and photo an earlier version kept here for the ID card. */
    remember();
    show('done', false);
  }
}
