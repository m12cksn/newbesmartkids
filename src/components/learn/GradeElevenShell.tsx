"use client";

import { ArrowLeft, ArrowRight, Check, Minus, Plus, Undo2, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import GradeFourQuiz from "./GradeFourQuiz";
import { axes, Grid, Line, M, palette, plainMath, SceneView } from "./GradeElevenArt";
import { cells, correct, formatAnswer, idn, ready, SEP, shownOrder, splitParts, type Chapter, type Part, type PQuestion } from "@/data/grade-eleven-core";

/* ====================================================================== */
/* Perlengkapan peraga                                                     */
/* ====================================================================== */
export const Result = ({ value, children }: { value: string; children: ReactNode }) => <output data-testid="lab-result" data-value={value} aria-live="polite" className="block rounded-lg bg-success/10 p-3 text-sm leading-7">{children}</output>;
export function Stepper({ label, value, set, min, max, step = 1, skip, show = idn }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step?: number; skip?: number; show?: (n: number) => string }) {
  const next = (d: number) => { let v = Math.round((value + d) * 1e6) / 1e6; if (v === skip) v += d; return v; };
  const can = (d: number) => { const v = next(d); return v >= min && v <= max; };
  return <span role="group" aria-label={label} className="inline-flex items-center gap-1 text-sm"><span className="font-semibold"><M text={label} /></span>
    <button type="button" aria-label={`${plainMath(label)} kurangi`} className="btn btn-xs btn-square btn-outline" disabled={!can(-step)} onClick={() => set(next(-step))}><Minus className="size-3.5" aria-hidden="true" /></button>
    <span className="min-w-9 text-center text-base font-extrabold tabular-nums">{show(value)}</span>
    <button type="button" aria-label={`${plainMath(label)} tambah`} className="btn btn-xs btn-square btn-outline" disabled={!can(step)} onClick={() => set(next(step))}><Plus className="size-3.5" aria-hidden="true" /></button>
  </span>;
}
export function Radios<T extends string>({ label, options, value, set }: { label: string; options: readonly T[]; value: T; set: (v: T) => void }) {
  return <div role="radiogroup" aria-label={label} className="flex flex-wrap items-center gap-1.5"><span className="me-1 text-sm font-semibold">{label}</span>{options.map(o => <button key={o} type="button" role="radio" aria-label={plainMath(o)} aria-checked={value === o} onClick={() => set(o)} className={`btn btn-sm h-auto min-h-8 normal-case ${value === o ? "btn-success" : "btn-outline"}`}><span><M text={o} /></span></button>)}</div>;
}
export const Pair = ({ children, even }: { children: ReactNode; even?: boolean }) => <div className={`grid items-start gap-3 rounded-xl bg-base-100 p-3 ${even ? "sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" : "sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"}`}>{children}</div>;
export const Mark = ({ ok, children }: { ok: boolean; children: ReactNode }) => <li className="flex items-start gap-2">{ok ? <Check className="mt-1 size-4 shrink-0 text-success" strokeWidth={2} aria-label="ya" /> : <X className="mt-1 size-4 shrink-0 text-error" strokeWidth={2} aria-label="tidak" />}<span>{children}</span></li>;
export const r2 = (v: number) => Math.round(v * 100) / 100, r3 = (v: number) => Math.round(v * 1000) / 1000;
export const Controls = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap items-center gap-x-4 gap-y-2">{children}</div>;

