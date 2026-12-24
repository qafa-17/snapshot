import { pen, TAU, type Art, type Pt } from './pen';

/** The illustrated divider under TODAY IN A SNAPSHOT. Drawn in a 340 x 56 box around 0,0. */
export const DIVIDERS: Art[] = [
  {
    name: 'Moon phases',
    draw(c, k) {
      const p = pen(c, 4, k, 1.5);
      p.line([
        [-166, 4],
        [-140, 0],
        [-112, 3],
      ]);
      p.line([
        [166, 4],
        [140, 0],
        [112, 3],
      ]);
      [-88, -46, 0, 46, 88].forEach((x, i) => {
        const r = [9, 12, 17, 12, 9][i];
        p.circ(x, 0, r);
        if (i != 2) {
          const d = i < 2 ? 1 : -1,
            q: Pt[] = [],
            f = [0.05, 0.55][i % 4 ? 1 : 0] * r;
          for (let j = 0; j <= 8; j++) {
            const a = -Math.PI / 2 + (j / 8) * Math.PI;
            q.push([x - d * Math.cos(a) * r, Math.sin(a) * r]);
          }
          for (let j = 8; j >= 0; j--) {
            const a = -Math.PI / 2 + (j / 8) * Math.PI;
            q.push([x - d * Math.cos(a) * f, Math.sin(a) * r * 0.96]);
          }
          c.fillStyle = k;
          c.beginPath();
          q.forEach((v, j) => (j ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])));
          c.fill();
        } else {
          p.circ(-5, -4, 3.2, { w: 1 });
          p.circ(5, 5, 4.2, { w: 1 });
          p.circ(6, -7, 1.8, { w: 1 });
        }
      });
      [-67, -23, 23, 67].forEach((x, i) => p.star4(x, i % 3 ? -15 : 12, 5.5, 1));
      p.spark(-118, -13, 5);
      p.spark(118, -13, 5);
      p.dot(-150, -9, 1.4);
      p.dot(150, -9, 1.4);
    },
  },
  {
    name: 'Koi and bubbles',
    draw(c, k) {
      const p = pen(c, 9, k, 1.5);
      [1, -1].forEach((d) => {
        c.save();
        c.scale(d, 1);
        p.line([
          [22, 8],
          [44, 14],
          [68, 9],
          [92, 14],
          [118, 9],
          [142, 14],
          [166, 9],
        ]);
        p.line(
          [
            [58, 21],
            [80, 18],
            [104, 22],
            [128, 18],
          ],
          { w: 1.1 },
        );
        p.shape([
          [34, -5],
          [44, -13],
          [62, -14],
          [82, -6],
          [92, -4],
          [82, -1],
          [62, 3],
          [44, 3],
        ]);
        p.shape([
          [90, -4],
          [102, -15],
          [108, -12],
          [101, -4],
          [109, 5],
          [102, 7],
        ]);
        p.dot(42, -7, 1.5);
        p.line(
          [
            [49, -13],
            [52, -5],
            [49, 2],
          ],
          { w: 1.1 },
        );
        [60, 67, 74].forEach((x) =>
          p.line(
            [
              [x, -9],
              [x + 3, -6],
              [x, -2],
            ],
            { w: 1 },
          ),
        );
        p.shape([
          [58, -13],
          [64, -21],
          [73, -17],
          [74, -10],
        ]);
        p.fill([
          [56, -12],
          [66, -13],
          [64, -8],
          [57, -9],
        ]);
        p.circ(24, -14, 2.6, { w: 1.1 });
        p.circ(17, -4, 1.8, { w: 1 });
        p.spark(128, -9, 5);
        p.star4(150, -8, 5, 1);
        c.restore();
      });
      p.circ(0, -2, 11);
      p.line(
        [
          [-6, -5],
          [-3, -8],
        ],
        { w: 1.4 },
      );
      p.star4(0, -1, 6, 1);
      p.circ(5, -19, 2.2, { w: 1 });
    },
  },
  {
    name: 'Laurel star',
    draw(c, k) {
      const p = pen(c, 14, k, 1.4);
      [1, -1].forEach((d) => {
        c.save();
        c.scale(d, 1);
        p.line([
          [20, 2],
          [60, 9],
          [110, 5],
          [164, -3],
        ]);
        for (let i = 0; i < 11; i++) {
          const x = 32 + i * 12,
            y = 5 + Math.sin(x / 42) * 3 - (x > 90 ? (x - 90) * 0.1 : 0),
            l = 14 - i * 0.45;
          p.leaf(x, y, -0.75, l, 3.6, { vein: 0, solid: i % 3 == 0 });
          p.leaf(x + 4, y, 0.65, l, 3.6, { vein: 0 });
        }
        p.spark(58, -15, 5);
        p.star4(98, -17, 5, 1);
        p.dot(130, -15, 1.5);
        c.restore();
      });
      p.star4(0, 0, 21);
      p.star4(0, 0, 9, 1);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.39;
        p.line(
          [
            [Math.cos(a) * 13, Math.sin(a) * 13],
            [Math.cos(a) * 20, Math.sin(a) * 20],
          ],
          { w: 1.3 },
        );
      }
    },
  },
  {
    name: 'Paper plane',
    draw(c, k) {
      const p = pen(c, 17, k, 1.5),
        q: Pt[] = [];
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        q.push([-164 + t * 142, 14 - Math.sin(t * 3) * 9 + t * 3]);
      }
      for (let i = 1; i < 20; i++) {
        const a = Math.PI / 2 - (i / 20) * TAU;
        q.push([-20 + Math.cos(a) * 13 + i * 0.35, 3 + Math.sin(a) * 13]);
      }
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        q.push([-13 + t * 102, 16 + Math.sin(t * 3) * 4 - t * 12]);
      }
      for (let i = 0; i < q.length - 2; i += 3) p.line([q[i], q[i + 1], q[i + 2]], { w: 1.6 });
      const T = [
        [156, -20],
        [92, -2],
        [112, 6],
        [156, -20],
        [120, 20],
        [112, 6],
      ];
      p.line(T.slice(0, 4), { raw: 1, w: 1.8 });
      p.line([T[3], T[4], T[5]], { raw: 1, w: 1.8 });
      c.fillStyle = k;
      c.beginPath();
      c.moveTo(112, 6);
      c.lineTo(120, 20);
      c.lineTo(126, 10);
      c.fill();
      p.line(
        [
          [156, -20],
          [126, 10],
          [140, 15],
          [156, -20],
        ],
        { raw: 1, w: 1.8 },
      );
      p.star4(-120, -14, 7);
      p.star4(20, 18, 6, 1);
      p.spark(66, -17, 6);
      p.spark(-86, 20, 5);
      p.circ(-6, -22, 3, { w: 1.1 });
      p.dot(48, 8, 1.5);
      p.dot(-146, 18, 1.5);
      p.star4(160, 16, 4, 1);
    },
  },
  {
    name: 'Ribbon bow',
    draw(c, k) {
      const p = pen(c, 23, k, 1.5);
      [1, -1].forEach((d) => {
        c.save();
        c.scale(d, 1);
        p.shape([
          [4, 2],
          [34, 14],
          [70, 8],
          [108, 16],
          [150, 8],
          [164, 2],
          [156, 14],
          [165, 20],
          [148, 19],
          [108, 26],
          [70, 18],
          [34, 23],
          [2, 8],
        ]);
        p.shape([
          [3, 0],
          [18, -20],
          [40, -24],
          [50, -10],
          [36, 2],
          [16, 5],
        ]);
        p.line(
          [
            [8, -1],
            [22, -10],
            [38, -13],
          ],
          { w: 1 },
        );
        p.line(
          [
            [10, 2],
            [24, -3],
            [36, -5],
          ],
          { w: 1 },
        );
        p.star4(76, -10, 6, 1);
        p.spark(104, -3, 5);
        p.circ(132, -6, 2.4, { w: 1 });
        c.restore();
      });
      p.shape([
        [-7, -6],
        [0, -8],
        [7, -6],
        [8, 5],
        [0, 8],
        [-8, 5],
      ]);
      p.line(
        [
          [-2, -4],
          [-1, 4],
        ],
        { w: 1 },
      );
      p.line(
        [
          [3, -4],
          [2, 4],
        ],
        { w: 1 },
      );
    },
  },
  {
    name: 'Comet',
    draw(c, k) {
      const p = pen(c, 29, k, 1.5);
      for (let i = 0; i < 7; i++) {
        const y = -13 + i * 4.3;
        const x = -164 + Math.abs(i - 3) * 30;
        p.line(
          [
            [x, 9 + y * 0.45],
            [x + (62 - x) * 0.5, y * 0.75 + 4],
            [62, y],
          ],
          { w: 1.1 + (i % 2) * 0.9, taper: 1 },
        );
      }
      p.star4(88, 0, 27);
      p.star4(88, 0, 13, 1);
      p.circ(136, -10, 6);
      p.line(
        [
          [125, -7],
          [136, -6],
          [148, -14],
        ],
        { w: 1.4 },
      );
      p.spark(122, 17, 5);
      p.star4(158, 8, 6, 1);
      p.star4(-110, -14, 6);
      p.star4(-34, 20, 6, 1);
      p.spark(-70, -17, 5);
      p.spark(14, -21, 5);
      p.dot(-136, 20, 1.6);
      p.dot(46, 21, 1.6);
    },
  },
  {
    name: 'String lights',
    draw(c, k) {
      const p = pen(c, 73, k, 1.5),
        f = (x: number) => -14 + Math.abs(Math.sin(x / 54)) * 17,
        q: Pt[] = [];
      for (let x = -166; x <= 166; x += 6) q.push([x, f(x)]);
      p.line(q);
      for (let i = -7; i < 8; i++) {
        const x = i * 22 + 4,
          y = f(x);
        p.fill([
          [x - 2.4, y],
          [x + 2.4, y],
          [x + 2.4, y + 4],
          [x - 2.4, y + 4],
        ]);
        const b = [
          [x - 2, y + 4],
          [x - 5, y + 10],
          [x - 3.6, y + 15],
          [x, y + 17],
          [x + 3.6, y + 15],
          [x + 5, y + 10],
          [x + 2, y + 4],
        ];
        if (i % 3 == 0) {
          p.fill(b);
          [-0.7, 0, 0.7].forEach((a) =>
            p.line(
              [
                [x + Math.sin(a) * 12, y + 10 + Math.cos(a) * 11],
                [x + Math.sin(a) * 15, y + 10 + Math.cos(a) * 14],
              ],
              { w: 1.2 },
            ),
          );
        } else p.shape(b);
      }
    },
  },
  {
    name: 'Whale song',
    draw(c, k) {
      const p = pen(c, 79, k, 1.6);
      p.line([
        [-166, 16],
        [-140, 11],
        [-116, 16],
        [-92, 11],
        [-68, 16],
      ]);
      p.line([
        [62, 16],
        [88, 11],
        [114, 16],
        [140, 11],
        [166, 16],
      ]);
      p.line(
        [
          [-130, 23],
          [-100, 20],
          [-76, 23],
        ],
        { w: 1.1 },
      );
      p.line(
        [
          [80, 23],
          [108, 20],
          [136, 23],
        ],
        { w: 1.1 },
      );
      p.fill([
        [-44, 8],
        [-40, -7],
        [-20, -14],
        [6, -11],
        [26, -1],
        [38, -3],
        [44, -13],
        [36, -21],
        [48, -19],
        [55, -23],
        [53, -10],
        [44, 3],
        [24, 15],
        [-6, 19],
        [-34, 17],
      ]);
      c.save();
      c.globalCompositeOperation = 'destination-out';
      p.line(
        [
          [-43, 8],
          [-26, 9],
          [-10, 5],
        ],
        { w: 1.5 },
      );
      [0, 1, 2].forEach((i) =>
        p.line(
          [
            [-36 + i * 8, 13],
            [-22 + i * 8, 14.5],
            [-8 + i * 9, 12],
          ],
          { w: 1 },
        ),
      );
      c.beginPath();
      c.arc(-20, 2, 1.6, 0, 7);
      c.fill();
      c.restore();
      p.line([
        [-22, -17],
        [-24, -24],
        [-31, -25],
      ]);
      p.line([
        [-22, -17],
        [-20, -25],
        [-13, -25],
      ]);
      p.star4(-96, -8, 6);
      p.spark(-70, -14, 5);
      p.star4(96, -10, 6, 1);
      p.spark(124, -6, 5);
      p.circ(74, -4, 2.6, { w: 1.1 });
      p.dot(-124, -4, 1.5);
    },
  },
  {
    name: 'Tea steam',
    draw(c, k) {
      const p = pen(c, 83, k, 1.6);
      [1, -1].forEach((d) => {
        c.save();
        c.scale(d, 1);
        p.line([
          [34, 16],
          [70, 14],
          [96, 2],
          [116, -6],
          [124, 4],
          [114, 9],
          [109, 1],
          [122, -10],
          [146, -4],
          [166, 4],
        ]);
        p.leaf(74, 12, -0.9, 14, 4, { solid: 1 });
        p.leaf(84, 8, 0.5, 14, 4);
        p.star4(56, -6, 5.5, 1);
        p.spark(92, -14, 5);
        p.dot(140, 10, 1.5);
        c.restore();
      });
      p.shape([
        [-20, -4],
        [20, -4],
        [17, 12],
        [8, 20],
        [-8, 20],
        [-17, 12],
      ]);
      p.line(
        [
          [19, 0],
          [30, 0],
          [29, 10],
          [16, 12],
        ],
        { w: 1.8 },
      );
      p.line(
        [
          [-26, 23],
          [0, 25],
          [26, 23],
        ],
        { w: 2 },
      );
      p.fill([
        [-18, -3],
        [18, -3],
        [17, 1],
        [-17, 1],
      ]);
      [-8, 0, 8].forEach((x, i) =>
        p.line(
          [
            [x, -8],
            [x + 3, -13],
            [x - 2, -18],
            [x + 2, -24],
          ],
          { w: 1.5, taper: 2 },
        ),
      );
      p.leaf(-3, 13, -0.5, 10, 3, { solid: 1 });
    },
  },
  {
    name: 'Feather',
    draw(c, k) {
      const p = pen(c, 89, k, 1.4);
      p.line([
        [-166, 6],
        [-120, 12],
        [-76, 2],
        [-40, 8],
      ]);
      p.line(
        [
          [-40, 8],
          [0, 2],
          [50, -3],
          [92, -14],
        ],
        { w: 2 },
      );
      const up = [],
        dn = [];
      for (let i = 0; i <= 22; i++) {
        const t = i / 22,
          x = -18 + t * 108,
          y = 5 - t * 17 - t * t * 2,
          h = Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1)) * 13;
        p.line(
          [
            [x, y],
            [x + 7, y - h * 0.6],
            [x + 15, y - h],
          ],
          { w: 1.5 },
        );
        p.line(
          [
            [x, y],
            [x + 9, y + h * 0.35],
            [x + 19, y + h * 0.6],
          ],
          { w: 1.5 },
        );
      }
      p.line([
        [104, 4],
        [134, 10],
        [166, 4],
      ]);
      p.star4(-98, -8, 6, 1);
      p.spark(-130, -6, 5);
      p.star4(126, -10, 7);
      p.spark(148, -12, 5);
      p.dot(-60, -10, 1.5);
      p.dot(112, 18, 1.5);
    },
  },
  {
    name: 'Planet parade',
    draw(c, k) {
      const p = pen(c, 97, k, 1.5);
      for (let x = -164; x < 164; x += 9)
        p.line(
          [
            [x, 0],
            [x + 4, 0],
          ],
          { w: 1 },
        );
      p.shape(p.ring(0, 0, 17));
      [
        [-13, -7, 0],
        [-16, -1, 1],
        [-15, 5, 2],
      ].forEach(([a, y], i) =>
        p.line(
          [
            [a, y],
            [0, y + 2.5],
            [-a, y - 1],
          ],
          { w: i == 1 ? 3 : 1.4 },
        ),
      );
      p.fill(p.ring(6, 7, 2.6));
      [
        [-44, 8],
        [-76, 11],
        [-108, 7],
        [-138, 5],
        [44, 6],
        [78, 12],
        [114, 8],
        [144, 4],
      ].forEach(([x, r], i) => {
        if (i % 3 == 0) p.dot(x, 0, r);
        else {
          p.shape(p.ring(x, 0, r));
          if (i % 3 == 1)
            p.line(
              [
                [x - r * 0.7, -r * 0.35],
                [x, 0],
                [x + r * 0.8, -r * 0.2],
              ],
              { w: 1.3 },
            );
          else p.circ(x + 1, 1, r * 0.35, { w: 1 });
        }
      });
      p.line(
        [
          [60, 5],
          [66, 8],
          [82, 2],
          [96, -7],
          [90, -8],
        ],
        { w: 1.8 },
      );
      p.star4(-60, -17, 5, 1);
      p.star4(98, 17, 5, 1);
      p.spark(-92, 17, 4.5);
      p.spark(30, -19, 4.5);
      p.dot(-26, 18, 1.4);
    },
  },
  {
    name: 'Mushroom patch',
    draw(c, k) {
      const p = pen(c, 101, k, 1.5);
      p.line([
        [-166, 20],
        [-100, 18],
        [-30, 21],
        [40, 19],
        [110, 21],
        [166, 19],
      ]);
      const M = (x: number, s: number, f = false) => {
        p.shape([
          [x - 3 * s, 19],
          [x - 2.6 * s, 4],
          [x + 2.6 * s, 4],
          [x + 3.4 * s, 19],
        ]);
        const cap = [
          [x - 13 * s, 5],
          [x - 10 * s, -6 * s],
          [x, -12 * s],
          [x + 10 * s, -6 * s],
          [x + 13 * s, 5],
          [x, 7],
        ];
        if (f) {
          p.fill(cap);
          c.save();
          c.globalCompositeOperation = 'destination-out';
          [
            [-5, -3, 2.2],
            [3, -6, 1.7],
            [7, 0, 1.6],
            [-1, 1, 1.3],
          ].forEach(([a, b, r]) => {
            c.beginPath();
            c.arc(x + a * s, b * s, r * s, 0, 7);
            c.fill();
          });
          c.restore();
        } else {
          p.shape(cap);
          p.dot(x - 4 * s, -3 * s, 1.6 * s);
          p.dot(x + 4 * s, -1 * s, 1.4 * s);
        }
      };
      M(0, 1.5, true);
      M(26, 0.9);
      M(-27, 1);
      M(88, 1.1, true);
      M(-92, 1.1, true);
      M(112, 0.7);
      M(-116, 0.75);
      [-152, -134, -70, -52, 52, 66, 134, 152].forEach((x, i) => {
        p.leaf(x, 20, -1.9, 13 + (i % 3) * 3, 2, { solid: 1 });
        p.leaf(x, 20, -1.2, 11 + (i % 2) * 4, 2, { vein: 0 });
      });
      p.star4(-56, -10, 5.5, 1);
      p.spark(58, -12, 5);
      p.spark(-136, -8, 5);
      p.star4(140, -10, 5.5);
    },
  },
  {
    name: 'Butterflies',
    draw(c, k) {
      const p = pen(c, 103, k, 1.5);
      const B = (x: number, y: number, s: number, a: number, f = false) => {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        [1, -1].forEach((d) => {
          c.save();
          c.scale(d, 1);
          const u = [
              [1, -1],
              [7 * s, -13 * s],
              [17 * s, -14 * s],
              [17 * s, -4 * s],
              [7 * s, 1],
            ],
            l = [
              [1, 1],
              [9 * s, 2 * s],
              [13 * s, 9 * s],
              [7 * s, 14 * s],
              [2, 6 * s],
            ];
          f ? p.fill(u) : p.shape(u);
          f ? p.fill(l) : p.shape(l);
          if (f) {
            c.globalCompositeOperation = 'destination-out';
            c.beginPath();
            c.arc(12 * s, -8 * s, 2.4 * s, 0, 7);
            c.arc(8 * s, 7 * s, 1.8 * s, 0, 7);
            c.fill();
            c.globalCompositeOperation = 'source-over';
          } else {
            p.dot(12 * s, -8 * s, 1.7 * s);
            p.line(
              [
                [3, -2],
                [8 * s, -6 * s],
              ],
              { w: 1 },
            );
          }
          p.line(
            [
              [0, -7 * s],
              [3 * s, -13 * s],
              [6 * s, -16 * s],
            ],
            { w: 1 },
          );
          c.restore();
        });
        p.line(
          [
            [0, -7 * s],
            [0, 9 * s],
          ],
          { w: 2.6 * s },
        );
        c.restore();
      };
      B(0, 2, 1.45, 0, true);
      B(-72, 2, 0.85, -0.4);
      B(72, 2, 0.85, 0.4);
      [1, -1].forEach((d) => {
        c.save();
        c.scale(d, 1);
        for (let i = 0; i < 11; i++) {
          const x = 98 + i * 6.2,
            y = 6 - Math.sin(i * 0.55) * 8;
          p.dot(x, y, i % 2 ? 1.1 : 1.7);
        }
        p.star4(40, -10, 5.5, 1);
        p.spark(46, 14, 4.5);
        c.restore();
      });
    },
  },
  {
    name: 'Quiet mountains',
    draw(c, k) {
      const p = pen(c, 107, k, 1.6);
      p.line(
        [
          [-166, 20],
          [-126, 19],
          [-104, 2],
          [-90, 10],
          [-66, -12],
          [-40, 12],
          [-28, 4],
          [0, -22],
          [30, 8],
          [42, 1],
          [70, -14],
          [96, 12],
          [108, 5],
          [128, 19],
          [166, 20],
        ],
        { w: 1.9 },
      );
      [
        [-66, -12],
        [0, -22],
        [70, -14],
      ].forEach(([x, y]) => {
        p.line(
          [
            [x - 9, y + 9],
            [x - 3, y + 6],
            [x + 1, y + 11],
            [x + 5, y + 7],
            [x + 10, y + 10],
          ],
          { w: 1.3 },
        );
        for (let i = 0; i < 4; i++)
          p.line(
            [
              [x + 5 + i * 5, y + 13 + i * 3],
              [x + 1 + i * 5, y + 20 + i * 3],
            ],
            { w: 1.1 },
          );
      });
      for (let i = 0; i < 9; i++) {
        const x = -112 + i * 28 + (i % 2) * 6;
        c.fillStyle = k;
        [
          [4, -1, 7],
          [5, 4, 8],
          [6, 10, 8],
        ].forEach(([w, y, h]) => {
          c.beginPath();
          c.moveTo(x, y - h * 0.6);
          c.lineTo(x + w * 0.85, y + h * 0.5 + 4);
          c.lineTo(x - w * 0.85, y + h * 0.5 + 4);
          c.fill();
        });
        p.line(
          [
            [x, 16],
            [x, 20],
          ],
          { w: 1.6 },
        );
      }
      p.circ(112, -13, 6);
      p.star4(-112, -14, 6, 1);
      p.spark(-36, -17, 5);
      p.spark(38, -18, 5);
      p.star4(146, -4, 5, 1);
      p.dot(-140, -2, 1.5);
    },
  },
];
