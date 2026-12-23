import { chapter } from "../src/data/grade-eleven-transformations.ts";
import { verify } from "./grade-eleven-verify-kit.mjs";

/* Dihitung ulang dengan definisi geometri: cermin = titik tengah pada cermin dan tegak lurus; rotasi = perkalian bilangan kompleks. */
const T = (a, b) => ([x, y]) => [x + a, y + b];
const F = (a, b, c = 0) => ([x, y]) => { const t = (2 * (a * x + b * y - c)) / (a * a + b * b); return [x - a * t, y - b * t]; };
const R = (d, [p, q] = [0, 0]) => ([x, y]) => { let u = x - p, v = y - q; for (let i = 0; i < (((d / 90) % 4) + 4) % 4; i++) [u, v] = [-v, u]; return [p + u, q + v]; };
const D = (k, [p, q] = [0, 0]) => ([x, y]) => [p + k * (x - p), q + k * (y - q)];
const then = (...f) => p => f.reduce((a, g) => g(a), p), sx = F(0, 1), sy = F(1, 0), yx = F(1, -1), ynx = F(1, 1);
const mat = f => { const a = f([1, 0]), b = f([0, 1]); return [[a[0], b[0]], [a[1], b[1]]]; };
const at = (pts, f) => { const s = new Set(pts.map(p => f(p).map(v => Math.round(v * 1e6) / 1e6 || 0).join())); return (x, y) => s.has(`${x},${y}`); };
const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - a[1] * b[0]; }, 0)) / 2, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const same = (f, table) => { const pts = [[2, 5], [-3, 1], [4, -7]]; const hit = Object.entries(table).filter(([, g]) => pts.every(p => dist(f(p), g(p)) < 1e-9)).map(([k]) => k); return hit.length === 1 ? hit[0] : `tidak tunggal ${hit}`; };
const eq = (f, g) => [[2, 5], [-3, 1], [0, 1]].every(p => dist(f(p), g(p)) < 1e-9), T0 = [[1, 1], [4, 1], [1, 3]];
const pic = (q, f) => { const p = q.parts[0], hit = p.options.filter((_, i) => p.pics[i].shapes[1].pts.every((s, k) => dist(s, f(p.pics[i].shapes[0].pts[k])) < 1e-9)); return hit.length === 1 ? hit[0] : "?"; };
const mx = (p, a, b) => { const v = b[1] - a[1]; return a[0] + ((p - a[1]) * (b[0] - a[0])) / v; };

