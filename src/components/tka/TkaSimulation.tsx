"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, Flag, Layers3, RotateCcw, XCircle } from "lucide-react";
import type { TkaQuestion } from "@/lib/tka-types";
import { TkaFigureView } from "./TkaFigures";
import { TkaReport, type TkaReviewItem } from "./TkaReport";

const DURATION_SECONDS = 75 * 60;
const letters = ["A", "B", "C", "D"];
function formatTime(seconds: number) {
  return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
}
function sameSet(a: number[] = [], b: number[] = []) {
  return a.length === b.length && a.every(value => b.includes(value));
}

function QuestionVisual({ type }: { type: NonNullable<TkaQuestion["visual"]> }) {
  if (type === "brick") return (
    <div className="overflow-x-auto rounded-xl border border-amber-200 bg-[#fffed1] p-4">
      <svg viewBox="0 0 560 275" role="img" aria-label="Susunan batu bata persegi panjang dan segitiga dalam tiga tingkat" className="mx-auto w-full max-w-2xl">
        <text x="280" y="28" textAnchor="middle" className="fill-slate-900 text-[19px] font-bold">Susunan Batu Bata</text>
        <text x="280" y="51" textAnchor="middle" className="fill-slate-900 text-[16px] font-semibold">Persegi Panjang dan Segitiga</text>
        {[0,1,2].map((row) => {
          const y = 80 + row * 61;
          const count = row + 1;
          return <g key={row}>
            {Array.from({ length: count }, (_, i) => <polygon key={"t"+i} points={(160 + i * 90)+","+y+" "+(195 + i * 90)+","+(y+52)+" "+(125 + i * 90)+","+(y+52)} fill="#d9d9d9" stroke="#475569" strokeWidth="2" />)}
            {Array.from({ length: count + 1 }, (_, i) => <rect key={"b"+i} x={105 + i * 70} y={y+52} width="62" height="18" rx="2" fill="#d9d9d9" stroke="#475569" strokeWidth="2" />)}
            <text x="450" y={y+35} className="fill-slate-800 text-[14px] font-semibold">Tingkat {row+1}</text>
          </g>;
        })}
      </svg>
    </div>
  );
  if (type === "chart") return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="mb-3 text-sm font-bold text-slate-700">Pengunjung Perpustakaan</p>
      <svg viewBox="0 0 560 260" role="img" aria-label="Diagram batang jumlah pengunjung perpustakaan: Senin 24, Selasa 31, Rabu 19, Kamis 36" className="w-full">
        {[0,10,20,30,40].map(n => <g key={n}><line x1="62" x2="530" y1={215-n*4.5} y2={215-n*4.5} stroke="#e2e8f0"/><text x="48" y={220-n*4.5} textAnchor="end" className="fill-slate-500 text-[12px]">{n}</text></g>)}
        {[["Senin",24],["Selasa",31],["Rabu",19],["Kamis",36]].map(([day,n],i) => <g key={day}><rect x={100+i*108} y={215-(Number(n)*4.5)} width="54" height={Number(n)*4.5} rx="6" fill={i===3 ? "#f59e0b" : "#10b981"}/><text x={127+i*108} y={204-Number(n)*4.5} textAnchor="middle" className="fill-slate-700 text-[13px] font-bold">{n}</text><text x={127+i*108} y="240" textAnchor="middle" className="fill-slate-600 text-[13px]">{day}</text></g>)}
        <line x1="62" x2="530" y1="215" y2="215" stroke="#64748b" strokeWidth="2"/>
      </svg>
    </div>
  );
  if (type === "grid") return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="mb-2 text-sm font-bold text-slate-700">Bidang koordinat</p>
      <svg viewBox="0 0 360 270" role="img" aria-label="Bidang koordinat dengan titik P pada koordinat 2, 3" className="mx-auto w-full max-w-md">
        {[0,1,2,3,4,5,6].map(n => <g key={n}><line x1={54+n*38} x2={54+n*38} y1="28" y2="230" stroke="#e2e8f0"/><line x1="44" x2="320" y1={218-n*30} y2={218-n*30} stroke="#e2e8f0"/><text x={54+n*38} y="248" textAnchor="middle" className="fill-slate-500 text-[11px]">{n}</text><text x="35" y={222-n*30} textAnchor="middle" className="fill-slate-500 text-[11px]">{n}</text></g>)}
        <line x1="54" x2="54" y1="26" y2="230" stroke="#334155" strokeWidth="2"/><line x1="44" x2="320" y1="218" y2="218" stroke="#334155" strokeWidth="2"/>
        <circle cx="130" cy="128" r="7" fill="#059669"/><text x="141" y="122" className="fill-emerald-800 text-[14px] font-bold">P (2, 3)</text>
      </svg>
    </div>
  );
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="mb-3 text-sm font-bold text-slate-700">Sketsa taman</p>
      <svg viewBox="0 0 500 190" role="img" aria-label="Taman persegi panjang dengan panjang 12 meter dan lebar 8 meter, jalan selebar 1 meter di bagian dalam" className="mx-auto w-full max-w-xl">
        <rect x="94" y="34" width="300" height="112" rx="2" fill="#dcfce7" stroke="#047857" strokeWidth="3"/>
        <rect x="94" y="34" width="300" height="16" fill="#fbbf24" stroke="#b45309" strokeWidth="1.5"/>
        <text x="244" y="28" textAnchor="middle" className="fill-slate-700 text-[14px] font-semibold">12 m</text>
        <text x="244" y="47" textAnchor="middle" className="fill-amber-900 text-[11px] font-bold">Jalan 1 m</text>
        <text x="245" y="103" textAnchor="middle" className="fill-emerald-900 text-[16px] font-bold">Taman</text>
        <text x="405" y="95" className="fill-slate-700 text-[14px] font-semibold">8 m</text>
      </svg>
    </div>
  );
}

