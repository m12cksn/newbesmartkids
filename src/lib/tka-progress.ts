/**
 * Analisis hasil Simulasi TKA SMP: per elemen, per indikator, perbandingan percobaan, dan tautan materi untuk dilatih.
 * Fungsi di sini murni (tanpa tampilan) agar mudah diuji. Skor hanya gambaran latihan di BeSmartKids, bukan prediksi nilai TKA.
 */
import { TKA_COUNT, TKA_INDICATORS } from "./tka-smp-rotasi.ts";

export const TKA_ELEMENTS = ["Bilangan", "Aljabar", "Geometri dan Pengukuran", "Data dan Peluang"] as const;
export type TkaElement = (typeof TKA_ELEMENTS)[number];
export type TkaAttempt = { id?: string; part: string; correct: number; total: number; score: number; at: string; wrong: number[] | null };
export type Mastery = "kuat" | "cukup" | "latih";

/** Kuat 80 ke atas, cukup 60 sampai 79, perlu dilatih di bawah 60 (persen benar). */
export const masteryOf = (pct: number): Mastery => (pct >= 80 ? "kuat" : pct >= 60 ? "cukup" : "latih");
export const masteryLabel: Record<Mastery, string> = { kuat: "Sudah kuat", cukup: "Cukup, ulangi sedikit", latih: "Perlu dilatih" };

/** Bab BeSmartKids yang membahas tiap indikator. null = belum ada bab khusus. */
const CLASS_SLUG: Record<number, string> = { 7: "logika-dan-aljabar-kelas-7", 8: "hubungan-geometri-kelas-8", 9: "strategi-matematika-kelas-9" };
const BAB: Record<number, [number, string, string] | null> = {
  1: [8, "bilangan-berpangkat", "Bilangan Berpangkat"], 2: [7, "bilangan-rasional", "Bilangan Rasional"], 3: [7, "bilangan-rasional", "Bilangan Rasional"],
  4: [7, "bilangan-rasional", "Bilangan Rasional"], 5: [7, "bilangan-bulat", "Bilangan Bulat"], 6: [7, "bentuk-aljabar", "Bentuk Aljabar"],
  7: [8, "relasi-dan-fungsi", "Relasi dan Fungsi"], 8: [8, "persamaan-garis-lurus", "Persamaan Garis Lurus"], 9: [8, "persamaan-garis-lurus", "Persamaan Garis Lurus"],
  10: [8, "persamaan-pertidaksamaan-linier", "Persamaan dan Pertidaksamaan Linier Satu Variabel"], 11: [9, "sistem-persamaan-linear-dua-variabel", "Sistem Persamaan Linear Dua Variabel"],
  12: [7, "bentuk-aljabar", "Bentuk Aljabar"], 13: [8, "relasi-dan-fungsi", "Relasi dan Fungsi"], 14: null, 15: null, 16: null,
  17: [9, "bangun-ruang-kelas-9", "Bangun Ruang"], 18: null, 19: [8, "teorema-pythagoras", "Teorema Pythagoras"], 20: [9, "transformasi-geometri-kelas-9", "Transformasi Geometri"],
  21: null, 22: [7, "kesebangunan", "Kesebangunan"], 23: [9, "bangun-ruang-kelas-9", "Bangun Ruang"], 24: [9, "bangun-ruang-kelas-9", "Bangun Ruang"],
  25: [7, "data-dan-diagram", "Data dan Diagram"], 26: [8, "statistika", "Statistika"], 27: [8, "statistika", "Statistika"],
  28: [9, "peluang-dan-pemilihan-sampel", "Peluang dan Pemilihan Sampel"], 29: [9, "peluang-dan-pemilihan-sampel", "Peluang dan Pemilihan Sampel"], 30: [9, "peluang-dan-pemilihan-sampel", "Peluang dan Pemilihan Sampel"],
};
export const studyLink = (no: number) => { const b = BAB[no]; return b ? { label: b[2], href: `/kelas/${CLASS_SLUG[b[0]]}/materi/${b[1]}`, classId: b[0], slug: b[1] } : null; };
export const STUDY_TARGETS = Object.entries(BAB).filter(([, b]) => b).map(([no, b]) => ({ no: Number(no), classId: b![0], slug: b![1] }));

export type IndicatorStat = { no: number; element: TkaElement; indicator: string; right: number; tries: number; pct: number | null };
/** Hitung ketepatan per indikator dari sekumpulan percobaan (soal nomor n selalu mewakili indikator n). */
export function indicatorStats(attempts: TkaAttempt[]): IndicatorStat[] {
  const usable = attempts.filter(a => a.wrong && a.total === TKA_COUNT);
  return Array.from({ length: TKA_COUNT }, (_, i) => {
    const no = i + 1, info = TKA_INDICATORS[no], tries = usable.length, right = usable.filter(a => !a.wrong!.includes(no)).length;
    return { no, element: info.element as TkaElement, indicator: info.indicator, right, tries, pct: tries ? Math.round((right / tries) * 100) : null };
  });
}
export type ElementStat = { element: TkaElement; right: number; total: number; pct: number | null };
export function elementStats(stats: IndicatorStat[]): ElementStat[] {
  return TKA_ELEMENTS.map(element => {
    const rows = stats.filter(s => s.element === element && s.tries > 0), total = rows.reduce((a, s) => a + s.tries, 0), right = rows.reduce((a, s) => a + s.right, 0);
    return { element, right, total, pct: total ? Math.round((right / total) * 100) : null };
  });
}
/** Analisis satu percobaan dari daftar nomor soal yang salah. */
export const analyzeAttempt = (wrong: number[]) => {
  const a: TkaAttempt = { part: "", correct: TKA_COUNT - wrong.length, total: TKA_COUNT, score: Math.round(((TKA_COUNT - wrong.length) / TKA_COUNT) * 100), at: "", wrong };
  const ind = indicatorStats([a]);
  return { score: a.score, indicators: ind, elements: elementStats(ind) };
};
/** Indikator yang paling perlu dilatih: nilai terendah dulu, lalu yang paling sering salah pada paling banyak 3 percobaan terakhir. */
export function focusIndicators(attempts: TkaAttempt[], n = 5): IndicatorStat[] {
  const stats = indicatorStats(attempts.slice(0, 3));
  return stats.filter(s => s.tries > 0 && (s.pct ?? 100) < 100).sort((a, b) => (a.pct ?? 100) - (b.pct ?? 100) || a.no - b.no).slice(0, n);
}
/** Selisih skor percobaan terbaru dibanding sebelumnya (attempts urut terbaru dulu). */
export const deltaScore = (attempts: TkaAttempt[]) => (attempts.length >= 2 ? attempts[0].score - attempts[1].score : null);
export function progressSummary(attempts: TkaAttempt[]) {
  const last3 = attempts.slice(0, 3), avg3 = last3.length ? Math.round(last3.reduce((a, r) => a + r.score, 0) / last3.length) : null;
  return { count: attempts.length, best: attempts.length ? Math.max(...attempts.map(a => a.score)) : null, last: attempts[0]?.score ?? null, avg3, delta: deltaScore(attempts) };
}
/** Nomor paket dari teks "Paket ke-34, ..." untuk membuka kembali soal yang sama. */
export const packageNumberOf = (part: string) => { const m = /Paket ke-(\d+)/.exec(part); return m ? Number(m[1]) : null; };
