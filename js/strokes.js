/* How each letter is written: points along the pen's path on a 100 x 100 grid,
   plus helpers that fit the letter to a canvas and find its dots. */
(function (YZ) {
  'use strict';
  // One shape is shared by letters that differ only in their dots
  const PATHS = {
    'ا': [[[49, 17], [49.5, 35], [50.5, 60], [51, 84]]],
    'ب': [[[79, 20], [78, 27], [83, 40], [81, 48], [65, 53], [45, 55.5], [30, 54], [20.5, 47], [17, 37], [18, 28]]],
    'ج': [[[24, 26], [29, 20], [38, 20], [49, 24], [61, 27], [74, 28], [60, 28.5], [46, 34], [34, 43], [27, 56], [28.5, 69], [38, 79.5], [52, 80.5], [66, 77], [77, 73]]],
    'د': [[[59, 21], [57, 31], [64, 44], [71, 59], [69, 70], [55, 75], [40, 75], [30, 72], [26, 66]]],
    'ر': [[[61, 19], [59, 28], [65, 42], [70, 54], [65, 67], [56, 75], [45, 79], [36, 76.5], [29, 73]]],
    'س': [[[83, 27], [82, 34], [85.5, 44], [82, 50], [73, 48.500], [66, 46], [69, 33.5], [65, 46], [57, 50], [48, 48], [44, 38], [45, 48], [49, 57], [44, 66], [34, 70.5], [24, 70.5], [16, 64], [13.5, 55], [15, 48]]],
    'ص': [[[48, 48], [56, 38], [66, 30], [74, 29.5], [82, 34], [86, 40], [80, 48], [68, 51], [56, 50.5], [47, 48], [42.500, 40], [45, 50], [48, 57], [44, 65], [34, 69.5], [24, 70], [16, 64], [13, 56], [15, 48.5]]],
    'ط': [[[37, 72], [46, 60], [56, 52], [66, 49.5], [76, 54], [84, 62], [82, 73], [70, 80], [55, 81], [40, 81], [26, 79], [14, 73.5]], [[34, 19], [33, 28], [36, 50], [38.500, 68], [37, 74]]],
    'ع': [[[53, 23.5], [46, 19], [38, 19], [30.5, 27], [31, 38], [40, 43], [50, 40], [59, 35], [57, 40], [47, 44], [36, 51], [30.5, 62], [33, 73], [42, 80.5], [52, 81], [64, 77], [73, 73.5]]],
    'ف': [[[80, 60], [76, 48], [68, 41], [60, 45], [57, 55], [62, 63], [71, 63.5], [79, 61], [84, 67], [81, 73.5], [68, 78], [48, 81], [32, 80], [20, 73], [16, 64], [17, 56.5]]],
    'ق': [[[67, 55], [63, 44], [56, 37.5], [48.5, 42], [46.5, 53], [51, 59.5], [60, 59.5], [67, 56], [70.500, 62], [67, 70], [57, 77], [45, 81], [35, 77], [30, 68], [31, 57]]],
    'ك': [[[70, 19], [68, 27], [72, 50], [75.5, 70], [73, 79], [60, 80.5], [40, 80], [24, 78]]],
    'ل': [[[61, 18], [60, 25], [63.5, 50], [66, 67], [60, 76], [50, 81], [41, 80.5], [34, 72], [33, 63], [34.5, 59.5]]],
    'م': [[[36, 31], [42, 21.5], [49, 19.5], [56, 27], [67, 38], [66, 42], [50, 43], [35, 45.5], [32, 53], [35, 70], [36, 83]]],
    'ن': [[[69, 33], [66, 42], [71, 53], [73.5, 62], [66, 73], [54, 78.5], [42, 79], [31, 73], [26, 62], [28.5, 48]]],
    'ه': [[[42, 23], [52, 29], [62, 39], [68.5, 53], [65, 68], [53, 75.5], [40, 73], [33, 62], [36, 49], [45, 37]]],
    'و': [[[69, 47], [64, 35], [54, 22], [45, 27], [38, 41], [43, 53], [55, 54], [67, 49], [71, 55], [66, 66], [56, 75], [43, 79], [34, 76], [26, 73]]],
    'ي': [[[71, 24], [66, 19], [58, 24], [50.5, 35], [54, 43.5], [64, 45], [71, 50], [64, 59], [52, 64.5], [40, 65], [31, 58], [29, 49], [30.5, 40]]],
  };
  const BASE = { 'ت': 'ب', 'ث': 'ب', 'ح': 'ج', 'خ': 'ج', 'ذ': 'د', 'ز': 'ر', 'ش': 'س', 'ض': 'ص', 'ظ': 'ط', 'غ': 'ع' };
  const FONT = '700 300px "Naskh"';
  const mctx = document.createElement('canvas').getContext('2d');

  // Where the letter sits inside a square of side 100
  function frame(ch) {
    mctx.font = FONT; mctx.direction = 'ltr'; mctx.textAlign = 'left';
    const m = mctx.measureText(ch), L = m.actualBoundingBoxLeft, R = m.actualBoundingBoxRight, A = m.actualBoundingBoxAscent, D = m.actualBoundingBoxDescent;
    return { s: Math.min(78 / (L + R), 74 / (A + D), 0.5), ox: (L - R) / 2, oy: (A - D) / 2 };
  }
  function draw(g, ch, S, colour) {
    const f = frame(ch), k = f.s * S / 100;
    g.save(); g.translate(S / 2, S / 2); g.scale(k, k);
    g.font = FONT; g.direction = 'ltr'; g.textAlign = 'left'; g.fillStyle = colour; g.fillText(ch, f.ox, f.oy); g.restore();
  }
  // Smooth curve through the points
  function smooth(p, step = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let j = 0; j < step; j++) {
        const t = j / step, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }

  /* Everything the tracing game needs about one letter, on a 0-100 grid:
     strokes (smooth paths), dots (centres, right to left), body (points to cover) */
  function guide(ch) {
    const b = BASE[ch] || ch, fb = frame(b), ft = frame(ch);
    const move = ([x, y]) => [((x - 50) / fb.s - fb.ox + ft.ox) * ft.s + 50, ((y - 50) / fb.s - fb.oy + ft.oy) * ft.s + 50];
    const strokes = PATHS[b].map(s => smooth(s.map(move)));
    const N = 100, c = document.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d', { willReadFrequently: true }); draw(g, ch, N, '#000');
    const px = g.getImageData(0, 0, N, N).data, id = new Int16Array(N * N).fill(-1), parts = [];
    for (let s = 0; s < N * N; s++) {
      if (id[s] >= 0 || px[s * 4 + 3] < 110) continue;
      const list = [s], n = parts.length; id[s] = n;
      for (let q = 0; q < list.length; q++) {
        const x = list[q] % N, y = (list[q] / N) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + dx, Y = y + dy, t = Y * N + X;
          if (X >= 0 && Y >= 0 && X < N && Y < N && id[t] < 0 && px[t * 4 + 3] >= 110) { id[t] = n; list.push(t); }
        }
      }
      parts.push(list.map(t => [t % N, (t / N) | 0]));
    }
    parts.sort((a, z) => z.length - a.length);
    const body = parts[0].filter(([x, y]) => x % 4 === 0 && y % 4 === 0);
    const mid = p => [p.reduce((a, q) => a + q[0], 0) / p.length + .5, p.reduce((a, q) => a + q[1], 0) / p.length + .5];
    const dots = parts.slice(1).filter(p => p.length > 6).map(p => ({ at: mid(p), r: Math.sqrt(p.length / 3.14) })).sort((a, z) => z.at[0] - a.at[0]);
    const inside = (x, y) => { x = Math.round(x - .5); y = Math.round(y - .5); return x >= 0 && y >= 0 && x < N && y < N && px[(y * N + x) * 4 + 3] > 60; };
    // where googly eyes can sit: near the top of the main shape
    const top = Math.min(...parts[0].map(p => p[1])), row = parts[0].filter(p => p[1] < top + 9);
    return { strokes, dots, body, inside, eyes: [mid(row)[0], top + 5] };
  }

  Object.assign(YZ, { strokes: { PATHS, draw, guide, frame } });
})(window.YZ);
