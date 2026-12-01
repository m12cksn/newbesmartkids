/**
 * Paket Simulasi TKA SMP: 30 soal, satu per indikator, dibuat dari templat dengan angka acak.
 * Paket berganti setiap 10 hari (hari WIB); tanggal yang sama selalu menghasilkan soal yang sama.
 * Semua soal orisinal. Pemetaan indikator mengikuti daftar indikator pada contoh soal TKA SMP yang dibagikan pengguna.
 * Kunci jawaban dihitung oleh program, bukan ditulis tangan.
 */
import type { TkaFigure, TkaIndicator, TkaQuestion } from "./tka-types.ts";

export const TKA_PERIOD_DAYS = 10;
export const TKA_COUNT = 30;
const DAY_MS = 86400000;
const EPOCH = Date.UTC(2026, 0, 1); // awal periode pertama (1 Januari 2026, WIB)

export const wibDay = (now = new Date()) => new Date(now.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
const dayIndex = (date: string) => Math.floor((Date.parse(date) - EPOCH) / DAY_MS);
/** Nomor periode 10 hari (0 untuk 1 sampai 10 Januari 2026, dan seterusnya). */
export const periodIndex = (date: string) => Math.floor(dayIndex(date) / TKA_PERIOD_DAYS);
export function periodInfo(date: string) {
  const p = periodIndex(date), start = new Date(EPOCH + p * TKA_PERIOD_DAYS * DAY_MS), end = new Date(start.getTime() + (TKA_PERIOD_DAYS - 1) * DAY_MS);
  const f = (d: Date) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d);
  return { index: p, number: p + 1, from: f(start), to: f(end), nextChange: f(new Date(start.getTime() + TKA_PERIOD_DAYS * DAY_MS)) };
}

/* ---------- pembantu ---------- */
type R = () => number;
const rng = (seed: number): R => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const int = (r: R, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: R, a: T[]): T => a[Math.floor(r() * a.length)];
const shuffle = <T,>(r: R, a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const sup = (n: number) => String(n).replace(/-/g, "−").replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]);
const dot = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const rp = (n: number) => "Rp" + dot(n);
const dec = (n: number, d = 2) => String(Number(n.toFixed(d))).replace(".", ",");
const frac = (a: number, b: number) => { const g = gcd(a, b); return g === b ? String(a / g) : `${a / g}/${b / g}`; };
const lin = (a: number, b: number) => `${a === 1 ? "" : a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)}`;
const L4 = ["A", "B", "C", "D"];

type Opts4 = [string, string, string, string];
/** Pilihan ganda: satu jawaban benar, penyebar unik, urutan diacak. */
function single(r: R, prompt: string, correct: string, wrong: string[], explanation: string, extra: Partial<TkaQuestion> = {}): TkaQuestion {
  const w = [...new Set(wrong.filter(x => x !== correct))]; if (w.length < 3) throw new Error("Penyebar kurang: " + prompt);
  const opts = shuffle(r, [correct, ...w.slice(0, 3)]) as Opts4;
  return { prompt, options: opts, answer: opts.indexOf(correct), explanation, format: "single", ...extra };
}
/** Pilihan ganda kompleks: dua sampai tiga pernyataan benar dari empat. */
function multi(r: R, prompt: string, items: { text: string; ok: boolean }[], explanation: string, extra: Partial<TkaQuestion> = {}): TkaQuestion {
  const it = shuffle(r, items), opts = it.map(x => x.text) as Opts4, idx = it.map((x, i) => (x.ok ? i : -1)).filter(i => i >= 0);
  if (idx.length < 1 || idx.length > 3) throw new Error("MCMA tidak valid: " + prompt);
  return { prompt, options: opts, answer: idx[0], answerIndices: idx, explanation, format: "multiple", ...extra };
}
function stmts(prompt: string, items: { text: string; correct: boolean }[], explanation: string, extra: Partial<TkaQuestion> = {}): TkaQuestion {
  return { prompt, options: ["", "", "", ""], answer: 0, statements: items, explanation, format: "statements", ...extra };
}

/* ---------- daftar indikator (sesuai PDF contoh soal TKA SMP) ---------- */
const IND: Record<number, TkaIndicator> = {
  1: { element: "Bilangan", subelement: "Bilangan Real", competency: "Kemampuan memahami, mengaplikasikan, dan bernalar yang lebih tinggi untuk menyelesaikan permasalahan terkait perbandingan dan sifat-sifat bilangan", indicator: "Menyelesaikan operasi bilangan bentuk pangkat" },
  2: { element: "Bilangan", subelement: "Bilangan Real", competency: "Melakukan operasi hitung pada berbagai jenis bilangan yang meliputi bilangan bulat, pecahan, desimal, persen, dan bilangan berpangkat bulat.", indicator: "Menyelesaikan permasalahan menggunakan operasi bilangan" },
  3: { element: "Bilangan", subelement: "Bilangan Real", competency: "Operasi pada bilangan (bilangan bulat, pecahan, desimal, persen, dan bilangan berpangkat bulat)", indicator: "Menganalisis atau mengevaluasi beberapa pernyataan berkaitan dengan operasi bilangan berdasarkan informasi" },
  4: { element: "Bilangan", subelement: "Bilangan Real", competency: "Mengurutkan bilangan termasuk bilangan bulat negatif, desimal, persentase dan pecahan", indicator: "Mengurutkan bilangan termasuk bilangan bulat dan bilangan desimal berdasarkan informasi" },
  5: { element: "Bilangan", subelement: "Bilangan Real", competency: "Memahami bilangan bulat, bilangan berpangkat, dan bentuk akar", indicator: "Menentukan lambang bilangan lain dari suatu bilangan" },
  6: { element: "Aljabar", subelement: "Bentuk Aljabar", competency: "Kemampuan memahami, mengaplikasikan, dan bernalar yang lebih tinggi untuk menyelesaikan permasalahan terkait bentuk aljabar dan sifat-sifat operasinya", indicator: "Mengidentifikasi unsur-unsur pembentuk suatu bentuk aljabar" },
  7: { element: "Aljabar", subelement: "Fungsi", competency: "Kemampuan memahami, mengaplikasikan, dan bernalar yang lebih tinggi untuk menyelesaikan permasalahan terkait relasi dan fungsi (domain, kodomain, range) dan penyajiannya", indicator: "Mengelompokkan berbagai bentuk penyajian relasi ke dalam fungsi atau bukan fungsi" },
  8: { element: "Aljabar", subelement: "Fungsi", competency: "Menyajikan, menganalisis, dan menyelesaikan masalah dengan menggunakan relasi, fungsi dan persamaan linear beserta grafiknya", indicator: "Menginterpretasi grafik fungsi linear dan memberikan beberapa kesimpulan" },
  9: { element: "Aljabar", subelement: "Fungsi", competency: "Menggunakan sistem koordinat kartesius", indicator: "Menyelesaikan permasalahan dengan menerapkan konsep sistem koordinat kartesius" },
  10: { element: "Aljabar", subelement: "Persamaan dan Pertidaksamaan Linear", competency: "Kemampuan memahami, mengaplikasikan, dan bernalar yang lebih tinggi untuk menyelesaikan permasalahan terkait pertidaksamaan linear satu variabel", indicator: "Menyatakan grafik penyelesaian pertidaksamaan linear satu variabel pada garis bilangan" },
  11: { element: "Aljabar", subelement: "Persamaan dan Pertidaksamaan Linear", competency: "Menyelesaikan persamaan dan pertidaksamaan linier 1 variabel serta sistem persamaan linear 2 variabel.", indicator: "Menyelesaikan permasalahan terkait informasi menggunakan konsep sistem persamaan linier 2 variabel" },
  12: { element: "Aljabar", subelement: "Bentuk Aljabar", competency: "Kemampuan memahami, mengaplikasikan, dan bernalar yang lebih tinggi untuk menyelesaikan permasalahan terkait bentuk aljabar dan sifat-sifat operasinya", indicator: "Memodelkan masalah kontekstual ke dalam bentuk aljabar menggunakan sifat-sifat operasinya" },
  13: { element: "Aljabar", subelement: "Fungsi", competency: "Kemampuan memahami, mengaplikasikan, dan bernalar yang lebih tinggi untuk menyelesaikan permasalahan terkait relasi dan fungsi (domain, kodomain, range) dan penyajiannya", indicator: "Menentukan rumus fungsi linear berdasarkan himpunan pasangan berurutan dari masalah kontekstual" },
  14: { element: "Aljabar", subelement: "Barisan dan Deret", competency: "Menggeneralisasi pola barisan bilangan dan konfigurasi objek", indicator: "Menentukan suku ke-n dari pola bilangan berdasarkan konfigurasi objek" },
  15: { element: "Aljabar", subelement: "Barisan dan Deret", competency: "Menggeneralisasi pola barisan bilangan dan konfigurasi objek", indicator: "Menyelesaikan permasalahan terkait pola bilangan berdasarkan konfigurasi objek" },
  16: { element: "Geometri dan Pengukuran", subelement: "Objek Geometri", competency: "Kemampuan memahami, mengaplikasikan, dan bernalar yang lebih tinggi untuk menyelesaikan permasalahan terkait hubungan antar-sudut yang terbentuk oleh dua garis yang berpotongan, dan oleh dua garis sejajar yang dipotong suatu garis transversal", indicator: "Menentukan nilai variabel pada sudut yang terbentuk dari dua garis berpotongan menggunakan hubungan antar-sudut" },
  17: { element: "Geometri dan Pengukuran", subelement: "Objek Geometri", competency: "Kemampuan memahami, mengaplikasikan, dan bernalar yang lebih tinggi untuk menyelesaikan permasalahan terkait jaring-jaring bangun ruang (prisma, tabung, limas dan kerucut)", indicator: "Menginterpretasikan posisi masing-masing sisi pada jaring-jaring prisma yang dibentuk menjadi bangun ruang" },
  18: { element: "Geometri dan Pengukuran", subelement: "Objek Geometri", competency: "Kemampuan memahami, mengaplikasikan, dan bernalar yang lebih tinggi untuk menyelesaikan permasalahan terkait hubungan antar-sudut yang terbentuk oleh dua garis yang berpotongan, dan oleh dua garis sejajar yang dipotong suatu garis transversal (termasuk penentuan besar sudut dalam segitiga)", indicator: "Menentukan besar sudut pada gabungan segitiga dan dua garis sejajar menggunakan hubungan antar-sudut" },
  19: { element: "Geometri dan Pengukuran", subelement: "Objek Geometri", competency: "Menggunakan konsep teorema Pythagoras", indicator: "Menyelesaikan permasalahan yang menggunakan konsep teorema Phytagoras" },
  20: { element: "Geometri dan Pengukuran", subelement: "Transformasi Geometri", competency: "Kemampuan memahami, mengaplikasikan, dan bernalar yang lebih tinggi untuk menyelesaikan permasalahan terkait transformasi tunggal (refleksi, translasi, rotasi, dan dilatasi) terhadap titik, garis, dan bangun datar pada bidang", indicator: "Menganalisis hubungan posisi antara dua bangun datar setelah mengalami operasi translasi" },
  21: { element: "Geometri dan Pengukuran", subelement: "Pengukuran", competency: "Kemampuan memahami, mengaplikasikan, dan bernalar yang lebih tinggi untuk menyelesaikan permasalahan terkait keliling dan luas bangun datar (daerah segi banyak dan daerah lingkaran, serta daerah gabungannya)", indicator: "Membandingkan luas juring atau panjang busur pada lingkaran berdasarkan komponen yang diketahui" },
  22: { element: "Geometri dan Pengukuran", subelement: "Pengukuran", competency: "Kemampuan memahami, mengaplikasikan, dan bernalar yang lebih tinggi untuk menyelesaikan permasalahan terkait kekongruenan dan kesebangunan bangun datar", indicator: "Menentukan luas atau keliling persegi panjang lain menggunakan konsep kesebangunan bangun datar" },
  23: { element: "Geometri dan Pengukuran", subelement: "Pengukuran", competency: "Menghitung dan mengestimasi volume dan luas permukaan balok, kubus, dan gabungannya (termasuk yang membutuhkan konversi satuan baku volume)", indicator: "Menyelesaikan permasalahan yang berkaitan dengan luas permukaan atau volume bangun ruang" },
  24: { element: "Geometri dan Pengukuran", subelement: "Pengukuran", competency: "Menghitung dan mengestimasi volume dan luas permukaan balok, kubus, dan gabungannya (termasuk yang membutuhkan konversi satuan baku volume)", indicator: "Menganalisis atau mengevaluasi beberapa pernyataan yang berkaitan dengan luas permukaan atau volume bangun ruang" },
  25: { element: "Data dan Peluang", subelement: "Data", competency: "Menyajikan data dalam bentuk diagram garis dan menafsirkannya", indicator: "Menyajikan data tunggal dalam bentuk diagram garis" },
  26: { element: "Data dan Peluang", subelement: "Data", competency: "Menentukan dan menggunakan mean, median, dan modus dalam pemecahan masalah.", indicator: "Menentukan modus dari kumpulan data yang ada dalam informasi" },
  27: { element: "Data dan Peluang", subelement: "Data", competency: "Menentukan dan menggunakan mean, median, dan modus dalam pemecahan masalah.", indicator: "Menentukan rata-rata (mean) dari data yang disajikan dalam tabel" },
  28: { element: "Data dan Peluang", subelement: "Peluang", competency: "Kemampuan memahami, mengaplikasikan, dan bernalar yang lebih tinggi untuk menyelesaikan permasalahan terkait peluang dan frekuensi relatif dari kejadian tunggal", indicator: "Menentukan nilai peluang kejadian tunggal dengan dua kemungkinan kondisi dari suatu masalah kontekstual" },
  29: { element: "Data dan Peluang", subelement: "Peluang", competency: "Menghitung peluang kejadian sederhana.", indicator: "Menghitung peluang kejadian sederhana berdasarkan informasi" },
  30: { element: "Data dan Peluang", subelement: "Peluang", competency: "Kemampuan memahami, mengaplikasikan, dan bernalar yang lebih tinggi untuk menyelesaikan permasalahan terkait peluang dan frekuensi relatif dari kejadian tunggal", indicator: "Memperkirakan jumlah awal suatu objek dari percobaan pengambilan tanpa pengembalian menggunakan konsep peluang" },
};
export const TKA_INDICATORS = IND;

