/* Enquiry form: validation, the email it becomes, and sending it through Resend's REST API.
   Shared by every form that posts to /api/enquiry (fields, limits, roles) and the endpoint itself; no browser
   or server globals here. A hidden `form` field says which form sent it:
   - enquiry: /join. Name and phone required.
   - register-1: /register and homepage step 1 (name, gotra, phone, city, field of work). Phone required. Sent the
     moment "Register" is pressed, so the team has the number even if the visitor never finishes step 2.
   - register-2: /register step 2, the same person's fuller details (it repeats step 1's fields), with every role
     they ticked ("Visitor, Artist"). Phone required.
   - feedback: /feedback. A 1–5 rating is required; name and phone are optional. */

export const LIMITS = { name: 100, gotra: 60, email: 200, phone: 20, city: 80, work: 80, organisation: 120, message: 3000 } as const;

/* The ways to take part, as the Mahotsav site lists them ("as a visitor, volunteer, artist, exhibitor,
   institution or partner"), plus a catch-all for anything else. */
export const ROLES = ['Visitor', 'Volunteer', 'Artist', 'Exhibitor', 'Institution', 'Partner', 'General enquiry'] as const;
export type Role = (typeof ROLES)[number];
/* Only the name and phone are required; an enquiry that names no role is a general one, a registration a visitor. */
export const DEFAULT_ROLE: Role = 'General enquiry';
const REGISTER_ROLE: Role = 'Visitor';

export const FORMS = ['enquiry', 'register-1', 'register-2', 'feedback'] as const;
export type FormKind = (typeof FORMS)[number];

export const FIELDS = ['name', 'gotra', 'phone', 'email', 'city', 'work', 'role', 'organisation', 'message', 'rating'] as const;
export type Field = (typeof FIELDS)[number];

export interface Enquiry {
  form: FormKind;
  name: string;
  /** The family's gotra (registration only, optional). */
  gotra: string;
  phone: string;
  email: string;
  city: string;
  /** Their field of work: farming, business, student... (registration only, optional). */
  work: string;
  /** One of ROLES, or on registration step 2 every role ticked, joined: "Visitor, Artist". */
  role: string;
  organisation: string;
  message: string;
  /** '1'–'5' on feedback, '' on every other form. */
  rating: string;
  /** A registration's number (GM26-0001). Step 2 sends back the one step 1 was given; the endpoint fills it in. */
  ref?: string;
}

export type Checked = { ok: true; enquiry: Enquiry } | { ok: false; spam?: true; errors: Partial<Record<Field, string>> };

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;
/** A registration number: GM26- and four to six digits from the spreadsheet, or five letters and digits made by the
    endpoint when the spreadsheet gave none. */
export const REF = /^GM26-[0-9A-Z]{4,6}$/;
/* No 0/O or 1/I, so a number read out over the phone is not mistaken. */
const REF_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function newRef() {
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return `GM26-${Array.from(bytes, (b) => REF_CHARS[b % REF_CHARS.length]).join('')}`;
}
const PHONE = /^\+?[\d\s()-]{7,}$/;

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const line = (v: unknown) => text(v).replace(/\s+/g, ' ');

/* A form's fields as one object. A field sent more than once (the ticked role checkboxes) keeps every value,
   joined with ", "; Object.fromEntries would keep only the last. */
export function formFields(data: FormData) {
  const out: Record<string, FormDataEntryValue> = {};
  for (const key of new Set(data.keys())) {
    const all = data.getAll(key);
    out[key] = all.length > 1 ? all.map(String).join(', ') : all[0]!;
  }
  return out;
}

/* The role(s) chosen: each must be one of ROLES. '' when any is not. */
function roles(value: string, fallback: Role) {
  const picked = [
    ...new Set(
      value
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean),
    ),
  ];
  if (!picked.length) return fallback;
  return picked.every((r) => (ROLES as readonly string[]).includes(r)) ? picked.join(', ') : '';
}

/* True when a browser sent the form from one of this site's own pages (or sent no Origin at all). It reads the
   Host header, not request.url: on Vercel, Astro puts "localhost" in the URL, which refused every real visitor. */
