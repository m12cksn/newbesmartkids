import { chapter } from "../src/data/grade-eleven-linear-programming.ts";
import { K, verify } from "./grade-eleven-verify-kit.mjs";

/* Program linear dihitung ulang: semua perpotongan garis batas diuji ke semua kendala. Kendala = [a, b, tanda, c]. */
const sat = (cs, x, y) => cs.every(([a, b, o, c]) => { const v = a * x + b * y - c; return o === "<" ? v <= 1e-9 : v >= -1e-9; });
const meet = ([a, b, , c], [d, e, , f]) => { const D = a * e - b * d; return D ? [(c * e - b * f) / D, (a * f - c * d) / D] : null; };
const Q = [[1, 0, ">", 0], [0, 1, ">", 0]];
const corners = cs => { const out = []; cs.forEach((p, i) => cs.slice(i + 1).forEach(r => { const m = meet(p, r); if (m && sat(cs, ...m) && !out.some(o => Math.hypot(o[0] - m[0], o[1] - m[1]) < 1e-9)) out.push(m); })); return out; };
const best = (pts, p, q, sign = 1) => pts.reduce((b, c) => (sign * (p * c[0] + q * c[1]) > sign * (p * b[0] + q * b[1]) ? c : b)), val = (c, p, q) => p * c[0] + q * c[1];
const max = (pts, p, q) => val(best(pts, p, q), p, q), min = (pts, p, q) => val(best(pts, p, q, -1), p, q);
const area = pts => { const m = [0, 1].map(i => pts.reduce((s, p) => s + p[i], 0) / pts.length), o = [...pts].sort((a, b) => Math.atan2(a[1] - m[1], a[0] - m[0]) - Math.atan2(b[1] - m[1], b[0] - m[0])); return Math.abs(o.reduce((s, p, i) => { const r = o[(i + 1) % o.length]; return s + p[0] * r[1] - p[1] * r[0]; }, 0)) / 2; };
const ints = (cs, R = 30) => { const out = []; for (let x = 0; x <= R; x++) for (let y = 0; y <= R; y++) if (sat(cs, x, y)) out.push([x, y]); return out; };
/** Bentuk daerah: kosong, tak terbatas (masih ada titik sangat jauh), atau terbatas. */
const kind = cs => { let any = false; for (let x = -20; x <= 20; x += 0.5) for (let y = -20; y <= 20; y += 0.5) if (sat(cs, x, y)) any = true; if (!any) return "Kosong"; for (let t = 0; t < 360; t++) { const a = (t * Math.PI) / 180; for (let s = -20; s <= 20; s += 2) if (sat(cs, 1e6 * Math.round(Math.cos(a) * 100) / 100 + s, 1e6 * Math.round(Math.sin(a) * 100) / 100 + s) || sat(cs, 1 , 1e6)) return "Tak terbatas"; } return "Terbatas"; };
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a)), text = (a, b, o, c) => { const d = g(g(a, b), c), t = (k, v) => (Math.abs(k) === 1 ? v : Math.abs(k) + v); return `${t(a / d, "x")} ${b < 0 ? "−" : "+"} ${t(b / d, "y")} ${o} ${c / d}`; };
/** Gambar yang benar: daerahnya sama dengan sistem sasaran di semua titik uji. */
const picture = (q, cs) => { const p = q.parts[0], hit = p.options.filter((_, k) => { for (let x = -4; x <= 10; x += 0.7) for (let y = -5; y <= 8; y += 0.7) if (sat(p.pics[k].ineqs.map(i => [i.a, i.b, i.op === "≤" ? "<" : ">", i.c]), x, y) !== sat(cs, x, y)) return false; return true; }); return hit.length === 1 ? hit[0] : "tidak tunggal"; };
const P = chapter.practice, E = chapter.assessment;
const F = [[1, 1, "<", 8], [1, 3, "<", 18], ...Q], f = corners(F), R = [[1, 2, "<", 10], [3, 2, "<", 18], ...Q], r = corners(R), name = c => `(${c.join(", ")})`;
const pupuk = [[2, 1, ">", 20], [2, 3, ">", 36], ...Q], kue = [[2, 1, "<", 40], [1, 2, "<", 50], ...Q], bulat = [[1, 2, "<", 7], [2, 1, "<", 7], ...Q], parkir = [[1, 5, "<", 150], [1, 1, "<", 70], ...Q], bus = [[40, 20, ">", 240], [300, 300, ">", 2400], ...Q];
const seg = [[1, 1, "<", 6], [1, 0, "<", 4], [0, 1, "<", 5], ...Q], gomory = [[6, 4, "<", 24], [1, 2, "<", 6], ...Q], ray = [[1, 2, ">", 8], [3, 2, ">", 12], ...Q];
const four = [[1, 2], [6, 1], [5, 5], [2, 6]], pqrs = [[2, 1], [7, 2], [5, 6], [1, 4]], ya = b => (b ? "Memenuhi" : "Tidak memenuhi");

