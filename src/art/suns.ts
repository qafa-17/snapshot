import { pen, TAU, type Art, type Pt } from './pen';

/** Printed at the very top, a different one each day. Drawn in a 100 x 100 box around 0,0. */
export const SUNS: Art[] = [
  {
    name: 'Lazy spiral',
    draw(c, k) {
      const p = pen(c, 3, k, 2.6),
        q: Pt[] = [];
      for (let i = 0; i < 30; i++) {
        const a = i * 0.52;
        q.push([Math.cos(a) * (2 + i * 0.58), Math.sin(a) * (2 + i * 0.58)]);
      }
      p.line(q);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU,
          r = i % 2 ? 37 : 44;
        p.line(
          [
            [Math.cos(a) * 25, Math.sin(a) * 25],
            [Math.cos(a) * r, Math.sin(a) * r],
          ],
          { w: 3.2, taper: 2 },
        );
      }
    },
  },
  {
    name: 'Sleepy face',
    draw(c, k) {
      const p = pen(c, 5, k, 2);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU + 0.13;
        i % 2
          ? p.leaf(Math.cos(a) * 25, Math.sin(a) * 25, a, 20, 4.5, { solid: 1 })
          : p.line(
              [0, 1, 2, 3, 4].map((j) => [
                Math.cos(a) * (26 + j * 5) - Math.sin(a) * Math.sin(j * 1.7) * 3,
                Math.sin(a) * (26 + j * 5) + Math.cos(a) * Math.sin(j * 1.7) * 3,
              ]),
              { w: 2.2 },
            );
      }
      p.circ(0, 0, 22, { w: 2.4 });
      p.line([
        [-12, -3],
        [-8, 1],
        [-4, -3],
      ]);
      p.line([
        [4, -3],
        [8, 1],
        [12, -3],
      ]);
      p.line([
        [-6, 8],
        [0, 12],
        [6, 8],
      ]);
      p.dot(-13, 6, 1.8);
      p.dot(13, 6, 1.8);
    },
  },
  {
    name: 'Sunrise',
    draw(c, k) {
      const p = pen(c, 8, k, 2.4),
        q: Pt[] = [];
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI + (i / 12) * Math.PI;
        q.push([Math.cos(a) * 24, 18 + Math.sin(a) * 24]);
      }
      p.fill([...q, [0, 18.5]]);
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + ((i + 0.5) / 9) * Math.PI,
          r = i % 2 ? 41 : 48;
        p.line(
          [
            [Math.cos(a) * 30, 18 + Math.sin(a) * 30],
            [Math.cos(a) * r, 18 + Math.sin(a) * r],
          ],
          { w: 3.4, taper: 2 },
        );
      }
      p.line([
        [-46, 24],
        [-20, 23],
        [10, 25],
        [46, 23],
      ]);
      p.line([
        [-30, 31],
        [-8, 30],
        [22, 32],
      ]);
      p.line([
        [-14, 38],
        [4, 37],
        [16, 38],
      ]);
    },
  },
  {
    name: 'Woodcut',
    draw(c, k) {
      const p = pen(c, 12, k, 1.6);
      p.dot(0, 0, 19);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU,
          r = i % 2 ? 36 : 47,
          w = i % 2 ? 0.09 : 0.13;
        p.fill([
          [Math.cos(a - w) * 23, Math.sin(a - w) * 23],
          [Math.cos(a) * r, Math.sin(a) * r],
          [Math.cos(a + w) * 23, Math.sin(a + w) * 23],
        ]);
      }
      c.save();
      c.globalCompositeOperation = 'destination-out';
      c.lineWidth = 1.3;
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.arc(-4, -4, 5 + i * 4.6, 0.1 + i * 0.05, 1.35);
        c.stroke();
      }
      c.restore();
    },
  },
  {
    name: 'Doodle',
    draw(c, k) {
      const p = pen(c, 21, k, 2.1),
        q: Pt[] = [];
      for (let i = 0; i <= 14; i++) {
        const x = -16 + i * 2.4,
          h = Math.sqrt(Math.max(0, 400 - x * x)) * 0.85;
        q.push([x + (i % 2 ? 2 : -2), i % 2 ? h : -h]);
      }
      p.line(q);
      p.circ(0, 0, 22);
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * TAU + 0.2;
        p.line(
          [
            [Math.cos(a) * 29, Math.sin(a) * 29],
            [Math.cos(a + 0.04) * 42, Math.sin(a + 0.04) * 42],
          ],
          { w: 2.8 },
        );
      }
    },
  },
  {
    name: 'Star rays',
    draw(c, k) {
      const p = pen(c, 31, k, 1.9);
      p.circ(0, 0, 17);
      p.circ(0, 0, 11, { w: 1.3 });
      p.dot(0, 0, 4);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        if (i % 2) {
          p.dot(Math.cos(a) * 30, Math.sin(a) * 30, 2.2);
          p.dot(Math.cos(a) * 38, Math.sin(a) * 38, 1.4);
        } else {
          c.save();
          c.translate(Math.cos(a) * 35, Math.sin(a) * 35);
          c.rotate(a + Math.PI / 2);
          p.star4(0, 0, 13, 1);
          c.restore();
        }
      }
    },
  },
  {
    name: 'Swirl',
    draw(c, k) {
      const p = pen(c, 41, k, 2.2);
      p.circ(0, 0, 18, { w: 2.6 });
      p.line(
        [
          [-9, 3],
          [-4, -8],
          [7, -7],
          [9, 4],
          [0, 8],
          [-4, 1],
          [2, -2],
        ],
        { w: 1.8 },
      );
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        p.line(
          [0, 1, 2, 3].map((j) => [
            Math.cos(a + j * 0.13 * j * 0.6) * (24 + j * 7.5),
            Math.sin(a + j * 0.13 * j * 0.6) * (24 + j * 7.5),
          ]),
          { w: 3.4, taper: 1 },
        );
      }
    },
  },
  {
    name: 'Cloud peek',
    draw(c, k) {
      const p = pen(c, 43, k, 2.1);
      for (let i = 0; i < 13; i++) {
        const a = (i / 13) * TAU,
          r = i % 2 ? 36 : 43;
        p.line(
          [
            [6 + Math.cos(a) * 25, -8 + Math.sin(a) * 25],
            [6 + Math.cos(a) * r, -8 + Math.sin(a) * r],
          ],
          { w: 2.8, taper: 2 },
        );
      }
      p.dot(6, -8, 19);
      p.shape([
        [-40, 26],
        [-42, 14],
        [-30, 8],
        [-24, -3],
        [-8, -3],
        [-2, 7],
        [12, 3],
        [20, 13],
        [32, 14],
        [34, 26],
        [22, 31],
        [-26, 31],
      ]);
      p.line(
        [
          [-26, 14],
          [-20, 8],
          [-12, 9],
        ],
        { w: 1.4 },
      );
      p.line(
        [
          [2, 17],
          [8, 13],
          [14, 16],
        ],
        { w: 1.4 },
      );
    },
  },
  {
    name: 'Sunflower',
    draw(c, k) {
      const p = pen(c, 47, k, 1.6);
      for (let i = 0; i < 15; i++) p.petal(0, 0, (i / 15) * TAU + 0.2, 46, 7, { sharp: 1, v: 1 });
      for (let i = 0; i < 15; i++) p.petal(0, 0, (i / 15) * TAU, 37, 7, { sharp: 1, v: 1 });
      p.shape(p.ring(0, 0, 18));
      for (let i = 0; i < 46; i++) {
        const a = i * 2.4,
          r = Math.sqrt(i) * 2.35;
        p.dot(Math.cos(a) * r, Math.sin(a) * r, 1);
      }
    },
  },
  {
    name: 'Cool shades',
    draw(c, k) {
      const p = pen(c, 53, k, 2.2);
      p.circ(0, 0, 24, { w: 2.5 });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU + 0.1,
          w = 0.13;
        p.fill([
          [Math.cos(a - w) * 29, Math.sin(a - w) * 29],
          [Math.cos(a) * (i % 2 ? 40 : 46), Math.sin(a) * (i % 2 ? 40 : 46)],
          [Math.cos(a + w) * 29, Math.sin(a + w) * 29],
        ]);
      }
      p.fill([
        [-19, -8],
        [-3, -8],
        [-4, 1],
        [-10, 4],
        [-17, 0],
      ]);
      p.fill([
        [3, -8],
        [19, -8],
        [17, 0],
        [10, 4],
        [4, 1],
      ]);
      p.line(
        [
          [-22, -9],
          [0, -8],
          [22, -9],
        ],
        { w: 2.2 },
      );
      p.line([
        [-9, 11],
        [1, 15],
        [11, 9],
      ]);
      c.save();
      c.globalCompositeOperation = 'destination-out';
      p.line(
        [
          [-14, -5],
          [-10, -1],
        ],
        { w: 1.4 },
      );
      p.line(
        [
          [8, -5],
          [12, -1],
        ],
        { w: 1.4 },
      );
      c.restore();
    },
  },
  {
    name: 'Pinwheel',
    draw(c, k) {
      const p = pen(c, 59, k, 1.7);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU,
          b = a + 0.5,
          q = [
            [Math.cos(a) * 20, Math.sin(a) * 20],
            [Math.cos(a + 0.36) * 45, Math.sin(a + 0.36) * 45],
            [Math.cos(b) * 20, Math.sin(b) * 20],
          ];
        c.beginPath();
        q.forEach((v, j) => (j ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])));
        c.closePath();
        if (i % 2) {
          c.fillStyle = k;
          c.fill();
        } else {
          c.strokeStyle = k;
          c.lineWidth = 1.7;
          c.lineJoin = 'round';
          c.stroke();
        }
      }
      p.shape(p.ring(0, 0, 18));
      p.circ(0, 0, 12, { w: 1.3 });
      p.star4(0, 0, 9, 1);
    },
  },
  {
    name: 'Over the peaks',
    draw(c, k) {
      const p = pen(c, 61, k, 2.1);
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + ((i + 0.5) / 9) * Math.PI,
          r = i % 2 ? 40 : 47;
        p.line(
          [
            [Math.cos(a) * 27, 6 + Math.sin(a) * 27],
            [Math.cos(a) * r, 6 + Math.sin(a) * r],
          ],
          { w: 3, taper: 2 },
        );
      }
      p.dot(0, 6, 21);
      const M = [
        [-46, 38],
        [-19, 3],
        [-2, 23],
        [15, 8],
        [46, 38],
      ];
      c.save();
      c.globalCompositeOperation = 'destination-out';
      c.beginPath();
      M.forEach((v, i) => (i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])));
      c.fill();
      c.restore();
      for (let i = 0; i < 4; i++)
        p.line([M[i], [(M[i][0] + M[i + 1][0]) / 2 + 0.6, (M[i][1] + M[i + 1][1]) / 2 - 0.5], M[i + 1]], {
          w: 2.5,
        });
      p.line(
        [
          [-28, 15],
          [-23, 19],
          [-19, 13],
          [-15, 18],
          [-10, 14],
        ],
        { w: 1.5 },
      );
      p.line(
        [
          [8, 15],
          [12, 18],
          [15, 14],
          [19, 18],
          [23, 15],
        ],
        { w: 1.5 },
      );
      p.line(
        [
          [-44, 43],
          [0, 41],
          [44, 43],
        ],
        { w: 2 },
      );
    },
  },
  {
    name: 'Dot rings',
    draw(c, k) {
      const p = pen(c, 67, k, 2);
      p.dot(0, 0, 13);
      [
        [20, 14, 2],
        [28, 18, 2.5],
        [37, 18, 1.8],
        [45, 18, 1.1],
      ].forEach(([r, n, z], j) => {
        for (let i = 0; i < n; i++) {
          const a = ((i + (j % 2) * 0.5) / n) * TAU;
          p.dot(Math.cos(a) * r, Math.sin(a) * r, z);
        }
      });
    },
  },
  {
    name: 'Sunny side up',
    draw(c, k) {
      const p = pen(c, 71, k, 2.2),
        q: Pt[] = [];
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * TAU,
          r = [33, 38, 30, 36, 41, 32, 35, 30, 39, 34, 37][i];
        q.push([Math.cos(a) * r, Math.sin(a) * r * 0.9]);
      }
      p.line(q, { closed: 1, w: 2.6 });
      p.dot(2, -1, 15);
      c.save();
      c.globalCompositeOperation = 'destination-out';
      p.line(
        [
          [-6, -3],
          [-4, -9],
          [2, -11],
        ],
        { w: 2.2 },
      );
      c.restore();
      [
        [-0.6, 49],
        [0.5, 48],
        [1.6, 45],
        [2.7, 47],
        [3.8, 46],
      ].forEach(([a, r]) =>
        p.line(
          [
            [Math.cos(a) * (r - 6), Math.sin(a) * (r - 6)],
            [Math.cos(a) * r, Math.sin(a) * r],
          ],
          { w: 2.6 },
        ),
      );
    },
  },
];
