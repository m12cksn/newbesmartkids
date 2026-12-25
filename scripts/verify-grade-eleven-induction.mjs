import { chapter } from "../src/data/grade-eleven-induction.ts";
import { K, verify } from "./grade-eleven-verify-kit.mjs";

const sum = (f, a, b) => { let s = 0; for (let i = a; i <= b; i++) s += f(i); return s; };
const rec = (a, next, n) => { let v = a; for (let i = 1; i < n; i++) v = next(v); return v; };
const prime = v => { if (v < 2) return false; for (let d = 2; d < v; d++) if (v % d === 0) return false; return true; };
const fact = n => (n ? n * fact(n - 1) : 1), range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const from = ok => { let m = 1; for (let i = 1; i <= 40; i++) if (!ok(i)) m = i + 1; return m; };
const pick = (n, table) => { const hit = Object.entries(table).filter(([, f]) => range(1, n.length).every(i => f(i) === n[i - 1])).map(([k]) => k); if (hit.length !== 1) throw new Error(`rumus tidak tunggal: ${hit}`); return hit[0]; };
/** Kecocokan aljabar: pilihan yang nilainya sama dengan sasaran untuk beberapa k. */
const same = (goal, table) => { const hit = Object.entries(table).filter(([, f]) => range(1, 6).every(k => Math.abs(f(k) - goal(k)) < 1e-6)).map(([k]) => k); if (hit.length !== 1) throw new Error(`bentuk tidak tunggal: ${hit}`); return hit[0]; };
const hanoi = n => (n ? 2 * hanoi(n - 1) + 1 : 0);
const r2 = []; { let a = 1, b = 5; for (let i = 0; i < 6; i++) { r2.push(a); [a, b] = [b, 5 * b - 6 * a]; } }

