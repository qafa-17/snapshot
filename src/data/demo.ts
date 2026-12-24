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
      event('Coffee with a friend at the corner bakery', at(0, 10), at(0, 10)),
      event('Pottery class, second glaze and firing', at(0, 12), at(0, 17)),
      event('Movie night', at(0, 19, 30), at(0, 19, 30)),
      event('Farmers market', at(1, 9), at(1, 9)),
      event('Swimming with the club', at(1, 16), at(1, 18)),
      {
        title: 'Library book sale',
        start: at(1, 0),
        end: at(2, 0),
        allDay: true,
        startDay: dayKey(midnight(day, 1)),
        endDay: dayKey(midnight(day, 2)),
      },
    ],
    list: [
      todo('1', 'Repot the monstera', true),
      todo('2', 'Pick a paint colour for the bookshelf and order it'),
      todo('3', 'Mend the blue sweater'),
    ],
    ideas: [
      'Moon phase lamp',
      'Pocket weather station',
      'Plant that tweets when thirsty',
      'Tiny weather lamp',
      'Bookshelf light',
    ].map((text) => ({ text, link: 'https://github.com/qafa-17' })),
    sheetUrl: '',
  };
}
