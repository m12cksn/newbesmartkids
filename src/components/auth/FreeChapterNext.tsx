"use client";

import { Check, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { hasClass } from "@/lib/access-rules";
import { classAccessUrl } from "@/lib/packages";
import { useAccess } from "./AccessProvider";

type NextChapter = { chapter: number; title: string };

/** Ajakan di akhir bab gratis: tunjukkan bab berikutnya yang masih terkunci, lalu arahkan ke paket kelas ini di Scalev.
 *  Tidak menyebut harga (keputusan pemilik). Disembunyikan bagi akun yang sudah punya kelas ini. */
export function FreeChapterNext({ classId, classSlug, nextChapters }: { classId: number; classSlug: string; nextChapters: NextChapter[] }) {
  const { loading, session } = useAccess();
  if (loading || hasClass(session, classId) || nextChapters.length === 0) return null;
  const shown = nextChapters.slice(0, 3), rest = nextChapters.length - shown.length;
  const href = withUtm(classAccessUrl(classId), classId);
  return <section aria-labelledby="bab-berikutnya" className="mx-auto mt-10 max-w-6xl px-4 pb-12 sm:px-8">
    <div className="overflow-hidden rounded-2xl border-2 border-success bg-base-100">
      <div className="grid gap-0 md:grid-cols-[1.1fr_1fr]">
        <div className="p-6 sm:p-8">
          <p className="flex items-center gap-2 text-sm font-bold text-success"><Check className="size-4" strokeWidth={3} aria-hidden="true" />Bab 1 Kelas {classId} sudah dicoba</p>
          <h2 id="bab-berikutnya" className="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">Masih ada {nextChapters.length} bab lagi di Kelas {classId}.</h2>
          <p className="mt-3 max-w-md text-base leading-7 text-base-content/75">Semuanya dibuat seperti bab tadi: peraga yang bisa digeser, latihan langsung dicek, lalu evaluasi dengan nilai. Paket Kelas {classId} membuka semua bab sekaligus. Bayar sekali, akses 12 bulan.</p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <a href={href} target="_blank" rel="noopener noreferrer" className="btn btn-success h-12 rounded-xl px-6 text-base">Buka semua bab Kelas {classId}</a>
            <Link href={`/kelas/${classSlug}`} className="btn btn-ghost h-12 rounded-xl text-base">Lihat daftar babnya dulu</Link>
          </div>
          <p className="mt-4 text-sm text-base-content/60">Username dan PIN dikirim lewat WhatsApp setelah pembayaran.</p>
        </div>
        <div className="border-t-2 border-success/20 bg-success/5 p-6 sm:p-8 md:border-l-2 md:border-t-0">
          <h3 className="text-sm font-bold text-base-content/70">Bab berikutnya</h3>
          <ol className="mt-3 divide-y divide-base-300">
            {shown.map(c => <li key={c.chapter} className="flex items-center gap-3 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-base-100 text-sm font-extrabold text-success ring-1 ring-success/30">{c.chapter}</span>
              <span className="flex-1 font-semibold leading-snug">{c.title}</span>
              <LockKeyhole className="size-4 shrink-0 text-base-content/40" aria-label="Terkunci" />
            </li>)}
          </ol>
          {rest > 0 && <p className="mt-2 text-sm text-base-content/60">dan {rest} bab lainnya</p>}
        </div>
      </div>
    </div>
  </section>;
}

/** Tandai klik dari kartu ini supaya terlihat di laporan Scalev. */
function withUtm(url: string, classId: number) {
  if (!/myscalev\.com\//.test(url)) return url;
  const u = new URL(url);
  u.searchParams.set("utm_source", "website");
  u.searchParams.set("utm_medium", "akhir-bab-1");
  u.searchParams.set("utm_campaign", `kelas-${classId}`);
  return u.toString();
}
