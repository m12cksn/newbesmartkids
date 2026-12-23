import { chapter } from "../src/data/grade-eleven-limits.ts";
import { K, verify } from "./grade-eleven-verify-kit.mjs";

/* Limit dihitung secara numerik dari fungsi asal (sebelum disederhanakan), dengan ekstrapolasi dari kiri dan kanan. */
const side = (f, a, s) => { const h = s * 1e-3; return Math.round(((8 * f(a + h) - 6 * f(a + 2 * h) + f(a + 4 * h)) / 3) * 1e6) / 1e6; };
const L = (f, a) => { const l = side(f, a, -1), r = side(f, a, 1); if (Math.abs(l - r) > 2e-6) return "tidak ada"; return Math.abs(l + r) / 2 < 1e-7 ? 0 : (l + r) / 2; };
const fix = v => { for (let d = 1; d <= 24; d++) if (Math.abs(v * d - Math.round(v * d)) < 5e-5) return Math.round(v * d) / d; return v; };
const lim = (f, a) => { const v = L(f, a); return v === "tidak ada" ? v : fix(v); }, lef = (f, a) => fix(side(f, a, -1)), rig = (f, a) => fix(side(f, a, 1));
const s = Math.sqrt, pw = (cut, f, g) => x => (x < cut ? f(x) : g(x)), park = t => 1 + 2 * Math.ceil(t), solve = (f, y) => Array.from({ length: 401 }, (_, i) => (i - 200) / 20).filter(x => Math.abs(f(x) - y) < 1e-9);
const kind = (p, q, a) => (Math.abs(q(a)) > 1e-9 ? "Boleh langsung" : Math.abs(p(a)) < 1e-9 ? "Bentuk 0/0" : "Penyebut 0, pembilang bukan 0");
const bola = t => 5 * t * t, mobil = t => t * t + 4 * t, avg = (f, a) => h => (h === 0 ? L(k => (f(a + k) - f(a)) / k, 0) : (f(a + h) - f(a)) / h);

