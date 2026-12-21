export type CountdownState =
  { phase: 'before'; days: number; hours: number; minutes: number; seconds: number } | { phase: 'live' } | { phase: 'after' };

/** Time left until `start`; 'live' between start and end; 'after' once it is over. */
export function getCountdown(now: number, start: number, end: number): CountdownState {
  if (now >= end) return { phase: 'after' };
  if (now >= start) return { phase: 'live' };
  const s = Math.floor((start - now) / 1000);
  return {
    phase: 'before',
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

export const pad = (n: number): string => String(n).padStart(2, '0');