/* ---------- 30 templat soal ---------- */
type Gen = (r: R) => TkaQuestion;
const GEN: Record<number, Gen> = {
  1: r => { // pangkat
    const a = pick(r, [2, 3, 5, 7]), m = int(r, 3, 6), n = int(r, 2, 6), p = int(r, 2, 4), e = m - n - p;
    if (e === 0 || e === 1) return GEN[1](r);
    return single(r, `Hasil dari operasi bilangan berpangkat berikut adalah ....\n(${a}${sup(m)} × ${a}${sup(-n)}) ÷ ${a}${sup(p)}`, `${a}${sup(e)}`, [`${a}${sup(m + n - p)}`, `${a}${sup(-(m + n + p))}`, `${a}${sup(m - n + p)}`, `${a}${sup(e - 1)}`, `${a}${sup(m * -n - p)}`], `Kalikan: ${a}${sup(m)} × ${a}${sup(-n)} = ${a}${sup(m - n)}. Bagi dengan ${a}${sup(p)}: ${a}${sup(m - n)} ÷ ${a}${sup(p)} = ${a}${sup(m - n - p)}. Pangkat dijumlahkan saat dikali dan dikurangkan saat dibagi.`);
  },
  2: r => { // infografik langganan, MCMA
    const names = ["M", "Y", "W", "D"], base = names.map(() => Number((int(r, 18, 46) / 10).toFixed(1))), pct = names.map(() => pick(r, [10, 20, 25, 30, 40, 50]));
    const nu = base.map((b, i) => b * (1 + pct[i] / 100)), thr = Number(pick(r, [4.5, 5, 5.5, 4.8, 5.2]).toFixed(1));
    const ok = nu.map(v => v > thr + 1e-9);
    if (ok.filter(Boolean).length < 1 || ok.filter(Boolean).length > 3 || nu.some(v => Math.abs(v - thr) < 1e-9)) return GEN[2](r);
    const price = names.map(() => int(r, 24, 130) * 1000);
    return multi(r, `Setiap aplikasi memberi promo sehingga jumlah penggunanya naik dari jumlah semula (lihat gambar). Rara akan memilih aplikasi yang jumlah penggunanya setelah promo lebih dari ${dec(thr, 1)} juta. Aplikasi apa yang mungkin dipilih Rara?\nPilih semua jawaban yang benar.`,
      names.map((n, i) => ({ text: `Aplikasi ${n}`, ok: ok[i] })),
      names.map((n, i) => `Aplikasi ${n}: ${dec(base[i], 1)} juta × ${100 + pct[i]}% = ${dec(nu[i], 2)} juta, ${ok[i] ? "lebih" : "tidak lebih"} dari ${dec(thr, 1)} juta.`).join(" "),
      { figure: { t: "cards", title: "Layanan film berbayar: biaya per bulan, pengguna sekarang, dan kenaikan setelah promo", cards: names.map((n, i) => ({ name: `Aplikasi ${n}`, lines: [rp(price[i]) + " per bulan", `${dec(base[i], 1)} juta pengguna`, `naik ${pct[i]}%`], color: ["#e5382b", "#e8318a", "#d9a406", "#2b5aa8"][i] })) } });
  },
  3: r => { // mungkin / tidak mungkin
    for (let tries = 0; tries < 200; tries++) {
      const names = ["M", "Y", "W", "D"], price = shuffle(r, [33, 39, 62, 81, 95, 119, 120, 47, 56, 72]).slice(0, 4).map(x => x * 1000), disc = pick(r, [20, 25, 30, 40, 50]);
      const lo = pick(r, [90, 100, 110, 120, 130]) * 1000, hi = lo + pick(r, [10, 15, 20]) * 1000;
      const sc: { f: number; d: number; j: number }[] = [];
      for (let j = 0; j < 4; j++) for (let f = 0; f < 4; f++) for (let d = 0; d < 4; d++) {
        if (f === d) continue; const pr = price.map((p, i) => (i === j ? p * (100 - disc) / 100 : p)); const s = pr[f] + pr[d];
        if (s >= lo && s <= hi && pr[d] > pr[f]) sc.push({ f, d, j });
      }
      if (sc.length < 2) continue;
      const fx = int(r, 0, 3), dx = int(r, 0, 3);
      const t = [
        { text: "Denis berlangganan aplikasi yang memberikan potongan harga.", correct: sc.some(s => s.d === s.j) },
        { text: `Freya berlangganan Aplikasi ${names[fx]}.`, correct: sc.some(s => s.f === fx) },
        { text: `Denis berlangganan Aplikasi ${names[dx]}.`, correct: sc.some(s => s.d === dx) },
      ];
      if (t.every(x => x.correct) || t.every(x => !x.correct)) continue;
      return stmts((`Freya dan Denis masing-masing berlangganan satu aplikasi yang berbeda. Salah satu aplikasi sedang memberi potongan harga ${disc}%. Jumlah pembayaran mereka pada bulan itu tidak lebih dari ${rp(hi)} tetapi tidak kurang dari ${rp(lo)}. Denis berlangganan aplikasi dengan harga yang lebih mahal daripada Freya.\nTentukan setiap pernyataan berikut apakah Mungkin atau Tidak Mungkin.`),
        t.map(x => ({ ...x })), `Coba semua kemungkinan aplikasi yang diberi potongan ${disc}% dan semua pasangan aplikasi Freya dan Denis, lalu periksa jumlah ${rp(lo)} sampai ${rp(hi)} dan syarat harga Denis lebih mahal. Pernyataan "Mungkin" jika ada satu kemungkinan yang memenuhi.`,
        { figure: { t: "cards", title: "Biaya langganan per bulan", cards: names.map((n, i) => ({ name: `Aplikasi ${n}`, lines: [rp(price[i])], color: ["#e5382b", "#e8318a", "#d9a406", "#2b5aa8"][i] })) }, optionLabels: ["Mungkin", "Tidak mungkin"] });
    }
    throw new Error("Soal 3 gagal dibuat");
  },
  4: r => { // mengurutkan desimal (tabel)
    for (let k = 0; k < 300; k++) {
      const w = [0, 1, 2, 3].map(() => Number((int(r, 9000, 14000) / 100 + (r() < .5 ? 0.005 : 0)).toFixed(3))), a = [0, 1, 2, 3].map(() => Number((int(r, 9000, 16000) / 100).toFixed(2)));
      const mw = Math.max(...w), ma = Math.max(...a), iw = w.indexOf(mw), ia = a.indexOf(ma);
      if (w.filter(x => x === mw).length !== 1 || a.filter(x => x === ma).length !== 1 || iw !== ia) continue;
      const nm = ["Buah A", "Buah B", "Buah C", "Buah D"];
      return single(r, `Peneliti menguji kandungan vitamin C pada empat buah. Pada hari pertama hanya satu buah yang diteliti, yaitu buah yang berat terbesar dan kandungan airnya paling banyak. Buah yang diteliti pertama adalah ....`, nm[iw], nm.filter((_, i) => i !== iw), `Urutkan berat dari yang terbesar: ${w.map((x, i) => [x, nm[i]] as [number, string]).sort((p, q) => q[0] - p[0]).map(p => `${nm[w.indexOf(p[0])]} (${dec(p[0], 3)})`).join(", ")}. Urutkan kandungan air: ${a.map((x, i) => [x, nm[i]] as [number, string]).sort((p, q) => q[0] - p[0]).map(p => `${nm[a.indexOf(p[0])]} (${dec(p[0])})`).join(", ")}. Hanya ${nm[iw]} yang terbesar pada keduanya.`,
        { figure: { t: "table", head: ["", "Berat (gr)", "Kandungan air (mL)"], rows: nm.map((n, i) => [n, dec(w[i], 3), dec(a[i])]) } });
    }
    throw new Error("Soal 4");
  },
  5: r => { // bilangan negatif, suhu
    const items = [["daging merah", -18], ["makanan laut", -20], ["daging unggas", -19], ["es krim", -23], ["ikan beku", -21], ["adonan roti beku", -17]] as [string, number][], pickd = shuffle(r, items).slice(0, 4), tgt = pickd[0], temp = pick(r, [["buah dan sayur", 4]] as [string, number][]);
    const rows = [...pickd, temp];
    return single(r, `Gambar menunjukkan suhu penyimpanan yang disarankan untuk beberapa jenis makanan di dalam lemari pendingin. Berapa suhu yang disarankan untuk menyimpan ${tgt[0]}?`, `${Math.abs(tgt[1])} derajat di bawah 0 °C`, [`${Math.abs(tgt[1])} derajat di atas 0 °C`, `${Math.abs(pickd[1][1])} derajat di bawah 0 °C`, `${Math.abs(tgt[1]) + 1} derajat di bawah 0 °C`, `${Math.abs(tgt[1]) - 1} derajat di atas 0 °C`],
      `${tgt[0]} disimpan pada ${tgt[1]} °C. Tanda negatif berarti di bawah 0 °C, jadi ${Math.abs(tgt[1])} derajat di bawah 0 °C.`,
      { figure: { t: "table", title: "Suhu penyimpanan yang disarankan", head: ["Makanan", "Suhu"], rows: rows.map(x => [x[0], `${x[1] < 0 ? "−" : ""}${Math.abs(x[1])} °C`]) } });
  },
  6: r => { // unsur bentuk aljabar
    const c = [int(r, 2, 6), -int(r, 1, 5), int(r, 2, 7), int(r, 1, 4)], k = pick(r, [-9, -7, -5, 3, 4, 6, 8]);
    const t = (v: number, s: string, first = false) => `${v < 0 ? "−" : first ? "" : "+"} ${Math.abs(v) === 1 && s ? "" : Math.abs(v)}${s}`.replace(/^ /, "");
    const expr = `${c[0]}ab ${t(c[1], "b²")} ${t(c[2], "a²b")} ${t(c[3], "ab²")} ${t(k, "")}`.replace(/\s+/g, " ").replace("1b²", "b²").replace("1a²b", "a²b").replace("1ab²", "ab²");
    const fakeK = k + pick(r, [1, 2, -1]), fakeC = [c[0], c[1], c[2] + 1, c[3]];
    const s2 = r() < .5, s3 = r() < .5;
    const list = [
      { text: "Terdapat dua variabel, yaitu a dan b.", correct: true },
      { text: `Konstanta pada bentuk aljabar tersebut adalah ${s2 ? k : fakeK}.`, correct: s2 },
      { text: `Bilangan ${(s3 ? c : fakeC).join(", ").replace(/-/g, "−")} merupakan koefisien.`, correct: s3 },
    ];
    return stmts(`Diketahui bentuk aljabar berikut: ${expr.replace(/\+ −/g, "−")}\nTentukan Benar atau Salah pada setiap pernyataan.`, list, `Variabelnya a dan b (dua variabel). Konstanta adalah suku tanpa variabel, yaitu ${k}. Koefisien tiap suku berturut-turut adalah ${c.join(", ").replace(/-/g, "−")} (koefisien ab, b², a²b, ab²).`, { optionLabels: ["Benar", "Salah"] });
  },
  7: r => { // fungsi atau bukan
    const from = ["5", "9", "13", "17"], to = ["p", "q", "r", "s"];
    const mk = (isFn: boolean): [number, number][] => {
      const pairs: [number, number][] = from.map((_, i) => [i, int(r, 0, 3)] as [number, number]);
      if (isFn) return pairs;
      return r() < .5 ? [...pairs, [int(r, 0, 3), (pairs[0][1] + 1) % 4] as [number, number]].filter((p, i, a) => a.findIndex(q => q[0] === p[0] && q[1] === p[1]) === i) : pairs.filter(p => p[0] !== int(r, 0, 3) || false).slice(0, 3);
    };
    const isFnFn = (p: [number, number][]) => from.every((_, i) => p.filter(q => q[0] === i).length === 1);
    for (let k = 0; k < 200; k++) {
      const fl = [r() < .5, r() < .5, r() < .5]; if (fl.every(x => x) || fl.every(x => !x)) continue;
      const ds = fl.map(f => mk(f)); if (ds.some((d, i) => isFnFn(d) !== fl[i])) continue;
      return stmts(`Perhatikan tiga diagram panah dari himpunan A ke himpunan B berikut.\nTentukan apakah setiap diagram merupakan Fungsi atau Bukan fungsi.`, ds.map((d, i) => ({ text: `Diagram ${i + 1}`, correct: isFnFn(d) })), `Relasi adalah fungsi jika setiap anggota A dipasangkan dengan tepat satu anggota B. ${ds.map((d, i) => `Diagram ${i + 1}: ${isFnFn(d) ? "setiap anggota A tepat satu panah, fungsi" : "ada anggota A yang tidak punya panah atau punya lebih dari satu, bukan fungsi"}.`).join(" ")}`,
        { figure: { t: "arrows", diagrams: ds.map((d, i) => ({ title: `Diagram ${i + 1}`, from, to, pairs: d })) }, optionLabels: ["Fungsi", "Bukan fungsi"] });
    }
    throw new Error("Soal 7");
  },
  8: r => { // grafik tarif
    const F = pick(r, [500, 600, 800, 1000]) * 1000, rate = pick(r, [2, 4, 5, 6]) * 1000;
    const used = pick(r, [20, 25, 30, 40]), total = F + rate * used, other = (used - pick(r, [5, 10])) * rate, thr = pick(r, [50, 60, 80]);
    const lim = F + rate * thr;
    const list = [
      { text: `Pemakaian air orang itu mencapai ${used} m³ jika biaya totalnya ${rp(total)}.`, correct: true },
      { text: `Tanpa biaya pemasangan awal, orang itu hanya membayar ${rp(other)}.`, correct: other === rate * used },
      { text: `Tarif dapat mencapai ${rp(lim + rate * 10)} jika pemakaian kurang dari ${thr} m³.`, correct: false },
    ];
    if (r() < .5) list[0] = { text: `Pemakaian air orang itu mencapai ${used + 10} m³ jika biaya totalnya ${rp(total)}.`, correct: false };
    list[1] = { text: `Tanpa biaya pemasangan awal, orang itu hanya membayar ${rp(rate * used)} untuk ${used} m³.`, correct: true };
    if (r() < .5) list[1] = { text: `Tanpa biaya pemasangan awal, orang itu hanya membayar ${rp(rate * used + F)} untuk ${used} m³.`, correct: false };
    return stmts(`Biaya pemasangan awal air PDAM adalah ${rp(F)}. Tarif pemakaian air ditunjukkan grafik. Seseorang menghabiskan ${rp(total)} untuk pemakaian ${used} m³ dengan pemasangan baru.\nTentukan Benar atau Salah.`, list, `Persamaan grafik: biaya = ${rp(F)} + ${rp(rate)} × banyak air. Untuk ${used} m³ biaya ${rp(F)} + ${rp(rate * used)} = ${rp(total)}. Tarif ${rp(lim + rate * 10)} baru tercapai pada pemakaian ${thr + 10} m³, bukan kurang dari ${thr} m³.`,
      { figure: { t: "xy", title: "Tarif pemakaian air dengan pemasangan baru", xlabel: "Banyak air (m³)", ylabel: "Tarif (Rp)", xTicks: [0, 10, 20, 30, 40, 50].map(x => x), yTicks: [0, 1, 2, 3, 4, 5].map(k => F + (rate * 10) * k), line: [[0, F], [50, F + rate * 50]], yFormat: "rp" }, optionLabels: ["Benar", "Salah"] });
  },
  9: r => { // koordinat kartesius
    const blocks: { x: number; y: number; w: number; h: number }[] = [];
    const occupy = [[1, 1, 5, 5], [-8, 2, 4, 4], [-9, -9, 6, 5], [2, -8, 6, 5]];
    const rect = (q: number) => { const sx = q === 0 || q === 3 ? 1 : -1, sy = q === 0 || q === 1 ? 1 : -1; const w = int(r, 4, 7), h = int(r, 3, 6), x0 = int(r, 1, 10 - w), y0 = int(r, 1, 10 - h); return { x: sx > 0 ? x0 : -x0 - w, y: sy > 0 ? y0 : -y0 - h, w, h }; };
    void occupy;
    for (const q of [0, 1, 2, 3]) blocks.push(rect(q));
    const pts: { p: [number, number]; ok: boolean }[] = [];
    const inB = (x: number, y: number) => blocks.some(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    const qd = (x: number, y: number) => (x > 0 && y > 0 ? 1 : x < 0 && y > 0 ? 2 : x < 0 && y < 0 ? 3 : x > 0 && y < 0 ? 4 : 0);
    const cand: [number, number][] = [];
    for (let k = 0; k < 400 && cand.length < 12; k++) cand.push([int(r, -10, 10), int(r, -10, 10)]);
    const ok = (x: number, y: number) => [1, 3, 4].includes(qd(x, y)) && !inB(x, y) && x !== 0 && y !== 0;
    const good = cand.filter(c => c[0] !== 0 && c[1] !== 0 && ok(c[0], c[1])), bad = cand.filter(c => c[0] !== 0 && c[1] !== 0 && !ok(c[0], c[1]));
    if (good.length < 1 || bad.length < 2) return GEN[9](r);
    const chosen = shuffle(r, [good[0], bad[0], bad[1]]);
    chosen.forEach(c => pts.push({ p: c, ok: ok(c[0], c[1]) }));
    return stmts(`Peta lahan menunjukkan empat lokasi pada bidang koordinat. Daerah berwarna gelap sudah ditanami. Pohon mangga hanya akan ditanam di lokasi 1 (kuadran I), 3 (kuadran III), dan 4 (kuadran IV) pada lahan yang masih kosong.\nTentukan apakah pohon mangga Bisa ditanam atau Tidak bisa pada setiap koordinat berikut.`, pts.map(x => ({ text: `(${x.p[0].toString().replace("-", "−")}, ${x.p[1].toString().replace("-", "−")})`, correct: x.ok })),
      pts.map(x => `(${x.p[0]}, ${x.p[1]}) ada di kuadran ${qd(x.p[0], x.p[1])} dan ${inB(x.p[0], x.p[1]) ? "sudah ditanami" : "masih kosong"}, ${x.ok ? "bisa ditanami" : "tidak bisa"}.`).join(" "),
      { figure: { t: "quadrants", range: 10, blocks, names: ["Lokasi 1", "Lokasi 2", "Lokasi 3", "Lokasi 4"] }, optionLabels: ["Bisa ditanami", "Tidak bisa"] });
  },
  10: r => { // pertidaksamaan pada garis bilangan
    for (let k = 0; k < 200; k++) {
      const a = int(r, 2, 5), c = int(r, 1, a - 1), x = int(r, -6, 6), s = int(r, 1, 6); // (a-c)x <= k
      const b = int(r, 5, 20), d = b + (a - c) * x - 0; // a x + b <= c x + d' => (a-c) x <= d - b ... pilih d agar solusi x0
      const rhsConst = (a - c) * x + b; // a x + b ≤ c x + rhsConst  => (a-c) x ≤ rhsConst - b => x ≤ x0
      void d; void s;
      const sym = pick(r, ["≤", "≥", "<", ">"]) as "≤" | "≥" | "<" | ">", open = sym === "<" || sym === ">", dir: "left" | "right" = sym === "≤" || sym === "<" ? "left" : "right";
      const lo = x - 4, hi = x + 4;
      if (lo < -10 || hi > 10) continue;
      const mk = (p: number, o: boolean, di: "left" | "right"): TkaFigure => ({ t: "numline", min: lo, max: hi, point: p, open: o, dir: di });
      const figs = [mk(x, open, dir), mk(x, !open, dir), mk(x, open, dir === "left" ? "right" : "left"), mk(-x === x ? x + 1 : -x, open, dir)];
      const wlo = lo, whi = hi; void wlo; void whi;
      const figsFixed = [figs[0], figs[1], figs[2], mk(Math.min(hi - 1, Math.max(lo + 1, x + 2)), open, dir)];
      const uniq = new Set(figsFixed.map(f => JSON.stringify(f))); if (uniq.size < 4) continue;
      const order = shuffle(r, [0, 1, 2, 3]);
      const q = single(r, `Diketahui pertidaksamaan ${lin(a, b)} ${sym} ${lin(c, rhsConst)}.\nManakah garis bilangan yang menunjukkan himpunan penyelesaian pertidaksamaan tersebut?`, "(gambar benar)", ["(salah1)", "(salah2)", "(salah3)"], `Kurangkan ${c === 1 ? "x" : c + "x"} dan ${b} di kedua ruas: ${a - c === 1 ? "x" : (a - c) + "x"} ${sym} ${rhsConst - b}, sehingga x ${sym} ${x}. Titik di ${x} ${open ? "berupa lingkaran kosong (tidak termasuk)" : "berupa titik penuh (termasuk)"} dan arah garis ke ${dir === "left" ? "kiri" : "kanan"}.`);
      const correctPos = order.indexOf(0);
      const optFigs = order.map(i => figsFixed[i]);
      q.options = ["A", "B", "C", "D"]; q.answer = correctPos; q.optionFigures = optFigs;
      return q;
    }
    throw new Error("Soal 10");
  },
  11: r => { // SPLDV dengan gambar kotak
    for (let k = 0; k < 200; k++) {
      const p = int(r, 8, 20) * 1000, q = int(r, 4, 14) * 1000;
      const a1 = int(r, 1, 4), b1 = int(r, 1, 3), a2 = int(r, 1, 4), b2 = int(r, 1, 3);
      if (a1 * b2 - a2 * b1 === 0) continue;
      const t1 = a1 * p + b1 * q, t2 = a2 * p + b2 * q, ta = int(r, 1, 4), tb = int(r, 1, 3);
      const ans = ta * p + tb * q;
      const nm = pick(r, [["kue putu mayang", "kue pancong"], ["roti bakar", "roti kukus"], ["buku gambar", "buku tulis"]]);
      return single(r, `Dua pembelian di sebuah toko ditunjukkan gambar. Pembelian pertama: ${a1} ${nm[0]} dan ${b1} ${nm[1]} seharga ${rp(t1)}. Pembelian kedua: ${a2} ${nm[0]} dan ${b2} ${nm[1]} seharga ${rp(t2)}.\nBerapa harga ${ta} ${nm[0]} dan ${tb} ${nm[1]}?`, rp(ans), [rp(ans + q), rp(ans - p), rp(t1 + t2 - q), rp(ans + 2 * p)],
        `Misalkan harga satu ${nm[0]} = x dan satu ${nm[1]} = y. ${a1}x + ${b1}y = ${dot(t1)} dan ${a2}x + ${b2}y = ${dot(t2)}. Dengan eliminasi atau substitusi diperoleh x = ${dot(p)} dan y = ${dot(q)}. Maka ${ta}x + ${tb}y = ${rp(ans)}.`,
        { figure: { t: "dots", groups: [{ label: `${a1} ${nm[0]} + ${b1} ${nm[1]} = ${rp(t1)}`, n: a1 + b1, color: "#15803d" }, { label: `${a2} ${nm[0]} + ${b2} ${nm[1]} = ${rp(t2)}`, n: a2 + b2, color: "#dc2626" }] } });
    }
    throw new Error("Soal 11");
  },
  12: r => { // memodelkan aljabar
    const bk = int(r, 2, 5), pl = int(r, 2, 5), k2 = int(r, 2, 3), k3 = k2 + int(r, 1, 2), nm = pick(r, [["Rino", "Tiko", "Bayu"], ["Sari", "Dewi", "Lina"], ["Andi", "Budi", "Cici"]]);
    const mult = 1 + k2 + k3, correct = `${mult * bk}x + ${mult * pl}y`;
    return single(r, `${nm[0]}, ${nm[1]}, dan ${nm[2]} membeli buku tulis dan pulpen. ${nm[0]} membeli ${bk} buku tulis dan ${pl} pulpen. ${nm[1]} membeli ${k2} kali lipat dari masing-masing jumlah yang dibeli ${nm[0]}. ${nm[2]} membeli ${k3} kali lipat dari masing-masing jumlah yang dibeli ${nm[0]}.\nJika harga satu buku tulis x dan harga satu pulpen y, kalimat matematika untuk total harga yang dibayar ketiganya adalah ....`, correct, [`${(k2 + k3) * bk}x + ${(k2 + k3) * pl}y`, `${mult * bk}x + ${mult * pl + 1}y`, `${bk * k2 * k3}x + ${pl * k2 * k3}y`, `${bk + pl}x + ${mult}y`],
      `Total buku tulis = ${bk} + ${k2}×${bk} + ${k3}×${bk} = ${mult * bk}. Total pulpen = ${pl} + ${k2}×${pl} + ${k3}×${pl} = ${mult * pl}. Jadi total harga = ${correct}.`,
      { figure: { t: "cards", cards: [{ name: nm[0], lines: [`${bk} buku tulis`, `${pl} pulpen`], color: "#2563eb" }, { name: nm[1], lines: [`${k2} kali lipat dari ${nm[0]}`], color: "#0d9488" }, { name: nm[2], lines: [`${k3} kali lipat dari ${nm[0]}`], color: "#7c3aed" }] } });
  },
  13: r => { // rumus fungsi linear dari pasangan berurutan
    const m = pick(r, [1.8, 2, 2.5, 3, 4, 1.5]) * 1000, c = pick(r, [1, 2, 3, 4, 5, 6]) * 1000, xs = [5, 10, 20, 25];
    const pairs = xs.map(x => [x, m * x + c] as [number, number]);
    const f = (mm: number, cc: number) => `f(x) = ${dot(mm)}x + ${dot(cc)}`;
    return single(r, `Naura memilih paket kuota internet. Pilihan paket (kuota dalam GB, harga dalam rupiah) ditulis sebagai pasangan berurutan, misalnya (${pairs[0][0]}, ${dot(pairs[0][1])}) berarti ${pairs[0][0]} GB berharga ${rp(pairs[0][1])}. Jika x adalah kuota dalam GB, rumus fungsi f(x) harga paket adalah ....`, f(m, c), [f(m, c + 1000), f(m + 200, c), f(m - 200, c + 2000), f(c, m)],
      `Dari dua pasangan: laju = (${dot(pairs[1][1])} − ${dot(pairs[0][1])}) ÷ (${pairs[1][0]} − ${pairs[0][0]}) = ${dot(m)}. Konstanta = ${dot(pairs[0][1])} − ${dot(m)} × ${pairs[0][0]} = ${dot(c)}. Jadi ${f(m, c)}.`, { figure: { t: "cards", title: "Paket kuota", cards: [{ name: "Pilihan paket", lines: ["{" + pairs.map(p => `(${p[0]}, ${dot(p[1])})`).join(", ") + "}"], color: "#0d9488" }] } });
  },
  14: r => { // suku ke-n konfigurasi
    const n = int(r, 8, 15);
    return single(r, `Pagar rumah disusun dari batu bata berbentuk segitiga dan persegi panjang. Tingkat ke-1 memuat 1 segitiga dan 2 persegi panjang, tingkat ke-2 memuat 2 segitiga dan 3 persegi panjang, dan seterusnya seperti pada gambar.\nBerapa jumlah batu bata (segitiga dan persegi panjang) pada tingkat ke-${n}?`, `${2 * n + 1} batu bata`, [`${2 * n} batu bata`, `${n + 1} batu bata`, `${2 * n + 2} batu bata`, `${2 * n - 1} batu bata`], `Tingkat ke-n memuat n segitiga dan n + 1 persegi panjang, jadi 2n + 1 batu bata. Tingkat ke-${n}: 2(${n}) + 1 = ${2 * n + 1}.`, { figure: { t: "bricks", levels: 3 } });
  },
  15: r => { // pola kategori
    const L = int(r, 6, 11), tri = (L * (L + 1)) / 2, rect = tri + L, needT = 2 * tri, needR = 2 * rect;
    const sT = needT - pick(r, [10, 15, 20]), sR = needR - pick(r, [20, 24, 28, 32]);
    const addT = needT - sT, addR = needR - sR;
    const list = [
      { text: `Diperlukan tambahan ${addT + (r() < .5 ? 0 : 5)} batu bata segitiga.`, correct: false },
      { text: `Diperlukan tambahan ${addR} batu bata persegi panjang.`, correct: true },
      { text: `Diperlukan tambahan total ${addT + addR + (r() < .5 ? 3 : 0)} batu bata, baik segitiga maupun persegi panjang.`, correct: false },
    ];
    list[0] = r() < .5 ? { text: `Diperlukan tambahan ${addT} batu bata segitiga.`, correct: true } : list[0];
    list[2] = r() < .5 ? { text: `Diperlukan tambahan total ${addT + addR} batu bata, baik segitiga maupun persegi panjang.`, correct: true } : list[2];
    if (list[0].text.includes(String(addT)) && list[0].text.endsWith("segitiga.") && list[0].text === `Diperlukan tambahan ${addT} batu bata segitiga.`) list[0].correct = true;
    list.forEach(x => { const m = x.text.match(/tambahan (total )?(\d+)/); if (m) { const v = Number(m[2]); x.correct = m[1] ? v === addT + addR : x.text.includes("segitiga") ? v === addT : v === addR; } });
    return stmts(`Dua pagar identik masing-masing memiliki ${L} tingkat akan dibangun dengan pola pada gambar (tingkat n memuat n segitiga dan n + 1 persegi panjang). Persediaan hanya ${sT} batu bata segitiga dan ${sR} batu bata persegi panjang.\nTentukan Benar atau Salah pada setiap pernyataan.`, list, `Satu pagar: segitiga 1 + 2 + … + ${L} = ${tri}; persegi panjang (2 + 3 + … + ${L + 1}) = ${rect}. Dua pagar: ${needT} segitiga dan ${needR} persegi panjang. Kekurangan: ${addT} segitiga dan ${addR} persegi panjang, total ${addT + addR}.`, { figure: { t: "bricks", levels: 3 }, optionLabels: ["Benar", "Salah"] });
  },
  16: r => { // sudut berpelurus dengan variabel
    for (let k = 0; k < 200; k++) {
      const A = int(r, 5, 17) * 5 + 10, p = pick(r, [2, 3, 4, 5]), x = int(r, 10, 40), qv = 180 - A - p * x;
      if (qv < 0 || qv > 40 || A < 30 || A > 150) continue;
      return single(r, `Garis AB dan garis PQ berpotongan di titik Q seperti pada gambar. Besar sudut yang ditunjukkan ${A}° dan (${p}x + ${qv})°.\nNilai x yang tepat adalah ....`, `${x}°`, [`${x + 5}°`, `${x - 3}°`, `${Math.round((180 - A) / p)}°`, `${x + 12}°`], `Kedua sudut berpelurus, jumlahnya 180°. ${A} + ${p}x + ${qv} = 180 sehingga ${p}x = ${180 - A - qv} dan x = ${x}.`, { figure: { t: "angle", known: A, expr: `(${p}x + ${qv})°` } });
    }
    throw new Error("Soal 16");
  },
  17: r => { // jaring-jaring prisma
    const order = shuffle(r, [1, 2, 3]), left = r() < .5;
    const ask = left ? order[0] : order[2], ans = left ? order[2] : order[0];
    return single(r, `Perhatikan jaring-jaring prisma segitiga berikut. Tiga persegi panjang (sisi tegak) diberi nomor ${order.join(", ")} dari kiri ke kanan, sedangkan segitiga alas dan tutup diberi nomor 4 dan 5.\nJika dilipat menjadi prisma, rusuk tegak terluar sisi nomor ${ask} akan berhimpit dengan rusuk tegak sisi nomor ....`, String(ans), [String(order[1]), "4", "5"], `Tiga sisi tegak tersusun berjajar. Saat dilipat menjadi prisma segitiga, dua sisi tegak yang berada di ujung (${order[0]} dan ${order[2]}) bertemu dan rusuk terluarnya berhimpit. Sisi tengah (${order[1]}) sudah berbatasan langsung dengan keduanya, dan nomor 4 serta 5 adalah segitiga alas dan tutup.`, { figure: { t: "net", order } });
  },
  18: r => { // segitiga dan dua garis sejajar
    for (let k = 0; k < 100; k++) {
      const a = int(r, 3, 12) * 5 + 20, b = int(r, 3, 12) * 5 + 20, c = 180 - a - b;
      if (c < 25 || c > 100) continue;
      return single(r, `Garis l dan garis m sejajar. Sebuah segitiga berada di antara kedua garis dengan satu sisinya terletak pada garis m dan satu titik sudutnya pada garis l. Dua sudut luar segitiga terhadap garis l ditunjukkan ${a}° dan ${b}°.\nBerapa besar sudut segitiga di titik sudut yang berada pada garis l (sudut x)?`, `${c}°`, [`${a + b}°`, `${180 - a}°`, `${180 - b}°`, `${Math.abs(a - b)}°`, `${c + 10}°`, `${c + 15}°`, `${c - 10}°`], `Karena l sejajar m, sudut luar ${a}° dan ${b}° sama besar dengan sudut dalam segitiga di alasnya (sudut dalam berseberangan). Sudut x = 180° − ${a}° − ${b}° = ${c}°.`, { figure: { t: "parallel", a, b } });
    }
    throw new Error("Soal 18");
  },
  19: r => { // Pythagoras: pagar tangga
    const tr = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]] as [number, number, number][]), u = pick(r, [30, 25, 20]) / (tr[0] === 3 ? 30 : tr[0] === 6 ? 30 : 30), kk = int(r, 1, 3);
    void u; void kk;
    const mult = pick(r, [30, 40, 50]), base = tr[0] * mult, steps = (tr[1] * mult) / 25;
    if (!Number.isInteger(steps)) return GEN[19](r);
    const h = tr[1] * mult, hyp = tr[2] * mult, extra = pick(r, [0.5, 0.6, 0.8]), need = hyp / 100 + extra;
    const lens = shuffle(r, [need + pick(r, [0.2, 0.3, 0.1]), need - pick(r, [0.4, 0.5, 0.3]), need + pick(r, [1.2, 1.5]), need + pick(r, [2.2, 2.5])]).map(x => Number(x.toFixed(2)));
    const best = Math.min(...lens.filter(x => x >= need));
    const mats = shuffle(r, ["kayu jati", "kayu meranti", "besi", "aluminium"]);
    return single(r, `Pak Anton memasang pagar tangga di samping tangga yang berjarak mendatar ${dot(base)} cm dengan tinggi seluruh tangga ${steps} anak tangga, tiap anak tangga setinggi 25 cm. Panjang pagar sama dengan panjang lereng tangga ditambah ${dec(extra * 100, 0)} cm. Tersedia empat bahan: ${mats.map((m, i) => `pagar ${m} ${dec(lens[i], 2)} m`).join("; ")}.\nBahan apa yang harus dipilih agar cukup dan sisanya paling sedikit?`, `Pagar ${mats[lens.indexOf(best)]}`, mats.filter((_, i) => lens[i] !== best).map(m => `Pagar ${m}`),
      `Tinggi tangga = ${steps} × 25 = ${h} cm. Panjang lereng = √(${base}² + ${h}²) = ${hyp} cm. Kebutuhan pagar = ${hyp} + ${extra * 100} = ${dec(need * 100, 0)} cm = ${dec(need, 2)} m. Bahan yang cukup dengan sisa terkecil adalah ${dec(best, 2)} m (${mats[lens.indexOf(best)]}).`, { figure: { t: "stairs", base: `${dot(base)} cm`, steps, stepH: "25 cm" } });
  },
  20: r => { // translasi
    for (let k = 0; k < 200; k++) {
      const P = [[int(r, -8, -3), int(r, 3, 8)], [0, 0], [0, 0]] as [number, number][]; P[1] = [P[0][0] + int(r, 2, 4), P[0][1] - int(r, 3, 5)]; P[2] = [P[0][0] + int(r, 4, 7), P[0][1] - int(r, 0, 2)];
      const v: [number, number] = [int(r, 5, 9), -int(r, 2, 6)], Q = P.map(p => [p[0] + v[0], p[1] + v[1]] as [number, number]);
      if (Q.some(q => Math.abs(q[0]) > 10 || Math.abs(q[1]) > 10)) continue;
      const fmt = (a: number, b: number) => `(${String(a).replace("-", "−")}, ${String(b).replace("-", "−")})`;
      return single(r, `Perhatikan dua segitiga kongruen pada bidang koordinat. Segitiga PQR akan digeser (ditranslasikan) sehingga bayangannya tepat menutupi segitiga KLM.\nTranslasi T yang digunakan adalah ....`, `T = ${fmt(v[0], v[1])}`, [`T = ${fmt(v[1], v[0])}`, `T = ${fmt(-v[0], -v[1])}`, `T = ${fmt(v[0], -v[1])}`, `T = ${fmt(-v[0], v[1])}`, `T = ${fmt(v[0] + 1, v[1])}`, `T = ${fmt(v[0], v[1] - 1)}`], `Bandingkan satu titik yang bersesuaian: P${fmt(P[0][0], P[0][1])} menjadi K${fmt(Q[0][0], Q[0][1])}. Translasi = (${Q[0][0]} − (${P[0][0]}), ${Q[0][1]} − (${P[0][1]})) = ${fmt(v[0], v[1])}. Titik lain juga bergeser dengan vektor yang sama.`, { figure: { t: "tri2", p: P, q: Q, range: [-10, 10], names: ["PQR", "KLM"] } });
    }
    throw new Error("Soal 20");
  },
  21: r => { // juring
    for (let k = 0; k < 200; k++) {
      const a = pick(r, [30, 45, 60, 72, 90, 120, 135]), b = 90, c = pick(r, [30, 36, 40, 45, 60, 72]);
      if (a === b || a === c || b === c || a + b + c > 330) continue;
      const rel = [{ t: "B", u: "A", v: b / a }, { t: "A", u: "C", v: a / c }, { t: "B", u: "C", v: b / c }, { t: "A", u: "B", v: a / b }, { t: "C", u: "B", v: c / b }, { t: "C", u: "A", v: c / a }].filter(x => Number.isInteger(x.v * 2) || Number.isInteger(1 / x.v * 2));
      const f = (v: number) => (v === 2 ? "dua kali" : v === 3 ? "tiga kali" : v === 1.5 ? "satu setengah kali" : v === 0.5 ? "setengah" : v === 4 ? "empat kali" : v === 1 / 3 ? "sepertiga" : v === 0.25 ? "seperempat" : "");
      const cand = rel.filter(x => f(x.v)); if (cand.length < 1) continue;
      const good = cand[0], wrongs: string[] = [];
      for (const x of shuffle(r, cand.slice(1))) wrongs.push(`Luas juring ${x.t} ${f(x.v)} dari luas juring ${x.u}`);
      const lies = [{ t: "B", u: "A", v: b / a * 2 }, { t: "A", u: "C", v: a / c + 1 }, { t: "C", u: "B", v: c / b * 3 }, { t: "B", u: "C", v: b / c + 2 }].filter(x => f(x.v));
      for (const x of lies) wrongs.push(`Luas juring ${x.t} ${f(x.v)} dari luas juring ${x.u}`);
      const corr = `Luas juring ${good.t} ${f(good.v)} dari luas juring ${good.u}`;
      const w = [...new Set(wrongs)].filter(s => s !== corr && !cand.some(x => `Luas juring ${x.t} ${f(x.v)} dari luas juring ${x.u}` === s));
      if (w.length < 3) continue;
      return single(r, `Perhatikan juring A, B, dan C pada lingkaran berikut. Sudut pusat juring A ${a}°, juring B siku-siku (90°), dan juring C ${c}°.\nManakah pernyataan yang benar tentang luas juring A, B, dan C?`, corr, w, `Luas juring sebanding dengan sudut pusatnya. A = ${a}°, B = 90°, C = ${c}°. Maka ${corr.toLowerCase()} karena ${good.t === "A" ? a : good.t === "B" ? b : c}° : ${good.u === "A" ? a : good.u === "B" ? b : c}° = ${dec(good.v, 2)}.`, { figure: { t: "sectors", items: [{ label: "A", deg: a, show: true, color: "#d6a46a" }, { label: "B", deg: b, show: true, color: "#3b82f6" }, { label: "C", deg: c, show: true, color: "#c3cfa8" }] } });
    }
    throw new Error("Soal 21");
  },
  22: r => { // kesebangunan persegi panjang
    for (let k = 0; k < 200; k++) {
      const s = pick(r, [2, 3, 4, 5]), w2 = int(r, 3, 8), h2 = w2 + int(r, 2, 8), w1 = w2 * s, h1 = h2 * s, area = w1 * h1;
      return single(r, `Perhatikan dua persegi panjang yang sebangun. Persegi panjang besar memiliki lebar ${w1} cm dan luas ${dot(area)} cm². Persegi panjang kecil memiliki lebar ${w2} cm.\nBerapakah keliling persegi panjang yang lebih kecil?`, `${dot(2 * (w2 + h2))} cm`, [`${dot(2 * (w1 + h1))} cm`, `${dot(w2 + h2)} cm`, `${dot(2 * (w2 + h1))} cm`, `${dot(2 * (w2 + h2) + 2)} cm`], `Sisi panjang besar = ${dot(area)} ÷ ${w1} = ${h1} cm. Skala = ${w1} : ${w2} = ${s} : 1. Sisi panjang kecil = ${h1} ÷ ${s} = ${h2} cm. Keliling kecil = 2 × (${w2} + ${h2}) = ${2 * (w2 + h2)} cm.`, { figure: { t: "rects", big: { w: w1, h: h1, wl: `${w1} cm`, hl: "?" }, small: { w: w2, h: h2, wl: `${w2} cm`, hl: "?" } } });
    }
    throw new Error("Soal 22");
  },
  23: r => { // volume tangki, MCMA
    for (let k = 0; k < 400; k++) {
      const l = pick(r, [8, 6, 10, 12]), w = pick(r, [20, 22, 25, 24]), h = pick(r, [8, 10, 12, 5]); // dm
      const vol = l * w * h; // dm3 = liter
      const bottles = int(r, 100, Math.min(500, Math.floor(vol / 2) - 50)), bLit = pick(r, [2, 1, 1.5]);
      const rem = vol - bottles * bLit, jer = Math.floor(rem / 5), left = rem - jer * 5;
      if (rem <= 0 || jer < 30) continue;
      const items = [
        { text: "Jumlah kemasan botol lebih banyak daripada jeriken.", ok: bottles > jer },
        { text: `Total botol dan jeriken yang terisi adalah ${bottles + jer}.`, ok: true },
        { text: `Sisa minyak di tangki cukup untuk mengisi 1 botol (${bLit} liter).`, ok: left >= bLit },
        { text: `Banyak jeriken yang terisi minyak adalah ${jer + (r() < .5 ? 20 : 0)}.`, ok: false },
      ];
      items[3].ok = Number(items[3].text.match(/adalah (\d+)/)![1]) === jer;
      const nOk = items.filter(x => x.ok).length; if (nOk < 1 || nOk > 3) continue;
      return multi(r, `Sebuah tangki berbentuk balok berukuran ${l} dm × ${dec(w / 10, 1)} m × ${dec(h / 10, 1)} m berisi penuh minyak. Minyak dikemas ke ${bottles} botol berukuran ${dec(bLit, 1)} liter, lalu sisanya ke jeriken berukuran 5 liter sampai penuh.\nPilih semua pernyataan yang benar.`, items, `Volume tangki = ${dec(l / 10, 1)} m × ${dec(w / 10, 1)} m × ${dec(h / 10, 1)} m = ${dec(vol / 1000, 3)} m³ = ${dot(vol)} liter. Botol memakai ${dec(bottles * bLit, 1)} liter, sisa ${dec(rem, 1)} liter. Jeriken terisi = ⌊${dec(rem, 1)} ÷ 5⌋ = ${jer}, sisa ${dec(left, 1)} liter. Botol ${bottles}, jeriken ${jer}, total ${bottles + jer}.`, { figure: { t: "tank", title: "Tangki minyak", l: `${l} dm`, w: `${dec(w / 10, 1)} m`, h: `${dec(h / 10, 1)} m`, color: "#374151" } });
    }
    throw new Error("Soal 23");
  },
  24: r => { // evaluasi: mungkin / tidak mungkin (volume)
    for (let k = 0; k < 400; k++) {
      const dA = [pick(r, [6, 8]), pick(r, [20, 22, 25]), pick(r, [8, 10])], dB = [pick(r, [8, 6, 10]), pick(r, [22, 20, 25]), pick(r, [10, 12])];
      const va = dA[0] * dA[1] * dA[2] / 10, vb = dB[0] * dB[1] * dB[2] / 10; // dm × (m×10) × (m×10) ÷ 10 = liter
      if (!Number.isInteger(va) || !Number.isInteger(vb)) continue;
      const SU = 30, AN = 25; // jeriken Bu Susi 30 liter, Pak Angga 25 liter
      // Bu Susi membawa a jeriken A dan b jeriken B; Pak Angga membawa sisanya (harus bulat)
      const susi = (a: number, b: number) => a * SU <= va && b * SU <= vb && (va - a * SU) % AN === 0 && (vb - b * SU) % AN === 0;
      const angga = (a: number, b: number) => a * AN <= va && b * AN <= vb && (va - a * AN) % SU === 0 && (vb - b * AN) % SU === 0;
      const pairs: [number, number][] = [];
      for (let a = 1; a <= Math.floor(va / SU); a++) for (let b = 1; b <= Math.floor(vb / SU); b++) if (susi(a, b)) pairs.push([a, b]);
      if (pairs.length < 2) continue;
      const g = pick(r, pairs), ga: [number, number] = [int(r, 5, Math.floor(va / AN)), int(r, 5, Math.floor(vb / AN))];
      const p2: [number, number] = [g[0] + int(r, 1, 3), g[1] + int(r, 1, 2)];
      const items = [
        { text: `Bu Susi membawa ${g[0]} jeriken minyak jenis A dan ${g[1]} jeriken minyak jenis B.`, correct: susi(g[0], g[1]) },
        { text: `Pak Angga membawa ${ga[0]} jeriken minyak jenis A dan ${ga[1]} jeriken minyak jenis B.`, correct: angga(ga[0], ga[1]) },
        { text: `Bu Susi membawa ${p2[0]} jeriken minyak jenis A dan ${p2[1]} jeriken minyak jenis B.`, correct: susi(p2[0], p2[1]) },
      ];
      if (items.every(x => x.correct) || items.every(x => !x.correct)) continue;
      return stmts(`Tangki A berukuran ${dA[0]} dm × ${dec(dA[1] / 10, 1)} m × ${dec(dA[2] / 10, 1)} m dan tangki B berukuran ${dB[0]} dm × ${dec(dB[1] / 10, 1)} m × ${dec(dB[2] / 10, 1)} m, keduanya penuh minyak. Pak Angga membawa jeriken 25 liter dan Bu Susi membawa jeriken 30 liter. Seluruh minyak di kedua tangki dibeli keduanya sampai habis, dan semua jeriken terisi penuh.\nTentukan apakah pernyataan berikut Mungkin atau Tidak mungkin.`, items,
        `Volume A = ${dot(va)} liter dan B = ${dot(vb)} liter (1 dm³ = 1 liter). Sebuah pernyataan mungkin jika sisa minyak tiap jenis dapat dibagi habis oleh jeriken orang lainnya (25 liter untuk Pak Angga, 30 liter untuk Bu Susi).`, { figure: { t: "tank2", tanks: [{ title: "Tangki A", l: `${dA[0]} dm`, w: `${dec(dA[1] / 10, 1)} m`, h: `${dec(dA[2] / 10, 1)} m`, color: "#1f2937" }, { title: "Tangki B", l: `${dB[0]} dm`, w: `${dec(dB[1] / 10, 1)} m`, h: `${dec(dB[2] / 10, 1)} m`, color: "#475569" }] }, optionLabels: ["Mungkin", "Tidak mungkin"] });
    }
    throw new Error("Soal 24");
  },
  25: r => { // diagram garis (pilihan bergambar)
    const yrs = ["2018", "2019", "2020", "2021", "2022", "2023", "2024"], k = Array.from({ length: 7 }, (_, i) => Number((3.6 - i * 0.17 + (r() - .5) * .04).toFixed(2))), kl = Array.from({ length: 7 }, () => Number((2.8 + r() * .12).toFixed(2)));
    const target = r() < .5 ? "karet" : "kelapa", vals = target === "karet" ? k : kl, other = target === "karet" ? kl : k;
    const fig = (v: number[], ymin: number, ymax: number, step: number): TkaFigure => ({ t: "line", title: "Data produksi 2018-2024", labels: yrs, values: v, ymin, ymax, step, unit: "juta ton", small: true });
    const lo = Math.floor(Math.min(...vals) * 10) / 10 - 0.1, hi = Math.ceil(Math.max(...vals) * 10) / 10 + 0.1;
    const stp = (a: number, b: number) => Math.max(0.1, Math.ceil(((b - a) / 5) * 10) / 10), oLo = Number((Math.floor(Math.min(...other) * 10) / 10 - 0.1).toFixed(1)), oHi = Number((Math.ceil(Math.max(...other) * 10) / 10 + 0.1).toFixed(1)), L1 = Number(lo.toFixed(1)), H1 = Number(hi.toFixed(1));
    const good = fig(vals, L1, H1, stp(L1, H1)), rev = fig([...vals].reverse(), L1, H1, stp(L1, H1)), oth = fig(other, oLo, oHi, stp(oLo, oHi)), shifted = fig(vals.map((x, i) => (i % 2 ? x + 0.15 : x - 0.1)), L1, Number((hi + 0.2).toFixed(1)), stp(L1, hi + 0.2));
    const order = shuffle(r, [0, 1, 2, 3]), figs = [good, rev, oth, shifted];
    return { prompt: `Tabel menunjukkan produksi karet dan kelapa di Indonesia tahun 2018-2024 (juta ton).\nDiagram garis manakah yang menyajikan data produksi ${target} dengan benar?`, options: ["A", "B", "C", "D"], answer: order.indexOf(0), optionFigures: order.map(i => figs[i]), format: "single",
      explanation: `Baca nilai ${target} tiap tahun dari tabel: ${yrs.map((y, i) => `${y} = ${dec(vals[i])}`).join(", ")}. Titik pada diagram yang benar mengikuti urutan tahun dari kiri ke kanan dan memakai nilai ${target}, bukan komoditas lain atau urutan terbalik.`, figure: { t: "table", head: ["Tahun", "Karet", "Kelapa"], rows: yrs.map((y, i) => [y, dec(k[i]), dec(kl[i])]) } };
  },
  26: r => { // modus
    for (let t = 0; t < 200; t++) {
      const base = [22, 20, 18, 16, 14, 12, 10], vals = Array.from({ length: 12 }, () => pick(r, base));
      const cnt = new Map<number, number>(); vals.forEach(v => cnt.set(v, (cnt.get(v) ?? 0) + 1));
      const mx = Math.max(...cnt.values()), modes = [...cnt.entries()].filter(e => e[1] === mx);
      if (modes.length !== 1 || mx < 3) continue;
      const m = modes[0][0], opt = [m, ...base.filter(b => b !== m)].slice(0, 4).map(x => `${x} jam`);
      return single(r, `Diagram batang menunjukkan durasi bermain game online seorang anak selama 12 minggu. Dalam 12 minggu itu, durasi bermain yang paling sering terjadi setiap minggunya adalah ....`, `${m} jam`, opt.slice(1), `Modus adalah nilai yang paling sering muncul. Hitung kemunculan: ${[...cnt.entries()].sort((a, b) => b[1] - a[1]).map(e => `${e[0]} jam muncul ${e[1]} kali`).join(", ")}. Modus = ${m} jam.`, { figure: { t: "bars", title: "Durasi bermain tiap minggu (jam)", labels: vals.map((_, i) => `M${i + 1}`), values: vals, unit: "jam" } });
    }
    throw new Error("Soal 26");
  },
  27: r => { // mean
    for (let t = 0; t < 200; t++) {
      const n = pick(r, [5, 8, 10]), a = int(r, 65, 80), score = [a, a + 5, a + 10, a + 15, a + 20], freq: number[] = [];
      let left = n; for (let i = 0; i < 4; i++) { const f = int(r, 0, Math.max(0, left - (4 - i))); freq.push(f); left -= f; } freq.push(left);
      if (freq.some(f => f < 0) || freq.filter(f => f > 0).length < 3) continue;
      const sum = score.reduce((s, x, i) => s + x * freq[i], 0);
      if (sum % n !== 0) continue; const mean = sum / n;
      return single(r, `Tabel menunjukkan nilai ulangan matematika ${n} siswa. Rata-rata (mean) nilai ${n} siswa tersebut adalah ....`, String(mean), [String(mean + 2), String(mean - 3), String(score[2]), String(mean + 5)], `Jumlah nilai = ${score.map((x, i) => `${x}×${freq[i]}`).join(" + ")} = ${sum}. Rata-rata = ${sum} ÷ ${n} = ${mean}.`, { figure: { t: "table", head: ["Nilai", "Banyak siswa"], rows: score.map((x, i) => [String(x), String(freq[i])]).filter((_, i) => freq[i] > 0) } });
    }
    throw new Error("Soal 27");
  },
  28: r => { // peluang kejadian tunggal
    const a = int(r, 6, 10), b = int(r, 9, 14), N = a + b, ta = int(r, 1, 2), tb = int(r, 1, 3), k = ta + tb, den = N - k, num = a - ta;
    const nm = pick(r, [["Saka", "Kirana"], ["Rubi", "Safir"], ["Merah", "Biru"]]);
    return single(r, `Satu paket terdiri dari ${N} kotak misteri. Isinya ${a} figur ${nm[0]} dan ${b} figur ${nm[1]}. Riana mengambil ${k} kotak secara acak dan mendapatkan ${ta} ${nm[0]} dan ${tb} ${nm[1]}. Kemudian Santi mengambil 1 kotak.\nBerapakah peluang Santi mendapatkan ${nm[0]}?`, frac(num, den), [frac(a, N), frac(a, den), frac(num, N), frac(num + 1, den), frac(num, den + 1), frac(num + 2, den)], `Setelah Riana mengambil, tersisa ${N} − ${k} = ${den} kotak. Figur ${nm[0]} tersisa ${a} − ${ta} = ${num}. Peluang = ${num}/${den}${gcd(num, den) > 1 ? ` = ${frac(num, den)}` : ""}.`, { figure: { t: "dots", groups: [{ label: `${nm[0]}: ${a} buah`, n: a, color: "#16a34a" }, { label: `${nm[1]}: ${b} buah`, n: b, color: "#db2777" }] } });
  },
  29: r => { // peluang sederhana tabel
    for (let t = 0; t < 200; t++) {
      const D = pick(r, [18, 21, 28]), w = pick(r, [10, 7, 14]), ages = [2, 4, 6, 8].map(x => x + (D === 21 ? 1 : 0) * 0), cnt = ages.map(() => int(r, 10, 40) );
      const cutoff = D - w, ok = ages.filter(a => a >= cutoff); if (ok.length < 1 || ok.length > 3) continue;
      const num = ages.reduce((s, a, i) => s + (a >= cutoff ? cnt[i] : 0), 0), den = cnt.reduce((s, x) => s + x, 0);
      if (gcd(num, den) === den || num === 0) continue;
      return single(r, `Telur puyuh menetas setelah ${D} hari di mesin penetas. Tabel menunjukkan usia dan banyak telur saat ini. Satu telur dipilih acak.\nBerapa peluang telur itu akan menetas dalam ${w} hari ke depan?`, frac(num, den), [frac(den - num, den), frac(num + 1, den), frac(num, den + 5), frac(cnt[0], den)], `Telur menetas dalam ${w} hari jika usianya sudah minimal ${D} − ${w} = ${cutoff} hari: yaitu usia ${ok.join(", ")} hari dengan ${num} telur. Peluang = ${num}/${den}${gcd(num, den) > 1 ? ` = ${frac(num, den)}` : ""}.`, { figure: { t: "table", title: `Usia telur di dalam mesin (menetas pada hari ke-${D})`, head: ["Usia telur (hari)", "Banyak telur"], rows: ages.map((a, i) => [String(a), String(cnt[i])]) } });
    }
    throw new Error("Soal 29");
  },
  30: r => { // pengambilan tanpa pengembalian, MCMA
    for (let t = 0; t < 400; t++) {
      const k = int(r, 2, 4), pn = int(r, 2, 4) * 1, pd = pn + int(r, 2, 4) * 1;
      if (gcd(pn, pd) !== 1) continue;
      const c1 = pn * k, T = pd * k, ab = T - c1, taken = 3, init = T + taken;
      if (T < 14 || T > 40 || ab < c1 + 2) continue;
      const wrongC = c1 + pick(r, [1, 2, -1]), wrongInit = init + pick(r, [-1, 1, 2]), wrongAB = ab + pick(r, [1, 2, -2]);
      const tr = [r() < .6, r() < .6, r() < .6];
      const items = [
        { text: `Kertas berkode C yang tersisa ada ${tr[0] ? c1 : wrongC} lembar.`, ok: tr[0] },
        { text: `Jumlah kertas mula-mula adalah ${tr[1] ? init : wrongInit} lembar.`, ok: tr[1] },
        { text: `Kertas berkode A dan B yang tersisa berjumlah ${tr[2] ? ab : wrongAB} lembar.`, ok: tr[2] },
        { text: "Kertas berkode B yang tersisa lebih sedikit daripada kertas berkode C.", ok: false },
      ];
      const nOk = items.filter(x => x.ok).length; if (nOk < 1 || nOk > 3) continue;
      return multi(r, `Seorang guru memasukkan kertas soal berkode A, B, dan C ke dalam kotak. Guru mengambil ${taken} kertas tanpa mengembalikannya. Setelah pengambilan, kertas yang tersisa ${T} lembar dan jumlah kertas berkode B lebih banyak daripada kertas berkode C. Jika diambil satu kertas secara acak dari kotak, peluang terambilnya kertas berkode C adalah ${frac(pn, pd)}.\nPilih semua pernyataan yang benar.`, items,
        `Peluang C = ${frac(pn, pd)} dari ${T} kertas, jadi kertas C tersisa = ${T} × ${pn}/${pd} = ${c1} lembar. Kertas A dan B tersisa = ${T} − ${c1} = ${ab} lembar. Jumlah mula-mula = ${T} + ${taken} = ${init} lembar. Karena B lebih banyak daripada C, pernyataan terakhir salah.`, { figure: { t: "dots", groups: [{ label: `Kertas yang tersisa di kotak setelah pengambilan: ${T} lembar`, n: T, color: "#94a3b8" }] } });
    }
    throw new Error("Soal 30");
  },
};
void L4;

/** Membuat satu paket 30 soal untuk periode 10 hari yang memuat tanggal tersebut. */
export function tkaPackage(date: string): TkaQuestion[] {
  const p = periodIndex(date), out: TkaQuestion[] = [];
  for (let no = 1; no <= TKA_COUNT; no++) {
    let q: TkaQuestion | null = null;
    for (let attempt = 0; attempt < 30 && !q; attempt++) { try { q = GEN[no](rng(p * 100003 + no * 7919 + 13 + attempt * 1000003)); } catch { q = null; } }
    if (!q) throw new Error(`Soal ${no} gagal dibuat untuk periode ${p}`);
    out.push({ ...q, no, indicator: IND[no] });
  }
  return out;
}