verify("Bab 4 Transformasi", chapter, {
  "p0.0": [T(3, -2)([-1, 4]), T(-3, 2)([5, 1])], "p0.1": [at([[-3, 1], [-1, 1], [-1, 4]], T(4, -3))],
  "p0.2": [[[0, 1], [1, 3]].map(T(3, 1))], "p0.3": [[-4 - 2, 1 + 5], T(-6, 6)([0, 3])],
  "p1.0": [sx, sy, yx, ynx].map(f => f([3, -2])), "p1.1": [at([[2, -1], [4, -1], [4, 1]], yx)], "p1.2": [[[0, 3], [-2, 0]].map(sy)],
  "p1.3": [same(ynx, { "sumbu y": sy, "y = x": yx, "y = −x": ynx }), mat(ynx)],
  "p2.0": [90, 180, 270].map(d => R(d)([4, 1])), "p2.1": [at([[1, 1], [4, 1], [4, 2]], R(90))], "p2.2": [[4, 3], R(90, [2, 1])([6, 4])], "p2.3": [[[4, 0], [0, 2]].map(R(90))],
  "p3.0": [D(3)([2, -1]), D(-0.5)([4, 6])], "p3.1": [D(2, [1, 2])([4, 3]), dist([1, 2], D(2, [1, 2])([4, 3])) / dist([1, 2], [4, 3])],
  "p3.2": [6 * area(T0.map(D(-3))) / area(T0), [true, false]], "p3.3": [[[0, 3], [1, 1]].map(D(2)), [true]],
  "p4.0": [then(T(2, -3), T(-5, 1))([0, 0]), then(T(2, -3), T(-5, 1))([4, 4])],
  "p4.1": [then(sx, yx)([3, 1]), then(yx, sx)([3, 1]), same(then(sx, yx), { "90°": R(90), "180°": R(180), "270°": R(270) })],
  "p4.2": [mat(then(sy, yx))], "p4.3": [[eq(then(sx, sy), R(180)), eq(then(sx, T(0, 2)), then(T(0, 2), sx)), eq(then(yx, yx), p => p)]],
  "p5.0": [50 + 130, R(180)([2, 7])], "p5.1": [2 * -3, then(D(2), D(-3))([1, -2])], "p5.2": [then(R(90), D(2))([3, -1]), mat(then(R(90), D(2)))],
  "p5.3": [5 * area(T0.map(then(D(2), R(90), D(3)))) / area(T0), [Math.abs(area(T0.map(R(90))) - area(T0)) > 1e-9]],
  e0: [T(-4, 6)([1, -2]), [4, -6]], e1: [R(-90)([2, 5]), [eq(R(-90), R(270))]], e2: [then(T(3, 1), sy)([-2, 5]), then(sy, T(3, 1))([-2, 5])],
  e3: [at([[1, -2], [4, -2], [2, 2]], sy)], e4: [4 * 2.5, 6 * 2.5, (10 * 15) / 24], e5: [90, R(90)([0, -4])],
  e6: [x => T(2, -3)([x - 2, (x - 2) ** 2])[1], T(2, -3)([0, 0])], e7: [pic(chapter.assessment[7], R(180))],
  e8: [mat(then(ynx, sx)), same(then(ynx, sx), { "rotasi 180° berpusat O": R(180), "rotasi 90° berpusat O": R(90), "refleksi terhadap y = x": yx })],
  e9: [[[5, 0], [0, -2]].map(yx), yx([5, 0])], e10: [6 / 2, [(3 - 1) / 2, (3 - 7) / 2]],
  e11: [2 * -0.5, then(D(2, [1, 2]), D(-0.5, [1, 2]))([4, 3]), same(then(D(2, [1, 2]), D(-0.5, [1, 2])), { "rotasi 180° berpusat P": R(180, [1, 2]), "refleksi terhadap sumbu x": sx, "translasi (−6, −2)": T(-6, -2) })],
  e12: [7 - 2 - 3, T(2, 3)([0, 2])], e13: [R(180, [-1, 2])([3, 0]), R(90, [-1, 2])([3, 0])],
  e14: [then(sx, T(-3, 2))([0, 1]), then(T(3, -2), sx)([1, -2])],
  e15: [sx([1, 3]), (() => { let m = 1e9; for (let x = 0; x <= 8; x += 0.001) m = Math.min(m, dist([1, 3], [x, 0]) + dist([x, 0], [7, 5])); return Math.round(m * 1e5) / 1e5; })(), mx(0, [1, -3], [7, 5])],
  e16: [x => D(2)([x / 2, (x / 2) ** 2])[1], D(2)([3, 9]), [true]],
  e17: [Array.from({ length: 50 }, (_, i) => i + 1).find(i => (40 * i) % 360 === 0), Array.from({ length: 2026 }).reduce(p => R(90)(p), [3, 1])],
  e18: [(() => { let c = 0; for (let x = 0; x < 9; x++) for (let y = 0; y < 9; y++) if (x < 6 && y < 6 && x >= 2 && y >= 3) c++; return c; })(), 36 + 36 - 12],
  e19: [(() => { for (let p = -9; p <= 9; p++) for (let q = -9; q <= 9; q++) if (dist(R(90, [p, q])([4, 1]), [2, 5]) < 1e-9) return [p, q]; })(), R(90, [1, 2])([0, 0])],
  e20: [[9 - 5, 1 - 2], [[0, 0], [1, 2]].map(then(yx, T(4, -1)))],
  e21: [then(sx, sy)([1, 2]), dist([1, 2], [1 / 6, 0]) + dist([1 / 6, 0], [0, 0.4]) + dist([0, 0.4], [4, 10]), [0, -2 + 12 / 5]],
  e22: [area(T0), [-9, -4, -3, 3, 4, 9].filter(k => Math.abs(area(T0.map(D(k, [1, 1]))) - 48) < 1e-9), D(-4, [1, 1])([1, 3])],
  e23: [[[3, 0], [0, 3]].map(then(R(90), D(2))), then(D(0.5), R(-90))([-4, 6])],
});
