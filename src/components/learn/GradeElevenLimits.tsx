"use client";

import { useState } from "react";
import { chapter } from "@/data/grade-eleven-limits";
import { fmt, idn, polyText, type Piece, type View } from "@/data/grade-eleven-core";
import { M, Plot, TableView } from "./GradeElevenArt";
import GradeElevenShell, { Controls, Mark, Pair, r3, Radios, Result, Stepper } from "./GradeElevenShell";

const r5 = (v: number) => Math.round(v * 1e5) / 1e5;
const near = [
  { t: "2x + 1, x → 3", f: (x: number) => 2 * x + 1, a: 3, L: 7, hole: false, view: [-1, 6, -2, 12] as View },
  { t: "{(x^{2} − 4)/(x − 2)}, x → 2", f: (x: number) => x + 2, a: 2, L: 4, hole: true, view: [-2, 5, -1, 8] as View },
  { t: "{(x^{3} − 1)/(x − 1)}, x → 1", f: (x: number) => x * x + x + 1, a: 1, L: 3, hole: true, view: [-2, 3, -1, 9] as View },
] as const;
const steps = ["1", "0,5", "0,1", "0,01", "0,001"] as const;
function DekatLab() {
  const [t, setT] = useState<string>(near[1].t); const [s, setS] = useState<(typeof steps)[number]>("0,5"); const g = near.find(o => o.t === t)!, h = Number(s.replace(",", "."));
  return <div className="space-y-3">
    <Radios label="Fungsi" options={near.map(o => o.t)} value={t} set={setT} /><Radios label="Jarak x ke a" options={steps} value={s} set={setS} />
    <Pair><Plot pieces={[{ f: g.f, from: g.view[0], to: g.view[1] }]} view={g.view} hollow={g.hole ? [[g.a, g.L]] : []} pts={[[g.a - h, g.f(g.a - h), "kiri"], [g.a + h, g.f(g.a + h), "kanan"]]} />
      <TableView head={["x", "f(x)"]} rows={[[r5(g.a - h), r5(g.f(g.a - h))], [g.a, g.hole ? "tidak terdefinisi" : g.L], [r5(g.a + h), r5(g.f(g.a + h))]]} /></Pair>
    <Result value={`${near.indexOf(g)}|${s}|${r5(g.f(g.a - h))}|${r5(g.f(g.a + h))}`}><M text={`Dari kiri ${idn(r5(g.f(g.a - h)))}, dari kanan ${idn(r5(g.f(g.a + h)))}. Keduanya menuju ${g.L}, jadi limitnya ${g.L}${g.hole ? `, walaupun f(${g.a}) tidak terdefinisi` : ""}.`} /></Result>
  </div>;
}

const sided: { t: string; pieces: Piece[]; a: number; l: number; r: number; fa: number; view: View }[] = [
  { t: "Tersambung", pieces: [{ f: x => x + 1, from: -2, to: 2 }, { f: x => 5 - x, from: 2, to: 6 }], a: 2, l: 3, r: 3, fa: 3, view: [-2, 6, -1, 6] },
  { t: "Melompat", pieces: [{ f: x => x * x, from: -2, to: 1, toDot: "kosong" }, { f: x => 4 - x, from: 1, to: 5, fromDot: "penuh" }], a: 1, l: 1, r: 3, fa: 3, view: [-3, 5, -1, 6] },
  { t: "Nilai mutlak |x|/x + 2", pieces: [{ f: () => 1, from: -4, to: 0, toDot: "kosong" }, { f: () => 3, from: 0, to: 4, fromDot: "kosong" }], a: 0, l: 1, r: 3, fa: NaN, view: [-4, 4, -1, 5] },
];
function SatuSisiLab() {
  const [t, setT] = useState(sided[1].t); const [side, setSide] = useState<"Dari kiri" | "Dari kanan">("Dari kiri"); const [d, setD] = useState(1); const g = sided.find(o => o.t === t)!, left = side === "Dari kiri", h = [1, 0.5, 0.1][d - 1], x = g.a + (left ? -h : h), y = g.pieces[left ? 0 : 1].f(x), ok = g.l === g.r;
  return <div className="space-y-3">
    <Radios label="Grafik" options={sided.map(o => o.t)} value={t} set={setT} /><Controls><Radios label="Sisi" options={["Dari kiri", "Dari kanan"] as const} value={side} set={setSide} /><Stepper label="Mendekat" value={d} set={setD} min={1} max={3} /></Controls>
    <Pair><Plot pieces={g.pieces} view={g.view} pts={[[x, y, `x = ${idn(x)}`]]} /><ul className="space-y-1 text-sm leading-7"><li>Limit kiri di x = {g.a}: {g.l}</li><li>Limit kanan di x = {g.a}: {g.r}</li><li>f({g.a}) = {Number.isNaN(g.fa) ? "tidak terdefinisi" : g.fa}</li><Mark ok={ok}>{ok ? `Sama, jadi limitnya ${g.l}` : "Berbeda, jadi limitnya tidak ada"}</Mark></ul></Pair>
    <Result value={`${t}|${side}|${d}|${r3(y)}`}>{side}, x = {idn(r3(x))} memberi f(x) = {idn(r3(y))}, menuju {left ? g.l : g.r}.</Result>
  </div>;
}

