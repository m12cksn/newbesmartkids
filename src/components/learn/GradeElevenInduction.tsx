"use client";

import { useState } from "react";
import { chapter, claims, divRules, isPrime, sumRules } from "@/data/grade-eleven-induction";
import { idn } from "@/data/grade-eleven-core";
import { Domino, Dots, Hanoi, M, TableView } from "./GradeElevenArt";
import GradeElevenShell, { Controls, Mark, Pair, Radios, Result, Stepper } from "./GradeElevenShell";

const patterns = ["1 + 3 + … + (2n − 1)", "1 + 2 + … + n", "n^{2} − n + 41"] as const;
function PolaLab() {
  const [p, setP] = useState<(typeof patterns)[number]>(patterns[0]); const [n, setN] = useState(4);
  const prime = p === patterns[2], odd = p === patterns[0], v = prime ? n * n - n + 41 : odd ? n * n : (n * (n + 1)) / 2, ok = !prime || isPrime(v);
  const pick = (x: (typeof patterns)[number]) => { setP(x); setN(4); };
  return <div className="space-y-3">
    <Radios label="Pola" options={patterns} value={p} set={pick} />
    <Controls><Stepper label="n" value={n} set={setN} min={1} max={prime ? 45 : 9} />{prime && <button type="button" className="btn btn-sm btn-outline" onClick={() => setN(40)}>Lompat ke n = 40</button>}</Controls>
    <div className="flex justify-center rounded-xl bg-base-100 p-3">{prime ? <TableView head={["n", "n^{2} − n + 41", "Prima?"]} rows={[n - 2, n - 1, n].filter(x => x > 0).map(x => { const y = x * x - x + 41; return [x, y, isPrime(y) ? "prima" : `bukan, ${idn(y)} = 41 × ${idn(y / 41)}`]; })} />
      : <Dots pattern={odd ? "lapis" : "segitiga"} ns={[n]} caption={odd ? "Setiap warna menunjukkan satu suku: 1, 3, 5, …" : "Setiap baris berisi satu kelereng lebih banyak daripada baris sebelumnya"} />}</div>
    <Result value={`${patterns.indexOf(p)}|${n}|${v}|${ok ? "cocok" : "gugur"}`}><M text={prime ? (ok ? `n = ${n} menghasilkan ${idn(v)}, bilangan prima. Dugaan masih bertahan, tetapi belum terbukti.` : `n = ${n} menghasilkan ${idn(v)}, bukan prima. Ini contoh penyangkal, jadi dugaan gugur.`)
      : `Hitungan langsung ${idn(v)}, rumus ${odd ? `${n}^{2}` : `{${n} · ${n + 1}/2}`} = ${idn(v)}. Cocok untuk n = ${n}, tetapi untuk semua n perlu dibuktikan.`} /></Result>
  </div>;
}

function DominoLab() {
  const [first, setFirst] = useState(true); const [gap, setGap] = useState(0);
  const fallen = first ? (gap ? gap - 1 : 8) : 0, all = first && !gap;
  return <div className="space-y-3">
    <Controls><label className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><input type="checkbox" className="toggle toggle-success toggle-sm" checked={first} onChange={e => setFirst(e.target.checked)} />Dorong domino pertama</label></Controls>
    <Radios label="Celah terlalu lebar" options={["Tanpa celah", "Sebelum domino 3", "Sebelum domino 6"] as const} value={gap === 0 ? "Tanpa celah" : gap === 3 ? "Sebelum domino 3" : "Sebelum domino 6"} set={v => setGap(v === "Tanpa celah" ? 0 : v === "Sebelum domino 3" ? 3 : 6)} />
    <div className="rounded-xl bg-base-100 p-3"><Domino n={8} first={first} gap={gap || undefined} /></div>
    <ul className="space-y-1 rounded-xl bg-base-100 p-3 text-sm leading-6"><Mark ok={first}>Langkah awal: P(1) benar (domino pertama jatuh)</Mark><Mark ok={!gap}>Langkah induksi: jika P(k) benar maka P(k + 1) benar (setiap domino menjatuhkan domino berikutnya)</Mark></ul>
    <Result value={`${first ? "ya" : "tidak"}|${gap}|${fallen}`}>{all ? "Kedua langkah terpenuhi. Semua domino jatuh, sepanjang apa pun barisannya." : `Hanya ${fallen} domino yang dijamin jatuh. ${!first ? "Tidak ada yang memulai." : `Rantai terputus karena domino ${gap - 1} tidak mencapai domino ${gap}.`}`}</Result>
  </div>;
}