/* ====================================================================== */
/* Cara menjawab                                                           */
/* ====================================================================== */
function In({ value, set, label, disabled, w = "w-20", wide }: { value: string; set: (v: string) => void; label: string; disabled?: boolean; w?: string; wide?: boolean }) {
  return <input aria-label={label} value={value} disabled={disabled} placeholder="…" inputMode="text" autoCapitalize="none" spellCheck={false}
    onChange={e => set(e.target.value.replace(wide ? /[^0-9,./;\-−\s]/g : /[^0-9,./\-−]/g, "").slice(0, wide ? 28 : 14))}
    className={`h-10 ${w} rounded-lg border-2 border-orange-400 bg-white text-center text-lg font-bold text-neutral focus:border-success focus:outline-none`} />;
}
function GridTap({ p, value, set, checked }: { p: Extract<Part, { kind: "grid" }>; value: string; set: (v: string) => void; checked: boolean }) {
  const [x0, x1, y0, y1] = p.view, ax = axes(p.view, true), on = value ? value.split(";") : [];
  const spots: [number, number][] = []; for (let y = Math.ceil(y1 - 1e-9) === y1 ? y1 : Math.floor(y1); y >= y0; y--) for (let x = Math.ceil(x0); x <= x1; x++) spots.push([x, y]);
  const toggle = (k: string) => { if (!checked) set((on.includes(k) ? on.filter(o => o !== k) : [...on, k]).sort().join(";")); };
  return <div role="group" aria-label={plainMath(p.label)} className="space-y-1"><p className="font-bold"><M text={p.label} /></p>
    <svg viewBox={`0 0 ${ax.W} ${ax.H}`} className="w-full max-w-md touch-manipulation">
      <Grid view={p.view} ax={ax} />
      {p.mirror && <Line {...p.mirror} view={p.view} ax={ax} color="#e8590c" dash label={p.mirror.label} />}
      {p.lines?.map((l, i) => <Line key={i} {...l} view={p.view} ax={ax} color={palette[i % 4]} />)}
      {p.shapes?.map((s, i) => { const c = palette[(s.tone ?? i) % 4], d = s.pts.map(t => `${ax.X(t[0])},${ax.Y(t[1])}`).join(" "); return <g key={i} pointerEvents="none"><polygon points={d} fill={c} fillOpacity="0.18" stroke={c} strokeWidth="2" />{s.pts.map((t, k) => s.names?.[k] && <text key={k} x={ax.X(t[0]) + 5} y={ax.Y(t[1]) - 6} fontSize="11" fontWeight="700" fill={c}>{s.names[k]}</text>)}</g>; })}
      {p.center && <path d={`M${ax.X(p.center[0]) - 6} ${ax.Y(p.center[1])}h12M${ax.X(p.center[0])} ${ax.Y(p.center[1]) - 6}v12`} stroke="#e8590c" strokeWidth="2.4" />}
      {spots.map(([x, y]) => { const k = `${x},${y}`, sel = on.includes(k); return <g key={k} role="button" tabIndex={checked ? -1 : 0} aria-label={`Titik (${idn(x)}, ${idn(y)})`} aria-pressed={sel} className="cursor-pointer focus:outline-none [&:focus-visible>circle:last-child]:stroke-black"
        onClick={() => toggle(k)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(k); } }}>
        <circle cx={ax.X(x)} cy={ax.Y(y)} r={Math.min(12, (ax.W - 2 * ax.pad) / (x1 - x0) / 2)} fill="transparent" /><circle cx={ax.X(x)} cy={ax.Y(y)} r={sel ? 5.5 : 2.4} fill={sel ? "#e8590c" : "#9fb0a8"} stroke={sel ? "#fff" : "transparent"} strokeWidth="1.5" /></g>; })}
    </svg>
    <p aria-live="polite" className="text-xs text-base-content/70">{on.length ? `Titik terpilih: ${on.map(k => `(${k.replace(/-/g, "−").replace(",", ", ")})`).join(", ")}. Ketuk lagi untuk membatalkan.` : "Ketuk titik pada bidang koordinat."}</p></div>;
}
function OrderView({ p, value, set, checked }: { p: Extract<Part, { kind: "order" }>; value: string; set: (v: string) => void; checked: boolean }) {
  const chosen = cells(p, value).filter(Boolean), put = (list: string[]) => set(p.items.map((_, i) => list[i] ?? "").join("|"));
  return <div role="group" aria-label="Susun langkah" className="space-y-2">
    <ol aria-label="Urutan jawaban" className="space-y-1.5">{p.items.map((_, i) => <li key={i} className={`flex min-h-10 gap-2 rounded-lg border px-3 py-1.5 text-sm leading-7 ${chosen[i] ? "border-success bg-success/10" : "border-dashed border-base-300 text-base-content/50"}`}><span className="font-bold">{i + 1}.</span><span>{chosen[i] ? <M text={p.items[Number(chosen[i])]} /> : "ketuk langkah di bawah"}</span></li>)}</ol>
    {!checked && <><div className="flex flex-col gap-1.5">{shownOrder(p.items).filter(i => !chosen.includes(String(i))).map(i => <button key={i} type="button" aria-label={`Langkah: ${plainMath(p.items[i])}`} onClick={() => put([...chosen, String(i)])} className="rounded-lg border-2 border-orange-400 bg-base-100 px-3 py-1.5 text-left text-sm font-semibold leading-7"><M text={p.items[i]} /></button>)}</div>
      <button type="button" className="btn btn-ghost btn-sm gap-1" disabled={!chosen.length} onClick={() => put(chosen.slice(0, -1))}><Undo2 className="size-4" aria-hidden="true" />Batalkan langkah terakhir</button></>}</div>;
}
function PartView({ p, value, set, checked, i }: { p: Part; value: string; set: (v: string) => void; checked: boolean; i: number }) {
  const x = cells(p, value), l = "label" in p ? plainMath(p.label) : "";
  const put = (k: number, v: string) => { const a = [...x]; a[k] = v; set(a.join("|")); };
  const box = (k: number, name: string, w?: string) => <In label={`${l} ${name}`} value={x[k]} set={v => put(k, v)} disabled={checked} w={w} />;
  switch (p.kind) {
    case "num": return <div className="flex flex-wrap items-center gap-2"><span className="font-bold"><M text={p.label} /></span><In label={l} value={value} set={set} disabled={checked} w="w-32" />{p.unit && <span className="font-semibold">{p.unit}</span>}</div>;
    case "vals": return <div className="space-y-1"><div className="flex flex-wrap items-center gap-2"><span className="font-bold"><M text={p.label} /></span><In label={l} value={value} set={set} disabled={checked} w="w-36" wide /></div><p className="text-xs text-base-content/60">Pisahkan beberapa nilai dengan titik koma, misalnya 0; 4.</p></div>;
    case "poly": { const deg = p.coef.length - 1, v = p.v ?? "x";
      return <div role="group" aria-label={l} className="space-y-1"><div className="flex flex-wrap items-center gap-1 text-base"><span className="me-1 font-bold"><M text={p.label} /></span>
        {p.coef.map((_, k) => { const d = deg - k; return <span key={k} className="inline-flex items-center gap-1">{k > 0 && <span>+</span>}{box(k, `koefisien ${d === 0 ? "konstanta" : d === 1 ? v : `${v}^${d}`}`)}{d > 0 && <span className="italic"><M text={d === 1 ? v : `${v}^{${d}}`} /></span>}</span>; })}{p.plusC && <span className="font-bold">+ C</span>}</div>
        <p className="text-xs text-base-content/60">Koefisien negatif ditulis dengan minus, suku yang tidak ada diisi 0. Pecahan boleh ditulis 2/3.</p></div>; }
    case "terms": return <div role="group" aria-label={l} className="space-y-1"><div className="flex flex-wrap items-center gap-1.5 text-base"><span className="me-1 font-bold"><M text={p.label} /></span>
      {p.terms.map((_, k) => <span key={k} className="inline-flex items-start gap-1">{k > 0 && <span className="mt-4">+</span>}<span className="mt-3">{box(2 * k, `koefisien suku ${k + 1}`, "w-16")}</span><span className="mt-5 italic">x</span>{box(2 * k + 1, `pangkat suku ${k + 1}`, "w-14")}</span>)}{p.plusC && <span className="mt-1 font-bold">+ C</span>}</div>
      <p className="text-xs text-base-content/60">Kotak besar untuk koefisien, kotak yang lebih tinggi untuk pangkat. Contoh: √x berarti pangkat 1/2.</p></div>;
    case "matrix": return <div role="group" aria-label={l} className="flex flex-wrap items-center gap-2"><span className="font-bold"><M text={p.label} /></span>
      <span className="inline-grid gap-1 rounded-xl border-x-2 border-neutral px-2 py-1" style={{ gridTemplateColumns: `repeat(${p.rows[0].length}, minmax(0, 4rem))` }}>{p.rows.flat().map((_, k) => <In key={k} label={`${l} baris ${Math.floor(k / p.rows[0].length) + 1} kolom ${(k % p.rows[0].length) + 1}`} value={x[k]} set={v => put(k, v)} disabled={checked} w="w-full" />)}</span></div>;
    case "point": return <div role="group" aria-label={l} className="flex flex-wrap items-center gap-1"><span className="me-1 font-bold"><M text={p.label} /></span><span className="text-xl">(</span>{box(0, "nilai pertama")}<span className="text-xl">,</span>{box(1, "nilai kedua")}<span className="text-xl">)</span></div>;
    case "line": return <div role="group" aria-label={l} className="space-y-1"><div className="flex flex-wrap items-center gap-1"><span className="me-1 font-bold"><M text={p.label} /></span>{box(0, "koefisien x", "w-16")}<span className="italic">x</span><span>+</span>{box(1, "koefisien y", "w-16")}<span className="italic">y</span><span>+</span>{box(2, "konstanta", "w-16")}<span>= 0</span></div>
      <p className="text-xs text-base-content/60">Koefisien negatif ditulis dengan minus. Persamaan yang setara juga diterima.</p></div>;
    case "grid": return <GridTap p={p} value={value} set={set} checked={checked} />;
    case "order": return <OrderView p={p} value={value} set={set} checked={checked} />;
    case "choice": return <div role="group" aria-label={`Pilihan bagian ${i + 1}`} className="space-y-1">{p.label && <span className="font-bold"><M text={p.label} /></span>}
      {p.pics ? <div className="grid gap-2 sm:grid-cols-3">{p.options.map((op, k) => <button key={op} type="button" aria-label={`Pilihan ${op}`} aria-pressed={value === op} disabled={checked} onClick={() => set(op)} className={`flex min-w-0 flex-col items-center gap-1 rounded-2xl border-4 bg-base-100 p-1.5 ${value === op ? "border-info bg-info/10" : "border-transparent ring-1 ring-base-300"}`}><span className="self-start font-extrabold">{op}.</span><SceneView scene={p.pics![k]} /></button>)}</div>
        : <div className="flex flex-wrap gap-2">{p.options.map(op => <button key={op} type="button" aria-label={plainMath(op)} aria-pressed={value === op} disabled={checked} onClick={() => set(op)} className={`rounded-2xl border-4 px-3 py-1.5 text-left text-sm font-bold ${value === op ? "border-info bg-info/10" : "border-transparent bg-base-100 ring-1 ring-base-300"}`}><M text={op} /></button>)}</div>}</div>;
    case "classify": return <div className="space-y-2">{p.rows.map((r, k) => <div key={r.text} role="radiogroup" aria-label={`Baris ${plainMath(r.text)}`} className="flex flex-col gap-1.5 rounded-lg border border-base-300 p-2 sm:flex-row sm:items-center sm:justify-between">
      <span className="font-bold"><M text={r.text} /></span><span className="flex flex-wrap gap-1.5">{p.options.map(o => <button key={o} type="button" role="radio" aria-label={plainMath(o)} aria-checked={x[k] === o} disabled={checked} onClick={() => put(k, o)} className={`btn btn-sm h-auto min-h-8 ${x[k] === o ? "btn-success" : "btn-outline"}`}><span><M text={o} /></span></button>)}</span></div>)}</div>;
    case "tf": return <div className="space-y-2">{p.statements.map((s, k) => <div key={k} role="group" aria-label={`Pernyataan ${k + 1}`} className="flex flex-col gap-1.5 rounded-lg border border-base-300 p-2 text-sm sm:flex-row sm:items-center sm:justify-between">
      <span className="leading-7"><M text={s.text} /></span><span className="join shrink-0">{(["B", "S"] as const).map(c => <button key={c} type="button" disabled={checked} aria-pressed={x[k] === c} onClick={() => put(k, c)} className={`btn join-item btn-sm ${x[k] === c ? "btn-success" : "btn-outline"}`}>{c === "B" ? "Benar" : "Salah"}</button>)}</span></div>)}</div>;
  }
}
function Answer({ q, value, record, checked }: { q: PQuestion; value: string; record: (v: string) => void; checked: boolean }) {
  const v = splitParts(value, q.parts.length);
  return <div className="space-y-4">{q.parts.map((p, i) => <PartView key={i} i={i} p={p} value={v[i]} checked={checked} set={x => record(v.map((y, j) => (j === i ? x : y)).join(SEP))} />)}</div>;
}

