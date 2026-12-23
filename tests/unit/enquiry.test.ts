import { describe, expect, it, vi } from 'vitest';
import { checkEnquiry, enquiryEmail, sendEnquiry, whatsappNumber, DEFAULT_FROM, DEFAULT_TO, type Enquiry } from '../../src/lib/enquiry';

const good = {
  name: ' Asha  Gurjar ',
  phone: '98765 43210',
  email: 'asha@example.com',
  city: 'Faridabad, Haryana',
  role: 'Exhibitor',
  organisation: '',
  message: 'We would like a stall for handicrafts.',
};
const tidy: Enquiry = { ...good, name: 'Asha Gurjar', role: 'Exhibitor' };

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
      enquiry: { name: 'Asha', phone: '98765 43210', email: '', city: '', role: 'General enquiry', organisation: '', message: '' },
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
