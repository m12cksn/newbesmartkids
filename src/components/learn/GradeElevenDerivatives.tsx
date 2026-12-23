"use client";

import { useState } from "react";
import { chapter } from "@/data/grade-eleven-derivatives";
import { fmt, idn, polyAt, polyText, type Piece, type View } from "@/data/grade-eleven-core";
import { Box, M, Plot, TableView } from "./GradeElevenArt";
import GradeElevenShell, { Controls, Mark, Pair, r2, r3, Radios, Result, Stepper } from "./GradeElevenShell";

const P = (c: number[], from: number, to: number, label?: string): Piece => ({ f: x => polyAt(c, x), from, to, label });
const hs = ["2", "1", "0,5", "0,1", "0,01"] as const, val = (s: string) => Number(s.replace(",", "."));

function SekanLab() {
  const [a, setA] = useState(1); const [s, setS] = useState<(typeof hs)[number]>("2"); const h = val(s), m = 2 * a + h;
  return <div className="space-y-3">
    <Stepper label="a" value={a} set={setA} min={-2} max={2} /><Radios label="Jarak h" options={hs} value={s} set={setS} />
    <div className="rounded-xl bg-base-100 p-3"><Plot pieces={[P([1, 0, 0], -3.3, 4.2, "y = x^{2}"), { f: x => a * a + m * (x - a), from: -4, to: 5, dash: true, label: "garis sekan" }]} view={[-4, 5, -4, 17]} pts={[[a, a * a, ""], [a + h, (a + h) ** 2, ""]]} /></div>
    <Result value={`${a}|${s}|${r3(m)}`}>Gradien garis sekan {idn(r3(m))}. Untuk h mendekati 0, gradiennya menuju {idn(2 * a)}, yaitu gradien garis singgung di x = {idn(a)}.</Result>
  </div>;
}

const fs = [{ t: "x^{2} di x = 1", f: (x: number) => x * x, a: 1 }, { t: "|x| di x = 0", f: (x: number) => Math.abs(x), a: 0 }, { t: "|x^{2} − 4| di x = 2", f: (x: number) => Math.abs(x * x - 4), a: 2 }] as const;
function KiriKananLab() {
  const [t, setT] = useState<string>(fs[0].t); const [s, setS] = useState<(typeof hs)[number]>("0,5"); const g = fs.find(o => o.t === t)!, h = val(s);
  const slope = (k: number) => (g.f(g.a + k) - g.f(g.a)) / k, L = r2(slope(-1e-6)), R = r2(slope(1e-6)), ok = L === R;
  return <div className="space-y-3">
    <Radios label="Fungsi" options={fs.map(o => o.t)} value={t} set={setT} /><Radios label="Jarak h" options={hs.slice(1)} value={s} set={setS} />
    <Pair><Plot pieces={[{ f: g.f, from: -4, to: 4 }]} view={[-4, 4, -1, 7]} pts={[[g.a - h, g.f(g.a - h), "kiri"], [g.a, g.f(g.a), ""], [g.a + h, g.f(g.a + h), "kanan"]]} />
      <ul className="space-y-1 text-sm leading-7"><li>Gradien dari kiri: {idn(r3(slope(-h)))}, menuju {idn(L)}</li><li>Gradien dari kanan: {idn(r3(slope(h)))}, menuju {idn(R)}</li><Mark ok={ok}>{ok ? `Turunannya ada, yaitu ${idn(L)}` : "Turunannya tidak ada"}</Mark></ul></Pair>
    <Result value={`${fs.indexOf(g)}|${s}|${ok ? "ada" : "tidak"}`}>{ok ? "Kedua sisi menuju bilangan yang sama, jadi grafiknya mulus di titik itu." : "Kedua sisi menuju bilangan berbeda. Pada grafik terlihat sudut yang tajam."}</Result>
  </div>;
}

function PangkatLab() {
  const [a, setA] = useState(1); const [n, setN] = useState(3); const [x, setX] = useState(1); const c = [a, ...Array<number>(n).fill(0)], d = [a * n, ...Array<number>(n - 1).fill(0)], y = polyAt(c, x), m = polyAt(d, x);
  return <div className="space-y-3">
    <Controls><Stepper label="Koefisien" value={a} set={setA} min={-3} max={3} skip={0} /><Stepper label="Pangkat" value={n} set={setN} min={1} max={4} /><Stepper label="x" value={x} set={setX} min={-2} max={2} step={0.5} /></Controls>
    <Pair even><Plot pieces={[P(c, -3, 3, `f = ${polyText(c)}`)]} view={[-3, 3, -9, 9]} pts={[[x, y, ""]]}>{ax => <line x1={ax.X(x - 0.7)} x2={ax.X(x + 0.7)} y1={ax.Y(y - 0.7 * m)} y2={ax.Y(y + 0.7 * m)} stroke="#e8590c" strokeWidth="2.4" />}</Plot><Plot pieces={[P(d, -3, 3, `f′ = ${polyText(d)}`)]} view={[-3, 3, -9, 9]} pts={[[x, m, ""]]} /></Pair>
    <Result value={`${a}|${n}|${x}|${r2(m)}`}><M text={`f′(x) = ${idn(a)} · ${n} · x^{${n - 1}} = ${polyText(d)}. Di x = ${idn(x)} kemiringan f adalah ${idn(r2(m))}, sama dengan tinggi grafik f′.`} /></Result>
  </div>;
}

