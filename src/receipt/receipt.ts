import { drawBullet } from '../art/bullets';
import { DIVIDERS } from '../art/dividers';
import { pen, type Ctx } from '../art/pen';
import { STAMPS } from '../art/stamps';
import { SUNS } from '../art/suns';
import { dayNumber, longDate } from '../data/dates';
import type { Row, Section } from '../data/day';
import { QUOTES } from '../data/quotes';
import { pickIndex } from '../data/rotate';
import { LETTER, WIDTH, print, printable, wrap } from './text';

export { WIDTH };

const INK = '#26262a';
const SUN = '#d98f12';
const STAMP = '#a8261d';
const PAPER = '#f5f1e8';
const PEN = '#3553b8';
/** How metallic the paper looks, 0 to 1. */
export const SHEEN = 0.56;
const EDGE = 30;
const LINE = 21;
const INDENT = 22;
/** Canvas pixels per layout unit. */
const SHARP = 3;

/** Where something ended up on the receipt, so it can be tapped or crossed out. */
export interface Placed {
  row: Row;
  y: number;
  height: number;
  lines: { x: number; y: number; width: number }[];
}

export interface Receipt {
  height: number;
  /** The finished paper, ink and all. */
  paper: HTMLCanvasElement;
  /** Only the ink, drawn again above the moving shine so text stays dark. */
  ink: HTMLCanvasElement;
  placed: Placed[];
  /** The same content for screen readers. */
  summary: string;
}

function layout(c: Ctx, day: Date, sections: Section[]): { height: number; placed: Placed[] } {
  const turn = dayNumber(day);
  const placed: Placed[] = [];
  let y = 26;

  const dash = () => {
    c.strokeStyle = INK;
    c.lineWidth = 1.4;
    c.setLineDash([7, 4.5]);
    c.beginPath();
    c.moveTo(EDGE, y);
    c.lineTo(WIDTH - EDGE, y);
    c.stroke();
    c.setLineDash([]);
  };
  const art = (library: typeof SUNS, salt: number, x: number, top: number, colour: string, scale = 1) => {
    c.save();
    c.translate(x, top);
    c.scale(scale, scale);
    library[pickIndex(library.length, turn, salt)].draw(c, colour);
    c.restore();
  };

  art(SUNS, 1, WIDTH / 2, y + 46, SUN, 0.95);
  y += 119;
  print(c, longDate(day), WIDTH / 2, y, { align: 'center', colour: INK });
  y += 39;
  print(c, 'TODAY IN A SNAPSHOT', WIDTH / 2, y, { align: 'center', size: 2, colour: INK });
  y += 42;
  art(DIVIDERS, 2, WIDTH / 2, y, INK);
  y += 42;

  for (const section of sections) {
    dash();
    y += 21;
    print(c, section.title, EDGE, y, { bold: true, colour: INK });
    y += 11;
    dash();
    y += 26;
    for (const row of section.rows) {
      const times = row.time ?? [];
      const timeWidth = times.length ? Math.max(...times.map((t) => t.length)) * LETTER + 12 : 0;
      const lines = wrap(printable(row.text) || '(untitled)', WIDTH - EDGE * 2 - INDENT - timeWidth);
      drawBullet(c, section.bullet, EDGE + 7, y - 5.6);
      times.forEach((t, i) => print(c, t, WIDTH - EDGE, y + i * LINE, { align: 'right', colour: INK }));
      lines.forEach((l, i) =>
        print(c, l, EDGE + INDENT, y + i * LINE, { bold: !!row.todo?.star, colour: INK }),
      );
      const height = Math.max(lines.length, times.length) * LINE;
      placed.push({
        row,
        y: y - 17,
        height: height + 5,
        lines: lines.map((l, i) => ({ x: EDGE + INDENT, y: y + i * LINE - 5, width: l.length * LETTER })),
      });
      y += height + 6;
    }
    y -= 2;
  }
  dash();
  y += 22;

  const quote = QUOTES[pickIndex(QUOTES.length, turn, 4)];
  const words = wrap(`"${printable(quote.text)}"`, WIDTH - EDGE * 2 - 124);
  const by = wrap(printable(quote.by), WIDTH - EDGE * 2 - 124);
  const textHeight = (words.length + by.length - 1) * LINE + 9;
  const box = Math.max(152, textHeight + 44);
  art(STAMPS, 3, EDGE + 59, y + box / 2, STAMP);
  let line = y + box / 2 - textHeight / 2 + 6;
  for (const w of words) {
    print(c, w, EDGE + 118, line, { colour: INK });
    line += LINE;
  }
  for (const w of by) {
    print(c, w, EDGE + 118, line + 9, { colour: INK });
    line += LINE;
  }
  c.strokeStyle = INK;
  c.lineWidth = 1.4;
  c.setLineDash([7, 4.5]);
  c.strokeRect(EDGE, y, WIDTH - EDGE * 2, box);
  c.setLineDash([]);
  return { height: Math.ceil(y + box + 34), placed };
}

