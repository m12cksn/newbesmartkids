/**
 * Pemeriksa bersama Kelas 11. Setiap bab memberi `checks`: kunci yang dihitung ulang dari definisi,
 * terpisah dari file data. K = jawaban konseptual yang diperiksa dengan membaca, bukan dihitung.
 */
import assert from "node:assert/strict";
import { cells, correct, fields, formatAnswer, num, plain, polyAt, ready, SEP, shownOrder } from "../src/data/grade-eleven-core.ts";

export const K = Symbol("konseptual");
const near = (a, b, tol = 0) => Math.abs(a - b) <= Math.max(tol, 1e-6 * Math.max(1, Math.abs(b)));
const xs = [-3, -1.5, 0, 1, 2.5, 7], pos = [0.5, 1, 2, 3.7, 6];
export const deriv = (f, x, h = 1e-4) => (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h);

export function verify(name, { topics, sections, practice, assessment }, checks, letters = { A: 8, B: 8, C: 8 }) {
  const tally = (list, key) => list.reduce((a, q) => (a[key(q)] = (a[key(q)] ?? 0) + 1, a), {});
  const letter = q => sections[q.topic].code[0];
  assert.equal(new Set(sections.map(s => s.lab)).size, sections.length, "peraga berbeda di setiap bagian");
  sections.forEach(s => assert.ok(s.steps.length >= 6 && s.life.length > 250 && s.work.length >= 4 && s.notes.length >= 3 && s.demo.length > 40, `materi lengkap ${s.title} ${s.life.length}`));
  assert.equal(practice.length, sections.length); practice.forEach((list, t) => { assert.equal(list.length, 4); list.forEach(q => assert.equal(q.topic, t, q.prompt)); });
  assert.equal(assessment.length, 24); assert.deepEqual(tally(assessment, letter), letters);
  sections.forEach((s, t) => assert.ok(assessment.filter(q => q.topic === t).length >= 2, `bagian ${s.code} diuji`));
  assert.deepEqual(tally(assessment, q => q.level), { Sedang: 8, Menantang: 9, "Sangat menantang": 7 });
  const rank = { Sedang: 0, Menantang: 1, "Sangat menantang": 2 };
  for (let i = 1; i < 24; i++) { assert.notEqual(letter(assessment[i]), letter(assessment[i - 1]), `subtopik berurutan ${i}`); assert.ok(rank[assessment[i].level] >= rank[assessment[i - 1].level]); }
  const all = [...practice.flatMap((l, s) => l.map((q, i) => [`p${s}.${i}`, q])), ...assessment.map((q, i) => [`e${i}`, q])];
  assert.equal(new Set(all.map(([, q]) => q.prompt)).size, all.length, "soal ganda");
  const places = all.flatMap(([, q]) => q.parts.filter(p => p.kind === "choice").map(p => p.options.indexOf(p.answer)));
  if (places.length > 5) { const c = tally(places, x => x); assert.ok(Object.keys(c).length >= 3, "posisi jawaban bervariasi"); Object.values(c).forEach(v => assert.ok(v <= places.length * 0.6, `posisi jawaban menumpuk ${JSON.stringify(c)}`)); }
  const texts = [...topics.map(t => t.title), ...sections.flatMap(s => [s.title, ...s.steps, s.life, s.example, ...s.work, ...s.notes, s.demo]), ...all.flatMap(([, q]) => [q.prompt, q.explanation, ...q.parts.flatMap(p => [p.label, ...(p.options ?? []), ...(p.items ?? []), ...(p.statements ?? p.rows ?? []).map(r => r.text)])])].filter(t => typeof t === "string");
  texts.forEach(t => { let d = 0; for (const c of t) { if (c === "{") d++; if (c === "}") d--; assert.ok(d >= 0, t); } assert.equal(d, 0, `kurung kurawal: ${t}`); assert.ok(!/undefined|NaN|[A-Za-z0-9)]\^[^{]/.test(t), t); assert.ok(!/[{}]/.test(plain(t)), plain(t)); });

  let calc = 0, concept = 0;
  for (const [id, q] of all) {
    assert.ok(correct(q, q.answer), `kunci ${id}`); assert.ok(ready(q, q.answer), id); assert.ok(!correct(q, "") && !ready(q, ""), id); assert.ok(formatAnswer(q, q.answer).length > 2); assert.ok(q.explanation.length > 20, id);
    const v = q.answer.split(SEP), swap = (i, x) => v.map((y, j) => (j === i ? x : y)).join(SEP), exp = checks[id];
    assert.ok(exp && exp.length === q.parts.length, `hitung ulang ${id} belum lengkap`);
    q.parts.forEach((p, i) => {
      const f = fields(p), e = exp[i], at = `${id} bagian ${i + 1}`, wrong = g => assert.ok(!correct(q, swap(i, g)), `salah harus ditolak: ${at} ${g}`);
      const bump = () => f.forEach((c, k) => { const g = [...f]; g[k] = String(num(c) + 1).replace(".", ","); wrong(g.join("|")); });
      if (e === K) { concept++; assert.ok(["choice", "tf", "classify", "order"].includes(p.kind), `${at} harus dihitung`); } else calc++;
      if (p.kind === "num") { assert.ok(near(p.value, e, p.tol), `${at}: kunci ${p.value}, hitung ulang ${e}`); wrong(String(p.value + 1 + 2 * (p.tol ?? 0)).replace(".", ",")); }
      if (p.kind === "vals") { assert.deepEqual([...p.values].sort((a, b) => a - b).map(x => x.toFixed(6)), [...e].sort((a, b) => a - b).map(x => x.toFixed(6)), at); assert.ok(correct(q, swap(i, [...f[0].split("; ")].reverse().join(" ;")))); wrong([...f[0].split("; "), "99"].join("; ")); }
      if (p.kind === "poly") { if (typeof e === "function") xs.forEach(x => assert.ok(near(polyAt(p.coef, x), e(x)), `${at} x=${x}: ${polyAt(p.coef, x)} ≠ ${e(x)}`)); else xs.forEach(x => assert.ok(near(deriv(t => polyAt(p.coef, t), x), e.d(x), 1e-5 * (1 + Math.abs(e.d(x)))), `${at} turunan di ${x}`)); bump(); }
      if (p.kind === "terms") { const F = x => p.terms.reduce((s, [c, m]) => s + c * x ** m, 0); if (typeof e === "function") pos.forEach(x => assert.ok(near(F(x), e(x)), `${at} x=${x}: ${F(x)} ≠ ${e(x)}`)); else pos.forEach(x => assert.ok(near(deriv(F, x), e.d(x), 1e-5 * (1 + Math.abs(e.d(x)))), `${at} turunan di ${x}`)); bump();
        if (p.terms.length > 1) assert.ok(correct(q, swap(i, [...p.terms].reverse().flatMap((_, k) => f.slice(2 * (p.terms.length - 1 - k), 2 * (p.terms.length - 1 - k) + 2)).join("|"))), `${at} urutan suku bebas`); }
      if (p.kind === "matrix") { assert.equal(p.rows.length, e.length, at); p.rows.forEach((r, a) => r.forEach((c, b) => assert.ok(near(c, e[a][b]), `${at} entri ${a + 1},${b + 1}: ${c} ≠ ${e[a][b]}`))); bump(); }
      if (p.kind === "point") { assert.ok(near(p.x, e[0]) && near(p.y, e[1]), `${at}: (${p.x}, ${p.y}) ≠ (${e})`); bump(); }
      if (p.kind === "line") { const [a, b, c] = p.abc; assert.ok(e.length >= 2); e.forEach(([x, y]) => assert.ok(near(a * x + b * y + c, 0), `${at}: (${x}, ${y}) tidak pada garis`)); assert.ok(e.some(t => Math.hypot(t[0] - e[0][0], t[1] - e[0][1]) > 1e-6)); assert.ok(correct(q, swap(i, p.abc.map(t => String(-2 * t)).join("|")))); wrong([a, b, c + 1].join("|")); }
      if (p.kind === "grid") { const [x0, x1, y0, y1] = p.view, want = []; for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) if (e(x, y)) want.push(`${x},${y}`); assert.equal(want.sort().join(";"), f[0], at); wrong(want.slice(1).join(";") || `${x1},${y1}`); }
      if (p.kind === "order") { assert.ok(shownOrder(p.items).some((x, k) => x !== k), at); assert.equal(new Set(shownOrder(p.items)).size, p.items.length); wrong([...f].reverse().join("|")); }
      if (p.kind === "choice") { assert.ok(p.options.includes(p.answer), `${at}: ${p.answer}`); assert.equal(new Set(p.options).size, p.options.length); if (e !== K) assert.equal(p.answer, e, at); p.options.filter(o => o !== p.answer).forEach(wrong); if (p.pics) assert.equal(p.pics.length, p.options.length); }
      if (p.kind === "tf") { if (e !== K) assert.deepEqual(p.statements.map(s => s.answer), e, at); f.forEach((_, k) => { const g = [...f]; g[k] = g[k] === "B" ? "S" : "B"; wrong(g.join("|")); }); }
      if (p.kind === "classify") { p.rows.forEach(r => assert.ok(p.options.includes(r.answer), at)); assert.equal(new Set(p.rows.map(r => r.text)).size, p.rows.length); if (e !== K) assert.deepEqual(p.rows.map(r => r.answer), e, at); f.forEach((_, k) => { const g = [...f]; g[k] = p.options.find(o => o !== g[k]); wrong(g.join("|")); }); }
      assert.equal(cells(p, v[i]).length, f.length, at);
    });
  }
  assert.equal(Object.keys(checks).length, all.length, "hitung ulang mencakup semua soal");
  console.log(`${name}: ${sections.length} bagian, ${all.length} soal valid. Kunci dihitung ulang ${calc}, konseptual ${concept}. Bergambar ${all.filter(([, q]) => q.scene || q.parts.some(p => p.pics || p.kind === "grid")).length}. Per bagian ${JSON.stringify(tally(assessment, q => sections[q.topic].code))}. Jenis jawaban ${JSON.stringify(tally(assessment.flatMap(q => q.parts), p => p.kind))}`);
}
