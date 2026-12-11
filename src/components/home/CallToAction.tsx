import { ArrowRight } from "lucide-react";
import { accessUrl } from "@/lib/packages";
const formulas = ["½ + ¼ = ¾", "7 × 8 = 56", "0,25 = 25%", "KPK(4, 6) = 12", "2 : 3 = 6 : 9", "π ≈ 3,14", "V = s × s × s", "36 ÷ 4 = 9", "¾ = 0,75", "FPB(12, 18) = 6"];

export function CallToAction() {
  return <section id="tentang" className="relative overflow-hidden bg-success text-success-content">
    <div aria-hidden="true" className="overflow-hidden border-b border-white/15 py-3">
      <div className="bsk-marquee flex w-max gap-10 whitespace-nowrap text-lg font-extrabold text-white/30">
        {[...formulas, ...formulas].map((f, i) => <span key={i}>{f}</span>)}
      </div>
    </div>
    <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <div>
        <h2 className="text-2xl font-extrabold tracking-normal sm:text-3xl">Buka semua bab di kelas anak.</h2>
        <p className="mt-2 max-w-xl text-sm text-success-content/80">Bab pertama setiap kelas bisa dicoba gratis. Pilih paket per kelas, per jenjang, atau semua kelas: bayar sekali, akses 12 bulan. Username dan PIN dikirim lewat WhatsApp.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <a href={accessUrl()} target="_blank" rel="noopener noreferrer" className="btn btn-neutral">Lihat paket belajar <ArrowRight className="size-4" aria-hidden="true" /></a>
        <a href="#kelas" className="btn btn-outline border-white/60 text-success-content hover:bg-white/10">Coba bab 1 gratis</a>
      </div>
    </div>
  </section>;
}
