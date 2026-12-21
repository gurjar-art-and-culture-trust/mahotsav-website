import { describe, expect, it } from 'vitest';
import { getCountdown, pad } from '../../src/lib/countdown';

const start = Date.parse('2026-12-25T10:00:00+05:30');
const end = Date.parse('2026-12-27T19:00:00+05:30');

describe('getCountdown', () => {
  it('counts down days, hours, minutes and seconds before the festival', () => {
    const now = start - (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000;
    expect(getCountdown(now, start, end)).toEqual({ phase: 'before', days: 2, hours: 3, minutes: 4, seconds: 5 });
  });

  it('rounds partial seconds down', () => {
    expect(getCountdown(start - 1500, start, end)).toMatchObject({ phase: 'before', seconds: 1 });
  });

  it('is live from the opening moment until the close', () => {
    expect(getCountdown(start, start, end)).toEqual({ phase: 'live' });
    expect(getCountdown(end - 1, start, end)).toEqual({ phase: 'live' });
  });

  it('is over once the festival has closed', () => {
    expect(getCountdown(end, start, end)).toEqual({ phase: 'after' });
  });

  it('opens at 10:00 IST on 25 December 2026', () => {
    expect(new Date(start).toISOString()).toBe('2026-12-25T04:30:00.000Z');
  });
});

describe('pad', () => {
  it('pads to two digits', () => {
    expect(pad(3)).toBe('03');
    expect(pad(42)).toBe('42');
  });
});
