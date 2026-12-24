import { adminWaLink } from "./contact";
/** Produk yang dijual lewat Scalev (lima bagian). Harga dan isi di sini dipakai panel admin dan pembuatan akun dari pesanan. */
export type OfferId = "semua" | "sd" | "smp" | "kelas" | "tka" | "harian" | "sma" | "keluarga";
export type Grant = { package: "kelas" | "semua" | "tka" | "harian"; classId: number | null };
export type Offer = { id: OfferId; name: string; short: string; price: number; accounts: number; months: number; access: string; classes: number[] | "all"; pickClass?: boolean; product?: "tka" | "harian"; onSale: boolean };

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const offers: Offer[] = [
  { id: "semua", name: "Semua Kelas", short: "Semua materi Kelas 1–9", access: "Akses semua materi Kelas 1–9", price: 49000, accounts: 1, months: 12, classes: "all", onSale: true },
  { id: "sd", name: "Jenjang SD", short: "SD (Kelas 1–6)", access: "Akses Materi SD (Kelas 1–6)", price: 24900, accounts: 1, months: 12, classes: range(1, 6), onSale: true },
  { id: "smp", name: "Jenjang SMP", short: "SMP (Kelas 7–9)", access: "Akses Materi SMP (Kelas 7–9)", price: 24900, accounts: 1, months: 12, classes: range(7, 9), onSale: true },
  { id: "kelas", name: "Per Kelas", short: "Satu kelas, dipilih saat membuat akun", access: "Akses Materi kelas pilihan", price: 12900, accounts: 1, months: 12, classes: [], pickClass: true, onSale: true },
  { id: "tka", name: "Simulasi TKA", short: "Simulasi TKA Matematika SMP", access: "Akses Simulasi TKA Matematika SMP", price: 24900, accounts: 1, months: 12, classes: [], product: "tka", onSale: true },
  { id: "harian", name: "Latihan Soal Harian", short: "Tujuh soal baru setiap hari, 3 level", access: "Akses Latihan Soal Harian", price: 24900, accounts: 1, months: 12, classes: [], product: "harian", onSale: true },
  // Tidak dijual lagi, tetapi admin masih bisa membuatnya (misalnya untuk pesanan lama).
  { id: "sma", name: "Paket Jenjang SMA", short: "SMA (Kelas 10–12)", access: "Akses Materi SMA (Kelas 10–12)", price: 79000, accounts: 1, months: 12, classes: range(10, 12), onSale: false },
  { id: "keluarga", name: "Paket Keluarga (lama)", short: "Semua kelas (1–12), TKA, dan Latihan Harian", access: "Akses semua materi Kelas 1–12, Simulasi TKA, dan Latihan Soal Harian", price: 129000, accounts: 2, months: 12, classes: "all", onSale: false },
];
/** Hak akses yang diberikan satu pesanan, per akun. Paket Keluarga lama tetap mencakup TKA dan Latihan Harian. */
export function grantsFor(offer: Offer, classId: number | null): Grant[] | null {
  if (offer.product) return [{ package: offer.product, classId: null }];
  if (offer.pickClass) return classId && classId >= 1 && classId <= 9 ? [{ package: "kelas", classId }] : null;
  if (offer.classes === "all") return offer.id === "keluarga" ? [{ package: "semua", classId: null }, { package: "tka", classId: null }, { package: "harian", classId: null }] : [{ package: "semua", classId: null }];
  return offer.classes.map(c => ({ package: "kelas" as const, classId: c }));
}
export const offerById = (id: unknown) => offers.find(o => o.id === id) ?? null;
export const rupiah = (n: number) => `Rp${n.toLocaleString("id-ID")}`;

/** Halaman penjualan di Scalev (NEXT_PUBLIC_SCALEV_URL di Vercel). Website hanya untuk belajar; semua pembelian lewat halaman ini.
 *  Selama belum diisi, tombol "Dapatkan akses" membuka WhatsApp admin. */
export function accessUrl(text = "Halo admin BeSmartKids, saya ingin mendapatkan akses BeSmartKids.") {
  return process.env.NEXT_PUBLIC_SCALEV_URL || adminWaLink(text);
}

/** Apakah jenjang kelas ini sedang dijual. Kelas 10–12 mengikuti `onSale` Paket Jenjang SMA. */
export const classOnSale = (classId: number) => offers.some(o => o.onSale && Array.isArray(o.classes) && o.classes.includes(classId));

/** Halaman Scalev "Per Kelas" dengan kelas sudah terpilih (?kelas=N), untuk bab terkunci di Kelas 1–9.
 *  Kalau tautan Scalev belum diisi, kembali ke accessUrl (WhatsApp admin). */
export function classAccessUrl(classId: number) {
  const base = accessUrl();
  if (!/myscalev\.com\//.test(base) || classId < 1 || classId > 9) return base;
  return `${base.replace(/\/[^/]*$/, "")}/bagian-per-kelas?kelas=${classId}`;
}
