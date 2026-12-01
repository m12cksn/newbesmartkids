"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock3, Flag, RotateCcw, XCircle } from "lucide-react";
import { tkaQuestions } from "@/data/tka-smp";

const DURATION_SECONDS = 60 * 60;
function formatTime(seconds: number) {
  return \`\${String(Math.floor(seconds / 60)).padStart(2, "0")}:\${String(seconds % 60).padStart(2, "0")}\`;
}

export function TkaSimulation() {
  const [phase, setPhase] = useState<"intro" | "quiz" | "result">("intro");
  const [current, setCurrent] = useState(0);
  const [seconds, setSeconds] = useState(DURATION_SECONDS);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [marked, setMarked] = useState<number[]>([]);

  useEffect(() => {
    if (phase !== "quiz") return;
    const timer = window.setInterval(() => setSeconds(value => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === "quiz" && seconds === 0) setPhase("result");
  }, [phase, seconds]);

  const correctCount = useMemo(
    () => tkaQuestions.reduce((total, item, index) => total + (answers[index] === item.answer ? 1 : 0), 0),
    [answers],
  );
  const question = tkaQuestions[current];
  const unanswered = tkaQuestions.length - Object.keys(answers).length;

  function startAgain() {
    setCurrent(0);
    setSeconds(DURATION_SECONDS);
    setAnswers({});
    setMarked([]);
    setPhase("intro");
  }

  if (phase === "intro") {
    return (
      <section className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-xl">
        <div className="bg-success px-6 py-8 text-success-content sm:px-10 sm:py-10">
          <p className="text-sm font-bold uppercase tracking-wider opacity-80">Latihan mandiri BeSmartKids</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Simulasi TKA SMP</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 opacity-90">Latih kemampuan numerasi dengan soal baru yang disusun mengikuti ragam materi dan pola pada contoh soal. Ini latihan mandiri, bukan naskah resmi TKA.</p>
        </div>
        <div className="grid gap-4 p-6 sm:grid-cols-3 sm:p-10">
          <div className="rounded-2xl bg-base-200 p-5"><p className="text-sm text-base-content/60">Jumlah soal</p><p className="mt-1 text-2xl font-extrabold">{tkaQuestions.length} soal</p></div>
          <div className="rounded-2xl bg-base-200 p-5"><p className="text-sm text-base-content/60">Waktu latihan</p><p className="mt-1 text-2xl font-extrabold">60 menit</p></div>
          <div className="rounded-2xl bg-base-200 p-5"><p className="text-sm text-base-content/60">Pembahasan</p><p className="mt-1 text-2xl font-extrabold">Setelah selesai</p></div>
          <div className="sm:col-span-3">
            <p className="text-sm leading-6 text-base-content/70">Pilih jawaban untuk setiap soal. Kamu dapat berpindah nomor dan menandai soal untuk diperiksa lagi. Hasil dan pembahasan tampil setelah simulasi selesai.</p>
            <button type="button" className="btn btn-success mt-6 min-h-12 w-full sm:w-auto" onClick={() => setPhase("quiz")}>Mulai simulasi</button>
          </div>
        </div>
      </section>
    );
  }

  if (phase === "result") {
    const score = Math.round((correctCount / tkaQuestions.length) * 100);
    return (
      <section className="mx-auto max-w-5xl">
        <div className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-xl sm:p-10">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-full bg-success/10 text-success"><CheckCircle2 className="size-9" aria-hidden="true" /></div>
            <p className="mt-5 text-sm font-bold uppercase tracking-wider text-success">Simulasi selesai</p>
            <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Hasil latihanmu</h1>
            <p className="mt-3 text-base-content/65">Gunakan pembahasan untuk melihat langkah penyelesaian setiap soal.</p>
            <div className="mt-7 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-success/10 p-4"><p className="text-xs text-base-content/60">Nilai</p><p className="mt-1 text-2xl font-extrabold text-success">{score}</p></div>
              <div className="rounded-2xl bg-base-200 p-4"><p className="text-xs text-base-content/60">Benar</p><p className="mt-1 text-2xl font-extrabold">{correctCount}</p></div>
              <div className="rounded-2xl bg-base-200 p-4"><p className="text-xs text-base-content/60">Belum benar</p><p className="mt-1 text-2xl font-extrabold">{tkaQuestions.length - correctCount}</p></div>
            </div>
            <button type="button" onClick={startAgain} className="btn btn-success mt-6"><RotateCcw className="size-4" aria-hidden="true" />Ulangi simulasi</button>
          </div>
        </div>
        <div className="mt-8 space-y-4">
          <h2 className="text-2xl font-extrabold">Tinjau soal dan pembahasan</h2>
          {tkaQuestions.map((item, index) => {
            const picked = answers[index];
            const isCorrect = picked === item.answer;
            return (
              <article key={index} className="rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-7">
                <div className="flex items-start gap-3">
                  {isCorrect ? <CheckCircle2 className="mt-1 size-5 shrink-0 text-success" aria-label="Benar" /> : <XCircle className="mt-1 size-5 shrink-0 text-error" aria-label="Belum benar" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-success">Soal {index + 1}</p>
                    <p className="mt-2 whitespace-pre-line text-base font-semibold leading-7">{item.prompt}</p>
                    <p className="mt-3 text-sm text-base-content/70">Jawabanmu: <span className="font-semibold">{picked === undefined ? "Belum dijawab" : item.options[picked]}</span></p>
                    <p className="mt-1 text-sm text-base-content/70">Jawaban benar: <span className="font-semibold">{item.options[item.answer]}</span></p>
                    <p className="mt-3 rounded-xl bg-success/5 p-4 text-sm leading-6">{item.explanation}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl">
      <div className="sticky top-16 z-20 mb-5 rounded-2xl border border-base-300 bg-base-100/95 p-4 shadow-sm backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-wider text-success">Simulasi TKA SMP</p><p className="text-sm font-semibold">Soal {current + 1} dari {tkaQuestions.length}</p></div>
          <div className="flex items-center gap-2 rounded-xl bg-success/10 px-3 py-2 font-mono text-lg font-bold text-success"><Clock3 className="size-5" aria-hidden="true" />{formatTime(seconds)}</div>
        </div>
        <progress className="progress progress-success mt-3 w-full" value={Object.keys(answers).length} max={tkaQuestions.length} aria-label="Jumlah soal terjawab" />
      </div>

      <article className="rounded-3xl border border-base-300 bg-base-100 p-5 shadow-lg sm:p-9">
        <div className="flex items-center justify-between gap-3">
          <span className="badge badge-success badge-outline">Soal {current + 1}</span>
          <button type="button" onClick={() => setMarked(items => items.includes(current) ? items.filter(item => item !== current) : [...items, current])} className={\`btn btn-sm \${marked.includes(current) ? "btn-warning" : "btn-ghost"}\`} aria-pressed={marked.includes(current)}>
            <Flag className="size-4" aria-hidden="true" />{marked.includes(current) ? "Ditandai" : "Tandai"}
          </button>
        </div>
        <h1 className="mt-6 whitespace-pre-line text-xl font-semibold leading-8 sm:text-2xl sm:leading-9">{question.prompt}</h1>
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          {question.options.map((option, index) => {
            const selected = answers[current] === index;
            return <button key={option} type="button" onClick={() => setAnswers(items => ({ ...items, [current]: index }))} aria-pressed={selected} className={\`flex min-h-16 items-center gap-3 rounded-2xl border-2 p-4 text-left font-medium transition hover:border-success \${selected ? "border-success bg-success/10" : "border-base-300 bg-base-100"}\`}>
              <span className={\`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold \${selected ? "bg-success text-success-content" : "bg-base-200"}\`}>{String.fromCharCode(65 + index)}</span><span>{option}</span>
            </button>;
          })}
        </div>
        <div className="mt-8 flex flex-col-reverse justify-between gap-3 sm:flex-row">
          <button type="button" className="btn btn-ghost" disabled={current === 0} onClick={() => setCurrent(index => Math.max(0, index - 1))}>Sebelumnya</button>
          {current < tkaQuestions.length - 1
            ? <button type="button" className="btn btn-success" onClick={() => setCurrent(index => Math.min(tkaQuestions.length - 1, index + 1))}>Soal berikutnya</button>
            : <button type="button" className="btn btn-success" onClick={() => setPhase("result")}>Selesaikan simulasi</button>}
        </div>
      </article>

      <div className="mt-5 rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">Nomor soal</h2><p className="text-sm text-base-content/60">{Object.keys(answers).length} terjawab · {unanswered} belum dijawab</p></div>
        <div className="mt-3 grid grid-cols-6 gap-2 sm:grid-cols-10">
          {tkaQuestions.map((_, index) => <button key={index} type="button" onClick={() => setCurrent(index)} aria-label={\`Buka soal \${index + 1}\`} aria-current={current === index ? "step" : undefined} className={\`relative grid aspect-square place-items-center rounded-xl border text-sm font-bold \${current === index ? "border-success bg-success text-success-content" : answers[index] !== undefined ? "border-success/40 bg-success/10 text-success" : "border-base-300 bg-base-100"} \${marked.includes(index) ? "ring-2 ring-warning" : ""}\`}>{index + 1}</button>)}
        </div>
        <p className="mt-3 text-xs text-base-content/55">Nomor berwarna hijau sudah dijawab. Tanda kuning berarti soal ditandai untuk ditinjau.</p>
      </div>
      <div className="mt-4 text-center"><button type="button" className="btn btn-outline btn-error btn-sm" onClick={() => setPhase("result")}>Akhiri simulasi</button></div>
    </section>
  );
}
