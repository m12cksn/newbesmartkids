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
  tka: "bpo_S5o2dOlauoTdP4JWgdPMCf9U", harian: "bpo_RQP7DAHohqnogNn4bFLSutrY", buku: "bpo_1bF3qyimrbhKOhVpEGiQYQb2",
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
  tka: { slug: "bagian-tka", title: "Simulasi TKA", price: 24900, hub: "Simulasi TKA Matematika SMP dengan timer, hasil, dan pembahasan.",
    pkgs: [{ uid: UID.tka, name: "Simulasi TKA", desc: `Matematika SMP, ${MASA}`, price: 24900 }] },
  harian: { slug: "bagian-latihan-harian", title: "Latihan Soal Harian", price: 24900, hub: "Tujuh soal baru setiap hari, tiga tingkat kesulitan.",
    pkgs: [{ uid: UID.harian, name: "Latihan Soal Harian", desc: `3 level, ${MASA}`, price: 24900 }] },
};
// Buku digital (PDF) dijual terpisah dari akses belajar: tidak membuka materi di website dan tidak membuat akun.
P.buku = { slug: "buku-cara-curang", title: "Kumpulan Cara Curang", price: 39000, hub: "Buku digital PDF, 116 halaman: 50 trik hitung cepat dengan langkah, latihan, dan kunci jawaban.",
  pkgs: [{ uid: UID.buku, name: "Kumpulan Cara Curang", desc: "Buku digital PDF, 116 halaman", price: 39000 }] };
const HUB = { slug: "besmartkids-pilih-bagian" };
const ORDER = ["semua", "jenjang", "kelas", "tka", "harian"];
const PAGES = [...ORDER, "buku"];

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

// ---------- ilustrasi per produk (SVG buatan sendiri, bergerak pelan; diam bila pengunjung mematikan animasi) ----------
const INK = "#1d2433";
// Bintang kecil berkilau, dipakai di semua ilustrasi.
const spk = (x, y, i = 0, sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})"><path class="sp" style="--i:${i}" d="M0-5 1.4-1.4 5 0 1.4 1.4 0 5-1.4 1.4-5 0-1.4-1.4Z"/></g>`;
const books = Array.from({ length: 9 }, (_, i) => {
  const h = 30 + i * 4, x = 12 + i * 10.2, y = 98 - h, f = ["fa", "ft", "fh"][i % 3];
  return `<g class="bk" style="--i:${i}"><rect x="${x}" y="${y}" width="9" height="${h}" rx="1.5" class="${f}"/><path d="M${x + 1.5} ${y + 7}h6M${x + 1.5} ${y + 10}h6" class="ln thin"/><circle cx="${x + 4.5}" cy="${y + h - 8}" r="1.6" class="${f === "fa" ? "fh" : "fa"}"/></g>`;
})
  .join("");
