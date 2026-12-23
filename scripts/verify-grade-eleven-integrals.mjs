import { chapter } from "../src/data/grade-eleven-integrals.ts";
import { deriv, K, verify } from "./grade-eleven-verify-kit.mjs";

/* Antiturunan diperiksa dengan menurunkan jawaban ({ d: f }); nilai fungsi dihitung dengan integrasi numerik dari titik yang diketahui. */
const s = Math.sqrt, rd = v => { for (let d = 1; d <= 24; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-5) return Math.round(v * d) / d || 0; return v; };
const area = (f, a, b) => { const N = 400, h = (b - a) / N; let t = f(a) + f(b); for (let i = 1; i < N; i++) t += (i % 2 ? 4 : 2) * f(a + i * h); return (t * h) / 3; };
const from = (f, x0, y0) => x => rd(y0 + area(f, x0, x)), at = (F, x) => rd(deriv(F, x, 1e-3)), same = (F, f) => [0.7, 1.3, 2.9].every(x => Math.abs(deriv(F, x) - f(x)) < 1e-5);
const zeros = (g, a, b) => { const o = [], N = 2000, h = (b - a) / N; for (let i = 0; i < N; i++) { let l = a + i * h + 1e-4 * Math.PI, r = l + h; if (g(l) * g(r) < 0) { for (let k = 0; k < 60; k++) { const m = (l + r) / 2; if (g(l) * g(m) <= 0) r = m; else l = m; } o.push(rd((l + r) / 2)); } } return o; };
const pick = (opts, ok) => { const h = Object.keys(opts).filter(k => ok(opts[k])); return h.length === 1 ? h[0] : "?"; }, d = f => ({ d: f }), E = chapter.assessment;
const pics = E[3].parts[0].pics.map(p => p.pieces.every(c => { const g = x => c.f(x); return Math.abs(deriv(g, 0.5) - 1) < 1e-6 && Math.abs(deriv(g, -1) + 2) < 1e-6; }));

