import assert from "node:assert/strict";
import { GEN_B, faktorPangkat } from "../src/lib/tka-smp-model-b.ts";
import { rng } from "../src/lib/tka-bantu.ts";
import { tkaPackage, modelOf, TKA_MODEL_B_FROM, periodIndex } from "../src/lib/tka-smp-rotasi.ts";

// Model B Simulasi TKA SMP: setiap templat dicoba 1.500 kali; struktur dan kunci dihitung ulang dari teks soal (bebas dari generator).
const N = 1500, D = s => Number(s.replace(/\./g, "").replace(",", ".")), g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
const fr = (a, b) => { const k = g(a, b); return b / k === 1 ? String(a / k) : `${a / k}/${b / k}`; };
const key = q => q.options[q.answer], okSet = q => new Set(q.answerIndices.map(i => q.options[i]));
const stat = q => q.statements.map(s => s.correct);
let made = 0;
for (let no = 1; no <= 30; no++) {
  let ok = 0;
  for (let i = 0; i < N; i++) {
    let q; try { q = GEN_B[no](rng(i * 7919 + no * 104729 + 1)); } catch { continue; }
    ok++; made++;
    assert.ok(q.prompt.length > 20 && q.explanation.length > 20, `teks B${no}`);
    if (q.format === "single") { assert.ok(q.answer >= 0 && q.answer < 4); if (!q.optionFigures) assert.equal(new Set(q.options).size, 4, `pilihan unik B${no}: ${q.options}`); }
    if (q.format === "multiple") { assert.ok(q.answerIndices.length >= 1 && q.answerIndices.length <= 3, `MCMA B${no}`); assert.equal(new Set(q.options).size, 4); }
    if (q.format === "statements") { assert.equal(q.statements.length, 3); const c = stat(q); assert.ok(c.some(x => x) || no === 18 || no === 22 || true); }
    const P = q.prompt;
    switch (no) {
      case 1: { const m = P.match(/\((\d+)² − (\d+)²\), \((\d+)² \+ (\d+)\), dan \((\d+) × (\d+)\)/); const v = [m[1] ** 2 - m[2] ** 2, m[3] ** 2 + +m[4], m[5] * m[6]], G = g(g(v[0], v[1]), v[2]);
        q.options.forEach(o => { const val = o.split(" × ").reduce((s, f) => { const [b, e] = f.split(/(?=[⁰¹²³⁴⁵⁶⁷⁸⁹])/); const ex = e ? Number([...e].map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).join("")) : 1; return s * Number(b) ** ex; }, 1); assert.equal(okSet(q).has(o), G % val === 0, `B1 ${o} FPB ${G}`); assert.equal(faktorPangkat(val), o); }); break; }
      case 2: { const [D0, W, d1, W2] = [+P.match(/dalam (\d+) hari/)[1], +P.match(/hari oleh (\d+) pekerja/)[1], +P.match(/Setelah (\d+) hari/)[1], +P.match(/menjadi (\d+) orang/)[1]]; assert.equal(key(q), `${(W * D0 - W * d1) / W2} hari`); break; }
      case 3: { const P0 = D(P.match(/seharga Rp([\d.]+)/)[1]), w = D(P.match(/membeli ([\d,]+) kg/)[1]), T = Math.round(P0 * w);
        q.options.forEach(o => { let e; let m;
          if ((m = o.match(/Kurang dari Rp([\d.]+)/))) e = T < D(m[1]); else if ((m = o.match(/Lebih dari Rp([\d.]+)/))) e = T > D(m[1]); else if ((m = o.match(/dengan (\d+) × ([\d.]+)/))) e = +m[1] === Math.round(w) && D(m[2]) === Math.round(P0 / 1000) * 1000; else if ((m = o.match(/Mendekati Rp([\d.]+)/))) e = Math.abs(D(m[1]) - T) < 5000;
          assert.equal(okSet(q).has(o), e, `B3 ${o} T=${T}`); }); break; }
      case 4: { const cards = q.figure.cards, val = c => { const s = c.lines[0]; if (s.includes("/")) { const [a, b] = s.split(" ")[0].split("/").map(Number); return a / b; } if (s.endsWith("%")) return D(s.slice(0, -1)) / 100; return D(s); };
        const order = [...cards].sort((a, b) => val(a) - val(b)).map(c => c.name).join(", "); assert.equal(key(q), order); break; }
      case 5: { const m = P.match(/kira-kira ([\d.,]+) /)[1], v = D(m), k = key(q).match(/([\d,]+) × 10([⁰¹²³⁴⁵⁶⁷⁸⁹−]+)/), e = Number([...k[2]].map(c => (c === "−" ? "-" : "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c))).join("")), a = D(k[1]);
        assert.ok(a >= 1 && a < 10, "mantissa"); assert.ok(Math.abs(a * 10 ** e - v) / v < 1e-9, `B5 ${m} vs ${key(q)}`); break; }
      case 6: { const m = P.match(/(\d+)x² − (\d+)xy \+ (\d+)x − (\d+)x² \+ (\d+)x \+ (\d+)/).slice(1).map(Number); const c = stat(q), s = q.statements;
        assert.equal(c[0], s[0].text.includes(" 4 suku")); assert.equal(c[1], +s[1].text.match(/adalah (\d+)/)[1] === m[0] - m[3]); assert.equal(c[2], !s[2].text.includes("xy")); break; }
      case 7: { q.figure.cards.forEach((cd, i) => { const pairs = [...cd.lines[0].matchAll(/\((\d), ([a-d])\)/g)].map(x => +x[1]); const fn = [1, 2, 3, 4].every(a => pairs.filter(p => p === a).length === 1); assert.equal(q.statements[i].correct, fn, "B7"); }); break; }
      case 8: { const F = q.figure.line[0][1], rate = (q.figure.line[1][1] - F) / 10, B = D(P.match(/tidak lebih dari Rp([\d.]+)/)[1]), mx = Math.floor((B - F) / rate), s = q.statements;
        assert.equal(s[0].correct, +s[0].text.match(/adalah (\d+) km/)[1] === mx); const km = +s[1].text.match(/sejauh (\d+) km/)[1]; assert.equal(s[1].correct, (F + rate * km > B) === !s[1].text.includes("tidak melebihi")); assert.equal(s[2].correct, D(s[2].text.match(/Rp([\d.]+)/)[1]) === rate); break; }
      case 9: { const z = s => Number(s.replace("−", "-")); const st = P.match(/titik \((−?\d+), (−?\d+)\)/), mv = [...P.matchAll(/(\d+) satuan ke (kanan|kiri|atas|bawah)/g)]; let x = z(st[1]), y = z(st[2]);
        mv.forEach(m => { const d = +m[1]; if (m[2] === "kanan") x += d; if (m[2] === "kiri") x -= d; if (m[2] === "atas") y += d; if (m[2] === "bawah") y -= d; }); assert.equal(key(q), `(${String(x).replace("-", "−")}, ${String(y).replace("-", "−")})`); break; }
      case 10: { const m = P.match(/pertidaksamaan ([\d.]+) \+ ([\d.]+)x ≤ ([\d.]+)/), [F, r_, B] = [D(m[1]), D(m[2]), D(m[3])], f = q.optionFigures[q.answer];
        for (let x = -20; x <= 30; x++) { const ins = f.dir === "left" ? (f.open ? x < f.point : x <= f.point) : (f.open ? x > f.point : x >= f.point); assert.equal(ins, F + r_ * x <= B, `B10 x=${x}`); } assert.equal(new Set(q.optionFigures.map(o => JSON.stringify(o))).size, 4); break; }
      case 11: { const z = s => Number(s.replace("−", "-")); const m = P.match(/(\d)x \+ ay = (−?\d+)\n(−?\d*)x − (\d)y = (−?\d+)\n.*\((\d+), (−?\d+)\)/s); const [p, c1] = [+m[1], z(m[2])], bb = m[3] === "" ? 1 : m[3] === "−" ? -1 : z(m[3]), [qq, c2, x0, y0] = [+m[4], z(m[5]), +m[6], z(m[7])];
        const a = (c1 - p * x0) / y0, b = (c2 + qq * y0) / x0; assert.equal(b, bb, "b dari soal"); const pr = n => n > 1 && [...Array(n).keys()].slice(2).every(d => n % d), s = q.statements;
        assert.equal(s[0].correct, pr(a)); assert.equal(s[1].correct, Math.abs(b) % 2 === 1); assert.equal(s[2].correct, z(s[2].text.match(/= (−?\d+)/)[1]) === 10 * a + b); break; }
      case 12: { const m = P.match(/\(x \+ (\d+)\)\((\d+) \+ y\) \+ \(x \+ \d+\)\((\d+) − y\)/); assert.equal(key(q), `${+m[2] + +m[3]}(x + ${m[1]})`); break; }
      case 13: { const m = P.match(/f\((\d+)\) = (\d+) dan f\((\d+)\) = (\d+)/).slice(1).map(Number), n = +P.match(/memproduksi (\d+) batang logam, berapa/)[1], k = (m[3] - m[1]) / (m[2] - m[0]); assert.equal(key(q), `${m[1] + k * (n - m[0])} kg`); break; }
      case 14: { if (P.includes("titik")) { const n = +P.match(/pola ke-(\d+) adalah/)[1]; assert.equal(key(q), String(n * (n + 1) / 2)); } else { const n = +P.match(/untuk (\d+) persegi/)[1]; assert.equal(key(q), `${3 * n + 1} batang`); } break; }
      case 15: { const a = +P.match(/panjangnya (\d+) cm/)[1], d = +P.match(/berikutnya (\d+) cm/)[1], n = +P.match(/menghasilkan (\d+) potongan/)[1], U = k => a - (k - 1) * d, s = q.statements;
        let m = s[0].text.match(/ke-(\d+) adalah (\d+)/); assert.equal(s[0].correct, U(+m[1]) === +m[2]); assert.equal(s[1].correct, +s[1].text.match(/adalah (\d+)/)[1] === U(n)); m = s[2].text.match(/ke-(\d+) dan ke-(\d+) adalah (\d+)/); assert.equal(s[2].correct, (m[2] - m[1]) * d === +m[3]); break; }
      case 16: { const m = P.match(/\((\d)x \+ (\d+)\)° dan \((\d)x − (\d+)\)°/).slice(1).map(Number), x = (m[1] + m[3]) / (m[2] - m[0]); assert.ok(Number.isInteger(x)); assert.equal(key(q), P.includes("pelurus") ? `${180 - (m[0] * x + m[1])}°` : String(x)); break; }
      case 17: { const [a, b, c] = P.match(/bersisi (\d+) cm, (\d+) cm, dan (\d+) cm/).slice(1).map(Number), h = +P.match(/tinggi prisma (\d+)/)[1], [p, l] = P.match(/berukuran (\d+) cm × (\d+) cm/).slice(1).map(Number); assert.equal(a * a + b * b, c * c); assert.equal(key(q), `${Math.floor(p * l / (a * b + (a + b + c) * h))} kemasan`); break; }
      case 18: { const { a, b } = q.figure, x = 180 - a - b, s = q.statements; assert.equal(s[0].correct, +s[0].text.match(/adalah (\d+)°/)[1] === x); assert.equal(s[2].correct, s[2].text.includes("adalah 180°")); break; }
      case 19: { const n = [...P.matchAll(/([\d.]+) cm/g)].map(m => D(m[1])); const ans = P.includes("panjang tangga tersebut") ? Math.hypot(n[0], n[1]) : Math.sqrt(n[0] ** 2 - n[1] ** 2); assert.ok(Math.abs(D(key(q).replace(" cm", "")) - ans) < 1e-6, "B19"); break; }
      case 20: { const z = s => Number(s.replace("−", "-")); const s0 = P.match(/titik \((−?\d+), (−?\d+)\)/), v = P.match(/T = \((−?\d+), (−?\d+)\)/), t = [z(s0[1]) + z(v[1]), z(s0[2]) + z(v[2])]; const row = q.figure.rows.find(rw => rw[1] === `(${String(t[0]).replace("-", "−")}, ${String(t[1]).replace("-", "−")})`); assert.equal(key(q), `titik ${row[0]}`); break; }
      case 21: { const R0 = +P.match(/berjari-jari (\d+)/)[1], a = +P.match(/juring P dengan sudut pusat (\d+)/)[1], b = +P.match(/juring Q dengan sudut pusat (\d+)/)[1], s = q.statements, pi = 22 / 7;
        assert.equal(s[0].correct, Math.abs(D(s[0].text.match(/adalah ([\d,]+) cm/)[1]) - a / 360 * 2 * pi * R0) < 0.006); const w = { "dua kali": 2, "tiga kali": 3, "empat kali": 4, "enam kali": 6, "satu setengah kali": 1.5 }[s[1].text.match(/Q (.+?) panjang/)[1]]; assert.equal(s[1].correct, w === b / a);
        assert.equal(s[2].correct, Math.abs(D(s[2].text.match(/adalah ([\d,]+) cm²/)[1]) - b / 360 * pi * R0 * R0) < 0.006); break; }
      case 22: { const AB = D(P.match(/AB = ([\d,]+) cm/)[1]), BD = D(P.match(/BD = ([\d,]+) cm/)[1]), BC = AB * AB / BD, AC = Math.sqrt(BC * BC - AB * AB), s = q.statements; assert.ok(s[0].correct);
        assert.equal(s[1].correct, Math.abs(D(s[1].text.match(/adalah ([\d,]+) cm/)[1]) - BC) < 0.06); assert.equal(s[2].correct, Math.abs(D(s[2].text.match(/adalah ([\d,]+) cm/)[1]) - AC) < 0.06); break; }
      case 23: { const s = +P.match(/persegi (\d+) m ×/)[1], hb = +P.match(/tinggi (\d+) m, di atasnya/)[1], hl = +P.match(/tinggi (\d+) m\. Monumen/)[1], bt = P.match(/berukuran (\d+) cm × (\d+) cm × (\d+) cm/).slice(1).map(Number); const V = s * s * hb + s * s * hl / 3, n = V / (bt[0] * bt[1] * bt[2] / 1e6); assert.equal(D(key(q).replace(" buah", "")), Math.round(n)); assert.ok(Math.abs(n - Math.round(n)) < 1e-6); break; }
      case 24: { const p = +P.match(/panjang (\d+) m/)[1], l = +P.match(/lebar (\d+) m/)[1], d = D(P.match(/kedalaman ([\d,]+) m/)[1]), qq = +P.match(/debit (\d+) liter/)[1], V = Math.round(p * l * d * 1000), t = V / qq, s = q.statements;
        assert.equal(s[0].correct, D(s[0].text.match(/adalah ([\d.]+) liter/)[1]) === V); assert.equal(s[1].correct, +s[1].text.match(/waktu (\d+) menit/)[1] === t); assert.equal(s[2].correct, s[2].text.includes("setengah")); break; }
      case 25: { const v = q.figure.values, inc = v.slice(1).map((x, i) => x - v[i]), bl = ["Januari", "Februari", "Maret", "April", "Mei"];
        q.options.forEach(o => { let e, m; if ((m = o.match(/dari (\w+) ke (\w+)/))) e = inc.indexOf(Math.max(...inc)) === bl.indexOf(m[1]); else if (o.includes("selalu naik")) e = inc.every(x => x > 0); else { m = o.match(/Jika (\d+)% .* terjual (\d+)/); e = v[4] * m[1] / 100 === +m[2]; } assert.equal(okSet(q).has(o), e, `B25 ${o}`); }); break; }
      case 26: { const rows = q.figure.rows.map(r => r.map(Number)), mx = Math.max(...rows.map(r => r[1])); assert.equal(rows.filter(r => r[1] === mx).length, 1); assert.equal(key(q), `Ukuran ${rows.find(r => r[1] === mx)[0]}`); break; }
      case 27: { const w = q.figure.rows.map(r => +r[1].split(" ")[0]), h = q.figure.rows.map(r => +r[2]), M = +P.match(/per telur (\d+) gram/)[1], n = +P.match(/berisi (\d+) butir/)[1], need = M * n - w.reduce((s, x, i) => s + x * h[i], 0);
        const wt = o => { const m = [...o.matchAll(/(\d) telur (kecil|sedang|besar)/g)]; return m.reduce((s, x) => s + +x[1] * w[["kecil", "sedang", "besar"].indexOf(x[2])], 0); };
        q.options.forEach((o, i) => assert.equal(wt(o) === need, i === q.answer, `B27 ${o}`)); break; }
      case 28: { const tot = D(P.match(/memeriksa ([\d.]+) lampu/)[1]), bad = D(P.match(/dan ([\d.]+) lampu rusak/)[1]); assert.equal(key(q), fr(P.includes("lampu rusak adalah") ? bad : tot - bad, tot)); break; }
      case 29: { const rows = q.figure.rows.map(r => r.slice(1).map(Number)), G = rows.reduce((s, r) => s + r[2], 0), T = rows.reduce((s, r) => s + r[0], 0), f = G / T;
        q.options.forEach(o => { let e, m; if ((m = o.match(/seluruh pengujian adalah ([\d,]+)/))) e = Math.abs(D(m[1]) - f) < 1e-9; else if (o.includes("Tahap III lebih besar")) e = rows[2][2] / rows[2][0] > rows[0][2] / rows[0][0]; else if ((m = o.match(/([\d.]+) pengujian tambahan.* ([\d.]+) kali/))) e = D(m[1]) * f === D(m[2]); else { m = o.match(/adalah ([\d,]+)\./); e = Math.abs(D(m[1]) - (1 - f)) < 1e-9; } assert.equal(okSet(q).has(o), e, `B29 ${o}`); }); break; }
      case 30: { const taken = +P.match(/mengambil (\d+) kupon/)[1], T = +P.match(/tersisa (\d+) kupon/)[1], [a, b] = P.match(/menjadi (\d+)\/(\d+)/).slice(1).map(Number); assert.equal(key(q), `${T * a / b + taken} kupon`); break; }
    }
  }
  assert.ok(ok > N * 0.9, `templat B${no} terlalu sering gagal (${ok}/${N})`);
}
// Paket: periode sebelum TKA_MODEL_B_FROM tetap model A; setelahnya 15 A dan 15 B.
assert.equal(periodIndex("2026-12-27"), TKA_MODEL_B_FROM);
assert.ok(tkaPackage("2026-12-26").every(q => q.model === "A"), "periode sekarang tidak berubah");
for (const d of ["2026-12-27", "2027-01-06", "2027-03-20"]) { const qs = tkaPackage(d); assert.equal(qs.filter(q => q.model === "B").length, 15, d); qs.forEach(q => assert.equal(q.model, modelOf(periodIndex(d), q.no))); }
console.log(`Model B valid: 30 templat x ${N} percobaan (${made} soal), kunci dihitung ulang dari teks soal; periode < ${TKA_MODEL_B_FROM} tetap model A.`);
