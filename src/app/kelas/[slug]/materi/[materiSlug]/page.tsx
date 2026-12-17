import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import GradeThreePlaneElements from "@/components/learn/GradeThreePlaneElements";
import GradeTwoCounting from "@/components/learn/GradeTwoCounting";
import GradeTwoShapes from "@/components/learn/GradeTwoShapes";
import GradeTwoPositionPatterns from "@/components/learn/GradeTwoPositionPatterns";
import GradeTwoMeasurement from "@/components/learn/GradeTwoMeasurement";
import GradeTwoFractions from "@/components/learn/GradeTwoFractions";
import GradeThreeMeasurement from "@/components/learn/GradeThreeMeasurement";
import GradeThreeMathSentences from "@/components/learn/GradeThreeMathSentences";
import GradeSixFractionsDecimals from "@/components/learn/GradeSixFractionsDecimals";
import CambridgeRatio from "@/components/learn/CambridgeRatio";
import CambridgeFractions from "@/components/learn/CambridgeFractions";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { classes } from "@/components/home/home-data";
import { LearnExperience } from "@/components/learn/LearnExperience";
import { getLearnSteps } from "@/data/learn-lessons";
import { getMaterialBySlug, getMaterialsByClass, materials } from "@/data/materials";
import { freeMaterialSlugs } from "@/lib/access-rules";
import { FreeChapterNext } from "@/components/auth/FreeChapterNext";
import { getQuestionsByMaterial } from "@/data/questions";
import { SiteFooter } from "@/components/home/SiteFooter";
import { SiteHeader } from "@/components/home/SiteHeader";
import { chapterComponents } from "@/chapters/registry/components.generated";

