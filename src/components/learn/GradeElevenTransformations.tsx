"use client";

import { useState } from "react";
import { chapter, mirrors, scale, slide, turn, type Move } from "@/data/grade-eleven-transformations";
import { fmt, idn, type Pt, type View } from "@/data/grade-eleven-core";
import { M, MatrixView, Shapes } from "./GradeElevenArt";
import GradeElevenShell, { Controls, Pair, Radios, Result, Stepper } from "./GradeElevenShell";

const V: View = [-8, 8, -8, 8], T: Pt[] = [[1, 1], [4, 1], [4, 3]], names = ["A", "B", "C"], aks = ["A′", "B′", "C′"];
const P = ([x, y]: Pt) => `(${idn(Math.round(x * 100) / 100)}, ${idn(Math.round(y * 100) / 100)})`;
const Moves = ({ f, pts = T }: { f: Move; pts?: Pt[] }) => <ul className="space-y-1 text-sm leading-7">{pts.map((p, i) => <li key={i}>{names[i]}{P(p)} menjadi {aks[i]}{P(f(p))}</li>)}</ul>;
type MirrorName = keyof typeof mirrors; const mirrorNames = Object.keys(mirrors) as MirrorName[];

function TranslasiLab() {
  const [a, setA] = useState(-5); const [b, setB] = useState(2); const f = slide(a, b);
  return <div className="space-y-3">
    <Controls><Stepper label="a" value={a} set={setA} min={-8} max={4} /><Stepper label="b" value={b} set={setB} min={-8} max={5} /></Controls>
    <Pair><Shapes view={V} shapes={[{ pts: T, names, tone: 0 }, { pts: T.map(f), names: aks, tone: 1 }]} vector={a || b ? [T[0], f(T[0])] : undefined} /><Moves f={f} /></Pair>
    <Result value={`${a}|${b}|${f(T[0]).join(",")}`}>Setiap titik bergeser {a === 0 ? "0 satuan mendatar" : `${Math.abs(a)} satuan ke ${a > 0 ? "kanan" : "kiri"}`} dan {b === 0 ? "0 satuan tegak" : `${Math.abs(b)} satuan ke ${b > 0 ? "atas" : "bawah"}`}. Bentuk dan ukurannya tetap.</Result>
  </div>;
}
function RefleksiLab() {
  const [m, setM] = useState<MirrorName>("sumbu y"); const [x, setX] = useState(3); const [y, setY] = useState(1); const g = mirrors[m], A: Pt = [x, y], B = g.f(A);
  const d = Math.abs(g.m.a * x + g.m.b * y) / Math.hypot(g.m.a, g.m.b);
  return <div className="space-y-3">
    <Radios label="Cermin" options={mirrorNames} value={m} set={setM} />
    <Controls><Stepper label="x titik A" value={x} set={setX} min={-7} max={7} /><Stepper label="y titik A" value={y} set={setY} min={-7} max={7} /></Controls>
    <Pair><Shapes view={V} shapes={[{ pts: [A], names: ["A"], tone: 0 }, { pts: [B], names: ["A′"], tone: 1 }]} mirror={g.m} vector={d ? [A, B] : undefined} /><div className="flex flex-col items-center gap-2 text-sm"><MatrixView name="M" rows={g.rows as unknown as number[][]} /><p>Jarak A ke cermin = jarak A′ ke cermin = {idn(Math.round(d * 100) / 100)}</p></div></Pair>
    <Result value={`${m}|${A.join(",")}|${B.join(",")}`}>A{P(A)} dicerminkan terhadap {m} menjadi A′{P(B)}.{d === 0 ? " Titik berada pada cermin, jadi tidak berpindah." : ""}</Result>
  </div>;
}
const centers = { "O(0, 0)": [0, 0], "P(1, 1)": [1, 1], "P(−2, 1)": [-2, 1] } as const; type CName = keyof typeof centers;
function RotasiLab() {
  const [c, setC] = useState<CName>("O(0, 0)"); const [d, setD] = useState(90); const ctr = [...centers[c]] as Pt, f = turn(d, ctr);
  return <div className="space-y-3">
    <Radios label="Pusat" options={Object.keys(centers) as CName[]} value={c} set={setC} />
    <Stepper label="Sudut" value={d} set={setD} min={-270} max={360} step={30} show={v => `${idn(v)}°`} />
    <Pair><Shapes view={V} shapes={[{ pts: T, names, tone: 0 }, { pts: T.map(f), names: aks, tone: 1 }]} center={ctr} /><Moves f={f} /></Pair>
    <Result value={`${c}|${d}|${f(T[0]).join(",")}`}>Putaran {idn(d)}° {d === 0 ? "tidak memindahkan apa pun" : d > 0 ? "berlawanan arah jarum jam" : "searah jarum jam"}. Jarak C ke pusat {idn(Math.round(Math.hypot(T[2][0] - ctr[0], T[2][1] - ctr[1]) * 100) / 100)}, sama dengan jarak C′ ke pusat.</Result>
  </div>;
}
function DilatasiLab() {
  const [c, setC] = useState<CName>("O(0, 0)"); const [k, setK] = useState(2); const ctr = [...centers[c]] as Pt, f = scale(k, ctr);
  return <div className="space-y-3">
    <Radios label="Pusat" options={Object.keys(centers) as CName[]} value={c} set={setC} />
    <Stepper label="k" value={k} set={setK} min={-1.5} max={2} step={0.5} skip={0} />
    <Pair><Shapes view={[-12, 12, -9, 9]} shapes={[{ pts: T, names, tone: 0 }, { pts: T.map(f), names: aks, tone: 1 }]} center={ctr} /><Moves f={f} /></Pair>
    <Result value={`${c}|${k}|${idn(3 * k * k)}`}>Panjang AB menjadi {idn(3 * Math.abs(k))} dari 3. Luas menjadi {idn(3 * k * k)} dari 3, yaitu {idn(k * k)} kali.{k < 0 ? " Karena k negatif, bayangannya berada di seberang pusat." : ""}</Result>
  </div>;
}
function KomposisiLab() {
  const [m1, setM1] = useState<MirrorName>("sumbu x"); const [m2, setM2] = useState<MirrorName>("y = x"); const A: Pt = [5, 2];
  const one = mirrors[m1].f(A), end = mirrors[m2].f(one), rev = mirrors[m1].f(mirrors[m2].f(A)), same = end.join() === rev.join();
  return <div className="space-y-3">
    <div className="space-y-2 text-sm"><Radios label="Cermin pertama" options={mirrorNames} value={m1} set={setM1} /><Radios label="Cermin kedua" options={mirrorNames} value={m2} set={setM2} /></div>
    <Pair><Shapes view={V} shapes={[{ pts: [A], names: ["A"], tone: 0 }, { pts: [one], names: ["A′"], tone: 1 }, { pts: [end], names: ["A″"], tone: 2 }]} /><ul className="space-y-1 text-sm leading-7"><li>A{P(A)}</li><li>Setelah {m1}: A′{P(one)}</li><li>Setelah {m2}: A″{P(end)}</li><li>Jika urutannya ditukar: {P(rev)}</li></ul></Pair>
    <button type="button" className="btn btn-sm btn-outline" onClick={() => { setM1(m2); setM2(m1); }}>Tukar urutan</button>
    <Result value={`${m1}|${m2}|${end.join(",")}`}>{m1 === m2 ? "Dua refleksi pada cermin yang sama mengembalikan titik ke tempat semula." : same ? "Untuk pasangan cermin ini urutan tidak memengaruhi hasil." : "Hasilnya berbeda bila urutannya ditukar, jadi urutan harus dibaca dengan teliti."}</Result>
  </div>;
}
function PutarSkalaLab() {
  const [a, setA] = useState(30); const [b, setB] = useState(60); const [k, setK] = useState(2); const [l, setL] = useState(0.5);
  const f: Move = p => scale(l)(scale(k)(turn(b)(turn(a)(p)))), R = Math.abs(k * l) > 2 ? 22 : Math.abs(k * l) > 1 ? 12 : 6;
  return <div className="space-y-3">
    <Controls><Stepper label="Sudut 1" value={a} set={setA} min={0} max={180} step={30} show={v => `${v}°`} /><Stepper label="Sudut 2" value={b} set={setB} min={0} max={180} step={30} show={v => `${v}°`} /></Controls>
    <Controls><Stepper label="Skala 1" value={k} set={setK} min={-2} max={2} step={0.5} skip={0} /><Stepper label="Skala 2" value={l} set={setL} min={-2} max={2} step={0.5} skip={0} /></Controls>
    <div className="rounded-xl bg-base-100 p-3"><Shapes view={[-R, R, -R, R]} shapes={[{ pts: T, names, tone: 0 }, { pts: T.map(f), names: aks, tone: 1 }]} center={[0, 0]} /></div>
    <Result value={`${a}|${b}|${k}|${l}|${a + b}|${k * l}`}><M text={`Sama dengan satu rotasi ${a}° + ${b}° = ${a + b}° dan satu dilatasi ${idn(k)} × ${idn(l)} = ${fmt(k * l)}. Luasnya menjadi ${fmt((k * l) ** 2)} kali.`} /></Result>
  </div>;
}

const labs = { translasi: TranslasiLab, refleksi: RefleksiLab, rotasi: RotasiLab, dilatasi: DilatasiLab, komposisi: KomposisiLab, putarskala: PutarSkalaLab };
export default function GradeElevenTransformations() {
  return <GradeElevenShell data={chapter} labs={labs} hero={<div className="mx-auto max-w-56"><Shapes view={[-5, 5, -5, 5]} shapes={[0, 90, 180, 270].map((d, i) => ({ pts: T.map(turn(d)), tone: i }))} /></div>} />;
}
