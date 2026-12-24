import { pen, TAU, type Art, type Pen, type Pt } from './pen';

/** The broken, hand-cut border that every stamp shares. */
function frame(p: Pen) {
  const x = 36,
    y = 52,
    r = 9,
    E = [
      [
        [-x + r, -y],
        [0, -y - 0.6],
        [x - r - 14, -y],
      ],
      [
        [x - r - 4, -y],
        [x - 2, -y + 2],
        [x, -y + r],
        [x, -10],
        [x, 14],
      ],
      [
        [x, 22],
        [x, y - r],
        [x - 2, y - 2],
        [x - r, y],
        [4, y],
      ],
      [
        [-4, y],
        [-x + r, y],
        [-x + 2, y - 2],
        [-x, y - r],
        [-x, 10],
      ],
      [
        [-x, 2],
        [-x, -y + r],
        [-x + 2, -y + 2],
        [-x + r - 4, -y + 1],
      ],
    ];
  E.forEach((e) => p.line(e, { w: 2.5 }));
  p.line(
    [
      [-x + 5, 30],
      [-x + 5, y - 9],
    ],
    { w: 1.1 },
  );
  p.line(
    [
      [x - 5, -y + 9],
      [x - 5, -24],
    ],
    { w: 1.1 },
  );
  p.line(
    [
      [-12, y - 5],
      [14, y - 5],
    ],
    { w: 1.1 },
  );
}