const steps = Array.from({ length: 9 }, (_, i) => `<rect x="${10 + i * 11}" y="${92 - i * 8}" width="11" height="${8 + i * 8}" class="${i < 6 ? "fa" : "fd"} stp"/><path d="M${12 + i * 11} ${95 - i * 8}h7" class="ln thin lite"/>`).join("");
const nums = Array.from({ length: 9 }, (_, i) => `<text x="62" y="82" text-anchor="middle" class="nm${i ? "" : " one"}" style="--i:${i}">${i + 1}</text>`).join("");
const dayX = i => 48 + (i - 3) * 10;
const dots = Array.from({ length: 7 }, (_, i) => `<circle cx="${dayX(i)}" cy="64" r="3.7" class="dt" style="--i:${i}"/>`).join("");
const days = ["S", "S", "R", "K", "J", "S", "M"].map((d, i) => `<text x="${dayX(i)}" y="54" text-anchor="middle" class="tx2">${d}</text>`).join("");
const tomorrow = Array.from({ length: 7 }, (_, i) => `<circle cx="${dayX(i)}" cy="82" r="3.7" class="dd"/>`).join("");
const ticks = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, r1 = i % 3 ? 22.5 : 20.5, r2 = 25; return `M${(46 + r1 * Math.sin(a)).toFixed(1)} ${(70 - r1 * Math.cos(a)).toFixed(1)}L${(46 + r2 * Math.sin(a)).toFixed(1)} ${(70 - r2 * Math.cos(a)).toFixed(1)}`; }).join("");
const ruler = Array.from({ length: 12 }, (_, i) => `M8 ${28 + i * 6}h${i % 2 ? 4 : 7}`).join("");
const ART = {
  semua: `<ellipse cx="60" cy="106" rx="52" ry="4" class="sd"/>
<rect x="8" y="98" width="104" height="7" rx="2" class="fg"/><rect x="8" y="98" width="104" height="7" rx="2" class="ln"/><path d="M16 105v6M104 105v6" class="ln"/>
${books}
<path d="M16 10V44" class="ln"/><path class="fa flagw" d="M16 11H50L44 19L50 27H16Z"/><text x="21" y="22.6" class="tx">1–9</text>
<g class="cap"><path d="M88 31 98 26 108 31 98 36Z" class="fink"/><path d="M92 33.5v5c0 2 12 2 12 0v-5" class="ln thin"/><path d="M108 31v7" class="ln thin"/><circle cx="108" cy="39" r="1.6" class="fh"/></g>
${spk(66, 22, 0, 1)}${spk(112, 66, 2, .8)}${spk(34, 62, 4, .7)}`,
  jenjang: `<ellipse cx="60" cy="102" rx="54" ry="4" class="sd"/>
<g class="cloud"><path d="M10 30a8 8 0 0 1 15-3 7 7 0 0 1 11 6H10Z" class="fp"/><path d="M10 33h26M10 33a8 8 0 0 1-0-0" class="ln thin"/><path d="M12 30a7 7 0 0 1 13-3 6 6 0 0 1 10 6" class="ln thin"/></g>
${steps}<path d="M8 100H112" class="ln"/>
<path d="M17 87C30 80 38 76 49 70S68 60 80 52 96 38 104 30" class="ln thin trail"/>
<g class="climb"><circle cx="17" cy="86" r="5" class="fy"/><path d="M14.5 85.5h5" class="ln thin" opacity=".0"/></g>
<path d="M104 30V8" class="ln"/><path class="fa flagw" d="M104 9 118 14 104 19Z"/>
<text x="39" y="112" text-anchor="middle" class="tx3">SD</text><text x="93" y="112" text-anchor="middle" class="tx3">SMP</text>
<path d="M12 106h54M72 106h40" class="ln thin lite"/>
${spk(60, 28, 1, 1)}${spk(114, 44, 3, .7)}`,
  kelas: `<ellipse cx="60" cy="109" rx="40" ry="4" class="sd"/>
<rect x="6" y="22" width="12" height="76" rx="2" class="ft"/><path d="${ruler}" class="ln thin"/>
<rect x="26" y="14" width="68" height="92" rx="6" class="fp"/><rect x="26" y="14" width="68" height="92" rx="6" class="ln"/>
<path d="M38 14v92" class="ln soft"/>${[26, 42, 58, 74, 90].map(y => `<circle cx="38" cy="${y}" r="2.8" class="fa"/>`).join("")}
<rect x="46" y="24" width="40" height="15" rx="3" class="fa"/><text x="66" y="35" text-anchor="middle" class="tx">Kelas</text>
<path d="M82 14v-0M84 14V34l5-4 5 4V14" class="ln thin" opacity="0"/>
<path d="M44 46h42" class="ln soft"/>${nums}<path d="M46 92h36M46 98h24" class="ln soft"/>
<g class="wig"><rect x="98" y="30" width="9" height="46" class="fh"/><rect x="98" y="30" width="9" height="46" class="ln thin"/><rect x="98" y="24" width="9" height="7" rx="1.5" class="fa"/><path d="M98 76h9l-4.5 11Z" class="fskin"/><path d="M98 76h9l-4.5 11Z" class="ln thin"/><path d="M101.2 83.5l1.3 3.5 1.3-3.5Z" class="fink"/><path d="M100.8 31v44M104.2 31v44" class="ln thin lite"/></g>
${spk(14, 14, 0, .9)}${spk(112, 100, 3, .8)}`,
  tka: `<ellipse cx="60" cy="107" rx="52" ry="4" class="sd"/>
<rect x="40" y="31" width="12" height="6" rx="2" class="fa"/><path d="M46 37v6" class="ln"/><path d="M67.5 47.5l5-5" class="ln thick"/>
<circle cx="46" cy="70" r="30" class="fp"/><circle cx="46" cy="70" r="30" class="ln thick"/><circle cx="46" cy="70" r="27" class="ln thin lite"/>
<circle cx="46" cy="70" r="17" pathLength="100" class="ring" transform="rotate(-90 46 70)"/>
<path d="${ticks}" class="ln thin"/><path d="M46 70V49" class="ln acc hand"/><circle cx="46" cy="70" r="3.2" class="fa"/>
<rect x="82" y="34" width="32" height="68" rx="4" class="fp"/><rect x="82" y="34" width="32" height="68" rx="4" class="ln"/><rect x="90" y="29" width="16" height="9" rx="2.5" class="fa"/><circle cx="98" cy="33.5" r="1.4" class="fh"/>
<path d="M88 52l3 3 5-6" class="ln acc tick" style="--i:0"/><path d="M88 66l3 3 5-6" class="ln acc tick" style="--i:1"/><path d="M88 80l3 3 5-6" class="ln acc tick" style="--i:2"/><path d="M100 52h8M100 66h8M100 80h8" class="ln soft"/>
${[91, 98, 105].map((x, i) => `<circle cx="${x}" cy="93" r="3.1" class="${i === 1 ? "fa" : "dd"}"/>`).join("")}
${spk(10, 36, 0, .9)}${spk(76, 20, 2, 1)}${spk(116, 18, 4, .7)}`,
  buku: `<ellipse cx="58" cy="108" rx="40" ry="4" class="sd"/>
<g class="bookbob"><rect x="30" y="16" width="60" height="88" rx="4" class="fa"/><rect x="90" y="20" width="5" height="80" rx="1.5" class="fg"/><rect x="30" y="16" width="60" height="88" rx="4" class="ln"/><path d="M90 20h5v80h-5M92 28v64" class="ln thin"/><path d="M39 16v88" class="ln thin wh"/>
<text x="65" y="46" text-anchor="middle" class="tx4">Cara</text><text x="65" y="61" text-anchor="middle" class="tx4">Curang</text><path d="M52 66h26" class="ln thin wh"/>
<path d="M66 72 56 86h7l-3 12 11-15h-7l4-11Z" class="fh"/><path d="M66 72 56 86h7l-3 12 11-15h-7l4-11Z" class="ln thin"/></g>
<g class="burst"><path d="M94.0 20.0 L97.1 24.4 L102.0 22.1 L102.5 27.5 L107.9 28.0 L105.6 32.9 L110.0 36.0 L105.6 39.1 L107.9 44.0 L102.5 44.5 L102.0 49.9 L97.1 47.6 L94.0 52.0 L90.9 47.6 L86.0 49.9 L85.5 44.5 L80.1 44.0 L82.4 39.1 L78.0 36.0 L82.4 32.9 L80.1 28.0 L85.5 27.5 L86.0 22.1 L90.9 24.4Z" class="fh"/><path d="M94.0 20.0 L97.1 24.4 L102.0 22.1 L102.5 27.5 L107.9 28.0 L105.6 32.9 L110.0 36.0 L105.6 39.1 L107.9 44.0 L102.5 44.5 L102.0 49.9 L97.1 47.6 L94.0 52.0 L90.9 47.6 L86.0 49.9 L85.5 44.5 L80.1 44.0 L82.4 39.1 L78.0 36.0 L82.4 32.9 L80.1 28.0 L85.5 27.5 L86.0 22.1 L90.9 24.4Z" class="ln thin"/><text x="94" y="38" text-anchor="middle" class="tx5">50</text><text x="94" y="46" text-anchor="middle" class="tx6">trik</text></g>
<text x="12" y="46" class="sym" style="--i:0">×</text><text x="8" y="92" class="sym" style="--i:1">%</text><text x="106" y="86" class="sym" style="--i:2">√</text><text x="108" y="62" class="sym" style="--i:3">÷</text>
${spk(20, 18, 1, .8)}${spk(110, 106, 3, .7)}`,
  harian: `<ellipse cx="46" cy="107" rx="42" ry="4" class="sd"/>
<rect x="10" y="26" width="76" height="76" rx="6" class="fp"/><rect x="10" y="26" width="76" height="76" rx="6" class="ln"/>
<path d="M10 32a6 6 0 0 1 6-6h64a6 6 0 0 1 6 6v10H10Z" class="fa"/><text x="48" y="38" text-anchor="middle" class="tx">Harian</text>
<path d="M28 18v14M68 18v14" class="ln thick"/>
${days}${dots}${tomorrow}<path d="M20 92h56" class="ln soft"/><path d="M20 97h30" class="ln soft"/>
<path d="M104 22a11 11 0 1 0 8 19 9 9 0 0 1-8-19Z" class="fh"/><path d="M104 22a11 11 0 1 0 8 19 9 9 0 0 1-8-19Z" class="ln thin"/>
<g class="flame"><path d="M103 66C96 77 94 88 103 98 112 88 110 77 103 66Z" class="fh"/><path d="M103 66C96 77 94 88 103 98 112 88 110 77 103 66Z" class="ln thin"/><path d="M103 83C100 88 100 93 103 96 106 93 106 88 103 83Z" class="fa"/></g>
${spk(112, 54, 1, .8)}${spk(92, 20, 3, .7)}`,
};
const art = (k, cls = "") => `<svg class="art art-${k} ${cls}" viewBox="0 0 120 120" role="img" aria-hidden="true" focusable="false">${ART[k]}</svg>`;
const artScene = `<div class="scene" aria-hidden="true">${PAGES.map((k, i) => `<div class="sc sc-${k}" style="--i:${i}">${art(k)}<span>${esc(P[k].title)}</span></div>`).join("")}</div>`;