function canvas(width: number, height: number): [HTMLCanvasElement, Ctx] {
  const el = document.createElement('canvas');
  el.width = Math.round(width * SHARP);
  el.height = Math.round(height * SHARP);
  const c = el.getContext('2d');
  if (!c) throw new Error('This browser cannot draw the receipt.');
  c.scale(SHARP, SHARP);
  return [el, c];
}

function tornOutline(c: Ctx, height: number) {
  const n = 40;
  const step = WIDTH / n;
  c.beginPath();
  for (let i = 0; i <= n; i++) c.lineTo(i * step, i % 2 ? 1 : 7);
  for (let i = n; i >= 0; i--) c.lineTo(i * step, height - (i % 2 ? 1 : 7));
  c.closePath();
}

export function makeReceipt(day: Date, sections: Section[]): Receipt {
  // Measure first: the paper is as long as the day needs.
  const { height, placed } = layout(canvas(1, 1)[1], day, sections);

  const [ink, i] = canvas(WIDTH, height);
  layout(i, day, sections);
  // Thermal print is never perfectly solid.
  i.globalCompositeOperation = 'destination-out';
  const R = pen(i, 77, INK).R;
  for (let n = height * 5; n > 0; n--) {
    i.globalAlpha = 0.25 + R() * 0.4;
    i.fillRect(R() * WIDTH, R() * height, 0.5 + R() * 0.6, 0.5);
  }

  const [paper, p] = canvas(WIDTH, height);
  tornOutline(p, height);
  p.fillStyle = PAPER;
  p.fill();
  p.save();
  p.clip();
  const shine = p.createLinearGradient(0, 0, WIDTH, 0);
  shine.addColorStop(0, `rgba(90,110,120,${0.2 * SHEEN})`);
  shine.addColorStop(0.12, 'rgba(255,255,255,0)');
  shine.addColorStop(0.3, `rgba(255,255,255,${0.7 * SHEEN})`);
  shine.addColorStop(0.55, `rgba(120,140,150,${0.1 * SHEEN})`);
  shine.addColorStop(0.8, `rgba(255,255,255,${0.4 * SHEEN})`);
  shine.addColorStop(1, `rgba(80,100,112,${0.24 * SHEEN})`);
  p.fillStyle = shine;
  p.fillRect(0, 0, WIDTH, height);
  p.restore();
  p.globalCompositeOperation = 'multiply';
  p.drawImage(ink, 0, 0, WIDTH, height);

  const summary = [
    `Receipt for ${longDate(day)}.`,
    ...sections.map(
      (s) => `${s.title}: ${s.rows.map((r) => [r.text, ...(r.time ?? [])].join(' ')).join('; ')}.`,
    ),
  ].join(' ');
  return { height, paper, ink, placed, summary };
}

/**
 * Crosses an item out with a blue pen. `progress` runs from 0 to 1 as the line is drawn.
 */
export function crossOut(c: Ctx, item: Placed, progress = 1) {
  const total = item.lines.reduce((sum, l) => sum + l.width + 8, 0);
  let left = total * progress;
  item.lines.forEach((l, n) => {
    const width = Math.min(left, l.width + 8);
    left -= width;
    if (width < 2) return;
    const p = pen(c, 200 + n + Math.round(item.y), PEN, 2.1);
    const steps = Math.max(2, Math.ceil(width / 26));
    const tilt = (p.R() - 0.5) * 3;
    p.line(
      Array.from({ length: steps + 1 }, (_, i) => {
        const t = i / steps;
        return [l.x - 4 + width * t, l.y + tilt * (t - 0.5) + (p.R() - 0.5) * 1.7];
      }),
    );
  });
}

/** An empty layer the size of the receipt, for pen marks. */
export const layer = (height: number) => canvas(WIDTH, height);