/* ====================================================================== */
/* Halaman bab                                                             */
/* ====================================================================== */
export default function GradeElevenShell({ data, labs, hero }: { data: Chapter; labs: Record<string, () => ReactNode>; hero: ReactNode }) {
  const { topics, sections, practice, assessment } = data;
  const [idx, setIdx] = useState(0);
  const [mode, setMode] = useState<"learn" | "practice" | "assessment">("learn");
  const s = sections[idx], t = s.topic, Lab = labs[s.lab], anchor = `materi-kelas-11-bab-${data.chapter}`;
  const go = (i: number) => { setIdx(i); setMode("learn"); };
  const inTopic = sections.map((x, i) => ({ x, i })).filter(o => o.x.topic === t);
  return <section className="mx-auto max-w-6xl overflow-x-clip px-4 py-8 sm:px-8">
    <p className="text-sm font-semibold text-success">Kelas 11, Bab {data.chapter}</p>
    <h1 className="mt-1 text-3xl font-extrabold sm:text-5xl">{data.title}</h1>
    <p className="mt-3 max-w-3xl text-base-content/70">{data.intro}</p>
    <div className="mt-6 grid overflow-hidden rounded-xl border border-base-300 bg-base-100 md:grid-cols-2">
      <div className="flex min-h-40 min-w-0 flex-col items-center justify-center bg-success/5 p-6 text-center">
        <div aria-hidden="true" className="w-full">{hero}</div>
        <p className="mt-3 font-bold">Belajar lewat peraga</p>
        <p className="text-xs text-base-content/60">Geser dan ketuk peraga di bawah, lalu kerjakan latihannya.</p>
      </div>
      <div className="flex flex-col justify-center p-6">
        <h2 className="text-xl font-bold">{data.heroTitle}</h2>
        <p className="mt-2 text-sm leading-7">{data.heroText}</p>
        <p className="mt-2 text-sm text-base-content/60">{sections.length} bagian materi dengan peraga, {practice.flat().length} latihan, dan {assessment.length} soal evaluasi.</p>
        <a className="btn btn-success mt-4 self-start" href={`#${anchor}`}>Mulai belajar</a>
      </div>
    </div>
    <div id={anchor} className="mt-8 scroll-mt-20">
      {mode === "learn" ? <>
        <nav aria-label="Subtopik" className="mb-3 flex flex-wrap gap-2">
          {topics.map(x => <button key={x.code} type="button" aria-current={x === t ? "step" : undefined} className={`btn btn-sm h-auto min-h-9 max-w-full whitespace-normal text-left ${x === t ? "btn-success" : "btn-outline"}`} onClick={() => go(sections.findIndex(o => o.topic === x))}>{x.code}. {x.title}</button>)}
          <button type="button" className="btn btn-sm btn-outline btn-success ms-auto" onClick={() => setMode("assessment")}>Evaluasi 24 soal</button>
        </nav>
        <div role="tablist" aria-label={`Bagian ${t.title}`} className="mb-4 flex flex-wrap gap-1.5 border-b border-base-300 pb-2">
          {inTopic.map(({ x, i }) => <button key={x.code} type="button" role="tab" aria-selected={i === idx} onClick={() => go(i)} className={`rounded-md px-2.5 py-1 text-left text-sm font-semibold ${i === idx ? "bg-info/15 text-info-content ring-1 ring-info/40" : "text-base-content/70 hover:bg-base-200"}`}>{x.code} {x.title}</button>)}
        </div>
        <div className="grid overflow-clip rounded-xl border border-base-300 bg-base-100 lg:grid-cols-[1.15fr_1fr]">
          <div className="min-w-0 bg-info/5 p-4 sm:p-6"><div className="lg:sticky lg:top-24"><Lab key={idx} /></div></div>
          <div className="min-w-0 p-5 sm:p-6">
            <h2 className="text-2xl font-extrabold">{s.code} {s.title}</h2>
            <ol className="mt-3 list-decimal space-y-2 ps-5 text-sm leading-7">{s.steps.map(x => <li key={x}><M text={x} /></li>)}</ol>
            <div className="mt-4 rounded-lg border-s-4 border-warning bg-warning/10 p-3 text-sm leading-7"><p className="font-bold">Dalam kehidupan sehari-hari</p><p><M text={s.life} /></p></div>
            <div className="mt-4 border-s-4 border-success ps-3 text-sm leading-7"><p><span className="font-bold">Contoh. </span><M text={s.example} /></p>
              <ol className="mt-1 list-decimal space-y-0.5 ps-5">{s.work.map(w => <li key={w}><M text={w} /></li>)}</ol></div>
            <div className="mt-4 text-sm leading-7"><p className="font-bold">Perlu diperhatikan</p><ul className="list-disc space-y-1 ps-5">{s.notes.map(w => <li key={w}><M text={w} /></li>)}</ul></div>
            <p className="mt-4 rounded-lg bg-info/10 p-3 text-sm leading-7"><strong>Coba bersama. </strong><M text={s.demo} /></p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap justify-between gap-3">
          <button type="button" className="btn btn-ghost gap-1" disabled={idx === 0} onClick={() => go(idx - 1)}><ArrowLeft className="size-4" aria-hidden="true" />Sebelumnya</button>
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className="btn btn-success" onClick={() => setMode("practice")}>Latihan {s.code}</button>
            {idx < sections.length - 1 ? <button type="button" className="btn btn-outline gap-1" onClick={() => go(idx + 1)}>{sections[idx + 1].topic === t ? "Bagian berikutnya" : "Materi berikutnya"}<ArrowRight className="size-4" aria-hidden="true" /></button>
              : <button type="button" className="btn btn-outline btn-success" onClick={() => setMode("assessment")}>Mulai evaluasi</button>}
          </div>
        </div>
      </> : <GradeFourQuiz<PQuestion> key={`${mode}-${idx}`}
        questions={mode === "practice" ? practice[idx] : assessment}
        title={mode === "practice" ? `Latihan ${s.code} ${s.title}` : `Evaluasi Bab ${data.chapter}`}
        practiceMode={mode === "practice"} close={() => setMode("learn")}
        renderText={text => <M text={text} />}
        renderMeta={q => q.level && <p className="text-xs font-bold"><span className={`badge badge-sm ${q.level === "Sedang" ? "badge-info" : q.level === "Menantang" ? "badge-warning" : "badge-error"}`}>{q.level}</span></p>}
        renderVisual={q => q.scene ? <div className="flex min-w-0 justify-center overflow-x-auto rounded-xl bg-base-200/60 p-3"><SceneView key={q.prompt} scene={q.scene} /></div> : null}
        renderAnswer={(q, value, record, checked) => <Answer key={q.prompt + q.answer} q={q} value={value} record={record} checked={checked} />}
        checkAnswer={correct} isReady={ready} formatAnswer={formatAnswer} />}
    </div>
  </section>;
}
