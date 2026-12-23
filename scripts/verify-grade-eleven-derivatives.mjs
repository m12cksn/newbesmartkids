import { chapter } from "../src/data/grade-eleven-derivatives.ts";
import { deriv, K, verify } from "./grade-eleven-verify-kit.mjs";

/* Turunan dihitung numerik dari fungsi asal; titik nol dicari dengan pergantian tanda pada grid halus. */
const s = Math.sqrt, rd = v => { for (let d = 1; d <= 24; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-5) return Math.round(v * d) / d || 0; return v; };
const D = f => x => deriv(f, x, 1e-3), at = (f, x) => rd(deriv(f, x, 1e-3)), D2 = f => x => (f(x + 1e-3) - 2 * f(x) + f(x - 1e-3)) / 1e-6;
const zeros = (g, a, b) => { const o = [], N = 4000, h = (b - a) / N; for (let i = 0; i <= N; i++) { const x = a + i * h + 1e-4 * Math.PI, y = x + h; if (g(x) * g(y) < 0) { let l = x, r = y; for (let k = 0; k < 60; k++) { const m = (l + r) / 2; if (g(l) * g(m) <= 0) r = m; else l = m; } o.push(rd((l + r) / 2)); } } return o; };
const cp = (f, a = -8, b = 8) => zeros(D(f), a, b), pt = f => x => [x, rd(f(x))], tan = (f, a) => [[a, f(a)], [a + 1, f(a) + at(f, a)]], best = (f, a, b, sg = 1) => { let x = a; for (let i = 0; i <= 60000; i++) { const t = a + ((b - a) * i) / 60000; if (sg * f(t) > sg * f(x)) x = t; } return Math.round(x * 1000) / 1000; };
const max = f => x => D2(f)(x) < 0, kind = (f, x) => (D(f)(x) > 0 ? "Naik" : "Turun"), one = (f, a, h) => rd((f(a + h) - f(a)) / h);
const mx = (f, l = -8, h = 8) => cp(f, l, h).filter(max(f)), mn = (f, l = -8, h = 8) => cp(f, l, h).filter(x => !max(f)(x)), infl = (f, l = -8, h = 8) => zeros(D2(f), l, h);
const pic = (q, ok) => { const p = q.parts[0], hit = p.options.filter((_, i) => ok(p.pics[i].pieces[0].f)); return hit.length === 1 ? hit[0] : "?"; };
const pw = (c, f, g) => x => (x < c ? f(x) : g(x)), Pq = chapter.practice, E = chapter.assessment, sekan = (f, a) => h => (h === 0 ? at(f, a) : (f(a + h) - f(a)) / h);
const cubic = x => x ** 3 - 6 * x * x + 9 * x;

