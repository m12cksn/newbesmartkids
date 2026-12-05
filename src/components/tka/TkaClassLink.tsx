import { ArrowRight, ChartNoAxesCombined, ClipboardCheck } from "lucide-react";
import Link from "next/link";

/** Pintu masuk ke Simulasi TKA dari halaman Kelas 7 sampai 9. */
export function TkaClassLink() {
  return <section aria-labelledby="tka-kelas" className="mt-8 rounded-2xl border border-success/25 bg-success/5 p-5 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0 max-w-2xl"><h2 id="tka-kelas" className="text-xl font-extrabold sm:text-2xl">Simulasi TKA Matematika SMP</h2>
        <p className="mt-1 text-sm leading-6 text-base-content/70">30 soal per indikator dengan timer dan pembahasan. Paket soal berganti setiap 10 hari, dan setiap hasil masuk ke laporan progresmu.</p></div>
      <div className="flex flex-wrap gap-2">
        <Link href="/simulasi-tka" className="btn btn-success gap-1"><ClipboardCheck className="size-4" aria-hidden="true" />Kerjakan simulasi<ArrowRight className="size-4" aria-hidden="true" /></Link>
        <Link href="/akun/tka" className="btn btn-outline gap-1"><ChartNoAxesCombined className="size-4" aria-hidden="true" />Lihat progres</Link>
      </div>
    </div>
  </section>;
}
