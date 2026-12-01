import Link from "next/link";
import { ClipboardCheck, Clock3 } from "lucide-react";

export function TkaSimulationCard() {
  return (
    <section aria-labelledby="tka-card-title" className="border-y border-base-300 bg-base-100 px-5 py-14 sm:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-8 rounded-3xl bg-success/5 p-6 sm:p-10 lg:grid-cols-[1fr_auto]">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-success">Persiapan asesmen</p>
          <h2 id="tka-card-title" className="mt-2 text-3xl font-extrabold sm:text-4xl">Coba Simulasi TKA SMP</h2>
          <p className="mt-3 max-w-2xl leading-7 text-base-content/70">Latihan numerasi dengan 30 soal orisinal, pembahasan, dan timer. Kerjakan sesuai ritmemu, lalu tinjau kembali jawaban setelah selesai.</p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold text-base-content/70">
            <span className="inline-flex items-center gap-2"><ClipboardCheck className="size-4 text-success" aria-hidden="true" />30 soal pilihan ganda</span>
            <span className="inline-flex items-center gap-2"><Clock3 className="size-4 text-success" aria-hidden="true" />60 menit latihan</span>
          </div>
        </div>
        <Link href="/simulasi-tka" className="btn btn-success min-h-12 px-6">Mulai simulasi</Link>
      </div>
    </section>
  );
}