/** Flower stamps for the quote box, a different one each day. Drawn in a 100 x 130 box around 0,0. */
export const STAMPS: Art[] = [
  {
    name: 'Narcissus',
    draw(c, k) {
      const p = pen(c, 6, k, 1.7);
      frame(p);
      p.line(
        [
          [4, -14],
          [8, 14],
          [2, 50],
        ],
        { w: 2.6 },
      );
      p.leaf(0, 51, -1.95, 64, 5);
      p.leaf(3, 51, -1.2, 58, 5);
      p.leaf(-3, 51, -2.4, 36, 4, { solid: 1 });
      for (let i = 0; i < 6; i++) p.petal(2, -24, (i / 6) * TAU + 0.3, 28, 9, { sharp: 1 });
      p.shape(p.ring(2, -24, 10, 14, 0.14));
      p.circ(2, -24, 5.5, { w: 1.2 });
      for (let i = 0; i < 3; i++) p.dot(2 + Math.cos(i * 2.1) * 2.5, -24 + Math.sin(i * 2.1) * 2.5, 1.1);
    },
  },
  {
    name: 'Holly',
    draw(c, k) {
      const p = pen(c, 11, k, 1.7);
      frame(p);
      p.line(
        [
          [-4, 51],
          [2, 24],
          [0, -6],
        ],
        { w: 2.8 },
      );
      const H = (x: number, y: number, a: number, l: number, solid = false) => {
        const f = (u: number, v: number) => [
            x + Math.cos(a) * u - Math.sin(a) * v,
            y + Math.sin(a) * u + Math.cos(a) * v,
          ],
          q: Pt[] = [],
          w = l * 0.3,
          b = [
            [0.12, 0.45],
            [0.24, 1.05],
            [0.36, 0.6],
            [0.5, 1.1],
            [0.62, 0.55],
            [0.78, 0.8],
            [0.86, 0.35],
          ];
        q.push(f(0, 0));
        b.forEach(([u, v]) => q.push(f(u * l, -v * w)));
        q.push(f(l, 0));
        b.slice()
          .reverse()
          .forEach(([u, v]) => q.push(f(u * l, v * w)));
        if (solid) {
          p.fill(q);
          c.save();
          c.globalCompositeOperation = 'destination-out';
          p.line([f(l * 0.1, 0), f(l * 0.85, 0)], { w: 1.6 });
          c.restore();
        } else {
          p.shape(q);
          p.line([f(l * 0.08, 0), f(l * 0.85, 0)], { w: 1.3 });
          [0.3, 0.5, 0.68].forEach((u) => {
            p.line([f(l * u, 0), f(l * (u + 0.1), -w * 0.55)], { w: 0.9 });
            p.line([f(l * u, 0), f(l * (u + 0.1), w * 0.55)], { w: 0.9 });
          });
        }
      };
      H(0, 22, -0.35, 40, true);
      H(0, 24, -2.75, 40);
      H(0, -2, -1.05, 46);
      H(0, 0, -2.15, 46, true);
      H(2, -2, 0.25, 38);
      [
        [-6, 0],
        [6, -3],
        [1, 8],
      ].forEach(([x, y]) => {
        p.shape(p.ring(x, y, 6.4));
        p.fill(p.ring(x + 0.6, y + 0.8, 4.4));
      });
    },
  },
  {
    name: 'Poppy',
    draw(c, k) {
      const p = pen(c, 15, k, 1.7);
      frame(p);
      p.line(
        [
          [4, -10],
          [-2, 20],
          [3, 51],
        ],
        { w: 2.3 },
      );
      p.line(
        [
          [0, 40],
          [-16, 18],
          [-22, -4],
          [-15, -14],
        ],
        { w: 1.9 },
      );
      p.fill([
        [-15, -15],
        [-20, -6],
        [-15, 2],
        [-9, -5],
      ]);
      [
        [0, 36, -0.5, 24],
        [1, 44, -2.7, 22],
      ].forEach(([x, y, a, l]) => {
        for (let i = -1; i < 2; i++)
          p.leaf(x + Math.cos(a) * 8, y + Math.sin(a) * 8, a + i * 0.6, l - Math.abs(i) * 7, 3.5, {
            solid: i == 0,
          });
      });
      [
        [-0.4, 24],
        [3.5, 24],
        [1.55, 20],
        [-1.57, 27],
      ].forEach(([a, l]) => p.petal(6, -26, a, l, l * 0.72, { notch: 0.08, v: 5 }));
      p.dot(6, -26, 6);
      for (let i = 0; i < 13; i++) {
        const a = (i / 13) * TAU;
        p.dot(6 + Math.cos(a) * 10, -26 + Math.sin(a) * 10, 1.1);
      }
    },
  },
  {
    name: 'Daisies',
    draw(c, k) {
      const p = pen(c, 19, k, 1.5);
      frame(p);
      p.line(
        [
          [-8, -18],
          [-6, 16],
          [0, 51],
        ],
        { w: 2.2 },
      );
      p.line(
        [
          [17, 12],
          [12, 32],
          [2, 50],
        ],
        { w: 2.2 },
      );
      p.leaf(-5, 30, -2.6, 24, 5, { solid: 1 });
      p.leaf(9, 38, -0.3, 22, 5);
      p.leaf(-6, 6, -0.5, 18, 4, { solid: 1 });
      [
        [-8, -26, 25, 15],
        [17, 8, 18, 12],
      ].forEach(([x, y, r, n]) => {
        for (let i = 0; i < n; i++)
          p.petal(x, y, (i / n) * TAU + 0.1, r * (0.92 + p.R() * 0.14), r * 0.15, { v: 1 });
        p.dot(x, y, r * 0.3);
      });
      c.save();
      c.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 9; i++) {
        c.beginPath();
        c.arc(-8 + Math.cos(i * 2.4) * i * 0.62, -26 + Math.sin(i * 2.4) * i * 0.62, 0.7, 0, 7);
        c.fill();
      }
      c.restore();
    },
  },
  {
    name: 'Lily of the valley',
    draw(c, k) {
      const p = pen(c, 25, k, 1.6);
      frame(p);
      p.leaf(-4, 52, -1.93, 86, 13);
      p.leaf(2, 52, -1.38, 60, 10, { solid: 1 });
      c.save();
      c.globalCompositeOperation = 'destination-out';
      p.line(
        [
          [4, 46],
          [12, 2],
        ],
        { w: 1.8 },
      );
      c.restore();
      const st = [
        [-2, 51],
        [-3, 10],
        [2, -28],
        [16, -48],
        [30, -50],
      ];
      c.save();
      c.globalCompositeOperation = 'destination-out';
      p.line(st, { w: 7 });
      c.restore();
      p.line(st, { w: 2.2 });
      [
        [-3, 2, -15, 8],
        [-1, -14, 17, -8],
        [2, -28, -13, -20],
        [8, -40, 25, -28],
        [18, -49, 38, -42],
      ].forEach(([a, b, x, y], i) => {
        p.line(
          [
            [a, b],
            [(a + x) / 2, b - 5],
            [x, y],
          ],
          { w: 1.3 },
        );
        const s = 1.25 - i * 0.12;
        p.shape([
          [x, y],
          [x + 6 * s, y + 3 * s],
          [x + 7 * s, y + 10 * s],
          [x + 10 * s, y + 14 * s],
          [x + 4 * s, y + 12.5 * s],
          [x, y + 15 * s],
          [x - 4 * s, y + 12.5 * s],
          [x - 10 * s, y + 14 * s],
          [x - 7 * s, y + 10 * s],
          [x - 6 * s, y + 3 * s],
        ]);
        p.dot(x, y + 17 * s, 1.2);
      });
    },
  },
  {
    name: 'Water lily',
    draw(c, k) {
      const p = pen(c, 33, k, 1.7);
      frame(p);
      p.fill([
        [-34, 22],
        [-20, 15],
        [10, 15],
        [36, 20],
        [30, 29],
        [0, 33],
        [-26, 30],
      ]);
      c.save();
      c.globalCompositeOperation = 'destination-out';
      [-20, -7, 7, 21].forEach((x) =>
        p.line(
          [
            [x * 0.3, 18],
            [x, 28],
          ],
          { w: 1.1 },
        ),
      );
      c.restore();
      [
        [-0.25, 34],
        [-2.89, 34],
        [-0.6, 35],
        [-2.54, 35],
        [-0.98, 38],
        [-2.16, 38],
        [-1.57, 42],
      ].forEach(([a, l]) => p.petal(0, 18, a, l, 8.5, { sharp: 1 }));
      [
        [-0.9, 24],
        [-2.24, 24],
        [-1.57, 27],
      ].forEach(([a, l]) => p.petal(0, 19, a, l, 7, { sharp: 1, v: 1 }));
      p.line(
        [
          [-28, 39],
          [-10, 37],
          [8, 40],
          [24, 38],
        ],
        { w: 1.5 },
      );
      p.line(
        [
          [-14, 45],
          [4, 43],
          [16, 45],
        ],
        { w: 1.2 },
      );
      p.petal(-19, -30, -1.2, 18, 5, { sharp: 1 });
      p.line(
        [
          [-19, -30],
          [-23, -12],
          [-20, 2],
        ],
        { w: 1.8 },
      );
      p.star4(20, -36, 7, 1);
      p.spark(-2, -38, 4);
    },
  },
  {
    name: 'Tulip',
    draw(c, k) {
      const p = pen(c, 111, k, 1.7);
      frame(p);
      p.line(
        [
          [3, -6],
          [5, 20],
          [1, 51],
        ],
        { w: 2.8 },
      );
      p.leaf(1, 51, -2.1, 62, 8);
      p.leaf(3, 51, -1.05, 52, 8, { solid: true });
      p.shape([
        [-16, -38],
        [-19, -20],
        [-10, -6],
        [4, -3],
        [17, -7],
        [24, -20],
        [22, -38],
        [12, -28],
        [8, -34],
      ]);
      p.shape([
        [2, -46],
        [-8, -30],
        [-7, -12],
        [3, -4],
        [13, -12],
        [13, -30],
      ]);
      p.line(
        [
          [3, -40],
          [2, -24],
          [3, -11],
        ],
        { w: 1 },
      );
      p.line(
        [
          [-13, -28],
          [-12, -18],
          [-8, -11],
        ],
        { w: 1 },
      );
      p.line(
        [
          [18, -28],
          [18, -18],
          [14, -11],
        ],
        { w: 1 },
      );
    },
  },
  {
    name: 'Rose',
    draw(c, k) {
      const p = pen(c, 113, k, 1.7);
      frame(p);
      p.line(
        [
          [2, 0],
          [-3, 24],
          [2, 51],
        ],
        { w: 2.7 },
      );
      p.leaf(-2, 26, -2.7, 28, 7);
      p.leaf(-1, 36, -0.45, 30, 7, { solid: true });
      p.leaf(1, 14, -0.6, 20, 5);
      p.line(
        [
          [-3, 20],
          [-8, 17],
        ],
        { w: 1.8 },
      );
      p.line(
        [
          [-1, 42],
          [-6, 40],
        ],
        { w: 1.8 },
      );
      p.shape([
        [-26, -20],
        [-24, -4],
        [-6, 6],
        [14, 5],
        [28, -6],
        [29, -22],
        [20, -30],
        [-16, -32],
      ]);
      p.shape([
        [-22, -34],
        [-26, -16],
        [-12, -3],
        [2, -1],
        [-4, -14],
        [-6, -30],
      ]);
      p.shape([
        [26, -34],
        [29, -16],
        [16, -3],
        [2, -1],
        [10, -14],
        [12, -30],
      ]);
      p.shape([
        [-16, -36],
        [-10, -14],
        [3, -9],
        [16, -15],
        [20, -36],
        [10, -45],
        [-8, -45],
      ]);
      const q: Pt[] = [];
      for (let i = 0; i < 20; i++) {
        const a = i * 0.62;
        q.push([3 + Math.cos(a) * (1 + i * 0.62), -30 + Math.sin(a) * (1 + i * 0.55)]);
      }
      p.line(q, { w: 1.6 });
    },
  },
  {
    name: 'Cherry blossom',
    draw(c, k) {
      const p = pen(c, 117, k, 1.5);
      frame(p);
      p.line(
        [
          [-34, 46],
          [-14, 24],
          [2, 2],
          [14, -22],
          [33, -44],
        ],
        { w: 4 },
      );
      p.line(
        [
          [-8, 16],
          [-20, 2],
          [-22, -14],
        ],
        { w: 2.2 },
      );
      p.line(
        [
          [6, -6],
          [20, 2],
          [26, 16],
        ],
        { w: 2 },
      );
      const B = (x: number, y: number, r: number, t: number) => {
        for (let i = 0; i < 5; i++) p.petal(x, y, (i / 5) * TAU + t, r, r * 0.42, { notch: 0.16, v: 1 });
        p.dot(x, y, r * 0.14);
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU + t + 0.63;
          p.line(
            [
              [x, y],
              [x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4],
            ],
            { w: 0.9 },
          );
          p.dot(x + Math.cos(a) * r * 0.44, y + Math.sin(a) * r * 0.44, 1);
        }
      };
      B(-20, -22, 17, 0.2);
      B(17, -14, 15, 0.9);
      B(22, 22, 14, 0.4);
      B(-13, 28, 12, 0.1);
      p.dot(6, -34, 3.6);
      p.dot(-30, 10, 3);
    },
  },
  {
    name: 'Lavender',
    draw(c, k) {
      const p = pen(c, 119, k, 1.5);
      frame(p);
      [
        [-18, -34, -2],
        [2, -46, 1],
        [20, -32, 5],
      ].forEach(([x, y, b], j) => {
        p.line(
          [
            [b, 51],
            [x * 0.7, 16],
            [x, y + 6],
          ],
          { w: 1.8 },
        );
        for (let i = 0; i < 8; i++) {
          const yy = y + i * 6,
            xx = x + (x * 0.7 - x) * ((i * 6) / 50),
            z = 4 + Math.min(i, 4) * 0.7;
          [-1, 1].forEach((d) =>
            p.leaf(xx, yy + 4, -1.57 + d * 0.85, z + 4, 2.6, { solid: (i + j) % 2 === 0, vein: 0 }),
          );
        }
        p.leaf(x, y + 2, -1.57, 9, 2.8, { solid: true });
      });
      p.leaf(-3, 40, -2.5, 24, 2.6, { solid: true });
      p.leaf(6, 42, -0.6, 24, 2.6, { solid: true });
      p.line(
        [
          [-8, 38],
          [2, 41],
          [11, 38],
        ],
        { w: 2.4 },
      );
    },
  },
  {
    name: 'Snowdrop',
    draw(c, k) {
      const p = pen(c, 127, k, 1.7);
      frame(p);
      p.leaf(-6, 51, -1.75, 70, 4.5, { solid: true });
      p.leaf(-1, 51, -1.35, 52, 4.5);
      p.leaf(-9, 51, -2.1, 40, 4);
      p.line(
        [
          [-3, 51],
          [-2, 4],
          [2, -32],
          [12, -44],
          [21, -34],
        ],
        { w: 2.2 },
      );
      p.line(
        [
          [4, -36],
          [2, -46],
          [10, -50],
        ],
        { w: 1.8 },
      );
      p.fill([
        [17, -35],
        [25, -35],
        [26, -27],
        [16, -27],
      ]);
      p.petal(21, -28, 2.15, 34, 8, { sharp: true });
      p.petal(21, -28, 0.98, 34, 8, { sharp: true });
      p.petal(21, -28, 1.57, 36, 9, { sharp: true, v: 3 });
      p.line(
        [
          [2, 20],
          [12, 8],
          [17, 14],
        ],
        { w: 1.8 },
      );
      p.petal(17, 13, 1.5, 22, 5.5, { sharp: true });
      p.star4(-20, -32, 6, true);
      p.spark(-14, -10, 4);
    },
  },
  {
    name: 'Chrysanthemum',
    draw(c, k) {
      const p = pen(c, 131, k, 1.4);
      frame(p);
      p.line(
        [
          [1, -8],
          [4, 20],
          [0, 51],
        ],
        { w: 2.6 },
      );
      [
        [3, 24, -0.5, 26],
        [2, 34, -2.7, 26],
      ].forEach(([x, y, a, l]) => {
        for (let i = -1; i < 2; i++)
          p.leaf(x + Math.cos(a) * 6, y + Math.sin(a) * 6, a + i * 0.55, l - Math.abs(i) * 8, 4, {
            solid: i !== 0,
          });
      });
      [
        [20, 32],
        [16, 26],
        [13, 19],
        [9, 12],
      ].forEach(([n, r], j) => {
        for (let i = 0; i < n; i++) p.petal(1, -18, ((i + j * 0.5) / n) * TAU, r, r * 0.12, { v: 0 });
      });
      p.dot(1, -18, 3);
    },
  },
  {
    name: 'Morning glory',
    draw(c, k) {
      const p = pen(c, 137, k, 1.6);
      frame(p);
      p.line(
        [
          [-20, 51],
          [-26, 30],
          [-6, 16],
          [-14, -4],
          [-30, -14],
          [-24, -40],
          [-6, -46],
        ],
        { w: 2 },
      );
      p.line(
        [
          [-6, -46],
          [2, -50],
          [4, -43],
          [-1, -42],
        ],
        { w: 1.4 },
      );
      p.shape(p.ring(8, -18, 25, 10, 0.05));
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU - 0.3;
        p.fill([
          [8 + Math.cos(a - 0.16) * 5, -18 + Math.sin(a - 0.16) * 5],
          [8 + Math.cos(a) * 23, -18 + Math.sin(a) * 23],
          [8 + Math.cos(a + 0.16) * 5, -18 + Math.sin(a + 0.16) * 5],
        ]);
      }
      p.shape(p.ring(8, -18, 6));
      p.dot(8, -18, 2);
      const H = (x: number, y: number, s: number, f = false) => {
        const q = [
          [x, y],
          [x - 12 * s, y - 9 * s],
          [x - 16 * s, y + 3 * s],
          [x - 3 * s, y + 20 * s],
          [x + 12 * s, y + 6 * s],
          [x + 11 * s, y - 8 * s],
        ];
        if (f) p.fill(q);
        else {
          p.shape(q);
          p.line(
            [
              [x, y + 2],
              [x - 2 * s, y + 15 * s],
            ],
            { w: 1 },
          );
          p.line(
            [
              [x - 1 * s, y + 6 * s],
              [x - 9 * s, y + 3 * s],
            ],
            { w: 0.9 },
          );
          p.line(
            [
              [x - 1 * s, y + 6 * s],
              [x + 7 * s, y + 3 * s],
            ],
            { w: 0.9 },
          );
        }
      };
      H(14, 24, 1.15);
      H(-20, 8, 0.75, true);
    },
  },
  {
    name: 'Thistle',
    draw(c, k) {
      const p = pen(c, 139, k, 1.5);
      frame(p);
      p.line(
        [
          [2, 8],
          [0, 30],
          [2, 51],
        ],
        { w: 2.8 },
      );
      for (let i = -7; i <= 7; i++) {
        const a = -1.57 + i * 0.115;
        p.line(
          [
            [2 + i * 1.3, -16],
            [2 + Math.cos(a) * 22, -14 + Math.sin(a) * 20],
            [2 + Math.cos(a) * (33 - Math.abs(i) * 0.9), -14 + Math.sin(a) * (33 - Math.abs(i) * 0.9)],
          ],
          { w: 2.1, taper: 1 },
        );
      }
      p.shape([
        [-12, -16],
        [-16, -3],
        [-8, 8],
        [2, 11],
        [12, 8],
        [20, -3],
        [16, -16],
        [2, -13],
      ]);
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < 4 - (r % 2); i++) {
          const x = -9 + i * 7.4 + (r % 2) * 3.7,
            y = -10 + r * 5;
          p.line(
            [
              [x - 3, y],
              [x, y + 3.6],
              [x + 3, y],
            ],
            { w: 1.2 },
          );
        }
      [
        [1, 34, -2.55, 34],
        [2, 42, -0.55, 32],
      ].forEach(([x, y, a, l], j) => {
        const q = [[x, y]],
          e: Pt[] = [];
        for (let i = 1; i < 7; i++) {
          const u = (i / 7) * l,
            v = i % 2 ? 7 : 2.4;
          q.push([x + Math.cos(a) * u - Math.sin(a) * -v, y + Math.sin(a) * u + Math.cos(a) * -v]);
          e.unshift([x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v]);
        }
        q.push([x + Math.cos(a) * l, y + Math.sin(a) * l], ...e);
        if (j) p.fill(q);
        else {
          p.shape(q);
          p.line(
            [
              [x, y],
              [x + Math.cos(a) * l * 0.8, y + Math.sin(a) * l * 0.8],
            ],
            { w: 1 },
          );
        }
      });
    },
  },
];
