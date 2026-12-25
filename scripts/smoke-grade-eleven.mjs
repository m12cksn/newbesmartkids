import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { cells, plain, SEP } from "../src/data/grade-eleven-core.ts";

/**
 * Uji browser Kelas 11. Pakai: node --experimental-strip-types scripts/smoke-grade-eleven.mjs [bab ...]
 * Tanpa argumen semua bab diuji. Setiap bab: jalur dari halaman kelas, setiap tombol peraga sampai kedua ujungnya,
 * semua latihan (satu salah disengaja), 24 evaluasi (satu salah disengaja), skor, tanpa overflow, tanpa error konsol.
 */
const books = { 1: ["induction", "induksi-matematika-kelas-11"], 2: ["linear-programming", "program-linear-kelas-11"], 3: ["matrices", "matriks-kelas-11"], 4: ["transformations", "transformasi-geometri-kelas-11"], 5: ["sequences", "barisan-kelas-11"], 6: ["limits", "limit-fungsi-kelas-11"], 7: ["derivatives", "turunan-kelas-11"], 8: ["integrals", "integral-tak-tentu-kelas-11"] };
const wanted = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(books);
const origin = process.env.TEST_ORIGIN ?? "http://127.0.0.1:3000", root = process.env.CHAPTER_SCREENSHOTS ?? "/tmp/grade-eleven-screenshots", CLASS = "/kelas/penalaran-kuantitatif-kelas-11";
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE });

