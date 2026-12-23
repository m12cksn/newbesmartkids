"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Share2, X } from "lucide-react";
import { cekQuestions, isAnswered, isRight, type CekAnswer, type CekQuestion } from "@/data/cek-tka";
import { CekScene } from "./CekScene";

const total = cekQuestions.length;
const SHOP = "https://be-smart-kids.myscalev.com";
const UTM = "utm_source=website&utm_medium=hasil-tes&utm_campaign=cek-tka";
const PAGE = "https://www.besmartkids.id/cek-tka?utm_source=bagikan&utm_medium=hasil-tes&utm_campaign=cek-tka";
const letters = ["A", "B", "C", "D"];
const choice = (on: boolean) => `flex min-h-12 w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left font-semibold transition-colors ${on ? "border-info bg-info/10" : "border-base-300 bg-base-100 hover:border-base-content/40"}`;

function AnswerArea({ q, value, onChange }: { q: CekQuestion; value: CekAnswer; onChange: (a: CekAnswer) => void }) {
  if (q.kind === "statements") {
    const picked = (value as (boolean | undefined)[] | undefined) ?? [];
    return (
      <div className="mt-5 divide-y divide-base-300 border-y border-base-300">
        {q.statements.map((s, i) => (
          <fieldset key={i} className="py-4">
            <legend className="float-left mb-3 w-full font-semibold">{s.text}</legend>
            <div className="clear-both grid grid-cols-2 gap-2">
              {[true, false].map(v => (
                <button key={String(v)} type="button" aria-pressed={picked[i] === v} className={`${choice(picked[i] === v)} justify-center`}
                  onClick={() => onChange(q.statements.map((_, n) => (n === i ? v : picked[n])))}>{v ? "Benar" : "Salah"}</button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
    );
  }
  const many = q.kind === "multiple";
  const picked = many ? ((value as number[] | undefined) ?? []) : [];
  return (
    <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
      {q.options.map((text, i) => {
        const on = many ? picked.includes(i) : value === i;
        return (
          <button key={i} type="button" aria-pressed={on} className={choice(on)} onClick={() => onChange(many ? (on ? picked.filter(n => n !== i) : [...picked, i]) : i)}>
            <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center text-sm font-bold ${many ? "rounded-md" : "rounded-full"} ${on ? "bg-info text-info-content" : "bg-base-200"}`}>{many && on ? <Check className="size-4" /> : letters[i]}</span>
            {text}
          </button>
        );
      })}
    </div>
  );
}

const keyOf = (q: CekQuestion) => q.kind === "single" ? `${letters[q.answer]}. ${q.options[q.answer]}`
  : q.kind === "multiple" ? q.answers.map(n => `${letters[n]}. ${q.options[n]}`).join("; ")
  : q.statements.map((s, i) => `${i + 1}. ${s.correct ? "Benar" : "Salah"}`).join("; ");

function Result({ answers, onRetry }: { answers: CekAnswer[]; onRetry: () => void }) {
  const rows = cekQuestions.map((q, i) => ({ q, right: isRight(q, answers[i]) }));
  const weak = rows.filter(r => !r.right), strong = rows.filter(r => r.right);
  const score = strong.length;
  const title = score === total ? "Semua materi ini sudah kamu kuasai" : score >= 7 ? "Dasarnya sudah kuat, tinggal beberapa materi" : score >= 4 ? "Sebagian sudah bisa, sebagian perlu dilatih" : "Masih banyak yang bisa dilatih sebelum TKA";

  async function share() {
    const text = `Hasil Cek Kesiapan TKA Matematika SMP: benar ${score} dari ${total}.${weak.length ? ` Perlu dilatih: ${weak.map(r => r.q.topic).join(", ")}.` : ""}`;
    if (navigator.share) { try { await navigator.share({ text, url: PAGE }); } catch { /* Dibatalkan pengguna. */ } return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${PAGE}`)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div data-testid="cek-result">
      <p className="text-sm font-semibold text-base-content/60">Hasil Cek Kesiapan TKA</p>
      <p className="mt-2 text-6xl font-extrabold text-success" data-testid="cek-score">{score}<span className="text-2xl text-base-content/60"> dari {total} benar</span></p>
      <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">{title}</h1>
      <p className="mt-2 text-sm text-base-content/70">Ini gambaran awal dari 10 soal, bukan perkiraan nilai TKA.</p>

      {weak.length > 0 && (
        <section className="mt-8" aria-labelledby="perlu">
          <h2 id="perlu" className="text-xl font-bold">Perlu dilatih ({weak.length})</h2>
          <ul className="mt-3 divide-y divide-base-300 border-y border-base-300" data-testid="cek-weak">
            {weak.map(({ q }) => (
              <li key={q.id} className="flex items-start gap-3 py-3"><X className="mt-0.5 size-5 shrink-0 text-error" aria-hidden="true" />
                <div><p className="font-bold">{q.topic}</p><p className="text-sm text-base-content/70">Di TKA 2026, soal resmi materi ini dijawab benar oleh {Math.round(q.national)} dari 100 siswa.</p></div></li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-base-content/60">Sumber: daya serap TKA SMP Matematika 2026, Pusmendik. Dibulatkan.</p>
        </section>
      )}
      {strong.length > 0 && (
        <section className="mt-6" aria-labelledby="bisa">
          <h2 id="bisa" className="text-xl font-bold">Sudah bisa ({strong.length})</h2>
          <ul className="mt-3 flex flex-wrap gap-2">{strong.map(({ q }) => <li key={q.id} className="inline-flex items-center gap-1.5 rounded-lg bg-success/10 px-3 py-1.5 text-sm font-semibold"><Check className="size-4 text-success" aria-hidden="true" />{q.topic}</li>)}</ul>
        </section>
      )}

      <button type="button" onClick={share} className="btn btn-outline mt-7 min-h-12 w-full sm:w-auto"><Share2 className="size-4" aria-hidden="true" />Kirim hasil ke orang tua</button>

      <section className="mt-8 rounded-2xl bg-success/10 p-5 sm:p-7" aria-labelledby="lanjut">
        <h2 id="lanjut" className="text-xl font-extrabold sm:text-2xl">{weak.length ? "Latih materi yang masih salah" : "Lanjut ke soal yang lebih banyak"}</h2>
        <p className="mt-2 leading-7">Kelas Intensif TKA adalah pendampingan menuju TKA bersama guru, dari Januari sampai ujian. {weak.length ? "Semua materi di atas dibahas dari dasarnya." : "Cocok untuk menjaga kemampuanmu sampai hari ujian."}</p>
        <a href={`${SHOP}/kelas-tka-smp?${UTM}`} target="_blank" rel="noopener noreferrer" className="btn btn-success mt-4 min-h-12 w-full sm:w-auto">Lihat Kelas Intensif TKA</a>
        <p className="mt-4 text-sm">Lebih suka berlatih sendiri? <a href={`${SHOP}/bagian-tka?${UTM}`} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4">Simulasi TKA 30 soal</a></p>
      </section>

      <section className="mt-9" aria-labelledby="bahas">
        <h2 id="bahas" className="text-xl font-bold">Pembahasan</h2>
        <div className="mt-3 divide-y divide-base-300 border-y border-base-300">
          {rows.map(({ q, right }, i) => (
            <details key={q.id} className="group py-3">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 font-bold">{right ? <Check className="size-5 shrink-0 text-success" aria-label="Benar" /> : <X className="size-5 shrink-0 text-error" aria-label="Belum benar" />}<span className="flex-1">{i + 1}. {q.topic}</span><span className="text-sm font-semibold text-success underline underline-offset-4 group-open:hidden">Lihat cara</span><span className="hidden text-sm font-semibold text-success underline underline-offset-4 group-open:inline">Tutup</span></summary>
              <div className="pb-3 pt-2 sm:pl-8">
                <p className="leading-7">{q.prompt}</p>
                {q.scene && <CekScene scene={q.scene} />}
                {q.kind === "statements" && <ol className="mt-3 list-decimal space-y-1 pl-5">{q.statements.map(s => <li key={s.text}>{s.text}</li>)}</ol>}
                <p className="mt-3 font-bold">Jawaban: {keyOf(q)}</p>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5 leading-7">{q.steps.map(s => <li key={s}>{s}</li>)}</ol>
              </div>
            </details>
          ))}
        </div>
      </section>
      <button type="button" onClick={onRetry} className="btn btn-ghost mt-6 min-h-12"><RotateCcw className="size-4" aria-hidden="true" />Ulangi tes</button>
    </div>
  );
}

export function CekTka() {
  const [phase, setPhase] = useState<"intro" | "quiz" | "result">("intro");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<CekAnswer[]>([]);
  const top = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  useEffect(() => { if (started.current) { window.scrollTo({ top: 0 }); top.current?.focus({ preventScroll: true }); } }, [phase, current]);

  function start() { started.current = true; setAnswers([]); setCurrent(0); setPhase("quiz"); }
  const q = cekQuestions[current];
  const ready = isAnswered(q, answers[current]);

  return (
    <div ref={top} tabIndex={-1} className="mx-auto max-w-2xl outline-none">
      {phase === "intro" && (
        <div>
          <h1 className="text-4xl font-extrabold sm:text-5xl">Siap TKA Matematika SMP?</h1>
          <p className="mt-4 text-lg leading-8">Kerjakan 10 soal. Di akhir, kamu tahu materi mana yang sudah bisa dan mana yang masih perlu dilatih.</p>
          <button type="button" onClick={start} className="btn btn-success mt-6 min-h-14 w-full text-lg sm:w-auto sm:px-10">Mulai tes gratis</button>
          <p className="mt-3 text-sm text-base-content/70">Tanpa akun. Tidak dibatasi waktu. Siapkan kertas untuk menghitung.</p>
          <h2 className="mt-10 text-lg font-bold">Materi yang dicek</h2>
          <ul className="mt-3 grid gap-x-6 border-t border-base-300 sm:grid-cols-2">{cekQuestions.map(x => <li key={x.id} className="border-b border-base-300 py-2.5">{x.topic}</li>)}</ul>
          <p className="mt-5 text-sm text-base-content/70">Latihan mandiri BeSmartKids, bukan soal resmi TKA.</p>
        </div>
      )}
      {phase === "quiz" && (
        <div data-testid="cek-quiz">
          <p className="text-sm font-semibold text-base-content/70">Soal {current + 1} dari {total}</p>
          <progress className="progress progress-success mt-2 w-full" value={current + 1} max={total} aria-label="Kemajuan tes" />
          <h1 className="mt-5 text-xl font-bold !leading-relaxed">{q.prompt}</h1>
          {q.scene && <CekScene scene={q.scene} />}
          <AnswerArea key={q.id} q={q} value={answers[current]} onChange={a => setAnswers(old => { const next = [...old]; next[current] = a; return next; })} />
          <div className="mt-6 flex gap-3">
            {current > 0 && <button type="button" onClick={() => setCurrent(current - 1)} className="btn btn-ghost min-h-12"><ArrowLeft className="size-4" aria-hidden="true" />Kembali</button>}
            <button type="button" disabled={!ready} onClick={() => current + 1 < total ? setCurrent(current + 1) : setPhase("result")} className="btn btn-success min-h-12 flex-1">{current + 1 < total ? <>Lanjut<ArrowRight className="size-4" aria-hidden="true" /></> : "Lihat hasil"}</button>
          </div>
        </div>
      )}
      {phase === "result" && <Result answers={answers} onRetry={start} />}
    </div>
  );
}
