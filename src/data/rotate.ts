import { random } from '../art/pen';

function shuffled(n: number, seed: number): number[] {
  const R = random((Math.abs(seed) % 100_000) + 1);
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(R() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/**
 * Picks from a library of `n` things for turn `turn` (a day or a week number).
 * Goes through the whole library in a shuffled order before reshuffling, never shows the same thing
 * twice in a row, and gives the same answer on every device.
 */
export function pickIndex(n: number, turn: number, salt: number): number {
  if (n <= 1) return 0;
  const round = Math.floor(turn / n);
  const order = shuffled(n, round * 31 + salt * 977);
  const last = shuffled(n, (round - 1) * 31 + salt * 977)[n - 1];
  if (n > 2 && order[0] === last) [order[0], order[1]] = [order[1], order[0]];
  return order[((turn % n) + n) % n];
}

/** `count` different items for the day, moving through the list so everything gets a turn. */
export function pickSome<T>(items: T[], count: number, day: number, salt: number): T[] {
  if (items.length <= count) return items;
  const picked: T[] = [];
  for (let i = 0; picked.length < count; i++) {
    const item = items[pickIndex(items.length, day * count + i, salt)];
    if (!picked.includes(item)) picked.push(item);
  }
  return picked;
}
