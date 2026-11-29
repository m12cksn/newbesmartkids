// Membangun aset halaman Promo Recovery (public/landing/paket-belajar-recovery.css dan .js) dari aset halaman reguler
// (public/landing/paket-belajar.css dan .js). Tampilan dan perilaku halaman reguler dipakai apa adanya; hanya hero dan harga
// diganti dengan versi recovery (harga Rp59.000 / Rp99.000, hitung mundur 24 jam, paket form recovery).
// Setiap penggantian harus cocok tepat satu kali; bila halaman reguler berubah dan anchor hilang, pembangunan gagal dengan pesan jelas.
// Pakai: node scripts/build-landing-recovery.mjs [folder-keluaran]   (bawaan: public/landing)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve(here, "..", "public", "landing");
const out = path.resolve(process.argv[2] ?? dir);

const rupiah = n => "Rp" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
// Harga: normal (reguler) dan promo recovery.
const P = { jenjang: { normal: 79000, promo: 59000 }, keluarga: { normal: 129000, promo: 99000 } };
const bulanan = Math.round(P.jenjang.promo / 12);               // 4.917
const lesTahun = 400000 * 12;                                    // simulasi les Rp400.000 x 12
const selisih = lesTahun - P.jenjang.promo;                      // 4.741.000
const hematKeluarga = 2 * P.jenjang.promo - P.keluarga.promo;    // 19.000
const hematJenjang = P.jenjang.normal - P.jenjang.promo, hematKel = P.keluarga.normal - P.keluarga.promo;
// Paket form recovery (bundle price option di tampilan Scalev halaman recovery).
const RECOVERY_UID = { sd: "bpo_Uk24Gv9Mt_FSnZChCkRtM4qL", smp: "bpo_sI32CJzST-q1hkC707nRWlgJ", sma: "bpo_-WeXyLnBh2lgOyYXCmZoa_92", keluarga: "bpo_4R2p_-UP3p0yLYGru6cWtiha" };
const REGULAR_UID = { sd: "bpo_FDeyG5ysyV6LJSqaLp-W7WiP", smp: "bpo_B6PpOuV4Jsfw364T0i1okADD", sma: "bpo_nZjwOWaW54Lkx2z7PfUBM_4I", keluarga: "bpo_UhwEEYwlIT3Q94QInAMmHTlw" };

let swaps = 0;
function swap(text, from, to, label) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`Anchor "${label}" ditemukan ${n} kali (harus 1). Halaman reguler berubah? Sesuaikan scripts/build-landing-recovery.mjs.`);
  swaps++;
  return text.replace(from, () => to);
}

