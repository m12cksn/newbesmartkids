"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAccess } from "@/components/auth/AccessProvider";
import "./AjakanBabGratis.css";

export type BabGratis = { classId: number; href: string; title: string; video: { poster: string; menit: number } | null };

/** Ajakan setelah tujuh soal diperiksa: anak memilih kelasnya, lalu Bab 1 gratis kelas itu muncul.
 *  Pemakainya bisa anak-anak, jadi tanpa harga dan tanpa tautan beli. Disembunyikan bagi akun yang sudah masuk. */
export function AjakanBabGratis({ chapters }: { chapters: BabGratis[] }) {
  const { loading, session } = useAccess();
  const [kelas, setKelas] = useState(0);
  const hasil = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!kelas) return;
    const tenang = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    hasil.current?.scrollIntoView({ block: "nearest", behavior: tenang ? "auto" : "smooth" });
  }, [kelas]);
  if (loading || session || chapters.length === 0) return null;
  const bab = chapters.find(c => c.classId === kelas);
  const tumpukan = chapters.filter(c => c.video && [1, 4, 7].includes(c.classId));

  return <section aria-labelledby="ajakan-bab-gratis" data-testid="ajakan-bab-gratis" className="abg">
    <div className="abg-pilih">
      <h2 id="ajakan-bab-gratis">Kamu kelas berapa?</h2>
      <p>Pilih angkanya. Bab 1 untuk kelasmu langsung muncul, gratis.</p>
      <fieldset>
        <legend className="sr-only">Pilih kelas</legend>
        {chapters.map(c => <label key={c.classId} className="abg-angka">
          <input type="radio" name="kelas-bab-gratis" value={c.classId} checked={kelas === c.classId} onChange={() => setKelas(c.classId)} aria-label={`Kelas ${c.classId}`} />
          <span aria-hidden="true">{c.classId}</span>
          <svg viewBox="0 0 100 64" aria-hidden="true"><path pathLength={1} d="M66 7C38 1 9 12 8 33C7 54 36 61 58 58C82 55 95 43 92 27C89 11 66 4 44 8" /></svg>
        </label>)}
      </fieldset>
    </div>

    <div ref={hasil} className="abg-hasil" aria-live="polite">
      {bab ? <div key={bab.classId} className="abg-bab">
        {bab.video && <div className="abg-sampul"><Image src={bab.video.poster} alt="" width={960} height={540} sizes="(min-width: 801px) 420px, 88vw" /></div>}
        <h3>Kelas {bab.classId}: {bab.title}</h3>
        <p>Peraga yang bisa dicoba, latihan yang langsung dicek{bab.video ? `, dan video ${bab.video.menit} menit` : ""}.</p>
        <Link href={bab.href}>Buka Bab 1 Kelas {bab.classId}<ArrowRight className="size-5" aria-hidden="true" /></Link>
      </div> : <div className="abg-tumpukan" aria-hidden="true">
        {tumpukan.map(c => <Image key={c.classId} src={c.video!.poster} alt="" width={960} height={540} sizes="(min-width: 801px) 360px, 72vw" />)}
      </div>}
    </div>
  </section>;
}
