import { pen, random, TAU, type Ctx, type Pt } from './pen';

/** A full-screen background. It draws itself to fill any width and height. */
export interface Background {
  name: string;
  /** Base colour, also used for the phone's status bar. */
  base: string;
  draw?(g: Ctx, w: number, h: number): void;
}

const disc = (g: Ctx, x: number, y: number, r: number) => {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
};

/** Paper grain: tiny flecks of light and dark. */
function grain(g: Ctx, w: number, h: number, light: string, dark: string, seed = 5) {
  const R = random(seed);
  g.save();
  for (let i = (w * h) / 45; i > 0; i--) {
    g.globalAlpha = 0.05 + R() * 0.1;
    g.fillStyle = R() < 0.5 ? light : dark;
    g.fillRect(R() * w, R() * h, 0.6 + R() * 1.6, 0.6 + R() * 0.8);
  }
  g.restore();
}

/** A soft blob with a slightly uneven edge, like cut paper. */
function cutout(g: Ctx, points: Pt[]) {
  const n = points.length;
  const mid = (a: Pt, b: Pt) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  g.beginPath();
  const start = mid(points[n - 1], points[0]);
  g.moveTo(start[0], start[1]);
  points.forEach((p, i) => {
    const m = mid(p, points[(i + 1) % n]);
    g.quadraticCurveTo(p[0], p[1], m[0], m[1]);
  });
  g.fill();
}

interface FishLook {
  alpha?: number;
  fat?: number;
  line: string;
  flow?: number;
  tail?: number;
}

function fish(g: Ctx, x: number, y: number, a: number, L: number, colour: string, o: FishLook) {
  const h = L * (o.fat ?? 0.13);
  const alpha = o.alpha ?? 1;
  const t = o.flow ?? 1;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.globalAlpha = alpha;
  g.fillStyle = colour;
  g.beginPath();
  g.moveTo(L * 0.5, 0);
  g.bezierCurveTo(L * 0.36, -h * 1.15, -L * 0.05, -h * 1.25, -L * 0.36, -h * 0.16);
  g.lineTo(-L * 0.36, h * 0.16);
  g.bezierCurveTo(-L * 0.05, h * 1.2, L * 0.36, h * 1.1, L * 0.5, 0);
  g.fill();
  // tail and fins
  g.globalAlpha = alpha * (o.tail ?? 0.85);
  g.beginPath();
  g.moveTo(-L * 0.33, 0);
  g.quadraticCurveTo(-L * 0.42, -h * 0.5, -L * (0.5 + 0.14 * t), -h * 1.15);
  g.quadraticCurveTo(-L * (0.44 + 0.04 * t), -h * 0.1, -L * (0.5 + 0.12 * t), h * 0.95);
  g.quadraticCurveTo(-L * 0.42, h * 0.4, -L * 0.33, 0);
  g.fill();
  g.beginPath();
  g.moveTo(L * 0.12, -h * 0.85);
  g.quadraticCurveTo(-L * 0.02, -h * 1.75, -L * 0.14, -h * 1.5);
  g.lineTo(-L * 0.08, -h * 0.75);
  g.fill();
  g.beginPath();
  g.moveTo(L * 0.17, h * 0.6);
  g.quadraticCurveTo(L * 0.08, h * 1.55, -L * 0.02, h * 1.5);
  g.lineTo(L * 0.07, h * 0.65);
  g.fill();
  // scales, gill and eye
  g.globalAlpha = alpha * 0.5;
  g.strokeStyle = o.line;
  g.lineWidth = Math.max(0.7, L * 0.009);
  for (let i = 0; i < 5; i++)
    for (let k = -1; k < 2; k++) {
      g.beginPath();
      g.arc(L * (0.17 - i * 0.085), k * h * 0.42 * (1 - i * 0.13), h * 0.24, -1.1, 1.1);
      g.stroke();
    }
  g.beginPath();
  g.arc(L * 0.27, 0, h * 0.62, 2.3, 3.98);
  g.stroke();
  g.globalAlpha = alpha * 0.9;
  g.fillStyle = o.line;
  disc(g, L * 0.39, -h * 0.2, Math.max(1, L * 0.013));
  g.restore();
}