verify("Bab 1 Induksi Matematika", chapter, {
  "p0.0": [sum(i => 2 * i - 1, 1, 7), sum(i => 2 * i - 1, 1, 8) - sum(i => 2 * i - 1, 1, 7)],
  "p0.1": [x => 4 + 3 * (x - 1), 4 + 3 * 9],
  "p0.2": [same(k => 4 * (k + 1), { "4k + 1": k => 4 * k + 1, "4(k + 1)": k => 4 * k + 4, "4k": k => 4 * k }), same(k => sum(i => 4 * i, 1, k + 1), { "2k(k + 2)": k => 2 * k * (k + 2), "2(k + 1)(k + 1)": k => 2 * (k + 1) ** 2, "2(k + 1)(k + 2)": k => 2 * (k + 1) * (k + 2) })],
  "p0.3": [25 - 5 + 41, 41 * 41 - 41 + 41, [prime(1681), !prime(1681)]],
  "p1.0": [3, K], "p1.1": [K], "p1.2": [K], "p1.3": [1, 1 + 1, [true, false]],
  "p2.0": [sum(i => 1 / (i * (i + 1)), 1, 4), 1 / 30, sum(i => 1 / (i * (i + 1)), 1, 5)],
  "p2.1": [sum(i => i * i, 1, 6), 49, sum(i => i * i, 1, 7)],
  "p2.2": [k => k * k + k + 2 * (k + 1)],
  "p2.3": [same(k => sum(i => 2 ** i, 0, k + 1), { "4^{k + 1} − 1": k => 4 ** (k + 1) - 1, "2^{k + 2} − 1": k => 2 ** (k + 2) - 1, "2^{2k + 2} − 1": k => 2 ** (2 * k + 2) - 1 }), sum(i => 2 ** i, 0, 9)],
  "p3.0": [x => 5 + 8 * (x - 1), rec(5, v => v + 8, 20)],
  "p3.1": [x => 2 + (x - 1) * 3 + ((x - 1) * (x - 2)) / 2, 2 + sum(i => i + 2, 1, 9)],
  "p3.2": [rec(1, v => 2 * v + 3, 3), rec(1, v => 2 * v + 3, 5), pick(range(1, 6).map(i => rec(1, v => 2 * v + 3, i)), { "a_n = 2^{n} − 1": i => 2 ** i - 1, "a_n = 4n − 3": i => 4 * i - 3, "a_n = 2^{n + 1} − 3": i => 2 ** (i + 1) - 3 })],
  "p3.3": [hanoi(3), hanoi(5)],
  "p4.0": [48 / 6, 342 / 6], "p4.1": [8 - 3, (64 - 9) / 5], "p4.2": [K],
  "p4.3": [k => (k + 1) ** 3 + 2 * (k + 1) - k ** 3 - 2 * k, [range(1, 50).every(k => ((k + 1) ** 3 + 2 * (k + 1) - k ** 3 - 2 * k) % 3 === 0)]],
  "p5.0": [range(1, 6).filter(i => !(2 ** i > i * i)), from(i => 2 ** i > i * i)],
  "p5.1": [range(1, 30).find(i => !prime(i * i + i + 11)), 10 * 10 + 10 + 11], "p5.2": [K],
  "p5.3": [from(i => 2 ** i >= 10 * i), 2 ** 6 - 60],
  e0: [sum(i => i, 1, 8), same(k => sum(i => i, 1, k + 1), { "{k(k + 2)/2}": k => k * (k + 2) / 2, "{(k + 1)(k + 2)/2}": k => (k + 1) * (k + 2) / 2, "{(k + 1)^{2}/2}": k => (k + 1) ** 2 / 2 })],
  e1: [sum(i => 3 * i - 1, 1, 4), 3 * 5 - 1, sum(i => 3 * i - 1, 1, 5)],
  e2: [9 ** 5 - 1 - 9 * (9 ** 4 - 1), (729 - 1) / 8],
  e3: [0, K, [true]],
  e4: [x => 6 + 4 * (x - 1), range(1, 99).find(i => 6 + 4 * (i - 1) === 102)],
  e5: [range(1, 6).filter(i => !(fact(i) > 2 ** i)), from(i => fact(i) > 2 ** i)],
  e6: [[false, true, 3 + 6 === 9 && (3 * 2 * 3) / 2 === 9]],
  e7: [sum(i => i ** 3, 1, 3), 4 ** 3, sum(i => i ** 3, 1, 4)],
  e8: [K], e9: [K, range(1, 100).filter(i => i === i + 1).length],
  e10: [rec(3, v => 2 * v - 1, 4), pick(range(1, 6).map(i => rec(3, v => 2 * v - 1, i)), { "a_n = 2^{n} + 1": i => 2 ** i + 1, "a_n = 3 · 2^{n − 1}": i => 3 * 2 ** (i - 1), "a_n = 2n + 1": i => 2 * i + 1 }), rec(3, v => 2 * v - 1, 10)],
  e11: [1.5 ** 3, 1 + 3 * 0.5, K],
  e12: [40 * 40 + 40 + 41, Math.sqrt(1681), [!prime(1681), false]],
  e13: [K],
  e14: [k => (k + 1) ** 3 - (k + 1) - k ** 3 + k, 125 - 5 - 64 + 4, K],
  e15: [from(i => 2 ** i > 2 * i + 1), 2 ** 3, 2 * 3 + 1],
  e16: [hanoi(6), hanoi(8) - hanoi(6)],
  e17: [K],
  e18: [32, (6 ** 4 - 6 * 6 ** 3 + 23 * 36 - 18 * 6 + 24) / 24, [false]],
  e19: [sum(i => i * fact(i), 1, 5), same(k => sum(i => i * fact(i), 1, k + 1), { "2(k + 1)! − 1": k => 2 * fact(k + 1) - 1, "(k + 2)! − 1": k => fact(k + 2) - 1, "(2k + 2)! − 1": k => fact(2 * k + 2) - 1 })],
  e20: [5 ** 6 - 1 - 25 * (5 ** 4 - 1), (5 ** 6 - 1) / 24],
  e21: [(() => { const s = new Set([1]); for (let i = 1; i < 30; i++) if (s.has(i)) s.add(i + 2); return [5, 8, 11, 20].map(i => (s.has(i) ? "Dijamin benar" : "Belum tentu")); })()],
  e22: [r2[3], r2[4], pick(r2, { "a_n = 4n − 3": i => 4 * i - 3, "a_n = 5^{n − 1}": i => 5 ** (i - 1), "a_n = 3^{n} − 2^{n}": i => 3 ** i - 2 ** i })],
  e23: [sum(i => i * i, 1, 4) - 64 / 3, k => k ** 3 / 3 + (k + 1) ** 2 - (k + 1) ** 3 / 3, [range(1, 50).every(k => k ** 3 / 3 + (k + 1) ** 2 > (k + 1) ** 3 / 3)]],
});
