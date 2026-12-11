import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

// Akses per produk: Semua Kelas, Per Jenjang/Kelas, Simulasi TKA, Latihan Soal Harian dipisah.
// Perlu server tiruan: node scripts/mock-supabase-auth.mjs dan SUPABASE_URL=http://127.0.0.1:54329 saat `next start`.
const origin = process.env.TEST_ORIGIN ?? "http://127.0.0.1:3000", folder = process.env.CHAPTER_SCREENSHOTS ?? "/tmp/produk-akses-screenshots";
await mkdir(folder, { recursive: true });
const K7 = "/kelas/logika-dan-aljabar-kelas-7/materi/rasio-kelas-7", TKA = "/simulasi-tka", HARIAN = "/mastering-perkalian-pembagian/level-1";
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE });
try {
  for (const width of [320, 390, 768, 1280]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } }); const page = await ctx.newPage(); page.setDefaultTimeout(15000);
    const errors = []; page.on("pageerror", e => errors.push(`${page.url()}: ${e.message}`));
    const fit = async l => { const s = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, i: innerWidth })); assert.ok(s.s <= s.i, `overflow ${width} ${l} ${JSON.stringify(s)}`); };
    const login = async (u, p) => { await page.goto(`${origin}/masuk`); await page.getByLabel("Username").fill(u); await page.getByLabel("PIN").fill(p); await page.getByRole("button", { name: "Masuk Sekarang", exact: true }).click(); await page.waitForURL(url => !url.pathname.startsWith("/masuk")); };
    const logout = async () => { await page.goto(`${origin}/akun`); await page.getByRole("button", { name: "Keluar", exact: true }).click(); await page.waitForURL(`${origin}/`); };
    const opens = async path => { await page.goto(`${origin}${path}`); await page.waitForLoadState("domcontentloaded"); return !/\/masuk\?/.test(page.url()); };
    const blocked = async (path, produk) => { assert.equal(await opens(path), false, `${path} harus terkunci`); assert.match(page.url(), /alasan=paket/); if (produk) assert.ok(page.url().includes(`produk=${produk}`), `produk=${produk} di ${page.url()}`); };

    // Hanya Simulasi TKA: Latihan Harian dan materi kelas terkunci.
    await login("hanyatka", "666666");
    assert.equal(await opens(TKA), true, "TKA terbuka untuk pemilik produk TKA");
    await blocked(HARIAN, "harian"); await page.getByText("Akun Anda belum memiliki paket Latihan Soal Harian").first().waitFor(); await fit("tka-tanpa-harian");
    await blocked(K7, null);
    await page.goto(`${origin}/akun`); await page.getByRole("heading", { name: /^Halo, / }).waitFor(); assert.match(await page.locator("main").innerText(), /Simulasi TKA/); await page.getByRole("link", { name: /Progres/ }).first().waitFor(); await fit("akun-tka");
    await logout();

    // Hanya Latihan Harian.
    await login("hanyaharian", "777777");
    assert.equal(await opens(HARIAN), true, "Latihan Harian terbuka untuk pemilik produk harian");
    await blocked(TKA, "tka"); await page.getByText("Akun Anda belum memiliki paket Simulasi TKA").first().waitFor(); await fit("harian-tanpa-tka");
    await blocked(K7, null);
    await page.goto(`${origin}/akun`); await page.getByRole("heading", { name: /^Halo, / }).waitFor(); assert.match(await page.locator("main").innerText(), /Latihan Harian/);
    assert.equal(await page.getByRole("link", { name: /Progres Simulasi TKA/ }).count(), 0, "tautan progres TKA hanya untuk pemilik TKA");
    await logout();

    // Semua Kelas: materi semua kelas terbuka, TKA dan Latihan Harian tidak ikut.
    await login("semuakelas", "888888");
    assert.equal(await opens(K7), true, "materi Kelas 7 terbuka dengan paket Semua Kelas");
    await blocked(TKA, "tka"); await blocked(HARIAN, "harian");
    await logout();

    // Siswa lama (grandfather): paket Kelas 7–9 plus TKA dan Latihan Harian.
    await login("siswasmp", "555555");
    for (const p of [K7, TKA, HARIAN]) assert.equal(await opens(p), true, `${p} terbuka untuk siswa lama`);
    await logout();

    // Admin membuka semuanya.
    await login("admin", "111111");
    for (const p of [K7, TKA, HARIAN, "/admin"]) assert.equal(await opens(p), true, `${p} terbuka untuk admin`);
    // Panel admin: bisa membuat akun TKA dan Harian dan pesanan Per Kelas dengan pilihan kelas.
    await page.goto(`${origin}/admin`); await page.getByRole("heading", { name: "Buat akun dari pesanan Scalev" }).waitFor();
    await page.locator("input[name=offer]").nth(3).check(); await page.getByLabel("Kelas yang dibeli").selectOption("5"); await fit("admin-pesanan-kelas");
    await page.locator("input[name=offer]").nth(4).check(); assert.equal(await page.getByLabel("Kelas yang dibeli").count(), 0);
    await page.locator("input[name=offer]").nth(5).check();
    await page.getByLabel("Nama pembeli").fill("Ibu Uji"); await page.getByLabel("Nama anak akun 1").fill(`Anak ${width}`);
    await page.getByRole("button", { name: "Buat 1 akun" }).click(); await page.getByTestId("order-result").waitFor();
    await page.screenshot({ path: `${folder}/admin-pesanan-${width}.png` }); await fit("admin-hasil");
    assert.deepEqual(errors, [], errors.join("; "));
    await ctx.close();
    console.log(`PASS produk akses at ${width}px`);
  }
} finally { await browser.close(); }