const rules = [
  { t: "Hasil kali", f: "(x^{2} + 1)(x − 2)", u: (x: number) => x * x + 1, du: (x: number) => 2 * x, v: (x: number) => x - 2, dv: () => 1, get: (u: number, du: number, v: number, dv: number) => du * v + u * dv, rule: "u′v + uv′" },
  { t: "Hasil bagi", f: "{(x^{2} + 1)/(x + 2)}", u: (x: number) => x * x + 1, du: (x: number) => 2 * x, v: (x: number) => x + 2, dv: () => 1, get: (u: number, du: number, v: number, dv: number) => (du * v - u * dv) / (v * v), rule: "{(u′v − uv′)/v^{2}}" },
  { t: "Rantai", f: "(x^{2} − 1)^{3}", u: (x: number) => (x * x - 1) ** 3, du: (x: number) => 3 * (x * x - 1) ** 2, v: (x: number) => x * x - 1, dv: (x: number) => 2 * x, get: (_u: number, du: number, _v: number, dv: number) => du * dv, rule: "turunan luar × turunan dalam" },
] as const;
function AturanLab() {
  const [t, setT] = useState<(typeof rules)[number]["t"]>("Hasil kali"); const [x, setX] = useState(1); const g = rules.find(o => o.t === t)!, chain = t === "Rantai", u = g.u(x), du = g.du(x), v = g.v(x), dv = g.dv(x), m = g.get(u, du, v, dv);
  return <div className="space-y-3">
    <Radios label="Aturan" options={rules.map(o => o.t)} value={t} set={setT} /><Stepper label="x" value={x} set={setX} min={-1} max={3} />
    <div className="flex flex-col items-center gap-3 rounded-xl bg-base-100 p-3"><p className="text-lg"><M text={`f(x) = ${g.f}`} /></p><TableView head={chain ? ["Bagian", "Nilai", "Turunan"] : ["", "Nilai", "Turunan"]} rows={chain ? [["luar: ( )^{3}", u, du], ["dalam: x^{2} − 1", v, dv]] : [["u", u, du], ["v", v, dv]]} /></div>
    <Result value={`${t}|${x}|${r3(m)}`}><M text={`f′ = ${g.rule}. Di x = ${idn(x)} hasilnya ${fmt(m)}.`} /></Result>
  </div>;
}

function TandaLab() {
  const [x, setX] = useState(-2); const c = [1, 0, -3, 0], y = polyAt(c, x), m = 3 * x * x - 3, word = m > 0 ? "naik" : m < 0 ? "turun" : "mendatar";
  return <div className="space-y-3">
    <label className="block text-sm font-semibold">Geser x = {idn(x)}<input type="range" aria-label="Nilai x" className="range range-success mt-1 w-full" min={-2} max={2} step={0.25} value={x} onChange={e => setX(Number(e.target.value))} /></label>
    <div className="rounded-xl bg-base-100 p-3"><Plot pieces={[P(c, -2.3, 2.3, "y = x^{3} − 3x"), { f: t => y + m * (t - x), from: x - 0.8, to: x + 0.8, dash: true }]} view={[-3, 3, -5, 5]} pts={[[x, y, ""]]} /></div>
    <Result value={`${x}|${r2(m)}|${word}`}><M text={`f′(${idn(x)}) = ${idn(r2(m))}, jadi grafiknya ${word}.${x === -1 ? " Titik maksimum setempat (−1, 2)." : x === 1 ? " Titik minimum setempat (1, −2)." : x === 0 ? " Di sini kelengkungan berubah: titik belok (0, 0)." : ""}`} /></Result>
  </div>;
}

function KotakLab() {
  const [x, setX] = useState(1); const V = (t: number) => t * (12 - 2 * t) ** 2;
  return <div className="space-y-3">
    <Stepper label="Potongan x (cm)" value={x} set={setX} min={0.5} max={5.5} step={0.5} />
    <Pair even><Box side={12} cut={idn(x)} /><Plot pieces={[{ f: V, from: 0, to: 6, label: "V(x)" }]} view={[0, 6, 0, 150]} pts={[[x, V(x), ""]]} /></Pair>
    <Result value={`${x}|${r2(V(x))}`}><M text={`Alas ${idn(12 - 2 * x)} × ${idn(12 - 2 * x)} cm, tinggi ${idn(x)} cm, volume ${idn(r2(V(x)))} cm^{3}. V′(x) = (12 − 2x)(12 − 6x) bernilai ${idn(r2((12 - 2 * x) * (12 - 6 * x)))}${x === 2 ? ", jadi ini volume terbesar" : x < 2 ? ", masih bisa diperbesar dengan menambah x" : ", sudah melewati ukuran terbaik"}.`} /></Result>
  </div>;
}

