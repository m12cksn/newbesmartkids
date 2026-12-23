/** Cek Kesiapan TKA (gratis, tanpa akun): 10 soal orisinal, satu soal untuk satu materi.
 *  Susunan (bacaan, gambar, cara menjawab) mengikuti model soal TKA SMP; cerita, angka, dan gambar buatan sendiri.
 *  `national` = persen siswa yang benar secara nasional untuk indikator resmi yang setara (Pusmendik, daya serap TKA SMP Matematika 2025/2026).
 *  Angka itu milik soal resmi, bukan milik soal latihan di sini. */
export type CekScene = "apps" | "cakes" | "tank" | "power" | "rent" | "tables" | "freezer" | "sectors" | "reading" | "boxes";
export type CekElement = "Bilangan" | "Aljabar" | "Geometri" | "Data dan Peluang";
type Base = { id: string; topic: string; element: CekElement; title?: string; story?: string; prompt: string; scene: CekScene; steps: string[]; national: number };
export type CekQuestion =
  | (Base & { kind: "single"; options: string[]; answer: number })
  | (Base & { kind: "multiple"; options: string[]; answers: number[] })
  | (Base & { kind: "statements"; statements: { text: string; correct: boolean }[] });

export const cekQuestions: CekQuestion[] = [
  { id: "persen", topic: "Persen", element: "Bilangan", kind: "multiple", national: 32.2, scene: "apps",
    title: "Aplikasi Musik", story: "Empat aplikasi musik mengadakan promo. Setelah promo, jumlah penggunanya naik seperti pada gambar.",
    prompt: "Aplikasi mana yang sekarang punya lebih dari 3,2 juta pengguna?",
    options: ["Nada", "Irama", "Melodi", "Dendang"], answers: [1, 3],
    steps: ["Nada: 50% dari 2 juta = 1 juta, jadi 3 juta.", "Irama: 10% dari 3 juta = 0,3 juta, jadi 3,3 juta. Lebih dari 3,2 juta.", "Melodi: 20% dari 2,5 juta = 0,5 juta, jadi 3 juta.", "Dendang: 25% dari 2,8 juta = 0,7 juta, jadi 3,5 juta. Lebih dari 3,2 juta."] },
  { id: "spldv", topic: "Dua persamaan (SPLDV)", element: "Aljabar", kind: "single", national: 45.04, scene: "cakes",
    title: "Kue untuk Arisan", story: "Bu Wati menjual kue lapis dan kue lumpur per kotak. Ini harga dua tumpukan kotak kuenya.",
    prompt: "Berapa harga 3 kotak kue lapis dan 1 kotak kue lumpur?",
    options: ["Rp26.000", "Rp50.000", "Rp54.000", "Rp66.000"], answer: 2,
    steps: ["Gabungkan kedua tumpukan: 5 lapis + 5 lumpur = 64.000 + 66.000 = 130.000.", "Jadi 1 lapis + 1 lumpur = 130.000 ÷ 5 = 26.000.", "Tumpukan kiri: 2 lapis + 2 lumpur = 52.000, sisanya 1 lumpur = 64.000 − 52.000 = 12.000. Maka 1 lapis = 14.000.", "3 lapis + 1 lumpur = 42.000 + 12.000 = Rp54.000."] },
  { id: "volume", topic: "Volume bangun ruang", element: "Geometri", kind: "multiple", national: 34.81, scene: "tank",
    title: "Sabun Cair Isi Ulang", story: "Satu tangki penuh sabun cair akan dikemas. Mula-mula 200 botol diisi sampai penuh. Sisa sabunnya dimasukkan ke jeriken sampai habis.",
    prompt: "Pernyataan mana yang benar? (1 dm³ = 1 liter)",
    options: ["Jeriken yang terisi lebih banyak daripada botol.", "Isi tangki penuh adalah 1.000 liter.", "Jeriken yang terisi ada 120 buah.", "Jumlah botol dan jeriken yang terisi ada 300 buah."], answers: [1, 2],
    steps: ["Samakan satuan ke dm: 5 dm × 20 dm × 10 dm = 1.000 dm³ = 1.000 liter.", "Botol: 200 × 2 liter = 400 liter. Sisanya 1.000 − 400 = 600 liter.", "Jeriken: 600 ÷ 5 = 120 buah. Lebih sedikit daripada 200 botol.", "Semua kemasan: 200 + 120 = 320 buah, bukan 300."] },
  { id: "pangkat", topic: "Pangkat", element: "Bilangan", kind: "single", national: 34.09, scene: "power",
    prompt: "Hasil dari operasi bilangan berpangkat di atas adalah …",
    options: ["3¹⁰", "3⁰", "3⁻¹", "3⁻⁴"], answer: 3,
    steps: ["Perkalian: pangkat dijumlah. 5 + (−7) = −2, jadi 3⁻².", "Pembagian: pangkat dikurangi. −2 − 2 = −4.", "Hasilnya 3⁻⁴."] },
  { id: "grafik", topic: "Fungsi linear", element: "Aljabar", kind: "statements", national: 38.66, scene: "rent",
    title: "Sewa Sepeda Listrik", story: "Biaya sewa sepeda listrik terdiri dari biaya awal, lalu ditambah biaya per jam. Grafik ini menunjukkan total biayanya.",
    prompt: "Tentukan benar atau salah.",
    statements: [
      { text: "Biaya awalnya Rp10.000.", correct: true },
      { text: "Biaya 4 jam adalah dua kali biaya 2 jam.", correct: false },
      { text: "Uang Rp45.000 cukup untuk menyewa 7 jam.", correct: true },
    ],
    steps: ["Garis mulai dari Rp10.000 saat 0 jam. Itu biaya awalnya. Benar.", "2 jam = Rp20.000 dan 4 jam = Rp30.000, bukan Rp40.000. Salah.", "Tiap 2 jam naik Rp10.000, jadi 1 jam Rp5.000. 7 jam: 10.000 + 7 × 5.000 = 45.000, pas. Benar."] },
  { id: "pola", topic: "Pola bilangan", element: "Aljabar", kind: "statements", national: 40.4, scene: "tables",
    title: "Meja Syukuran", story: "Untuk acara syukuran, meja disambung memanjang. Kursi disusun mengelilingi meja seperti pada gambar.",
    prompt: "Tentukan benar atau salah.",
    statements: [
      { text: "Setiap tambah 1 meja, kursi bertambah 6.", correct: false },
      { text: "Untuk 5 meja ada 22 kursi.", correct: true },
      { text: "Untuk 42 tamu cukup 10 meja.", correct: true },
    ],
    steps: ["Kursinya 6, 10, 14. Selalu bertambah 4, bukan 6. Salah.", "Tiap meja punya 4 kursi di atas dan bawah, ditambah 2 kursi di ujung. 5 meja: 5 × 4 + 2 = 22. Benar.", "10 meja: 10 × 4 + 2 = 42 kursi. Pas untuk 42 tamu. Benar."] },
  { id: "negatif", topic: "Bilangan negatif", element: "Bilangan", kind: "single", national: 37.65, scene: "freezer",
    title: "Lemari Beku Toko", story: "Setiap makanan beku di toko Bu Sari punya aturan suhu. Saat ini suhu lemari bekunya 15 derajat di bawah 0°C.",
    prompt: "Makanan mana yang aturan suhunya sudah terpenuhi?",
    options: ["Es krim", "Roti beku", "Ikan beku", "Daging beku"], answer: 1,
    steps: ["15 derajat di bawah 0°C ditulis −15°C.", "Tanda ≤ artinya suhunya harus sama atau lebih dingin.", "−15 lebih dingin daripada −12, jadi roti beku sudah sesuai.", "−15 belum sedingin −18 dan −20, jadi yang lain belum sesuai."] },
  { id: "juring", topic: "Luas juring lingkaran", element: "Geometri", kind: "single", national: 35.23, scene: "sectors",
    prompt: "Perhatikan juring A, B, dan C pada lingkaran di atas. Pernyataan mana yang benar?",
    options: ["Luas juring B dua kali luas juring C", "Luas juring C setengah luas juring A", "Luas juring A dua kali luas juring B", "Luas juring A empat kali luas juring C"], answer: 2,
    steps: ["Ketiga juring ada di lingkaran yang sama, jadi cukup bandingkan sudutnya.", "A : B = 120 : 60 = 2. Jadi A dua kali B.", "B : C = 60 : 40 = 1,5 dan A : C = 120 : 40 = 3, jadi pilihan lain salah."] },
  { id: "modus", topic: "Modus", element: "Data dan Peluang", kind: "single", national: 33.69, scene: "reading",
    title: "Catatan Membaca Dita", story: "Dita mencatat lama ia membaca buku setiap minggu, selama 10 minggu.",
    prompt: "Dalam seminggu, Dita paling sering membaca selama …",
    options: ["3 jam", "4 jam", "5 jam", "9 jam"], answer: 1,
    steps: ["Yang ditanya adalah modus: angka yang paling sering muncul, bukan batang yang paling tinggi.", "4 jam muncul 3 kali. 5 jam dan 6 jam masing-masing 2 kali. Yang lain 1 kali.", "Jadi modusnya 4 jam."] },
  { id: "peluang", topic: "Peluang", element: "Data dan Peluang", kind: "single", national: 47.63, scene: "boxes",
    title: "Kotak Kejutan", story: "Ada 15 kotak kejutan yang isinya tidak terlihat. Rafa mengambil 2 kotak dan mendapat 1 roket dan 1 planet. Kotak itu tidak dikembalikan. Lalu Nisa mengambil 1 kotak.",
    prompt: "Berapa peluang Nisa mendapat roket?",
    options: ["5/13", "6/13", "5/15", "6/15"], answer: 0,
    steps: ["Roket semula 6, sudah diambil 1, jadi sisa 5.", "Kotak semula 15, sudah diambil 2, jadi sisa 13.", "Peluangnya 5/13."] },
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