const css = readFileSync(path.join(dir, "paket-belajar.css"), "utf8");
const js = readFileSync(path.join(dir, "paket-belajar.js"), "utf8");
const m = js.match(/^\(function\(\)\{var root=document\.getElementById\("bsk-app"\);root\.innerHTML=("(?:[^"\\]|\\.)*");\}\)\(\);\n/);
if (!m) throw new Error("Bentuk paket-belajar.js tidak dikenali (awalan pemasangan isi halaman).");
let body = JSON.parse(m[1]);
let rest = js.slice(m[0].length);

// ---------- isi halaman ----------
body = swap(body, "Akses 1 Tahun mulai Rp79.000</small>", `Promo mulai ${rupiah(P.jenjang.promo)}</small>`, "bar atas");
body = swap(body, "Platform Belajar Matematika SD–SMA</p>", "Promo Recovery · BeSmartKids</p>", "eyebrow hero");
body = swap(body, "<h1>Anak Bilang <span>Matematika Itu Susah?</span></h1>",
  `<h1>Promo BeSmartKids <span>mulai ${rupiah(P.jenjang.promo)}</span></h1>
<div class="recovery-prices" aria-label="Harga promo"><div><span>1 akun · Pilih SD, SMP, atau SMA</span><del>${rupiah(P.jenjang.normal)}</del><strong>${rupiah(P.jenjang.promo)}</strong><small>Hemat ${rupiah(hematJenjang)}</small></div><div><span>Keluarga · 2 akun</span><del>${rupiah(P.keluarga.normal)}</del><strong>${rupiah(P.keluarga.promo)}</strong><small>Hemat ${rupiah(hematKel)}</small></div></div>
<div class="recovery-countdown"><span>Promo berlaku 24 jam setelah halaman dibuka</span><strong id="recovery-countdown">--:--:--</strong><small>Promo berakhir 24 jam setelah halaman dibuka.</small></div>`, "judul hero");
body = swap(body, `<p class="lead">Bantu dengan yang bisa dilihat &amp; dicoba. <strong>64 bab interaktif</strong>, latihan harian, dan laporan orang tua — tanpa install, buka di HP.</p>`,
  `<p class="lead">Bantu anak <strong>memahami matematika</strong> lewat peraga interaktif dan latihan bertahap. Orang tua bisa melihat hasil belajarnya.</p>`, "paragraf hero");
body = swap(body, /<div class="hero-cta">[\s\S]*?<\/div>/.exec(body)?.[0] ?? "<<tidak ada>>",
  `<div class="hero-cta"><a href="#paket" class="cta">Lihat promo mulai ${rupiah(P.jenjang.promo)}</a></div>`, "tombol hero");
// paket: harga normal dicoret, harga promo
body = swap(body, `<p class="price"><b>Rp79.000</b>`, `<p class="price"><del class="was">${rupiah(P.jenjang.normal)}</del><b>${rupiah(P.jenjang.promo)}</b>`, "harga jenjang");
body = swap(body, `<p class="price"><b>Rp129.000</b>`, `<p class="price"><del class="was">${rupiah(P.keluarga.normal)}</del><b>${rupiah(P.keluarga.promo)}</b>`, "harga keluarga");
body = swap(body, ">Pilih Paket SD - Rp79.000<", `>Pilih Paket SD - ${rupiah(P.jenjang.promo)}<`, "tombol SD");
body = swap(body, ">Pilih Paket Keluarga - Rp129.000<", `>Pilih Paket Keluarga - ${rupiah(P.keluarga.promo)}<`, "tombol keluarga");
body = swap(body, "Hemat Rp29.000 vs beli 2 paket terpisah", `Hemat ${rupiah(hematKeluarga)} vs beli 2 paket promo terpisah`, "hemat keluarga");
// perbandingan dengan les
body = swap(body, `<td>Rp400.000</td><td>Rp6.583</td>`, `<td>Rp400.000</td><td>${rupiah(bulanan)}</td>`, "perbandingan bulanan");
body = swap(body, `<td>Rp4.800.000</td><td>Rp79.000</td>`, `<td>${rupiah(lesTahun)}</td><td>${rupiah(P.jenjang.promo)}</td>`, "perbandingan tahunan");
body = swap(body, "<strong>Rp4.721.000</strong>", `<strong>${rupiah(selisih)}</strong>`, "selisih");
body = swap(body, "Mulai Belajar — Rp79.000", `Mulai Belajar — ${rupiah(P.jenjang.promo)}`, "tombol perbandingan");

// ---------- skrip form ----------
for (const k of Object.keys(REGULAR_UID)) rest = swap(rest, REGULAR_UID[k], RECOVERY_UID[k], `uid ${k}`);
rest = swap(rest, "name:'Paket SD',desc:'Kelas 1 sampai 6, akses 1 tahun',price:79000", `name:'Paket SD',desc:'Kelas 1 sampai 6, akses 1 tahun',price:${P.jenjang.promo}`, "harga SD");
rest = swap(rest, "name:'Paket SMP',desc:'Kelas 7 sampai 9, akses 1 tahun',price:79000", `name:'Paket SMP',desc:'Kelas 7 sampai 9, akses 1 tahun',price:${P.jenjang.promo}`, "harga SMP");
rest = swap(rest, "name:'Paket SMA',desc:'Kelas 10 sampai 12, akses 1 tahun',price:79000", `name:'Paket SMA',desc:'Kelas 10 sampai 12, akses 1 tahun',price:${P.jenjang.promo}`, "harga SMA");
rest = swap(rest, "desc:'Semua jenjang, Kelas 1 sampai 12, 2 akun',price:129000", `desc:'Semua jenjang, Kelas 1 sampai 12, 2 akun',price:${P.keluarga.promo}`, "harga Keluarga");
// promo berakhir: tombol pesan mati
rest = swap(rest, "function setBtn(t){btn.disabled=!st.ready||st.busy||!st.pay;btn.textContent=t||(st.busy?",
  "function setBtn(t){var habis=Date.now()>=window.bskRecoveryDeadline;btn.disabled=!st.ready||st.busy||!st.pay||habis;btn.textContent=habis?'Promo berakhir':t||(st.busy?", "setBtn");
rest = swap(rest, "function submit(e){e.preventDefault();if(st.busy||!st.ready)return;", "function submit(e){e.preventDefault();if(st.busy||!st.ready)return;if(Date.now()>=window.bskRecoveryDeadline){setBtn();return}", "submit");

// ---------- hitung mundur 24 jam (disimpan di peramban; dipasang sebelum skrip form) ----------
const countdown = `(function(){var clock=document.getElementById('recovery-countdown');var key='bsk-recovery-deadline-v2';var end=Number(localStorage.getItem(key));
if(!end||end<=Date.now()){end=Date.now()+24*60*60*1000;try{localStorage.setItem(key,String(end))}catch(e){}}
window.bskRecoveryDeadline=end;
function render(){var s=Math.max(0,Math.ceil((end-Date.now())/1000));if(clock)clock.textContent=[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(function(v){return String(v).padStart(2,'0')}).join(':');return s}
function tick(){if(render())setTimeout(tick,250);else{var b=document.getElementById('co-btn');if(b){b.disabled=true;b.textContent='Promo berakhir'}}}
tick();})();\n\n`;

// ---------- gaya tambahan recovery ----------
const extraCss = `
/* Promo Recovery: kotak harga di hero, hitung mundur, harga normal dicoret */
.recovery-prices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:20px 0 12px}
.recovery-prices>div{color:#143329;background:#fff8dc;border:2px solid #ffd34f;border-radius:16px;padding:14px;display:flex;flex-direction:column;align-items:flex-start;gap:3px}
.recovery-prices span,.recovery-prices small{font-size:.79rem;font-weight:600}
.recovery-prices del{color:#584c3b;font-size:clamp(1.12rem,4vw,1.55rem);font-weight:700;text-decoration-thickness:2px}
.recovery-prices strong{font-size:clamp(1.22rem,5.3vw,2.35rem);line-height:1.15;font-weight:800;color:#9a281e}
.recovery-countdown{display:flex;flex-direction:column;align-items:center;gap:4px;background:#103c32;color:#fff;border-radius:14px;padding:12px;text-align:center}
.recovery-countdown strong{color:#ffdb60;font-size:clamp(1.5rem,6vw,2.1rem);font-variant-numeric:tabular-nums;letter-spacing:.08em}
.recovery-countdown span,.recovery-countdown small{font-size:.78rem}
@media(max-width:350px){.recovery-prices{grid-template-columns:1fr}}
.price del.was{order:-1;color:var(--mut,#5c6b63);font-size:1rem;font-weight:700;text-decoration-thickness:2px;align-self:center}
.pk .price{flex-wrap:wrap}
`;

const outJs = `(function(){var root=document.getElementById("bsk-app");root.innerHTML=${JSON.stringify(body)};})();\n\n${countdown}${rest}`;
mkdirSync(out, { recursive: true });
writeFileSync(path.join(out, "paket-belajar-recovery.css"), css.replace(/\s+$/, "") + "\n" + extraCss);
writeFileSync(path.join(out, "paket-belajar-recovery.js"), outJs);
console.log(`recovery: ${swaps} penggantian, paket-belajar-recovery.css dan .js (${outJs.length} B) di ${path.relative(process.cwd(), out) || "."}`);
