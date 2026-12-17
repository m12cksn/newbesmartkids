import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { cardTones, motifs, Pattern } from "@/components/home/ClassCardArt";
import { TopicArt, topicKind, topicTone } from "./TopicArt";
import type { MaterialItem } from "@/data/materials";

const ink = "#17352a";

/** Simbol matematika yang melayang pelan di latar bagian atas halaman kelas. */
function Glyphs({ items }: { items: string[] }) {
  const spots: CSSProperties[] = [
    { left: "3%", top: "10%" }, { left: "44%", top: "6%" }, { right: "4%", bottom: "8%" },
    { left: "38%", bottom: "6%" }, { right: "36%", top: "14%" }, { left: "6%", bottom: "12%" },
  ];
  const all = [...items, ...items];
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0">{spots.map((s, i) =>
    <span key={i} className={`bsk-drift absolute select-none font-extrabold ${i % 3 === 0 ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"} ${i > 3 ? "hidden md:block" : ""}`}
      style={{ ...s, color: ink, opacity: i % 2 ? 0.16 : 0.24, "--t": `${9 + i * 1.7}s`, "--d": `${-i * 1.3}s`, "--r": `${i % 2 ? -12 : 9}deg`, "--dy": "-12px" } as CSSProperties}>{all[i]}</span>)}</div>;
}

/** Bagian atas halaman kelas: sedikit tulisan, gambar Bab 1 besar dengan satu tombol, lalu deretan bab lain bergambar.
 *  Warna dan pola sama dengan kartu kelas di beranda. */
export function ClassHero({ id, slug, tag, list, free }: { id: number; slug: string; tag: string; phase?: string; list: MaterialItem[]; free: MaterialItem | null }) {
  const tone = cardTones[(id - 1) % cardTones.length];
  const start = free ?? list[0];
  const rest = list.filter(m => m.id !== start?.id);
  return <section aria-labelledby="judul-kelas" className="relative overflow-hidden rounded-2xl border border-neutral/10" style={{ background: tone.bg }}>
    <Pattern kind={id - 1} color={tone.line} id={`hero-${id}`} />
    <Glyphs items={motifs[(id - 1) % motifs.length]} />
    <div className="relative grid grid-cols-[minmax(0,1fr)] items-center gap-6 px-4 py-6 sm:px-10 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12 lg:px-14 lg:py-14">
      <div style={{ color: ink }} className="min-w-0">
        <h1 id="judul-kelas" className="relative inline-block text-5xl font-extrabold leading-none sm:text-7xl lg:text-8xl">Kelas {id}
          <svg viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true" className="absolute -bottom-3 left-0 h-3 w-full sm:-bottom-4 sm:h-4">
            <path d="M4 12C60 4 110 15 160 9s96 -6 136 1" fill="none" stroke="#e8590c" strokeWidth="5" strokeLinecap="round" className="bsk-draw" style={{ "--len": "320" } as CSSProperties} /></svg></h1>
        <p className="mt-6 text-xl font-bold sm:text-2xl">{tag}.</p>
        {rest.length > 0 && <div className="mt-6 hidden lg:block"><ChapterStrip list={rest} /></div>}
      </div>
      {start ? <StartCard classId={id} slug={slug} material={start} free={Boolean(free)} /> : <p className="text-base" style={{ color: ink }}>Bab untuk kelas ini sedang disiapkan.</p>}
      {rest.length > 0 && <div className="min-w-0 lg:hidden"><ChapterStrip list={rest} /></div>}
    </div>
  </section>;
}

