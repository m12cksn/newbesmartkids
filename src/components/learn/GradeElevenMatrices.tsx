"use client";

import { useState } from "react";
import { chapter, det2, mul, type Mat } from "@/data/grade-eleven-matrices";
import { fmt, idn } from "@/data/grade-eleven-core";
import { M, MatrixView, Shapes } from "./GradeElevenArt";
import GradeElevenShell, { Controls, Mark, Pair, Radios, Result, Stepper } from "./GradeElevenShell";

const big: Mat = [[4, 7, -2, 5], [1, 0, 6, 3], [8, -5, 2, 9], [-1, 3, 4, 6]];
function OrdoLab() {
  const [m, setM] = useState(2); const [n, setN] = useState(3); const [i, setI] = useState(1); const [j, setJ] = useState(2);
  const A = big.slice(0, m).map(r => r.slice(0, n)), kind = m === n ? `matriks persegi ordo ${m}` : m === 1 ? "matriks baris" : n === 1 ? "matriks kolom" : "matriks persegi panjang";
  return <div className="space-y-3">
    <Controls><Stepper label="Baris" value={m} set={v => { setM(v); setI(Math.min(i, v)); }} min={1} max={4} /><Stepper label="Kolom" value={n} set={v => { setN(v); setJ(Math.min(j, v)); }} min={1} max={4} /></Controls>
    <Controls><Stepper label="i" value={i} set={setI} min={1} max={m} /><Stepper label="j" value={j} set={setJ} min={1} max={n} /></Controls>
    <div className="flex justify-center rounded-xl bg-base-100 p-4"><MatrixView name="A" rows={A} mark={(r, c) => (r === i - 1 && c === j - 1 ? "rounded bg-warning/50" : r === i - 1 || c === j - 1 ? "bg-info/10" : m === n && r === c ? "text-success" : undefined)} /></div>
    <Result value={`${m}|${n}|${i}|${j}|${A[i - 1][j - 1]}`}><M text={`A berordo ${m} × ${n}, ${kind}, dengan ${m * n} elemen. Elemen a_{${i}${j}} di baris ${i} kolom ${j} adalah ${idn(A[i - 1][j - 1])}.${m === n ? " Diagonal utama ditulis hijau." : ""}`} /></Result>
  </div>;
}

const shapes: Record<string, Mat> = { "2 × 3": [[3, 1, 4], [0, 5, 2]], "3 × 2": [[6, 1], [2, 8], [7, 3]], "3 × 3 simetris": [[1, 5, 2], [5, 4, 9], [2, 9, 7]] };
function TransposLab() {
  const names = Object.keys(shapes); const [k, setK] = useState(names[0]); const [t, setT] = useState(false); const [row, setRow] = useState(1);
  const A = shapes[k], B = A[0].map((_, j) => A.map(r => r[j])), show = t ? B : A, sym = JSON.stringify(A) === JSON.stringify(B);
  return <div className="space-y-3">
    <Radios label="Matriks" options={names} value={k} set={v => { setK(v); setT(false); setRow(1); }} />
    <Controls><Stepper label="Baris yang diikuti" value={row} set={setRow} min={1} max={A.length} /><button type="button" className="btn btn-sm btn-success" aria-pressed={t} onClick={() => setT(!t)}>{t ? "Kembalikan" : "Transpos"}</button></Controls>
    <div className="flex min-h-36 items-center justify-center rounded-xl bg-base-100 p-4"><MatrixView name={t ? "A^{T}" : "A"} rows={show} mark={(r, c) => ((t ? c : r) === row - 1 ? "bg-warning/40" : undefined)} /></div>
    <Result value={`${k}|${row}|${t ? "T" : "A"}`}><M text={`${t ? `Baris ${row} dari A sekarang menjadi kolom ${row}. Ordo berubah dari ${A.length} × ${A[0].length} menjadi ${B.length} × ${B[0].length}.` : `Baris ${row} dari A berisi ${A[row - 1].map(idn).join(", ")}. Tekan Transpos untuk menukar baris dan kolom.`}${sym && t ? " Hasilnya sama dengan A, jadi A simetris." : ""}`} /></Result>
  </div>;
}

const A2: Mat = [[2, -1], [0, 3]], B2: Mat = [[1, 4], [-2, 5]];
function SkalarLab() {
  const [k, setK] = useState(2); const [m, setM] = useState(-1); const C = A2.map((r, i) => r.map((v, j) => k * v + m * B2[i][j]));
  return <div className="space-y-3">
    <Controls><Stepper label="k" value={k} set={setK} min={-4} max={4} /><Stepper label="m" value={m} set={setM} min={-4} max={4} /></Controls>
    <div className="flex flex-wrap items-center justify-center gap-4 rounded-xl bg-base-100 p-4"><MatrixView name="A" rows={A2} /><MatrixView name="B" rows={B2} /><MatrixView name="kA + mB" rows={C} mark={(r, c) => (r === 0 && c === 1 ? "rounded bg-warning/40" : undefined)} /></div>
    <Result value={`${k}|${m}|${C.flat().join(",")}`}><M text={`Elemen berwarna: ${idn(k)} × (${idn(A2[0][1])}) + (${idn(m)}) × ${idn(B2[0][1])} = ${idn(C[0][1])}. Semua elemen dihitung dengan cara yang sama.${C.flat().every(v => v === 0) ? " Hasilnya matriks nol." : ""}`} /></Result>
  </div>;
}

