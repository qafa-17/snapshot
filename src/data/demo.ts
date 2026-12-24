import { dayKey, midnight } from './dates';
import type { Feed } from './types';

/** Sample data for ?demo, so the app can be shown off without anyone's real calendar. */
export function demoFeed(day: Date): Feed {
  const at = (offset: number, h: number, m = 0) => {
    const d = midnight(day, offset);
    d.setHours(h, m);
    return +d;
  };
  const event = (title: string, start: number, end: number) => ({ title, start, end, allDay: false });
  const todo = (id: string, text: string, star = false) => ({ id, text, star, added: Number(id), doneAt: 0 });
  return {
    events: [
      event('Meeting with Sarah about research outcomes', at(0, 10), at(0, 10)),
      event('Work at Indigo, shift in Trade and Toys', at(0, 12), at(0, 17)),
      event('Call home', at(0, 19, 30), at(0, 19, 30)),
      event('Final exam for COMP 3309', at(1, 9), at(1, 9)),
      event('Work at Indigo', at(1, 16), at(1, 18)),
      {
        title: 'Term ends',
        start: at(1, 0),
        end: at(2, 0),
        allDay: true,
        startDay: dayKey(midnight(day, 1)),
        endDay: dayKey(midnight(day, 2)),
      },
    ],
    list: [
      todo('1', 'Fix up the Science Sphere website', true),
      todo('2', 'Send Max the project deliverables and the overview'),
      todo('3', 'Return library books'),
    ],
    ideas: [
      'Joystick gaming section',
      'Desk buddy',
      'Plant that tweets when thirsty',
      'Tiny weather lamp',
      'Bookshelf light',
    ].map((text) => ({ text, link: 'https://github.com/qafa-17' })),
    sheetUrl: '',
  };
}
