/* Registrations on their way to the server. Each is kept in this browser (localStorage) from the moment "Register"
   is pressed until the server says it has it, then removed. Sending one twice is harmless: the spreadsheet script
   puts the same phone, name and city in the same row. */
import { postEnquiry } from './enquiry-form';

export type Fields = Record<string, string>;
export interface Waiting {
  id: string;
  data: Fields;
}

const KEY = 'gm26-outbox';
/* Waits before the second and third tries. */
const PAUSES = [2_000, 6_000];

/* Kept here as well, for browsers that block storage. */
let items: Waiting[] | null = null;
const busy = new Set<string>();

export function waiting(): Waiting[] {
  if (!items) {
    try {
      const kept = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown;
      items = Array.isArray(kept) ? (kept as Waiting[]).filter((w) => typeof w?.id === 'string' && Boolean(w.data?.['phone'])) : [];
    } catch {
      items = [];
    }
  }
  return items;
}

const save = (next: Waiting[]) => {
  items = next;
  try {
    if (next.length) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    /* Storage blocked: it is still sent from this page. */
  }
};

export function put(data: Fields): string {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  save([...waiting(), { id, data }]);
  return id;
}
export const drop = (id: string) => save(waiting().filter((w) => w.id !== id));

/* Sends one, up to three times. "failed" leaves it waiting; "busy" means it is already being sent. */
export async function deliver(action: string, id: string): Promise<'sent' | 'failed' | 'busy'> {
  if (busy.has(id)) return 'busy';
  busy.add(id);
  try {
    for (let tries = 0; ; tries++) {
      const item = waiting().find((w) => w.id === id);
      if (!item) return 'busy';
      try {
        const res = await postEnquiry(action, item.data);
        const body = (await res.json()) as { ok?: boolean };
        if (res.ok && body.ok) {
          drop(id);
          return 'sent';
        }
      } catch {
        /* No connection, no answer in time, or not JSON: try again. */
      }
      const pause = PAUSES[tries];
      if (pause === undefined) return 'failed';
      await new Promise((next) => setTimeout(next, pause));
    }
  } finally {
    busy.delete(id);
  }
}
