"use client";

import { useState } from "react";
import { chapter, feasible, feasibleCorners, quad } from "@/data/grade-eleven-linear-programming";
import { holds, idn, linText, type Ineq, type Pt } from "@/data/grade-eleven-core";
import { M, Region, TableView } from "./GradeElevenArt";
import GradeElevenShell, { Controls, Mark, Pair, Radios, Result, Stepper } from "./GradeElevenShell";

function DaerahLab() {
  const [a, setA] = useState(2); const [b, setB] = useState(3); const [c, setC] = useState(12); const [op, setOp] = useState<"≤" | "≥">("≤"); const [x, setX] = useState(1); const [y, setY] = useState(1);
  const i: Ineq = { a, b, op, c }, v = a * x + b * y, ok = holds(i, x, y);
  return <div className="space-y-3">
    <Controls><Stepper label="a" value={a} set={setA} min={-4} max={4} skip={0} /><Stepper label="b" value={b} set={setB} min={-4} max={4} skip={0} /><Stepper label="c" value={c} set={setC} min={-12} max={12} step={2} /></Controls>
    <Radios label="Tanda" options={["≤", "≥"] as const} value={op} set={setOp} />
    <Controls><Stepper label="x uji" value={x} set={setX} min={-6} max={6} /><Stepper label="y uji" value={y} set={setY} min={-6} max={6} /></Controls>
    <div className="rounded-xl bg-base-100 p-3"><Region ineqs={[i]} view={[-7, 7, -7, 7]} corners={[[x, y]]} caption="Daerah berwarna = daerah penyelesaian" /></div>
    <Result value={`${a}|${b}|${op}|${c}|${v}|${ok ? "ya" : "tidak"}`}><M text={`${linText(a, b, op, c)} di titik (${idn(x)}, ${idn(y)}): ${idn(v)} ${op} ${idn(c)} ${ok ? "benar, titik termasuk daerah penyelesaian" : "salah, titik di luar daerah penyelesaian"}.`} /></Result>
  </div>;
}

function SistemLab() {
  const extra: Ineq[] = feasible.slice(0, 2); const [on, setOn] = useState([true, false]); const [x, setX] = useState(2); const [y, setY] = useState(6);
  const used = [...extra.filter((_, i) => on[i]), ...quad], ok = used.every(i => holds(i, x, y));
  return <div className="space-y-3">
    <Controls>{extra.map((i, k) => <label key={k} className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><input type="checkbox" className="toggle toggle-success toggle-sm" checked={on[k]} onChange={e => setOn(on.map((v, j) => (j === k ? e.target.checked : v)))} />{linText(i.a, i.b, i.op, i.c)}</label>)}</Controls>
    <Controls><Stepper label="x" value={x} set={setX} min={0} max={10} /><Stepper label="y" value={y} set={setY} min={0} max={8} /></Controls>
    <Pair><Region ineqs={used} view={[0, 10, 0, 9]} corners={[[x, y]]} />
      <ul className="space-y-1 text-sm leading-7">{used.map((i, k) => <Mark key={k} ok={holds(i, x, y)}>{linText(i.a, i.b, i.op, i.c)}</Mark>)}</ul></Pair>
    <Result value={`${on.map(Number).join("")}|${x}|${y}|${ok ? "ya" : "tidak"}`}>{ok ? `(${x}, ${y}) memenuhi semua syarat yang dinyalakan.` : `(${x}, ${y}) melanggar sedikitnya satu syarat, jadi bukan penyelesaian sistem.`}</Result>
  </div>;
}

function ModelLab() {
  const [x, setX] = useState(3); const [y, setY] = useState(5);
  const jobs = [{ t: "Waktu kerja", used: 4 * x + 2 * y, max: 40, unit: "jam" }, { t: "Papan", used: 3 * x + y, max: 24, unit: "papan" }], ok = jobs.every(j => j.used <= j.max), z = 90 * x + 40 * y;
  return <div className="space-y-3">
    <TableView head={["", "Meja (x)", "Kursi (y)", "Tersedia"]} rows={[["Waktu", "4 jam", "2 jam", "40 jam"], ["Papan", 3, 1, 24], ["Laba", "Rp90.000", "Rp40.000", ""]]} />
    <Controls><Stepper label="Meja" value={x} set={setX} min={0} max={10} /><Stepper label="Kursi" value={y} set={setY} min={0} max={20} /></Controls>
    <div className="space-y-3 rounded-xl bg-base-100 p-3 text-sm">{jobs.map(j => <div key={j.t}><p className="flex justify-between font-semibold"><span>{j.t}</span><span>{j.used} dari {j.max} {j.unit}</span></p><div className="mt-1 h-4 overflow-hidden rounded-full bg-base-200"><div className={`h-full ${j.used > j.max ? "bg-error" : "bg-success"}`} style={{ width: `${Math.min(100, (j.used / j.max) * 100)}%` }} /></div></div>)}</div>
    <Result value={`${x}|${y}|${ok ? "layak" : "tidak"}|${z}`}><M text={ok ? `Rencana layak: ${linText(4, 2, "≤", 40)} dan ${linText(3, 1, "≤", 24)} terpenuhi. Laba Rp${idn(z * 1000)}.${z === 840 ? " Ini laba terbesar yang mungkin." : ""}` : "Rencana tidak layak karena melebihi persediaan. Kurangi meja atau kursi."} /></Result>
  </div>;
}