function JumlahLab() {
  const names = sumRules.map(r => r.name); const [name, setName] = useState<string>(names[0]); const [k, setK] = useState(3);
  const r = sumRules.find(x => x.name === name)!, direct = Array.from({ length: k }, (_, i) => r.u(i + 1)).reduce((a, b) => a + b, 0), next = r.u(k + 1);
  return <div className="space-y-3">
    <Radios label="Rumus jumlah" options={names} value={name} set={setName} />
    <Stepper label="k" value={k} set={setK} min={1} max={9} />
    <div className="space-y-2 rounded-xl bg-base-100 p-3 text-sm leading-7">
      <div className="flex h-10 w-full overflow-hidden rounded-lg border border-neutral" role="img" aria-label={`Jumlah ${direct} ditambah suku berikutnya ${next}`}><span className="flex min-w-0 items-center justify-center bg-[#d5e6f7] font-bold" style={{ width: `${(direct / (direct + next)) * 100}%` }}>{idn(direct)}</span><span className="flex min-w-6 flex-1 items-center justify-center bg-[#ffe1c7] font-bold">{idn(next)}</span></div>
      <p>Biru: jumlah {k} suku pertama, menurut hipotesis. Jingga: suku ke-{k + 1}.</p>
      <p><M text={`Rumus: S_n = ${r.rule}`} /></p>
    </div>
    <Result value={`${names.indexOf(name as never)}|${k}|${direct}|${next}|${r.S(k + 1)}`}><M text={`S_${k} + u_{${k + 1}} = ${idn(direct)} + ${idn(next)} = ${idn(direct + next)}, dan rumus untuk n = ${k + 1} juga memberi ${idn(r.S(k + 1))}.`} /></Result>
  </div>;
}

function HanoiLab() {
  const start = (m: number) => [Array.from({ length: m }, (_, i) => m - i), [], []] as number[][];
  const [m, setM] = useState(3); const [pegs, setPegs] = useState(start(3)); const [from, setFrom] = useState<number | null>(null); const [moves, setMoves] = useState(0); const [msg, setMsg] = useState("");
  const reset = (v: number) => { setM(v); setPegs(start(v)); setFrom(null); setMoves(0); setMsg(""); };
  const top = (i: number) => pegs[i][pegs[i].length - 1], done = pegs[2].length === m, best = 2 ** m - 1;
  const tap = (i: number) => {
    if (from === null) { if (pegs[i].length) { setFrom(i); setMsg(`Cakram ${top(i)} dari tiang ${"ABC"[i]} dipilih. Ketuk tiang tujuan.`); } return; }
    if (i === from) { setFrom(null); setMsg(""); return; }
    if (pegs[i].length && top(i) < top(from)) { setMsg("Cakram besar tidak boleh di atas cakram kecil."); setFrom(null); return; }
    const d = top(from); setPegs(pegs.map((p, j) => (j === from ? p.slice(0, -1) : j === i ? [...p, d] : p))); setMoves(moves + 1); setFrom(null); setMsg("");
  };
  return <div className="space-y-3">
    <Controls><Stepper label="Cakram" value={m} set={reset} min={1} max={5} /><button type="button" className="btn btn-sm btn-ghost" onClick={() => reset(m)}>Ulang</button></Controls>
    <div className="rounded-xl bg-base-100 p-3"><Hanoi pegs={pegs} /><div className="mx-auto mt-2 grid max-w-sm grid-cols-3 gap-2">{["A", "B", "C"].map((t, i) => <button key={t} type="button" aria-label={`Tiang ${t}`} aria-pressed={from === i} disabled={done || (from === null && !pegs[i].length)} onClick={() => tap(i)} className={`btn btn-sm ${from === i ? "btn-success" : "btn-outline"}`}>Tiang {t}</button>)}</div>
      <p aria-live="polite" className="mt-2 min-h-6 text-center text-sm">{msg}</p></div>
    <Result value={`${m}|${moves}|${done ? "selesai" : "main"}`}><M text={done ? `Selesai dalam ${moves} langkah. Langkah tersedikit adalah 2^{${m}} − 1 = ${best}.${moves === best ? " Tidak bisa lebih cepat lagi." : " Coba lagi dengan langkah lebih sedikit."}` : `Langkah: ${moves}. Target tersedikit untuk ${m} cakram: 2^{${m}} − 1 = ${best}.`} /></Result>
  </div>;
}

