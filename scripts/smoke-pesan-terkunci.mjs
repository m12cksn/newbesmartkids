// Pesan bab terkunci: Kelas 10–12 (Paket SMA belum dijual) tanpa tombol beli, Kelas 1–9 tetap dengan tombol paket.
// Jalankan server dengan scripts/mock-supabase-auth.mjs supaya pengalihan ke /masuk aktif.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const origin = process.env.TEST_ORIGIN ?? "http://127.0.0.1:3000";
const folder = process.env.CHAPTER_SCREENSHOTS ?? "/tmp/pesan-terkunci-screenshots";
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE });
try {
  await Promise.all([320, 390, 1280].map(async width => {
    const page = await browser.newPage({ viewport: { width, height: 900 } }); page.setDefaultTimeout(15000);
    const main = page.getByRole("main"), errors = []; page.on("pageerror", e => errors.push(e.message));
    const fit = async label => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow ${width} ${label}`);
    const buy = () => page.locator('main a[href*="myscalev.com"], main a[href*="wa.me"]').count();
    const classPages = await (async () => { await page.goto(`${origin}/`); return page.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="/kelas/"]')].map(a => a.getAttribute("href").split("/")[2]))]); })();
    const slugOf = k => classPages.find(s => s.endsWith(`-kelas-${k}`));
    for (const k of [1, 5, 9, 10, 11, 12]) {
      const slug = slugOf(k); assert.ok(slug, `Kelas ${k} tidak ada di beranda`);
      await page.goto(`${origin}/kelas/${slug}`);
      const chapters = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href*="/materi/"]')].map(a => a.getAttribute("href").split(/[?#]/)[0]))]);
      let locked = null;
      for (const href of chapters) { const r = await page.request.get(origin + href, { maxRedirects: 0 }); if (r.status() >= 300 && r.status() < 400) { locked = href; break; } }
      assert.ok(locked, `Kelas ${k}: tidak ada bab terkunci`);
      await page.goto(origin + locked); await page.waitForURL(/\/masuk\?/); await page.waitForLoadState("load"); await page.locator("main section").first().waitFor();
      await page.waitForFunction(() => document.querySelectorAll("#login-username").length === 1);
      if (k <= 9) {
        await main.getByText(`Bab ini termasuk paket Kelas ${k}.`).waitFor(); await main.getByRole("link", { name: `Lihat paket Kelas ${k}` }).waitFor();
        assert.equal(await main.getByText("Paket SMA belum dibuka").count(), 0); await fit(`kelas ${k}`); continue;
      }
      for (const alasan of ["", "&alasan=paket"]) {
        if (alasan) { await page.goto(page.url() + alasan); await page.waitForFunction(() => document.querySelectorAll("#login-username").length === 1); }
        await main.getByText("Paket SMA belum dibuka.").waitFor(); await main.getByRole("link", { name: "Coba Bab 1 gratis" }).waitFor();
        assert.equal(await buy(), 0, `Kelas ${k}: masih ada tautan beli`); assert.equal(await main.getByText(/Lihat paket|Dapatkan akses/).count(), 0);
        await fit(`kelas ${k}${alasan}`);
      }
      await page.screenshot({ path: `${folder}/${width}-kelas-${k}.png`, fullPage: true });
      await main.getByRole("link", { name: "Coba Bab 1 gratis" }).click(); await page.waitForURL(new RegExp(`/kelas/${slug}/materi/`));
      await page.getByRole("heading", { level: 1 }).first().waitFor();
    }
    assert.deepEqual(errors, []); await page.close(); console.log(`PASS pesan terkunci ${width}px`);
  }));
} finally { await browser.close(); }
