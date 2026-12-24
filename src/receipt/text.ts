import type { Ctx } from '../art/pen';
import { CELL, GLYPHS } from '../art/font';

/** Receipt width in layout units. */
export const WIDTH = 400;
/** A real 80 mm receipt printer puts 576 dots across the paper. */
const DOT = WIDTH / 576;
/** Width of one letter. */
export const LETTER = DOT * CELL.w;

const SWAPS: Record<string, string> = {
  '\u2018': "'",
  '\u2019': "'",
  '\u201c': '"',
  '\u201d': '"',
  '\u2013': '-',
  '\u2014': '-',
  '\u2026': '...',
  '\u00a0': ' ',
  '\u202f': ' ',
  '\u2022': '*',
  '\u00d7': 'x',
  '\u2192': '->',
  '\u00df': 'ss',
  '\u00f8': 'o',
  '\u00d8': 'O',
  '\u00e6': 'ae',
  '\u0142': 'l',
};

/** Turns any text into something the receipt can print. Emoji are dropped and accents simplified. */
export function printable(text: string): string {
  return Array.from(text.normalize('NFC'))
    .map((ch) => {
      if (GLYPHS[ch]) return ch;
      if (SWAPS[ch]) return SWAPS[ch];
      const plain = ch.normalize('NFD').replace(/\p{M}/gu, '');
      if (plain && Array.from(plain).every((c) => GLYPHS[c])) return plain;
      return /\p{L}|\p{N}|\p{M}/u.test(ch) ? ch : ' ';
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Breaks text into lines that fit, splitting words only when they are longer than a whole line. */
export function wrap(text: string, width: number): string[] {
  const max = Math.max(4, Math.floor(width / LETTER));
  const lines: string[] = [];
  let line = '';
  for (let word of text.split(' ')) {
    while (word.length > max) {
      const room = max - (line ? line.length + 1 : 0);
      if (room > 3) {
        lines.push((line ? `${line} ` : '') + word.slice(0, room));
        word = word.slice(room);
      } else lines.push(line);
      line = '';
    }
    const next = line ? `${line} ${word}` : word;
    if (next.length > max) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line || !lines.length) lines.push(line);
  return lines;
}

interface PrintOptions {
  align?: 'left' | 'center' | 'right';
  /** Struck twice, one dot apart, which is how receipt printers do bold. */
  bold?: boolean;
  /** 2 prints double width and height, like a shop name. */
  size?: number;
  colour: string;
}

/** Prints text dot by dot. `y` is the baseline. */
export function print(c: Ctx, text: string, x: number, y: number, o: PrintOptions) {
  const dot = DOT * (o.size ?? 1);
  const advance = CELL.w * dot;
  const total = text.length * advance;
  if (o.align === 'right') x -= total;
  if (o.align === 'center') x -= total / 2;
  c.fillStyle = o.colour;
  const letters = Array.from(text);

  // Alphabets the dot font doesn't have, such as Arabic or Cyrillic, use the device's own font.
  if (letters.some((ch) => !GLYPHS[ch])) {
    c.save();
    c.font = `${o.bold ? 700 : 500} ${dot * 19}px ui-monospace, Consolas, monospace`;
    c.textAlign = 'left';
    c.fillText(text, x, y, total);
    c.restore();
    return;
  }

  for (const ch of letters) {
    const glyph = GLYPHS[ch];
    if (ch !== ' ')
      for (let row = 0; row < CELL.h; row++) {
        let bits = parseInt(glyph.slice(row * 3, row * 3 + 3), 16);
        if (o.bold) bits |= bits >> 1;
        for (let i = 0; bits && i < CELL.w; i++) {
          if (!((bits >> (CELL.w - 1 - i)) & 1)) continue;
          let end = i;
          while (end < CELL.w && (bits >> (CELL.w - 1 - end)) & 1) end++;
          c.fillRect(x + i * dot, y + (row - CELL.base) * dot, (end - i) * dot + 0.04, dot + 0.04);
          i = end;
        }
      }
    x += advance;
  }
}
