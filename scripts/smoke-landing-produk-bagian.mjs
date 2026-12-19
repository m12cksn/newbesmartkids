// Uji browser halaman Scalev "Pilih Bagian" (hub) dan 5 halaman produk dengan Scalev tiruan.
// Tidak membuat pesanan sungguhan. Pakai: node scripts/smoke-landing-produk-bagian.mjs   (CHAPTER_SCREENSHOTS=folder untuk tangkapan layar)
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const land = path.join(root, "public", "landing");
const shots = process.env.CHAPTER_SCREENSHOTS ?? path.join(os.tmpdir(), "landing-produk-bagian-screenshots");
await mkdir(shots, { recursive: true });
const tmp = await mkdtemp(path.join(os.tmpdir(), "landing-produk-"));

// 0. Aset di repo harus persis hasil bangun.
execFileSync("node", [path.join(root, "scripts", "build-landing-produk-bagian.mjs"), tmp], { stdio: "pipe" });
const cfg = JSON.parse(await readFile(path.join(land, "produk-bagian-config.json"), "utf8"));
const keys = Object.keys(cfg.pages);
assert.deepEqual(keys, ["semua", "jenjang", "kelas", "tka", "harian", "buku"]);
for (const f of ["produk-bagian.css", "produk-bagian-config.json", "produk-bagian-hub.js", "produk-bagian-hub-scalev-shell.html", ...keys.flatMap(k => [`produk-bagian-${k}.js`, `produk-bagian-${k}-scalev-shell.html`])])
  assert.equal(await readFile(path.join(tmp, f), "utf8"), await readFile(path.join(land, f), "utf8"), `${f} tidak sinkron. Jalankan: node scripts/build-landing-produk-bagian.mjs`);

const harga = {}; for (const k of keys) for (const p of cfg.pages[k].pkgs) harga[p.uid] = p.price;
const expectPrice = { semua: 49000, jenjang: 24900, kelas: 12900, tka: 12900, harian: 12900, buku: 39000 };
for (const k of keys) for (const p of cfg.pages[k].pkgs) assert.equal(p.price, expectPrice[k], `harga ${p.name}`);
assert.equal(cfg.pages.kelas.pkgs.length, 9); assert.equal(cfg.pages.jenjang.pkgs.length, 2);
assert.equal(new Set(Object.keys(harga)).size, 1 + 2 + 9 + 1 + 1 + 1, "uid bundle harus unik");

const html = name => `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="file://${land}/produk-bagian.css"></head><body><div id="bsk-app"></div><script src="file://${land}/${name}.js"></script></body></html>`;
const stub = h => {
  window.__orders = [];
  window.Scalev = {
    data: { get: () => ({ store: {
      bundlePriceOptions: Object.entries(h).map(([uniqueId, price]) => ({ uniqueId, price })),
      paymentMethodOptions: ["qris", "gopay", "invoice"].map(v => ({ value: v, display: v.toUpperCase() })),
    } }) },
    checkout: { updateIntent() {}, estimateSummary: async p => ({ isComplete: true, grossRevenue: h[p.items[0].bundlePriceOptionUniqueId] }),
      createOrder: async p => { window.__orders.push(JSON.parse(JSON.stringify(p))); return { redirectUrl: "#sukses" }; } },
    prefill: { get: async () => ({}), save() {} },
  };
};
const browser = await chromium.launch();
const errors = [];
async function open(name, width, height = 900) {
  const file = path.join(tmp, name + ".html"); await writeFile(file, html(name));
  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage(); page.setDefaultTimeout(8000);
  page.on("pageerror", e => errors.push(`${name}@${width}: ${e.message}`));
  await page.addInitScript(stub, harga);
  await page.goto("file://" + file);
  await page.waitForSelector("h1");
  await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
  return { ctx, page };
}
const nb = s => s.replace(/ /g, " ");

