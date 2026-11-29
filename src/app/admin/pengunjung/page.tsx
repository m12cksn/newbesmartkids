import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Clock, ExternalLink, MonitorSmartphone, MousePointerClick, ShoppingCart, Users } from "lucide-react";
import { SiteFooter } from "@/components/home/SiteFooter";
import { SiteHeader } from "@/components/home/SiteHeader";
import { SESSION_COOKIE } from "@/lib/access-rules";
import { ambilLaporan, contohLaporan, LANDING_PAGES, type HalamanKey, type Laporan, type SourceRow } from "@/lib/scalev-analytics";
import { authEnabled, sessionFor } from "@/lib/supabase-rpc";

export const metadata: Metadata = { title: "Pengunjung landing page", robots: { index: false } };

const PILIHAN_HALAMAN: { key: HalamanKey; label: string }[] = [
  { key: "reguler", label: LANDING_PAGES.reguler.nama }, { key: "recovery", label: LANDING_PAGES.recovery.nama }, { key: "semua", label: "Semua halaman Scalev" },
];
const PILIHAN_HARI = [7, 14, 30, 90];
const angka = (n: number | null | undefined) => (n ?? 0).toLocaleString("id-ID");
const persen = (a: number, b: number) => (b > 0 ? `${((a / b) * 100).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%` : "–");
const detik = (ms: number | null) => (ms == null ? "–" : ms >= 60_000 ? `${Math.floor(ms / 60_000)} mnt ${Math.round((ms % 60_000) / 1000)} dtk` : `${Math.round(ms / 1000)} dtk`);
const PERANGKAT: Record<string, string> = { mobile: "HP", desktop: "Komputer", tablet: "Tablet" };
const JARINGAN: Record<string, string> = { meta: "Iklan Meta (Facebook/Instagram)", tiktok: "Iklan TikTok", google: "Iklan Google", organic: "Tanpa klik iklan" };
const hariIni = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

async function cekAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;     // dibaca lebih dulu: halaman selalu dirender per permintaan
  if (process.env.PENGUNJUNG_CONTOH === "1") return;               // pratinjau lokal dengan data contoh
  if (!authEnabled) notFound();
  const s = token ? await sessionFor(token).catch(() => null) : null;
  if (!s || s.role !== "admin") redirect(`/masuk?lanjut=/admin/pengunjung${s ? "&alasan=admin" : ""}`);
}

function Kartu({ ikon, judul, nilai, ket }: { ikon: React.ReactNode; judul: string; nilai: string; ket?: string }) {
  return <div className="rounded-2xl border border-base-300 bg-base-100 p-4"><div className="flex items-center gap-2 text-sm text-base-content/70">{ikon}{judul}</div><p className="mt-1 text-2xl font-extrabold">{nilai}</p>{ket && <p className="mt-0.5 text-xs text-base-content/60">{ket}</p>}</div>;
}

function Grafik({ d }: { d: Laporan }) {
  const map = new Map(d.traffic.buckets.map(b => [b.day, b]));
  const hari: { day: string; visitors: number; views: number }[] = [];
  for (let t = new Date(`${d.dari}T00:00:00Z`); t.toISOString().slice(0, 10) <= d.sampai; t = new Date(t.getTime() + 86_400_000)) {
    const k = t.toISOString().slice(0, 10); const b = map.get(k); hari.push({ day: k, visitors: b?.visitors ?? 0, views: b?.views ?? 0 });
  }
  const maks = Math.max(1, ...hari.map(h => h.visitors));
  return <section className="rounded-2xl border border-base-300 bg-base-100 p-4" aria-labelledby="judul-harian">
    <h2 id="judul-harian" className="font-bold">Pengunjung per hari</h2>
    <div className="mt-4 flex h-44 items-end gap-1 overflow-x-auto" role="img" aria-label={`Pengunjung per hari dari ${d.dari} sampai ${d.sampai}`}>
      {hari.map(h => <div key={h.day} className="flex min-w-[14px] flex-1 flex-col items-center justify-end gap-1" title={`${h.day}: ${h.visitors} pengunjung, ${h.views} tampilan`}>
        {h.visitors > 0 && <span className="text-[10px] text-base-content/70">{h.visitors}</span>}
        <div className="w-full rounded-t bg-primary" style={{ height: `${Math.max(2, (h.visitors / maks) * 130)}px`, opacity: h.visitors ? 1 : .25 }} />
        <span className="text-[10px] text-base-content/60">{h.day.slice(8)}</span>
      </div>)}
    </div>
  </section>;
}