function SifatLab() {
  const [L, setL] = useState(4); const [G, setG] = useState(-3); const [k, setK] = useState(2), kf = k === 1 ? "f" : k === -1 ? "−f" : `${idn(k)}f`, neg = (v: number) => (v < 0 ? `(${idn(v)})` : idn(v));
  const rows = [["lim (f + g)", L + G], ["lim (f − g)", L - G], [`lim ${kf}`, k * L], ["lim (f · g)", L * G]] as (string | number)[][];
  return <div className="space-y-3">
    <Controls><Stepper label="lim f" value={L} set={setL} min={-6} max={9} /><Stepper label="lim g" value={G} set={setG} min={-6} max={9} /><Stepper label="k" value={k} set={setK} min={-3} max={5} /></Controls>
    <div className="flex justify-center rounded-xl bg-base-100 p-3"><TableView head={["Limit gabungan", "Hasil"]} rows={rows} /></div>
    <Result value={`${L}|${G}|${k}|${k * L + L * G}`}><M text={`Contoh gabungan: lim (${kf} + f · g) = ${neg(k)} × ${neg(L)} + ${neg(L)} × ${neg(G)} = ${idn(k * L + L * G)}.`} /></Result>
  </div>;
}

function BagiLab() {
  const [p, setP] = useState(-2); const [d, setD] = useState(1); const [a, setA] = useState(3); const up = a + p, down = a + d, kind = down ? "langsung" : up ? "takhingga" : "taktentu";
  return <div className="space-y-3">
    <Controls><Stepper label="p" value={p} set={setP} min={-5} max={5} /><Stepper label="q" value={d} set={setD} min={-5} max={5} /><Stepper label="a" value={a} set={setA} min={-5} max={5} /></Controls>
    <div className="rounded-xl bg-base-100 p-4 text-center text-lg"><M text={`f(x) = {(${polyText([1, p])})/(${polyText([1, d])})}, x → ${idn(a)}`} /></div>
    <ul className="space-y-1 rounded-xl bg-base-100 p-3 text-sm leading-7"><li>Pembilang menuju {idn(up)}</li><Mark ok={down !== 0}>Penyebut menuju {idn(down)}{down ? ", bukan 0" : ""}</Mark></ul>
    <Result value={`${p}|${d}|${a}|${kind}`}><M text={kind === "langsung" ? `Sifat hasil bagi boleh dipakai: limitnya ${fmt(up / down)}.` : kind === "taktentu" ? "Bentuk {0/0}. Di sini pembilang dan penyebut sama, jadi setelah dicoret limitnya 1." : `Pembilang menuju ${idn(up)} sedangkan penyebut menuju 0. Besar nilainya tanpa melihat tanda bertambah tanpa batas, jadi limitnya bukan sebuah bilangan.`} /></Result>
  </div>;
}

function FaktorLab() {
  const [a, setA] = useState(2); const [b, setB] = useState(3); const L = a + b, top = polyText([1, b - a, -a * b]), f = (x: number) => x + b;
  return <div className="space-y-3">
    <Controls><Stepper label="a" value={a} set={setA} min={1} max={4} /><Stepper label="b" value={b} set={setB} min={-3} max={4} /></Controls>
    <div className="space-y-2 rounded-xl bg-base-100 p-4 text-sm leading-9"><p><M text={`{(${top})/(x − ${a})}, x → ${a}: bentuk {0/0}`} /></p><p><M text={`= {(x − ${a})${b ? `(${polyText([1, b])})` : "x"}/(x − ${a})} = ${polyText([1, b])}`} /></p></div>
    <div className="rounded-xl bg-base-100 p-3"><Plot pieces={[{ f, from: -2, to: 6 }]} view={[-2, 6, -5, 11]} hollow={[[a, L]]} caption="Grafiknya garis lurus dengan satu titik hilang" /></div>
    <Result value={`${a}|${b}|${L}`}><M text={`Masukkan x = ${a} ke ${polyText([1, b])}: limitnya ${idn(L)}. Lubangnya berada di (${a}, ${idn(L)}).`} /></Result>
  </div>;
}

const hs = ["1", "0,5", "0,1", "0,01"] as const;
function LajuLab() {
  const [t, setT] = useState(2); const [s, setS] = useState<(typeof hs)[number]>("1"); const h = Number(s.replace(",", ".")), v = 10 * t + 5 * h, f = (x: number) => 5 * x * x;
  return <div className="space-y-3">
    <Stepper label="Waktu t" value={t} set={setT} min={1} max={3} /><Radios label="Selang h" options={hs} value={s} set={setS} />
    <div className="rounded-xl bg-base-100 p-3"><Plot pieces={[{ f, from: 0, to: 4.2, label: "s = 5t^{2}" }, { f: x => f(t) + v * (x - t), from: 0, to: 5, dash: true, label: "garis lewat 2 titik" }]} view={[0, 5, 0, 90]} pts={[[t, f(t), ""], [t + h, f(t + h), ""]]} /></div>
    <Result value={`${t}|${s}|${r3(v)}`}>Dari t = {t} sampai t = {idn(t + h)}, kecepatan rata-ratanya {idn(r3(v))} m/detik. Untuk h mendekati 0, nilainya menuju {10 * t} m/detik.</Result>
  </div>;
}

const labs = { dekat: DekatLab, satusisi: SatuSisiLab, sifat: SifatLab, bagi: BagiLab, faktor: FaktorLab, laju: LajuLab };
export default function GradeElevenLimits() { return <GradeElevenShell data={chapter} labs={labs} hero={<div className="mx-auto max-w-xs"><Plot pieces={[{ f: x => x + 2, from: -2, to: 5 }]} view={[-2, 5, -1, 8]} hollow={[[2, 4]]} pts={[[1.2, 3.2, "kiri"], [2.8, 4.8, "kanan"]]} /></div>} />; }