export function fromThisSite(headers: Headers) {
  const origin = headers.get('origin');
  if (!origin) return true;
  return URL.canParse(origin) && new URL(origin).host === headers.get('host');
}

export function checkEnquiry(input: Record<string, unknown>): Checked {
  /* The hidden "website" field is a trap for bots: people never see it. */
  if (text(input['website'])) return { ok: false, spam: true, errors: {} };
  const role = line(input['role']);
  const kind = line(input['form']);
  const form: FormKind = (FORMS as readonly string[]).includes(kind) ? (kind as FormKind) : 'enquiry';
  const registering = form === 'register-1' || form === 'register-2';
  const enquiry: Enquiry = {
    form,
    name: line(input['name']),
    gotra: registering ? line(input['gotra']) : '',
    phone: line(input['phone']),
    email: text(input['email']),
    city: line(input['city']),
    work: registering ? line(input['work']) : '',
    /* Only step 2 of the registration may tick several roles; the other forms pick one. */
    role: form === 'register-2' ? roles(role, REGISTER_ROLE) : role.includes(',') ? '' : roles(role, DEFAULT_ROLE),
    organisation: line(input['organisation']),
    message: text(input['message']).replace(/\r\n?/g, '\n'),
    rating: form === 'feedback' ? line(input['rating']) : '',
  };
  const ref = line(input['ref']).toUpperCase();
  if (form === 'register-2' && REF.test(ref)) enquiry.ref = ref;
  const errors: Partial<Record<Field, string>> = {};
  const digits = enquiry.phone.replace(/\D/g, '').length;
  /* Only the general enquiry insists on a name; registration needs the phone; feedback can be anonymous. */
  if (!enquiry.name && form === 'enquiry') errors.name = 'Please enter your name.';
  else if (enquiry.name.length > LIMITS.name) errors.name = `Please keep your name under ${LIMITS.name} characters.`;
  const phoneOptional = form === 'feedback' && !enquiry.phone;
  if (!phoneOptional && (!PHONE.test(enquiry.phone) || digits < 7 || digits > 15 || enquiry.phone.length > LIMITS.phone))
    errors.phone = 'Please enter a valid phone number.';
  if (form === 'feedback' && !/^[1-5]$/.test(enquiry.rating)) errors.rating = 'Please pick a rating.';
  if (enquiry.email && (!EMAIL.test(enquiry.email) || enquiry.email.length > LIMITS.email))
    errors.email = 'Please enter a valid email address, or leave it empty.';
  if (enquiry.gotra.length > LIMITS.gotra) errors.gotra = `Please keep this under ${LIMITS.gotra} characters.`;
  if (enquiry.city.length > LIMITS.city) errors.city = `Please keep this under ${LIMITS.city} characters.`;
  if (enquiry.work.length > LIMITS.work) errors.work = `Please keep this under ${LIMITS.work} characters.`;
  if (!enquiry.role) errors.role = 'Please choose one of the listed options.';
  if (enquiry.organisation.length > LIMITS.organisation) errors.organisation = `Please keep this under ${LIMITS.organisation} characters.`;
  if (enquiry.message.length > LIMITS.message) errors.message = `Please keep your message under ${LIMITS.message} characters.`;
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, enquiry };
}

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/* WhatsApp needs the full international number; a 10-digit Indian mobile gets +91. */
export function whatsappNumber(phone: string) {
  const d = phone.replace(/\D/g, '').replace(/^0+/, '');
  if (d.length === 10 && /^[6-9]/.test(d)) return `91${d}`;
  return d.length >= 11 ? d : '';
}

const when = (date: Date) =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(date) + ' IST';

/* A branded, table-based email (what mail apps render reliably): leaf-colour band, the person's details,
   their message, and one-tap Reply / Call / WhatsApp buttons. */
