import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { tkaPackage, periodInfo, wibDay } from "../src/lib/tka-smp-rotasi.ts";

// Simulasi TKA SMP: tautan dari beranda, paket 30 soal sesuai periode, jawaban benar semua = nilai 100, jawaban salah = nilai rendah, pembahasan, 4 lebar layar.
const origin = process.env.TEST_ORIGIN ?? "http://127.0.0.1:3000", folder = process.env.CHAPTER_SCREENSHOTS ?? "/tmp/tka-smp-screenshots";
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE });
const qs = tkaPackage(wibDay()), info = periodInfo(wibDay());
try {
  for (const width of [320, 390, 768, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } }); page.setDefaultTimeout(15000);
    const errors = []; page.on("pageerror", e => errors.push(e.message));
    const fit = async l => { const s = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, i: innerWidth })); assert.ok(s.s <= s.i, `overflow ${width} ${l} ${JSON.stringify(s)}`); };
    await page.goto(origin + "/");
    await page.getByRole("link", { name: /Mulai simulasi/ }).first().click(); await page.waitForURL(`${origin}/simulasi-tka`);
    await page.getByTestId("tka-period").waitFor();
    assert.ok((await page.getByTestId("tka-period").innerText()).includes(info.from), "periode 10 hari tampil");
    assert.ok((await page.locator("body").innerText()).includes("30 soal"));
    await fit("intro");
    const run = async (mode) => {
      await page.getByRole("button", { name: /Mulai simulasi/ }).click();
      for (let i = 0; i < 30; i++) {
        const q = qs[i]; await page.getByText(`${String(i + 1).padStart(2, "0")}`, { exact: false }).first().waitFor();
        assert.ok((await page.locator("article h1").innerText()).startsWith(q.prompt.split("\n")[0].slice(0, 30)), `soal ${i + 1} sesuai paket`);
        const opts = page.locator("article button[aria-pressed]");
        if (q.format === "single") { const k = mode === "benar" ? q.answer : (q.answer + 1) % 4; await opts.nth(k).click(); assert.equal(await opts.nth(k).getAttribute("aria-pressed"), "true"); }
        else if (q.format === "multiple") { const set = mode === "benar" ? q.answerIndices : [[0, 1, 2, 3].find(x => !q.answerIndices.includes(x)) ?? 0]; for (const k of set) await opts.nth(k).click(); }
        else { for (let s = 0; s < 3; s++) { const v = mode === "benar" ? q.statements[s].correct : !q.statements[s].correct; await page.locator(`input[name="statement-${i}-${s}"]`).nth(v ? 0 : 1).check(); } }
        if (i === 0 || i === 9 || i === 24) await fit(`soal ${i + 1}`);
        if (i === 7 && mode === "benar" && (width === 390 || width === 1280)) await page.screenshot({ path: `${folder}/${width}-soal-8.png`, fullPage: true });
        if (i < 29) await page.getByRole("button", { name: /Soal berikutnya/ }).click(); else await page.getByRole("button", { name: /Lihat hasil simulasi/ }).click();
      }
      await page.getByRole("heading", { name: /Hasil latihanmu/ }).waitFor();
      return Number((await page.locator("body").innerText()).match(/Nilai\s*(\d+)/)[1]);
    };
    const score = await run("benar"); assert.equal(score, 100, "semua benar = 100");
    await page.getByRole("heading", { name: /Tinjau soal dan pembahasan/ }).waitFor();
    assert.ok(await page.getByText(/Jawaban benar|Jawaban:/).count() >= 30, "pembahasan tiap nomor");
    await fit("hasil"); if (width === 390 || width === 1280) await page.screenshot({ path: `${folder}/${width}-hasil.png`, fullPage: true });
    await page.getByRole("button", { name: /ulang|Kerjakan lagi|Coba lagi/i }).first().click();
    const bad = await run("salah"); assert.ok(bad <= 10, `semua salah = ${bad}`);
    assert.deepEqual(errors, []); await page.close();
    console.log(`PASS simulasi TKA SMP ${width}px: tautan beranda, paket periode ${info.number}, 30 soal (3 format), nilai 100 dan ${bad}, pembahasan, tanpa overflow`);
  }
} finally { await browser.close(); }