const defaultIndicator = (index: number) => ({
  element: ["Bilangan", "Aljabar", "Geometri dan Pengukuran", "Data dan Ketidakpastian"][index % 4],
  subelement: ["Bilangan dan Operasi", "Pola dan Relasi", "Pengukuran", "Penyajian Data"][index % 4],
  competency: "Memahami, menerapkan, dan menalar konsep matematika dalam situasi sehari-hari.",
  indicator: "Menyelesaikan masalah numerasi dengan memilih strategi yang tepat."
});

export type TkaPeriod = { number: number; from: string; to: string; nextChange: string };
export function TkaSimulation({ questions, period }: { questions: TkaQuestion[]; period?: TkaPeriod }) {
  const tkaQuestions = questions;
  const [phase, setPhase] = useState<"intro" | "quiz" | "result">("intro");
  const [current, setCurrent] = useState(0);
  const [seconds, setSeconds] = useState(DURATION_SECONDS);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [multiAnswers, setMultiAnswers] = useState<Record<number, number[]>>({});
  const [statementAnswers, setStatementAnswers] = useState<Record<number, boolean[]>>({});
  const [marked, setMarked] = useState<number[]>([]);
  const [attemptId, setAttemptId] = useState(0);

  useEffect(() => {
    if (phase !== "quiz") return;
    const timer = window.setInterval(() => setSeconds(value => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const view = phase === "quiz" && seconds === 0 ? "result" : phase;

  const isCorrect = (item: TkaQuestion, index: number) => {
    if (item.format === "multiple") {
      return sameSet(multiAnswers[index], item.answerIndices || []);
    }
    if (item.format === "statements") return (statementAnswers[index] || []).length === item.statements?.length && item.statements?.every((statement, i) => statementAnswers[index]?.[i] === statement.correct);
    return answers[index] === item.answer;
  };
  const correctCount = tkaQuestions.reduce((total, item, index) => total + (isCorrect(item, index) ? 1 : 0), 0);
  const question = tkaQuestions[current];
  const isAnswered = (item: TkaQuestion, index: number) => item.format === "multiple"
    ? (multiAnswers[index]?.length || 0) > 0
    : item.format === "statements"
      ? (statementAnswers[index]?.length === item.statements?.length && statementAnswers[index]?.every(value => value !== undefined))
      : answers[index] !== undefined;
  const answeredCount = tkaQuestions.filter(isAnswered).length;
  /** Ringkasan jawaban dan kunci tiap soal untuk laporan dan riwayat akun. */
  const reviewItems = (): TkaReviewItem[] => tkaQuestions.map((item, index) => {
    const lt = (i: number) => letters[i] + (item.optionFigures ? "" : ". " + item.options[i]);
    const labels = item.optionLabels || ["Benar", "Salah"];
    const submitted = item.format === "multiple" ? ((multiAnswers[index] || []).slice().sort().map(lt).join("; ") || "(tidak dijawab)")
      : item.format === "statements" ? (item.statements || []).map((st, i) => "Pernyataan " + (i + 1) + ": " + (statementAnswers[index]?.[i] === undefined ? "-" : labels[statementAnswers[index][i] ? 0 : 1])).join("; ")
      : answers[index] === undefined ? "(tidak dijawab)" : lt(answers[index]);
    const expected = item.format === "multiple" ? (item.answerIndices || []).map(lt).join("; ") : item.format === "statements" ? (item.statements || []).map((st, i) => "Pernyataan " + (i + 1) + ": " + labels[st.correct ? 0 : 1]).join("; ") : lt(item.answer);
    return { number: index + 1, prompt: item.prompt, submitted, expected, explanation: item.explanation, correct: isCorrect(item, index), options: item.format === "statements" || item.optionFigures ? undefined : item.options };
  });

  function startAgain() {
    setAttemptId(0); setCurrent(0); setSeconds(DURATION_SECONDS); setAnswers({}); setMultiAnswers({}); setStatementAnswers({}); setMarked([]); setPhase("intro");
  }
  function toggleMulti(index: number, optionIndex: number) {
    setMultiAnswers(existing => {
      const selected = existing[index] || [];
      return { ...existing, [index]: selected.includes(optionIndex) ? selected.filter(n => n !== optionIndex) : [...selected, optionIndex] };
    });
  }

  if (view === "intro") return (
    <section className="mx-auto max-w-6xl overflow-hidden rounded-[28px] border border-emerald-100 bg-white shadow-[0_24px_70px_-32px_rgba(15,77,56,.35)]">
      <div className="relative overflow-hidden bg-gradient-to-br from-[#064e3b] via-[#087f5b] to-[#10a36e] px-6 py-9 text-white sm:px-12 sm:py-12">
        <div className="absolute -right-12 -top-24 size-72 rounded-full border-[28px] border-white/5"/><div className="absolute -bottom-28 right-40 size-56 rounded-full bg-emerald-300/10 blur-2xl"/>
        <div className="relative max-w-3xl"><span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.16em]"><Layers3 className="size-4"/> Simulasi latihan BeSmartKids</span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl">TKA Matematika SMP</h1>{period&&<p className="mt-3 text-sm text-emerald-50" data-testid="tka-period">Paket ke-{period.number}, berlaku {period.from} sampai {period.to}. Soal berganti pada {period.nextChange}.</p>}<p className="mt-4 max-w-2xl text-base leading-7 text-emerald-50 sm:text-lg">Latihan numerasi dengan konteks, diagram, tabel, dan ragam bentuk soal seperti yang kamu temui pada contoh.</p>
          <div className="mt-7 flex flex-wrap gap-3"><span className="rounded-xl border border-white/15 bg-white/10 px-4 py-3"><b className="block text-xl">{tkaQuestions.length} soal</b><small className="text-emerald-50">latihan campuran</small></span><span className="rounded-xl border border-white/15 bg-white/10 px-4 py-3"><b className="block text-xl">75 menit</b><small className="text-emerald-50">waktu simulasi</small></span><span className="rounded-xl border border-white/15 bg-white/10 px-4 py-3"><b className="block text-xl">3 format</b><small className="text-emerald-50">pilihan dan kategori</small></span></div>
        </div>
      </div>
      <div className="grid gap-8 p-6 sm:grid-cols-[1.2fr_.8fr] sm:p-10">
        <div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-emerald-700">Sebelum mulai</p><h2 className="mt-2 text-2xl font-extrabold text-slate-900">Kerjakan seperti simulasi sungguhan</h2><p className="mt-3 leading-7 text-slate-600">Pilih satu jawaban untuk soal pilihan ganda, beberapa jawaban untuk pilihan ganda kompleks, dan tandai Benar atau Salah pada setiap pernyataan. Kamu bisa menandai soal dan meninjau kembali sebelum selesai.</p><button type="button" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-700 px-6 font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-emerald-800" onClick={() => { setAttemptId(Date.now()); setPhase("quiz"); }}>Mulai simulasi <span className="ml-2">→</span></button><p className="mt-3 text-xs text-slate-500">Latihan mandiri BeSmartKids, bukan naskah resmi TKA.</p></div>
        <aside className="rounded-2xl border border-slate-200 bg-slate-50 p-5"><h3 className="font-bold text-slate-900">Yang akan kamu temui</h3><ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600"><li>✓ Soal kontekstual dan penalaran</li><li>✓ Diagram, grafik, koordinat, dan sketsa</li><li>✓ Pilihan ganda kompleks</li><li>✓ Kategori Benar/Salah per pernyataan</li><li>✓ Hasil dan pembahasan setiap nomor</li></ul></aside>
      </div>
    </section>
  );

  if (view === "result") {
    const score = Math.round((correctCount / tkaQuestions.length) * 100);
    return <section className="mx-auto max-w-6xl"><div className="rounded-[28px] border border-emerald-100 bg-white p-6 shadow-xl sm:p-10"><div className="mx-auto max-w-2xl text-center"><div className="mx-auto grid size-16 place-items-center rounded-2xl bg-emerald-50 text-emerald-700"><CheckCircle2 className="size-9"/></div><p className="mt-5 text-xs font-extrabold uppercase tracking-[.16em] text-emerald-700">Simulasi selesai</p><h1 className="mt-2 text-3xl font-extrabold text-slate-900">Hasil latihanmu</h1><p className="mt-3 text-slate-600">Tinjau kembali langkah penyelesaian dan tipe soal yang perlu dilatih.</p><div className="mt-7 grid grid-cols-3 gap-3"><div className="rounded-2xl bg-emerald-50 p-4"><p className="text-xs text-slate-500">Nilai</p><p className="mt-1 text-3xl font-extrabold text-emerald-700">{score}</p></div><div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Benar</p><p className="mt-1 text-3xl font-extrabold">{correctCount}</p></div><div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Belum benar</p><p className="mt-1 text-3xl font-extrabold">{tkaQuestions.length-correctCount}</p></div></div><button type="button" onClick={startAgain} className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 font-bold text-slate-700 hover:bg-slate-50"><RotateCcw className="size-4"/> Ulangi simulasi</button></div></div>
      <TkaReport review={reviewItems()} usedSeconds={DURATION_SECONDS - seconds} period={period} attemptKey={`${period?.number ?? 0}-${attemptId}`} />
      <div className="mt-9 space-y-4"><h2 className="text-2xl font-extrabold text-slate-900">Tinjau soal dan pembahasan</h2>{tkaQuestions.map((item,index)=>{const correct=isCorrect(item,index);return <article key={index} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><div className="flex gap-3">{correct?<CheckCircle2 className="mt-1 size-5 shrink-0 text-emerald-600"/>:<XCircle className="mt-1 size-5 shrink-0 text-rose-600"/>}<div className="min-w-0 flex-1"><p className="text-sm font-bold text-emerald-700">Soal {index+1} · {item.format==="multiple"?"Pilihan Ganda Kompleks":item.format==="statements"?"Kategori Benar/Salah":"Pilihan Ganda"}</p><p className="mt-2 whitespace-pre-line font-semibold leading-7 text-slate-900">{item.prompt}</p>{item.visual&&<div className="mt-4"><QuestionVisual type={item.visual}/></div>}{item.figure&&<div className="mt-4"><TkaFigureView figure={item.figure}/></div>}{item.format==="statements"?<div className="mt-4 space-y-2">{item.statements?.map((s,i)=><p key={i} className="rounded-lg bg-slate-50 p-3 text-sm">{s.text} <b>· Jawaban: {(item.optionLabels||["Benar","Salah"])[s.correct?0:1]}</b></p>)}</div>:<p className="mt-3 text-sm text-slate-600">Jawaban benar: <b>{item.format==="multiple"?item.options.filter((_,i)=>(item.answerIndices||[]).includes(i)).map(o=>letters[item.options.indexOf(o)]+(item.optionFigures?"":". "+o)).join(", "):letters[item.answer]+(item.optionFigures?"":". "+item.options[item.answer])}</b></p>}<p className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/70 p-4 text-sm leading-6 text-slate-700">{item.explanation}</p></div></div></article>})}</div></section>;
  }

  const indicator = question.indicator || defaultIndicator(current);
  return <section className="mx-auto max-w-6xl">
    <div className="sticky top-16 z-20 mb-4 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[11px] font-extrabold uppercase tracking-[.16em] text-emerald-700">Simulasi TKA Matematika SMP</p><p className="mt-1 text-sm font-bold text-slate-800">Soal {current+1} <span className="font-normal text-slate-400">/ {tkaQuestions.length}</span></p></div><div className="flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 font-mono text-lg font-bold text-white"><Clock3 className="size-4 text-emerald-300"/>{formatTime(seconds)}</div></div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-600 transition-all" style={{width: answeredCount/tkaQuestions.length*100+"%"}}/></div></div>
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_250px]">
      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-blue-100 bg-[#eff5ff] px-5 py-4 sm:px-7"><div className="flex items-center gap-2 text-sm font-extrabold text-blue-900"><Layers3 className="size-4"/><span>Hierarki Indikator</span></div><dl className="mt-3 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[112px_1fr]"><dt className="font-semibold text-slate-600">Elemen:</dt><dd>{indicator.element}</dd><dt className="font-semibold text-slate-600">Subelemen:</dt><dd>{indicator.subelement}</dd><dt className="font-semibold text-slate-600">Kompetensi:</dt><dd>{indicator.competency}</dd><dt className="font-semibold text-slate-600">Indikator:</dt><dd>{indicator.indicator}</dd></dl></div>
        <div className="p-5 sm:p-7"><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-bold text-slate-400">LATIHAN · {String(current+1).padStart(2,"0")}</span><span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-extrabold text-orange-800">{question.format==="multiple"?"Pilihan Ganda Kompleks":question.format==="statements"?"Pilihan Ganda Kompleks · Kategori":"Pilihan Ganda"}</span><button type="button" onClick={()=>setMarked(items=>items.includes(current)?items.filter(item=>item!==current):[...items,current])} className={"ml-auto inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold "+(marked.includes(current)?"bg-amber-100 text-amber-800":"text-slate-500 hover:bg-slate-100")}><Flag className="size-3.5"/>{marked.includes(current)?"Ditandai":"Tandai"}</button></div>
          <h1 className="mt-5 whitespace-pre-line text-base font-medium leading-7 text-slate-800 sm:text-lg">{question.prompt}</h1>
          {question.visual&&<div className="mt-5"><QuestionVisual type={question.visual}/></div>}{question.figure&&<div className="mt-5"><TkaFigureView figure={question.figure}/></div>}
          {question.format==="statements"?<div className="mt-5 overflow-hidden rounded-xl border border-slate-200"><div className="grid grid-cols-[1fr_76px_76px] bg-blue-50 text-xs font-extrabold text-blue-900 sm:grid-cols-[1fr_100px_100px]"><div className="p-3">Pernyataan</div><div className="border-l border-blue-100 p-3 text-center">{(question.optionLabels||["Benar","Salah"])[0]}</div><div className="border-l border-blue-100 p-3 text-center">{(question.optionLabels||["Benar","Salah"])[1]}</div></div>{question.statements?.map((statement,i)=><div key={i} className="grid grid-cols-[1fr_76px_76px] border-t border-slate-200 text-sm sm:grid-cols-[1fr_100px_100px]"><div className="p-3 leading-6 text-slate-700 sm:p-4">{statement.text}</div>{[true,false].map(value=><label key={String(value)} className="grid cursor-pointer place-items-center border-l border-slate-200 p-3 hover:bg-emerald-50"><input type="radio" name={"statement-"+current+"-"+i} checked={statementAnswers[current]?.[i]===value} onChange={()=>setStatementAnswers(existing=>{const values=[...(existing[current]||Array(question.statements?.length||0).fill(undefined))];values[i]=value;return {...existing,[current]:values as boolean[]};})} className="radio radio-success radio-sm" aria-label={(question.optionLabels||["Benar","Salah"])[value?0:1]}/></label>)}</div>)}</div>
          :<><p className="mt-4 text-xs font-semibold text-slate-500">{question.format==="multiple"?"Pilih semua jawaban yang benar.":"Pilih satu jawaban."}</p><div className="mt-3 space-y-2.5">{question.options.map((option,index)=>{const selected=question.format==="multiple"?(multiAnswers[current]||[]).includes(index):answers[current]===index;return <button key={index} type="button" onClick={()=>question.format==="multiple"?toggleMulti(current,index):setAnswers(existing=>({...existing,[current]:index}))} aria-pressed={selected} className={"flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition "+(selected?"border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600":"border-slate-200 bg-white hover:border-emerald-300 hover:bg-slate-50")}><span className={"grid size-6 shrink-0 place-items-center border text-xs font-extrabold "+(question.format==="multiple"?"rounded-md":"rounded-full")+(selected?" border-emerald-700 bg-emerald-700 text-white":" border-slate-300 bg-white text-slate-500")}>{selected&&question.format==="multiple"?"✓":letters[index]}</span>{question.optionFigures?<span className="min-w-0 flex-1"><TkaFigureView figure={question.optionFigures[index]} compact/></span>:<span className="text-sm leading-6 text-slate-800">{option}</span>}</button>})}</div></>}
          <div className="mt-7 flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row"><button type="button" disabled={current===0} onClick={()=>setCurrent(i=>Math.max(0,i-1))} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 disabled:opacity-40">← Sebelumnya</button>{current<tkaQuestions.length-1?<button type="button" onClick={()=>setCurrent(i=>Math.min(tkaQuestions.length-1,i+1))} className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800">Soal berikutnya →</button>:<button type="button" onClick={()=>setPhase("result")} className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800">Lihat hasil simulasi →</button>}</div>
        </div>
      </article>
      <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-44"><div className="flex items-center justify-between"><h2 className="font-extrabold text-slate-900">Navigasi soal</h2><span className="text-xs text-slate-500">{tkaQuestions.length} nomor</span></div><div className="mt-4 grid grid-cols-6 gap-2 lg:grid-cols-5">{tkaQuestions.map((item,index)=>{const answered=isAnswered(item,index);return <button key={index} type="button" onClick={()=>setCurrent(index)} aria-label={"Buka soal "+(index+1)} aria-current={current===index?"step":undefined} className={"relative aspect-square rounded-lg border text-sm font-bold "+(current===index?"border-emerald-700 bg-emerald-700 text-white":answered?"border-emerald-200 bg-emerald-50 text-emerald-800":"border-slate-200 text-slate-600")+" "+(marked.includes(index)?"ring-2 ring-amber-400 ring-offset-1":"")}>{index+1}</button>})}</div><div className="mt-4 space-y-2 text-xs text-slate-500"><p className="flex justify-between"><span>Terjawab</span><b className="text-slate-800">{answeredCount}/{tkaQuestions.length}</b></p><div className="h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-600" style={{width:answeredCount/tkaQuestions.length*100+"%"}}/></div><p className="pt-2 text-center">Kuning = tandai untuk ditinjau</p></div><button type="button" className="mt-4 w-full rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50" onClick={()=>setPhase("result")}>Akhiri simulasi</button></aside>
    </div>
  </section>;
}
