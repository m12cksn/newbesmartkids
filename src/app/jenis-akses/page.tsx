import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { accessUrl, offers, rupiah } from "@/lib/packages";

export const metadata: Metadata = { title: "Jenis Akses", description: "Pilihan akses BeSmartKids, harga, dan bagian yang terbuka untuk tiap akun." };

const opens: Record<string, string> = {
  semua: "Semua bab Kelas 1 sampai 9.",
  sd: "Semua bab Kelas 1 sampai 6.",
  smp: "Semua bab Kelas 7 sampai 9.",
  kelas: "Semua bab di satu kelas yang dipilih (Kelas 1 sampai 9).",
  tka: "Simulasi TKA Matematika SMP.",
  harian: "Latihan Soal Harian: tujuh soal baru setiap hari, tiga level.",
};

export default function Page() {
  const dijual = offers.filter(o => o.onSale);
  return <LegalPage title="Jenis Akses" updated="12 Desember 2026"
    intro="BeSmartKids dijual dalam lima bagian. Satu akun bisa memiliki lebih dari satu bagian, dan setiap bagian berlaku 12 bulan sejak diaktifkan."
    sections={[
      { id: "pilihan", title: "Lima bagian yang dijual", body: <>
        <ul aria-label="Daftar akses, harga, dan isinya" className="!ms-0 !list-none divide-y divide-base-300 overflow-hidden rounded-md border border-base-300 bg-base-100">
          {dijual.map(o => <li key={o.id} className="!ms-0 px-4 py-3">
            <p className="flex flex-wrap items-baseline justify-between gap-x-4"><strong>{o.name}</strong><span className="font-bold text-success">{rupiah(o.price)}</span></p>
            <p className="text-sm text-base-content/70">{opens[o.id]}</p>
          </li>)}
        </ul>
        <p>Semua Kelas, Per Jenjang, dan Per Kelas tidak ikut membuka Simulasi TKA dan Latihan Soal Harian. Keduanya dibeli terpisah.</p>
        <p>Pembelian lewat halaman Scalev. <a href={accessUrl()} className="link link-success">Lihat halaman pembelian</a>.</p></> },
      { id: "gratis", title: "Tanpa akses", body: <p>Bab pertama setiap kelas boleh dibuka tanpa login: materi dan latihan, tanpa evaluasi. Mastering Pembagian Garis juga gratis untuk semua. Akun yang masa aksesnya habis tetap bisa masuk dan melihat riwayat belajarnya, tetapi bab berbayar terkunci kembali.</p> },
      { id: "gabung", title: "Menggabungkan akses", body: <ul>
        <li>Anak kelas 3 yang ingin berlatih TKA dan Latihan Harian: Per Kelas ditambah dua bagian itu.</li>
        <li>Dua anak berbeda kelas memakai akun masing-masing, karena satu akun untuk satu siswa.</li>
        <li>Membeli bagian yang sama sebelum masa aktifnya habis memperpanjang: masa baru dihitung setelah masa lama selesai.</li></ul> },
      { id: "akun", title: "Peran akun", body: <ul>
        <li>Siswa: membuka bagian yang dimiliki. Orang tua bisa melihat laporan belajar anak.</li>
        <li>Admin: mengelola akun dan memberi akses setelah pesanan diterima. Akun siswa tidak bisa membuka halaman admin.</li></ul> },
      { id: "lama", title: "Paket lama", body: <p>Paket yang dibeli sebelum pembagian lima bagian tetap aktif sampai masa berlakunya habis, dan pemiliknya tetap bisa memakai Simulasi TKA dan Latihan Soal Harian selama paketnya aktif. Paket Keluarga lama tidak dijual lagi.</p> },
    ]} />;
}