function Tabel({ judul, kolom, baris, catatan }: { judul: string; kolom: string; baris: { nama: string; pengunjung: number | null; tampilan: number | null }[]; catatan?: string }) {
  const total = baris.reduce((a, b) => a + (b.pengunjung ?? 0), 0);
  return <section className="min-w-0 rounded-2xl border border-base-300 bg-base-100 p-4">
    <h2 className="font-bold">{judul}</h2>{catatan && <p className="mt-1 text-xs text-base-content/60">{catatan}</p>}
    {baris.length === 0 ? <p className="mt-3 text-sm text-base-content/60">Belum ada data.</p> :
    <div className="mt-3 overflow-x-auto"><table className="table table-sm"><thead><tr><th>{kolom}</th><th className="text-right">Pengunjung</th><th className="text-right">Tampilan</th><th className="hidden w-28 sm:table-cell" /></tr></thead>
      <tbody>{baris.map(b => <tr key={b.nama}><td className="max-w-[16rem] break-words [overflow-wrap:anywhere]">{b.nama}</td><td className="text-right font-semibold">{b.pengunjung == null ? "–" : angka(b.pengunjung)}</td><td className="text-right">{b.tampilan == null ? "–" : angka(b.tampilan)}</td>
        <td className="hidden sm:table-cell"><div className="h-2 rounded bg-base-200"><div className="h-2 rounded bg-primary" style={{ width: `${total ? ((b.pengunjung ?? 0) / total) * 100 : 0}%` }} /></div></td></tr>)}</tbody></table></div>}
  </section>;
}
const keBaris = (rows: SourceRow[], kosong: string) => rows.map(r => ({ nama: r.bucket_kind === "direct" ? kosong : r.bucket_kind === "unknown" ? "Tidak diketahui" : r.value, pengunjung: r.visitors, tampilan: r.views }));

