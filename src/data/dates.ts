/** All dates are the device's local time. A "day key" looks like 2026-12-22. */
const pad = (n: number) => String(n).padStart(2, '0');

export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Local midnight at the start of the day, `offset` days away. Safe across daylight saving changes. */
export const midnight = (d: Date, offset = 0) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset);

/** Whole days since 1 January 1970, counted on the calendar rather than in hours. */
export const dayNumber = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000;

/** Weeks start on Monday. */
export const weekNumber = (d: Date) => Math.floor((dayNumber(d) + 3) / 7);

/** 10:00 AM */
export function clock(d: Date): string {
  const h = d.getHours();
  return `${h % 12 || 12}:${pad(d.getMinutes())} ${h < 12 ? 'AM' : 'PM'}`;
}

export const longDate = (d: Date) =>
  d
    .toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
    .toUpperCase();