verify("Bab 7 Turunan", chapter, {
  "p0.0": [(9 - 1) / 2, sekan(x => x * x, 1), at(x => x * x, 1)], "p0.1": [at(x => x * x, 2), tan(x => x * x, 2)], "p0.2": [-1 / at(x => x * x, 2), [[2, 4], [6, 3]]], "p0.3": [(7 - 3) / 2, [[1, 3], [3, 7]]],
  "p1.0": [D(x => 3 * x * x), at(x => 3 * x * x, -1)], "p1.1": (f => [one(f, 2, -1e-3), one(f, 2, 1e-3), one(f, 2, -1e-3) === one(f, 2, 1e-3) ? "0" : "tidak ada"])(x => Math.abs(x - 2)),
  "p1.2": [sekan(x => x * x + 4 * x, 1), at(x => x * x + 4 * x, 1)], "p1.3": [K],
  "p2.0": [D(x => 4 * x ** 3 - 5 * x * x + 7 * x - 2)], "p2.1": [D(x => 6 * s(x) + 2 / x ** 2)], "p2.2": (f => [at(f, 2), zeros(x => D(f)(x) - 21, -9, 9)])(x => x ** 3 - 6 * x), "p2.3": (f => [[1, f(1)], at(f, 1), tan(f, 1)])(x => x ** 3 - 2 * x),
  "p3.0": [D(x => (2 * x + 1) * (x * x - 3))], "p3.1": (f => [rd(D(f)(3) * 25), at(f, -1), at(f, 5)])(x => (3 * x - 1) / (x + 2)),
  "p3.2": (f => [Object.entries({ "5(2x − 3)^{4}": x => 5 * (2 * x - 3) ** 4, "10(2x − 3)^{4}": x => 10 * (2 * x - 3) ** 4, "10(2x − 3)^{5}": x => 10 * (2 * x - 3) ** 5 }).find(([, g]) => Math.abs(g(3) - D(f)(3)) < 1e-3)[0], at(f, 2)])(x => (2 * x - 3) ** 5), "p3.3": (f => [f(4), at(f, 4)])(x => s(x * x + 9)),
  "p4.0": (f => [pt(f)(cp(f)[0]), [kind(f, 1), kind(f, 5)]])(x => x * x - 6 * x + 5), "p4.1": (f => [cp(f), rd(f(mx(f)[0])), rd(f(mn(f)[0]))])(x => x ** 3 - 3 * x * x - 9 * x + 5),
  "p4.2": (f => [[kind(f, -3), kind(f, 0), kind(f, 2)], max(f)(-2) ? "maksimum setempat" : "?"])(x => x ** 3 / 3 + x * x / 2 - 2 * x), "p4.3": [[cp(x => x ** 3).length === 0, infl(x => x ** 4).length > 0, infl(x => x ** 3).includes(0)]],
  "p5.0": (f => [rd(f(best(f, 0, 3, -1))), rd(f(best(f, 0, 3)))])(x => x ** 3 - 3 * x + 1), "p5.1": (f => [best(f, 0, 20), f(10)])(x => x * (40 - 2 * x)), "p5.2": (f => [best(f, 0, 6), f(2)])(x => x * (12 - 2 * x) ** 2), "p5.3": (f => [best(f, 1, 61, -1), f(20)])(x => x + 400 / x),
  "p6.0": [D(cubic), cp(cubic), rd(D2(cubic)(2))], "p6.1": (f => [cp(f, 0, 5)[0], f(2), at(f, 4)])(t => 20 * t - 5 * t * t), "p6.2": (f => [at(f, 2), Math.round(D2(f)(2)), infl(f)[0]])(t => 2 * t ** 3 - 3 * t * t + 4), "p6.3": [K],
  "p7.0": (f => [zeros(f, -8, 8), f(0), pt(f)(cp(f)[0])])(x => x * x - 4 * x + 3), "p7.1": [pic(Pq[7][1], g => [-2, -1, 0.5, 1, 2].every(x => Math.abs(g(x) - (x ** 3 - 3 * x)) < 1e-9))], "p7.2": [pt(cubic)(mx(cubic)[0]), pt(cubic)(mn(cubic)[0]), pt(cubic)(infl(cubic)[0])], "p7.3": [K],
  e0: (f => [(f(4) - f(2)) / 2, at(f, 2)])(x => x * x - x), e1: (f => [D(f), at(f, 1)])(x => 5 * x ** 3 - 2 * x + 9), e2: (f => [pt(f)(cp(f)[0]), kind(f, 0) === "Naik" && kind(f, -6) === "Turun" ? "x > −4" : "?"])(x => x * x + 8 * x + 3),
  e3: (f => [zeros(f, -8, 8), pt(f)(cp(f)[0]), f(50) < 0 ? "bawah" : "atas"])(x => -x * x + 2 * x + 3), e4: (f => [Math.round(one(f, 1, -1e-6) * 1e3) / 1e3, one(f, 1, 1e-6), [true]])(pw(1, x => x * x, x => 2 * x - 1)), e5: [D(x => (x * x + 1) * (3 * x - 2))],
  e6: [best(x => x * (24 - x), 0, 24), 144], e7: [pic(E[7], g => [[-2, 1], [0, -1], [3, 1]].every(([x, t]) => Math.sign(D(g)(x)) === t))],
  e8: (f => { const a = zeros(x => D(f)(x) - 5, -9, 9)[0]; return [pt(f)(a), tan(f, a)]; })(x => x * x - 3 * x), e9: [D(x => 4 * x * s(x) - 6 / x)],
  e10: (f => [cp(f, 0, 6), Math.abs(f(2) - f(0)) + Math.abs(f(4) - f(2))])(t => t ** 3 - 9 * t * t + 24 * t), e11: (f => [cp(f), rd(f(mn(f)[0])), rd(f(mx(f)[0]))])(x => x ** 4 - 2 * x * x),
  e12: [10 - 6, at(x => x * x + 4 * x, 2)], e13: (f => [[...cp(f, -5, 0.9), ...cp(f, 1.1, 6)], at(f, 3)])(x => (x * x) / (x - 1)),
  e14: (() => { for (let a = -12; a <= 12; a++) for (let b = -12; b <= 12; b++) if (3 + 2 * a + b === 0 && 27 - 6 * a + b === 0) { const f = x => x ** 3 + a * x * x + b * x; return [a, b, rd(f(mx(f)[0]))]; } })(),
  e15: (g => [zeros(g, -5, 6).find(z => g(z - 0.1) > 0), zeros(g, -5, 6).find(z => g(z - 0.1) < 0), cp(g)[0]])(E[15].scene.pieces[0].f), e16: [zeros(p => -3 - (2 * p * 1 - p * p), -9, 9), 2 * 3],
  e17: (() => { for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) { const f = x => a * x * x + b * x; if (f(2) === 4 && at(f, 2) === 8) return [a, b]; } })(), e18: (L => { const r = best(L, 0.5, 6.5, -1); return [r, 16 / r ** 2, rd(L(r))]; })(r => 2 * r * r + 32 / r),
  e19: [-rd(cubic(mx(cubic)[0])), -rd(cubic(mn(cubic)[0])) || 0, [infl(cubic)[0], rd(cubic(2) - 2)]], e20: [at(x => x * x, 2), 4 - 2 * 4], e21: [3 * at(x => x * x, 2), at(x => (x * x - 3) ** 4, 2), at(x => s(5 * x - 1), 2)],
  e22: (h => [h(best(h, 0, 8)), zeros(t => h(t) - 60, 0, 8), at(h, 6)])(t => 40 * t - 5 * t * t), e23: (f => [pt(f)(mn(f, 0.5, 8)[0]), pt(f)(mx(f, -8, -0.5)[0]), [zeros(f, 0.1, 9).length > 0, f(-2) < f(2)]])(x => x + 4 / x),
}, { A: 6, B: 6, C: 6, D: 6 });
