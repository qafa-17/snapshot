/** A point, [x, y]. */
export type Pt = number[];
export type Ctx = CanvasRenderingContext2D;

/** One drawing in a library. `k` is the ink colour. */
export interface Art {
  name: string;
  draw(c: Ctx, k: string): void;
}

export const TAU = Math.PI * 2;

interface LineOptions {
  /** Stroke width. */
  w?: number;
  closed?: boolean | number;
  /** 1 fades one end like a brush lifting off, 2 fades both. */
  taper?: number;
  /** Use the points exactly as given, with no curve through them. */
  raw?: boolean | number;
}

export type Pen = ReturnType<typeof pen>;

/** Small seeded random number generator, so a drawing looks the same every time. */
export function random(seed: number): () => number {
  let s = seed * 7919 + 13;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) next();
  return next;
}

/** Catmull-Rom curve through the points, sampled about every 1.6 units. */
function smooth(p: Pt[], closed: boolean): Pt[] {
  const out: Pt[] = [];
  const n = p.length;
  const at = (k: number) => (closed ? p[(k + n) % n] : p[Math.max(0, Math.min(n - 1, k))]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const steps = Math.max(4, Math.ceil(Math.hypot(d[0] - b[0], d[1] - b[1]) / 1.6));
    for (let j = 0; j < steps; j++) {
      const t = j / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push(
        [0, 1].map(
          (k) =>
            0.5 *
            (2 * b[k] +
              (d[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 +
              (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3),
        ),
      );
    }
  }
  out.push(closed ? out[0] : p[n - 1]);
  return out;
}

/** A pen that draws like a hand with an ink brush: lines swell, thin out and wobble. */
export function pen(c: Ctx, seed: number, col: string, W = 1.7) {
  const R = random(seed);

  const trace = (p: Pt[]) => {
    c.beginPath();
    p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
  };

  const erasing = (draw: () => void) => {
    c.save();
    c.globalCompositeOperation = 'destination-out';
    draw();
    c.restore();
  };

  const line = (pts: Pt[], o: LineOptions = {}) => {
    const p = o.raw ? pts : smooth(pts, !!o.closed);
    const w = o.w ?? W;
    const a = R() * 9;
    const b = R() * 9;
    c.strokeStyle = col;
    c.lineCap = 'round';
    for (let i = 1; i < p.length; i++) {
      const k = i / p.length;
      const both = (o.taper ?? 0) > 1;
      const taper = o.taper ? Math.sin(Math.PI * Math.min(1, both ? k : k * 0.5 + 0.5)) * 0.85 + 0.15 : 1;
      const wobble = 0.82 + 0.3 * Math.sin(i * 0.21 + a) + 0.16 * Math.sin(i * 0.67 + b);
      c.lineWidth = Math.max(0.35, w * taper * wobble);
      c.beginPath();
      c.moveTo(p[i - 1][0], p[i - 1][1]);
      c.lineTo(p[i][0], p[i][1]);
      c.stroke();
    }
  };

  const fill = (pts: Pt[]) => {
    trace(smooth(pts, true));
    c.fillStyle = col;
    c.fill();
  };

  const erase = (pts: Pt[]) =>
    erasing(() => {
      trace(smooth(pts, true));
      c.fill();
    });

  /** An outline that hides whatever is behind it. */
  const shape = (pts: Pt[]) => {
    erase(pts);
    line(pts, { closed: true });
  };

  const ring = (x: number, y: number, r: number, n = 10, jitter = 0.03): Pt[] =>
    Array.from({ length: n }, (_, i) => [
      x + Math.cos((i / n) * TAU) * r * (1 + (R() - 0.5) * jitter * 2),
      y + Math.sin((i / n) * TAU) * r * (1 + (R() - 0.5) * jitter * 2),
    ]);

  const circ = (x: number, y: number, r: number, o?: LineOptions) =>
    line(ring(x, y, r), { closed: true, ...o });

  const dot = (x: number, y: number, r: number) => fill(ring(x, y, r, 8, 0.08));

  const star4 = (x: number, y: number, r: number, solid: boolean | number = false) => {
    const q: Pt[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      const k = i % 2 ? r * 0.26 : r * (i % 4 ? 0.72 : 1);
      q.push([x + Math.cos(a) * k, y + Math.sin(a) * k]);
    }
    q.push(q[0]);
    if (solid) {
      c.fillStyle = col;
      trace(q);
      c.fill();
      return;
    }
    erasing(() => {
      trace(q);
      c.fill();
    });
    c.strokeStyle = col;
    c.lineJoin = 'round';
    c.lineWidth = W * 0.8;
    trace(q);
    c.closePath();
    c.stroke();
  };

  const spark = (x: number, y: number, r: number) => {
    for (let i = 0; i < 4; i++) {
      const [dx, dy] = [Math.cos((i * Math.PI) / 2), Math.sin((i * Math.PI) / 2)];
      line(
        [
          [x + dx * r * 0.4, y + dy * r * 0.4],
          [x + dx * r, y + dy * r],
        ],
        { w: W * 0.7 },
      );
    }
  };

  /** Turns (along, across) into canvas x, y for something growing from x, y at angle a. */
  const axis =
    (x: number, y: number, a: number) =>
    (u: number, v: number): Pt => [
      x + Math.cos(a) * u - Math.sin(a) * v,
      y + Math.sin(a) * u + Math.cos(a) * v,
    ];

  const leaf = (
    x: number,
    y: number,
    a: number,
    l: number,
    w: number,
    o: { solid?: boolean | number; vein?: number } = {},
  ) => {
    const f = axis(x, y, a);
    const q = [f(0, 0), f(l * 0.3, -w), f(l * 0.72, -w * 0.7), f(l, 0), f(l * 0.72, w * 0.7), f(l * 0.3, w)];
    if (o.solid) return fill(q);
    shape(q);
    if (o.vein !== 0) line([f(l * 0.08, 0), f(l * 0.45, w * 0.12), f(l * 0.8, 0)], { w: W * 0.6 });
  };

  const petal = (
    x: number,
    y: number,
    a: number,
    l: number,
    w: number,
    o: { sharp?: boolean | number; notch?: number; v?: number } = {},
  ) => {
    const f = axis(x, y, a);
    const n = o.notch ?? 0;
    const veins = o.v ?? 2;
    shape(
      o.sharp
        ? [
            f(0, 0),
            f(l * 0.35, -w * 0.8),
            f(l * 0.7, -w * 0.8),
            f(l, 0),
            f(l * 0.7, w * 0.8),
            f(l * 0.35, w * 0.8),
          ]
        : [
            f(0, 0),
            f(l * 0.4, -w * 0.75),
            f(l * 0.82, -w),
            f(l * (1 - n), -w * 0.12),
            f(l * (1 - n), w * 0.12),
            f(l * 0.82, w),
            f(l * 0.4, w * 0.75),
          ],
    );
    for (let i = 0; i < veins; i++) {
      const v = (i - (veins - 1) / 2) * w * 0.5;
      line([f(l * 0.18, v * 0.4), f(l * (0.5 + 0.14 * R()), v)], { w: W * 0.55, taper: 1 });
    }
  };

  return { R, line, fill, erase, shape, ring, circ, dot, star4, spark, leaf, petal };
}
