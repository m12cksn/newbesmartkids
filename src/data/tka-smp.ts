export type TkaQuestion = {
  prompt: string;
  options: [string, string, string, string];
  answer: number;
  answerIndices?: number[];
  explanation: string;
  format?: "single" | "multiple" | "statements";
  visual?: "brick" | "chart" | "geometry" | "grid";
  statements?: { text: string; correct: boolean }[];
  indicator?: { element: string; subelement: string; competency: string; indicator: string };
};

export const tkaQuestions: TkaQuestion[] = [
  { prompt: "Nilai dari (3⁴ × 3²) ÷ 3³ adalah ...", options: ["9", "18", "27", "81"], answer: 2, explanation: "Pangkat dengan basis sama dapat dijumlahkan saat dikali dan dikurangkan saat dibagi: 3⁴⁺²⁻³ = 3³ = 27." },
  { prompt: "Perhatikan pola bilangan 5, 9, 17, 33, ...\nBilangan berikutnya adalah ...", options: ["49", "57", "65", "66"], answer: 2, explanation: "Selisihnya berturut-turut 4, 8, dan 16. Selisih berikutnya 32, sehingga 33 + 32 = 65." },
  { prompt: "Perbandingan banyak siswa laki-laki dan perempuan di sebuah kelas adalah 3 : 5. Jika jumlah siswa 32 orang, banyak siswa perempuan adalah ...", options: ["12", "18", "20", "24"], answer: 2, explanation: "Jumlah bagian = 3 + 5 = 8. Tiap bagian mewakili 32 ÷ 8 = 4 siswa, jadi perempuan = 5 × 4 = 20." },
  { prompt: "Pada peta berskala 1 : 200.000, jarak dua kota adalah 3,5 cm. Jarak sebenarnya kedua kota tersebut adalah ...", options: ["0,7 km", "7 km", "70 km", "700 km"], answer: 1, explanation: "Jarak sebenarnya = 3,5 × 200.000 = 700.000 cm = 7 km." },
  { prompt: "Sebuah tas berharga Rp240.000 mendapat potongan harga 25%. Harga tas setelah diskon adalah ...", options: ["Rp60.000", "Rp180.000", "Rp200.000", "Rp215.000"], answer: 1, explanation: "Diskon = 25% × Rp240.000 = Rp60.000. Harga setelah diskon = Rp240.000 − Rp60.000 = Rp180.000." },
  { prompt: "Jika 2x + 5 = 17, nilai x adalah ...", options: ["5", "6", "11", "22"], answer: 1, explanation: "Kurangi kedua ruas dengan 5: 2x = 12. Kemudian bagi 2, sehingga x = 6." },
  { prompt: "Suatu fungsi mengikuti aturan f(x) = 3x + 1. Nilai f(8) adalah ...", options: ["23", "24", "25", "27"], answer: 2, explanation: "Substitusikan x = 8: f(8) = 3(8) + 1 = 25." },
  { prompt: "Sebuah trapesium memiliki sisi-sisi sejajar 12 cm dan 18 cm serta tinggi 8 cm. Luas trapesium tersebut adalah ...", options: ["96 cm²", "120 cm²", "144 cm²", "240 cm²"], answer: 1, explanation: "Luas trapesium = ½ × (jumlah sisi sejajar) × tinggi = ½ × (12 + 18) × 8 = 120 cm²." },
  { prompt: "Sebuah tangga bersandar pada dinding. Ujung bawah tangga berjarak 9 m dari dinding dan ujung atasnya mencapai ketinggian 12 m. Panjang tangga adalah ...", options: ["13 m", "15 m", "18 m", "21 m"], answer: 1, explanation: "Dengan Teorema Pythagoras, panjang tangga = √(9² + 12²) = √225 = 15 m." },
  { prompt: "Sebuah lingkaran memiliki jari-jari 7 cm. Keliling lingkaran tersebut adalah ... (π = 22/7)", options: ["22 cm", "44 cm", "154 cm", "308 cm"], answer: 1, explanation: "Keliling = 2πr = 2 × 22/7 × 7 = 44 cm." },
  { prompt: "Sebuah kotak berbentuk balok memiliki panjang 12 cm, lebar 8 cm, dan tinggi 5 cm. Volumenya adalah ...", options: ["96 cm³", "240 cm³", "480 cm³", "960 cm³"], answer: 2, explanation: "Volume balok = panjang × lebar × tinggi = 12 × 8 × 5 = 480 cm³." },
  { prompt: "Panjang rusuk sebuah kubus adalah 6 cm. Luas permukaan kubus tersebut adalah ...", options: ["36 cm²", "144 cm²", "216 cm²", "256 cm²"], answer: 2, explanation: "Luas permukaan kubus = 6 × rusuk² = 6 × 6² = 216 cm²." },
  { prompt: "Nilai ulangan 4 siswa adalah 70 dan nilai 6 siswa lainnya adalah 80. Rata-rata nilai 10 siswa tersebut adalah ...", options: ["74", "75", "76", "77"], answer: 2, explanation: "Jumlah nilai = (4 × 70) + (6 × 80) = 760. Rata-rata = 760 ÷ 10 = 76." },
  { prompt: "Data tinggi tanaman (cm): 12, 15, 15, 17, 19, 20. Median data tersebut adalah ...", options: ["15", "16", "17", "17,5"], answer: 1, explanation: "Karena ada 6 data, median adalah rata-rata data ke-3 dan ke-4: (15 + 17) ÷ 2 = 16." },
  { prompt: "Dalam sebuah diagram lingkaran, bagian untuk kegiatan membaca memiliki sudut pusat 90°. Bagian tersebut mewakili ... dari seluruh data.", options: ["1/2", "1/3", "1/4", "1/5"], answer: 2, explanation: "Bagian diagram = 90° ÷ 360° = 1/4 dari seluruh data." },
  { prompt: "Sebuah dadu bersisi enam dilempar satu kali. Peluang muncul mata dadu bilangan genap adalah ...", options: ["1/6", "1/3", "1/2", "2/3"], answer: 2, explanation: "Hasil genap adalah 2, 4, dan 6. Peluangnya = 3/6 = 1/2." },
  { prompt: "Titik P(3, −2) dicerminkan terhadap sumbu X. Koordinat bayangannya adalah ...", options: ["(−3, −2)", "(−3, 2)", "(3, 2)", "(2, 3)"], answer: 2, explanation: "Pencerminan terhadap sumbu X mempertahankan x dan mengubah tanda y: (3, −2) menjadi (3, 2)." },
  { prompt: "Titik A(−1, 4) ditranslasikan oleh T = (5, −3). Koordinat bayangan titik A adalah ...", options: ["(4, 1)", "(−6, 7)", "(4, 7)", "(−4, 1)"], answer: 0, explanation: "Tambahkan komponen translasi: (−1 + 5, 4 − 3) = (4, 1)." },
  { prompt: "Titik B(2, 1) diputar 90° berlawanan arah jarum jam dengan pusat O(0, 0). Bayangannya adalah ...", options: ["(1, −2)", "(−1, 2)", "(−2, −1)", "(2, −1)"], answer: 1, explanation: "Rotasi 90° berlawanan arah jarum jam mengubah (x, y) menjadi (−y, x). Jadi (2, 1) menjadi (−1, 2)." },
  { prompt: "Dua segitiga sebangun. Sisi segitiga kecil 6 cm bersesuaian dengan sisi segitiga besar 15 cm. Jika sisi lain pada segitiga kecil 8 cm, panjang sisi bersesuaiannya pada segitiga besar adalah ...", options: ["12 cm", "18 cm", "20 cm", "23 cm"], answer: 2, explanation: "Faktor skala = 15 ÷ 6 = 2,5. Sisi yang dicari = 8 × 2,5 = 20 cm." },
  { prompt: "Dua sudut berpelurus besarnya (3x + 20)° dan (2x + 10)°. Besar sudut yang lebih kecil adalah ...", options: ["70°", "90°", "110°", "120°"], answer: 0, explanation: "Sudut berpelurus berjumlah 180°. 5x + 30 = 180, maka x = 30. Sudut-sudutnya 110° dan 70°." },
  { prompt: "Dua sudut bertolak belakang masing-masing berukuran (5x − 15)° dan (3x + 25)°. Besar salah satu sudut tersebut adalah ...", options: ["75°", "80°", "85°", "95°"], answer: 2, explanation: "Sudut bertolak belakang sama besar: 5x − 15 = 3x + 25, sehingga x = 20. Besarnya 5(20) − 15 = 85°." },
  { prompt: "Dua sudut saling berpenyiku. Besar sudut pertama (2x + 10)° dan sudut kedua (x + 20)°. Besar sudut yang lebih besar adalah ...", options: ["40°", "45°", "50°", "60°"], answer: 2, explanation: "Sudut berpenyiku berjumlah 90°. 3x + 30 = 90, maka x = 20. Sudut-sudutnya 50° dan 40°." },
  { prompt: "Gradien garis yang melalui titik (1, 2) dan (4, 8) adalah ...", options: ["1/2", "2", "3", "6"], answer: 1, explanation: "Gradien = (8 − 2) ÷ (4 − 1) = 6 ÷ 3 = 2." },
  { prompt: "Banyak air y liter yang mengalir ke dalam bak sebanding dengan waktu x menit, dengan aturan y = 5x. Banyak air yang mengalir selama 12 menit adalah ...", options: ["17 liter", "50 liter", "60 liter", "72 liter"], answer: 2, explanation: "Substitusikan x = 12: y = 5 × 12 = 60 liter." },
  { prompt: "Empat pekerja menyelesaikan pekerjaan dalam 15 hari. Jika kemampuan setiap pekerja sama, waktu yang diperlukan 6 pekerja adalah ...", options: ["8 hari", "10 hari", "12 hari", "22,5 hari"], answer: 1, explanation: "Banyak pekerja dan waktu berbanding terbalik. Waktu = 4 × 15 ÷ 6 = 10 hari." },
  { prompt: "Perhatikan data jumlah buku yang dibaca siswa selama sebulan.\n2 buku: 3 siswa\n3 buku: 5 siswa\n4 buku: 2 siswa\nModus data tersebut adalah ...", options: ["2 buku", "3 buku", "4 buku", "10 buku"], answer: 1, explanation: "Modus adalah nilai yang paling sering muncul. Jumlah siswa terbanyak, yaitu 5 siswa, membaca 3 buku." },
  { prompt: "Data pengunjung perpustakaan selama empat hari adalah: Senin 24 orang, Selasa 31 orang, Rabu 19 orang, dan Kamis 36 orang. Pengunjung terbanyak datang pada hari ...", options: ["Senin", "Selasa", "Rabu", "Kamis"], answer: 3, explanation: "Jumlah terbesar adalah 36 orang, yaitu pada hari Kamis." },
  { prompt: "Pola jumlah batang korek api membentuk persegi berjajar. Satu persegi memerlukan 4 batang dan setiap persegi tambahan berbagi satu sisi sehingga menambah 3 batang. Banyak batang untuk 10 persegi berjajar adalah ...", options: ["27", "30", "31", "40"], answer: 2, explanation: "Banyak batang = 4 + 3 × (10 − 1) = 4 + 27 = 31 batang." },
  { prompt: "Sebuah jaket seharga Rp150.000 mendapat diskon 20%, lalu harga setelah diskon mendapat potongan tambahan 10%. Harga akhirnya adalah ...", options: ["Rp105.000", "Rp108.000", "Rp112.500", "Rp120.000"], answer: 1, explanation: "Setelah diskon pertama: Rp150.000 × 80% = Rp120.000. Setelah diskon kedua: Rp120.000 × 90% = Rp108.000." },,

  {
    prompt: "Perhatikan susunan batu bata pada gambar. Jika pola dilanjutkan hingga tingkat ke-10, berapa jumlah batu bata pada tingkat ke-10?",
    options: ["10 batu bata", "11 batu bata", "20 batu bata", "21 batu bata"],
    answer: 3,
    explanation: "Pada tingkat ke-n, banyak batu bata adalah 2n + 1. Tingkat ke-10 memuat 2(10) + 1 = 21 batu bata.",
    visual: "brick",
    indicator: { element: "Aljabar", subelement: "Barisan dan Deret", competency: "Menganalisis pola bilangan dan konfigurasi objek.", indicator: "Menentukan suku berikutnya dari pola konfigurasi objek." }
  },
  {
    prompt: "Data pengunjung perpustakaan selama empat hari ditampilkan pada diagram. Pilih semua pernyataan yang benar.",
    options: ["Selasa memiliki pengunjung terbanyak.", "Jumlah pengunjung Senin dan Rabu adalah 43 orang.", "Selisih pengunjung Kamis dan Selasa adalah 5 orang.", "Jumlah seluruh pengunjung adalah 110 orang."],
    answer: 0,
    answerIndices: [0, 2],
    format: "multiple",
    visual: "chart",
    explanation: "Dari diagram: Senin 24, Selasa 31, Rabu 19, Kamis 36. Pernyataan benar adalah Selasa terbanyak dan selisih Kamis-Selasa 5 orang. Pilih A dan C.",
    indicator: { element: "Data dan Ketidakpastian", subelement: "Penyajian Data", competency: "Membaca dan menafsirkan data dalam diagram.", indicator: "Membandingkan informasi dari diagram batang." }
  },
  {
    prompt: "Pada bentuk aljabar 2ab − b² + 3a²b + ab² − 5, tentukan benar atau salah untuk setiap pernyataan.",
    options: ["", "", "", ""],
    answer: 0,
    format: "statements",
    statements: [
      { text: "Terdapat dua variabel, yaitu a dan b.", correct: true },
      { text: "Konstanta pada bentuk aljabar tersebut adalah 5.", correct: false },
      { text: "Bilangan 2, −1, 3, dan 1 merupakan koefisien.", correct: true }
    ],
    explanation: "Variabelnya a dan b. Konstanta adalah −5, bukan 5. Koefisien suku-sukunya berturut-turut 2, −1, 3, dan 1.",
    indicator: { element: "Aljabar", subelement: "Bentuk Aljabar", competency: "Memahami dan menerapkan unsur bentuk aljabar.", indicator: "Mengidentifikasi variabel, konstanta, dan koefisien." }
  },
  {
    prompt: "Pada gambar koordinat, titik P berada di (2, 3). Titik tersebut dicerminkan terhadap sumbu X, lalu ditranslasikan 3 satuan ke kanan. Tentukan semua pernyataan yang benar.",
    options: ["Bayangan setelah pencerminan adalah (2, −3).", "Koordinat akhir adalah (5, −3).", "Jarak titik akhir dari sumbu X adalah 5 satuan.", "Koordinat akhir berada di kuadran IV."],
    answer: 0,
    answerIndices: [0, 1, 3],
    format: "multiple",
    visual: "grid",
    explanation: "Pencerminan sumbu X mengubah (2,3) menjadi (2,−3). Translasi 3 ke kanan menghasilkan (5,−3). Jarak ke sumbu X adalah 3 dan titik berada di kuadran IV. Jadi pernyataan benar A, B, dan D.",
    indicator: { element: "Geometri dan Pengukuran", subelement: "Transformasi Geometri", competency: "Menggunakan koordinat untuk menganalisis transformasi.", indicator: "Menentukan bayangan titik melalui gabungan transformasi." }
  },
  {
    prompt: "Sebuah taman berbentuk persegi panjang berukuran 12 m × 8 m. Di salah satu sisi bagian dalam dibuat jalan selebar 1 m seperti pada gambar. Pilih semua pernyataan yang benar.",
    options: ["Luas taman sebelum dibuat jalan adalah 96 m².", "Luas jalan adalah 12 m².", "Luas area taman yang tersisa adalah 84 m².", "Keliling taman semula adalah 40 m."],
    answer: 0,
    answerIndices: [0, 1, 2, 3],
    format: "multiple",
    visual: "geometry",
    explanation: "Luas taman = 12 × 8 = 96 m². Luas jalan = 12 × 1 = 12 m², sisa 84 m². Keliling = 2(12 + 8) = 40 m. Semua pernyataan benar.",
    indicator: { element: "Geometri dan Pengukuran", subelement: "Luas dan Keliling", competency: "Menerapkan konsep luas dan keliling pada masalah kontekstual.", indicator: "Menghitung ukuran area dari representasi gambar." }
  }

];