const video = `<video class="vis" src="${VID}" poster="${POSTER}" muted loop playsinline preload="metadata" aria-hidden="true" tabindex="-1"></video>`;
const foot = `<p class="foot">© BeSmartKids. <a href="https://www.besmartkids.id/">besmartkids.id</a></p>`;
const aksesNote = `Setelah pembayaran diterima, admin mengirim username dan PIN lewat WhatsApp maksimal 1 × 24 jam. Masuk di besmartkids.id, lalu mulai belajar. Masa akses 12 bulan sejak akun aktif.`;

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
  buku: () => ({
    lead: "Buku digital berisi 50 trik hitung cepat, lengkap dengan langkah, latihan, dan kunci jawaban.",
    points: ["PDF 116 halaman, 50 trik hitung cepat", "Perkalian, akar, persen, pembagian dan pecahan, soal cerita, Psikotes dan TIU", "Langkah demi langkah, kotak praktik, soal latihan, dan kunci jawaban"],
    extra: "",
  }),
  harian: () => ({
    lead: "Tujuh soal baru setiap hari, supaya berhitung jadi kebiasaan.",
    points: ["Soal baru setiap hari pukul 00.00 WIB", "3 level, bisa diulang bila ingin berlatih lagi", NOT_ALL.replace("Simulasi TKA dan Latihan Harian", "Materi per kelas dan Simulasi TKA")],
    extra: `<details class="row"><summary>Topik soal${ico("down")}</summary><p>Berhitung bersusun, jarimatika, pembagian garis, penjumlahan dan pengurangan, perkalian dan pembagian.</p></details>`,
  }),
};
const bukuFaq = () => `<details class="row"><summary>Cara menerima buku${ico("down")}</summary><p>Setelah pembayaran diterima, file PDF dikirim ke email yang Anda isi. Cek folder spam bila belum masuk, atau hubungi admin.</p></details>
<details class="row"><summary>Apakah ini akses ke website?${ico("down")}</summary><p>Tidak. Buku ini file PDF terpisah dan tidak membuka materi di website BeSmartKids. Untuk belajar interaktif, lihat <a href="${BASE}${HUB.slug}">halaman Pilih Bagian</a>.</p></details>
<details class="row"><summary>Apakah ada biaya berlangganan?${ico("down")}</summary><p>Tidak. Bayar sekali, file PDF menjadi milik Anda.</p></details>`;
const faqFor = () => `<details class="row"><summary>Cara mendapatkan akses${ico("down")}</summary><p>${aksesNote}</p></details>
<details class="row"><summary>Apakah ada biaya berlangganan?${ico("down")}</summary><p>Tidak. Bayar sekali untuk akses 12 bulan. Setelah itu akses bisa diperpanjang bila perlu.</p></details>
<details class="row"><summary>Ingin bagian lain juga?${ico("down")}</summary><p>Setiap bagian dipesan terpisah. Lihat semuanya di <a href="${BASE}${HUB.slug}">halaman Pilih Bagian</a>.</p></details>`;

function formHtml(k) {
  const buku = k === "buku";
  const multi = P[k].pkgs.length > 1;
  const grid = P[k].pkgs.length > 3 ? " co-grid" : "";
  return `<form class="fcard" id="bsk-co" novalidate>
<div class="fh"><h2>${buku ? "Pesan bukunya" : "Pesan sekarang"}</h2><p>${buku ? "File PDF dikirim ke email Anda setelah pembayaran diterima." : "Akun dikirim lewat WhatsApp maksimal 1 × 24 jam setelah pembayaran."}</p></div>
${multi ? `<p class="st"><b class="sn">1</b>${k === "jenjang" ? "Pilih jenjang" : "Pilih kelas"}</p>` : ""}<div id="co-pkgs" class="${grid.trim()}" role="radiogroup" aria-label="Pilihan"></div>
<p class="st"><b class="sn">${multi ? 2 : 1}</b>${buku ? "Data pembeli" : "Data orang tua"}</p>
<div class="two"><label class="f">Nama lengkap<input name="name" autocomplete="name" required></label>
<label class="f">No. WhatsApp<input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="081234567890" required></label></div>
<label class="f" id="co-email"${buku ? "" : " hidden"}>${buku ? "Email untuk menerima file" : "Email (isi jika diminta)"}<input name="email" type="email" autocomplete="email" placeholder="nama@email.com"${buku ? " required" : ""}></label>
<p class="st"><b class="sn">${multi ? 3 : 2}</b>Pembayaran</p>
<div id="co-pay" role="radiogroup" aria-label="Metode pembayaran"><p class="muted">Memuat metode pembayaran…</p></div>
<div class="sum" aria-live="polite"><div id="co-lines"></div><div id="co-fees"></div><div class="co-row co-total"><span>Total</span><span id="co-total">–</span></div></div>
<p class="err" id="co-err" role="alert" hidden></p>
<button type="submit" class="cta" id="co-btn" disabled>Memuat…</button>
<p class="secure">${ico("lock", 14)} Diproses Scalev. QRIS bisa dibayar dari semua m-banking dan e-wallet.</p>
</form>`;
}