verify("Bab 2 Program Linear", chapter, {
  "p0.0": [(x, y) => 2 * x + y <= 4], "p0.1": [[[4, 1], [1, 3], [2, 0], [0, -2]].map(([x, y]) => ya(3 * x - 2 * y >= 6))],
  "p0.2": [K, 12 / 2, 12 / 3], "p0.3": [text(3, 5, "≤", 30), Math.floor((30 - 20) / 3), [5 * 6 <= 30]],
  "p1.0": [meet(F[0], F[1]), [sat(F, 4, 4), sat(F, 2, 6)]], "p1.1": [(x, y) => x + y <= 5 && y >= x && x >= 1],
  "p1.2": [picture(P[1][2], [[1, 2, "<", 8], [3, 1, ">", 6], ...Q])],
  "p1.3": [corners([[1, 0, "<", 6], [0, 1, "<", 4], [1, 1, ">", 4], ...Q]).length, area(corners([[1, 0, "<", 6], [0, 1, "<", 4], [1, 1, ">", 4], ...Q]))],
  "p2.0": [text(200, 100, "≤", 4000), text(50, 100, "≤", 2500)], "p2.1": [K],
  "p2.2": [text(4, 2, "≥", 40), [[8, 7], [10, 5]].map(([x, y]) => 4 * x + 2 * y >= 40 && 2 * x + 3 * y >= 36)], "p2.3": [K],
  "p3.0": [32, 12 + 25, 30, max(f, 4, 5)], "p3.1": [meet(pupuk[0], pupuk[1]), min(corners(pupuk), 3, 2)],
  "p3.2": [best(corners(kue), 15, 20), max(corners(kue), 15, 20)], "p3.3": [meet(bulat[0], bulat[1]), max(ints(bulat), 1, 1), [false]],
  "p4.0": [-3 / 2, 3 * 4, [false]], "p4.1": [name(best(f, 1, 2)), max(f, 1, 2)], "p4.2": [name(best(f, 1, 5)), max(f, 1, 5)],
  "p4.3": [(4 * 5) / (8 - 3), max(f, 4, 4)],
  "p5.0": [[kind([[1, 1, "<", 3], [1, 1, ">", 5]]), kind([[1, 1, ">", 4], ...Q]), kind([[1, 1, "<", 4], ...Q])]],
  "p5.1": [min(corners([[1, 1, ">", 6], [2, 1, ">", 8], ...Q]), 3, 2), kind([[1, 1, ">", 6], [2, 1, ">", 8], ...Q]) === "Tak terbatas" ? "tidak ada" : "18"],
  "p5.2": [max(corners(seg), 2, 3) < 30 ? "2x + 3y ≤ 30" : "?", corners(seg).length],
  "p5.3": [6 - 2, [2, 4]],
  e0: [(x, y) => x - y >= 1], e1: [text(20, 30, "≤", 600), text(25, 50, "≤", 800)],
  e2: [2 * 5 + 5 * 2, -2 / 5, [2 * 10 === 20]],
  e3: [[6 - 4, 4], area(corners([[1, 1, "<", 6], [0, 1, "<", 4], ...Q])), [[3, 3], [1, 5]].map(([x, y]) => x + y <= 6 && y <= 4)],
  e4: [max(four, 3, -2), min(four, 3, -2)],
  e5: [[kind([...Q, [1, 2, "<", 10]]), kind([...Q, [1, 2, ">", 10]]), kind([[1, 0, ">", 7], [0, 1, ">", 0], [1, 2, "<", 6]]), kind([[1, 0, ">", 0], [1, 0, "<", 3], [0, 1, ">", 1]])]],
  e6: [picture(E[6], [[3, -2, "<", 6]])], e7: [K],
  e8: [[name(best(r, 2, 1)), name(best(r, 1, 1)), name(best(r, 1, 4))]], e9: [(x, y) => 2 * x + 3 * y <= 12 && x >= 2],
  e10: [best(corners(parkir), 2, 5), max(corners(parkir), 2, 5)],
  e11: [min(corners([[1, 1, ">", 5], [1, 3, ">", 9], ...Q]), 2, 3), [false, sat([[1, 1, ">", 5], [1, 3, ">", 9], ...Q], 100, 100)]],
  e12: [[[4, 0], [0, 6]], 0 <= 12 ? "≤" : "≥"], e13: [2 * 6 + 4, 6 + 3 * 4, 50 * 6 + 40 * 4, [true]],
  e14: [(10 - 6) / 4, 6 / 2, max(r, 3, 2)],
  e15: [[3, 6], area(corners([[-2, 1, "<", 0], [1, 1, "<", 9], [0, 1, ">", 0]])), [5 <= 8 && 4 + 5 <= 9]],
  e16: [best(corners(bus), 2, 1.2, -1), min(corners(bus), 2, 1.2)],
  e17: [12 / 3, area(corners([[1, 2, "<", 12], [1, 0, ">", 1], [0, 1, ">", 1]]))],
  e18: [ints([[2, 3, "<", 12]]).length, ints([[2, 3, "<", 12]]).filter(([x, y]) => 2 * x + 3 * y === 12).length],
  e19: [["3x − 7y ≥ 0", "3x − 7y ≤ 0", "7x − 3y ≤ 0"].filter((_, i) => { const h = [(x, y) => 3 * x - 7 * y >= 0, (x, y) => 3 * x - 7 * y <= 0, (x, y) => 7 * x - 3 * y <= 0][i]; for (let x = 1; x < 40; x++) for (let y = 1; y < 40; y++) if (h(x, y) !== 10 * y >= 3 * (x + y)) return false; return true; }).join(), 100 - 30, [25 >= 0.3 * 85]],
  e20: [5 / 2, max(pqrs, 5, -2), min(pqrs, 5, -2)],
  e21: [[[6, 3], [2, 6]], 0 <= 30 ? "≤" : "≥", area([[0, 0], [6, 3], [2, 6]])],
  e22: [max(corners(gomory), 5, 4), best(ints(gomory), 5, 4), max(ints(gomory), 5, 4)],
  e23: [min(corners(ray), 2, 4), [corners(ray).filter(c => Math.abs(val(c, 2, 4) - 16) < 1e-9).length > 1, sat(ray, 4, 2) && 2 * 4 + 4 * 2 === 16, false]],
});
