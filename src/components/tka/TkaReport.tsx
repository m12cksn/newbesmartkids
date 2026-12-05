"use client";

import { ArrowRight, BookOpen, Check, CloudCheck, Minus, TrendingDown, TrendingUp, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccess } from "@/components/auth/AccessProvider";
import { PrintButton } from "@/components/report/PrintButton";
import { analyzeAttempt, masteryLabel, masteryOf, studyLink, type TkaAttempt } from "@/lib/tka-progress";

export type TkaReviewItem = { number: number; prompt: string; submitted: string; expected: string; explanation: string; correct: boolean; options?: string[] };
type Period = { number: number; from: string; to: string; nextChange: string };
const tone = { kuat: "text-success", cukup: "text-warning-content", latih: "text-error" } as const;
const bar = { kuat: "progress-success", cukup: "progress-warning", latih: "progress-error" } as const;

/** Laporan setelah satu percobaan: skor, kemampuan per bagian, fokus latihan, hasil per indikator, dan perbandingan dengan percobaan sebelumnya. */
export function TkaReport({ review, usedSeconds, period, attemptKey }: { review: TkaReviewItem[]; usedSeconds: number; period?: Period; attemptKey: string }) {
  const { session, loading } = useAccess();
  const [prev, setPrev] = useState<TkaAttempt | null | undefined>(undefined);
  const [saved, setSaved] = useState<"idle" | "saved" | "failed">("idle");
  const wrong = review.filter(r => !r.correct).map(r => r.number), correct = review.length - wrong.length, a = analyzeAttempt(wrong);
  const minutes = Math.max(1, Math.round(usedSeconds / 60)), delta = prev ? a.score - prev.score : null;

  useEffect(() => {
    if (loading || !session) return;
    let live = true;
    const flag = `bsk-tka-saved:${session.username}:${attemptKey}`;
    (async () => {
      // Ambil percobaan sebelumnya dulu, baru simpan percobaan ini supaya perbandingannya tepat.
      try { const j = (await (await fetch("/api/tka", { cache: "no-store" })).json()) as { attempts?: TkaAttempt[] }; if (live) setPrev(j.attempts?.[0] ?? null); } catch { if (live) setPrev(null); }
      try { if (localStorage.getItem(flag)) { if (live) setSaved("saved"); return; } } catch { /* penyimpanan lokal tidak tersedia */ }
      const incorrect = review.filter(r => !r.correct).map(r => ({ number: r.number, prompt: r.prompt, submitted: r.submitted, expected: r.expected, explanation: r.explanation }));
      const body = { path: "/simulasi-tka", title: "Simulasi TKA Matematika SMP", kind: "evaluasi", part: period ? `Paket ke-${period.number}, ${period.from} sampai ${period.to}` : "Paket latihan", correct, total: review.length, incorrect, review };
      try {
        const r = await fetch("/api/hasil", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        if (live) setSaved(r.ok ? "saved" : "failed");
        if (r.ok) try { localStorage.setItem(flag, "1"); } catch { /* abaikan */ }
      } catch { if (live) setSaved("failed"); }
    })();
    return () => { live = false; };
  }, [loading, session, attemptKey, review, correct, period]);

  const focus = a.indicators.filter(s => s.tries > 0 && s.right === 0).slice(0, 5);
  return <section aria-labelledby="laporan-tka" className="mt-9 space-y-8 text-left" data-testid="tka-report">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><h2 id="laporan-tka" className="text-2xl font-extrabold text-slate-900">Laporan hasil latihan</h2>
        <p className="mt-1 text-sm text-slate-600">{period ? `Paket ke-${period.number}, ${period.from} sampai ${period.to}.` : "Paket latihan."} Waktu dipakai sekitar {minutes} menit.</p></div>
      <PrintButton>Cetak atau simpan PDF</PrintButton>
    </div>

    <div className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-2xl bg-emerald-50 p-4"><p className="text-sm text-slate-600">Skor latihan</p><p className="mt-1 text-4xl font-extrabold text-emerald-700" data-testid="tka-score">{a.score}</p><p className="text-sm text-slate-600">{correct} benar dari {review.length} soal</p></div>
      <div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm text-slate-600">Dibanding percobaan sebelumnya</p>
        {delta === null ? <p className="mt-2 flex items-center gap-1.5 font-bold text-slate-700"><Minus className="size-5" aria-hidden="true" />{session ? (prev === undefined ? "Memuat..." : "Ini percobaan pertamamu") : "Masuk untuk melihat perkembangan"}</p>
          : <p className={`mt-2 flex items-center gap-1.5 text-2xl font-extrabold ${delta > 0 ? "text-success" : delta < 0 ? "text-error" : "text-slate-700"}`}>{delta > 0 ? <TrendingUp className="size-6" aria-hidden="true" /> : delta < 0 ? <TrendingDown className="size-6" aria-hidden="true" /> : <Minus className="size-6" aria-hidden="true" />}{delta > 0 ? `Naik ${delta} poin` : delta < 0 ? `Turun ${-delta} poin` : "Sama"}</p>}
        {prev && <p className="text-sm text-slate-600">Sebelumnya {prev.score}</p>}</div>
      <div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm text-slate-600">Tersimpan</p>
        <p className="mt-2 flex items-center gap-1.5 font-bold text-slate-700" role="status">{saved === "saved" ? <><CloudCheck className="size-5 text-success" aria-hidden="true" />Masuk ke riwayat akunmu</> : saved === "failed" ? "Belum tersimpan, periksa koneksi" : session ? "Menyimpan..." : "Tidak tersimpan (belum masuk)"}</p>
        {session && <Link href="/akun/tka" className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-emerald-700 underline-offset-2 hover:underline">Lihat progres semua percobaan<ArrowRight className="size-4" aria-hidden="true" /></Link>}</div>
    </div>

    <div><h3 className="text-lg font-bold text-slate-900">Kemampuan per bagian</h3>
      <ul className="mt-3 space-y-3">{a.elements.map(e => { const pct = e.pct ?? 0, m = masteryOf(pct); return <li key={e.element}>
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm"><span className="font-semibold text-slate-800">{e.element}</span><span className={`font-bold ${tone[m]}`}>{e.right} dari {e.total} benar, {masteryLabel[m]}</span></div>
        <progress className={`progress mt-1 h-2.5 w-full ${bar[m]}`} value={pct} max={100} aria-label={`${e.element}: ${pct} persen benar`} /></li>; })}</ul>
      <p className="mt-2 text-xs text-slate-500">Sudah kuat: 80 persen benar ke atas. Cukup: 60 sampai 79. Perlu dilatih: di bawah 60.</p></div>

    <div><h3 className="text-lg font-bold text-slate-900">Fokus latihan berikutnya</h3>
      {!focus.length ? <p className="mt-2 rounded-xl bg-emerald-50 p-4 text-sm text-slate-700">Semua indikator pada paket ini sudah benar. Kerjakan paket berikutnya untuk menjaga kemampuanmu.</p>
        : <ul className="mt-3 space-y-2">{focus.map(s => { const l = studyLink(s.no); return <li key={s.no} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-100 bg-rose-50/60 p-3 text-sm">
          <span className="min-w-0 flex-1"><b>Soal {s.no}</b> ({s.element}): {s.indicator}.</span>
          {l ? <Link href={l.href} className="inline-flex items-center gap-1 font-bold text-emerald-700 underline-offset-2 hover:underline"><BookOpen className="size-4" aria-hidden="true" />Pelajari {l.label}</Link> : <span className="text-slate-500">Pelajari lewat pembahasan di bawah.</span>}</li>; })}</ul>}</div>

    <div><h3 className="text-lg font-bold text-slate-900">Hasil per indikator</h3>
      <ol className="mt-3 grid gap-2 sm:grid-cols-2">{a.indicators.map(s => { const ok = s.right === 1; return <li key={s.no} className={`flex items-start gap-3 rounded-xl border p-3 text-sm ${ok ? "border-emerald-100 bg-emerald-50/50" : "border-rose-100 bg-rose-50/50"}`}>
        <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-white ${ok ? "bg-emerald-600" : "bg-rose-600"}`}>{ok ? <Check className="size-4" aria-hidden="true" /> : <X className="size-4" aria-hidden="true" />}</span>
        <span className="min-w-0"><b>Soal {s.no}: {ok ? "benar" : "salah"}</b><span className="block text-slate-600">{s.indicator}</span></span></li>; })}</ol></div>

    <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700">
      {period && <p>Paket soal baru tersedia pada {period.nextChange}. Kerjakan lagi tiap paket baru untuk melihat perkembangan dari waktu ke waktu.</p>}
      <p className="mt-1 text-slate-500">Skor ini gambaran latihan di BeSmartKids, bukan nilai atau prediksi hasil TKA resmi.</p></div>
  </section>;
}
