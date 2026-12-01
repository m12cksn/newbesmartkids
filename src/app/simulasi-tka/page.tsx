import type { Metadata } from "next";
import { SiteFooter } from "@/components/home/SiteFooter";
import { SiteHeader } from "@/components/home/SiteHeader";
import { TkaSimulation } from "@/components/tka/TkaSimulation";

export const metadata: Metadata = {
  title: "Simulasi TKA SMP",
  description: "Latihan simulasi TKA matematika SMP dengan soal, timer, hasil, dan pembahasan.",
};

export default function TkaSimulationPage() {
  return (
    <main data-theme="besmartkids" className="min-h-screen bg-base-200 text-base-content">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
        <TkaSimulation />
      </div>
      <SiteFooter />
    </main>
  );
}