verify("Bab 6 Limit Fungsi", chapter, {
  "p0.0": [2 * 2.999 + 1, lim(x => 2 * x + 1, 3)], "p0.1": [lim(x => (x * x - 4) / (x - 2), 2), K], "p0.2": [lim(x => x + 2, 1), 1, [false]], "p0.3": [K],
  "p1.0": (f => [lef(f, 1), rig(f, 1), lim(f, 1)])(pw(1, x => x * x, x => 3 - x)), "p1.1": (f => [lef(f, 0), rig(f, 0), f(0)])(pw(0, x => x + 3, () => 1)),
  "p1.2": [rig(x => x * x + 3, 2), solve(a => 2 * a + 1, 7)[0]], "p1.3": [lef(park, 2), rig(park, 2), park(2)],
  "p2.0": [2 * 4 - 3, 4 + 3, 4 * -3], "p2.1": [lim(x => 3 * x * x - 5 * x + 4, 2), lim(x => x ** 3 + 6, -1)], "p2.2": [K],
  "p2.3": [lim(x => x * x + 3, -1), lim(x => 2 * x - 1, -1), lim(x => (x * x + 3) * (2 * x - 1), -1)],
  "p3.0": [lim(x => (x * x + 1) / (x - 1), 3), lim(x => (x + 6) / (x * x + 4), 0)], "p3.1": [lim(x => (x * x - 3 * x + 4) ** 3, 2), lim(x => s(3 * x + 4), 4)],
  "p3.2": [[kind(x => x + 2, x => x - 1, 2), kind(x => x * x - 9, x => x - 3, 3), kind(x => x + 5, x => x - 5, 5)]], "p3.3": [s(9) / -2, (9 - 8) ** 5, 9 / 4],
  "p4.0": [x => (x === 3 ? 6 : (x * x - 9) / (x - 3)), lim(x => (x * x - 9) / (x - 3), 3)], "p4.1": [lim(x => (x * x + x - 6) / (x * x - 4), 2)],
  "p4.2": [x => (x ** 3 - 8) / (x - 2), lim(x => (x ** 3 - 8) / (x - 2), 2)], "p4.3": [K],
  "p5.0": [K, lim(x => (s(x + 4) - 2) / x, 0)], "p5.1": [lim(x => (x - 9) / (s(x) - 3), 9)], "p5.2": [avg(bola, 2), lim(avg(bola, 2), 0)],
  "p5.3": [(() => { const g = (t => (s(t ** 6) - 1) / (Math.cbrt(t ** 6) - 1))(1.7), o = { "{(t^{2} − 1)/(t^{3} − 1)}": t => (t * t - 1) / (t ** 3 - 1), "{(t − 1)/(t^{3} − 1)}": t => (t - 1) / (t ** 3 - 1), "{(t^{3} − 1)/(t^{2} − 1)}": t => (t ** 3 - 1) / (t * t - 1) }; return Object.keys(o).find(k => Math.abs(o[k](1.7) - g) < 1e-9); })(), lim(x => (s(x) - 1) / (Math.cbrt(x) - 1), 1)],
  e0: (f => [f(0.99), f(1.1), lim(f, 1)])(x => (x * x + x - 2) / (x - 1)), e1: [lim(x => x ** 3 + 4 * x * x - 1, -2), lim(x => (2 * x - 1) * (x + 2), 3)],
  e2: [x => (x * x - 5 * x + 6) / (x - 2), lim(x => (x * x - 5 * x + 6) / (x - 2), 2)], e3: (f => [lef(f, 1), rig(f, 1), [lim(f, 1) !== "tidak ada"]])(pw(1, x => 1 - x, x => x + 1)),
  e4: [lim(x => (4 * x + 5) / (x * x + 2), 1), lim(x => s(x * x - 9), 5)], e5: [lim(x => (s(x + 9) - 3) / x, 0)], e6: [K], e7: [2 * 5 - 3 * 2, 2 * 5 - 2 * 2],
  e8: [lim(x => (2 * x * x - 7 * x - 4) / (x * x - 16), 4)], e9: [solve(a => 9 + a, 11)[0], rig(x => 2 * x + 5, 3)], e10: [solve(a => (4 + a) / 3, 3)[0], lim(x => (x * x + 5) ** 2, 2)],
  e11: [lim(x => (3 * x) / (s(x + 1) - 1), 0)], e12: (f => [f(1.1), f(0.9), lim(f, 1)])(x => (x ** 3 - 1) / (x - 1)), e13: [solve(a => 2 * a * a - 3 * a, 5)],
  e14: (f => [lim(f, 2), lim(f, 1)])(x => (x ** 3 - x * x - 4 * x + 4) / (x * x - 3 * x + 2)), e15: (f => [rig(f, 2), lef(f, 2), lim(f, 2)])(x => (x * x - 4) / Math.abs(x - 2)),
  e16: (c => [lim(c, 5), lim(t => s(c(t)), 5), lim(t => (c(t) - 1) ** 3, 5)])(t => (6 * t + 10) / (t + 5)), e17: [avg(mobil, 3), lim(avg(mobil, 3), 0), solve(t => lim(avg(mobil, t), 0), 16)[0]],
  e18: [0.1 / 2, 0.002 / 2], e19: [(7 + 1) / 2, (7 - 1) / 2, 4 * 3],
  e20: (() => { for (let a = -20; a <= 20; a++) { const b = -4 - 2 * a; if (lim(x => (x * x + a * x + b) / (x - 2), 2) === 7) return [a, b]; } })(), e21: [(9 - 1) / 2, 1 - 4],
  e22: [(25 - 1) / 2, 12 / 3, 2 ** 4], e23: [lim(x => (s(x + 7) - s(2 * x + 5)) / (x - 2), 2), lim(x => (x * x - 4) / (s(x + 7) - 3), 2)],
});