export function generateStaticParams() {
  return materials.flatMap((material) => {
    const classItem = classes.find((item) => item.id === material.classId);
    return classItem ? [{ slug: classItem.slug, materiSlug: material.slug }] : [];
  });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; materiSlug: string }> }): Promise<Metadata> {
  const { slug, materiSlug } = await params;
  const c = classes.find(item => item.slug === slug), m = getMaterialBySlug(materiSlug);
  if (!c || !m || m.classId !== c.id) return {};
  const title = `${m.title} Kelas ${c.id}`, description = `${m.description} Latihan dan evaluasi interaktif Kurikulum Merdeka di BeSmartKids.`, url = `/kelas/${c.slug}/materi/${m.slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title: `${title} | BeSmartKids`, description, url, type: "article" } };
}

async function MaterialPageContent({ params }: { params: Promise<{ slug: string; materiSlug: string }> }) {
  const { slug, materiSlug } = await params;
  const classItem = classes.find((item) => item.slug === slug);
  const material = getMaterialBySlug(materiSlug);
  if (!classItem || !material || material.classId !== classItem.id) notFound();
  // Bab gratis ditutup dengan ajakan ke bab berikutnya (paket kelas di Scalev).
  const cta = freeMaterialSlugs.has(material.slug)
    ? <FreeChapterNext classId={classItem.id} classSlug={classItem.slug} nextChapters={getMaterialsByClass(classItem.id).filter(m => m.id !== material.id).sort((a, b) => a.chapter - b.chapter).map(m => ({ chapter: m.chapter, title: m.title }))} />
    : null;

  if (material.id === "kelas-2-pengukuran") {
    return <main data-theme="besmartkids" className="min-h-screen bg-base-200 text-base-content"><SiteHeader /><div className="mx-auto max-w-6xl px-4 pt-5 sm:px-8"><Link href={`/kelas/${classItem.slug}`} className="link link-hover inline-flex items-center gap-1 text-sm text-success"><ArrowLeft className="size-4" aria-hidden="true" />Kembali ke kelas 2</Link></div><GradeTwoMeasurement />{cta}<SiteFooter /></main>;
  }
  if (material.id === "kelas-2-pecahan") {
    return <main data-theme="besmartkids" className="min-h-screen bg-base-200 text-base-content"><SiteHeader /><div className="mx-auto max-w-6xl px-4 pt-5 sm:px-8"><Link href={`/kelas/${classItem.slug}`} className="link link-hover inline-flex items-center gap-1 text-sm text-success"><ArrowLeft className="size-4" aria-hidden="true" />Kembali ke kelas 2</Link></div><GradeTwoFractions />{cta}<SiteFooter /></main>;
  }
  if (material.id === "kelas-2-posisi-pola") {
    return <main data-theme="besmartkids" className="min-h-screen bg-base-200 text-base-content"><SiteHeader /><div className="mx-auto max-w-6xl px-4 pt-5 sm:px-8"><Link href={`/kelas/${classItem.slug}`} className="link link-hover inline-flex items-center gap-1 text-sm text-success"><ArrowLeft className="size-4" aria-hidden="true" />Kembali ke kelas 2</Link></div><GradeTwoPositionPatterns />{cta}<SiteFooter /></main>;
  }
  if (material.id === "kelas-2-bentuk-sekitar") {
    return <main data-theme="besmartkids" className="min-h-screen bg-base-200 text-base-content"><SiteHeader /><div className="mx-auto max-w-6xl px-4 pt-5 sm:px-8"><Link href={`/kelas/${classItem.slug}`} className="link link-hover inline-flex items-center gap-1 text-sm text-success"><ArrowLeft className="size-4" aria-hidden="true" />Kembali ke kelas 2</Link></div><GradeTwoShapes />{cta}<SiteFooter /></main>;
  }
  if (material.id === "kelas-2-membilang-50") {
    return <main data-theme="besmartkids" className="min-h-screen bg-base-200 text-base-content"><SiteHeader /><div className="mx-auto max-w-6xl px-4 pt-5 sm:px-8"><Link href={`/kelas/${classItem.slug}`} className="link link-hover text-sm text-success">← Kembali ke kelas 2</Link></div><GradeTwoCounting />{cta}<SiteFooter /></main>;
  }
  if (material.id === "kelas-3-unsur-bangun-datar") {
    return <main data-theme="besmartkids" className="min-h-screen bg-base-200 text-base-content"><SiteHeader /><div className="mx-auto max-w-6xl px-4 pt-5 sm:px-8"><Link href={`/kelas/${classItem.slug}`} className="link link-hover text-sm text-success">← Kembali ke kelas 3</Link></div><GradeThreePlaneElements />{cta}<SiteFooter /></main>;
  }

  if (material.id === "kelas-3-pengukuran-panjang-berat") {
    return <main data-theme="besmartkids" className="min-h-screen bg-base-200 text-base-content"><SiteHeader /><div className="mx-auto max-w-6xl px-4 pt-5 sm:px-8"><Link href={`/kelas/${classItem.slug}`} className="link link-hover text-sm text-success">← Kembali ke kelas 3</Link></div><GradeThreeMeasurement />{cta}<SiteFooter /></main>;
  }

  if (material.id === "kelas-3-kalimat-matematika") {
    return <main data-theme="besmartkids" className="min-h-screen bg-base-200 text-base-content"><SiteHeader /><div className="mx-auto max-w-6xl px-4 pt-5 sm:px-8"><Link href={`/kelas/${classItem.slug}`} className="link link-hover text-sm text-success">← Kembali ke kelas 3</Link></div><GradeThreeMathSentences />{cta}<SiteFooter /></main>;
  }



  if (material.id === "kelas-6-pecahan-desimal") {
    return <main data-theme="besmartkids" className="min-h-screen bg-base-200 text-base-content"><SiteHeader /><div className="mx-auto max-w-6xl px-4 pt-5 sm:px-8"><Link href={`/kelas/${classItem.slug}`} className="link link-hover text-sm text-success">← Kembali ke kelas 6</Link></div><GradeSixFractionsDecimals />{cta}<SiteFooter /></main>;
  }

  if (material.id === "cambridge-grade-6-ratio") {
    return <main data-theme="besmartkids" className="min-h-screen bg-base-200 text-base-content"><SiteHeader /><div className="mx-auto max-w-6xl px-4 pt-5 sm:px-8"><Link href={`/kelas/${classItem.slug}`} className="link link-hover text-sm text-success">← Back to Grade 6</Link></div><CambridgeRatio />{cta}<SiteFooter /></main>;
  }

  if (material.id === "cambridge-grade-6-fractions") {
    return <main data-theme="besmartkids" className="min-h-screen bg-base-200 text-base-content"><SiteHeader /><div className="mx-auto max-w-6xl px-4 pt-5 sm:px-8"><Link href={`/kelas/${classItem.slug}`} className="link link-hover text-sm text-success">← Back to Grade 6</Link></div><CambridgeFractions />{cta}<SiteFooter /></main>;
  }




  // Bab dari src/chapters/<id>/ dirender otomatis; tidak perlu menambah cabang if baru di file ini.
  const Chapter = chapterComponents[material.id];
  if (Chapter) {
    return <main data-theme="besmartkids" className="min-h-screen bg-base-200 text-base-content"><SiteHeader /><div className="mx-auto max-w-6xl px-4 pt-5 sm:px-8"><Link href={`/kelas/${classItem.slug}`} className="link link-hover inline-flex items-center gap-1 text-sm text-success"><ArrowLeft className="size-4" aria-hidden="true" />Kembali ke kelas {classItem.id}</Link></div><Chapter />{cta}<SiteFooter /></main>;
  }
  return <main data-theme="besmartkids" className="min-h-screen bg-base-200 text-base-content"><SiteHeader /><div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12"><Link href={`/kelas/${classItem.slug}`} className="btn btn-ghost btn-sm mb-6 px-0 text-base-content/60 hover:bg-transparent hover:text-success">&lt;- Kembali ke materi kelas {classItem.id}</Link><LearnExperience steps={getLearnSteps(material.slug)} materialTitle={material.title} questions={getQuestionsByMaterial(material.id)} /></div>{cta}<SiteFooter /></main>;
}

export default function MaterialPage({ params }: { params: Promise<{ slug: string; materiSlug: string }> }) {
  return <Suspense fallback={<div className="min-h-screen bg-base-100" />}><MaterialPageContent params={params} /></Suspense>;
}
