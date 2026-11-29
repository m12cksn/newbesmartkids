// Uji browser halaman Promo Recovery (public/landing/paket-belajar-recovery.{css,js}) dengan Scalev tiruan.
// Tidak membuat pesanan sungguhan dan tidak memuat piksel iklan.
// Pakai: node scripts/smoke-landing-recovery.mjs   (CHAPTER_SCREENSHOTS=folder untuk menyimpan tangkapan layar)
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const shots = process.env.CHAPTER_SCREENSHOTS ?? path.join(os.tmpdir(), "landing-recovery-screenshots");
await mkdir(shots, { recursive: true });

// 0. Aset recovery harus persis hasil bangun dari aset reguler.
const tmp = await mkdtemp(path.join(os.tmpdir(), "landing-recovery-"));
execFileSync("node", [path.join(root, "scripts", "build-landing-recovery.mjs"), tmp], { stdio: "pipe" });
for (const f of ["paket-belajar-recovery.css", "paket-belajar-recovery.js"]) assert.equal(await readFile(path.join(tmp, f), "utf8"), await readFile(path.join(root, "public", "landing", f), "utf8"), `${f} tidak sinkron dengan aset reguler. Jalankan: node scripts/build-landing-recovery.mjs`);

const shell = (name) => `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="file://${root}/public/landing/${name}.css"></head>
<body><div id="bsk-app"></div><script src="file://${root}/public/landing/${name}.js"></script></body></html>`;
const recPath = path.join(tmp, "rec.html"), regPath = path.join(tmp, "reg.html");
await writeFile(recPath, shell("paket-belajar-recovery")); await writeFile(regPath, shell("paket-belajar"));

const UID = { sd: "bpo_Uk24Gv9Mt_FSnZChCkRtM4qL", smp: "bpo_sI32CJzST-q1hkC707nRWlgJ", sma: "bpo_-WeXyLnBh2lgOyYXCmZoa_92", keluarga: "bpo_4R2p_-UP3p0yLYGru6cWtiha" };
const stub = (uid) => {
  const harga = { [uid.sd]: 59000, [uid.smp]: 59000, [uid.sma]: 59000, [uid.keluarga]: 99000 };
  window.__orders = [];
  window.Scalev = {
    data: { get: () => ({ store: {
      bundlePriceOptions: Object.entries(harga).map(([uniqueId, p]) => ({ uniqueId, price: p })),
      paymentMethodOptions: ["qris", "gopay", "shopeepay", "dana", "invoice"].map(v => ({ value: v, display: v.toUpperCase() })),
    } }) },
    checkout: {
      updateIntent() {},
      estimateSummary: async p => ({ isComplete: true, grossRevenue: harga[p.items[0].bundlePriceOptionUniqueId] }),
      createOrder: async p => { window.__orders.push(JSON.parse(JSON.stringify(p))); return { redirectUrl: "#sukses" }; },
    },
    prefill: { get: async () => ({}), save() {} },
  };
};

const browser = await chromium.launch();
const errors = [];
async function open(file, width, height = 900, deadlineMs) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage(); page.setDefaultTimeout(8000);
  page.on("pageerror", e => errors.push(`${width}: ${e.message}`));
  await page.route(/facebook|googletagmanager|tiktok|clarity|google-analytics/, r => r.abort());
  await page.addInitScript(stub, UID);
  if (deadlineMs != null) await page.addInitScript(ms => localStorage.setItem("bsk-recovery-deadline-v2", String(Date.now() + ms)), deadlineMs);
  await page.goto("file://" + file);
  await page.waitForSelector("#co-btn");
  await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
  return { ctx, page };
}

