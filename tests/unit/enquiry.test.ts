import { describe, expect, it, vi } from 'vitest';
import {
  checkEnquiry,
  formFields,
  fromThisSite,
  enquiryEmail,
  sendEnquiry,
  whatsappNumber,
  newRef,
  DEFAULT_FROM,
  REF,
  DEFAULT_TO,
  type Enquiry,
} from '../../src/lib/enquiry';

const good = {
  name: ' Asha  Gurjar ',
  phone: '98765 43210',
  email: 'asha@example.com',
  city: 'Faridabad, Haryana',
  role: 'Exhibitor',
  organisation: '',
  message: 'We would like a stall for handicrafts.',
};
const tidy: Enquiry = { ...good, form: 'enquiry', name: 'Asha Gurjar', gotra: '', work: '', role: 'Exhibitor', rating: '' };

describe('checkEnquiry', () => {
  it('accepts a complete enquiry and tidies it', () => {
    expect(checkEnquiry(good)).toEqual({ ok: true, enquiry: tidy });
  });

  it('allows an empty message and organisation', () => {
    expect(checkEnquiry({ ...good, message: '', organisation: '' }).ok).toBe(true);
  });

  it('needs only a name and phone, and makes it a general enquiry', () => {
    expect(checkEnquiry({ name: 'Asha', phone: '98765 43210' })).toEqual({
      ok: true,
      enquiry: {
        form: 'enquiry',
        name: 'Asha',
        gotra: '',
        phone: '98765 43210',
        email: '',
        city: '',
        work: '',
        role: 'General enquiry',
        organisation: '',
        message: '',
        rating: '',
      },
    });
  });

  it('names every field that is wrong', () => {
    const r = checkEnquiry({ name: '', phone: '12', email: 'not-an-email', city: '', role: 'Spy' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['email', 'name', 'phone', 'role']);
  });

  it('only accepts the listed roles', () => {
    expect(checkEnquiry({ ...good, role: 'Volunteer' }).ok).toBe(true);
    expect(checkEnquiry({ ...good, role: 'volunteer ' }).ok).toBe(false);
  });

  it('treats a filled spam trap as spam', () => {
    expect(checkEnquiry({ ...good, website: 'http://spam.example' })).toEqual({ ok: false, spam: true, errors: {} });
  });

  it('rejects over-long messages', () => {
    expect(checkEnquiry({ ...good, message: 'x'.repeat(3001) }).ok).toBe(false);
  });
});

describe('checkEnquiry: registration and feedback', () => {
  it('registration step 1 needs only a valid phone', () => {
    const r = checkEnquiry({ form: 'register-1', phone: '98765 43210', name: '', city: '' });
    expect(r.ok).toBe(true);
    expect(checkEnquiry({ form: 'register-1', phone: '' })).toMatchObject({ ok: false, errors: { phone: expect.any(String) } });
  });

  it('registration step 2 carries the role and the step 1 details', () => {
    const r = checkEnquiry({ form: 'register-2', phone: '98765 43210', name: 'Asha', role: 'Volunteer', email: 'asha@example.com' });
    expect(r).toMatchObject({ ok: true, enquiry: { form: 'register-2', role: 'Volunteer', rating: '' } });
  });

  it('keeps the gotra and field of work on registration only', () => {
    const person = { phone: '98765 43210', name: 'Asha', gotra: ' Bhati ', work: 'Farming  and dairy' };
    expect(checkEnquiry({ ...person, form: 'register-1' })).toMatchObject({
      ok: true,
      enquiry: { gotra: 'Bhati', work: 'Farming and dairy' },
    });
    expect(checkEnquiry({ ...person, form: 'register-2' })).toMatchObject({
      ok: true,
      enquiry: { gotra: 'Bhati', work: 'Farming and dairy' },
    });
    expect(checkEnquiry({ ...person, form: 'enquiry' })).toMatchObject({ ok: true, enquiry: { gotra: '', work: '' } });
    expect(checkEnquiry({ ...person, form: 'register-1', gotra: 'x'.repeat(61) })).toMatchObject({
      ok: false,
      errors: { gotra: expect.any(String) },
    });
  });

  it('lets step 2 tick several roles, a visitor when none, and every other form only one', () => {
    const step2 = { form: 'register-2', phone: '98765 43210' };
    const role = (input: Record<string, unknown>) => {
      const r = checkEnquiry(input);
      return r.ok ? r.enquiry.role : 'refused';
    };
    expect(role({ ...step2, role: 'Visitor, Artist' })).toBe('Visitor, Artist');
    expect(role({ ...step2, role: 'Visitor,Visitor , Artist' })).toBe('Visitor, Artist');
    expect(role({ ...step2 })).toBe('Visitor');
    expect(role({ ...step2, role: 'Visitor, Spy' })).toBe('refused');
    expect(role({ ...good, role: 'Visitor, Artist' })).toBe('refused');
  });

  it('reads every ticked checkbox of a form, not just the last', () => {
    const data = new FormData();
    data.append('form', 'register-2');
    data.append('role', 'Visitor');
    data.append('role', 'Artist');
    expect(formFields(data)).toEqual({ form: 'register-2', role: 'Visitor, Artist' });
  });

  it('keeps a registration number only on step 2, and only a well-formed one', () => {
    const step2 = { form: 'register-2', phone: '98765 43210', role: 'Volunteer' };
    const ref = (input: Record<string, unknown>) => {
      const r = checkEnquiry(input);
      return r.ok ? r.enquiry.ref : 'refused';
    };
    expect(ref({ ...step2, ref: ' gm26-0042 ' })).toBe('GM26-0042');
    for (const bad of ['GM26-', 'GM26-00 42', '=HYPERLINK("x")', 'GM25-0001']) expect(ref({ ...step2, ref: bad })).toBeUndefined();
    expect(ref({ form: 'register-1', phone: '98765 43210', ref: 'GM26-0042' })).toBeUndefined();
  });

  it('makes registration numbers that are easy to read out', () => {
    for (let i = 0; i < 200; i++) {
      const ref = newRef();
      expect(ref).toMatch(REF);
      expect(ref.slice(5)).not.toMatch(/[01IO]/);
    }
  });

  it('feedback needs a 1–5 rating and nothing else', () => {
    expect(checkEnquiry({ form: 'feedback', rating: '4' })).toMatchObject({
      ok: true,
      enquiry: { form: 'feedback', rating: '4', name: '', phone: '' },
    });
    expect(checkEnquiry({ form: 'feedback', rating: '' })).toMatchObject({ ok: false, errors: { rating: expect.any(String) } });
    expect(checkEnquiry({ form: 'feedback', rating: '9' }).ok).toBe(false);
    /* A phone, if given, must still be a real one. */
    expect(checkEnquiry({ form: 'feedback', rating: '5', phone: '12' })).toMatchObject({
      ok: false,
      errors: { phone: expect.any(String) },
    });
  });

  it('treats an unknown form as a general enquiry and ignores a stray rating', () => {
    expect(checkEnquiry({ ...good, form: 'something', rating: '5' })).toEqual({ ok: true, enquiry: tidy });
  });
});

describe('whatsappNumber', () => {
  it('adds India code to 10-digit mobiles and keeps full numbers', () => {
    expect(whatsappNumber('98765 43210')).toBe('919876543210');
    expect(whatsappNumber('+91 98765-43210')).toBe('919876543210');
    expect(whatsappNumber('011 2345 678')).toBe('');
  });
});

describe('enquiryEmail', () => {
  const mail = enquiryEmail({ ...tidy, name: 'A\nB', message: '<script>x</script>' }, new Date('2026-12-22T06:30:00Z'));

  it('puts role, name and city in a one-line subject', () => {
    expect(mail.subject).toBe('New enquiry: Exhibitor · A B (Faridabad, Haryana)');
  });

  it('escapes what the visitor typed', () => {
    expect(mail.html).toContain('&lt;script&gt;');
    expect(mail.html).not.toContain('<script>');
  });

  it('offers reply, call and WhatsApp, with the time in IST', () => {
    expect(mail.html).toContain('mailto:asha@example.com');
    expect(mail.html).toContain('tel:9876543210');
    expect(mail.html).toContain('https://wa.me/919876543210');
    expect(mail.text).toContain('12:00 pm IST');
    expect(mail.text).toContain('Organisation: —');
  });
});

describe('enquiryEmail for the QR pages', () => {
  const at = new Date('2026-12-22T06:30:00Z');

  it('names a step 1 registration by name or phone', () => {
    const base = { ...tidy, form: 'register-1' as const, email: '', organisation: '', message: '' };
    expect(enquiryEmail(base, at).subject).toBe('New registration: Asha Gurjar (Faridabad, Haryana)');
    expect(enquiryEmail({ ...base, name: '', city: '' }, at).subject).toBe('New registration: 98765 43210');
  });

  it('puts the registration number in the subject and the details', () => {
    const mail = enquiryEmail({ ...tidy, form: 'register-1', ref: 'GM26-0042' }, at);
    expect(mail.subject).toBe('New registration: Asha Gurjar (Faridabad, Haryana) · GM26-0042');
    expect(mail.text).toMatch(/Reg no:\s+GM26-0042/);
    expect(mail.html).toContain('GM26-0042');
  });

  it('lists the gotra and field of work on a registration, and every role on step 2', () => {
    const mail = enquiryEmail({ ...tidy, form: 'register-2', gotra: 'Bhati', work: 'Farming', role: 'Visitor, Artist' }, at);
    expect(mail.text).toMatch(/Gotra:\s+Bhati/);
    expect(mail.text).toMatch(/Field:\s+Farming/);
    expect(mail.text).toMatch(/Joining as:\s+Visitor, Artist/);
    expect(enquiryEmail(tidy, at).text).not.toContain('Gotra');
  });

  it('gives feedback its rating and copes with no contact details', () => {
    const mail = enquiryEmail({ ...tidy, form: 'feedback', name: '', phone: '', email: '', city: '', rating: '4' }, at);
    expect(mail.subject).toBe('Feedback 4/5 · Anonymous');
    expect(mail.text).toContain('Rating:');
    expect(mail.html).not.toContain('tel:');
    expect(mail.text).toContain('They left no contact details.');
  });
});

describe('sendEnquiry', () => {
  it('posts to Resend with the visitor as Reply-To', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('{"id":"1"}', { status: 200 }));
    await sendEnquiry(tidy, { apiKey: 'test', to: DEFAULT_TO, from: DEFAULT_FROM }, fetcher);
    const [url, init] = fetcher.mock.calls[0]!;
    expect(url).toBe('https://api.resend.com/emails');
    expect(init.headers.Authorization).toBe('Bearer test');
    expect(JSON.parse(init.body)).toMatchObject({ from: DEFAULT_FROM, to: [DEFAULT_TO], reply_to: 'asha@example.com' });
  });

  it('leaves out Reply-To and the reply button when there is no email', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('{"id":"1"}', { status: 200 }));
    await sendEnquiry({ ...tidy, email: '' }, { apiKey: 'test', to: DEFAULT_TO, from: DEFAULT_FROM }, fetcher);
    const body = JSON.parse(fetcher.mock.calls[0]![1].body);
    expect(body).not.toHaveProperty('reply_to');
    expect(body.html).not.toContain('Reply by email');
    expect(body.text).toContain('Email:        —');
  });

  it('throws when Resend refuses', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('bad key', { status: 401 }));
    await expect(sendEnquiry(tidy, { apiKey: 'x', to: DEFAULT_TO, from: DEFAULT_FROM }, fetcher)).rejects.toThrow('401');
  });
});

describe('fromThisSite', () => {
  const from = (origin: string | null, host = 'www.gurjarmahotsav.com') =>
    fromThisSite(new Headers({ host, ...(origin === null ? {} : { origin }) }));

  it('accepts the address the visitor is on, live, preview or local', () => {
    expect(from('https://www.gurjarmahotsav.com')).toBe(true);
    expect(from('http://localhost:4322', 'localhost:4322')).toBe(true);
    expect(from(null)).toBe(true);
  });

  it('refuses other sites, localhost on the live site, and opaque origins', () => {
    for (const o of ['https://evil.example', 'https://localhost', 'null']) expect(from(o)).toBe(false);
  });
});
