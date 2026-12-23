// Hitung ulang kunci 10 soal Cek Kesiapan TKA secara terpisah dari berkas soal. Jalankan: node --experimental-strip-types scripts/verify-cek-tka.mjs
import assert from "node:assert/strict";
import { cekQuestions as qs, isRight } from "../src/data/cek-tka.ts";
const by = id => qs.find(q => q.id === id);
const pick = id => by(id).options[by(id).answer];
const rp = n => "Rp" + n.toLocaleString("id-ID");
assert.equal(qs.length, 10); assert.equal(new Set(qs.map(q => q.id)).size, 10);
assert.equal(pick("persen"), rp(Math.round(200000 * 1.2 * 0.8)));
let susu; for (let r = 500; r <= 23000; r += 100) for (let s = 500; s <= 23000; s += 100) if (3 * r + 2 * s === 23000 && r + 2 * s === 13000) { assert.equal(susu, undefined); susu = s; }
assert.equal(pick("spldv"), rp(susu));
assert.equal(pick("volume"), `${60 * 40 * 50 / 1000 * 3 / 4} liter`);
assert.equal(pick("pangkat"), "5¹"); assert.ok(Math.abs(5 ** 6 * 5 ** -2 / 5 ** 3 - 5) < 1e-9);
const ong = k => 8000 + 2000 * k;
assert.deepEqual(by("grafik").statements.map(s => s.correct), [ong(5) === 18000, ong(10) === 2 * ong(5), ong(11) <= 30000]);
assert.equal(pick("pola"), `${10 * 4 + 2} kursi`);
assert.equal(pick("negatif"), `−${Math.abs(-18 + 3 * 4)}°C`);
assert.equal(pick("juring"), `${22 / 7 * 14 * 14 / 4} cm²`);
const d = [6, 9, 7, 9, 5, 9, 4], sum = d.reduce((a, b) => a + b), modus = [...d].sort((a, b) => d.filter(x => x === b).length - d.filter(x => x === a).length)[0];
assert.deepEqual(by("modus").statements.map(s => s.correct), [modus === 7, sum / 7 === 7, (sum + 7) / 8 === sum / 7]);
assert.deepEqual(by("peluang").answers, [4 / 9 === 4 / 9, 3 / 9 === 3 / 10, 2 / 9 === 2 / 9, 4 / 9 === 1 / 2].flatMap((ok, i) => ok ? [i] : []));
for (const q of qs) {
  if (q.options) assert.equal(new Set(q.options).size, 4);
  const right = q.kind === "single" ? q.answer : q.kind === "multiple" ? q.answers : q.statements.map(s => s.correct);
  assert.ok(isRight(q, right)); assert.ok(!isRight(q, undefined));
  if (q.kind === "multiple") { assert.ok(!isRight(q, q.answers.slice(1))); assert.ok(!isRight(q, [0, 1, 2, 3])); }
  if (q.kind === "statements") assert.ok(!isRight(q, right.map((v, i) => i ? v : !v)));
}
const pos = [0, 0, 0, 0]; qs.filter(q => q.kind === "single").forEach(q => pos[q.answer]++); assert.ok(Math.max(...pos) <= 2, "posisi kunci menumpuk: " + pos);
console.log("OK: 10 soal, posisi kunci A-D", pos);
