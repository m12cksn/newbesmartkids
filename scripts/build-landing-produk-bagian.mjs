// Membangun halaman Scalev "Pilih Bagian" (hub) dan 5 halaman produk: Semua Kelas, Per Jenjang, Per Kelas, Simulasi TKA, Latihan Harian.
// Gaya memakai paket-belajar.css apa adanya (+ tambahan kecil); logika checkout mengikuti paket-belajar-recovery.js tanpa hitung mundur.
// Pakai: node scripts/build-landing-produk-bagian.mjs [folder-keluaran]   (bawaan: public/landing)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve(here, "..", "public", "landing");
const out = path.resolve(process.argv[2] ?? dir);
const BASE = "https://be-smart-kids.myscalev.com/";
const ASSET = "https://newbesmartkids.vercel.app/landing/";
const LOGO = "https://cdn.scalev.id/uploads/1770351441/0bmLuAafT-8qSTnfBVxh5A/1770351441636-logo_horizontal_transparent.webp";
const rupiah = n => "Rp" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Daftar bab per kelas diambil dari aset halaman reguler (sumber yang sama dengan halaman lama).
const regJs = readFileSync(path.join(dir, "paket-belajar.js"), "utf8");
const chM = regJs.match(/var CH=(\{.*?\});\n/);
if (!chM) throw new Error("Daftar bab (var CH) tidak ditemukan di paket-belajar.js");
const CH = JSON.parse(chM[1]);
const babOf = (a, b) => { let n = 0; for (let c = a; c <= b; c++) n += (CH[c] || []).length; return n; };
for (let c = 1; c <= 9; c++) if (!(CH[c] || []).length) throw new Error(`Kelas ${c} tanpa daftar bab`);
const BAB = { all: babOf(1, 9), sd: babOf(1, 6), smp: babOf(7, 9) };

// Bundle price option (BPO) Scalev per bagian; harga ikut variant/BPO di Scalev dan dibaca ulang di halaman.
const UID = {
  semua: "bpo_bnZ6yH0nQJl2MRXy-O-N3OLZ", sd: "bpo_eMntbgpjaI5ZxqiovvHU9GkB", smp: "bpo_ClHi4BTdTba0Z3Qfs00FH2Rc",
  tka: "bpo_S5o2dOlauoTdP4JWgdPMCf9U", harian: "bpo_RQP7DAHohqnogNn4bFLSutrY",
  k1: "bpo_XPrB4ZgEH6e6mZi1lNhA-0Ev", k2: "bpo_Omj7MIBY66TSANSFWqyaD5jp", k3: "bpo_UsQaXXSL1GF8sKgmcM6RphNA",
  k4: "bpo_6LmuYQniW3HVi63jjVC-uhOe", k5: "bpo_ByrX7oHquk-lgLA9UVLoZ3yO", k6: "bpo_2kZlBRQnUNl4FoOy3lSKd4FN",
  k7: "bpo_B0P1YDiZsP4-jiqxyfIO_1Nh", k8: "bpo_zydG-pat99Sze0OdTH41DKM4", k9: "bpo_lqsmK7spBTLxFVktf8V4KxQP",
};
const MASA = "akses 12 bulan";
const P = {
  semua: { slug: "bagian-semua-kelas", title: "Semua Kelas", price: 49000, hub: `Seluruh materi Kelas 1 sampai 9 (${BAB.all} bab) dalam satu akun.`,
    pkgs: [{ uid: UID.semua, name: "Semua Kelas", desc: `Kelas 1 sampai 9, ${MASA}, 1 akun`, price: 49000 }] },
  jenjang: { slug: "bagian-jenjang", title: "Per Jenjang", price: 24900, hub: "Satu jenjang penuh: SD (Kelas 1–6) atau SMP (Kelas 7–9).",
    pkgs: [{ uid: UID.sd, name: "Jenjang SD", desc: `Kelas 1 sampai 6, ${MASA}`, price: 24900 }, { uid: UID.smp, name: "Jenjang SMP", desc: `Kelas 7 sampai 9, ${MASA}`, price: 24900 }] },
  kelas: { slug: "bagian-per-kelas", title: "Per Kelas", price: 12900, hub: "Pilih satu kelas, Kelas 1 sampai 9, sesuai kelas anak.",
    pkgs: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ({ uid: UID["k" + n], name: "Kelas " + n, desc: `${(CH[n] || []).length} bab, ${MASA}`, price: 12900 })) },
  tka: { slug: "bagian-tka", title: "Simulasi TKA", price: 12900, hub: "Simulasi TKA Matematika SMP dengan timer, hasil, dan pembahasan.",
    pkgs: [{ uid: UID.tka, name: "Simulasi TKA", desc: `Matematika SMP, ${MASA}`, price: 12900 }] },
  harian: { slug: "bagian-latihan-harian", title: "Latihan Soal Harian", price: 12900, hub: "Tujuh soal baru setiap hari, tiga tingkat kesulitan.",
    pkgs: [{ uid: UID.harian, name: "Latihan Soal Harian", desc: `3 level, ${MASA}`, price: 12900 }] },
};
const HUB = { slug: "besmartkids-pilih-bagian" };
const ORDER = ["semua", "jenjang", "kelas", "tka", "harian"];

