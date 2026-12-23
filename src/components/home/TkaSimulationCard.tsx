import Link from "next/link";
import { ClipboardCheck, Clock3 } from "lucide-react";

export function TkaSimulationCard() {
  return (
    <section aria-labelledby="tka-card-title" className="border-y border-base-300 bg-base-100 px-5 py-14 sm:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-8 rounded-3xl bg-success/5 p-6 sm:p-10 lg:grid-cols-[1fr_auto]">
        <div>
          <h2 id="tka-card-title" className="text-3xl font-extrabold sm:text-4xl">Coba Simulasi TKA SMP</h2>
          <p className="mt-3 max-w-2xl leading-7 text-base-content/70">30 soal orisinal untuk tiap indikator, dengan timer, pembahasan, dan laporan progres. Paket soal berganti setiap 10 hari. Termasuk dalam paket Simulasi TKA.</p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold text-base-content/70">
            <span className="inline-flex items-center gap-2"><ClipboardCheck className="size-4 text-success" aria-hidden="true" />30 soal, tiga bentuk soal</span>
            <span className="inline-flex items-center gap-2"><Clock3 className="size-4 text-success" aria-hidden="true" />75 menit latihan</span>
          </div>
        </div>
        <div className="flex flex-col gap-3"><Link href="/cek-tka" className="btn btn-success min-h-12 px-6">Cek kesiapan gratis</Link><Link href="/simulasi-tka" className="btn btn-outline min-h-12 px-6">Mulai simulasi</Link></div>
      </div>
    </section>
  );
}