// Sketsa pensil di pinggir layar (desktop lebar): digambar sekali saat halaman dibuka, lalu diam.
const sk = (cls, vb, d) => `<svg class="sk ${cls}" viewBox="${vb}" fill="none">${d.map((x, n) => `<path pathLength="1" style="--n:${n}" d="${x}"/>`).join("")}</svg>`;
const deco = `<div class="deco" aria-hidden="true">${[
  sk("s1", "0 0 200 120", ["M10 90H190", "M30 82V98M50 82V98M70 82V98M90 82V98M110 82V98M130 82V98M150 82V98M170 82V98", "M30 80C42 40 78 40 90 80", "M90 80C104 28 156 28 170 80", "M84 72L90 80L94 70M164 72L170 80L174 70"]),
  sk("s2", "0 0 160 160", ["M80 20A60 60 0 1 1 79.9 20", "M80 20V140M20 80H140", "M80 80H140A60 60 0 0 0 80 20Z", "M92 70L120 42M100 76L130 52M110 78L136 62"]),
  sk("s3", "0 0 180 180", ["M30 160V30L160 160Z", "M30 140H50V160", "M60 110A50 50 0 0 1 78 128"]),
  sk("s4", "0 0 160 120", ["M20 20V100M20 20H140", "M40 100V70M70 100V50M100 100V60M130 100V35"]),
].join("")}</div>`;
const side = (inner, k) => `<aside class="side"><div class="nav">${logo}${k ? `<a class="back" href="${BASE}${HUB.slug}">${ico("left")}Semua pilihan</a>` : ""}</div>${inner}</aside>`;

function detailBody(k) {
  const d = detail[k](), p = P[k];
  const harga = `<p class="price">${p.pkgs.length > 1 ? "mulai " : ""}<strong>${rupiah(p.price)}</strong> <span>${k === "buku" ? "sekali bayar, file PDF" : "untuk akses 12 bulan"}</span></p>`;
  return `${sprite}${deco}<div class="pg" data-k="${k}">${side(`<div class="ttl"><h1>${esc(p.title)}</h1>${harga}<p class="lead">${esc(d.lead)}</p></div><div class="vis" aria-hidden="true">${art(k)}</div><ul class="pts">${d.points.map(t => `<li>${ico("check")}<span>${esc(t)}</span></li>`).join("")}</ul>`, true)}
<main class="main" id="order">${formHtml(k)}<div class="more">${d.extra}${k === "buku" ? bukuFaq() : faqFor()}</div>${foot}</main></div>`;
}

