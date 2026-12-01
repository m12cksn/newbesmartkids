import type { Metadata } from "next";
import { SiteFooter } from "@/components/home/SiteFooter";
import { SiteHeader } from "@/components/home/SiteHeader";
import { TkaPaketRotasi } from "@/components/tka/TkaPaketRotasi";

export const metadata: Metadata = {
  title: "Simulasi TKA SMP",
  description: "Simulasi TKA matematika SMP: 30 soal per indikator, timer, hasil, dan pembahasan. Paket soal berganti setiap 10 hari.",
};

export default function TkaSimulationPage() {
  return (
    <main data-theme="besmartkids" className="min-h-screen bg-base-200 text-base-content">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
        <TkaPaketRotasi />
      </div>
      <SiteFooter />
    </main>
  );
}