// 1. Hub: lima pilihan, tautan absolut ke halaman Scalev.
{
  const { ctx, page } = await open("produk-bagian-hub", 390);
  const cards = await page.$$eval(".opt", a => a.map(x => ({ href: x.getAttribute("href"), h: x.querySelector("strong").textContent, price: x.querySelector(".op").textContent.replace(/\s+/g, " ").trim() })));
  assert.deepEqual(cards, [
    { href: "https://be-smart-kids.myscalev.com/bagian-jenjang", h: "Per Jenjang", price: "mulai Rp24.900" },
    { href: "https://be-smart-kids.myscalev.com/bagian-semua-kelas", h: "Semua Kelas", price: "Rp49.000" },
    { href: "https://be-smart-kids.myscalev.com/bagian-per-kelas", h: "Per Kelas", price: "mulai Rp12.900" },
    { href: "https://be-smart-kids.myscalev.com/bagian-tka", h: "Simulasi TKA", price: "Rp12.900" },
    { href: "https://be-smart-kids.myscalev.com/bagian-latihan-harian", h: "Latihan Soal Harian", price: "Rp12.900" },
    { href: "https://be-smart-kids.myscalev.com/buku-cara-curang", h: "Kumpulan Cara Curang", price: "Rp39.000" },
  ]);
  assert.deepEqual(await page.$$eval(".opt .badge", e => e.map(x => [x.closest(".opt").dataset.k, x.textContent])), [["jenjang", "Terlaris"]], "satu label Terlaris, di Per Jenjang");
  const teks = await page.evaluate(() => document.body.innerText);
  assert.ok(!/4\.8\/5|1\.200\+|10\.000\+|Garansi/.test(teks), "tidak ada angka atau klaim karangan");
  assert.ok(!/[→←]|->/.test(teks), "tanpa panah teks");
  await ctx.close();
}

// 2. Tiap halaman produk: isi, tautan balik, form, pesanan memakai bundle yang benar.
for (const k of keys) {
  const { ctx, page } = await open(`produk-bagian-${k}`, 390);
  const pg = cfg.pages[k];
  assert.equal((await page.textContent("h1")).trim(), pg.title);
  assert.equal(await page.getAttribute(".back", "href"), "https://be-smart-kids.myscalev.com/besmartkids-pilih-bagian");
  assert.ok((await page.$$(".pts li")).length >= 2, `${k}: daftar isi`);
  const tinggi = await page.evaluate(() => document.documentElement.scrollHeight);
  assert.ok(tinggi < 1900, `${k}: halaman terlalu panjang di ponsel (${tinggi}px)`);
  const opts = await page.$$eval("#co-pkgs .co-opt .n", e => e.map(x => x.textContent.trim()));
  assert.deepEqual(opts, pg.pkgs.map(p => p.name), `${k}: pilihan paket`);
  assert.equal(await page.$$eval("#co-pkgs input:checked", e => e.length), 1);
  await page.waitForFunction(() => !document.querySelector("#co-btn").disabled);
  assert.equal(nb(await page.textContent("#co-btn")), `${k === "buku" ? "Beli Buku PDF" : "Pesan Akses 12 Bulan"} - Rp${String(pg.pkgs[0].price).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`);
  // pilih paket terakhir (untuk halaman satu paket tetap yang sama)
  const target = pg.pkgs[pg.pkgs.length - 1];
  if (pg.pkgs.length > 1) await page.locator("#co-pkgs .co-opt").last().click();
  await page.fill("input[name=name]", "Budi Santoso"); await page.fill("input[name=phone]", "081234567890");
  if (k === "buku") {
    // Buku PDF dikirim lewat email: kolom email terlihat dan wajib.
    assert.ok(await page.locator("#co-email").isVisible(), "buku: kolom email terlihat");
    await page.click("#co-btn");
    assert.match(await page.textContent("#co-err"), /Email/);
    assert.equal(await page.evaluate(() => window.__orders.length), 0);
    await page.fill("input[name=email]", "budi@contoh.id");
  }
  await page.click("#co-btn");
  await page.waitForFunction(() => window.__orders.length === 1);
  const order = await page.evaluate(() => window.__orders[0]);
  assert.equal(order.items.length, 1); assert.equal(order.items[0].type, "bundle");
  assert.equal(order.items[0].bundlePriceOptionUniqueId, target.uid, `${k}: bundle pesanan`);
  assert.equal(order.paymentMethod, "qris");
  const teks = await page.evaluate(() => document.body.innerText);
  assert.ok(!/4\.8\/5|1\.200\+|10\.000\+|Garansi|promo|Promo/.test(teks), `${k}: klaim karangan atau sisa promo`);
  if (k === "buku") { assert.ok(!/12 bulan|Akun dikirim|username/i.test(teks), "buku: tanpa istilah akses akun"); assert.equal(order.customer.email, "budi@contoh.id"); }
  if (k === "tka") assert.ok(/bukan produk resmi/i.test(teks), "keterangan bukan produk resmi TKA");
  if (k === "kelas") {
    assert.equal(await page.$$eval(".more > details.row", d => d.length), 4);
    assert.equal(await page.$$eval(".kl details", d => d.length), 9);
    await page.locator(".more > details.row > summary").first().click();
    await page.locator(".kl details > summary").first().click();
    assert.ok((await page.locator(".kl details").first().locator("li").count()) >= 5, "daftar bab Kelas 1");
    assert.equal(await page.$$eval("#co-pkgs.co-grid .co-opt", e => e.length), 9, "pilih kelas berupa kisi 3 kolom");
  }
  await ctx.close();
}