function hubBody() {
  // Satu sorotan: pilihan terlaris (pemilik, 11 Des 2026: Per Jenjang; 3 dari 4 pesanan lunas Nov 2026 adalah paket jenjang) tampil paling atas dengan label.
  const SPOT = "jenjang";
  const rows = [SPOT, ...ORDER.filter(k => k !== SPOT)].map(k => {
    const p = P[k], spot = k === SPOT;
    return `<a class="opt${spot ? " spot" : ""}" data-k="${k}" href="${BASE}${p.slug}">${art(k, "oi")}<span class="ot">${spot ? `<em class="badge">Terlaris</em>` : ""}<strong>${esc(p.title)}</strong><span>${esc(p.hub)}</span></span><span class="op">${p.pkgs.length > 1 ? "<small>mulai</small> " : ""}${rupiah(p.price)}</span>${ico("right", 20)}</a>`;
  }).join("");
  const bp = P.buku, bookRow = `<a class="opt" data-k="buku" href="${BASE}${bp.slug}">${art("buku", "oi")}<span class="ot"><strong>${esc(bp.title)}</strong><span>${esc(bp.hub)}</span></span><span class="op">${rupiah(bp.price)}</span>${ico("right", 20)}</a>`;
  return `${sprite}${deco}<div class="pg" data-k="hub">${side(`<div class="ttl"><h1>Pilih bagian BeSmartKids</h1><p class="lead">Matematika interaktif Kelas 1 sampai 9. Pilih yang anak butuhkan, bayar sekali, akses 12 bulan.</p></div>${artScene}`, false)}
<main class="main hub"><h2 class="hh">Lima pilihan</h2><nav class="opts" aria-label="Pilihan bagian">${rows}</nav>
<h2 class="hh hh2">Buku digital</h2><nav class="opts" aria-label="Buku digital">${bookRow}</nav><p class="note">Akun belajar dikirim lewat WhatsApp maksimal 1 × 24 jam setelah pembayaran diterima. Buku PDF dikirim lewat email.</p>${foot}</main></div>`;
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
// Paket awal: pilihan pertama, kecuali halaman Per Kelas dibuka dengan ?kelas=N (dari bab terkunci di website).
co = swap(co, "var st={pkg:PKGS[3].uid,", "var st={pkg:(function(){var k=+(new URLSearchParams(location.search).get('kelas')||0);return(PKGS.length===9&&k>=1&&k<=9?PKGS[k-1]:PKGS[0]).uid})(),", "paket awal");
co = swap(co, "function setBtn(t){var habis=Date.now()>=window.bskRecoveryDeadline;btn.disabled=!st.ready||st.busy||!st.pay||habis;btn.textContent=habis?'Promo berakhir':t||(st.busy?'Memproses pesanan…':'Dapatkan Akses 1 Tahun\\u00a0-\\u00a0'+rp(st.total||price(pkg())))}",
  "function setBtn(t){btn.disabled=!st.ready||st.busy||!st.pay;btn.textContent=t||(st.busy?'Memproses pesanan…':'Pesan Akses 12 Bulan\\u00a0-\\u00a0'+rp(st.total||price(pkg())))}", "setBtn");
co = swap(co, "if(Date.now()>=window.bskRecoveryDeadline){setBtn();return}", "", "batas promo");
co = swap(co, "document.querySelectorAll('[data-pick]').forEach(function(a){a.addEventListener('click',function(){pick(a.dataset.pick)})});\n", "", "data-pick");
co = swap(co, "var sticky=$('#sticky'),ord=$('#order');function onScroll(){var r=ord.getBoundingClientRect();sticky.classList.toggle('hide',r.top<innerHeight*.9)}addEventListener('scroll',onScroll,{passive:true});\n", "", "sticky");
co = swap(co, "btn=$('#co-btn');onScroll();", "btn=$('#co-btn');", "onScroll");
co = co.replace(/function pick\(k\)\{[^\n]*\}\n/, "");
if (/bskRecoveryDeadline|sticky|onScroll|data-pick/.test(co)) throw new Error("Sisa kode promo/sticky masih ada di skrip checkout");


const climbKf = (() => { const at = i => `translate(${i * 11}px,${-i * 8}px)`; let k = ""; for (let i = 0; i < 9; i++) { const a = i * 10, b = a + 6; k += `${a}%,${b}%{transform:${at(i)}}`; } return `@keyframes climb{${k}96%{transform:${at(8)};opacity:1}99%{transform:${at(8)};opacity:0}100%{transform:${at(0)};opacity:0}}`; })();
const extraCss = `
/* BeSmartKids: halaman Pilih Bagian dan halaman produk. Berdiri sendiri, tidak memakai paket-belajar.css.
   Konsep: buku tulis kotak-kotak (garis biru, garis pinggir merah) di atas meja berwarna produk.
   Tiap produk punya satu warna aksen (data-k): tombol, pilihan aktif, tanda centang, sketsa pensil.
   Aturan: berat huruf 400/500/600, jarak kelipatan 4/8, bayangan alfa < .08, tanpa gradien, blur, atau animasi berulang. */
:root{--ink:#1d2433;--ink2:#4a5468;--line:#d9dee7;--line2:#c4cbd7;--grid:#dce7f5;--red:#f0a8a8;--paper:#fff;--bad:#b42318;--hi:#ffe27a;
 --a:#1a7f5a;--ad:#136346;--al:#e6f2ec;--canvas:#eef6f1}
#bsk-app:has(.pg[data-k=jenjang]){--a:#2f62c9;--ad:#234ea3;--al:#e8eefb;--canvas:#eef2fa}
#bsk-app:has(.pg[data-k=kelas]){--a:#c2452f;--ad:#9e3523;--al:#fbebe7;--canvas:#fbf1ee}
#bsk-app:has(.pg[data-k=tka]){--a:#6b4bc4;--ad:#553aa0;--al:#efebfa;--canvas:#f3f0fa}
#bsk-app:has(.pg[data-k=harian]){--a:#a65f00;--ad:#854c00;--al:#fbf0de;--canvas:#fbf5ea}
#bsk-app:has(.pg[data-k=buku]){--a:#0e7490;--ad:#0b5a72;--al:#e3f3f7;--canvas:#eaf5f8}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:#eef6f1;color:var(--ink);font-family:Poppins,system-ui,sans-serif;font-size:16px;line-height:1.55}
body:has(.pg[data-k=jenjang]){background:#eef2fa}
body:has(.pg[data-k=kelas]){background:#fbf1ee}
body:has(.pg[data-k=tka]){background:#f3f0fa}
body:has(.pg[data-k=harian]){background:#fbf5ea}
body:has(.pg[data-k=buku]){background:#eaf5f8}
#bsk-app{position:relative;isolation:isolate}
#bsk-app,#bsk-app *{box-sizing:border-box}
:where(#bsk-app) :is(h1,h2,p,ul,ol){margin:0}
#bsk-app a{color:inherit}
#bsk-app :focus-visible{outline:3px solid #0b5fff;outline-offset:2px}

/* sketsa pensil di pinggir layar lebar, digambar sekali */
.deco{display:none}
.sk{position:fixed;z-index:-1;stroke:var(--a);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;opacity:.4}
.sk path{stroke-dasharray:1;stroke-dashoffset:1;animation:draw 1.2s ease-out forwards;animation-delay:calc(.3s + var(--n) * .35s)}
@keyframes draw{to{stroke-dashoffset:0}}
.s1{left:3vw;top:14vh;width:180px}
.s2{left:4vw;bottom:10vh;width:140px}
.s3{right:4vw;top:18vh;width:150px}
.s4{right:3vw;bottom:12vh;width:150px}

/* tata letak (ponsel dulu) */
.pg{min-height:100vh;padding:16px 16px 32px}
.side{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 104px;grid-template-areas:"nav nav" "ttl vis" "pts pts";gap:16px;align-items:end;padding:16px 16px 24px 40px;border:1px solid var(--line);border-top:8px solid var(--a);border-radius:12px;color:var(--ink);
 background-color:var(--paper);
 background-image:linear-gradient(90deg,transparent 23px,var(--red) 23px,var(--red) 25px,transparent 25px),linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);
 background-size:100% 100%,24px 24px,24px 24px;background-position:0 0,0 -1px,-1px 0;box-shadow:0 1px 2px rgba(16,24,40,.06)}
.nav{grid-area:nav;display:flex;align-items:center;justify-content:space-between;gap:16px}
.logo{display:block;height:32px;width:auto}
.back{display:inline-flex;align-items:center;gap:4px;min-height:44px;color:var(--ad);font-weight:500;font-size:.875rem;text-decoration:underline;text-underline-offset:3px}
.ttl{grid-area:ttl}
.side h1{font-size:clamp(2rem,8vw,2.5rem);line-height:1.1;font-weight:600;letter-spacing:-.02em}
.price{margin-top:12px;font-size:.875rem;font-weight:400;color:var(--ink2);line-height:1.3}
.price strong{display:inline-block;margin-right:4px;padding:0 4px;font-size:1.75rem;line-height:1.2;font-weight:600;letter-spacing:-.02em;color:var(--ink);background:linear-gradient(transparent 55%,var(--hi) 55%,var(--hi) 92%,transparent 92%)}
.price span{display:block;margin-top:4px}
.lead{margin-top:8px;font-size:1rem;color:var(--ink2);max-width:44ch}
.vis{grid-area:vis;display:block;width:104px;height:104px;border-radius:8px;object-fit:cover;border:1px solid var(--line2);background:#fff}
.pts{grid-area:pts;list-style:none;padding:0;display:grid;gap:8px;font-size:.875rem;color:var(--ink)}
.pts li{display:flex;gap:8px;align-items:flex-start}
.pts svg{flex-shrink:0;margin-top:2px;color:var(--a)}
.main{padding:16px 0 0;max-width:720px;margin:0 auto}

/* kartu form */
.fcard{background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:24px 16px;box-shadow:0 1px 2px rgba(16,24,40,.06)}
.fh h2{font-size:1.5rem;line-height:1.2;font-weight:600;letter-spacing:-.01em}
.fh p{font-size:.875rem;color:var(--ink2);margin-top:4px}
.st{display:flex;align-items:center;gap:8px;margin:24px 0 8px;font-size:1rem;font-weight:600}
.sn{display:inline-grid;place-items:center;flex-shrink:0;width:24px;height:24px;border-radius:50%;background:var(--a);color:#fff;font-size:.75rem;font-weight:600}
#co-pkgs{display:grid;gap:8px}
.co-opt{display:flex;align-items:center;gap:12px;min-height:52px;padding:12px;border:1px solid var(--line2);border-radius:8px;background:#fff;cursor:pointer;transition:border-color .15s ease-out,background-color .15s ease-out}
.co-opt:hover{border-color:var(--a)}
.co-opt.on{border-color:var(--a);background:var(--al);box-shadow:inset 0 0 0 1px var(--a)}
.co-opt input{accent-color:var(--a);width:18px;height:18px;flex-shrink:0;margin:0}
.co-opt>div:first-of-type{flex:1;min-width:0}
.co-opt .n{font-weight:500;font-size:1rem;line-height:1.3}
.co-opt .d{font-size:.875rem;color:var(--ink2);line-height:1.3}
.co-opt .p{font-weight:600;font-size:1rem;white-space:nowrap}
.co-opt img{height:18px;width:auto}
.co-tag{margin-left:8px;font-size:.75rem;font-weight:500;color:var(--ad)}
#co-pkgs.co-grid{grid-template-columns:repeat(3,1fr)}
#co-pkgs.co-grid .co-opt{position:relative;flex-direction:column;align-items:flex-start;gap:0;min-height:64px;padding:8px 12px}
#co-pkgs.co-grid .co-opt input{position:absolute;opacity:0;pointer-events:none}
#co-pkgs.co-grid .co-opt:has(input:focus-visible){outline:3px solid #0b5fff;outline-offset:2px}
#co-pkgs.co-grid .p{display:none}
.two{display:grid;gap:12px}
.f{display:block;font-size:.875rem;font-weight:500;margin-top:12px}
.two .f{margin-top:0}
.f[hidden]{display:none}
.f input{display:block;width:100%;height:48px;margin-top:4px;padding:0 12px;border:1px solid var(--line2);border-radius:8px;font:inherit;font-size:16px;color:var(--ink);background:#fff}
.f input.bad{border-color:var(--bad)}
.f input:focus{border-color:var(--a);outline:none;box-shadow:0 0 0 3px var(--al)}
#co-pay{display:grid;gap:8px}
#co-more{display:grid;gap:8px}
#co-more[hidden]{display:none}
.co-toggle{justify-self:start;min-height:44px;padding:0;border:0;background:none;color:var(--ad);font:inherit;font-weight:500;font-size:.875rem;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.muted{font-size:.875rem;color:var(--ink2)}
.sum{margin-top:24px;padding:12px 16px;border-radius:8px;background:var(--al);font-size:.875rem}
.co-row{display:flex;justify-content:space-between;gap:12px}
.co-total{margin-top:8px;padding-top:8px;border-top:1px solid var(--line2);font-weight:600;font-size:1.5rem;line-height:1.2;color:var(--ink)}
.err{margin-top:12px;color:var(--bad);font-size:.875rem;font-weight:500}
.cta{display:flex;align-items:center;justify-content:center;width:100%;min-height:56px;margin-top:16px;padding:12px 16px;border:0;border-radius:8px;background:var(--a);color:#fff;font:inherit;font-weight:600;font-size:1.0625rem;cursor:pointer;transition:background-color .15s ease-out}
.cta:hover:not(:disabled){background:var(--ad)}
.cta:active:not(:disabled){transform:translateY(1px)}
.cta:disabled{opacity:.6;cursor:not-allowed}
.secure{margin-top:8px;font-size:.75rem;color:var(--ink2);text-align:center}
.secure svg{display:inline;vertical-align:-2px}

/* lipatan di bawah form */
.more{margin-top:16px;padding:0 16px;border:1px solid var(--line);border-radius:12px;background:var(--paper)}
.row{border-bottom:1px solid var(--line)}
.row:last-child{border-bottom:0}
.row>summary,.kl summary{display:flex;align-items:center;gap:8px;min-height:52px;padding:8px 0;font-weight:500;font-size:1rem;cursor:pointer;list-style:none}
.row>summary::-webkit-details-marker,.kl summary::-webkit-details-marker{display:none}
.row>summary svg,.kl summary svg{margin-left:auto;flex-shrink:0;transition:transform .2s ease-out;color:var(--ink2)}
.row[open]>summary svg,.kl details[open]>summary svg{transform:rotate(180deg)}
.row>p{padding:0 0 16px;font-size:.875rem;color:var(--ink2)}
.row a{color:var(--ad);font-weight:500}
.kl{padding:0 0 8px 12px;border-left:2px solid var(--a);margin:0 0 12px}
.kl summary{min-height:44px;font-size:.875rem}
.kl summary span{font-weight:400;font-size:.75rem;color:var(--ink2)}
.kl ol{padding:0 0 8px 20px;display:grid;gap:4px;font-size:.875rem;color:var(--ink2)}

/* hub: satu daftar berbingkai, tiap baris diberi warna produknya */
.hh{font-size:1.25rem;font-weight:600;margin-bottom:12px}
.hh2{margin-top:24px}
.opts{display:grid;background:var(--paper);border:1px solid var(--line);border-radius:12px;overflow:hidden;box-shadow:0 1px 2px rgba(16,24,40,.06)}
.opt{--c:#1a7f5a;--cl:#e6f2ec;display:grid;grid-template-columns:12px minmax(0,1fr) auto 20px;gap:4px 16px;align-items:center;padding:16px;border-top:1px solid var(--line);text-decoration:none;color:var(--ink);min-height:72px;transition:background-color .15s ease-out}
.opt::before{content:"";width:12px;height:12px;border-radius:3px;background:var(--c);align-self:start;margin-top:6px}
.opt:first-child{border-top:0}
.opt:hover{background:#f7f8fa}
.opt[data-k=jenjang]{--c:#2f62c9;--cl:#e8eefb}
.opt[data-k=kelas]{--c:#c2452f;--cl:#fbebe7}
.opt[data-k=tka]{--c:#6b4bc4;--cl:#efebfa}
.opt[data-k=harian]{--c:#a65f00;--cl:#fbf0de}
.opt[data-k=buku]{--c:#0e7490;--cl:#e3f3f7}
/* sorotan: pilihan terlaris */
#bsk-app .opt.spot{grid-template-columns:minmax(0,1fr) auto 40px;padding:24px 16px;background:var(--cl);border-bottom:1px solid var(--line)}
#bsk-app .opt.spot:hover{background:#dde6f8}
.opt.spot::before{display:none}
.opt.spot strong{font-size:1.25rem;line-height:1.3}
.opt.spot .op{font-size:1.5rem;color:var(--c)}
.opt.spot>svg:not(.art){width:40px;height:40px;padding:10px;border-radius:50%;background:var(--c);color:#fff}
.badge{justify-self:start;margin-bottom:4px;padding:2px 8px;border-radius:4px;background:var(--c);color:#fff;font-size:.75rem;font-style:normal;font-weight:600;line-height:1.5}
.opt>svg:not(.art){color:var(--ink2)}
.ot{display:grid;gap:0}
.ot strong{font-size:1rem;font-weight:600}
.ot span{font-size:.875rem;color:var(--ink2);line-height:1.4}
.op{font-weight:600;font-size:1rem;color:var(--ink);text-align:right;white-space:nowrap}
.op small{display:block;font-size:.75rem;font-weight:400;color:var(--ink2);line-height:1.2}
.note{margin-top:16px;font-size:.875rem;color:var(--ink2)}
.foot{margin-top:24px;font-size:.75rem;color:var(--ink2);text-align:center}
.foot a{color:var(--ink2)}


/* ilustrasi produk: gambar SVG buatan sendiri, satu warna per produk */
.art{display:block;width:100%;height:100%;overflow:visible;--c:#1a7f5a;--ct:#e6f2ec}
.art-jenjang{--c:#2f62c9;--ct:#e8eefb}
.art-kelas{--c:#c2452f;--ct:#fbebe7}
.art-tka{--c:#6b4bc4;--ct:#efebfa}
.art-harian{--c:#a65f00;--ct:#fbf0de}
.art-buku{--c:#0e7490;--ct:#e3f3f7}
.art .fa{fill:var(--c)}
.art .ft,.art .fd{fill:var(--ct);stroke:var(--c);stroke-width:1.5}
.art .fp{fill:#fff}
.art .fy{fill:var(--hi);stroke:var(--ink);stroke-width:2}
.art .ln{fill:none;stroke:var(--ink);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}
.art .ln.acc{stroke:var(--c)}
.art .ln.soft{stroke:var(--line2);stroke-width:2}
.art .dt{fill:var(--c);stroke:var(--c);stroke-width:2}
.art .nm{font:600 40px Poppins,system-ui,sans-serif;fill:var(--c);opacity:0}
.art .nm.one{opacity:1}
.art .ln.thin{stroke-width:1.5}
.art .ln.thick{stroke-width:3.5}
.art .ln.lite{stroke:var(--line2)}
.art .fh{fill:var(--hi)}
.art .fg{fill:#eef1f6}
.art .fink{fill:var(--ink)}
.art .fskin{fill:#f3d9b1}
.art .sd{fill:var(--c);opacity:.14}
.art .dd{fill:#fff;stroke:var(--line2);stroke-width:1.6;stroke-dasharray:2.5 2.5}
.art .tx{font:600 8.5px Poppins,system-ui,sans-serif;fill:#fff}
.art .tx2{font:600 6px Poppins,system-ui,sans-serif;fill:var(--ink2)}
.art .tx4{font:700 12px Poppins,system-ui,sans-serif;fill:#fff}
.art .tx5{font:700 13px Poppins,system-ui,sans-serif;fill:var(--ink)}
.art .tx6{font:600 6px Poppins,system-ui,sans-serif;fill:var(--ink)}
.art .sym{font:600 15px Poppins,system-ui,sans-serif;fill:var(--c);opacity:.75}
.art .ln.wh{stroke:#fff;opacity:.5}
.art .tx3{font:600 7.5px Poppins,system-ui,sans-serif;fill:var(--ink)}
.art .sp{fill:var(--hi);stroke:var(--ink);stroke-width:1}
.art .stp{stroke:var(--ink);stroke-width:1.2}
.art .bk rect{stroke:var(--ink);stroke-width:1.4}
.art .trail{stroke:var(--c);stroke-dasharray:3 4;opacity:.55}
.art .ring{fill:none;stroke:var(--c);stroke-width:5;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:25;opacity:.35}
.art .wig{transform-box:view-box;transform-origin:102px 90px}
.vis{padding:8px;background:#fff}
.vis .art{filter:none}
.scene{display:none}
.opt{grid-template-columns:64px minmax(0,1fr) auto 20px}
.opt::before{display:none}
.oi{width:64px;height:64px}
#bsk-app .opt.spot{grid-template-columns:72px minmax(0,1fr) auto 40px}
.opt.spot .oi{width:72px;height:72px}
.opt>svg:not(.art){justify-self:end}
@media(max-width:559px){
 .opt,#bsk-app .opt.spot{grid-template-columns:56px minmax(0,1fr) 20px;grid-template-areas:"i t r" "i p r";align-items:center}
 #bsk-app .opt.spot{grid-template-columns:72px minmax(0,1fr) 40px}
 .opt .oi{grid-area:i;width:56px;height:56px;align-self:start}
 .opt.spot .oi{width:72px;height:72px}
 .opt .ot{grid-area:t}
 .opt .op{grid-area:p;text-align:left}
 .opt>svg:not(.art){grid-area:r}
}
@media(max-width:899px){.pg[data-k=hub] .side{grid-template-columns:minmax(0,1fr);grid-template-areas:"nav" "ttl"}}
@media(min-width:900px){
 .vis{width:min(100%,300px);padding:16px}
 .scene{display:grid;grid-area:vis;grid-template-columns:repeat(6,1fr);gap:16px 8px;align-content:start}
 .sc{grid-column:span 2;display:grid;justify-items:center;gap:4px;text-align:center}
 .sc .art{width:84px;height:84px}
 .sc span{font-size:.8125rem;font-weight:500;line-height:1.3;color:var(--ink)}
}
@media(min-width:900px) and (max-height:700px){.scene{display:none}}
@media(prefers-reduced-motion:no-preference){
 .art .bk{transform-box:fill-box;transform-origin:50% 100%;animation:wave 3.6s ease-in-out infinite;animation-delay:calc(var(--i) * .14s)}
 @keyframes wave{0%,50%,100%{transform:translateY(0)}25%{transform:translateY(-8px)}}
 .art .climb{animation:climb 9s ease-in-out infinite}
 ${climbKf}
 .art .nm{animation:nm 9s linear infinite;animation-delay:calc(var(--i) * 1s)}
 @keyframes nm{0%,10.5%{opacity:1}11.2%,100%{opacity:0}}
 .art .hand{transform-box:view-box;transform-origin:46px 70px;animation:spin 6s linear infinite}
 @keyframes spin{to{transform:rotate(360deg)}}
 .art .tick{stroke-dasharray:14;animation:tick 4.5s ease-out infinite backwards;animation-delay:calc(var(--i) * .9s)}
 @keyframes tick{0%{stroke-dashoffset:14}18%,100%{stroke-dashoffset:0}}
 .art .dt{animation:fill 4.6s ease-in-out infinite backwards;animation-delay:calc(var(--i) * .4s)}
 @keyframes fill{0%{fill:var(--ct)}14%,86%{fill:var(--c)}100%{fill:var(--c)}}
 .art .flagw{transform-box:fill-box;transform-origin:0 50%;animation:flagw 1.6s ease-in-out infinite}
 @keyframes flagw{0%,100%{transform:scaleX(1) skewY(0)}50%{transform:scaleX(.86) skewY(5deg)}}
 .art .sp{transform-box:fill-box;transform-origin:center;animation:tw 2.8s ease-in-out infinite;animation-delay:calc(var(--i) * .5s)}
 @keyframes tw{0%,100%{transform:scale(.4);opacity:.4}50%{transform:scale(1.15);opacity:1}}
 .art .cap{animation:cap 3.6s ease-in-out infinite}
 @keyframes cap{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-3px) rotate(-4deg)}}
 .art .cloud{animation:drift 7s ease-in-out infinite alternate}
 @keyframes drift{to{transform:translateX(14px)}}
 .art .wig{animation:wig 1.8s ease-in-out infinite}
 @keyframes wig{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(5deg)}}
 .art .ring{animation:ring 6s linear infinite}
 @keyframes ring{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
 .art .bookbob{animation:bob 3.4s ease-in-out infinite}
 @keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
 .art .burst{transform-box:fill-box;transform-origin:center;animation:burst 3s ease-in-out infinite}
 @keyframes burst{0%,100%{transform:rotate(-6deg) scale(1)}50%{transform:rotate(6deg) scale(1.08)}}
 .art .sym{animation:symf 4s ease-in-out infinite;animation-delay:calc(var(--i) * .7s)}
 @keyframes symf{0%,100%{transform:translateY(0);opacity:.35}50%{transform:translateY(-6px);opacity:.9}}
 .art .flame{transform-box:fill-box;transform-origin:50% 100%;animation:flick 1.3s ease-in-out infinite}
 @keyframes flick{0%,100%{transform:scaleY(1) scaleX(1)}50%{transform:scaleY(1.1) scaleX(.94)}}
 .sc .art{animation:float 4s ease-in-out infinite;animation-delay:calc(var(--i) * .5s)}
 @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
}
@media(max-width:359px){.side{grid-template-columns:minmax(0,1fr) 80px}.vis{width:80px;height:80px}.side h1{font-size:1.75rem}}
@media(min-width:560px){.two{grid-template-columns:1fr 1fr}.pg{padding:24px 24px 32px}}
/* layar besar: halaman buku dan form berdampingan, satu kesatuan di tengah */
@media(min-width:900px){
 .pg{display:grid;grid-template-columns:minmax(340px,5fr) 7fr;gap:32px;align-items:start;max-width:1120px;margin:0 auto;padding:48px 32px}
 .side{position:sticky;top:32px;padding:24px 32px 32px 64px;grid-template-columns:1fr;grid-template-areas:"nav" "ttl" "vis" "pts";align-items:start;gap:24px;background-image:linear-gradient(90deg,transparent 39px,var(--red) 39px,var(--red) 41px,transparent 41px),linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px)}
 .side h1{font-size:clamp(2.5rem,3.4vw,3rem)}
 .price strong{font-size:2.25rem}
 .vis{width:min(100%,264px);height:auto;aspect-ratio:1;border-radius:8px}
 .main{padding:0;margin:0;max-width:none}
 .main.hub{display:flex;flex-direction:column;justify-content:center;min-height:calc(100vh - 96px)}
 .main.hub>*{width:100%}
 .fcard{padding:32px}
 .more{padding:0 24px}
 .opt{padding:10px 24px}
 .opt .oi{width:56px;height:56px}
 .main.hub .hh{margin-bottom:8px}
 .hh2{margin-top:16px}
 #bsk-app .opt.spot{padding:16px 24px}
 .cta{position:sticky;bottom:16px;z-index:2}
 .hh{font-size:1.5rem}
}
@media(min-width:1360px){.deco{display:block}}
@media(min-width:900px) and (max-height:700px){.vis{display:none}}
@media(prefers-reduced-motion:reduce){.sk path{animation:none;stroke-dashoffset:0}.row>summary svg,.kl summary svg,.cta,.co-opt,.opt{transition:none}}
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
for (const k of PAGES) {
  const coK = k === "buku" ? co.replace("Pesan Akses 12 Bulan", "Beli Buku PDF").replace("ready:false}", "ready:false,needEmail:true}") : co;
  writeFileSync(path.join(out, `produk-bagian-${k}.js`), mount(detailBody(k)) + coK.replace("__PKGS__", JSON.stringify(P[k].pkgs.map(x => ({ k: x.name, uid: x.uid, name: x.name, desc: x.desc, price: x.price })))));
  writeFileSync(path.join(out, `produk-bagian-${k}-scalev-shell.html`), shell(`BeSmartKids | ${P[k].title}`, P[k].hub, k)); files.push(k);
}
// Konfigurasi untuk skrip pembuat halaman Scalev dan uji: uid, slug, harga.
writeFileSync(path.join(out, "produk-bagian-config.json"), JSON.stringify({ hub: HUB, pages: Object.fromEntries(PAGES.map(k => [k, { slug: P[k].slug, title: P[k].title, pkgs: P[k].pkgs }])) }, null, 2) + "\n");
console.log(`produk-bagian: ${files.length} halaman (${files.join(", ")}) + css + config di ${path.relative(process.cwd(), out) || "."}`);