const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<symbol id="i-right" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-left" viewBox="0 0 24 24"><path d="m12 19-7-7 7-7M19 12H5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5" fill="none" stroke="#18785a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-down" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-lock" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></g></symbol>
</svg>`;
const checks = items => `<ul class="bp-list">${items.map(t => `<li><svg aria-hidden="true" width="20" height="20"><use href="#i-check"/></svg><span>${t}</span></li>`).join("")}</ul>`;
const logo = `<span class="logo"><img src="${LOGO}" alt="BeSmartKids" width="640" height="174"></span>`;
const foot = `<p class="foot">© BeSmartKids. <a href="https://newbesmartkids.vercel.app/">newbesmartkids.vercel.app</a></p>`;
const aksesNote = `Setelah pembayaran diterima, admin mengirim username dan PIN lewat WhatsApp maksimal 1 × 24 jam. Masuk di newbesmartkids.vercel.app, lalu mulai belajar. Masa akses ${MASA.replace("akses ", "")} sejak akun aktif.`;

// ---------- isi per halaman ----------
const detail = {
  semua: () => ({
    lead: `Satu akun untuk seluruh materi matematika Kelas 1 sampai 9: ${BAB.all} bab dengan peraga yang bisa digeser dan diketuk, latihan di setiap subbab, dan evaluasi 24 soal di setiap bab.`,
    points: ["Kelas 1 sampai 9, sebanyak " + BAB.all + " bab", "Peraga interaktif, latihan tiap subbab, dan evaluasi 24 soal per bab", "Hasil evaluasi lengkap dengan pembahasan jawaban yang salah", "Tidak termasuk Simulasi TKA dan Latihan Soal Harian (dijual terpisah)"],
    extra: "",
  }),
  jenjang: () => ({
    lead: "Pilih satu jenjang. Semua kelas di jenjang itu terbuka: peraga interaktif, latihan, dan evaluasi 24 soal di setiap bab.",
    points: [`Jenjang SD: Kelas 1 sampai 6 (${BAB.sd} bab)`, `Jenjang SMP: Kelas 7 sampai 9 (${BAB.smp} bab)`, "Peraga interaktif, latihan tiap subbab, dan evaluasi 24 soal per bab", "Tidak termasuk Simulasi TKA dan Latihan Soal Harian (dijual terpisah)"],
    extra: "",
  }),
  kelas: () => ({
    lead: "Pilih satu kelas sesuai kelas anak. Semua bab di kelas itu terbuka: peraga interaktif, latihan, dan evaluasi 24 soal di setiap bab.",
    points: ["Satu kelas, Kelas 1 sampai 9, pilih saat memesan", "Peraga interaktif, latihan tiap subbab, dan evaluasi 24 soal per bab", "Tidak termasuk Simulasi TKA dan Latihan Soal Harian (dijual terpisah)"],
    extra: `<section class="bp-sec"><div class="wrap"><h2>Isi tiap kelas</h2><p class="sub">Ketuk nama kelas untuk melihat daftar babnya.</p><div class="bp-acc">${
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<details class="tc t${n % 4}"><summary>Kelas ${n}<span class="bp-n">${CH[n].length} bab</span><svg aria-hidden="true" width="20" height="20"><use href="#i-down"/></svg></summary><ol>${CH[n].map(x => `<li>${esc(x[1])}</li>`).join("")}</ol></details>`).join("")}</div></div></section>`,
  }),
  tka: () => ({
    lead: "Latihan menghadapi tes Matematika SMP: soal dikelompokkan per indikator, dikerjakan dengan timer, lalu hasil dan pembahasannya bisa dibaca.",
    points: ["30 soal per indikator", "Timer, hasil, dan pembahasan jawaban", "Paket soal berganti setiap 10 hari", "Simulasi ini bukan produk resmi dan bukan naskah resmi TKA"],
    extra: "",
  }),
  harian: () => ({
    lead: "Kebiasaan berhitung dibangun sedikit demi sedikit. Setiap hari ada tujuh soal baru, dengan tiga tingkat kesulitan yang bisa dipilih sesuai kemampuan anak.",
    points: ["Tujuh soal baru setiap hari pukul 00.00 WIB", "3 level, bisa diulang bila ingin berlatih lagi", "Topik: berhitung bersusun, jarimatika, pembagian garis, penjumlahan dan pengurangan, perkalian dan pembagian", "Tidak termasuk materi per kelas dan Simulasi TKA (dijual terpisah)"],
    extra: "",
  }),
};
const faqFor = () => `<section class="bp-sec"><div class="wrap"><h2>Pertanyaan umum</h2><div class="bp-acc">
<details class="tc t0"><summary>Bagaimana cara mendapatkan akses?<svg aria-hidden="true" width="20" height="20"><use href="#i-down"/></svg></summary><p>${aksesNote}</p></details>
<details class="tc t1"><summary>Apakah ada biaya berlangganan?<svg aria-hidden="true" width="20" height="20"><use href="#i-down"/></svg></summary><p>Tidak. Pembayaran sekali untuk masa akses 12 bulan. Setelah itu akses bisa diperpanjang bila diperlukan.</p></details>
<details class="tc t2"><summary>Bagaimana kalau ingin bagian lain juga?<svg aria-hidden="true" width="20" height="20"><use href="#i-down"/></svg></summary><p>Setiap bagian dipesan terpisah. Lihat semua pilihan di <a href="${BASE}${HUB.slug}">halaman Pilih Bagian</a>.</p></details>
</div></div></section>`;