async function run(bab, width) {
  const [file, slug] = books[bab], { chapter } = await import(`../src/data/grade-eleven-${file}.ts`), { sections, practice, assessment } = chapter, folder = `${root}/bab-${bab}`;
  await mkdir(folder, { recursive: true });
  const page = await browser.newPage({ viewport: { width, height: 900 } }); page.setDefaultTimeout(15000);
  await page.route("**/_vercel/**", r => r.fulfill({ contentType: "text/javascript", body: "" })); // skrip statistik hanya ada di Vercel
  const errors = []; page.on("pageerror", e => errors.push(e.message)); page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  const button = name => page.getByRole("button", { name, exact: true }), group = name => page.getByRole("group", { name, exact: true });
  const fit = async label => {
    const s = await page.evaluate(() => {
      // Teks SVG yang keluar dari gambarnya ikut dianggap rusak.
      const out = [...document.querySelectorAll("[id^='materi-kelas-11'] svg text")].filter(t => { const a = t.getBoundingClientRect(), b = t.ownerSVGElement.getBoundingClientRect(); return a.width > 0 && (a.left < b.left - 3 || a.right > b.right + 3 || a.top < b.top - 3 || a.bottom > b.bottom + 3); }).map(t => t.textContent);
      return { scroll: document.documentElement.scrollWidth, inner: innerWidth, bad: /NaN|undefined|Infinity|[{}]/.test(document.querySelector("[id^='materi-kelas-11']").innerText), out };
    });
    assert.ok(s.scroll <= s.inner, `overflow bab ${bab} ${width} ${label}: ${s.scroll}`); assert.ok(!s.bad, `teks rusak bab ${bab} ${label}`); assert.deepEqual(s.out, [], `teks gambar terpotong bab ${bab} ${width} ${label}`);
  };
  const shot = async name => { if (width === 390 || width === 1280) await page.screenshot({ path: `${folder}/${width}-${name}.png`, fullPage: true }); };
  const result = () => page.getByTestId("lab-result").getAttribute("data-value");

  async function answer(q, value = q.answer) {
    const v = value.split(SEP);
    for (const [i, p] of q.parts.entries()) {
      const x = cells(p, v[i]), l = p.label ? plain(p.label) : "", box = name => page.getByRole("textbox", { name, exact: true });
      if (p.kind === "num" || p.kind === "vals") await box(l).fill(v[i]);
      else if (p.kind === "poly") { const d0 = p.coef.length - 1, s = p.v ?? "x"; for (let k = 0; k <= d0; k++) { const d = d0 - k; await box(`${l} koefisien ${d === 0 ? "konstanta" : d === 1 ? s : `${s}^${d}`}`).fill(x[k]); } }
      else if (p.kind === "terms") for (let k = 0; k < x.length; k++) await box(`${l} ${k % 2 ? "pangkat" : "koefisien"} suku ${(k >> 1) + 1}`).fill(x[k]);
      else if (p.kind === "matrix") { const w = p.rows[0].length; for (let k = 0; k < x.length; k++) await box(`${l} baris ${Math.floor(k / w) + 1} kolom ${(k % w) + 1}`).fill(x[k]); }
      else if (p.kind === "point") { await box(`${l} nilai pertama`).fill(x[0]); await box(`${l} nilai kedua`).fill(x[1]); }
      else if (p.kind === "line") for (const [k, name] of ["koefisien x", "koefisien y", "konstanta"].entries()) await box(`${l} ${name}`).fill(x[k]);
      else if (p.kind === "grid") for (const t of v[i].split(";").filter(Boolean)) { const b = page.getByRole("button", { name: `Titik (${t.replace(/-/g, "−").replace(",", ", ")})`, exact: true }); await b.focus(); await page.keyboard.press("Enter"); }
      else if (p.kind === "order") for (const k of x) await button(`Langkah: ${plain(p.items[Number(k)])}`).click();
      else if (p.kind === "choice") await group(`Pilihan bagian ${i + 1}`).getByRole("button", { name: p.pics ? `Pilihan ${v[i]}` : plain(v[i]), exact: true }).click();
      else if (p.kind === "classify") for (const [k, r] of p.rows.entries()) await page.getByRole("radiogroup", { name: `Baris ${plain(r.text)}`, exact: true }).getByRole("radio", { name: plain(x[k]), exact: true }).click();
      else if (p.kind === "tf") for (const [k, c] of x.entries()) await group(`Pernyataan ${k + 1}`).getByRole("button", { name: c === "B" ? "Benar" : "Salah", exact: true }).click();
      else throw new Error(p.kind);
    }
  }
  // Jawaban salah: ubah bagian pertama yang berupa bilangan.
  const spoil = q => { const v = q.answer.split(SEP), i = q.parts.findIndex(p => p.kind === "num"); if (i >= 0) { v[i] = "987"; return v.join(SEP); } const k = q.parts.findIndex(p => p.kind === "choice"); if (k >= 0) { v[k] = q.parts[k].options.find(o => o !== v[k]); return v.join(SEP); } return null; };

  // Setiap tombol peraga ditekan sampai kedua ujungnya; hasil harus berubah dan teks tidak rusak.
  async function lab(name) {
    const seen = new Set([await result()]), area = page.getByTestId("lab-result").locator("xpath=..");
    const sweep = async () => {
      for (const b of await area.getByRole("button", { name: /(tambah|kurangi)$/ }).all()) for (let k = 0; k < 40 && await b.isEnabled(); k++) { await b.click(); seen.add(await result()); if (k % 4 === 0) await fit(`peraga ${name}`); }
      for (const r of await area.getByRole("slider").all()) for (const key of ["End", "ArrowLeft", "Home", "ArrowRight", "ArrowRight", "ArrowRight"]) { await r.press(key); seen.add(await result()); await fit(`peraga ${name}`); }
    };
    await sweep();
    const count = await area.getByRole("radio").count();
    for (let k = 0; k < count; k++) { const r = area.getByRole("radio").nth(k); if (!await r.count() || !await r.isEnabled()) continue; await r.click(); seen.add(await result()); await fit(`peraga ${name}`); if (width === 390) await sweep(); }
    for (const c of await area.getByRole("checkbox").all()) { await c.click(); seen.add(await result()); await fit(`peraga ${name}`); }
    assert.ok(seen.size >= 3, `peraga ${name} harus berubah: ${[...seen]}`);
    for (const v of seen) assert.ok(v && !/NaN|undefined|Infinity/.test(v), `nilai peraga ${name}: ${v}`);
    return seen.size;
  }

  await page.goto(origin + CLASS); await page.locator(`a[href$="/materi/${slug}"]`).first().click();
  await page.getByRole("heading", { name: chapter.title, level: 1, exact: true }).waitFor(); await page.getByText("Belajar lewat peraga").waitFor(); await shot("00-awal");
  let states = 0, wrong = 0;
  for (const [k, sec] of sections.entries()) {
    if (k === 0 || sec.topic !== sections[k - 1].topic) await button(`${sec.topic.code}. ${sec.topic.title}`).click();
    await page.getByRole("tab", { name: `${sec.code} ${sec.title}`, exact: true }).click();
    await fit(`materi ${sec.code}`); await shot(`materi-${sec.code}`); states += await lab(sec.lab);
    await button(`Latihan ${sec.code}`).click(); let miss = 0;
    for (const [j, q] of practice[k].entries()) {
      assert.ok(await button("Periksa jawaban").isDisabled(), `terkunci sebelum dijawab ${k}-${j}`);
      const bad = wrong === 0 ? spoil(q) : null; await answer(q, bad ?? q.answer); if (bad) { wrong++; miss++; }
      await button("Periksa jawaban").click(); await page.getByText(bad ? "Belum tepat." : "Tepat!", { exact: true }).waitFor({ timeout: 5000 }).catch(() => { throw new Error(`penilaian latihan bab ${bab} ${sec.code} nomor ${j + 1}`); });
      await fit(`latihan ${sec.code}-${j + 1}`); await shot(`latihan-${sec.code}-${j + 1}`);
      await button(j === 3 ? "Lihat hasil" : "Lanjut →").click();
    }
    await page.getByText(`Benar ${4 - miss} · Salah ${miss} · Skor ${(4 - miss) * 25}/100`, { exact: true }).waitFor(); await button("Kembali ke materi").click();
  }
  assert.equal(wrong, 1);
  await button("Evaluasi 24 soal").click(); let missed = false;
  for (const [i, q] of assessment.entries()) {
    await page.getByText(`Soal ${i + 1}/24`).waitFor(); const next = button(i === 23 ? "Lihat hasil" : "Lanjut →"); assert.equal(await next.count(), 0, `evaluasi ${i + 1} terkunci sebelum dijawab`);
    const bad = missed ? null : spoil(q); await answer(q, bad ?? q.answer); if (bad) missed = true;
    await fit(`evaluasi ${i + 1}`); await shot(`evaluasi-${String(i + 1).padStart(2, "0")}`); await next.click();
  }
  await page.getByText("Benar 23 · Salah 1 · Skor 96/100", { exact: true }).waitFor(); await shot("hasil");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "overflow hasil");
  assert.deepEqual(errors, []); await page.close();
  console.log(`PASS kelas 11 bab ${bab} ${width}px: ${sections.length} peraga (${states} keadaan), ${practice.flat().length} latihan, 24 evaluasi, skor 96, tanpa overflow dan error`);
}

let failed = 0;
try {
  for (const bab of wanted) for (const r of await Promise.allSettled([320, 390, 768, 1280].map(w => run(bab, w)))) if (r.status === "rejected") { failed++; console.error(`GAGAL bab ${bab}: ${String(r.reason?.message ?? r.reason).slice(0, 500)}`); }
} finally { await browser.close(); }
if (failed) process.exit(1);
