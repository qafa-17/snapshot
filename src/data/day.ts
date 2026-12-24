import type { BulletName } from '../art/bullets';
import { clock, dayKey, dayNumber, midnight } from './dates';
import { pickSome } from './rotate';
import type { CalendarEvent, Feed, Todo } from './types';

export interface Row {
  text: string;
  /** Right-hand column, like prices. The second line prints under the first. */
  time?: [string] | [string, string];
  /** Set on to-dos, which can be crossed out. */
  todo?: Todo;
  href?: string;
  /** Opens the connect slip. */
  connect?: boolean;
  /** A quiet message rather than an item. */
  note?: boolean;
}

export interface Section {
  title: string;
  bullet: BulletName;
  rows: Row[];
}

function eventsOn(events: CalendarEvent[], day: Date): Row[] {
  const [from, to, key] = [+midnight(day), +midnight(day, 1), dayKey(day)];
  return events
    .filter((e) =>
      e.allDay
        ? (e.startDay ?? '') <= key && key < (e.endDay ?? '')
        : e.start < to && (e.end > from || (e.start === e.end && e.start >= from)),
    )
    .sort((a, b) => Number(b.allDay) - Number(a.allDay) || a.start - b.start || a.end - b.end)
    .map((e) => {
      const text = e.title || 'Busy';
      if (e.allDay) return { text, time: ['ALL DAY'] };
      if (e.start < from)
        return e.end >= to ? { text, time: ['ALL DAY'] } : { text, time: ['UNTIL', clock(new Date(e.end))] };
      const start = clock(new Date(e.start));
      return { text, time: e.end > e.start ? [start, `- ${clock(new Date(e.end))}`] : [start] };
    });
}

/** Starred first, then the order they were added. Crossed-out items stay until midnight. */
export function todosFor(list: Todo[], day: Date): Todo[] {
  const today = dayKey(day);
  return list
    .filter((t) => !t.doneAt || dayKey(new Date(t.doneAt)) === today)
    .sort((a, b) => Number(b.star) - Number(a.star) || a.added - b.added);
}

/** Only real web links are ever opened. */
export function safeLink(link: string): string | undefined {
  try {
    const url = new URL(/^[a-z][\w+.-]*:/i.test(link) ? link : `https://${link}`);
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function sectionsFor(feed: Feed, day: Date, connected: boolean): Section[] {
  const connect: Row = { text: 'Tap to connect Google', connect: true };
  const note = (text: string): Row => ({ text, note: true });

  const today = eventsOn(feed.events, day);
  const tomorrow = eventsOn(feed.events, midnight(day, 1)).slice(0, 3);
  const list = todosFor(feed.list, day).map((todo): Row => ({ text: todo.text, todo }));
  const ideas = pickSome(feed.ideas, 3, dayNumber(day), 5).map((i): Row => ({
    text: i.text,
    href: safeLink(i.link) ?? safeLink(feed.sheetUrl),
  }));

  return [
    {
      title: 'ON THE CALENDAR',
      bullet: 'star',
      rows: today.length ? today : [connected ? note('Nothing planned today') : connect],
    },
    { title: 'ON THE LIST', bullet: 'bolt', rows: list.length ? list : [note('All clear')] },
    {
      title: 'LOOKING AT TOMORROW',
      bullet: 'pin',
      rows: tomorrow.length ? tomorrow : [connected ? note("Looks like tomorrow's free") : connect],
    },
    {
      title: 'MAYBE SOON?',
      bullet: 'bulb',
      rows: ideas.length
        ? ideas
        : [
            connected
              ? { text: 'Add ideas to your sheet', note: true, href: safeLink(feed.sheetUrl) }
              : connect,
          ],
    },
  ];
}