function PojokLab() {
  const [p, setP] = useState(3); const [k, setK] = useState(4);
  const z = feasibleCorners.map(([x, y]) => p * x + k * y), max = Math.max(...z), win = feasibleCorners.filter((_, i) => z[i] === max);
  return <div className="space-y-3">
    <Controls><Stepper label="p" value={p} set={setP} min={1} max={9} /><Stepper label="q" value={k} set={setK} min={1} max={9} /></Controls>
    <Pair><Region ineqs={feasible} view={[0, 10, 0, 8]} corners={feasibleCorners} />
      <TableView head={["Titik pojok", `z = ${linText(p, k, "", 0).replace(/\s+0$/, "")}`]} rows={feasibleCorners.map((c, i) => [`(${c[0]}, ${c[1]})`, z[i] === max ? `${z[i]}, terbesar` : z[i]])} /></Pair>
    <Result value={`${p}|${k}|${max}|${win.map(w => w.join(",")).join(";")}`}>{win.length > 1 ? `Dua titik pojok memberi nilai sama, ${max}. Semua titik pada ruas di antara keduanya juga optimum.` : `Nilai maksimum ${max} dicapai di (${win[0].join(", ")}).`}</Result>
  </div>;
}

const goals = [{ t: "x + 2y", p: 1, q: 2 }, { t: "3x + 2y", p: 3, q: 2 }, { t: "2x + 2y", p: 2, q: 2 }] as const;
function SelidikLab() {
  const [t, setT] = useState<string>(goals[0].t); const [k, setK] = useState(6);
  const g = goals.find(o => o.t === t)!, z = feasibleCorners.map(([x, y]) => g.p * x + g.q * y), max = Math.max(...z), touch = k <= max, win = feasibleCorners.filter((_, i) => z[i] === max);
  return <div className="space-y-3">
    <Radios label="Fungsi tujuan" options={goals.map(o => o.t)} value={t} set={v => { setT(v); setK(6); }} />
    <label className="block text-sm font-semibold">Geser nilai k = {k}<input type="range" aria-label="Nilai k" className="range range-success mt-1 w-full" min={0} max={28} value={k} onChange={e => setK(Number(e.target.value))} /></label>
    <div className="rounded-xl bg-base-100 p-3"><Region ineqs={feasible} view={[0, 10, 0, 8]} corners={feasibleCorners} lines={[{ a: g.p, b: g.q, c: k, label: `k = ${k}` }]} /></div>
    <Result value={`${t}|${k}|${touch ? (k === max ? "terakhir" : "menyentuh") : "lepas"}`}>{!touch ? `Garis ${t} = ${k} sudah tidak menyentuh daerah layak. Tidak ada rencana bernilai ${k}.` : k === max ? `Ini posisi terakhir yang masih menyentuh, di ${win.length > 1 ? "seluruh ruas " : ""}${win.map(w => `(${w.join(", ")})`).join(" sampai ")}. Nilai maksimum ${max}.` : `Garis masih menyentuh daerah layak, jadi nilai ${k} bisa dicapai. Coba geser lebih jauh.`}</Result>
  </div>;
}

const cases = [
  { t: "Terbatas", ineqs: feasible, corners: feasibleCorners, min: "0 di (0, 0)", max: "8 di ruas (3, 5) sampai (8, 0)" },
  { t: "Tak terbatas", ineqs: [{ a: 1, b: 1, op: "≥", c: 5 }, { a: 1, b: 3, op: "≥", c: 9 }, ...quad] as Ineq[], corners: [[0, 5], [3, 2], [9, 0]] as Pt[], min: "5 di ruas (0, 5) sampai (3, 2)", max: "tidak ada" },
  { t: "Kosong", ineqs: [{ a: 1, b: 1, op: "≤", c: 3 }, { a: 1, b: 1, op: "≥", c: 6 }, ...quad] as Ineq[], corners: [] as Pt[], min: "tidak ada", max: "tidak ada" },
] as const;
function KasusLab() {
  const [t, setT] = useState<(typeof cases)[number]["t"]>("Terbatas"); const c = cases.find(o => o.t === t)!;
  return <div className="space-y-3">
    <Radios label="Bentuk daerah" options={cases.map(o => o.t)} value={t} set={setT} />
    <Pair><Region ineqs={c.ineqs} view={[0, 10, 0, 8]} corners={[...c.corners]} />
      <ul className="space-y-1 text-sm leading-7">{c.ineqs.map((i, k) => <li key={k}>{linText(i.a, i.b, i.op, i.c)}</li>)}<Mark ok={c.min !== "tidak ada"}>Minimum z = x + y: {c.min}</Mark><Mark ok={c.max !== "tidak ada"}>Maksimum z = x + y: {c.max}</Mark></ul></Pair>
    <Result value={t}>{t === "Terbatas" ? "Daerah tertutup, jadi minimum dan maksimum pasti ada." : t === "Tak terbatas" ? "Daerah memanjang ke kanan atas. Nilai z bisa dibuat sebesar apa pun, jadi hanya minimum yang ada." : "Tidak ada titik yang memenuhi kedua syarat sekaligus, jadi masalahnya tidak mempunyai penyelesaian."}</Result>
  </div>;
}

const labs = { daerah: DaerahLab, sistem: SistemLab, model: ModelLab, pojok: PojokLab, selidik: SelidikLab, kasus: KasusLab };
export default function GradeElevenLinearProgramming() { return <GradeElevenShell data={chapter} labs={labs} hero={<div className="mx-auto max-w-xs"><Region ineqs={feasible} view={[0, 10, 0, 8]} corners={feasibleCorners} /></div>} />; }