// 1. Urutan bagian sama dengan halaman reguler (hanya hero dan harga yang berbeda).
const reg = await open(regPath, 390);
const regH2 = await reg.page.$$eval("h2", e => e.map(x => x.textContent.trim())); await reg.ctx.close();
{
  const { ctx, page } = await open(recPath, 390);
  const recH2 = await page.$$eval("h2", e => e.map(x => x.textContent.trim()));
  assert.deepEqual(recH2, regH2, "Bagian halaman recovery harus sama dengan halaman reguler");

  // 2. Hero recovery.
  assert.equal((await page.textContent("h1")).replace(/\s+/g, " ").trim(), "Promo BeSmartKids mulai Rp59.000");
  const boxes = await page.$$eval(".recovery-prices > div", d => d.map(x => ({ del: x.querySelector("del").textContent, strong: x.querySelector("strong").textContent, small: x.querySelector("small").textContent })));
  assert.deepEqual(boxes, [{ del: "Rp79.000", strong: "Rp59.000", small: "Hemat Rp20.000" }, { del: "Rp129.000", strong: "Rp99.000", small: "Hemat Rp30.000" }]);
  const clock = await page.textContent("#recovery-countdown"); assert.match(clock, /^\d\d:\d\d:\d\d$/); assert.ok(clock >= "23:59:00", `hitung mundur awal ${clock}`);
  assert.equal(await page.$("#try3"), null, "tombol soal gratis tidak ada di hero recovery");

  // 3. Harga: tidak ada harga reguler yang berdiri sendiri (hanya yang dicoret).
  const sisa = await page.evaluate(() => { const c = document.body.cloneNode(true); c.querySelectorAll("del").forEach(d => d.remove()); return c.innerText; });
  assert.ok(!/Rp79(\.000|rb)|Rp129\.000|Rp6\.583|Rp4\.721\.000/.test(sisa), "masih ada harga reguler yang tidak dicoret");
  const bar = await page.textContent(".sticky .st-t small"); assert.equal(bar, "Promo mulai Rp59.000");
  for (const t of ["Pilih Paket SD - Rp59.000", "Pilih Paket Keluarga - Rp99.000", "Rp4.917", "Rp4.741.000"]) assert.ok(sisa.includes(t.replace(/ - /, " - ")) || (await page.content()).includes(t), `teks hilang: ${t}`);
  const teks = await page.evaluate(() => document.body.innerText);
  assert.ok(!/4\.8\/5|1\.200\+|10\.000\+|Garansi 7 hari/.test(teks), "angka atau klaim karangan tidak boleh ada");

  // 4. Form: Keluarga terpilih, pesanan memakai paket recovery.
  assert.equal((await page.textContent("#co-btn")).replace(/\u00a0/g, " "), "Dapatkan Akses 1 Tahun - Rp99.000");
  await page.fill("input[name=name]", "Budi Santoso"); await page.fill("input[name=phone]", "081234567890");
  await page.click("[data-pick=sd]");
  assert.equal((await page.textContent("#co-btn")).replace(/\u00a0/g, " "), "Dapatkan Akses 1 Tahun - Rp59.000");
  await page.click("#co-btn");
  await page.waitForFunction(() => window.__orders.length === 1);
  const order = await page.evaluate(() => window.__orders[0]);
  assert.equal(order.items[0].bundlePriceOptionUniqueId, UID.sd); assert.equal(order.paymentMethod, "qris");
  assert.equal(order.customer.email, undefined, "email tidak wajib seperti halaman reguler");
  await ctx.close();
}

// 5. Promo berakhir mematikan tombol pesan.
{
  const { ctx, page } = await open(recPath, 390, 900, 1200);
  await page.waitForFunction(() => document.querySelector("#co-btn").textContent === "Promo berakhir", null, { timeout: 6000 });
  assert.equal(await page.$eval("#co-btn", b => b.disabled), true);
  assert.equal(await page.textContent("#recovery-countdown"), "00:00:00");
  await ctx.close();
}

// 6. Tampilan di empat lebar: tanpa gulir mendatar; tangkapan layar hero dan paket.
for (const w of [320, 390, 768, 1280]) {
  const { ctx, page } = await open(recPath, w, w >= 768 ? 900 : 780);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(over <= 0, `${w}px: gulir mendatar ${over}px`);
  await page.screenshot({ path: path.join(shots, `recovery-hero-${w}.png`) });
  await page.locator("#paket").scrollIntoViewIfNeeded(); await page.screenshot({ path: path.join(shots, `recovery-paket-${w}.png`) });
  await page.screenshot({ path: path.join(shots, `recovery-penuh-${w}.png`), fullPage: true });
  await ctx.close();
}
await browser.close();
assert.deepEqual(errors, [], `kesalahan halaman: ${errors.join("; ")}`);
console.log("OK: landing recovery (sinkron, bagian sama dengan reguler, hero dan harga recovery, form, promo berakhir, 320/390/768/1280)");
