"use client";
import Image from "next/image";
import { Play } from "lucide-react";
import { useState } from "react";
import { chapterVideo } from "@/data/chapter-videos";

/** Video pelajaran bab. Pemutar YouTube (mode tanpa kuki) baru dimuat setelah tombol putar ditekan. */
export function ChapterVideo({ materialId }: { materialId: string }) {
  const [play, setPlay] = useState(false);
  const v = chapterVideo(materialId);
  if (!v) return null;
  return <section aria-labelledby="judul-video-bab" data-testid="video-bab" className="mt-6 grid overflow-hidden rounded-xl border border-base-300 bg-base-100 md:grid-cols-[1.5fr_1fr]">
    <div className="relative aspect-video self-center overflow-hidden bg-neutral">
      {play
        ? <iframe className="absolute inset-0 size-full" src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}?autoplay=1&rel=0&playsinline=1&hl=id&cc_lang_pref=id`} title={`Video pelajaran: ${v.title}`} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        : <button type="button" onClick={() => setPlay(true)} aria-label={`Putar video ${v.title}`} className="group absolute inset-0 size-full cursor-pointer focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-success">
          <Image src={v.poster} alt="" fill sizes="(min-width: 768px) 660px, 100vw" className="object-cover" />
          <span className="absolute inset-0 m-auto grid size-16 place-items-center rounded-full bg-success text-success-content shadow-lg transition motion-safe:group-hover:scale-105"><Play className="ms-1 size-8 fill-current" strokeWidth={1.5} aria-hidden="true" /></span>
        </button>}
    </div>
    <div className="flex flex-col justify-center p-5 sm:p-6">
      <h2 id="judul-video-bab" className="text-xl font-bold">Video pelajaran</h2>
      <p className="mt-2 text-sm leading-6">{v.isi}</p>
      <p className="mt-2 text-sm text-base-content/70">Sekitar {v.menit} menit. Setelah menonton, coba peraganya di bawah.</p>
      <a href={`https://www.youtube.com/watch?v=${v.youtubeId}`} target="_blank" rel="noopener noreferrer" className="link mt-3 self-start text-sm text-success">Buka di YouTube</a>
    </div>
  </section>;
}