async function Isi({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  await cekAdmin();
  const halaman = (PILIHAN_HALAMAN.some(p => p.key === sp.halaman) ? sp.halaman : "reguler") as HalamanKey;
  const hari = PILIHAN_HARI.includes(Number(sp.hari)) ? Number(sp.hari) : 14;
  const hasil = process.env.PENGUNJUNG_CONTOH === "1" ? { ok: true as const, data: contohLaporan(hari) } : await ambilLaporan(halaman, hari);
  const link = (h: HalamanKey, n: number) => `/admin/pengunjung?halaman=${h}&hari=${n}`;
  return <>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih landing page">
      {PILIHAN_HALAMAN.map(p => <Link key={p.key} href={link(p.key, hari)} className={`btn btn-sm ${p.key === halaman ? "btn-primary" : "btn-outline"}`} aria-current={p.key === halaman ? "page" : undefined}>{p.label}</Link>)}
    </div>
    <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Pilih rentang waktu">
      {PILIHAN_HARI.map(n => <Link key={n} href={link(halaman, n)} className={`btn btn-xs ${n === hari ? "btn-secondary" : "btn-ghost"}`} aria-current={n === hari ? "page" : undefined}>{n} hari</Link>)}
      {halaman !== "semua" && <a href={LANDING_PAGES[halaman].url} target="_blank" rel="noreferrer" className="btn btn-xs btn-ghost gap-1">Buka halaman<ExternalLink className="size-3.5" aria-hidden="true" /></a>}
    </div>
    {!hasil.ok ? <div role="alert" className="alert alert-warning mt-6">{hasil.pesan}</div> : (() => {
      const d = hasil.data, t = d.traffic.totals, f = d.funnel, e = d.engagement;
      const luarNegeri = d.audience.countries.filter(c => c.bucket !== "ID").reduce((a, c) => a + c.visitors, 0);
      return <div className="mt-6 space-y-4">
        <p className="text-sm text-base-content/70">{d.dari} sampai {d.sampai} (WIB). Data dari Scalev Web Analytics, diperbarui sekitar setiap 5 menit.</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Kartu ikon={<Users className="size-4" aria-hidden="true" />} judul="Pengunjung" nilai={angka(t.visitors)} ket={`${angka(t.sessions)} kunjungan, ${angka(t.views)} tampilan`} />
          <Kartu ikon={<Clock className="size-4" aria-hidden="true" />} judul="Rata-rata membaca" nilai={detik(e.avg_page_ms)} ket={e.page_coverage == null ? undefined : `terukur pada ${e.page_coverage.toLocaleString("id-ID")}% kunjungan`} />
          <Kartu ikon={<MousePointerClick className="size-4" aria-hidden="true" />} judul="Membuat pesanan" nilai={angka(f.orders_created)} ket={`${persen(f.views_with_order, f.views)} dari tampilan`} />
          <Kartu ikon={<ShoppingCart className="size-4" aria-hidden="true" />} judul="Pesanan dibayar" nilai={angka(f.orders_paid)} ket={`${persen(f.views_with_paid_order, f.views)} dari tampilan`} />
        </div>
        <Grafik d={d} />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Tabel judul="Materi iklan yang membawa pengunjung" kolom="Materi (utm_content)" baris={keBaris(d.materi, "Tanpa label (langsung)")} catatan="Sentuhan pertama. Nama dengan spasi dan tanda + sudah digabung." />
          <div className="min-w-0 space-y-4">
            <Tabel judul="Sumber" kolom="utm_source" baris={keBaris(d.sumber, "Langsung")} />
            <Tabel judul="Klik iklan" kolom="Jaringan" baris={d.jaringan.map(j => ({ nama: JARINGAN[j.bucket] ?? j.bucket, pengunjung: j.visitors, tampilan: j.views }))} catatan="Dari penanda klik iklan, bukan jumlah klik yang ditagih Meta." />
          </div>
          <Tabel judul="Kampanye" kolom="utm_campaign" baris={keBaris(d.kampanye, "Tanpa kampanye")} />
          <div className="min-w-0 space-y-4">
            <Tabel judul="Perangkat" kolom="Perangkat" baris={d.audience.devices.map(x => ({ nama: PERANGKAT[x.bucket] ?? x.bucket, pengunjung: x.visitors, tampilan: x.views }))} />
            <Tabel judul="Kota" kolom="Kota (perkiraan dari IP)" baris={d.audience.cities.slice(0, 15).map(x => ({ nama: x.bucket.replace(/, ID$/, ""), pengunjung: x.visitors, tampilan: x.views }))}
              catatan={`Hanya kota dengan minimal 5 pengunjung.${luarNegeri ? ` ${angka(luarNegeri)} pengunjung dari luar Indonesia, kemungkinan besar sistem pemeriksa iklan Meta, bukan calon pembeli.` : ""}`} />
          </div>
        </div>
        <p className="text-xs text-base-content/60"><MonitorSmartphone className="mr-1 inline size-3.5" aria-hidden="true" />Data berupa jumlah, tanpa nama atau nomor pengunjung. Satu peramban dihitung satu pengunjung; pengunjung yang menolak pelacakan atau memblokir skrip tidak terhitung. Hari ini: {hariIni()}.</p>
      </div>;
    })()}
  </>;
}

export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <main data-theme="besmartkids" className="min-h-screen bg-base-200 text-base-content"><SiteHeader />
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/admin" className="btn btn-ghost btn-sm mb-3 gap-1"><ArrowLeft className="size-4" aria-hidden="true" />Kelola akun</Link>
      <h1 className="text-3xl font-extrabold">Pengunjung landing page</h1>
      <p className="mt-1 mb-5 text-sm text-base-content/70">Berapa orang membuka halaman penjualan, dari iklan mana, memakai perangkat apa, dan berapa yang memesan.</p>
      <Suspense fallback={<p role="status">Memuat data pengunjung…</p>}><Isi searchParams={searchParams} /></Suspense>
    </div><SiteFooter /></main>;
}
