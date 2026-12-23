"use client";

import { useState } from "react";
import { annuity, chapter } from "@/data/grade-eleven-sequences";
import { fmt, idn } from "@/data/grade-eleven-core";
import { Bars, M, TableView } from "./GradeElevenArt";
import GradeElevenShell, { Controls, r2, Radios, Result, Stepper } from "./GradeElevenShell";

const upto = (k: number, f: (i: number) => number) => Array.from({ length: k }, (_, i) => f(i + 1)), tags = (k: number) => upto(k, i => i).map(String);
const sums = [{ t: "S_n = n^{2}", f: (n: number) => n * n, u: "2n − 1" }, { t: "S_n = n^{2} + 3n", f: (n: number) => n * n + 3 * n, u: "2n + 2" }, { t: "S_n = {n/(n + 1)}", f: (n: number) => n / (n + 1), u: "{1/(n(n + 1))}" }] as const;
function PolaLab() {
  const [t, setT] = useState<string>(sums[0].t); const [n, setN] = useState(4); const g = sums.find(o => o.t === t)!, now = g.f(n), prev = n > 1 ? g.f(n - 1) : 0;
  return <div className="space-y-3">
    <Radios label="Rumus jumlah" options={sums.map(o => o.t)} value={t} set={setT} /><Stepper label="n" value={n} set={setN} min={1} max={8} />
    <div className="rounded-xl bg-base-100 p-3 text-sm"><Bars values={upto(n, g.f)} labels={tags(n)} caption="Tinggi batang = S_n" />
      <div className="mt-2 flex h-9 overflow-hidden rounded-lg border border-neutral" role="img" aria-label="Jumlah sebelumnya dan suku baru">{n > 1 && <span className="flex items-center justify-center bg-[#d5e6f7] font-bold" style={{ width: `${(prev / now) * 100}%` }}><M text={`S_${n - 1}`} /></span>}<span className="flex min-w-8 flex-1 items-center justify-center bg-[#ffe1c7] font-bold"><M text={`u_${n}`} /></span></div></div>
    <Result value={`${sums.indexOf(g)}|${n}|${r2(now)}`}><M text={`u_${n} = ${fmt(now)}${n > 1 ? ` − ${fmt(prev)}` : ""} = ${fmt(now - prev)}. Rumus umumnya u_n = ${g.u}.`} /></Result>
  </div>;
}
function AritmetikaLab() {
  const [a, setA] = useState(4); const [b, setB] = useState(3); const [n, setN] = useState(8), u = a + (n - 1) * b, list = upto(8, i => a + (i - 1) * b), ok = list.every(v => v >= 0);
  return <div className="space-y-3">
    <Controls><Stepper label="a" value={a} set={setA} min={0} max={40} /><Stepper label="b" value={b} set={setB} min={-5} max={9} /><Stepper label="n" value={n} set={setN} min={1} max={30} /></Controls>
    <div className="rounded-xl bg-base-100 p-3">{ok ? <Bars values={list} labels={tags(8)} hot={n <= 8 ? n - 1 : undefined} /> : <TableView head={["n", ...tags(8)]} rows={[["u_n", ...list]]} />}</div>
    <Result value={`${a}|${b}|${n}|${u}`}><M text={`u_{${n}} = ${idn(a)} + ${n - 1} × ${b < 0 ? `(${idn(b)})` : b} = ${idn(u)}. ${b === 0 ? "Semua suku sama." : `Setiap langkah ${b > 0 ? "naik" : "turun"} ${Math.abs(b)}.`}`} /></Result>
  </div>;
}
function GeometriLab() {
  const rs = ["{1/2}", "{3/4}", "{3/2}", "2", "3"] as const, val = { "{1/2}": 0.5, "{3/4}": 0.75, "{3/2}": 1.5, "2": 2, "3": 3 };
  const [a, setA] = useState(16); const [r, setR] = useState<(typeof rs)[number]>("{3/2}"); const [n, setN] = useState(5), k = val[r], u = a * k ** (n - 1);
  return <div className="space-y-3">
    <Radios label="Rasio" options={rs} value={r} set={setR} /><Controls><Stepper label="a" value={a} set={setA} min={8} max={64} step={8} /><Stepper label="n" value={n} set={setN} min={1} max={7} /></Controls>
    <div className="rounded-xl bg-base-100 p-3"><Bars values={upto(7, i => a * k ** (i - 1))} labels={tags(7)} hot={n - 1} /></div>
    <Result value={`${a}|${k}|${n}|${u}`}><M text={`u_${n} = ${a} × (${r})^{${n - 1}} = ${fmt(u)}. ${k > 1 ? "Kenaikannya makin besar di setiap langkah." : "Sukunya mengecil mendekati 0, tetapi tidak pernah menjadi 0."}`} /></Result>
  </div>;
}
function JumlahLab() {
  const kinds = ["Aritmetika 3, 5, 7, …", "Geometri 3, 6, 12, …"] as const; const [t, setT] = useState<(typeof kinds)[number]>(kinds[0]); const [n, setN] = useState(6), ar = t === kinds[0];
  const list = upto(n, i => (ar ? 3 + 2 * (i - 1) : 3 * 2 ** (i - 1))), total = list.reduce((x, y) => x + y, 0), last = list[n - 1];
  return <div className="space-y-3">
    <Radios label="Jenis" options={kinds} value={t} set={setT} /><Stepper label="n" value={n} set={setN} min={2} max={9} />
    <div className="rounded-xl bg-base-100 p-3"><Bars values={list} labels={tags(n)} />
      {ar && <p className="mt-2 text-center text-sm">Pasangan: {Array.from({ length: Math.floor(n / 2) }, (_, i) => `${list[i]} + ${list[n - 1 - i]}`).join(", ")}. Semuanya berjumlah {3 + last}.</p>}</div>
    <Result value={`${ar ? "a" : "g"}|${n}|${total}`}><M text={ar ? `S_${n} = {${n}/2}(3 + ${last}) = ${idn(total)}, sama dengan menjumlahkan satu per satu.` : `S_${n} = {3(2^{${n}} − 1)/(2 − 1)} = ${idn(total)}, sama dengan menjumlahkan satu per satu.`} /></Result>
  </div>;
}
function TumbuhLab() {
  const [p, setP] = useState(20); const [n, setN] = useState(3), f = 1 + p / 100, v = 1000 * f ** n;
  return <div className="space-y-3">
    <Controls><Stepper label="Perubahan per periode" value={p} set={setP} min={-50} max={50} step={10} show={x => `${idn(x)}%`} /><Stepper label="Periode" value={n} set={setN} min={0} max={7} /></Controls>
    <div className="rounded-xl bg-base-100 p-3"><Bars values={Array.from({ length: 8 }, (_, i) => Math.round(1000 * f ** i))} labels={Array.from({ length: 8 }, (_, i) => String(i))} hot={n} caption="Jumlah awal 1.000" /></div>
    <Result value={`${p}|${n}|${Math.round(v)}`}><M text={`1.000 × ${idn(r2(f))}^{${n}} = ${idn(r2(v))}. ${p > 0 ? "Pertumbuhan: makin lama makin cepat." : p < 0 ? "Peluruhan: penurunannya makin kecil." : "Tanpa perubahan."}`} /></Result>
  </div>;
}
function BungaLab() {
  const kinds = ["Tunggal dan majemuk", "Anuitas"] as const; const [t, setT] = useState<(typeof kinds)[number]>(kinds[0]); const [i, setI] = useState(10); const [n, setN] = useState(3);
  const M0 = 1000, R = i / 100, A = annuity(M0, R, n), rows: (string | number)[][] = [];
  let sisa = M0; for (let k = 1; k <= n; k++) { const b = sisa * R, pokok = A - b; sisa -= pokok; rows.push([k, r2(b), r2(pokok), r2(Math.abs(sisa) < 1e-6 ? 0 : sisa)]); }
  const s = M0 * (1 + n * R), m = M0 * (1 + R) ** n;
  return <div className="space-y-3">
    <Radios label="Yang dihitung" options={kinds} value={t} set={setT} /><Controls><Stepper label="Bunga per tahun" value={i} set={setI} min={5} max={30} step={5} show={x => `${x}%`} /><Stepper label="Tahun" value={n} set={setN} min={1} max={6} /></Controls>
    <div className="rounded-xl bg-base-100 p-3">{t === kinds[0] ? <TableView caption="Modal 1.000 (ribu rupiah)" head={["Tahun", "Tunggal", "Majemuk"]} rows={upto(n, k => k).map(k => [k, r2(M0 * (1 + k * R)), r2(M0 * (1 + R) ** k)])} /> : <TableView caption="Pinjaman 1.000 (ribu rupiah)" head={["Angsuran", "Bunga", "Pokok", "Sisa"]} rows={rows} />}</div>
    <Result value={`${kinds.indexOf(t)}|${i}|${n}|${t === kinds[0] ? r2(m) : r2(A)}`}>{t === kinds[0] ? n === 1 ? "Setelah 1 tahun nilainya sama, karena belum ada bunga atas bunga." : `Selisih setelah ${n} tahun: ${idn(r2(m - s))} ribu rupiah, berasal dari bunga atas bunga.` : `Angsuran tetap ${idn(r2(A))} ribu rupiah per tahun. ${n === 1 ? "Pinjaman langsung lunas" : "Bagian bunganya mengecil"} dan sisa akhirnya 0.`}</Result>
  </div>;
}

const labs = { pola: PolaLab, aritmetika: AritmetikaLab, geometri: GeometriLab, jumlah: JumlahLab, tumbuh: TumbuhLab, bunga: BungaLab };
export default function GradeElevenSequences() { return <GradeElevenShell data={chapter} labs={labs} hero={<div className="mx-auto max-w-xs"><Bars values={[3, 6, 12, 24, 48, 96]} labels={tags(6)} /></div>} />; }
