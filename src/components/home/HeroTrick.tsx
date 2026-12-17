"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";

/** Papan tulis "cara curang" perkalian belasan (11–19), sama seperti reel Perkalian Belasan.
 *  13 × 17 → (13 + 7) × 10 + 3 × 7 = 200 + 21 = 221. Anak mengetuk tiga kali untuk melihat langkahnya. */
const pairs: [number, number][] = [[13, 17], [14, 16], [12, 18], [15, 17], [16, 18], [13, 19], [14, 17]];

export function HeroTrick() {
  const [pi, setPi] = useState(0);
  const [step, setStep] = useState(0);
  const [a, b] = pairs[pi];
  const x = a % 10, y = b % 10, sum = a + y, ten = sum * 10, unit = x * y, ans = ten + unit;
  const done = step >= 3;
  const next = () => (done ? (setPi((pi + 1) % pairs.length), setStep(0)) : setStep(step + 1));

  const lines = [
    { label: "Tambah", body: <><Mark on={step === 1}>{a}</Mark> + <Mark on={step === 1}>{y}</Mark> = {sum}</> },
    { label: "Kali 10", body: <>{sum} × 10 = {ten}</> },
    { label: "Satuan", body: <><Mark on={step === 3}>{x}</Mark> × <Mark on={step === 3}>{y}</Mark> = {unit}</> },
  ];
  const hint = ["Bisa hitung tanpa bersusun? Ketuk untuk lihat caranya.", `Angka depan + satuan angka belakang.`, "Hasilnya kali 10.", `Kalikan satuannya, lalu jumlahkan: ${ten} + ${unit}.`][step];

  return (
    <div className="bsk-board relative w-full overflow-hidden rounded-[1.75rem] p-5 text-white sm:p-7">
      <p className="text-sm font-semibold text-white/70">Cara curang perkalian belasan</p>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-2.5 text-[2.75rem] font-extrabold leading-none tabular-nums sm:text-7xl" aria-label={`${a} kali ${b} sama dengan ${done ? ans : "berapa"}`}>
        <span aria-hidden="true">{a}</span><span aria-hidden="true" className="text-warning">×</span><span aria-hidden="true">{b}</span>
        <span aria-hidden="true" className="text-white/60">=</span>
        <span aria-hidden="true" className={done ? "bsk-answer text-warning" : "text-white/35"}>{done ? ans : "?"}</span>
      </p>

      <ol className="mt-5 space-y-2" aria-label="Langkah">
        {lines.map((l, i) => {
          const shown = step > i;
          return <li key={l.label} className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-all duration-300 ${shown ? "bg-white/10 opacity-100" : "bg-white/[0.05] opacity-60"}`}>
            <span className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-extrabold ${shown ? "bg-warning text-warning-content" : "bg-white/15 text-white/70"}`}>{i + 1}</span>
            <span className="w-16 shrink-0 text-sm font-semibold text-white/70">{l.label}</span>
            <span className="text-xl font-extrabold tabular-nums sm:text-2xl">{shown ? l.body : "· · ·"}</span>
          </li>;
        })}
      </ol>

      <p aria-live="polite" className="mt-4 min-h-[3rem] text-base font-medium leading-6 text-white/85">{hint}</p>

      <button type="button" onClick={next} className="btn mt-3 h-14 w-full rounded-2xl border-0 bg-warning text-lg font-extrabold text-warning-content hover:bg-[#ffc81f] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white">
        {done ? <><RotateCcw className="size-5" aria-hidden="true" />Coba soal lain</> : step === 0 ? "Ketuk, langkah 1 dari 3" : `Langkah ${step + 1} dari 3`}
      </button>
    </div>
  );
}

function Mark({ on, children }: { on: boolean; children: React.ReactNode }) {
  return <span className={`rounded-md px-1 transition-colors ${on ? "bg-warning text-warning-content" : ""}`}>{children}</span>;
}