function GerakLab() {
  const [t, setT] = useState(0); const s = polyAt([1, -6, 9, 0], t), v = polyAt([3, -12, 9], t), a = 6 * t - 12, X = (p: number) => 20 + p * 13.5, view: View = [0, 5, -4, 21];
  return <div className="space-y-3">
    <label className="block text-sm font-semibold">Waktu t = {idn(t)} detik<input type="range" aria-label="Waktu t" className="range range-success mt-1 w-full" min={0} max={5} step={0.5} value={t} onChange={e => setT(Number(e.target.value))} /></label>
    <div className="rounded-xl bg-base-100 p-3">
      <svg viewBox="0 0 310 62" className="w-full" role="img" aria-label={`Kereta mainan di posisi ${idn(r2(s))} meter`}><line x1="14" x2="300" y1="42" y2="42" stroke="#8d6e63" strokeWidth="3" />{[0, 5, 10, 15, 20].map(p => <g key={p}><line x1={X(p)} x2={X(p)} y1="38" y2="47" stroke="#17352a" /><text x={X(p)} y="59" fontSize="10" textAnchor="middle" fill="#5b6b64">{p}</text></g>)}
        <g transform={`translate(${X(s) - 12} 18)`}><rect width="24" height="13" rx="3" fill="#1c64b5" stroke="#17352a" /><rect x={v < 0 ? 2 : 13} y="3" width="9" height="5" rx="1" fill="#d5e6f7" /><circle cx="6" cy="17" r="4" fill="#17352a" /><circle cx="18" cy="17" r="4" fill="#17352a" /></g></svg>
      <Plot pieces={[P([1, -6, 9, 0], 0, 5, "s(t)")]} view={view} pts={[[t, s, ""]]} /></div>
    <Result value={`${t}|${r2(s)}|${r2(v)}|${r2(a)}`}><M text={`s = ${idn(r2(s))} m, v = ${idn(r2(v))} m/detik, a = ${idn(r2(a))} m/detik^{2}. ${v === 0 ? "Kereta berhenti sesaat lalu berbalik arah." : v > 0 ? "Kereta bergerak ke kanan." : "Kereta bergerak ke kiri."}`} /></Result>
  </div>;
}

function SketsaLab() {
  const layers = ["Potong sumbu y", "Titik stasioner", "Titik belok", "Kurva"] as const; const [c, setC] = useState(0); const [on, setOn] = useState<string[]>(["Potong sumbu y"]);
  const pts: [number, number, string][] = []; if (on.includes(layers[0])) pts.push([0, 4 + c, `(0, ${idn(4 + c)})`]); if (on.includes(layers[1])) pts.push([1, 8 + c, "maks"], [3, 4 + c, "min"]); if (on.includes(layers[2])) pts.push([2, 6 + c, "belok"]);
  const co = [1, -6, 9, 4 + c];
  return <div className="space-y-3">
    <Stepper label="c" value={c} set={setC} min={-8} max={2} /><p className="text-center text-lg"><M text={`f(x) = ${polyText(co)}`} /></p>
    <Controls>{layers.map(l => <label key={l} className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><input type="checkbox" className="toggle toggle-success toggle-sm" checked={on.includes(l)} onChange={e => setOn(e.target.checked ? [...on, l] : on.filter(o => o !== l))} />{l}</label>)}</Controls>
    <div className="rounded-xl bg-base-100 p-3"><Plot pieces={on.includes("Kurva") ? [P(co, -1, 5)] : []} view={[-1, 5, -6, 12]} pts={pts} /></div>
    <Result value={`${c}|${on.length}`}><M text={`f′(x) = 3(x − 1)(x − 3), jadi maksimum setempat di (1, ${idn(8 + c)}) dan minimum setempat di (3, ${idn(4 + c)}). ${4 + c < 0 && 8 + c > 0 ? "Nilainya berlawanan tanda, jadi grafik memotong sumbu x di tiga titik." : 4 + c === 0 || 8 + c === 0 ? "Grafik menyinggung sumbu x di satu titik dan memotongnya di titik lain." : "Grafik memotong sumbu x di satu titik saja."}`} /></Result>
  </div>;
}

const labs = { sekan: SekanLab, kirikanan: KiriKananLab, pangkat: PangkatLab, aturan: AturanLab, tanda: TandaLab, kotak: KotakLab, gerak: GerakLab, sketsa: SketsaLab };
export default function GradeElevenDerivatives() { return <GradeElevenShell data={chapter} labs={labs} hero={<div className="mx-auto max-w-xs"><Plot pieces={[P([1, 0, -3, 0], -2.3, 2.3), { f: () => 2, from: -2, to: 0, dash: true }, { f: () => -2, from: 0, to: 2, dash: true }]} view={[-3, 3, -5, 5]} pts={[[-1, 2, "maks"], [1, -2, "min"]]} /></div>} />; }
