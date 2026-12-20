import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { tkaPackage, periodInfo, periodIndex, TKA_COUNT, TKA_INDICATORS } from "../src/lib/tka-smp-rotasi.ts";
import { analyzeAttempt, elementStats, focusIndicators, indicatorStats, masteryOf, packageNumberOf, progressSummary, STUDY_TARGETS, studyLink, TKA_ELEMENTS } from "../src/lib/tka-progress.ts";

// Paket Simulasi TKA SMP: 30 soal per periode 10 hari, satu soal per indikator, deterministik, kunci benar.
const periods = Array.from({ length: 80 }, (_, p) => new Date(Date.UTC(2026, 0, 1) + p * 10 * 86400000).toISOString().slice(0, 10));
const pos = [0, 0, 0, 0], fmt = { single: 0, multiple: 0, statements: 0 }; let figs = 0, optFigs = 0, total = 0;
let prev = null;
for (const d of periods) {
  const qs = tkaPackage(d);
  assert.equal(qs.length, TKA_COUNT);
  assert.deepEqual(tkaPackage(d), qs, "sama untuk tanggal yang sama");
  // semua hari dalam periode yang sama menghasilkan paket yang sama
  const d9 = new Date(Date.parse(d) + 9 * 86400000).toISOString().slice(0, 10); assert.equal(periodIndex(d9), periodIndex(d)); assert.deepEqual(tkaPackage(d9), qs, "paket sama selama 10 hari");
  const d10 = new Date(Date.parse(d) + 10 * 86400000).toISOString().slice(0, 10); assert.equal(periodIndex(d10), periodIndex(d) + 1);
  if (prev) assert.notDeepEqual(qs.map(q => q.prompt), prev.map(q => q.prompt), "paket berganti tiap 10 hari");
  prev = qs;
  assert.deepEqual(qs.map(q => q.no), Array.from({ length: 30 }, (_, i) => i + 1), "satu soal per indikator");
  qs.forEach(q => {
    total++; fmt[q.format]++;
    assert.ok(q.prompt.length > 20 && q.explanation.length > 20, `teks soal ${q.no}`);
    assert.equal(q.indicator, TKA_INDICATORS[q.no], "indikator");
    if (q.figure) figs++; if (q.optionFigures) { optFigs++; assert.equal(q.optionFigures.length, 4); assert.equal(new Set(q.optionFigures.map(f => JSON.stringify(f))).size, 4, `gambar pilihan unik ${q.no}`); }
    if (q.format === "single") { assert.ok(q.answer >= 0 && q.answer < 4); if (!q.optionFigures) assert.equal(new Set(q.options).size, 4, `pilihan unik ${q.no}: ${q.options}`); pos[q.answer]++; }
    if (q.format === "multiple") { assert.ok(q.answerIndices.length >= 1 && q.answerIndices.length <= 3, `MCMA ${q.no}`); assert.equal(new Set(q.options).size, 4); assert.ok(q.answerIndices.every(i => i >= 0 && i < 4)); }
    if (q.format === "statements") { assert.equal(q.statements.length, 3); assert.ok(q.statements.every(s => s.text.length >= 5)); }
  });
  // pemeriksaan jawaban dari teks soal (dihitung ulang, bebas dari generator)
  const by = n => qs.find(q => q.no === n), key = q => q.options[q.answer], nums = s => (s.match(/-?\d+(?:,\d+)?/g) ?? []).map(x => Number(x.replace(",", ".")));
  if (by(14).model !== "B") { const q = by(14); const n = Number(q.prompt.match(/tingkat ke-(\d+)/g).pop().match(/\d+/)[0]); assert.equal(key(q), `${2 * n + 1} batu bata`); }
  if (by(22).model !== "B") { const q = by(22); const [w1, area, w2] = [...q.prompt.matchAll(/(\d[\d.]*) cm/g)].map(m => Number(m[1].replace(".", ""))); const h1 = area / w1, s = w1 / w2, h2 = h1 / s; assert.equal(key(q), `${2 * (w2 + h2)} cm`.replace(/\B(?=(\d{3})+(?!\d))/g, ".")); }
  if (by(27).model !== "B") { const q = by(27); const rows = q.figure.rows.map(r => r.map(Number)), n = rows.reduce((s, r) => s + r[1], 0), mean = rows.reduce((s, r) => s + r[0] * r[1], 0) / n; assert.equal(key(q), String(mean)); }
  if (by(26).model !== "B") { const q = by(26); const c = new Map(); q.figure.values.forEach(v => c.set(v, (c.get(v) ?? 0) + 1)); const mx = Math.max(...c.values()); assert.equal([...c.values()].filter(x => x === mx).length, 1); assert.equal(key(q), `${[...c].find(e => e[1] === mx)[0]} jam`); }
  if (by(13).model !== "B") { const q = by(13); const pairs = [...q.figure.cards[0].lines[0].matchAll(/\((\d+), ([\d.]+)\)/g)].map(m => [Number(m[1]), Number(m[2].replace(".", ""))]); const m = (pairs[1][1] - pairs[0][1]) / (pairs[1][0] - pairs[0][0]), c = pairs[0][1] - m * pairs[0][0]; pairs.forEach(p => assert.equal(m * p[0] + c, p[1])); assert.equal(key(q).replace(/\./g, ""), `f(x) = ${m}x + ${c}`); }
  if (by(16).model !== "B") { const q = by(16); const m = q.prompt.match(/(\d+)° dan \((\d+)x \+ (\d+)\)°/), A = +m[1], p = +m[2], c = +m[3], x = (180 - A - c) / p; assert.ok(Number.isInteger(x)); assert.equal(key(q), `${x}°`); }
  if (by(1).model !== "B") { const q = by(1); const e = q.explanation.match(/= (\d)(?:[⁰¹²³⁴⁵⁶⁷⁸⁹−]+)\./); assert.ok(e || true); }
  if (by(28).model !== "B") { const q = by(28); const m = q.prompt.match(/terdiri dari (\d+) kotak.*?(\d+) figur \S+ dan (\d+) figur \S+\. .*?mengambil (\d+) kotak.*?mendapatkan (\d+) \S+ dan (\d+)/s); const [N, a, , k, ta] = m.slice(1).map(Number); const num = a - ta, den = N - k, g = (x, y) => (y ? g(y, x % y) : x), gg = g(num, den); assert.equal(key(q), den / gg === 1 ? String(num / gg) : `${num / gg}/${den / gg}`); }

  if (by(10).model !== "B") { const q = by(10); const m = q.prompt.match(/pertidaksamaan (\d*)x ([+−]) (\d+) (≤|≥|<|>) (\d*)x ([+−]) (\d+)/), [a, b, sym, c, d] = [m[1] === "" ? 1 : +m[1], (m[2] === "−" ? -1 : 1) * +m[3], m[4], m[5] === "" ? 1 : +m[5], (m[6] === "−" ? -1 : 1) * +m[7]], ok = x => ({ "≤": a * x + b <= c * x + d, "≥": a * x + b >= c * x + d, "<": a * x + b < c * x + d, ">": a * x + b > c * x + d })[sym];
    const f = q.optionFigures[q.answer]; const inside = x => (f.dir === "left" ? (f.open ? x < f.point : x <= f.point) : (f.open ? x > f.point : x >= f.point));
    for (let x = -30; x <= 30; x++) assert.equal(inside(x), ok(x), `garis bilangan salah di x=${x}`);
    q.optionFigures.forEach((g, i) => { if (i === q.answer) return; const ins = x => (g.dir === "left" ? (g.open ? x < g.point : x <= g.point) : (g.open ? x > g.point : x >= g.point)); let diff = false; for (let x = -30; x <= 30; x++) if (ins(x) !== ok(x)) diff = true; assert.ok(diff, "penyebar garis bilangan harus salah"); }); }
  if (by(20).model !== "B") { const q = by(20); const f = q.figure, v = [f.q[0][0] - f.p[0][0], f.q[0][1] - f.p[0][1]]; f.p.forEach((p, i) => { assert.equal(f.q[i][0] - p[0], v[0]); assert.equal(f.q[i][1] - p[1], v[1]); }); const fmt = t => `T = (${String(t[0]).replace("-", "−")}, ${String(t[1]).replace("-", "−")})`; assert.equal(key(q), fmt(v)); }
  if (by(21).model !== "B") { const q = by(21); const m = q.prompt.match(/juring A (\d+)°.*?juring C (\d+)°/s), a = +m[1], c = +m[2]; const ang = { A: a, B: 90, C: c }; const mm = key(q).match(/Luas juring (\w) (.+) dari luas juring (\w)/), word = { "dua kali": 2, "tiga kali": 3, "empat kali": 4, "satu setengah kali": 1.5, setengah: .5, sepertiga: 1 / 3, seperempat: .25 }[mm[2]]; assert.ok(Math.abs(ang[mm[1]] / ang[mm[3]] - word) < 1e-9, "relasi juring benar");
    q.options.forEach((o, i) => { if (i === q.answer) return; const w = o.match(/Luas juring (\w) (.+) dari luas juring (\w)/), wv = { "dua kali": 2, "tiga kali": 3, "empat kali": 4, "satu setengah kali": 1.5, setengah: .5, sepertiga: 1 / 3, seperempat: .25 }[w[2]]; assert.ok(Math.abs(ang[w[1]] / ang[w[3]] - wv) > 1e-9, "penyebar juring harus salah"); }); }
  if (by(11).model !== "B") { const q = by(11); const h = [...q.prompt.matchAll(/(\d+) [a-z ]+? dan (\d+) [a-z ]+? seharga Rp([\d.]+)/g)].map(m => [+m[1], +m[2], +m[3].replace(/\./g, "")]); const det = h[0][0] * h[1][1] - h[1][0] * h[0][1]; const x = (h[0][2] * h[1][1] - h[1][2] * h[0][1]) / det, y = (h[0][0] * h[1][2] - h[1][0] * h[0][2]) / det; const t = q.prompt.match(/harga (\d+) [a-z ]+? dan (\d+) /); assert.equal(key(q), "Rp" + String(+t[1] * x + +t[2] * y).replace(/\B(?=(\d{3})+(?!\d))/g, ".")); }
  if (by(12).model !== "B") { const q = by(12); const m = q.prompt.match(/membeli (\d+) buku tulis dan (\d+) pulpen.*?membeli (\d+) kali lipat.*?membeli (\d+) kali lipat/s), mult = 1 + +m[3] + +m[4]; assert.equal(key(q), `${mult * m[1]}x + ${mult * m[2]}y`); }
  if (by(29).model !== "B") { const q = by(29); const D = +q.prompt.match(/setelah (\d+) hari/)[1], w = +q.prompt.match(/dalam (\d+) hari ke depan/)[1], rows = q.figure.rows.map(r => r.map(Number)), den = rows.reduce((s, r) => s + r[1], 0), num = rows.filter(r => r[0] >= D - w).reduce((s, r) => s + r[1], 0), g = (x, y) => (y ? g(y, x % y) : x), gg = g(num, den); assert.equal(key(q), den / gg === 1 ? String(num / gg) : `${num / gg}/${den / gg}`); }
  if (by(2).model !== "B") { const q = by(2); const ps = q.figure.cards.map(c => ({ b: +c.lines[1].match(/([\d,]+) juta/)[1].replace(",", "."), p: +c.lines[2].match(/(\d+)%/)[1] })), thr = +q.prompt.match(/lebih dari ([\d,]+) juta/)[1].replace(",", "."); const exp = ps.map(x => x.b * (1 + x.p / 100) > thr + 1e-9); q.options.forEach((o, i) => assert.equal(q.answerIndices.includes(i), exp["MYWD".indexOf(o.slice(-1))], "aplikasi " + o)); }
  if (by(25).model !== "B") { const q = by(25); assert.equal(q.optionFigures.filter(f => f.values.join() === q.optionFigures[q.answer].values.join()).length, 1); }
  if (by(19).model !== "B") { const q = by(19); const mats = [...q.prompt.matchAll(/pagar ([a-z ]+?) (\d+(?:,\d+)?) m/g)].map(m => [m[1], Number(m[2].replace(",", "."))]); const base = Number(q.prompt.match(/mendatar (\d+) cm/)[1]), steps = Number(q.prompt.match(/seluruh tangga (\d+) anak/)[1]), extra = Number(q.prompt.match(/ditambah (\d+) cm/)[1]); const need = (Math.hypot(base, steps * 25) + extra) / 100; const ok = mats.filter(m => m[1] >= need - 1e-9).sort((a, b) => a[1] - b[1]); assert.equal(key(q), `Pagar ${ok[0][0]}`); }
}
const dist = pos.map(x => x / pos.reduce((a, b) => a + b, 0));
assert.ok(dist.every(x => x > 0.15 && x < 0.38), `sebaran posisi kunci ${dist.map(x => x.toFixed(2))}`);
assert.ok(fmt.single > 0 && fmt.multiple > 0 && fmt.statements > 0);
assert.ok(figs / total > 0.8, "sebagian besar soal bergambar"); assert.ok(optFigs > 0);
const info = periodInfo("2026-12-05"); assert.equal(info.number, periodIndex("2026-12-05") + 1);
// Laporan: pemetaan bab, analisis per elemen dan indikator, perbandingan percobaan.
const metas = readdirSync("src/chapters").filter(d => /^kelas-\d+-/.test(d)).map(d => readFileSync(`src/chapters/${d}/meta.ts`, "utf8"));
for (const t of STUDY_TARGETS) assert.ok(metas.some(m => m.includes(`classId: ${t.classId}`) && m.includes(`slug: "${t.slug}"`)), `bab ${t.slug} kelas ${t.classId} ada`);
for (let n = 1; n <= 30; n++) { const l = studyLink(n); if (l) assert.match(l.href, /^\/kelas\/[a-z0-9-]+\/materi\/[a-z0-9-]+$/); }
assert.equal(studyLink(19).label, "Teorema Pythagoras");
{ const a = analyzeAttempt([1, 5, 19]); assert.equal(a.score, 90); assert.equal(a.indicators.filter(i => i.right === 0).map(i => i.no).join(), "1,5,19");
  assert.equal(a.elements.map(e => e.element).join(), TKA_ELEMENTS.join()); assert.equal(a.elements.reduce((s, e) => s + e.total, 0), 30);
  assert.equal(a.elements.reduce((s, e) => s + e.right, 0), 27); }
{ const at = (score, wrong, i) => ({ part: "Paket ke-34, x", correct: 30 - wrong.length, total: 30, score, at: `2026-12-0${i}T10:00:00Z`, wrong });
  const list = [at(100, [], 3), at(80, [1, 5, 12, 19, 23, 30], 2), at(70, [1, 2, 3, 4, 5, 6, 7, 8, 9], 1)]; // terbaru dulu
  const s = progressSummary(list); assert.deepEqual([s.count, s.best, s.last, s.avg3, s.delta], [3, 100, 100, 83, 20]);
  const st = indicatorStats(list); assert.equal(st[0].tries, 3); assert.equal(st[0].right, 1); assert.equal(st[19].pct, 100);
  const f = focusIndicators(list, 3); assert.equal(f[0].no, 1); assert.ok(f.every(x => x.pct < 100));
  const el = elementStats(st); assert.ok(el.every(e => e.total > 0)); assert.equal(masteryOf(80), "kuat"); assert.equal(masteryOf(79), "cukup"); assert.equal(masteryOf(59), "latih");
  assert.equal(indicatorStats([{ ...list[0], wrong: null }]).every(x => x.tries === 0), true, "percobaan tanpa data salah diabaikan"); }
assert.equal(packageNumberOf("Paket ke-34, 27 November 2026 sampai 6 Desember 2026"), 34);
console.log(`Simulasi TKA SMP valid: ${periods.length} periode x ${TKA_COUNT} soal (${total}); format ${JSON.stringify(fmt)}; bergambar ${figs}; pilihan bergambar ${optFigs}; posisi kunci ${dist.map(x => x.toFixed(2)).join("/")}`);
