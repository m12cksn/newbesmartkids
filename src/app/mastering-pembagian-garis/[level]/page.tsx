import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PembagianGarisMastering from "@/components/mastering/PembagianGarisMastering";
import { classes } from "@/components/home/home-data";
import { chapterVideo } from "@/data/chapter-videos";
import { materials } from "@/data/materials";
import { freeMaterialSlugs } from "@/lib/access-rules";
import { LEVELS } from "@/lib/daily-pembagian-garis";
/** Bab 1 gratis Kelas 1–9 untuk ajakan setelah latihan. */
const freeChapters = classes.filter(c => c.id <= 9).flatMap(c => {
  const m = materials.find(x => x.classId === c.id && freeMaterialSlugs.has(x.slug));
  if (!m) return [];
  const v = chapterVideo(m.id);
  return [{ classId: c.id, href: `/kelas/${c.slug}/materi/${m.slug}`, title: m.title, video: v && { poster: v.poster, menit: v.menit } }];
});
export function generateStaticParams() { return LEVELS.map(l => ({ level: `level-${l.id}` })); }
export async function generateMetadata({ params }: { params: Promise<{ level: string }> }): Promise<Metadata> {
  const { level } = await params;
  const info = LEVELS.find(l => `level-${l.id}` === level);
  return { title: info ? `Mastering Pembagian Garis — Level ${info.id}` : "Level tidak ditemukan", description: "Peraga pembagian dengan mencoret dan mengikat garis, lalu tujuh soal pembagian. Paket baru setiap hari pukul 00.00 WIB." };
}
export default async function Page({ params }: { params: Promise<{ level: string }> }) {
  const { level } = await params;
  const info = LEVELS.find(l => `level-${l.id}` === level);
  if (!info) notFound();
  return <PembagianGarisMastering key={info.id} level={info.id} freeChapters={freeChapters} />;
}
