/* Every form that posts to /api/enquiry: /join, the registration form and /feedback.
   Checks the fields in place with the same rules as the server, shows errors under each field, and sends
   without leaving the page. Forms marked data-enquiry are wired by main.ts with the defaults; the registration
   form wires itself (scripts/register.ts), with `onSubmit` to answer at once and send behind it. */
import { checkEnquiry, formFields, FIELDS, type Field } from '../lib/enquiry';

export type Say = (message: string, tone: 'ok' | 'error' | '') => void;

export interface WireOptions {
  /** Takes over once the fields are valid: nothing is sent from here. */
  onSubmit?: (data: Record<string, FormDataEntryValue>) => void;
  /** After a successful send. Default: clear the form and say thanks (data-sent). */
  onSent?: (data: Record<string, FormDataEntryValue>, say: Say) => void;
  /** After a failed send (network or server). Default: say so (data-failed). */
  onFailed?: (data: Record<string, FormDataEntryValue>, say: Say) => void;
}

/* Sends a form's fields. Gives up after 15 seconds, so a slow connection or sheet can never leave the visitor
   on "Sending…" (a timer, since AbortSignal.timeout is missing on older iPhones). keepalive lets it finish if the
   visitor leaves the page. */
export function postEnquiry(action: string, data: Record<string, unknown>): Promise<Response> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 15_000);
  return fetch(action, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: stop.signal,
    keepalive: true,
  }).finally(() => clearTimeout(timer));
}

export function wireEnquiryForm(form: HTMLFormElement, options: WireOptions = {}): Say {
  const status = form.querySelector<HTMLElement>('[data-enquiry-status]')!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const say: Say = (message, tone) => {
    status.textContent = message;
    status.dataset['tone'] = tone;
  };
  const showErrors = (errors: Partial<Record<Field, string>>) => {
    for (const name of FIELDS) {
      const el = form.elements.namedItem(name);
      if (!el) continue;
      /* A radio or checkbox group (role tiles, the rating faces) reports on its fieldset; a single field on itself. */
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
    /* Focus the first field with an error in page order (a radio group's first option, or the field). */
    form.querySelector<HTMLElement>('[aria-invalid="true"], [data-group][aria-describedby] input')?.focus();
  };

  const sent =
    options.onSent ??
    (() => {
      form.reset();
      say(form.dataset['sent'] ?? 'Sent.', 'ok');
    });
  const failed = options.onFailed ?? (() => say(form.dataset['failed'] ?? 'Not sent.', 'error'));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = formFields(new FormData(form));
    const checked = checkEnquiry(data);
    if (!checked.ok && !checked.spam) {
      showErrors(checked.errors);
      say('', '');
      return;
    }
    showErrors({});
    if (options.onSubmit) {
      say('', '');
      options.onSubmit(data);
      return;
    }
    button.disabled = true;
    button.classList.add('is-sending');
    say('Sending…', '');
    postEnquiry(form.action, data)
      .then(async (res) => {
        const body = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: Partial<Record<Field, string>> };
        say('', '');
        if (res.ok && body.ok) sent(data, say);
        else if (body.errors) {
          /* The server found a field the page missed: show it and stay on this step. */
          showErrors(body.errors);
          say(form.dataset['failed'] ?? 'Not sent.', 'error');
        } else failed(data, say);
      })
      .catch(() => {
        say('', '');
        failed(data, say);
      })
      .finally(() => {
        button.classList.remove('is-sending');
        button.disabled = false;
      });
  });
  return say;
}
