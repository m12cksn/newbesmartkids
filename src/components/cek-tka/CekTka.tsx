"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Check, Flag, RotateCcw, Share2, X } from "lucide-react";
import { cekQuestions, isAnswered, isRight, type CekAnswer, type CekElement, type CekQuestion } from "@/data/cek-tka";
import { CekScene } from "./CekScene";

const total = cekQuestions.length;
const SHOP = "https://be-smart-kids.myscalev.com";
const UTM = "utm_source=website&utm_medium=hasil-tes&utm_campaign=cek-tka";
const PAGE = "https://www.besmartkids.id/cek-tka?utm_source=bagikan&utm_medium=hasil-tes&utm_campaign=cek-tka";
const letters = ["A", "B", "C", "D"];
const ELEMENT_COLOR: Record<CekElement, string> = { Bilangan: "#2a66d9", Aljabar: "#c2410c", Geometri: "#187454", "Data dan Peluang": "#7a4fe0" };
/** Kertas kotak biru, sama dengan latar video dan carousel BeSmartKids. */
const PAPER: CSSProperties = { backgroundColor: "#e4f0fd", backgroundImage: "linear-gradient(#c9dff7 1px,transparent 1px),linear-gradient(90deg,#c9dff7 1px,transparent 1px)", backgroundSize: "26px 26px" };
const card = "rounded-2xl border-2 border-base-content bg-white shadow-[0_5px_0_#8fb4e2]";
const choice = (on: boolean) => `flex min-h-14 w-full items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 text-left font-semibold transition-colors ${on ? "border-base-content bg-warning" : "border-[#b5cfc2] bg-white hover:border-base-content"}`;

