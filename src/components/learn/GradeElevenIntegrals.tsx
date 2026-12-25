"use client";

import { useState } from "react";
import { chapter } from "@/data/grade-eleven-integrals";
import { fmt, idn, polyAt, polyText, type Piece } from "@/data/grade-eleven-core";
import { M, Plot } from "./GradeElevenArt";
import GradeElevenShell, { Controls, Mark, Pair, r2, Radios, Result, Stepper } from "./GradeElevenShell";

const P = (c: number[], from: number, to: number, label?: string, dash?: boolean): Piece => ({ f: x => polyAt(c, x), from, to, label, dash });
const mono = (a: number, n: number) => polyText([a, ...Array<number>(n).fill(0)]);

function BalikLab() {
  const [a, setA] = useState(6); const [n, setN] = useState(2); const box = "rounded-xl border-2 border-neutral bg-base-100 px-4 py-3 text-center text-lg font-bold";
  return <div className="space-y-3">
    <Controls><Stepper label="Koefisien" value={a} set={setA} min={-12} max={12} skip={0} /><Stepper label="Pangkat" value={n} set={setN} min={0} max={5} /></Controls>
    <ol className="grid gap-3 rounded-xl bg-base-100 p-3 sm:grid-cols-3">
      <li><p className="mb-1 text-sm font-semibold">Diketahui f(x)</p><div className={box}><M text={mono(a, n)} /></div></li>
      <li><p className="mb-1 text-sm font-semibold">Pangkat + 1, bagi {n + 1}</p><div className={box}><M text={`{${idn(a)}/${n + 1}}x^{${n + 1}}`} /></div></li>
      <li><p className="mb-1 text-sm font-semibold">Turunkan lagi</p><div className={box}><M text={mono(a, n)} /></div></li>
    </ol>
    <Result value={`${a}|${n}|${r2(a / (n + 1))}`}><M text={`F(x) = ${a % (n + 1) ? `${fmt(a / (n + 1))}x^{${n + 1}}` : mono(a / (n + 1), n + 1)} + C. Turunannya kembali menjadi ${mono(a, n)}, jadi hasilnya benar.`} /></Result>
  </div>;
}

function KeluargaLab() {
  const [c, setC] = useState(2); const [x, setX] = useState(1); const y = x * x + c;
  return <div className="space-y-3">
    <Controls><Stepper label="C" value={c} set={setC} min={-4} max={4} /><Stepper label="x" value={x} set={setX} min={-2} max={2} /></Controls>
    <div className="rounded-xl bg-base-100 p-3"><Plot pieces={[...[-4, -2, 0, 2, 4].filter(k => k !== c).map(k => P([1, 0, k], -3, 3, undefined, true)), P([1, 0, c], -3, 3, `C = ${idn(c)}`)]} view={[-3, 3, -5, 9]} pts={[[x, y, ""]]}>{ax => <line x1={ax.X(x - 0.7)} x2={ax.X(x + 0.7)} y1={ax.Y(y - 1.4 * x)} y2={ax.Y(y + 1.4 * x)} stroke="#e8590c" strokeWidth="2.6" />}</Plot></div>
    <Result value={`${c}|${x}|${y}`}><M text={`y = ${polyText([1, 0, c])} melalui (${idn(x)}, ${idn(y)}). Gradiennya di x = ${idn(x)} adalah ${idn(2 * x)}, sama untuk setiap C.`} /></Result>
  </div>;
}

const pows = [{ t: "−3", v: -3, s: "−2", inv: "−{1/2}" }, { t: "−2", v: -2, s: "−1", inv: "−1" }, { t: "−1", v: -1, s: "0", inv: "" }, { t: "{1/2}", v: 0.5, s: "3/2", inv: "{2/3}" }, { t: "1", v: 1, s: "2", inv: "{1/2}" }, { t: "2", v: 2, s: "3", inv: "{1/3}" }] as const;
function PangkatLab() {
  const [t, setT] = useState<string>("{1/2}"); const [a, setA] = useState(3); const p = pows.find(o => o.t === t)!, ok = p.v !== -1, k = a / (p.v + 1), inn = t.replace(/[{}]/g, "");
  return <div className="space-y-3">
    <Radios label="Pangkat n" options={pows.map(o => o.t)} value={t} set={setT} /><Stepper label="Koefisien" value={a} set={setA} min={1} max={9} />
    <div className="space-y-2 rounded-xl bg-base-100 p-4 leading-9"><p className="text-lg"><M text={`∫${a === 1 ? "" : a}x^{${inn}} dx`} /></p><ul className="text-sm"><li><M text={`Pangkat baru: n + 1 = ${p.s.includes("/") ? `{${p.s}}` : p.s}`} /></li><Mark ok={ok}>{ok ? <M text={`Pembagi bukan 0, jadi kalikan ${a} dengan ${p.inv}`} /> : "Pembaginya 0, jadi aturan pangkat tidak bisa dipakai"}</Mark></ul></div>
    <Result value={`${t}|${a}|${ok ? r2(k) : "tidak"}`}><M text={ok ? `Hasilnya ${k === 1 ? "" : k === -1 ? "−" : fmt(k)}x^{${p.s}} + C.` : "∫{1/x} dx memerlukan fungsi lain yang tidak dibahas di bab ini."} /></Result>
  </div>;
}

