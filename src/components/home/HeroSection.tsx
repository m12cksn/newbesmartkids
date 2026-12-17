import { ArrowRight } from "lucide-react";
import { accessUrl } from "@/lib/packages";
import { HeroTrick } from "./HeroTrick";
import { MathOrnaments } from "./MathOrnaments";

/** Layar pertama: trik yang bisa langsung dimainkan (seperti di reel), lalu satu ajakan untuk anak dan satu catatan untuk orang tua. */
export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-base-100">
      <MathOrnaments />
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-6 px-4 pb-12 pt-5 sm:px-8 sm:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-20">
        <div className="bsk-pop-in min-w-0">
          <h1 className="text-[2.1rem] font-extrabold leading-[1.1] sm:text-6xl">
            Coba cara curangnya{" "}
            <span className="relative inline-block text-success">
              di sini.
              <svg aria-hidden="true" viewBox="0 0 300 20" preserveAspectRatio="none" className="absolute -bottom-1.5 left-0 h-3 w-full text-warning">
                <path className="bsk-draw" style={{ ["--len" as string]: 320 }} d="M4 14 C 70 2, 150 2, 296 10" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <div className="mt-8 hidden lg:block"><HeroCtas /></div>
        </div>
        <div className="bsk-pop-in min-w-0" style={{ ["--d" as string]: ".12s" }}><HeroTrick /></div>
        <div className="lg:hidden"><HeroCtas /></div>
      </div>
    </section>
  );
}

function HeroCtas() {
  return <>
    <a href="#kelas" className="btn btn-success btn-lg h-14 w-full rounded-2xl text-base shadow-lg shadow-success/20 sm:w-auto">
      Pilih kelasmu, Bab 1 gratis <ArrowRight aria-hidden="true" className="bsk-bob-hover size-4" />
    </a>
    <p className="mt-4 rounded-2xl border border-base-300 bg-base-200 px-4 py-3 text-sm leading-6 text-base-content/75">
      <span className="font-bold text-base-content">Untuk orang tua:</span> Bab 1 tiap kelas bisa dicoba tanpa daftar.{" "}
      <a href={accessUrl()} target="_blank" rel="noopener noreferrer" className="link font-semibold text-success">Lihat paket belajar</a>
    </p>
  </>;
}
