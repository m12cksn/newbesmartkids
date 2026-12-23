import type { Metadata } from "next";
import { CekTka } from "@/components/cek-tka/CekTka";
import { SiteFooter } from "@/components/home/SiteFooter";
import { SiteHeader } from "@/components/home/SiteHeader";

export const metadata: Metadata = {
  title: "Cek Kesiapan TKA SMP Gratis",
  description: "Tes gratis 10 soal matematika SMP model TKA, tanpa akun. Langsung tahu materi yang sudah bisa dan yang perlu dilatih, lengkap dengan pembahasan.",
};

export default function CekTkaPage() {
  return (
    <main data-theme="besmartkids" className="min-h-screen bg-base-100 text-base-content">
      <SiteHeader />
      <div className="px-4 py-8 sm:px-8 sm:py-14"><CekTka /></div>
      <SiteFooter />
    </main>
  );
}
