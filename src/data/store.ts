import { dayKey, midnight } from './dates';
import type { Connection, Feed, NewItem, Todo } from './types';

/**
 * Your data, kept on the device and synced with the Google script.
 * Changes show up straight away and wait in a queue until they have reached the sheet,
 * so the list still works offline.
 */
type Change = { fn: 'add'; args: [Todo] } | { fn: 'check'; args: [string, number] };

const EMPTY: Feed = { events: [], list: [], ideas: [], sheetUrl: '' };
const memory = new Map<string, string>();

function read<T>(name: string, fallback: T, valid: (v: unknown) => boolean): T {
  let raw: string | null | undefined;
  try {
    raw = localStorage.getItem(`snapshot.${name}`);
  } catch {
    raw = memory.get(name);
  }
  if (!raw) return fallback;
  try {
    const value: unknown = JSON.parse(raw);
    return valid(value) ? (value as T) : fallback; // old or damaged data must never break the receipt
  } catch {
    return fallback;
  }
}

function write(name: string, value: unknown) {
  const raw = JSON.stringify(value);
  try {
    localStorage.setItem(`snapshot.${name}`, raw);
  } catch {
    memory.set(name, raw);
  }
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object';
const isFeed = (v: unknown) =>
  isObject(v) && Array.isArray(v.events) && Array.isArray(v.list) && Array.isArray(v.ideas);
const isConnection = (v: unknown) => isObject(v) && typeof v.url === 'string' && typeof v.key === 'string';

export const SCRIPT_URL = /^https:\/\/script\.google\.com\/(?:a\/)?macros\/[\w./-]+\/exec$/;

export class Store {
  connection = read<Connection | null>('connection', null, isConnection);
  private feed = read<Feed>('feed', EMPTY, isFeed);
  private queue = read<Change[]>('queue', [], Array.isArray);
  private flushing: Promise<void> | null = null;

  get connected() {
    return !!this.connection;
  }

  /** The latest data with any unsent changes already applied. */
  get current(): Feed {
    const list = this.feed.list.map((t) => ({ ...t }));
    for (const change of this.queue) {
      if (change.fn === 'add') {
        if (!list.some((t) => t.id === change.args[0].id)) list.push({ ...change.args[0] });
      } else {
        const todo = list.find((t) => t.id === change.args[0]);
        if (todo) todo.doneAt = change.args[1];
      }
    }
    return { ...this.feed, list };
  }

  add(items: NewItem[]) {
    const now = Date.now();
    this.change(
      ...items.map(({ text, star }, i): Change => {
        const id = `${now.toString(36)}${Math.random().toString(36).slice(2, 8)}`;
        // A millisecond apart, so they keep the order they were typed in.
        return { fn: 'add', args: [{ id, text, star, added: now + i, doneAt: 0 }] };
      }),
    );
  }

  check(id: string, done: boolean) {
    this.change({ fn: 'check', args: [id, done ? Date.now() : 0] });
  }

  private change(...changes: Change[]) {
    this.queue.push(...changes);
    write('queue', this.queue);
    void this.flush().catch(() => {}); // stays in the queue and is tried again on the next refresh
  }

  /** Sends waiting changes one at a time, in order. */
  private flush(): Promise<void> {
    if (!this.connected || !this.queue.length) return this.flushing ?? Promise.resolve();
    this.flushing ??= (async () => {
      try {
        while (this.queue.length) {
          const next = this.queue[0];
          await this.call(next.fn, next.args);
          const settled = this.current;
          this.queue.shift();
          this.feed = settled;
          write('feed', this.feed);
          write('queue', this.queue);
        }
      } finally {
        this.flushing = null;
      }
    })();
    return this.flushing;
  }

  /** Gets today and tomorrow from Google. Throws if it can't. */
  async refresh(now = new Date()): Promise<void> {
    if (!this.connected) return;
    await this.flush();
    const range = { start: +midnight(now), end: +midnight(now, 2), today: dayKey(now) };
    const feed = await this.call('today', [range]);
    if (!isFeed(feed)) throw new Error('The script sent something unexpected.');
    this.feed = feed as Feed;
    write('feed', this.feed);
  }

  /** Tries the address and key, and only keeps them if they work. */
  async connect(url: string, key: string): Promise<void> {
    if (!SCRIPT_URL.test(url))
      throw new Error('That address should start with https://script.google.com and end in /exec.');
    const before = this.connection;
    this.connection = { url, key };
    try {
      await this.refresh();
    } catch (e) {
      this.connection = before;
      throw e;
    }
    write('connection', this.connection);
  }

  private async call(fn: string, args: unknown[]): Promise<unknown> {
    const { url, key } = this.connection!;
    const control = new AbortController();
    const timer = setTimeout(() => control.abort(), 20_000);
    try {
      // Sent as plain text so the browser doesn't ask Google for permission first, which it would refuse.
      const res = await fetch(url, {
        method: 'POST',
        body: JSON.stringify({ key, fn, args }),
        signal: control.signal,
      });
      const body: unknown = await res.json();
      if (!isObject(body) || !body.ok) throw new Error(isObject(body) ? String(body.error) : 'No answer');
      return body.result;
    } finally {
      clearTimeout(timer);
    }
  }
}