// 3. Validasi form dan paket yang tidak ada di Scalev.
{
  const { ctx, page } = await open("produk-bagian-semua", 390);
  await page.waitForFunction(() => !document.querySelector("#co-btn").disabled);
  await page.click("#co-btn");
  assert.match(await page.textContent("#co-err"), /Nama lengkap/);
  await page.fill("input[name=name]", "Budi Santoso"); await page.fill("input[name=phone]", "123");
  await page.click("#co-btn");
  assert.match(await page.textContent("#co-err"), /WhatsApp/);
  assert.equal(await page.evaluate(() => window.__orders.length), 0);
  await ctx.close();
}

// 3b. Desktop: panel warna di kiri, form di kanan, keduanya satu kesatuan di tengah layar; tombol pesan terlihat tanpa gulir.
for (const k of keys) {
  const { ctx, page } = await open(`produk-bagian-${k}`, 1280, 800);
  const side = await page.locator(".side").boundingBox(), form = await page.locator("#bsk-co").boundingBox();
  assert.ok(form.x > side.x + side.width, `${k}: tata letak dua kolom`);
  for (const W of [1280, 1920]) {
    await page.setViewportSize({ width: W, height: 800 });
    const s2 = await page.locator(".side").boundingBox(), f2 = await page.locator("#bsk-co").boundingBox();
    const kiri = s2.x, kanan = W - (f2.x + f2.width);
    assert.ok(kiri > 0 && Math.abs(kiri - kanan) <= 24, `${k}@${W}: isi tidak di tengah (kiri ${Math.round(kiri)}, kanan ${Math.round(kanan)})`);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  if (k !== "kelas") { const b = await page.locator("#co-btn").boundingBox(); assert.ok(b.y + b.height <= 800, `${k}: tombol pesan di luar layar pertama (${Math.round(b.y + b.height)})`); }
  await ctx.close();
}
{
  const { ctx, page } = await open("produk-bagian-hub", 1280, 800);
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  assert.ok(h <= 900, `hub: muat di layar desktop 900px (${h}px)`); // lima pilihan dan satu buku; sebelum buku ditambahkan batasnya 800px
  await ctx.close();
}

// 4. Empat lebar: tanpa gulir mendatar; tangkapan layar.
for (const w of [320, 390, 768, 1280]) for (const n of ["hub", ...keys]) {
  const { ctx, page } = await open(`produk-bagian-${n}`, w, w >= 768 ? 900 : 780);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(over <= 0, `${n}@${w}: gulir mendatar ${over}px`);
  if (n === "hub" || n === "kelas") await page.screenshot({ path: path.join(shots, `${n}-${w}.png`), fullPage: true });
  await ctx.close();
}
await browser.close();
assert.deepEqual(errors, [], `kesalahan halaman: ${errors.join("; ")}`);
console.log("OK: landing produk bagian (sinkron, hub 5 pilihan dan buku, 6 halaman produk, bundle pesanan, validasi, 320/390/768/1280)");