verify("Bab 8 Integral Tak Tentu", chapter, {
  "p0.0": [[same(x => x ** 4, x => 4 * x ** 3), same(x => 3 * x * x, x => x ** 3), same(x => 5 * x - 2, () => 5)]], "p0.1": [d(x => 6 * x * x - 8 * x + 3)], "p0.2": [d(x => 10 * x ** 4), 10], "p0.3": (F => [F, F(5)])(from(t => 4 * t + 3, 0, 0)),
  "p1.0": [3, at(x => x * x + 3, 1)], "p1.1": [pick({ "x^{2} + 4x − 7": x => x * x + 4 * x - 7, "(x + 2)^{2}": x => (x + 2) ** 2, "x^{2} + 4": x => x * x + 4 }, F => !same(F, x => 2 * x + 4))], "p1.2": [8 - 3, 20 + 8 - 3], "p1.3": (F => [F(0), F(0), [false]])(from(x => 3 * x * x, 2, 5)),
  "p2.0": [d(x => 4 * x ** 3 + 6 * x)], "p2.1": [d(x => 3 * s(x))], "p2.2": [d(x => 6 / x ** 4)], "p2.3": [[-2, -1, 1 / 3, 0].map(n => (Math.abs(n + 1) > 1e-9 ? "Dapat" : "Tidak dapat"))],
  "p3.0": [d(x => 3 * x * x - 4 * x + 5)], "p3.1": [x => (x + 3) * (x - 1), d(x => (x + 3) * (x - 1))], "p3.2": [d(x => 2 * deriv(t => t ** 3, x) - 3 * deriv(t => 2 * t * t, x)), at(x => x ** 3, 2)], "p3.3": [d(x => (x === 0 ? -6 : (x ** 4 - 6 * x * x) / (x * x))), K],
  "p4.0": (F => [F(0), F, F(3)])(from(x => 2 * x + 3, 1, 9)), "p4.1": (F => [F, F(0)])(from(x => 6 * x * x - 2, -1, 4)), "p4.2": (g => [g, from(g, 0, -1)])(from(x => 12 * x, 0, 5)), "p4.3": [K],
  "p5.0": (F => [F, F(4)])(from(t => 2 * t + 3, 0, 0)), "p5.1": (v => { const h = from(v, 0, 15); return [v, h, zeros(h, 0, 9)[0]]; })(from(() => -10, 0, 10)), "p5.2": (F => [F, F(10)])(from(x => 4 * x + 20, 0, 300)), "p5.3": (F => [F(5), zeros(t => F(t) - 350, 0, 20)[0]])(from(t => 6 * t, 0, 50)),
  e0: [d(x => 12 * x ** 3 - 6 * x)], e1: [d(x => 8 / x ** 3)], e2: (F => [F(0), F(0), F(3)])(from(x => 4 * x - 1, 2, 3)), e3: [["A", "B", "C"].filter((_, i) => pics[i]).join()], e4: [d(x => 9 * x * x + 2 * x - 7)], e5: (F => [F, F(3)])(from(t => 6 * t + 2, 0, 5)),
  e6: [10 / 2, area(x => 3 * x * x + 10 * x, 0, 1)], e7: [rd(Math.log2(2 * s(2))), d(x => 5 * x * s(x))], e8: (F => [F, F(zeros(x => 3 * x * x - 12, 0, 5)[0])])(from(x => 3 * x * x - 12, 1, -6)), e9: [7 - -2, 4 + 9],
  e10: [x => (2 * x - 3) ** 2, d(x => (2 * x - 3) ** 2)], e11: (F => [F(0), F(20)])(from(x => 6 * x + 10, 10, 650)), e12: (F => [at(F, 1), pick({ "3(x^{2} + 1)^{2}": x => 3 * (x * x + 1) ** 2, "6x(x^{2} + 1)^{3}": x => 6 * x * (x * x + 1) ** 3, "6x(x^{2} + 1)^{2}": x => 6 * x * (x * x + 1) ** 2 }, g => [0.4, 0.9, 1.2].every(x => Math.abs(deriv(F, x) - g(x)) < 1e-4))])(x => (x * x + 1) ** 3),
  e13: [d(x => 9 / x ** 4 + 1 / s(x))], e14: (g => [g, from(g, 1, 2)])(from(x => 6 * x - 4, 1, 3)), e15: [[1, -1].map(x => -(x ** 3 - 3 * x)), at(x => x ** 3 - 3 * x, 2)], e16: (F => [rd((deriv(F, 1) + deriv(F, -1)) / 2), rd((deriv(F, 1) - deriv(F, -1)) / 2), d(x => -10 * x + 6)])(x => 2 * x ** 3 - 5 * x * x),
  e17: (stop => [stop(20)[0], stop(20)[1], stop(40)[1]])(v0 => { const v = from(() => -4, 0, v0), t = zeros(v, 0, 20)[0]; return [t, rd(area(v, 0, t))]; }), e18: (F => [F(zeros(x => 3 * x * x - 6 * x, 0.5, 5)[0]), zeros(x => deriv(t => 3 * t * t - 6 * t, x), -5, 5)[0], F(-1)])(from(x => 3 * x * x - 6 * x, 0, 1)),
  e19: [rd(Math.log2(deriv(x => 4 * x ** 2.5, 2) / deriv(x => 4 * x ** 2.5, 1))), rd(deriv(x => 4 * x ** 2.5, 1)), [false]], e20: (F => [zeros(x => 2 * x - 4, -9, 9)[0], F, F(0)])(from(x => 2 * x - 4, 2, 3)), e21: [zeros(x => 2 * x - 6, -9, 9)[0], 6 * 3 - 4 - 9],
  e22: [d(x => (x + 2) ** 2 / x ** 4)], e23: (p => { const t = zeros(u => p(u) - (4 * u + 12), 0, 20)[0]; return [t, p(t), 2 * t]; })(from(t => 2 * t, 0, 0)),
});
