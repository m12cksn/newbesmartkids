"use client";

import { ArrowRight, BookOpen, FileText, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PrintButton } from "@/components/report/PrintButton";
import { elementStats, focusIndicators, indicatorStats, masteryLabel, masteryOf, progressSummary, studyLink, type TkaAttempt } from "@/lib/tka-progress";

const fmt = (s: string) => new Date(s).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
const tone = { kuat: "text-success", cukup: "text-warning-content", latih: "text-error" } as const;
const bar = { kuat: "progress-success", cukup: "progress-warning", latih: "progress-error" } as const;

/** Halaman progres siswa: tren skor semua percobaan, kemampuan per bagian, fokus latihan, dan riwayat. */
export function TkaProgress() {
  const [attempts, setAttempts] = useState<TkaAttempt[] | null>(null);
  const [state, setState] = useState<"loading" | "session" | "error" | "ok">("loading");
  useEffect(() => {
    fetch("/api/tka", { cache: "no-store" }).then(async r => { if (r.status === 401) return setState("session"); const j = (await r.json()) as { attempts?: TkaAttempt[] }; if (!r.ok || !j.attempts) return setState("error"); setAttempts(j.attempts); setState("ok"); }).catch(() => setState("error"));
  }, []);
  if (state === "loading") return <p className="px-4 py-16 text-center text-base-content/60">Memuat progres...</p>;
  if (state === "session") return <section className="mx-auto max-w-md px-4 py-16"><h1 className="text-2xl font-extrabold">Masuk untuk melihat progres</h1><p className="mt-2 text-base-content/70">Progres Simulasi TKA tersimpan di akun siswa.</p><Link href="/masuk?lanjut=/akun/tka" className="btn btn-success mt-4">Masuk</Link></section>;
  if (state === "error" || !attempts) return <p className="px-4 py-16 text-center text-error">Progres belum dapat dimuat. Coba muat ulang halaman.</p>;

  const sum = progressSummary(attempts), ind = indicatorStats(attempts.slice(0, 3)), elems = elementStats(ind), focus = focusIndicators(attempts, 5);
  const series = [...attempts].reverse().slice(-12);
  return <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:py-12 print:p-0">
    <Link href="/akun" className="link link-hover text-sm text-success print:hidden">Kembali ke akun</Link>
    <header className="flex flex-wrap items-end justify-between gap-3 border-b border-base-300 pb-4">
      <div><h1 className="text-3xl font-extrabold">Progres Simulasi TKA Matematika SMP</h1><p className="mt-1 text-sm text-base-content/70">Kemajuanmu dari satu paket ke paket berikutnya, supaya kamu tahu bagian mana yang sudah kuat sebelum TKA sebenarnya.</p></div>
      <div className="flex flex-wrap gap-2 print:hidden"><PrintButton>Cetak atau simpan PDF</PrintButton><Link href="/simulasi-tka" className="btn btn-success btn-sm gap-1">Kerjakan simulasi<ArrowRight className="size-4" aria-hidden="true" /></Link></div>
    </header>

    {!attempts.length ? <p className="rounded-xl border border-dashed border-base-300 bg-base-100 p-6 text-center text-base-content/70" data-testid="tka-empty">Belum ada percobaan tersimpan. Selesaikan satu simulasi (30 soal), lalu progresmu muncul di sini.</p> : <>
      <section aria-labelledby="ringkas"><h2 id="ringkas" className="sr-only">Ringkasan</h2>
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-xl border border-base-300 bg-base-100 p-4"><dt className="text-xs text-base-content/60">Percobaan</dt><dd className="mt-1 text-3xl font-extrabold" data-testid="tka-count">{sum.count}</dd></div>
          <div className="rounded-xl border border-base-300 bg-base-100 p-4"><dt className="text-xs text-base-content/60">Skor terbaik</dt><dd className="mt-1 text-3xl font-extrabold text-success">{sum.best}</dd></div>
          <div className="rounded-xl border border-base-300 bg-base-100 p-4"><dt className="text-xs text-base-content/60">Skor terakhir</dt><dd className="mt-1 flex items-center gap-1.5 text-3xl font-extrabold">{sum.last}{sum.delta !== null && sum.delta !== 0 && (sum.delta > 0 ? <TrendingUp className="size-6 text-success" aria-label={`naik ${sum.delta} poin`} /> : <TrendingDown className="size-6 text-error" aria-label={`turun ${-sum.delta} poin`} />)}</dd>{sum.delta !== null && <dd className="text-xs text-base-content/60">{sum.delta > 0 ? `Naik ${sum.delta} poin` : sum.delta < 0 ? `Turun ${-sum.delta} poin` : "Sama dengan sebelumnya"}</dd>}</div>
          <div className="rounded-xl border border-base-300 bg-base-100 p-4"><dt className="text-xs text-base-content/60">Rata-rata 3 terakhir</dt><dd className="mt-1 text-3xl font-extrabold">{sum.avg3}</dd></div>
        </dl></section>

      <section aria-labelledby="tren"><h2 id="tren" className="text-xl font-bold">Perkembangan skor</h2>
        <svg viewBox="0 0 360 150" className="mt-3 w-full max-w-xl" role="img" aria-label={`Skor tiap percobaan dari yang terlama: ${series.map(a => a.score).join(", ")}`}>
          {[0, 50, 100].map(v => <g key={v}><line x1="30" x2="350" y1={130 - v * 1.1} y2={130 - v * 1.1} stroke="#e2e8f0" /><text x="26" y={133 - v * 1.1} textAnchor="end" fontSize="9" fill="#64748b">{v}</text></g>)}
          <polyline fill="none" stroke="#208f6d" strokeWidth="2.5" points={series.map((a, i) => `${40 + (series.length === 1 ? 150 : (i / (series.length - 1)) * 300)},${130 - a.score * 1.1}`).join(" ")} />
          {series.map((a, i) => { const x = 40 + (series.length === 1 ? 150 : (i / (series.length - 1)) * 300), y = 130 - a.score * 1.1; return <g key={a.id ?? i}><circle cx={x} cy={y} r="4" fill="#208f6d" /><text x={x} y={y - 8} textAnchor="middle" fontSize="9" fontWeight="700" fill="#1f3b30">{a.score}</text></g>; })}
        </svg><p className="text-xs text-base-content/60">Setiap titik adalah satu percobaan, dari yang paling lama ke yang terbaru (paling banyak 12).</p></section>

      <section aria-labelledby="bagian"><h2 id="bagian" className="text-xl font-bold">Kemampuan per bagian</h2><p className="text-sm text-base-content/60">Dihitung dari {Math.min(3, attempts.length)} percobaan terakhir.</p>
        <ul className="mt-3 space-y-3">{elems.map(e => { const pct = e.pct ?? 0, m = masteryOf(pct); return <li key={e.element}>
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm"><span className="font-semibold">{e.element}</span><span className={`font-bold ${tone[m]}`}>{pct} persen benar, {masteryLabel[m]}</span></div>
          <progress className={`progress mt-1 h-2.5 w-full ${bar[m]}`} value={pct} max={100} aria-label={`${e.element}: ${pct} persen benar`} /></li>; })}</ul></section>

      <section aria-labelledby="fokus" className="rounded-xl border-s-4 border-warning bg-warning/10 p-4"><h2 id="fokus" className="text-xl font-bold">Yang perlu dilatih lebih dulu</h2>
        {!focus.length ? <p className="mt-2 text-sm">Semua indikator pada percobaan terakhir sudah benar. Pertahankan dengan mengerjakan paket baru.</p>
          : <ul className="mt-3 space-y-2 text-sm">{focus.map(s => { const l = studyLink(s.no); return <li key={s.no} className="flex flex-wrap items-center justify-between gap-2"><span className="min-w-0 flex-1"><b>Soal {s.no}</b> ({s.element}): {s.indicator}. Benar {s.right} dari {s.tries} percobaan.</span>
            {l ? <Link href={l.href} className="inline-flex items-center gap-1 font-bold text-success hover:underline"><BookOpen className="size-4" aria-hidden="true" />Pelajari {l.label}</Link> : null}</li>; })}</ul>}</section>

      <section aria-labelledby="riwayat-tka"><h2 id="riwayat-tka" className="text-xl font-bold">Riwayat percobaan</h2>
        <ol className="mt-3 divide-y divide-base-300 overflow-hidden rounded-xl border border-base-300 bg-base-100 text-sm">{attempts.map((a, i) => <li key={a.id ?? i} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <span><span className="font-semibold">{a.part || "Paket latihan"}</span><span className="block text-xs text-base-content/60">{fmt(a.at)}</span></span>
          <span className="flex items-center gap-3"><b>{a.correct}/{a.total} benar, skor {a.score}</b>{a.id && <Link href={`/akun/hasil/${a.id}`} prefetch={false} className="inline-flex items-center gap-1 text-success hover:underline print:hidden"><FileText className="size-4" aria-hidden="true" />Pembahasan</Link>}</span></li>)}</ol></section>
    </>}
    <p className="text-xs text-base-content/60">Skor di halaman ini adalah gambaran latihan di BeSmartKids, bukan nilai atau prediksi hasil TKA resmi. Orang tua bisa melihat ringkasannya di <Link href="/akun/laporan" className="link">laporan belajar</Link>.</p>
  </div>;
}