export function enquiryEmail(e: Enquiry, sentAt = new Date()) {
  const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ');
  const who = e.name || e.phone || 'Anonymous';
  const where = e.city ? ` (${e.city})` : '';
  const no = e.ref ? ` · ${e.ref}` : '';
  const subjects: Record<FormKind, string> = {
    enquiry: `New enquiry: ${e.role} · ${e.name}${where}`,
    'register-1': `New registration: ${who}${where}${no}`,
    'register-2': `Registration details: ${e.role} · ${who}${where}${no}`,
    feedback: `Feedback ${e.rating}/5 · ${e.name || 'Anonymous'}${where}`,
  };
  const subject = oneLine(subjects[e.form]).slice(0, 140);
  /* What the email is, in its heading and preview line, and the chip under the name. */
  const kindLabel = {
    enquiry: 'New enquiry',
    'register-1': 'New registration',
    'register-2': 'Registration details',
    feedback: 'Feedback',
  }[e.form];
  const chip = {
    enquiry: e.role,
    'register-1': 'Registration · step 1',
    'register-2': `Registration · ${e.role}`,
    feedback: `Rating ${e.rating}/5`,
  }[e.form];
  const source = {
    enquiry: 'the enquiry form',
    'register-1': 'the registration page (step 1)',
    'register-2': 'the registration page (step 2)',
    feedback: 'the feedback page',
  }[e.form];
  const tel = e.phone.replace(/[^\d+]/g, '');
  const rows: [string, string, string?][] = [
    ...(e.form === 'feedback' ? ([['Rating', `${e.rating} / 5`]] as [string, string][]) : []),
    ...(e.ref ? ([['Reg no', e.ref]] as [string, string][]) : []),
    ['Name', e.name || '—'],
    ...(e.form === 'register-1' || e.form === 'register-2' ? ([['Gotra', e.gotra || '—']] as [string, string][]) : []),
    e.phone ? ['Phone', e.phone, `tel:${tel}`] : ['Phone', '—'],
    e.email ? ['Email', e.email, `mailto:${e.email}`] : ['Email', '—'],
    ['City / State', e.city || '—'],
    ...(e.form === 'register-1' || e.form === 'register-2' ? ([['Field', e.work || '—']] as [string, string][]) : []),
    ...(e.form === 'feedback' || e.form === 'register-1' ? [] : ([['Joining as', e.role]] as [string, string][])),
    ...(e.form === 'feedback' || e.form === 'register-1' ? [] : ([['Organisation', e.organisation || '—']] as [string, string][])),
  ];
  const stamp = when(sentAt);
  const wa = whatsappNumber(e.phone);
  const reply = `mailto:${e.email}?subject=${encodeURIComponent('Re: Gurjar Mahotsav 2026 enquiry')}`;

  const text = [
    `${kindLabel} for Gurjar Mahotsav 2026`,
    `${'='.repeat(36)}`,
    ...rows.map(([k, v]) => `${`${k}:`.padEnd(14)}${v}`),
    '',
    'Message:',
    e.message || '(no message)',
    '',
    `Received ${stamp} from ${source} on gurjarmahotsav.com.`,
    e.email
      ? 'Reply to this email to answer them directly.'
      : e.phone
        ? 'They left no email: call or WhatsApp them.'
        : 'They left no contact details.',
  ].join('\n');

  const font = "font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
  const button = (href: string, label: string, bg: string) =>
    `<td style="padding:0 8px 8px 0"><a href="${escape(href)}" style="display:inline-block;padding:11px 18px;border-radius:8px;background:${bg};color:#ffffff;${font};font-size:14px;font-weight:700;text-decoration:none">${label}</a></td>`;
  const detail = rows
    .map(
      ([k, v, href], i) =>
        `<tr><td style="padding:10px 14px;${font};font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#7a5a3a;background:${i % 2 ? '#ffffff' : '#fbf5ec'};width:130px;vertical-align:top">${k}</td><td style="padding:10px 14px;${font};font-size:15px;color:#1e1b16;background:${i % 2 ? '#ffffff' : '#fbf5ec'}">${
          href ? `<a href="${escape(href)}" style="color:#9c3d1c;text-decoration:none;font-weight:600">${escape(v)}</a>` : escape(v)
        }</td></tr>`,
    )
    .join('');

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(subject)}</title></head>
<body style="margin:0;padding:0;background:#f3e7d4">
<div style="display:none;max-height:0;overflow:hidden">${escape(`${kindLabel} from ${who}${e.city ? `, ${e.city}` : ''}`)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3e7d4"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 6px 24px rgba(60,30,10,.12)">
<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td height="6" style="background:#329570;font-size:0;line-height:0">&nbsp;</td><td height="6" style="background:#f5b218;font-size:0;line-height:0">&nbsp;</td><td height="6" style="background:#ea3e69;font-size:0;line-height:0">&nbsp;</td><td height="6" style="background:#17b0e4;font-size:0;line-height:0">&nbsp;</td>
</tr></table></td></tr>
<tr><td style="background:#1d3315;padding:26px 28px">
<div style="${font};font-size:12px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#f2c47f">Gurjar Mahotsav 2026 · ${kindLabel}</div>
<div style="${font};font-size:24px;font-weight:700;color:#fbf3e6;margin-top:6px">${escape(e.name || (e.form === 'feedback' ? 'Anonymous' : e.phone))}</div>
<div style="margin-top:12px"><span style="display:inline-block;padding:5px 12px;border-radius:999px;background:#f5b218;color:#1d3315;${font};font-size:13px;font-weight:700">${escape(chip)}</span>${
    e.city ? `<span style="${font};font-size:14px;color:#efe4d0;margin-left:10px">${escape(e.city)}</span>` : ''
  }</div>
</td></tr>
<tr><td style="padding:24px 28px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #eadcc6;border-radius:10px;overflow:hidden">${detail}</table></td></tr>
<tr><td style="padding:18px 28px 4px">
<div style="${font};font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#7a5a3a;margin-bottom:8px">Message</div>
<div style="${font};font-size:15px;line-height:1.6;color:#1e1b16;white-space:pre-wrap;border-left:4px solid #9c3d1c;background:#fbf5ec;padding:12px 16px;border-radius:0 8px 8px 0">${
    e.message ? escape(e.message) : '<span style="color:#8a7a66">No message added.</span>'
  }</div>
</td></tr>
<tr><td style="padding:18px 28px 12px"><table role="presentation" cellpadding="0" cellspacing="0"><tr>${e.email ? button(reply, 'Reply by email', '#9c3d1c') : ''}${
    e.phone ? button(`tel:${tel}`, 'Call', '#1d3315') : ''
  }${wa ? button(`https://wa.me/${wa}`, 'WhatsApp', '#1f7a57') : ''}</tr></table></td></tr>
<tr><td style="padding:14px 28px 24px;border-top:1px solid #f0e6d6;${font};font-size:12px;line-height:1.6;color:#8a7a66">
Received ${escape(stamp)} from ${source} on gurjarmahotsav.com.<br>${
    e.email
      ? `Replying to this email answers ${escape(who)} directly.`
      : e.phone
        ? `${escape(who)} left no email: call or WhatsApp them.`
        : 'They left no contact details.'
  }
</td></tr>
</table>
<div style="${font};font-size:12px;color:#8a7a66;margin-top:14px">Gurjar Art &amp; Culture Trust · Gurjar Mahotsav 2026</div>
</td></tr></table>
</body></html>`;
  return { subject, text, html };
}

export interface MailConfig {
  apiKey: string;
  to: string;
  from: string;
}

/* The sender must be on a domain verified in Resend: gurjarartandculturetrust.com. */
export const DEFAULT_TO = 'gurjarmahotsav@gmail.com';
export const DEFAULT_FROM = 'Gurjar Mahotsav <support@gurjarartandculturetrust.com>';

export async function sendEnquiry(e: Enquiry, config: MailConfig, fetcher: typeof fetch = fetch) {
  const { subject, text, html } = enquiryEmail(e);
  const res = await fetcher('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: config.from, to: [config.to], ...(e.email ? { reply_to: e.email } : {}), subject, text, html }),
  });
  if (!res.ok) throw new Error(`Resend answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
}