function BagiLab() {
  const names = divRules.map(r => r.name); const [name, setName] = useState<string>(names[0]); const [n, setN] = useState(2);
  const r = divRules.find(x => x.name === name)!, v = r.f(n), w = r.f(n + 1);
  return <div className="space-y-3">
    <Radios label="Bentuk" options={names} value={name} set={setName} />
    <Stepper label="n" value={n} set={setN} min={1} max={8} />
    <Pair><TableView head={["n", r.name, `: ${r.d}`, "Sisa"]} rows={[n, n + 1].map(x => [x, r.f(x), r.f(x) / r.d, r.f(x) % r.d])} />
      <p className="text-sm leading-8"><M text={`Bentuk untuk n + 1 = ${r.split}. Kedua bagiannya kelipatan ${r.d}.`} /></p></Pair>
    <Result value={`${names.indexOf(name as never)}|${n}|${v}|${v / r.d}`}><M text={`${idn(v)} = ${r.d} × ${idn(v / r.d)}, dan nilai berikutnya ${idn(w)} = ${r.d} × ${idn(w / r.d)}. Sisanya selalu 0.`} /></Result>
  </div>;
}

function BandingLab() {
  const names = claims.map(c => c.name); const [name, setName] = useState<string>(names[0]); const [n, setN] = useState(3);
  const c = claims.find(x => x.name === name)!, ok = c.ok(n), rows = Array.from({ length: 6 }, (_, i) => Math.max(1, n - 5) + i);
  return <div className="space-y-3">
    <Radios label="Pernyataan" options={names} value={name} set={v => { setName(v); setN(3); }} />
    <Stepper label="n" value={n} set={setN} min={1} max={12} />
    <Pair><TableView head={["n", "Ruas kiri", "Ruas kanan", "Benar?"]} rows={rows.map(x => [x, c.L(x), c.R ? c.R(x) : "prima", c.ok(x) ? "ya" : "tidak"])} />
      <ul className="space-y-1 text-sm leading-7"><Mark ok={ok}><M text={`P(${n}) ${ok ? "benar" : "salah"}`} /></Mark><li><M text={`Kesimpulan: ${c.name} ${c.note}.`} /></li></ul></Pair>
    <Result value={`${names.indexOf(name as never)}|${n}|${c.L(n)}|${ok ? "benar" : "salah"}`}><M text={c.R ? `Untuk n = ${n}: ${idn(c.L(n))} ${ok ? ">" : "tidak lebih dari"} ${idn(c.R(n))}.` : `Untuk n = ${n}: ${idn(c.L(n))} ${ok ? "adalah bilangan prima" : "bukan prima, jadi menjadi contoh penyangkal"}.`} /></Result>
  </div>;
}

const labs = { pola: PolaLab, domino: DominoLab, jumlah: JumlahLab, hanoi: HanoiLab, bagi: BagiLab, banding: BandingLab };
export default function GradeElevenInduction() { return <GradeElevenShell data={chapter} labs={labs} hero={<Domino n={9} first />} />; }