function formHtml(k) {
  const multi = P[k].pkgs.length > 1;
  return `<section class="order" id="order"><div class="wrap"><h2>Form pemesanan</h2>
<p class="sub">Isi data di bawah. Akun dikirim lewat WhatsApp maksimal 1 × 24 jam setelah pembayaran diterima.</p>
<form class="fcard" id="bsk-co" novalidate>
<h3>1. ${multi ? "Pilih " + (k === "jenjang" ? "jenjang" : "kelas") : "Pesanan Anda"}</h3>
<div id="co-pkgs" role="radiogroup" aria-label="Pilihan"></div>
<h3>2. Lengkapi data</h3>
<label class="f">Nama lengkap orang tua<input name="name" autocomplete="name" required></label>
<label class="f">No. WhatsApp<input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="081234567890" required></label>
<label class="f" id="co-email" hidden>Email (isi jika diminta)<input name="email" type="email" autocomplete="email" placeholder="nama@email.com"></label>
<h3>3. Metode pembayaran</h3>
<div id="co-pay" role="radiogroup" aria-label="Metode pembayaran"><p class="muted" style="font-size:.85rem">Memuat metode pembayaran…</p></div>
<div class="sum" aria-live="polite"><p style="font-weight:700;font-size:.85rem">Rincian pesanan</p><div id="co-lines"></div><div id="co-fees"></div><div class="co-row co-total"><span>Total</span><span id="co-total">–</span></div></div>
<p class="err" id="co-err" role="alert" hidden></p>
<button type="submit" class="cta" id="co-btn" style="margin-top:16px" disabled>Memuat…</button>
<p class="secure"><svg width="14" height="14" style="display:inline;vertical-align:-2px" aria-hidden="true"><use href="#i-lock"/></svg> Pembayaran diproses Scalev. QRIS bisa dibayar dari semua m-banking dan e-wallet.</p>
</form>${foot}</div></section>`;
}

function detailBody(k) {
  const d = detail[k](), p = P[k];
  const harga = p.pkgs.length > 1 ? `<p class="bp-price"><span>mulai</span> <strong>${rupiah(p.price)}</strong> <span>${MASA}</span></p>` : `<p class="bp-price"><strong>${rupiah(p.price)}</strong> <span>${MASA}</span></p>`;
  return `${sprite}<main>
<section class="hero bp-hero"><div class="wrap">${logo}
<a class="bp-back" href="${BASE}${HUB.slug}"><svg aria-hidden="true" width="18" height="18"><use href="#i-left"/></svg>Semua pilihan</a>
<h1>${esc(p.title)}</h1>${harga}<p class="lead">${esc(d.lead)}</p>
<a href="#order" class="cta">Pesan sekarang</a></div></section>
<section class="bp-sec"><div class="wrap"><h2>Yang Anda dapatkan</h2>${checks(d.points.map(esc))}</div></section>
${d.extra}${faqFor()}${formHtml(k)}</main>`;
}