/** "5/13" ditampilkan bertumpuk, "3⁻⁴" ditampilkan dengan pangkat yang besar, seperti di lembar soal. */
function Opt({ text }: { text: string }) {
  const pow = /^(\d+)([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(text);
  if (pow) return <span className="text-xl font-bold">{pow[1]}<sup className="text-sm">{[...pow[2]].map(c => (c === "⁻" ? "−" : "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c))).join("")}</sup></span>;
  const m = /^(\d+)\/(\d+)$/.exec(text);
  return m ? <span className="inline-grid text-center text-lg leading-tight" aria-label={`${m[1]} per ${m[2]}`}><span className="border-b-2 border-current px-1.5">{m[1]}</span><span>{m[2]}</span></span> : <span>{text}</span>;
}

const HOW = { single: "Pilih satu jawaban.", multiple: "Jawaban benar lebih dari satu. Centang semuanya.", statements: "Ketuk Benar atau Salah di setiap baris." } as const;

function Reading({ q }: { q: CekQuestion }) {
  return (
    <>
      {q.title && <h2 className="text-lg font-extrabold">{q.title}</h2>}
      {q.story && <p className="mt-1 leading-7">{q.story}</p>}
      <div className={q.story ? "mt-4" : ""}><CekScene scene={q.scene} /></div>
    </>
  );
}

function AnswerArea({ q, value, onChange }: { q: CekQuestion; value: CekAnswer; onChange: (a: CekAnswer) => void }) {
  if (q.kind === "statements") {
    const picked = (value as (boolean | undefined)[] | undefined) ?? [];
    return (
      <div className="mt-4 overflow-hidden rounded-xl border-2 border-base-content">
        <div aria-hidden="true" className="grid grid-cols-[1fr_4rem_4rem] border-b-2 border-base-content bg-[#cfe4fb] text-center text-sm font-bold sm:grid-cols-[1fr_5.5rem_5.5rem]"><span className="px-3 py-2 text-left">Pernyataan</span><span className="py-2">Benar</span><span className="py-2">Salah</span></div>
        {q.statements.map((s, i) => (
          <div key={i} role="group" aria-label={s.text} className="grid grid-cols-[1fr_4rem_4rem] items-stretch border-b border-base-300 last:border-0 sm:grid-cols-[1fr_5.5rem_5.5rem]">
            <p className="self-center px-3 py-3 font-semibold leading-snug">{s.text}</p>
            {[true, false].map(v => {
              const on = picked[i] === v;
              return (
                <button key={String(v)} type="button" aria-pressed={on} aria-label={v ? "Benar" : "Salah"} className={`grid min-h-16 place-items-center border-l border-base-300 transition-colors ${on ? "bg-warning" : "hover:bg-base-200"}`}
                  onClick={() => onChange(q.statements.map((_, n) => (n === i ? v : picked[n])))}>
                  <span className={`grid size-8 place-items-center rounded-full border-2 ${on ? "border-base-content bg-base-content text-white" : "border-[#7f9d8f] bg-white"}`}>{on && (v ? <Check className="size-5" aria-hidden="true" /> : <X className="size-5" aria-hidden="true" />)}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    );
  }
  const many = q.kind === "multiple";
  const picked = many ? ((value as number[] | undefined) ?? []) : [];
  return (
    <div className="mt-4 grid gap-2.5">
      {q.options.map((text, i) => {
        const on = many ? picked.includes(i) : value === i;
        return (
          <button key={i} type="button" aria-pressed={on} className={choice(on)} onClick={() => onChange(many ? (on ? picked.filter(n => n !== i) : [...picked, i]) : i)}>
            <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center border-2 text-sm font-bold ${many ? "rounded-md" : "rounded-full"} ${on ? "border-base-content bg-base-content text-white" : "border-[#7f9d8f] bg-white"}`}>{on ? <Check className="size-5" /> : many ? null : letters[i]}</span>
            <Opt text={text} />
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
    <div data-testid="cek-result" className={`${card} p-5 sm:p-8`}>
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

      <button type="button" onClick={share} className="btn btn-outline mt-7 min-h-12 w-full border-2 sm:w-auto"><Share2 className="size-4" aria-hidden="true" />Kirim hasil ke orang tua</button>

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
                <Reading q={q} />
                <p className="mt-4 font-semibold leading-7">{q.prompt}</p>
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
  const [flags, setFlags] = useState<number[]>([]);
  const [warn, setWarn] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  useEffect(() => { if (started.current) { top.current?.scrollIntoView({ block: "start" }); top.current?.focus({ preventScroll: true }); } }, [phase, current]);

  function start() { started.current = true; setAnswers([]); setFlags([]); setWarn(false); setCurrent(0); setPhase("quiz"); }
  function go(n: number) { setWarn(false); setCurrent(n); }
  const q = cekQuestions[current];
  const last = current + 1 === total;
  const empty = cekQuestions.flatMap((x, i) => (isAnswered(x, answers[i]) ? [] : [i]));
  const doubt = flags.includes(current);
  function finish() { if (empty.length) setWarn(true); else setPhase("result"); }

  return (
    <div style={PAPER} className="px-4 py-6 sm:px-8 sm:py-12">
      <div ref={top} tabIndex={-1} className="mx-auto max-w-2xl scroll-mt-24 outline-none">
        {phase === "intro" && (
          <div>
            <div className={`${card} p-5 sm:p-8`}>
              <div className="flex items-center gap-4">
                <span className="grid size-24 shrink-0 overflow-hidden rounded-full border-[3px] border-base-content bg-[#ffe9a6] shadow-[0_0_0_4px_#208f6d,0_0_0_8px_#ffd34f] sm:size-28"><Image src="/cek-tka/guru.webp" alt="Pak Iwan dari BeSmartKids" width={224} height={224} priority className="size-full scale-110 object-cover" /></span>
                <h1 className="text-3xl font-extrabold sm:text-4xl">Siap TKA Matematika SMP?</h1>
              </div>
              <p className="mt-6 text-lg leading-8">Kerjakan 10 soal dengan model TKA. Di akhir, kamu tahu materi mana yang sudah bisa dan mana yang masih perlu dilatih.</p>
              <button type="button" onClick={start} className="btn btn-success mt-5 min-h-14 w-full border-2 border-base-content text-lg shadow-[0_4px_0_#17352a] sm:w-auto sm:px-10">Mulai tes gratis</button>
              <p className="mt-4 text-sm">Tanpa akun. Tidak dibatasi waktu. Siapkan kertas untuk menghitung.</p>
            </div>
            <h2 className="mt-9 text-lg font-extrabold">Tiga cara menjawab, seperti di TKA</h2>
            <ul className={`${card} mt-3 divide-y divide-base-300 px-4`}>
              <li className="flex items-center gap-3 py-3"><span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-base-content bg-warning text-sm font-bold">A</span><span><b>Bulatan:</b> pilih satu jawaban.</span></li>
              <li className="flex items-center gap-3 py-3"><span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-md border-2 border-base-content bg-warning"><Check className="size-5" /></span><span><b>Kotak centang:</b> jawaban benar lebih dari satu.</span></li>
              <li className="flex items-center gap-3 py-3"><span aria-hidden="true" className="flex w-8 shrink-0 justify-between"><Check className="size-4" /><X className="size-4" /></span><span><b>Tabel:</b> tentukan benar atau salah di setiap baris.</span></li>
            </ul>
            <p className="mt-6 text-sm">Latihan mandiri BeSmartKids, bukan soal resmi TKA.</p>
          </div>
        )}
        {phase === "quiz" && (
          <div data-testid="cek-quiz">
            <nav aria-label="Daftar soal" className="grid grid-cols-10 gap-1 sm:gap-2">
              {cekQuestions.map((x, i) => {
                const done = isAnswered(x, answers[i]), flag = flags.includes(i);
                return <button key={x.id} type="button" onClick={() => go(i)} aria-current={i === current ? "step" : undefined} aria-label={`Soal ${i + 1}, ${flag ? "ragu-ragu" : done ? "sudah dijawab" : "belum dijawab"}`}
                  className={`h-11 min-w-0 rounded-lg border-2 text-sm font-bold ${flag ? "bg-warning" : done ? "bg-success text-white" : "bg-white"} ${i === current ? "border-base-content shadow-[0_3px_0_#17352a]" : "border-transparent"}`}>{i + 1}</button>;
              })}
            </nav>
            <article key={q.id} className={`${card} mt-4 overflow-hidden`}>
              <header className="flex items-center justify-between gap-3 border-b-2 border-base-content px-4 py-2.5 text-white sm:px-6" style={{ background: ELEMENT_COLOR[q.element] }}><p className="text-lg font-extrabold">Soal {current + 1} dari {total}</p><p className="text-sm font-semibold">{q.element}</p></header>
              <div className="border-b-2 border-base-content bg-[#fffdf6] p-4 sm:p-6"><Reading q={q} /></div>
              <div className="p-4 sm:p-6">
                <h1 className="text-xl font-extrabold !leading-snug">{q.prompt}</h1>
                <p className="mt-1.5 text-sm font-semibold text-[#1f52b5]">{HOW[q.kind]}</p>
                <AnswerArea q={q} value={answers[current]} onChange={a => { setWarn(false); setAnswers(old => { const next = [...old]; next[current] = a; return next; }); }} />
              </div>
            </article>
            {warn && <div role="alert" className="mt-4 rounded-xl border-2 border-base-content bg-warning p-4"><p className="font-bold">Masih ada {empty.length} soal yang belum dijawab.</p><div className="mt-2 flex flex-wrap gap-2">{empty.map(i => <button key={i} type="button" onClick={() => go(i)} className="btn min-h-11 border-2 border-base-content bg-white">Soal {i + 1}</button>)}</div></div>}
            <div className="sticky bottom-0 z-10 -mx-4 mt-5 flex gap-2 border-t-2 border-base-content bg-white px-4 py-3 sm:mx-0 sm:rounded-t-2xl sm:border-2 sm:border-b-0">
              <button type="button" aria-label="Soal sebelumnya" disabled={current === 0} onClick={() => go(current - 1)} className="btn min-h-12 border-2 border-base-content bg-white px-3 disabled:border-base-300"><ArrowLeft className="size-5" aria-hidden="true" /></button>
              <button type="button" aria-pressed={doubt} onClick={() => setFlags(doubt ? flags.filter(n => n !== current) : [...flags, current])} className={`btn min-h-12 border-2 border-base-content px-3 ${doubt ? "bg-warning" : "bg-white"}`}><Flag className="size-4" aria-hidden="true" />Ragu</button>
              <button type="button" onClick={() => (last ? finish() : go(current + 1))} className="btn btn-success min-h-12 flex-1 border-2 border-base-content text-base">{last ? "Lihat hasil" : <>Lanjut<ArrowRight className="size-5" aria-hidden="true" /></>}</button>
            </div>
          </div>
        )}
        {phase === "result" && <Result answers={answers} onRetry={start} />}
      </div>
    </div>
  );
}
