// Membangun halaman Scalev "Pilih Bagian" (hub) dan 5 halaman produk: Semua Kelas, Per Jenjang, Per Kelas, Simulasi TKA, Latihan Harian.
// Tampilan berdiri sendiri (produk-bagian.css); logika checkout mengikuti paket-belajar-recovery.js tanpa hitung mundur.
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
    pkgs: [{ uid: UID.sd, name: "Jenjang SD", desc: `Kelas 1 sampai 6, ${BAB.sd} bab`, price: 24900 }, { uid: UID.smp, name: "Jenjang SMP", desc: `Kelas 7 sampai 9, ${BAB.smp} bab`, price: 24900 }] },
  kelas: { slug: "bagian-per-kelas", title: "Per Kelas", price: 12900, hub: "Pilih satu kelas, Kelas 1 sampai 9, sesuai kelas anak.",
    pkgs: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ({ uid: UID["k" + n], name: "Kelas " + n, desc: `${(CH[n] || []).length} bab`, price: 12900 })) },
  tka: { slug: "bagian-tka", title: "Simulasi TKA", price: 12900, hub: "Simulasi TKA Matematika SMP dengan timer, hasil, dan pembahasan.",
    pkgs: [{ uid: UID.tka, name: "Simulasi TKA", desc: `Matematika SMP, ${MASA}`, price: 12900 }] },
  harian: { slug: "bagian-latihan-harian", title: "Latihan Soal Harian", price: 12900, hub: "Tujuh soal baru setiap hari, tiga tingkat kesulitan.",
    pkgs: [{ uid: UID.harian, name: "Latihan Soal Harian", desc: `3 level, ${MASA}`, price: 12900 }] },
};
const HUB = { slug: "besmartkids-pilih-bagian" };
const ORDER = ["semua", "jenjang", "kelas", "tka", "harian"];

const VID = ASSET + "produk-bagian-hitung.mp4", POSTER = ASSET + "produk-bagian-hitung.webp";
const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<symbol id="i-right" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-left" viewBox="0 0 24 24"><path d="m12 19-7-7 7-7M19 12H5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-down" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="i-lock" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></g></symbol>
</svg>`;
const ico = (n, s = 18) => `<svg aria-hidden="true" width="${s}" height="${s}"><use href="#i-${n}"/></svg>`;
const logo = `<img class="logo" src="${LOGO}" alt="BeSmartKids" width="640" height="174">`;
const video = `<video class="vis" src="${VID}" poster="${POSTER}" muted loop playsinline preload="metadata" aria-hidden="true" tabindex="-1"></video>`;
const foot = `<p class="foot">© BeSmartKids. <a href="https://newbesmartkids.vercel.app/">newbesmartkids.vercel.app</a></p>`;
const aksesNote = `Setelah pembayaran diterima, admin mengirim username dan PIN lewat WhatsApp maksimal 1 × 24 jam. Masuk di newbesmartkids.vercel.app, lalu mulai belajar. Masa akses 12 bulan sejak akun aktif.`;

// ---------- isi per halaman ----------
const NOT_ALL = "Simulasi TKA dan Latihan Harian dijual terpisah";
const detail = {
  semua: () => ({
    lead: "Satu akun untuk seluruh materi matematika Kelas 1 sampai 9.",
    points: [`${BAB.all} bab, Kelas 1 sampai 9`, "Peraga interaktif, latihan, dan evaluasi 24 soal tiap bab", NOT_ALL],
    sub: "Isi paket",
    extra: "",
  }),
  jenjang: () => ({
    lead: "Pilih SD atau SMP. Semua kelas di jenjang itu terbuka.",
    points: [`SD: Kelas 1 sampai 6, ${BAB.sd} bab`, `SMP: Kelas 7 sampai 9, ${BAB.smp} bab`, "Peraga interaktif, latihan, dan evaluasi 24 soal tiap bab"],
    extra: "",
  }),
  kelas: () => ({
    lead: "Pilih satu kelas sesuai kelas anak. Semua bab di kelas itu terbuka.",
    points: ["Peraga interaktif, latihan, dan evaluasi 24 soal tiap bab", NOT_ALL],
    extra: `<details class="row"><summary>Daftar bab tiap kelas${ico("down")}</summary><div class="kl">${
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<details><summary>Kelas ${n}<span>${CH[n].length} bab</span>${ico("down", 16)}</summary><ol>${CH[n].map(x => `<li>${esc(x[1])}</li>`).join("")}</ol></details>`).join("")}</div></details>`,
  }),
  tka: () => ({
    lead: "Latihan tes Matematika SMP dengan timer, hasil, dan pembahasan.",
    points: ["30 soal per indikator", "Paket soal berganti setiap 10 hari", "Bukan produk resmi dan bukan naskah resmi TKA"],
    extra: "",
  }),
  harian: () => ({
    lead: "Tujuh soal baru setiap hari, supaya berhitung jadi kebiasaan.",
    points: ["Soal baru setiap hari pukul 00.00 WIB", "3 level, bisa diulang bila ingin berlatih lagi", NOT_ALL.replace("Simulasi TKA dan Latihan Harian", "Materi per kelas dan Simulasi TKA")],
    extra: `<details class="row"><summary>Topik soal${ico("down")}</summary><p>Berhitung bersusun, jarimatika, pembagian garis, penjumlahan dan pengurangan, perkalian dan pembagian.</p></details>`,
  }),
};
const faqFor = () => `<details class="row"><summary>Cara mendapatkan akses${ico("down")}</summary><p>${aksesNote}</p></details>
<details class="row"><summary>Apakah ada biaya berlangganan?${ico("down")}</summary><p>Tidak. Bayar sekali untuk akses 12 bulan. Setelah itu akses bisa diperpanjang bila perlu.</p></details>
<details class="row"><summary>Ingin bagian lain juga?${ico("down")}</summary><p>Setiap bagian dipesan terpisah. Lihat semuanya di <a href="${BASE}${HUB.slug}">halaman Pilih Bagian</a>.</p></details>`;

