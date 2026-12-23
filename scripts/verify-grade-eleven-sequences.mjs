import { chapter } from "../src/data/grade-eleven-sequences.ts";
import { K, verify } from "./grade-eleven-verify-kit.mjs";

/* Dihitung dengan menuliskan suku satu per satu, tanpa memakai rumus suku ke-n atau jumlah. */
const run = (a, next, n) => { const o = [a]; while (o.length < n) o.push(next(o[o.length - 1], o.length)); return o; }, last = l => l[l.length - 1], sum = l => l.reduce((a, b) => a + b, 0);
const ar = (a, b, n) => run(a, v => v + b, n), geo = (a, r, n) => run(a, v => v * r, n), first = ok => { let k = 1; while (!ok(k)) k++; return k; };
const ann = (M, i, n) => { let lo = 0, hi = 3 * M; for (let t = 0; t < 200; t++) { const A = (lo + hi) / 2; let s = M; for (let k = 0; k < n; k++) s = s * (1 + i) - A; if (s > 0) lo = A; else hi = A; } return Math.round(lo * 1e8) / 1e8; };
const each = (word, n) => Array.from({ length: n }, (_, i) => word[i % word.length]), fib = () => { const f = [1, 1]; while (f.length < 10) f.push(f.at(-1) + f.at(-2)); return f; };
const kind = l => (l.every((v, i) => i === 0 || v - l[i - 1] === l[1] - l[0]) ? "Aritmetika" : l.every((v, i) => i === 0 || Math.abs(v / l[i - 1] - l[1] / l[0]) < 1e-9) ? "Geometri" : "Bukan keduanya");
const diffu = s => n => s(n) - s(n - 1), scan = ok => Array.from({ length: 201 }, (_, i) => i - 100).filter(ok), lamp = each(["merah", "merah", "kuning", "hijau", "biru"], 2026), bar = each([..."BARISAN"], 100);
const q2 = (a, d1, d2, n) => { let v = a, d = d1; for (let i = 1; i < n; i++) { v += d; d += d2; } return v; };
const poly3 = (f) => x => { const [a, b, c] = [f(1), f(2), f(3)], A = (c - 2 * b + a) / 2, B = b - a - 3 * A; return A * x * x + B * x + a - A - B; };

verify("Bab 5 Barisan", chapter, {
  "p0.0": [diffu(n => n * n + 3 * n), 40 - 28, 25 + 15], "p0.1": [last(bar), bar.filter(c => c === "A").length],
  "p0.2": [1 / 56, sum(Array.from({ length: 9 }, (_, i) => 1 / ((i + 1) ** 2 + i + 1)))], "p0.3": [fib()[6], fib()[9]],
  "p1.0": [last(ar(12, 3, 15)), ar(12, 3, 60).indexOf(72) + 1], "p1.1": [(37 - 17) / 5, 17 - 3 * 4, x => 5 + (x - 1) * 4],
  "p1.2": [6 - 4, poly3(n => q2(3, 4, 2, n)), q2(3, 4, 2, 20)], "p1.3": [35 / 5, ar(8, 7, 6).slice(1, 5)],
  "p2.0": [2, last(geo(3, 2, 8))], "p2.1": [Math.cbrt(162 / 6), 6 / 3, last(geo(2, 3, 6))], "p2.2": [[[1, 4, 9, 16], [8, 4, 2, 1], [5, 9, 13, 17], [2, -6, 18, -54]].map(kind)],
  "p2.3": [last(geo(0.1, 2, 11)), first(k => last(geo(0.1, 2, k + 1)) > 1000)],
  "p3.0": [last(ar(5, 3, 10)), sum(ar(5, 3, 10))], "p3.1": [sum(geo(3, 2, 8))], "p3.2": [last(ar(15, 5, 10)), sum(ar(15, 5, 10))], "p3.3": [3, 10 - 3 - 3, 210, [kind([1, 2, 3, 4].map(n => 2 * n * n + n - 2 * (n - 1) ** 2 - (n - 1))) === "Aritmetika"]],
  "p4.0": [120 / 20, last(geo(200, 2, 7))], "p4.1": [1.02, Math.round(last(geo(50000, 1.02, 4)))], "p4.2": [last(geo(80, 0.5, 4)), 4 * first(k => last(geo(80, 0.5, k + 1)) === 5)], "p4.3": [K, last(geo(20, 0.9, 4))],
  "p5.0": [last(ar(5, 0.5, 4)), last(geo(5, 1.1, 4))], "p5.1": [12 / 12, 24, Math.round(last(geo(2000, 1.01, 25)))], "p5.2": [ann(2.1, 0.1, 2), 0.21, 2.1 * 1.1 - ann(2.1, 0.1, 2)], "p5.3": [[true, false, true]],
  e0: [diffu(n => n * n + 2 * n), 120 - 99], e1: [last(geo(5, 3, 6)), geo(5, 3, 9).indexOf(3645) + 1], e2: [last(geo(1000, 1.2, 4)), first(k => last(geo(1000, 1.2, k + 1)) > 2000)],
  e3: [16 / 4, 10 - 8, last(ar(2, 4, 20))], e4: [scan(k => k > 0 && k % 4 === 0).length, sum(scan(k => k > 0 && k % 4 === 0))], e5: [4000 * 0.06 * 1.5, 4.36],
  e6: [last(lamp), lamp.filter(c => c === "merah").length], e7: [scan(x => x * x === 100)], e8: [last(geo(160, 0.5, 5)), 100 * 0.5 ** 2, 5 * first(k => last(geo(160, 0.5, k + 1)) === 1.25)],
  e9: [poly3(n => q2(5, 3, 2, n)), first(n => q2(5, 3, 2, n) === 404)], e10: [first(k => sum(geo(2, 3, k)) === 728), last(geo(2, 3, 6))],
  e11: [ann(5.5, 0.2, 2), ann(5.5, 0.2, 2) - 1.1, (5.5 * 1.2 - ann(5.5, 0.2, 2)) * 0.2], e12: [1 / 99, sum(Array.from({ length: 10 }, (_, i) => 1 / ((2 * i + 1) * (2 * i + 3))))],
  e13: [Math.cbrt(-8), 12 / 4, last(geo(3, -2, 8))], e14: [last(ar(500, 100, 4)), first(k => last(geo(400, 1.25, k + 1)) > last(ar(500, 100, k + 1))), K],
  e15: [(() => { for (let b = 1; b < 12; b++) if ((12 - b) ** 2 + 144 === (12 + b) ** 2) return [12 - b, 12, 12 + b]; })(), 54], e16: [first(k => sum(ar(3, 2, k)) === 120), last(ar(3, 2, 10))],
  e17: [Math.round((last(geo(1, 1.01, 13)) - 1) * 1e4) / 100, last(geo(1, 1.01, 13)) > 1.125 ? "bank P" : "bank Q"], e18: [diffu(n => n ** 3), 1000 - 729],
  e19: [scan(a => a > 0 && (a + 3) ** 2 === a * (a + 9))[0], 6 / 3, last(geo(3, 2, 5))], e20: [last(geo(64, 0.75, 4)), 26 + 27],
  e21: [ar(100, 1, 900).filter(v => v % 12 === 0).length, ar(100, 1, 900).filter(v => v % 12 === 0 && v % 5).length], e22: [last(geo(16, 0.75, 4)), 16 + 2 * sum(geo(12, 0.75, 3))],
  e23: [ann(3.31, 0.1, 3), 3 * ann(3.31, 0.1, 3), last(ar(3.31, 0.331, 4)), [3 * ann(3.31, 0.1, 3) < 4.303]],
});