/** Kartu besar Bab 1: gambar topik, judul bab, dan satu tombol mulai. */
function StartCard({ classId, slug, material, free }: { classId: number; slug: string; material: MaterialItem; free: boolean }) {
  const kind = topicKind(material.topic, material.title), t = topicTone[kind];
  return <Link href={`/kelas/${slug}/materi/${material.slug}`} aria-label={`Mulai Bab ${material.chapter}: ${material.title}${free ? ", gratis tanpa daftar" : ""}`}
    className="group block overflow-hidden rounded-2xl bg-white shadow-[0_18px_36px_-20px_rgb(23_53_42/0.55)] ring-1 ring-neutral/10 transition hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-success/50">
    <div className="relative h-44 sm:h-52" style={{ background: t.bg, backgroundImage: `radial-gradient(${t.line} 1.2px, transparent 1.3px)`, backgroundSize: "16px 16px" }}>
      <span aria-hidden="true" className="absolute -bottom-6 left-3 select-none text-[8rem] font-extrabold leading-none" style={{ color: "transparent", WebkitTextStroke: `2px ${t.line}` }}>{String(material.chapter).padStart(2, "0")}</span>
      <TopicArt kind={kind} className="absolute right-4 top-1/2 h-[80%] -translate-y-1/2 transition duration-300 group-hover:scale-105" />
      {free && <span className="absolute left-3 top-3 rounded-lg bg-warning px-2.5 py-1 text-sm font-extrabold text-warning-content">Gratis, tanpa daftar</span>}
    </div>
    <div className="p-4 sm:p-5">
      <p className="text-sm font-bold text-success">Bab {material.chapter} Kelas {classId}</p>
      <p className="mt-0.5 text-xl font-extrabold leading-snug text-neutral sm:text-2xl">{material.title}</p>
      <span className="btn btn-success mt-4 h-14 w-full rounded-xl text-lg">Mulai Bab {material.chapter}<ArrowRight className="size-5 transition group-hover:translate-x-1" aria-hidden="true" /></span>
    </div>
  </Link>;
}

/** Deretan bab berikutnya dalam bentuk gambar kecil; geser ke samping di HP. */
function ChapterStrip({ list }: { list: MaterialItem[] }) {
  return <nav aria-label="Bab lainnya">
    <p className="text-sm font-bold" style={{ color: ink }}>{list.length} bab lagi</p>
    <ol className="-mx-4 mt-2 flex gap-2.5 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
      {list.map(m => {
        const kind = topicKind(m.topic, m.title), t = topicTone[kind];
        return <li key={m.id} className="shrink-0">
          <a href={`#bab-${m.chapter}`} title={m.title} className="flex w-24 flex-col items-center gap-1 rounded-xl bg-white/80 p-2 text-center ring-1 ring-neutral/10 transition hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-success/40">
            <span className="relative grid h-14 w-full place-items-center rounded-lg" style={{ background: t.bg }}>
              <TopicArt kind={kind} className="h-11" />
              <span className="absolute left-1 top-1 grid size-5 place-items-center rounded-full bg-white text-[11px] font-extrabold text-neutral">{m.chapter}</span>
            </span>
            <span className="line-clamp-2 text-[11px] font-semibold leading-tight text-neutral">{m.title}</span>
          </a>
        </li>;
      })}
    </ol>
  </nav>;
}

/** Peta urutan bab: nomor bab terhubung garis putus-putus, bisa diklik untuk lompat ke kartunya. */
export function ChapterPath({ list }: { list: MaterialItem[] }) {
  if (list.length < 2) return null;
  return <nav aria-label="Urutan bab" className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
    <ol className="relative flex min-w-max gap-0">
      {list.map((m, i) => <li key={m.id} className="relative w-28 shrink-0 sm:w-36">
        {i < list.length - 1 && <span aria-hidden="true" className="absolute left-1/2 top-5 h-0 w-full border-t-2 border-dashed border-success/40" />}
        <a href={`#bab-${m.chapter}`} aria-label={`Lompat ke kartu bab nomor ${m.chapter}`} title={m.title} className="group relative flex flex-col items-center gap-2 rounded-md px-1 py-1 text-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-success/40">
          <span className="grid size-10 place-items-center rounded-full border-2 border-success bg-base-100 text-base font-extrabold text-success transition group-hover:bg-success group-hover:text-success-content">{m.chapter}</span>
          <span className="line-clamp-2 text-xs font-semibold leading-snug text-base-content/70 group-hover:text-base-content">{m.title}</span>
        </a>
      </li>)}
    </ol>
  </nav>;
}
