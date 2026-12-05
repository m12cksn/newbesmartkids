import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { tkaPackage, wibDay } from "../src/lib/tka-smp-rotasi.ts";

// Simulasi TKA SMP: gembok paket SMP, navigasi dari halaman kelas dan akun, laporan setelah latihan, penyimpanan ke akun, dan halaman progres.
// Perlu server tiruan: node scripts/mock-supabase-auth.mjs dan SUPABASE_URL=http://127.0.0.1:54329 saat `next start`.
const origin = process.env.TEST_ORIGIN ?? "http://127.0.0.1:3000", folder = process.env.CHAPTER_SCREENSHOTS ?? "/tmp/tka-akses-screenshots";
await mkdir(folder, { recursive: true });
const qs = tkaPackage(wibDay());
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE });
try {
  for (const [wi, width] of [320, 390, 768, 1280].entries()) {
    const smp = wi ? `siswasmp${wi + 1}` : "siswasmp";
    const page0 = await browser.newContext({ viewport: { width, height: 900 } }); const page = await page0.newPage(); page.setDefaultTimeout(15000);
    const errors = []; page.on("pageerror", e => errors.push(`${page.url()}: ${e.message}`));
    const fit = async l => { const s = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, i: innerWidth })); assert.ok(s.s <= s.i, `overflow ${width} ${l} ${JSON.stringify(s)}`); };
    const login = async (u, p, next) => { await page.goto(`${origin}/masuk?lanjut=${encodeURIComponent(next)}`); await page.getByLabel("Username").fill(u); await page.getByLabel("PIN").fill(p); await page.getByRole("button", { name: "Masuk Sekarang", exact: true }).click(); };

    // 1. Tanpa akun dan dengan paket yang salah: dialihkan ke halaman masuk.
    await page.goto(`${origin}/simulasi-tka`); await page.waitForURL(/\/masuk\?/); assert.ok(page.url().includes("lanjut=%2Fsimulasi-tka"), "tanpa akun dialihkan");
    await login("masihlama", "444444", "/simulasi-tka"); await page.waitForTimeout(800);
    await page.goto(`${origin}/simulasi-tka`); await page.waitForURL(/\/masuk\?/); assert.ok(/alasan=paket/.test(page.url()), "paket Kelas 6 tidak membuka Simulasi TKA");
    await page.context().clearCookies();

    // 2. Pemilik paket SMP: masuk, navigasi dari halaman kelas dan akun.
    await login(smp, "555555", "/kelas/logika-dan-aljabar-kelas-7");
    await page.waitForURL(/\/kelas\/logika-dan-aljabar-kelas-7/);
    await page.getByRole("link", { name: /Kerjakan simulasi/ }).click(); await page.waitForURL(`${origin}/simulasi-tka`);
    await page.getByTestId("tka-period").waitFor(); await fit("intro");
    await page.goto(`${origin}/akun`); await page.getByRole("link", { name: /Progres Simulasi TKA/ }).click(); await page.waitForURL(`${origin}/akun/tka`);
    await page.getByTestId("tka-empty").waitFor(); await fit("progres kosong");

    const attempt = async (wrongSet) => {
      await page.goto(`${origin}/simulasi-tka`); await page.getByRole("button", { name: /Mulai simulasi/ }).click();
      for (let i = 0; i < 30; i++) {
        const q = qs[i], bad = wrongSet.includes(i + 1), opts = page.locator("article button[aria-pressed]");
        await page.locator("article h1").waitFor();
        if (q.format === "single") await opts.nth(bad ? (q.answer + 1) % 4 : q.answer).click();
        else if (q.format === "multiple") { const set = bad ? [[0, 1, 2, 3].find(x => !q.answerIndices.includes(x))] : q.answerIndices; for (const k of set) await opts.nth(k).click(); }
        else for (let s = 0; s < 3; s++) { const v = bad ? !q.statements[s].correct : q.statements[s].correct; await page.locator(`input[name="statement-${i}-${s}"]`).nth(v ? 0 : 1).check(); }
        if (i < 29) await page.getByRole("button", { name: /Soal berikutnya/ }).click(); else await page.getByRole("button", { name: /Lihat hasil simulasi/ }).click();
      }
      await page.getByTestId("tka-report").waitFor();
    };

    // 3. Percobaan pertama: 6 salah (skor 80). Laporan, penyimpanan, dan percobaan pertama.
    await attempt([1, 5, 12, 19, 23, 30]);
    assert.equal((await page.getByTestId("tka-score").innerText()).trim(), "80");
    await page.getByText("Ini percobaan pertamamu").waitFor(); await page.getByText("Masuk ke riwayat akunmu").waitFor();
    await page.getByText("Soal 1: salah").waitFor(); await page.getByText("Soal 2: benar").waitFor();
    assert.ok(await page.getByRole("link", { name: /Pelajari Teorema Pythagoras/ }).count() >= 1, "tautan materi untuk soal 19");
    await page.getByRole("heading", { name: "Kemampuan per bagian" }).waitFor(); await fit("laporan 1");
    if (width === 390 || width === 1280) await page.screenshot({ path: `${folder}/${width}-laporan-1.png`, fullPage: true });

    // 4. Percobaan kedua: semua benar (skor 100), naik 20 poin dibanding sebelumnya.
    await attempt([]);
    assert.equal((await page.getByTestId("tka-score").innerText()).trim(), "100");
    await page.getByTestId("tka-report").getByText("Naik 20 poin").waitFor(); await page.getByText("Masuk ke riwayat akunmu").waitFor(); await fit("laporan 2");

    // 5. Halaman progres: dua percobaan, fokus latihan dari indikator yang pernah salah, riwayat dengan tautan pembahasan.
    await page.getByRole("link", { name: /Lihat progres semua percobaan/ }).click(); await page.waitForURL(`${origin}/akun/tka`);
    await page.getByRole("heading", { name: /Progres Simulasi TKA/ }).waitFor();
    assert.equal((await page.getByTestId("tka-count").innerText()).trim(), "2");
    await page.locator("dd", { hasText: "Naik 20 poin" }).waitFor(); await page.getByRole("heading", { name: "Yang perlu dilatih lebih dulu" }).waitFor();
    { const t = await page.locator('section[aria-labelledby="fokus"]').innerText(); assert.ok(t.includes("Soal 19"), `soal 19 masih perlu dilatih (1 dari 2 benar): ${t}`); }
    assert.equal(await page.getByRole("link", { name: "Pembahasan" }).count(), 2);
    await fit("progres"); if (width === 390 || width === 1280) await page.screenshot({ path: `${folder}/${width}-progres.png`, fullPage: true });
    // 6. Riwayat akun mencatat simulasi dan tidak salah menamainya.
    await page.goto(`${origin}/akun`); await page.getByText("Simulasi TKA SMP", { exact: true }).first().waitFor();
    assert.deepEqual(errors, []); await page0.close();
    console.log(`PASS TKA akses dan laporan ${width}px: gembok paket, navigasi kelas dan akun, laporan 80 lalu 100 (naik 20), tersimpan, progres dan fokus latihan, tanpa overflow`);
  }
} finally { await browser.close(); }
