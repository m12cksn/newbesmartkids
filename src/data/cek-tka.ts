/** Cek Kesiapan TKA (gratis, tanpa akun): 10 soal orisinal, satu soal untuk satu materi.
 *  `national` = persen siswa yang benar secara nasional untuk indikator resmi yang setara (Pusmendik, daya serap TKA SMP Matematika 2025/2026).
 *  Angka itu milik soal resmi, bukan milik soal latihan di sini. */
export type CekScene = "tables" | "tank" | "pizza" | "marbles";
type Base = { id: string; topic: string; prompt: string; scene?: CekScene; steps: string[]; national: number };
export type CekQuestion =
  | (Base & { kind: "single"; options: string[]; answer: number })
  | (Base & { kind: "multiple"; options: string[]; answers: number[] })
  | (Base & { kind: "statements"; statements: { text: string; correct: boolean }[] });

export const cekQuestions: CekQuestion[] = [
  { id: "persen", topic: "Persen", kind: "single", national: 32.2,
    prompt: "Harga sepatu Rp200.000 naik 20%. Minggu berikutnya sepatu itu didiskon 20%. Berapa harganya sekarang?",
    options: ["Rp200.000", "Rp192.000", "Rp196.000", "Rp160.000"], answer: 1,
    steps: ["Naik 20%: 20% dari 200.000 = 40.000, jadi 240.000.", "Diskon 20% dihitung dari harga baru: 20% dari 240.000 = 48.000.", "240.000 − 48.000 = Rp192.000. Harganya tidak kembali ke awal."] },
  { id: "spldv", topic: "Dua persamaan (SPLDV)", kind: "single", national: 45.04,
    prompt: "3 roti dan 2 susu harganya Rp23.000. 1 roti dan 2 susu harganya Rp13.000. Berapa harga 1 susu?",
    options: ["Rp4.000", "Rp4.600", "Rp5.000", "Rp8.000"], answer: 0,
    steps: ["Susunya sama-sama 2, jadi selisih harganya hanya dari roti.", "2 roti = 23.000 − 13.000 = 10.000, jadi 1 roti = 5.000.", "2 susu = 13.000 − 5.000 = 8.000, jadi 1 susu = Rp4.000."] },
  { id: "volume", topic: "Volume bangun ruang", kind: "single", national: 34.81, scene: "tank",
    prompt: "Akuarium ini diisi air sampai tiga perempat penuh. Berapa liter airnya? (1 liter = 1.000 cm³)",
    options: ["30 liter", "120 liter", "90 liter", "900 liter"], answer: 2,
    steps: ["Volume penuh: 60 × 40 × 50 = 120.000 cm³.", "120.000 ÷ 1.000 = 120 liter.", "Tiga perempatnya: 120 ÷ 4 × 3 = 90 liter."] },
  { id: "pangkat", topic: "Pangkat", kind: "single", national: 34.09,
    prompt: "Bentuk sederhana dari (5⁶ × 5⁻²) : 5³ adalah …",
    options: ["5⁷", "5⁵", "5⁻¹⁵", "5¹"], answer: 3,
    steps: ["Perkalian: pangkat dijumlah. 6 + (−2) = 4, jadi 5⁴.", "Pembagian: pangkat dikurangi. 4 − 3 = 1.", "Hasilnya 5¹ = 5."] },
  { id: "grafik", topic: "Fungsi linear", kind: "statements", national: 38.66,
    prompt: "Ongkos kirim terdiri dari biaya tetap Rp8.000, lalu ditambah Rp2.000 untuk setiap kilometer. Benar atau salah?",
    statements: [
      { text: "Ongkos kirim untuk 5 km adalah Rp18.000.", correct: true },
      { text: "Ongkos kirim untuk 10 km adalah dua kali ongkos untuk 5 km.", correct: false },
      { text: "Uang Rp30.000 cukup untuk mengirim sejauh 11 km.", correct: true },
    ],
    steps: ["5 km: 8.000 + 5 × 2.000 = 18.000. Benar.", "10 km: 8.000 + 10 × 2.000 = 28.000, bukan 36.000. Biaya tetap hanya dibayar sekali. Salah.", "11 km: 8.000 + 11 × 2.000 = 30.000, pas. Benar."] },
  { id: "pola", topic: "Pola bilangan", kind: "single", national: 41.89, scene: "tables",
    prompt: "Meja disambung memanjang seperti gambar. Kalau ada 10 meja, berapa kursi yang muat?",
    options: ["60 kursi", "46 kursi", "42 kursi", "40 kursi"], answer: 2,
    steps: ["1 meja 6 kursi, 2 meja 10 kursi, 3 meja 14 kursi. Selalu bertambah 4.", "Setiap meja punya 4 kursi di atas dan bawah, ditambah 2 kursi di ujung.", "10 meja: 10 × 4 + 2 = 42 kursi."] },
  { id: "negatif", topic: "Bilangan negatif", kind: "single", national: 37.65,
    prompt: "Suhu lemari beku −18°C. Setelah listrik padam, suhunya naik 3 derajat setiap 10 menit. Berapa suhunya setelah 40 menit?",
    options: ["−30°C", "−6°C", "−15°C", "6°C"], answer: 1,
    steps: ["40 menit = 4 kali 10 menit.", "Naiknya 4 × 3 = 12 derajat.", "−18 + 12 = −6, jadi suhunya −6°C."] },
  { id: "juring", topic: "Luas juring lingkaran", kind: "single", national: 35.23, scene: "pizza",
    prompt: "Potongan pizza ini bersudut 90° dan jari-jarinya 14 cm. Berapa luasnya? (π = 22/7)",
    options: ["154 cm²", "22 cm²", "308 cm²", "616 cm²"], answer: 0,
    steps: ["Luas pizza utuh: 22/7 × 14 × 14 = 616 cm².", "Sudut 90° adalah seperempat dari 360°.", "616 ÷ 4 = 154 cm²."] },
  { id: "modus", topic: "Modus dan rata-rata", kind: "statements", national: 33.69,
    prompt: "Nilai 7 kali ulangan Dita: 6, 9, 7, 9, 5, 9, 4. Benar atau salah?",
    statements: [
      { text: "Modusnya adalah 7.", correct: false },
      { text: "Rata-ratanya adalah 7.", correct: true },
      { text: "Kalau ulangan ke-8 nilainya 7, rata-ratanya tidak berubah.", correct: true },
    ],
    steps: ["Modus = nilai yang paling sering muncul, yaitu 9 (tiga kali). Salah.", "Jumlahnya 49. 49 ÷ 7 = 7. Benar.", "Jumlahnya jadi 56. 56 ÷ 8 = 7, tetap sama. Benar."] },
  { id: "peluang", topic: "Peluang", kind: "multiple", national: 47.63, scene: "marbles",
    prompt: "Di kotak ada 5 kelereng merah, 3 biru, dan 2 hijau. Satu kelereng merah diambil dan tidak dikembalikan. Untuk pengambilan berikutnya, mana yang benar? Pilih semua yang benar.",
    options: ["Peluang merah 4/9", "Peluang biru 3/10", "Peluang hijau 2/9", "Peluang merah tetap 1/2"], answers: [0, 2],
    steps: ["Semula ada 10 kelereng. Setelah satu merah diambil, sisanya 9: 4 merah, 3 biru, 2 hijau.", "Peluang merah 4/9 dan hijau 2/9. Dua ini benar.", "Peluang biru 3/9, bukan 3/10, karena jumlah kelerengnya sudah berkurang."] },
];

export type CekAnswer = number | number[] | (boolean | undefined)[] | undefined;
export function isAnswered(q: CekQuestion, a: CekAnswer): boolean {
  if (q.kind === "single") return typeof a === "number";
  if (q.kind === "multiple") return Array.isArray(a) && a.length > 0;
  return Array.isArray(a) && q.statements.every((_, i) => typeof a[i] === "boolean");
}
export function isRight(q: CekQuestion, a: CekAnswer): boolean {
  if (!isAnswered(q, a)) return false;
  if (q.kind === "single") return a === q.answer;
  if (q.kind === "multiple") { const picked = a as number[]; return picked.length === q.answers.length && q.answers.every(n => picked.includes(n)); }
  return q.statements.every((s, i) => (a as boolean[])[i] === s.correct);
}