/** One new background each week. The first is the plain one Qafa picked. */
export const BACKGROUNDS: Background[] = [
  { name: 'Deep plum', base: '#33284f' },
  {
    name: 'Marigold halftone',
    base: '#f3b81f',
    draw(g, w, h) {
      g.fillStyle = '#5b3a06';
      const s = 7;
      for (let j = 0, y = 0; y < h + s; j++, y += s * 0.5)
        for (let x = (j % 2) * (s / 2); x < w + s; x += s) {
          const v =
            Math.sin(x / 97 + y / 160) + Math.sin(y / 71 - x / 210 + 2) + 0.7 * Math.sin(x / 39 + y / 53);
          disc(g, x, y, Math.max(0.35, 0.95 + v * 0.42));
        }
    },
  },
  {
    name: 'Ink check',
    base: '#ece0c8',
    draw(g, w, h) {
      const R = random(7);
      const s = 66;
      const j = () => (R() - 0.5) * 4;
      g.fillStyle = '#1d355c';
      for (let y = -s / 2, r = 0; y < h; y += s, r++)
        for (let x = -s / 2 + (r % 2) * s; x < w; x += s * 2) {
          g.beginPath();
          g.moveTo(x + j(), y + j());
          g.lineTo(x + s / 2, y + j());
          g.lineTo(x + s + j(), y + j());
          g.lineTo(x + s + j(), y + s + j());
          g.lineTo(x + s / 2, y + s + j());
          g.lineTo(x + j(), y + s + j());
          g.fill();
        }
      grain(g, w, h, '#ffffff', '#7a6a4a');
    },
  },
  {
    name: 'Quiet shoal',
    base: '#122c50',
    draw(g, w, h) {
      const R = random(91);
      const colours = ['#1b4068', '#1f4c74', '#254a7a', '#1c5672'];
      const gap = 74;
      for (let y = -20, k = 0; y < h + 50; y += 46, k++)
        for (let x = -30 + ((k % 2) * gap) / 2; x < w + 60; x += gap) {
          const X = x + (R() - 0.5) * 22;
          const Y = y + (R() - 0.5) * 16;
          const a = -0.55 + Math.sin(X / 190 + Y / 260) * 0.55;
          if (R() < 0.1) continue;
          fish(g, X, Y, a, 46 + R() * 30, colours[Math.floor(R() * 4)], { line: '#4c7ba3', fat: 0.15 });
        }
    },
  },
  {
    name: 'Notebook lines',
    base: '#fbf3df',
    draw(g, w, h) {
      const R = random(12);
      g.strokeStyle = '#6f86cf';
      for (let y = 26; y < h; y += 31) {
        const [a, b, c] = [R() * 9, R() * 9, 0.9 + R() * 0.8];
        g.lineWidth = c;
        g.beginPath();
        for (let x = -4; x <= w + 8; x += 8)
          g.lineTo(x, y + Math.sin(x / 83 + a) * 1.9 + Math.sin(x / 31 + b) * 0.8);
        g.stroke();
      }
      grain(g, w, h, '#ffffff', '#c9b27c');
    },
  },
  {
    name: 'Goldfish drift',
    base: '#10244a',
    draw(g, w, h) {
      const R = random(91);
      g.fillStyle = '#1c4a72';
      g.beginPath();
      for (let x = -14; x <= w + 28; x += 14)
        g.lineTo(x, h * (0.16 + (0.5 * x) / w) + Math.sin(x / 70) * 22 + Math.sin(x / 23) * 4);
      for (let x = w + 28; x >= -28; x -= 14)
        g.lineTo(x, h * (0.42 + (0.46 * x) / w) + Math.sin(x / 82 + 1) * 26 + Math.sin(x / 19) * 4);
      g.fill();
      grain(g, w, h, '#5f9bc4', '#050d20');
      const n = Math.round((w * h) / 26000) + 5;
      for (let i = 0; i < n; i++)
        fish(
          g,
          ((i * 0.618 + 0.13) % 1) * w,
          ((i + 0.5) / n) * h,
          0.5 + Math.sin(i * 1.9) * 0.35 + (i % 4 === 0 ? Math.PI : 0),
          52 + R() * 42,
          ['#ee5a34', '#d9452c', '#f27a3e'][i % 3],
          { alpha: [0.95, 0.45, 0.8][i % 3], line: '#ffd0a8', flow: 1.7, tail: 0.5, fat: 0.14 },
        );
    },
  },
  {
    name: 'Paper suns',
    base: '#fbf1cf',
    draw(g, w, h) {
      const R = random(23);
      const u = Math.min(w, 620);
      const sun = (x: number, y: number, r: number, rays: number, turn: number) => {
        g.fillStyle = '#f0c22e';
        cutout(
          g,
          Array.from({ length: 14 }, (_, i) => {
            const k = r * (0.97 + R() * 0.07);
            return [x + Math.cos((i / 14) * TAU) * k, y + Math.sin((i / 14) * TAU) * k];
          }),
        );
        for (let i = 0; i < rays; i++) {
          g.save();
          g.translate(x, y);
          g.rotate((i / rays) * TAU + turn);
          const [a, b, t] = [r * 1.22, r * (1.75 + R() * 0.25), r * (0.12 + R() * 0.04)];
          cutout(g, [
            [a, -t * 0.7],
            [(a + b) / 2, -t * (0.9 + R() * 0.5)],
            [b, -t],
            [b + t * 0.5, t * 0.3],
            [b - t, t],
            [(a + b) / 2, t * (0.8 + R() * 0.4)],
            [a, t * 0.8],
            [a - t * 0.4, 0],
          ]);
          g.restore();
        }
      };
      sun(w * 0.02, h * 0.1, u * 0.24, 13, 0.1);
      sun(w * 0.98, h * 0.44, u * 0.2, 12, 0.3);
      sun(w * 0.06, h * 0.84, u * 0.22, 13, 0.2);
      if (w > 700) {
        sun(w * 0.42, h * 0.95, u * 0.17, 12, 0);
        sun(w * 0.68, h * 0.02, u * 0.18, 12, 0.2);
      }
      grain(g, w, h, '#fffbe8', '#c89a2a');
    },
  },
  {
    name: 'Starry navy',
    base: '#27406c',
    draw(g, w, h) {
      const R = random(31);
      const star = (x: number, y: number, r: number) => {
        const t = R() * TAU;
        g.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = t + (i * Math.PI) / 5;
          const k = i % 2 ? r * 0.42 : r;
          g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
        }
        g.fill();
      };
      grain(g, w, h, '#5a77a8', '#101f3d');
      g.fillStyle = '#e6dcc0';
      const s = 62;
      for (let y = s / 2, k = 0; y < h + s; y += s, k++)
        for (let x = (k % 2) * (s / 2); x < w + s; x += s) {
          g.globalAlpha = 0.55 + R() * 0.4;
          star(x + (R() - 0.5) * 34, y + (R() - 0.5) * 34, R() < 0.35 ? 8 + R() * 3 : 3 + R() * 3);
        }
      for (let i = (w * h) / 1500; i > 0; i--) {
        g.globalAlpha = 0.3 + R() * 0.4;
        disc(g, R() * w, R() * h, 0.5 + R() * 0.7);
      }
      g.globalAlpha = 1;
    },
  },
  {
    name: 'Cherry stripe',
    base: '#c79a97',
    draw(g, w, h) {
      const R = random(41);
      g.fillStyle = '#5f1220';
      for (let x = 14; x < w + 20; x += 54) {
        const a = R() * 9;
        g.beginPath();
        for (let y = -6; y <= h + 6; y += 9) g.lineTo(x + Math.sin(y / 47 + a) * 0.9 + (R() - 0.5) * 0.9, y);
        for (let y = h + 6; y >= -6; y -= 9)
          g.lineTo(x + 26 + Math.sin(y / 61 + a) * 0.9 + (R() - 0.5) * 0.9, y);
        g.fill();
      }
      grain(g, w, h, '#f0c9c4', '#2a0509');
    },
  },
  {
    name: 'Citrus slices',
    base: '#d9620f',
    draw(g, w, h) {
      const R = random(47);
      const slice = (x: number, y: number, r: number, rind: string, flesh: string, pith: string) => {
        g.save();
        g.translate(x, y);
        g.rotate(R() * TAU);
        g.fillStyle = rind;
        disc(g, 0, 0, r);
        g.fillStyle = pith;
        disc(g, 0, 0, r * 0.93);
        for (let i = 0; i < 9; i++) {
          g.save();
          g.rotate((i / 9) * TAU);
          g.fillStyle = flesh;
          cutout(g, [
            [r * 0.1, 0],
            [r * 0.45, -r * 0.2],
            [r * 0.84, -r * 0.31],
            [r * 0.9, 0],
            [r * 0.84, r * 0.31],
            [r * 0.45, r * 0.2],
          ]);
          g.strokeStyle = pith;
          g.globalAlpha = 0.55;
          g.lineWidth = r * 0.014;
          g.lineCap = 'round';
          for (let k = -1; k < 2; k++) {
            g.beginPath();
            g.moveTo(r * (0.5 + R() * 0.12), k * r * 0.1);
            g.lineTo(r * (0.68 + R() * 0.1), k * r * 0.14);
            g.stroke();
          }
          g.restore();
        }
        g.restore();
      };
      const s = 178;
      for (let y = 20, k = 0; y < h + s; y += s * 0.82, k++)
        for (let x = (k % 2) * (s / 2); x < w + s; x += s) {
          const light = (k + Math.round(x / s)) % 2;
          slice(x, y, s * 0.46, light ? '#f6a821' : '#f07a14', light ? '#fbbd3c' : '#f58a1f', '#ffe9c2');
        }
      grain(g, w, h, '#ffe0a8', '#7a2f00');
    },
  },
  {
    name: 'Gold-flecked blue',
    base: '#8fb0c2',
    draw(g, w, h) {
      grain(g, w, h, '#c3d8e2', '#56788c');
      const R = random(53);
      for (let i = (w * h) / 1900; i > 0; i--) {
        g.fillStyle = R() < 0.7 ? '#f0cf62' : '#fff0b0';
        g.globalAlpha = 0.6 + R() * 0.4;
        g.save();
        g.translate(R() * w, R() * h);
        g.rotate(R() * TAU);
        const z = 0.8 + R() * R() * 3;
        g.fillRect(-z, -z * 0.5, z * 2, z);
        g.restore();
      }
      g.globalAlpha = 1;
    },
  },
  {
    name: 'Posy stripe',
    base: '#fffaf0',
    draw(g, w, h) {
      const p = pen(g, 59, '#4f7f9b', 1.3);
      const R = p.R;
      const band = (x: number, width: number, colour: string) => {
        g.fillStyle = colour;
        g.beginPath();
        for (let y = -6; y <= h + 6; y += 7) g.lineTo(x + Math.sin(y / 9) * 1.3, y);
        for (let y = h + 6; y >= -6; y -= 7) g.lineTo(x + width + Math.sin(y / 9 + 2) * 1.3, y);
        g.fill();
      };
      const flower = (x: number, y: number, r: number, colour: string) => {
        const t = R() * TAU;
        g.fillStyle = colour;
        for (let i = 0; i < 5; i++) {
          g.save();
          g.translate(x, y);
          g.rotate(t + (i / 5) * TAU);
          g.beginPath();
          g.ellipse(r * 0.62, 0, r * 0.45, r * 0.27, 0, 0, TAU);
          g.fill();
          g.restore();
        }
        g.fillStyle = '#c8741c';
        disc(g, x, y, r * 0.2);
      };
      for (let x = -18, i = 0; x < w + 60; x += 92, i++) {
        const blue = i % 2;
        band(x, 26, blue ? '#b5d6e6' : '#f6df9c');
        g.fillStyle = '#ffffff';
        for (let y = 8; y < h; y += 14) disc(g, x + 13, y, 1.9);
        for (let y = 14; y < h + 20; y += 31) {
          const X = x + 59 + Math.sin(y / 31) * 7;
          p.leaf(X + 9, y + 9, 0.5 + R() * 0.5, 9, 2.4, { solid: true });
          p.leaf(X - 9, y + 7, 2.4 + R() * 0.5, 9, 2.4, { solid: true });
          flower(X, y, 10 + R() * 3, blue ? '#efbd35' : '#e59a2c');
          flower(X + (R() < 0.5 ? 13 : -13), y + 17, 5, '#f4d265');
        }
      }
    },
  },
  {
    name: 'Peach haze',
    base: '#f0cf94',
    draw(g, w, h) {
      const glow = (x: number, y: number, r: number, colour: string) => {
        const f = g.createRadialGradient(x, y, 0, x, y, r);
        f.addColorStop(0, colour);
        f.addColorStop(1, `${colour.slice(0, 7)}00`);
        g.fillStyle = f;
        g.fillRect(0, 0, w, h);
      };
      const u = Math.max(w, h);
      glow(w * 0.95, h * 0.3, u * 0.42, '#e8896c');
      glow(w * 0.05, h * 0.72, u * 0.46, '#e9916f');
      glow(w * 0.3, h * 0.05, u * 0.3, '#fbe6b8');
      grain(g, w, h, '#fff3d6', '#b0713f');
    },
  },
  {
    name: 'Watermelon',
    base: '#f8c9c4',
    draw(g, w, h) {
      const R = random(67);
      const slice = (x: number, y: number, r: number, a: number) => {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        [
          ['#3f8a4e', 1],
          ['#d9ecc0', 0.92],
          ['#fff4e2', 0.87],
          ['#e8414c', 0.81],
        ].forEach(([colour, k]) => {
          g.fillStyle = colour as string;
          g.beginPath();
          g.arc(0, 0, r * (k as number), 0, Math.PI);
          g.fill();
        });
        g.fillStyle = '#f2646b';
        for (let i = 0; i < 9; i++) {
          const [t, d] = [0.25 + R() * 2.6, r * (0.12 + R() * 0.55)];
          g.beginPath();
          g.ellipse(Math.cos(t) * d, Math.sin(t) * d, r * 0.07, r * 0.035, t, 0, TAU);
          g.fill();
        }
        g.fillStyle = '#3a1218';
        for (let i = 0; i < 7; i++) {
          const t = 0.32 + i * 0.41;
          const d = r * (i % 2 ? 0.42 : 0.62);
          g.beginPath();
          g.ellipse(Math.cos(t) * d, Math.sin(t) * d, r * 0.045, r * 0.024, t, 0, TAU);
          g.fill();
        }
        g.restore();
      };
      const s = 150;
      for (let y = 10, k = 0; y < h + s; y += s * 0.86, k++)
        for (let x = (k % 2) * (s / 2) - 10; x < w + s; x += s)
          slice(x, y, s * (0.4 + R() * 0.07), (k % 2 ? 2.6 : -0.4) + (R() - 0.5) * 0.9);
      grain(g, w, h, '#fff0ec', '#8a2d35');
    },
  },
  {
    name: 'Lemon stripe',
    base: '#fdf9ec',
    draw(g, w, h) {
      const R = random(71);
      for (let y = 6; y < h + 50; y += 62) {
        g.fillStyle = '#f8dd8c';
        const [a, b] = [R() * 9, R() * 9];
        g.beginPath();
        for (let x = -8; x <= w + 8; x += 10) g.lineTo(x, y + Math.sin(x / 90 + a) * 1.8 + R() * 0.8);
        for (let x = w + 8; x >= -8; x -= 10) g.lineTo(x, y + 26 + Math.sin(x / 74 + b) * 1.8 + R() * 0.8);
        g.fill();
        g.strokeStyle = '#8fb3cf';
        [38, 49].forEach((d) => {
          g.lineWidth = 1.6 + R() * 0.8;
          g.beginPath();
          for (let x = -8; x <= w + 8; x += 10) g.lineTo(x, y + d + Math.sin(x / 101 + a + d) * 1.5);
          g.stroke();
        });
      }
      grain(g, w, h, '#ffffff', '#d5b566');
    },
  },
  {
    name: 'Halftone clouds',
    base: '#1f3a68',
    draw(g, w, h) {
      const R = random(83);
      const u = Math.max(260, Math.min(w, 560));
      const puffs: { x: number; y: number; r: number }[] = [];
      const cloud = (cx: number, cy: number, z: number) => {
        for (let i = 0; i < 17; i++) {
          const t = i / 16 - 0.5;
          const lift = Math.cos(t * Math.PI) * z * (0.25 + R() * 0.45);
          puffs.push({
            x: cx + t * z * 1.7,
            y: cy - lift,
            r: z * (0.16 + 0.17 * Math.cos(t * Math.PI) + R() * 0.07),
          });
        }
      };
      const columns = Math.max(1, Math.round(w / 520));
      for (let c = 0; c < columns; c++) {
        const x = ((c + 0.5) / columns) * w;
        cloud(x + u * 0.28, h * 0.24, u * 0.4);
        cloud(x - u * 0.3, h * 0.55, u * 0.46);
        cloud(x + u * 0.22, h * 0.86, u * 0.52);
      }
      g.fillStyle = '#f3ecd0';
      const s = 4.6;
      for (let j = 0, y = 0; y < h + s; j++, y += s * 0.5)
        for (let x = (j % 2) * (s / 2); x < w + s; x += s) {
          let v = 0.05 + 0.05 * Math.sin(y / 60 + Math.sin(x / 90));
          for (const p of puffs) {
            const dx = (x - p.x) / p.r;
            const dy = (y - p.y) / p.r;
            const d = dx * dx + dy * dy;
            if (d < 1) v = Math.max(v, (1 - d) ** 0.35 * (0.62 - 0.36 * dy - 0.24 * dx));
          }
          const r = Math.min(1, v) * s * 0.42;
          if (r > 0.25) disc(g, x, y, r);
        }
    },
  },
];

export function drawBackground(canvas: HTMLCanvasElement, bg: Background, w: number, h: number) {
  const scale = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const g = canvas.getContext('2d');
  if (!g) return;
  g.scale(scale, scale);
  g.fillStyle = bg.base;
  g.fillRect(0, 0, w, h);
  bg.draw?.(g, w, h);
}