function hubBody() {
  const cards = ORDER.map(k => {
    const p = P[k];
    return `<a class="bp-card" href="${BASE}${p.slug}"><div class="bp-ct"><h2>${esc(p.title)}</h2><p class="bp-cp">${p.pkgs.length > 1 ? "mulai " : ""}<strong>${rupiah(p.price)}</strong></p></div><p>${esc(p.hub)}</p><span class="bp-go">Lihat detail<svg aria-hidden="true" width="18" height="18"><use href="#i-right"/></svg></span></a>`;
  }).join("");
  return `${sprite}<main>
<section class="hero bp-hero"><div class="wrap">${logo}
<h1>Pilih bagian BeSmartKids</h1>
<p class="lead">Matematika interaktif untuk Kelas 1 sampai 9. Pilih bagian yang sesuai kebutuhan anak, baca isinya, lalu pesan. Setiap bagian dibayar sekali untuk akses 12 bulan.</p></div></section>
<section class="bp-sec"><div class="wrap"><div class="bp-grid">${cards}</div>
<p class="bp-note">Akun dikirim lewat WhatsApp maksimal 1 × 24 jam setelah pembayaran diterima.</p>${foot}</div></section></main>`;
}

// ---------- skrip checkout (diambil dari halaman recovery, tanpa hitung mundur) ----------
const recJs = readFileSync(path.join(dir, "paket-belajar-recovery.js"), "utf8");
const cut = recJs.indexOf("(function(){\nvar PKGS=");
if (cut < 0) throw new Error("Blok checkout (var PKGS) tidak ditemukan di paket-belajar-recovery.js");
let co = recJs.slice(cut);
function swap(text, from, to, label) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`Anchor "${label}" ditemukan ${n} kali (harus 1). Skrip recovery berubah? Sesuaikan ${path.basename(fileURLToPath(import.meta.url))}.`);
  return text.replace(from, () => to);
}
const pk0 = co.indexOf("var PKGS=["), pk1 = co.indexOf("var PAY_ORDER");
if (pk0 < 0 || pk1 < pk0) throw new Error("Blok PKGS tidak dikenali");
co = co.slice(0, pk0) + "var PKGS=__PKGS__;\n" + co.slice(pk1);
co = swap(co, "var st={pkg:PKGS[3].uid,", "var st={pkg:PKGS[0].uid,", "paket awal");
co = swap(co, "function setBtn(t){var habis=Date.now()>=window.bskRecoveryDeadline;btn.disabled=!st.ready||st.busy||!st.pay||habis;btn.textContent=habis?'Promo berakhir':t||(st.busy?'Memproses pesanan…':'Dapatkan Akses 1 Tahun\\u00a0-\\u00a0'+rp(st.total||price(pkg())))}",
  "function setBtn(t){btn.disabled=!st.ready||st.busy||!st.pay;btn.textContent=t||(st.busy?'Memproses pesanan…':'Pesan Akses 12 Bulan\\u00a0-\\u00a0'+rp(st.total||price(pkg())))}", "setBtn");
co = swap(co, "if(Date.now()>=window.bskRecoveryDeadline){setBtn();return}", "", "batas promo");
co = swap(co, "document.querySelectorAll('[data-pick]').forEach(function(a){a.addEventListener('click',function(){pick(a.dataset.pick)})});\n", "", "data-pick");
co = swap(co, "var sticky=$('#sticky'),ord=$('#order');function onScroll(){var r=ord.getBoundingClientRect();sticky.classList.toggle('hide',r.top<innerHeight*.9)}addEventListener('scroll',onScroll,{passive:true});\n", "", "sticky");
co = swap(co, "btn=$('#co-btn');onScroll();", "btn=$('#co-btn');", "onScroll");
co = co.replace(/function pick\(k\)\{[^\n]*\}\n/, "");
if (/bskRecoveryDeadline|sticky|onScroll|data-pick/.test(co)) throw new Error("Sisa kode promo/sticky masih ada di skrip checkout");