function LinearLab() {
  const [a, setA] = useState(3); const [b, setB] = useState(-4); const [c, setC] = useState(5); const F = [a / 3, b / 2, c, 0], term = (k: number, s: string) => (k === 0 ? "0" : k === 1 ? s : k === -1 ? `−${s}` : `${fmt(k)}${s}`);
  const text = [[a / 3, "x^{3}"], [b / 2, "x^{2}"], [c, "x"]].filter(o => o[0] !== 0).map(([k, s], i) => { const v = k as number; return `${i ? (v < 0 ? " − " : " + ") : v < 0 ? "−" : ""}${term(Math.abs(v), s as string)}`; }).join("");
  return <div className="space-y-3">
    <Controls><Stepper label="Koefisien x²" value={a} set={setA} min={-6} max={9} /><Stepper label="Koefisien x" value={b} set={setB} min={-8} max={8} /><Stepper label="Konstanta" value={c} set={setC} min={-6} max={6} /></Controls>
    <ul className="space-y-2 rounded-xl bg-base-100 p-4 leading-9"><li><M text={`∫${idn(a)}x^{2} dx: ${term(a / 3, "x^{3}")}`} /></li><li><M text={`∫${idn(b)}x dx: ${term(b / 2, "x^{2}")}`} /></li><li><M text={`∫${idn(c)} dx: ${term(c, "x")}`} /></li></ul>
    <Result value={`${a}|${b}|${c}|${r2(polyAt(F, 1))}`}><M text={`Gabungan dengan satu konstanta: ${text ? `${text} + C` : "C"}.`} /></Result>
  </div>;
}

function TitikLab() {
  const [p, setP] = useState(1); const [q, setQ] = useState(4); const F = (x: number) => x * x - 2 * x, c = q - F(p);
  return <div className="space-y-3">
    <p className="text-center text-lg"><M text="f′(x) = 2x − 2" /></p><Controls><Stepper label="x titik" value={p} set={setP} min={-2} max={4} /><Stepper label="y titik" value={q} set={setQ} min={-4} max={9} /></Controls>
    <div className="rounded-xl bg-base-100 p-3"><Plot pieces={[...[-6, -3, 0, 3, 6].filter(k => k !== c).map(k => P([1, -2, k], -3, 5, undefined, true)), P([1, -2, c], -3, 5, "f(x)")]} view={[-3, 5, -7, 11]} pts={[[p, q, `(${idn(p)}, ${idn(q)})`]]} /></div>
    <Result value={`${p}|${q}|${c}`}><M text={`f(x) = x^{2} − 2x + C. Masukkan titiknya: ${idn(F(p))} + C = ${idn(q)}, jadi C = ${idn(c)} dan f(x) = ${polyText([1, -2, c])}.`} /></Result>
  </div>;
}

function GerakLab() {
  const [a, setA] = useState(2); const [v0, setV] = useState(3); const [s0, setS] = useState(0); const [t, setT] = useState(4); const v = a * t + v0, s = (a / 2) * t * t + v0 * t + s0;
  return <div className="space-y-3">
    <Controls><Stepper label="a" value={a} set={setA} min={-4} max={4} step={2} /><Stepper label="v(0)" value={v0} set={setV} min={0} max={8} /><Stepper label="s(0)" value={s0} set={setS} min={0} max={20} step={5} /><Stepper label="t" value={t} set={setT} min={0} max={5} /></Controls>
    <Pair even><Plot pieces={[P([a, v0], 0, 5, "v(t)")]} view={[0, 5, -20, 30]} pts={[[t, v, ""]]} /><Plot pieces={[P([a / 2, v0, s0], 0, 5, "s(t)")]} view={[0, 5, -50, 110]} pts={[[t, s, ""]]} /></Pair>
    <Result value={`${a}|${v0}|${s0}|${t}|${r2(s)}`}><M text={`v(t) = ${polyText([a, v0], "t")} dan s(t) = ${polyText([a / 2, v0, s0], "t")}. Pada t = ${t}: v = ${idn(v)} m/detik, s = ${idn(s)} m.`} /></Result>
  </div>;
}

const labs = { balik: BalikLab, keluarga: KeluargaLab, pangkat: PangkatLab, linear: LinearLab, titik: TitikLab, gerak: GerakLab };
export default function GradeElevenIntegrals() { return <GradeElevenShell data={chapter} labs={labs} hero={<div className="mx-auto max-w-xs"><Plot pieces={[P([1, 0, 4], -3, 3, undefined, true), P([1, 0, 1], -3, 3), P([1, 0, -2], -3, 3, undefined, true)]} view={[-3, 3, -4, 10]} pts={[[1, 2, "(1, 2)"]]} /></div>} />; }
