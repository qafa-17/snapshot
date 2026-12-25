import { describe, expect, it } from 'vitest';
import { clock, dayKey, dayNumber, midnight, weekNumber } from './dates';
import { safeLink, sectionsFor, todosFor } from './day';
import { pickIndex, pickSome } from './rotate';
import { SCRIPT_URL } from './store';
import { splitList } from '../ui/add-list';
import type { CalendarEvent, Todo } from './types';

const day = new Date(2026, 11, 22, 9, 30);
const at = (d: number, h: number, m = 0) => +new Date(2026, 11, d, h, m);
const event = (title: string, start: number, end: number): CalendarEvent => ({
  title,
  start,
  end,
  allDay: false,
});
const feed = (events: CalendarEvent[]) => ({ events, list: [], ideas: [], sheetUrl: '' });
const rows = (events: CalendarEvent[], section = 0) => sectionsFor(feed(events), day, true)[section].rows;

describe('times', () => {
  it('writes times the way Qafa wants them', () => {
    expect(clock(new Date(2026, 0, 1, 10, 0))).toBe('10:00 AM');
    expect(clock(new Date(2026, 0, 1, 13, 0))).toBe('1:00 PM');
    expect(clock(new Date(2026, 0, 1, 0, 5))).toBe('12:05 AM');
    expect(clock(new Date(2026, 0, 1, 12, 0))).toBe('12:00 PM');
  });
  it('counts days evenly across daylight saving', () => {
    for (let i = 0; i < 800; i++) {
      const d = midnight(new Date(2026, 0, 1), i);
      expect(dayNumber(midnight(d, 1)) - dayNumber(d)).toBe(1);
    }
  });
  it('starts a new week on Monday', () => {
    expect(weekNumber(new Date(2026, 11, 21))).toBe(weekNumber(new Date(2026, 11, 27)));
    expect(weekNumber(new Date(2026, 11, 28))).toBe(weekNumber(new Date(2026, 11, 27)) + 1);
  });
});

describe('calendar', () => {
  it('sorts by time with all-day events first', () => {
    const allDay = {
      ...event('Term ends', at(22, 0), at(23, 0)),
      allDay: true,
      startDay: '2026-12-22',
      endDay: '2026-12-23',
    };
    expect(rows([event('B', at(22, 13), at(22, 14)), allDay, event('A', at(22, 9), at(22, 9))])).toEqual([
      { text: 'Term ends', time: ['ALL DAY'] },
      { text: 'A', time: ['9:00 AM'] },
      { text: 'B', time: ['1:00 PM', '- 2:00 PM'] },
    ]);
  });
  it('splits today and tomorrow at midnight', () => {
    const events = [event('Late', at(22, 23), at(23, 0)), event('Early', at(23, 0), at(23, 1))];
    expect(rows(events).map((r) => r.text)).toEqual(['Late']);
    expect(rows(events, 2).map((r) => r.text)).toEqual(['Early']);
  });
  it('handles events that run overnight', () => {
    expect(rows([event('Bus', at(21, 22), at(22, 6))])[0].time).toEqual(['UNTIL', '6:00 AM']);
  });
  it('shows only three things for tomorrow, or says it is free', () => {
    expect(
      rows(
        [1, 2, 3, 4].map((h) => event(`${h}`, at(23, h), at(23, h))),
        2,
      ),
    ).toHaveLength(3);
    expect(rows([], 2)[0].text).toBe("Looks like tomorrow's free");
  });
});

describe('list', () => {
  const todo = (id: string, added: number, star = false, doneAt = 0): Todo => ({
    id,
    text: id,
    added,
    star,
    doneAt,
  });
  it('puts starred items first, then the order added', () => {
    expect(todosFor([todo('a', 1), todo('b', 2, true), todo('c', 3)], day).map((t) => t.id)).toEqual([
      'b',
      'a',
      'c',
    ]);
  });
  it('keeps crossed-out items until midnight and carries unfinished ones over', () => {
    const list = [todo('open', 1), todo('done', 2, false, at(22, 23, 59))];
    expect(todosFor(list, day)).toHaveLength(2);
    expect(todosFor(list, midnight(day, 1)).map((t) => t.id)).toEqual(['open']);
  });
});

describe('libraries', () => {
  it('shows everything once before repeating, and never twice in a row', () => {
    for (const n of [2, 3, 14, 16, 44]) {
      for (let round = 0; round < 40; round++) {
        const seen = Array.from({ length: n }, (_, i) => pickIndex(n, round * n + i, 3));
        expect(new Set(seen).size).toBe(n);
        if (n > 2) expect(pickIndex(n, round * n + n, 3)).not.toBe(seen[n - 1]);
      }
    }
  });
  it('picks different ideas for the day', () => {
    for (let d = 0; d < 200; d++) expect(new Set(pickSome([1, 2, 3, 4, 5], 3, d, 5)).size).toBe(3);
  });
});

describe('safety', () => {
  it('only opens web links', () => {
    expect(safeLink('github.com/qafa-17')).toBe('https://github.com/qafa-17');
    expect(safeLink('javascript:alert(1)')).toBeUndefined();
    expect(safeLink('file:///C:/x')).toBeUndefined();
    expect(safeLink('')).toBeUndefined();
  });
  it('only talks to Google Apps Script', () => {
    expect(SCRIPT_URL.test('https://script.google.com/macros/s/AKfy_c-b/exec')).toBe(true);
    expect(SCRIPT_URL.test('https://script.google.com.evil.com/macros/s/a/exec')).toBe(false);
  });
  it('makes stable day keys', () => expect(dayKey(day)).toBe('2026-12-22'));
});

describe('pasting a list', () => {
  it('makes one item per line and drops bullets, numbers and checkboxes', () => {
    expect(splitList('- milk\r\n* [ ] eggs\n\n2. bread\n  \u2022 [x] tea  \n3 lemons\n[ ] rice')).toEqual([
      'milk',
      'eggs',
      'bread',
      'tea',
      '3 lemons',
      'rice',
    ]);
  });
});