const A3: Mat = [[2, 3, 1], [1, -1, 4]], B3: Mat = [[4, 0], [1, 5], [2, -2]];
function KaliLab() {
  const [i, setI] = useState(1); const [j, setJ] = useState(1); const C = mul(A3, B3), row = A3[i - 1], col = B3.map(r => r[j - 1]);
  return <div className="space-y-3">
    <Controls><Stepper label="Baris hasil" value={i} set={setI} min={1} max={2} /><Stepper label="Kolom hasil" value={j} set={setJ} min={1} max={2} /></Controls>
    <div className="flex flex-wrap items-center justify-center gap-4 rounded-xl bg-base-100 p-4"><MatrixView name="A" rows={A3} mark={r => (r === i - 1 ? "bg-info/20" : undefined)} /><MatrixView name="B" rows={B3} mark={(_, c) => (c === j - 1 ? "bg-warning/40" : undefined)} /><MatrixView name="AB" rows={C.map((r, a) => r.map((v, b) => (a === i - 1 && b === j - 1 ? v : "…")))} mark={(r, c) => (r === i - 1 && c === j - 1 ? "rounded bg-success/25" : undefined)} /></div>
    <Result value={`${i}|${j}|${C[i - 1][j - 1]}`}>Baris {i} dari A bertemu kolom {j} dari B: {row.map((v, k) => `${v < 0 ? `(${idn(v)})` : idn(v)} × ${col[k] < 0 ? `(${idn(col[k])})` : idn(col[k])}`).join(" + ")} = {idn(C[i - 1][j - 1])}. Ordonya 2 × 3 dikali 3 × 2 menjadi 2 × 2.</Result>
  </div>;
}

function useMat(a0: number, b0: number, c0: number, d0: number) {
  const [a, setA] = useState(a0); const [b, setB] = useState(b0); const [c, setC] = useState(c0); const [d, setD] = useState(d0);
  return { A: [[a, b], [c, d]] as Mat, ui: <Controls><Stepper label="a" value={a} set={setA} min={-5} max={5} /><Stepper label="b" value={b} set={setB} min={-5} max={5} /><Stepper label="c" value={c} set={setC} min={-5} max={5} /><Stepper label="d" value={d} set={setD} min={-5} max={5} /></Controls> };
}
function DeterminanLab() {
  const { A, ui } = useMat(4, 1, 1, 3); const [[a, b], [c, d]] = A, D = det2(A);
  return <div className="space-y-3">{ui}
    <Pair><Shapes view={[-10, 10, -10, 10]} shapes={[{ pts: [[0, 0], [a, b], [a + c, b + d], [c, d]], names: ["", "(a, b)", "", "(c, d)"], tone: 0 }]} /><div className="flex flex-col items-center gap-2"><MatrixView name="A" rows={A} /><p className="text-sm">Vektor (a, b) dan (c, d) membentuk jajargenjang.</p></div></Pair>
    <Result value={`${a}|${b}|${c}|${d}|${D}`}>det A = ({idn(a)})({idn(d)}) − ({idn(b)})({idn(c)}) = {idn(D)}. {D === 0 ? "Luasnya 0: kedua vektor segaris, sehingga jajargenjangnya menjadi pipih." : `Luas jajargenjang ${idn(Math.abs(D))} satuan luas.`}</Result>
  </div>;
}
function InversLab() {
  const { A, ui } = useMat(2, 1, 5, 3); const [[a, b], [c, d]] = A, D = det2(A), adj: Mat = [[d, -b], [-c, a]];
  return <div className="space-y-3">{ui}
    <div className="flex flex-wrap items-center justify-center gap-4 rounded-xl bg-base-100 p-4"><MatrixView name="A" rows={A} /><MatrixView name="Adjoin A" rows={adj} />{D !== 0 && <MatrixView name="A^{−1}" rows={adj.map(r => r.map(v => fmt(v / D || 0)))} />}</div>
    <ul className="space-y-1 rounded-xl bg-base-100 p-3 text-sm leading-7"><Mark ok={D !== 0}>det A = {idn(D)}{D === 0 ? ", matriks singular" : ", matriks nonsingular"}</Mark>{D !== 0 && <Mark ok><M text="A × A^{−1} = I" /></Mark>}</ul>
    <Result value={`${a}|${b}|${c}|${d}|${D}|${D ? "ada" : "tidak"}`}><M text={D ? `Tukar a dan d, ubah tanda b dan c, lalu bagi dengan ${idn(D)}.` : "Determinannya 0, jadi A tidak mempunyai invers."} /></Result>
  </div>;
}

const labs = { ordo: OrdoLab, transpos: TransposLab, skalar: SkalarLab, kali: KaliLab, determinan: DeterminanLab, invers: InversLab };
export default function GradeElevenMatrices() { return <GradeElevenShell data={chapter} labs={labs} hero={<MatrixView rows={[[25, 18, 27], [22, 20, 31]]} rowHead={["Senin", "Selasa"]} colHead={["Nasi", "Soto", "Bakso"]} />} />; }