const css = readFileSync(path.join(dir, "paket-belajar.css"), "utf8");
const extraCss = `
/* Halaman Pilih Bagian dan halaman produk */
.bp-hero{padding-bottom:36px}
.bp-hero h1{margin-top:18px}
.bp-hero .lead{margin:12px 0 20px;font-size:1rem;color:rgba(255,255,255,.92)}
.bp-back{display:inline-flex;align-items:center;gap:6px;margin-top:16px;min-height:44px;color:#fff;font-weight:600;font-size:.9rem;text-decoration:underline;text-underline-offset:3px}
.bp-price{margin-top:8px;display:flex;flex-wrap:wrap;align-items:baseline;gap:6px;font-size:.95rem}
.bp-price strong{font-size:2rem;line-height:1.1;font-weight:800;color:var(--y)}
.bp-sec{padding:40px 0 8px}
.bp-sec h2{margin-bottom:16px}
.bp-list{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.bp-list li{display:flex;gap:10px;align-items:flex-start;background:#fff;border:2px solid var(--line);border-radius:14px;padding:12px 14px}
.bp-list svg{flex-shrink:0;margin-top:2px}
.bp-grid{display:grid;gap:14px}
.bp-card{display:flex;flex-direction:column;gap:8px;background:#fff;border:2px solid var(--line);border-radius:16px;padding:16px;color:var(--ink);text-decoration:none;transition:border-color .15s,transform .15s}
.bp-card:hover{border-color:var(--g);transform:translateY(-2px)}
.bp-ct{display:flex;justify-content:space-between;align-items:baseline;gap:12px}
.bp-card h2{font-size:1.2rem;text-align:left;margin:0}
.bp-cp{font-size:.9rem;color:var(--mut)}
.bp-cp strong{font-size:1.2rem;color:var(--gd);font-weight:800}
.bp-card p{font-size:.92rem;color:var(--mut)}
.bp-go{display:inline-flex;align-items:center;gap:6px;margin-top:4px;color:var(--gd);font-weight:700;min-height:32px}
.bp-note{margin:20px 0 0;text-align:center;font-size:.88rem;color:var(--mut)}
.bp-acc{display:grid;gap:10px}
.bp-acc details.tc{padding:0}
.bp-acc summary{display:flex;align-items:center;gap:10px;min-height:48px;padding:10px 14px;font-weight:700;cursor:pointer;list-style:none}
.bp-acc summary::-webkit-details-marker{display:none}
.bp-acc summary svg{margin-left:auto;transition:transform .2s}
.bp-acc details[open] summary svg{transform:rotate(180deg)}
.bp-acc .bp-n{font-weight:500;font-size:.82rem;color:var(--mut)}
.bp-acc p,.bp-acc ol{margin:0;padding:0 14px 14px 14px;font-size:.92rem}
.bp-acc ol{padding-left:34px;display:grid;gap:4px}
.bp-sec .foot,.bp-sec .foot a{color:var(--mut)}
.bp-sec .order{padding-top:0}
@media(prefers-reduced-motion:reduce){.bp-card,.bp-acc summary svg{transition:none}.bp-card:hover{transform:none}}
`;

const shell = (title, desc, key) => `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#18785a">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${ASSET}produk-bagian.css?v=1">
</head>
<body>
<div id="bsk-app"><noscript><p style="padding:24px;font-family:sans-serif">Aktifkan JavaScript untuk melihat halaman BeSmartKids dan memesan.</p></noscript></div>
<script src="${ASSET}produk-bagian-${key}.js?v=1"></script>
</body>
</html>
`;

mkdirSync(out, { recursive: true });
writeFileSync(path.join(out, "produk-bagian.css"), css.replace(/\s+$/, "") + "\n" + extraCss);
const mount = html => `(function(){var root=document.getElementById("bsk-app");root.innerHTML=${JSON.stringify(html)};})();\n\n`;
const files = [];
writeFileSync(path.join(out, "produk-bagian-hub.js"), mount(hubBody())); files.push("hub");
writeFileSync(path.join(out, "produk-bagian-hub-scalev-shell.html"), shell("BeSmartKids | Pilih Bagian", "Pilih bagian BeSmartKids: semua kelas, per jenjang, per kelas, Simulasi TKA, atau Latihan Soal Harian.", "hub"));
for (const k of ORDER) {
  writeFileSync(path.join(out, `produk-bagian-${k}.js`), mount(detailBody(k)) + co.replace("__PKGS__", JSON.stringify(P[k].pkgs.map(x => ({ k: x.name, uid: x.uid, name: x.name, desc: x.desc, price: x.price })))));
  writeFileSync(path.join(out, `produk-bagian-${k}-scalev-shell.html`), shell(`BeSmartKids | ${P[k].title}`, P[k].hub, k)); files.push(k);
}
// Konfigurasi untuk skrip pembuat halaman Scalev dan uji: uid, slug, harga.
writeFileSync(path.join(out, "produk-bagian-config.json"), JSON.stringify({ hub: HUB, pages: Object.fromEntries(ORDER.map(k => [k, { slug: P[k].slug, title: P[k].title, pkgs: P[k].pkgs }])) }, null, 2) + "\n");
console.log(`produk-bagian: ${files.length} halaman (${files.join(", ")}) + css + config di ${path.relative(process.cwd(), out) || "."}`);