function formHtml(k) {
  const multi = P[k].pkgs.length > 1;
  const grid = P[k].pkgs.length > 3 ? " co-grid" : "";
  return `<form class="fcard" id="bsk-co" novalidate>
<div class="fh"><h2>Pesan sekarang</h2><p>Akun dikirim lewat WhatsApp maksimal 1 × 24 jam setelah pembayaran.</p></div>
${multi ? `<p class="st"><b class="sn">1</b>${k === "jenjang" ? "Pilih jenjang" : "Pilih kelas"}</p>` : ""}<div id="co-pkgs" class="${grid.trim()}" role="radiogroup" aria-label="Pilihan"></div>
<p class="st"><b class="sn">${multi ? 2 : 1}</b>Data orang tua</p>
<div class="two"><label class="f">Nama lengkap<input name="name" autocomplete="name" required></label>
<label class="f">No. WhatsApp<input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="081234567890" required></label></div>
<label class="f" id="co-email" hidden>Email (isi jika diminta)<input name="email" type="email" autocomplete="email" placeholder="nama@email.com"></label>
<p class="st"><b class="sn">${multi ? 3 : 2}</b>Pembayaran</p>
<div id="co-pay" role="radiogroup" aria-label="Metode pembayaran"><p class="muted">Memuat metode pembayaran…</p></div>
<div class="sum" aria-live="polite"><div id="co-lines"></div><div id="co-fees"></div><div class="co-row co-total"><span>Total</span><span id="co-total">–</span></div></div>
<p class="err" id="co-err" role="alert" hidden></p>
<button type="submit" class="cta" id="co-btn" disabled>Memuat…</button>
<p class="secure">${ico("lock", 14)} Diproses Scalev. QRIS bisa dibayar dari semua m-banking dan e-wallet.</p>
</form>`;
}

const side = (inner, k) => `<aside class="side"><div class="nav">${logo}${k ? `<a class="back" href="${BASE}${HUB.slug}">${ico("left")}Semua pilihan</a>` : ""}</div>${inner}</aside>`;

function detailBody(k) {
  const d = detail[k](), p = P[k];
  const harga = `<p class="price">${p.pkgs.length > 1 ? "mulai " : ""}<strong>${rupiah(p.price)}</strong> <span>untuk akses 12 bulan</span></p>`;
  return `${sprite}<div class="pg">${side(`<div class="ttl"><h1>${esc(p.title)}</h1>${harga}<p class="lead">${esc(d.lead)}</p></div>${video}<ul class="pts">${d.points.map(t => `<li>${ico("check")}<span>${esc(t)}</span></li>`).join("")}</ul>`, true)}
<main class="main" id="order">${formHtml(k)}<div class="more">${d.extra}${faqFor()}</div>${foot}</main></div>`;
}

