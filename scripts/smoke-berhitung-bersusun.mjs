import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { borrowTops, dailyColumn, longLayout, wibDate } from "../src/lib/daily-column.ts";

// Berhitung bersusun: tautan dari beranda, ketik dari kanan ke kiri, periksa, pembahasan, soal cerita, kali dua angka, bagi, tersimpan.
const origin = process.env.TEST_ORIGIN ?? "http://127.0.0.1:3000";
const folder = process.env.CHAPTER_SCREENSHOTS ?? "/tmp/berhitung-bersusun-screenshots";
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE });
const day = wibDate();
try {
  for (const width of [320, 390, 768, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } }); page.setDefaultTimeout(10000);
    const errors = []; page.on("pageerror", e => errors.push(e.message));
    const fit = async l => { const s = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, i: innerWidth })); assert.ok(s.s <= s.i, `overflow ${width} ${l} ${JSON.stringify(s)}`); };
    const card = i => page.getByTestId(`bersusun-${i}`);
    const cell = (i, k) => card(i).getByRole("textbox", { name: `Soal ${i + 1}, angka hasil ke-${k} dari kiri` });
    /** Ketik hasil seperti anak: mulai kotak paling kanan, kursor pindah sendiri ke kiri. */
    const typeRtl = async (i, value) => { await cell(i, value.length).click(); for (const d of [...value].reverse()) await page.keyboard.type(d); };
    /** Porogapit: ketuk kotak hasil pertama, lalu ketik setiap langkah berurutan; kursor mengikuti urutan langkah. */
    const fillLong = async (i, q) => { await cell(i, 1).click(); for (const c of longLayout(q).cells) await page.keyboard.type(c.want); if (q.withRem) await page.keyboard.type(String(q.rem ?? 0)); };
    await page.goto(origin + "/");
    await page.getByRole("link", { name: "Latihan berhitung bersusun" }).click();
    await page.waitForURL(`${origin}/mastering-berhitung-bersusun`);
    await page.getByRole("heading", { level: 1, name: "Berhitung bersusun" }).waitFor();
    let qs = dailyColumn(day, "tambah", 1);
    await card(0).getByText(`${qs[0].a} + ${qs[0].b}`).waitFor();
    await typeRtl(0, String(qs[0].answer));
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("aria-label")), "Soal 1, angka hasil ke-1 dari kiri", "kursor pindah ke kiri");
    await card(0).getByRole("button", { name: "Periksa" }).click(); await card(0).getByText(/Tepat!/).waitFor();
    // Salah satu angka, lalu buka pembahasan.
    const wrong = String(qs[1].answer).replace(/.$/, d => String((Number(d) + 1) % 10));
    await typeRtl(1, wrong); await card(1).getByRole("button", { name: "Periksa" }).click();
    await card(1).getByText("Ada kotak yang belum tepat.").waitFor();
    await card(1).getByRole("button", { name: "Lihat pembahasan" }).click(); await card(1).getByText(/Kolom satuan/).waitFor();
    await page.getByText("Benar 1 dari 7").waitFor();
    await page.getByText(/Cara menghitung tambah/).click(); await page.getByText(/Mulai dari kolom paling kanan/).waitFor();
    await fit("tambah"); if (width === 390 || width === 1280) await page.screenshot({ path: `${folder}/${width}-tambah.png`, fullPage: true });
    // Tersimpan setelah dimuat ulang.
    await page.reload(); await card(0).getByText(/Tepat!/).waitFor();
    // Pengurangan: kotak pinjaman muat dua angka dan mencoret angka asli.
    await page.getByRole("radiogroup", { name: "Jenis soal" }).getByRole("radio", { name: "Kurang" }).click();
    await page.getByText("Kotak pinjaman", { exact: true }).waitFor();
    qs = dailyColumn(day, "kurang", 1);
    const tops = borrowTops(qs[0].a, qs[0].b), aLen = String(qs[0].a).length;
    for (const [k, t] of tops.entries()) if (t !== null) await card(0).getByRole("textbox", { name: `Soal 1, kotak pinjaman kolom ke-${aLen - k} dari kanan` }).fill(String(t));
    assert.ok(tops.some(t => t !== null && t >= 10), "ada angka dua digit di kotak pinjaman");
    assert.ok(await card(0).locator("span.line-through").count() >= 2, "angka asli dicoret");
    await typeRtl(0, String(qs[0].answer)); await card(0).getByRole("button", { name: "Periksa" }).click(); await card(0).getByText(/Tepat!/).waitFor();
    if (width === 390) await page.screenshot({ path: `${folder}/${width}-kurang.png`, fullPage: true });
    // Bantu satu langkah: isi satu kotak, soal tidak mendapat bintang.
    await card(1).getByRole("button", { name: "Bantu satu langkah" }).click();
    assert.equal(await cell(1, String(qs[1].answer).length).inputValue(), String(qs[1].answer).at(-1));
    await card(1).getByText("Dibantu, tanpa bintang").waitFor();
    // Soal cerita: pilih operasi dulu.
    await page.getByRole("radiogroup", { name: "Jenis soal" }).getByRole("radio", { name: "Soal cerita" }).click();
    qs = dailyColumn(day, "cerita", 1);
    await card(0).getByText("Pilih operasi dulu untuk menampilkan kolom hitung.").waitFor();
    const opName = { tambah: "Tambah", kurang: "Kurang", kali: "Kali", bagi: "Bagi" }[qs[0].calc];
    await card(0).getByRole("radio", { name: `Operasi ${opName}` }).click();
    if (qs[0].calc === "bagi") await fillLong(0, qs[0]); else await typeRtl(0, String(qs[0].answer));
    await card(0).getByRole("button", { name: "Periksa" }).click(); await card(0).getByText(/Tepat!/).waitFor();
    await fit("cerita"); if (width === 390) await page.screenshot({ path: `${folder}/${width}-cerita.png`, fullPage: true });
    // Kali, Sulit: pengali dua angka dengan baris hasil sebagian.
    await page.getByRole("radiogroup", { name: "Jenis soal" }).getByRole("radio", { name: "Kali" }).click(); await page.getByRole("radio", { name: /Sulit/ }).click();
    qs = dailyColumn(day, "kali", 3);
    await card(0).getByRole("textbox", { name: /^Soal 1, hasil sebagian baris 1, kolom ke-/ }).first().waitFor();
    assert.ok(await card(0).getByRole("textbox", { name: /^Soal 1, simpanan baris 2/ }).count() >= 1, "simpanan untuk setiap baris");
    assert.ok(await card(0).getByRole("textbox", { name: /^Soal 1, simpanan penjumlahan/ }).count() >= 1, "simpanan untuk penjumlahan");
    await typeRtl(0, String(qs[0].answer)); await card(0).getByRole("button", { name: "Periksa" }).click(); await card(0).getByText(/Tepat!/).waitFor();
    await fit("kali"); if (width === 390 || width === 1280) await page.screenshot({ path: `${folder}/${width}-kali.png`, fullPage: true });
    // Bagi: kerjakan dari kiri.
    // Bagi, Mudah: petunjuk langkah menyebut bilangan yang dibagi pada kolom itu.
    await page.getByRole("radiogroup", { name: "Jenis soal" }).getByRole("radio", { name: "Bagi" }).click(); await page.getByRole("radio", { name: /Mudah/ }).click();
    { const q = dailyColumn(day, "bagi", 1)[0], dv = String(q.a), lead = dv.length - String(q.answer).length, cur = Number(dv.slice(0, lead + 1));
      await cell(0, 1).click(); await card(0).getByText(new RegExp(`Berapa ${cur} : ${q.b}\\?`)).waitFor();
      // Mudah: hanya hasil di atas belum cukup, semua kotak langkah wajib diisi.
      for (const [k, d] of String(q.answer).split("").entries()) await cell(0, k + 1).fill(d);
      assert.ok(await card(0).getByRole("button", { name: "Periksa" }).isDisabled(), "kotak langkah wajib di tingkat Mudah");
      for (const [k] of String(q.answer).split("").entries()) await cell(0, k + 1).fill("");
      await cell(0, 1).click(); await page.keyboard.type(longLayout(q).cells[0].want);
      await card(0).getByText(/Tulis hasilnya di bawah/).waitFor();
      for (const c of longLayout(q).cells.slice(1)) await page.keyboard.type(c.want);
      await card(0).getByRole("button", { name: "Periksa" }).click(); await card(0).getByText(/Tepat!/).waitFor(); }
    if (width === 390) await page.screenshot({ path: `${folder}/${width}-bagi-mudah.png`, fullPage: true });
    await page.getByRole("radio", { name: /Sulit/ }).click();
    // Bagi, Sulit: porogapit dengan kotak sisa, diisi lewat papan angka di layar.
    await page.getByRole("radiogroup", { name: "Jenis soal" }).getByRole("radio", { name: "Bagi" }).click(); qs = dailyColumn(day, "bagi", 3);
    await card(0).getByText("porogapit").waitFor();
    await card(0).getByRole("textbox", { name: /^Soal 1, langkah 1, hasil kali/ }).first().waitFor();
    const padBox = page.getByLabel("Papan angka", { exact: true });
    if (!(await padBox.isChecked())) await padBox.check();
    await cell(0, 1).click();
    await card(0).getByRole("status").filter({ hasText: /Berapa \d+ : \d+\?/ }).waitFor();
    const key = d => page.getByRole("group", { name: "Papan angka" }).getByRole("button", { name: `Angka ${d}` }).click();
    for (const c of longLayout(qs[0]).cells) await key(c.want);
    for (const d of String(qs[0].rem ?? 0)) await page.getByRole("group", { name: "Papan angka" }).getByRole("button", { name: `Angka ${d}` }).click();
    assert.equal(await card(0).getByRole("textbox", { name: "Soal 1, sisa pembagian" }).inputValue(), String(qs[0].rem ?? 0), "papan angka mengisi sisa");
    await card(0).getByRole("button", { name: "Periksa" }).click(); await card(0).getByText(/Tepat!/).waitFor();
    await fit("bagi"); if (width === 390 || width === 1280) await page.screenshot({ path: `${folder}/${width}-bagi.png`, fullPage: true });
    // Dasar (Kelas 1): hanya tambah dan kurang, tanpa kotak simpanan atau pinjaman.
    for (const [nm, calc] of [["Tambah", "tambah"], ["Kurang", "kurang"]]) {
      await page.getByRole("radiogroup", { name: "Jenis soal" }).getByRole("radio", { name: nm }).click(); await page.getByRole("radio", { name: /Dasar/ }).click();
      await page.getByRole("heading", { level: 2, name: `${nm}, Dasar` }).waitFor();
      assert.equal(await page.getByText(/^Kotak (simpanan|pinjaman)$/).count(), 0, `Dasar ${calc}: tanpa kotak bantu`);
      assert.equal(await card(0).getByRole("textbox", { name: /kotak (simpanan|pinjaman)/ }).count(), 0, `Dasar ${calc}: tanpa kotak simpanan/pinjaman`);
      const d = dailyColumn(day, calc, 0); await card(0).getByText(`${d[0].a} ${calc === "tambah" ? "+" : "\u2212"} ${d[0].b}`).waitFor();
      await typeRtl(0, String(d[0].answer)); await card(0).getByRole("button", { name: "Periksa" }).click(); await card(0).getByText(/Tepat!/).waitFor();
      await fit(`dasar ${calc}`); if (width === 390) await page.screenshot({ path: `${folder}/${width}-dasar-${calc}.png`, fullPage: true });
    }
    await page.getByRole("radiogroup", { name: "Jenis soal" }).getByRole("radio", { name: "Kali" }).click();
    assert.equal(await page.getByRole("radio", { name: /Dasar/ }).count(), 0, "Kali tanpa tingkat Dasar");
    await page.getByRole("radiogroup", { name: "Jenis soal" }).getByRole("radio", { name: "Tambah" }).click(); await page.getByRole("radio", { name: /Dasar/ }).click();
    await page.getByRole("radiogroup", { name: "Jenis soal" }).getByRole("radio", { name: "Bagi" }).click();
    await page.getByRole("heading", { level: 2, name: "Bagi, Mudah" }).waitFor();
    assert.deepEqual(errors, []); await page.close();
    console.log(`PASS berhitung bersusun ${width}px: tautan beranda, ketik kanan ke kiri, periksa, pembahasan, tersimpan, kotak pinjaman dua angka dan coretan, bantu satu langkah, soal cerita, kali dua angka dengan simpanan per baris, porogapit dengan sisa lewat papan angka`);
  }
} finally { await browser.close(); }
