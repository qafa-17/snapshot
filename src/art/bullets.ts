import { pen, type Ctx, type Pt } from './pen';

export type BulletName = 'star' | 'bolt' | 'pin' | 'bulb';

/** The "Garden" colour set. */
export const BULLET_COLOURS: Record<BulletName, string> = {
  star: '#c4506f',
  bolt: '#5b8a36',
  pin: '#8753ad',
  bulb: '#cf8414',
};

function solid(c: Ctx, points: Pt[], colour: string) {
  c.fillStyle = colour;
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.fill();
}

export function drawBullet(c: Ctx, name: BulletName, x: number, y: number) {
  const colour = BULLET_COLOURS[name];
  c.save();
  c.translate(x, y);
  const p = pen(c, name.length + 2, colour, 1.4);
  if (name === 'star') {
    const points = Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 ? 2.6 : 6.4;
      return [Math.cos(a) * r, Math.sin(a) * r];
    });
    solid(c, points, colour);
  }
  if (name === 'bolt')
    solid(
      c,
      [
        [2, -8],
        [-5, 1],
        [-0.5, 1],
        [-2.5, 8],
        [5, -2],
        [0.5, -2],
      ],
      colour,
    );
  if (name === 'pin') {
    c.rotate(0.35);
    c.fillStyle = colour;
    c.fillRect(-4.5, -8, 9, 3);
    c.fillRect(-2.6, -6, 5.2, 6);
    c.fillRect(-5.5, -1, 11, 2.8);
    p.line(
      [
        [0, 2],
        [0, 8.5],
      ],
      { w: 1.5 },
    );
  }
  if (name === 'bulb') {
    p.line(
      [
        [-2.4, 3.2],
        [-4.8, -1],
        [-4.4, -5.4],
        [0, -8],
        [4.4, -5.4],
        [4.8, -1],
        [2.4, 3.2],
      ],
      { w: 1.5 },
    );
    p.line(
      [
        [-2.4, 4.6],
        [2.4, 4.6],
      ],
      { w: 1.4 },
    );
    p.line(
      [
        [-1.6, 7],
        [1.6, 7],
      ],
      { w: 1.4 },
    );
    p.line(
      [
        [-1.6, -2],
        [0, -4],
        [1.6, -2],
      ],
      { w: 1 },
    );
  }
  c.restore();
}
