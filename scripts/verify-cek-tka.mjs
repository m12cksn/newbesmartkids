// Hitung ulang kunci 10 soal Cek Kesiapan TKA dari angka pada gambar. Jalankan: node --experimental-strip-types scripts/verify-cek-tka.mjs
import assert from "node:assert/strict";
import { cekQuestions as qs, isRight } from "../src/data/cek-tka.ts";
import { apps, boxes, cakes, freezer, reading, rent, sectors, tank } from "../src/components/cek-tka/data-gambar.ts";
const by = id => qs.find(q => q.id === id);
const pick = id => by(id).options[by(id).answer];
const idx = list => list.flatMap((ok, i) => ok ? [i] : []);
assert.equal(qs.length, 10); assert.equal(new Set(qs.map(q => q.id)).size, 10);
assert.deepEqual(by("persen").options, apps.map(a => a[0]));
assert.deepEqual(by("persen").answers, idx(apps.map(([, n, p]) => n * (100 + p) / 100 > 3.2 + 1e-9)));
const sol = []; for (let a = 1000; a <= 40000; a += 500) for (let b = 1000; b <= 40000; b += 500) if (cakes.every(c => c.lapis * a + c.lumpur * b === c.price)) sol.push([a, b]);
assert.equal(sol.length, 1); assert.equal(pick("spldv"), "Rp" + (3 * sol[0][0] + sol[0][1]).toLocaleString("id-ID"));
const isi = tank.dm * tank.m1 * 10 * tank.m2 * 10, jer = (isi - 200 * tank.bottle) / tank.jerry;
assert.deepEqual([isi, jer], [1000, 120]); assert.deepEqual(by("volume").answers, idx([jer > 200, isi === 1000, jer === 120, jer + 200 === 300]));
assert.equal(pick("pangkat"), "3⁻⁴"); assert.ok(Math.abs(3 ** 5 * 3 ** -7 / 3 ** 2 - 3 ** -4) < 1e-12);
const sewa = j => rent.start + rent.per2 / 2 * j;
assert.deepEqual(by("grafik").statements.map(s => s.correct), [sewa(0) === 10000, sewa(4) === 2 * sewa(2), sewa(7) <= 45000]);
const kursi = n => 4 * n + 2; assert.deepEqual([1, 2, 3].map(kursi), [6, 10, 14]);
assert.deepEqual(by("pola").statements.map(s => s.correct), [kursi(2) - kursi(1) === 6, kursi(5) === 22, kursi(10) >= 42]);
assert.deepEqual(by("negatif").options, freezer.map(f => f[0])); assert.deepEqual([by("negatif").answer], idx(freezer.map(f => -15 <= f[1])));
const { A, B, C } = sectors; assert.deepEqual([by("juring").answer], idx([B === 2 * C, C * 2 === A, A === 2 * B, A === 4 * C]));
const freq = v => reading.filter(x => x === v).length, max = Math.max(...reading.map(freq)), modus = [...new Set(reading.filter(v => freq(v) === max))];
assert.equal(reading.length, 10); assert.deepEqual(modus.map(m => `${m} jam`), [pick("modus")]);
assert.equal(boxes.roket + boxes.planet, 15); assert.equal(pick("peluang"), `${boxes.roket - 1}/${15 - 2}`);
for (const q of qs) {
  if (q.options) assert.equal(new Set(q.options).size, 4);
  const right = q.kind === "single" ? q.answer : q.kind === "multiple" ? q.answers : q.statements.map(s => s.correct);
  assert.ok(isRight(q, right)); assert.ok(!isRight(q, undefined));
  if (q.kind === "multiple") { assert.ok(!isRight(q, q.answers.slice(1))); assert.ok(!isRight(q, [0, 1, 2, 3])); }
  if (q.kind === "statements") assert.ok(!isRight(q, right.map((v, i) => i ? v : !v)));
}
const pos = [0, 0, 0, 0]; qs.filter(q => q.kind === "single").forEach(q => pos[q.answer]++); assert.ok(Math.max(...pos) <= 2, "posisi kunci menumpuk: " + pos);
console.log("OK: 10 soal, posisi kunci A-D", pos);