function hubBody() {
  const rows = ORDER.map((k, i) => {
    const p = P[k];
    return `<a class="opt${i === 0 ? " top" : ""}" href="${BASE}${p.slug}"><span class="ot"><strong>${esc(p.title)}</strong><span>${esc(p.hub)}</span>${i === 0 ? `<em class="rec">Paling lengkap</em>` : ""}</span><span class="op">${p.pkgs.length > 1 ? "<small>mulai</small> " : ""}${rupiah(p.price)}</span>${ico("right", 20)}</a>`;
  }).join("");
  return `${sprite}<div class="pg">${side(`<div class="ttl"><h1>Pilih bagian BeSmartKids</h1><p class="lead">Matematika interaktif Kelas 1 sampai 9. Pilih yang anak butuhkan, bayar sekali, akses 12 bulan.</p></div>${video}`, false)}
<main class="main hub"><h2 class="hh">Lima pilihan</h2><nav class="opts" aria-label="Pilihan bagian">${rows}</nav><p class="note">Akun dikirim lewat WhatsApp maksimal 1 × 24 jam setelah pembayaran diterima.</p>${foot}</main></div>`;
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


const extraCss = `
/* BeSmartKids: halaman Pilih Bagian dan halaman produk. Berdiri sendiri, tidak memakai paket-belajar.css. */
:root{--g:#18785a;--gd:#0f4f3b;--gg:#14614a;--y:#facc6b;--ink:#10261e;--mut:#4d6258;--line:#d3e3da;--bg:#fdf6e3;--cream:#fdf6e3;--soft:#e8f4ee;--bad:#b42318}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font-family:Poppins,system-ui,sans-serif;font-size:16px;line-height:1.55}
#bsk-app,#bsk-app *{box-sizing:border-box}
:where(#bsk-app) :is(h1,h2,p,ul,ol){margin:0}
#bsk-app a{color:inherit}
#bsk-app :focus-visible{outline:3px solid #0b5fff;outline-offset:2px}
.pg{min-height:100vh}
.side{background:var(--gg);color:#fff;padding:16px 16px 20px;display:grid;grid-template-columns:minmax(0,1fr) 112px;grid-template-areas:"nav nav" "ttl vis" "pts pts";gap:14px 14px;align-items:end}
.nav{grid-area:nav;display:flex;align-items:center;justify-content:space-between;gap:12px}
.logo{display:block;height:34px;width:auto;background:#fff;border-radius:8px;padding:5px 9px}
.back{display:inline-flex;align-items:center;gap:6px;min-height:44px;color:#fff;font-weight:600;font-size:.9rem;text-decoration:underline;text-underline-offset:3px}
.ttl{grid-area:ttl}
.side h1{font-size:clamp(1.9rem,8vw,2.6rem);line-height:1.08;font-weight:800;letter-spacing:-.025em}
.price{margin-top:12px;display:inline-block;padding:8px 14px 9px;border-radius:12px;background:var(--y);color:var(--ink);font-size:.82rem;font-weight:600;line-height:1.2}
.price strong{display:inline;font-size:1.75rem;line-height:1;font-weight:800;letter-spacing:-.03em}
.lead{margin-top:8px;font-size:.95rem;color:#e6f5ee;max-width:42ch}
.vis{grid-area:vis;display:block;width:112px;height:112px;border-radius:14px;background:var(--gg);object-fit:cover;box-shadow:0 0 0 3px rgba(250,204,107,.9)}
.pts{grid-area:pts;list-style:none;padding:0;display:grid;gap:6px;font-size:.88rem;color:#e6f5ee}
.pts li{display:flex;gap:8px;align-items:flex-start}
.pts svg{flex-shrink:0;margin-top:3px;color:var(--y)}
.main{padding:20px 16px 32px;max-width:720px;margin:0 auto}
.fcard{background:#fff;border:0;border-radius:16px;padding:20px 16px 16px;box-shadow:0 1px 0 rgba(16,38,30,.06),0 12px 32px -12px rgba(16,38,30,.22)}
.fh h2{font-size:1.4rem;font-weight:800;letter-spacing:-.015em}
.fh p{font-size:.85rem;color:var(--mut);margin-top:2px}
.fh{margin-bottom:4px}
.st{display:flex;align-items:center;gap:10px;margin:22px 0 10px;font-size:1rem;font-weight:700}
.sn{display:inline-grid;place-items:center;flex-shrink:0;width:26px;height:26px;border-radius:50%;background:var(--g);color:#fff;font-size:.8rem;font-weight:700}
#co-pkgs{display:grid;gap:8px}
.co-opt{display:flex;align-items:center;gap:10px;min-height:52px;padding:10px 12px;border:1.5px solid var(--line);border-radius:10px;background:#fff;cursor:pointer}
.co-opt.on{border-color:var(--g);background:var(--soft)}
.co-opt input{accent-color:var(--g);width:18px;height:18px;flex-shrink:0;margin:0}
.co-opt>div:first-of-type{flex:1;min-width:0}
.co-opt .n{font-weight:700;font-size:.92rem;line-height:1.3}
.co-opt .d{font-size:.78rem;color:var(--mut);line-height:1.3}
.co-opt .p{font-weight:800;font-size:.92rem;white-space:nowrap}
.co-opt img{height:18px;width:auto}
.co-tag{margin-left:8px;font-size:.72rem;font-weight:700;color:var(--g)}
#co-pkgs.co-grid{grid-template-columns:repeat(3,1fr)}
#co-pkgs.co-grid .co-opt{flex-direction:column;align-items:flex-start;gap:4px;min-height:64px;padding:10px}
#co-pkgs.co-grid .co-opt input{position:absolute;opacity:0;pointer-events:none}
#co-pkgs.co-grid .co-opt{position:relative}
#co-pkgs.co-grid .co-opt:has(input:focus-visible){outline:3px solid #0b5fff;outline-offset:2px}
#co-pkgs.co-grid .p{display:none}
.two{display:grid;gap:10px}
.f{display:block;font-size:.8rem;font-weight:600;margin-top:10px}
.two .f{margin-top:0}
.f[hidden]{display:none}
.f input{display:block;width:100%;height:48px;margin-top:4px;padding:0 12px;border:1.5px solid #b9cfc4;border-radius:10px;font:inherit;font-size:16px;color:var(--ink);background:#fff}
.f input.bad{border-color:var(--bad)}
.f input:focus{border-color:var(--g);outline:none;box-shadow:0 0 0 3px rgba(24,120,90,.25)}
#co-pay{display:grid;gap:8px}
#co-more{display:grid;gap:8px}
#co-more[hidden]{display:none}
.co-toggle{justify-self:start;min-height:44px;padding:0;border:0;background:none;color:var(--g);font:inherit;font-weight:700;font-size:.88rem;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.muted{font-size:.85rem;color:var(--mut)}
.sum{margin-top:18px;padding:12px 14px;border-radius:12px;background:var(--soft);font-size:.88rem}
.co-row{display:flex;justify-content:space-between;gap:12px}
.co-total{margin-top:6px;padding-top:8px;border-top:1.5px solid var(--line);font-weight:800;font-size:1.35rem;color:var(--gd)}
.err{margin-top:12px;color:var(--bad);font-size:.88rem;font-weight:600}
.cta{display:flex;align-items:center;justify-content:center;width:100%;min-height:58px;margin-top:16px;padding:12px 16px;border:0;border-radius:12px;background:var(--g);color:#fff;font:inherit;font-weight:800;font-size:1.08rem;cursor:pointer;box-shadow:0 0 0 5px #fff,0 8px 20px -6px rgba(15,79,59,.6)}
.cta:hover:not(:disabled){background:var(--gd)}
.cta:active:not(:disabled){transform:translateY(2px)}
.cta:disabled{opacity:.6;cursor:not-allowed}
.secure{margin-top:10px;font-size:.76rem;color:var(--mut);text-align:center}
.secure svg{display:inline;vertical-align:-2px}
.more{margin-top:20px;border-top:1.5px solid #e6d9b3}
.row{border-bottom:1.5px solid #e6d9b3}
.row>summary,.kl summary{display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 2px;font-weight:600;font-size:.92rem;cursor:pointer;list-style:none}
.row>summary::-webkit-details-marker,.kl summary::-webkit-details-marker{display:none}
.row>summary svg,.kl summary svg{margin-left:auto;flex-shrink:0;transition:transform .2s}
.row[open]>summary svg,.kl details[open]>summary svg{transform:rotate(180deg)}
.row>p{padding:0 2px 14px;font-size:.9rem;color:var(--mut)}
.row a{color:var(--g);font-weight:600}
.kl{padding:0 0 8px 12px;border-left:3px solid var(--y);margin:0 0 12px 2px}
.kl summary{min-height:44px;font-weight:600}
.kl summary span{font-weight:400;font-size:.8rem;color:var(--mut)}
.kl ol{padding:0 0 10px 22px;display:grid;gap:3px;font-size:.88rem;color:var(--mut)}
.hh{font-size:1.25rem;font-weight:800;letter-spacing:-.01em;margin-bottom:6px}
.opts{display:grid;gap:10px}
.opt{display:grid;grid-template-columns:minmax(0,1fr) auto 20px;gap:4px 12px;align-items:center;padding:14px 16px;border-radius:14px;background:#fff;box-shadow:0 1px 0 rgba(16,38,30,.06);text-decoration:none;color:var(--ink);min-height:68px}
.opt:hover{box-shadow:0 0 0 2px var(--g)}
#bsk-app .opt.top{background:var(--gg);color:#fff;padding:18px 16px}
.opt.top .ot span,.opt.top .op small{color:#d6efe4}
.opt.top .op{color:var(--y);font-size:1.25rem}
.opt.top svg{color:#fff}
.rec{justify-self:start;margin-top:6px;padding:1px 9px;border-radius:99px;background:var(--y);color:var(--ink);font-size:.72rem;font-style:normal;font-weight:700}
.ot{display:grid;gap:1px}
.ot strong{font-size:1.05rem;font-weight:700}
.ot span{font-size:.82rem;color:var(--mut);line-height:1.4}
.op{font-weight:800;font-size:1.05rem;color:var(--gd);text-align:right;white-space:nowrap}
.op small{display:block;font-size:.7rem;font-weight:500;color:var(--mut);line-height:1}
.opt svg{color:var(--g)}
.note{margin-top:16px;font-size:.84rem;color:var(--mut)}
.foot{margin-top:22px;font-size:.76rem;color:var(--mut)}
.foot a{color:var(--mut)}
@media(max-width:359px){.side{grid-template-columns:minmax(0,1fr) 84px}.vis{width:84px;height:84px}.side h1{font-size:1.75rem}}
@media(min-width:560px){.two{grid-template-columns:1fr 1fr}}
@media(min-width:900px){
 .cta{position:sticky;bottom:12px;z-index:2}
 .pg{display:grid;grid-template-columns:minmax(360px,5fr) 7fr}
 .side{position:sticky;top:0;height:100vh;padding:32px 40px 40px;grid-template-columns:1fr;grid-template-rows:auto auto 1fr auto;grid-template-areas:"nav" "ttl" "vis" "pts";align-items:start;gap:24px}
 .side h1{font-size:clamp(2.4rem,3.6vw,3.4rem)}
 .price strong{font-size:2.2rem}
 .lead{font-size:1.02rem}
 .vis{width:min(100%,380px);height:auto;aspect-ratio:1;align-self:center;justify-self:start;border-radius:22px;box-shadow:0 0 0 4px rgba(250,204,107,.9)}
 .pts{font-size:.92rem}
 .main{padding:48px 48px 48px;margin:0;max-width:none}
 .main>*{max-width:600px;margin-left:auto;margin-right:auto}
 .main.hub{display:flex;flex-direction:column;justify-content:center;min-height:100vh}
 .main.hub>*{width:100%}
 .opt{padding:20px 22px}
 .opt.top{padding:24px 22px}
 .fcard{padding:24px}
 .hh{font-size:1.5rem}
}
@media(min-width:900px) and (max-height:700px){.vis{display:none}.side{grid-template-rows:auto auto auto}}
@media(prefers-reduced-motion:reduce){.row>summary svg,.kl summary svg,.cta{transition:none}.vis{display:none}}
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
<link rel="stylesheet" href="${ASSET}produk-bagian.css?v=2">
</head>
<body>
<div id="bsk-app"><noscript><p style="padding:24px;font-family:sans-serif">Aktifkan JavaScript untuk melihat halaman BeSmartKids dan memesan.</p></noscript></div>
<script src="${ASSET}produk-bagian-${key}.js?v=2"></script>
</body>
</html>
`;

mkdirSync(out, { recursive: true });
writeFileSync(path.join(out, "produk-bagian.css"), extraCss.trim() + "\n");
const mount = html => `(function(){var root=document.getElementById("bsk-app");root.innerHTML=${JSON.stringify(html)};var m=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;root.querySelectorAll("video").forEach(function(v){if(m){v.removeAttribute("autoplay");return}var p=v.play();if(p&&p.catch)p.catch(function(){})})})();\n\n`;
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
