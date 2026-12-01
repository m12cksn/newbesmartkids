/**
 * Berhitung bersusun harian: tujuh soal per operasi dan level, berganti setiap pukul 00.00 WIB.
 * Soal ditentukan dari tanggal, operasi, dan level, jadi semua anak mendapat soal yang sama pada hari yang sama.
 */
export type ColOp = "tambah" | "kurang" | "kali" | "bagi" | "cerita";
export type Calc = "tambah" | "kurang" | "kali" | "bagi";
/** 0 = Dasar (Kelas 1): hanya tambah dan kurang, tanpa simpanan dan pinjaman. */
export type ColLevel = 0 | 1 | 2 | 3;
/** Pembagian: answer = hasil bagi, rem = sisa, withRem = kotak sisa ditampilkan, long = porogapit (bersusun panjang). */
export type ColQuestion = { calc: Calc; a: number; b: number; answer: number; rem?: number; withRem?: boolean; long?: boolean; story?: string; storyUnit?: string };

export const COL_OPS: { id: ColOp; name: string; sign: string }[] = [
  { id: "tambah", name: "Tambah", sign: "+" }, { id: "kurang", name: "Kurang", sign: "−" }, { id: "kali", name: "Kali", sign: "×" },
  { id: "bagi", name: "Bagi", sign: ":" }, { id: "cerita", name: "Soal cerita", sign: "?" },
];
export const COL_LEVELS: { id: ColLevel; name: string; grade: string }[] = [
  { id: 0, name: "Dasar", grade: "Kelas 1" }, { id: 1, name: "Mudah", grade: "Kelas 2–3" }, { id: 2, name: "Sedang", grade: "Kelas 3–4" }, { id: 3, name: "Sulit", grade: "Kelas 4–6" },
];
/** Tingkat Dasar hanya tersedia untuk tambah dan kurang. */
export const levelsFor = (op: ColOp) => COL_LEVELS.filter(l => l.id > 0 || op === "tambah" || op === "kurang");
export const SIGN: Record<Calc, string> = { tambah: "+", kurang: "−", kali: "×", bagi: ":" };
export const COUNT = 7;

export function wibDate(now = new Date()): string { return new Date(now.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10); }
export const validDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

function rng(seed: number) { return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; }
const int = (r: () => number, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const digits = (n: number) => String(n).split("").map(Number);
/** Banyak simpanan pada penjumlahan dan banyak pinjaman pada pengurangan. */
export const carries = (a: number, b: number) => { let c = 0, n = 0; const x = digits(a).reverse(), y = digits(b).reverse(); for (let i = 0; i < Math.max(x.length, y.length); i++) { const s = (x[i] ?? 0) + (y[i] ?? 0) + c; c = s >= 10 ? 1 : 0; n += c; } return n; };
export const borrows = (a: number, b: number) => { let br = 0, n = 0; const x = digits(a).reverse(), y = digits(b).reverse(); for (let i = 0; i < x.length; i++) { const d = x[i] - (y[i] ?? 0) - br; br = d < 0 ? 1 : 0; n += br; } return n; };

const RANGE: Record<Calc, Partial<Record<ColLevel, () => [number, number, number, number]>>> = {
  tambah: { 0: () => [11, 88, 1, 88], 1: () => [10, 89, 10, 89], 2: () => [100, 899, 100, 899], 3: () => [1000, 8999, 1000, 8999] },
  kurang: { 0: () => [12, 99, 1, 88], 1: () => [30, 99, 10, 89], 2: () => [300, 999, 100, 899], 3: () => [3000, 9999, 1000, 8999] },
  kali: { 1: () => [12, 49, 2, 5], 2: () => [102, 499, 3, 9], 3: () => [12, 99, 12, 49] },
  bagi: { 1: () => [11, 40, 2, 5], 2: () => [21, 199, 3, 9], 3: () => [12, 399, 4, 25] },
};
/** Satu soal hitung: penjumlahan dan pengurangan selalu memuat simpanan atau pinjaman agar kotak simpanan terpakai. */
function makeCalc(calc: Calc, level: ColLevel, r: () => number): ColQuestion {
  const range = RANGE[calc][level]; if (!range) throw new Error("Tingkat tidak tersedia untuk operasi ini");
  const [a0, a1, b0, b1] = range();
  for (let k = 0; k < 400; k++) {
    let a = int(r, a0, a1), b = int(r, b0, b1);
    if (calc === "tambah") { if (level === 0) { if (carries(a, b) === 0 && a + b <= 99 && (a > 9 || b > 9)) return { calc, a, b, answer: a + b }; continue; } if (carries(a, b) >= (level === 1 ? 1 : 2)) return { calc, a, b, answer: a + b }; continue; }
    if (calc === "kurang") { if (level === 0) { if (b < a && borrows(a, b) === 0 && a > 9) return { calc, a, b, answer: a - b }; continue; } if (b > a) [a, b] = [b, a]; if (a - b >= 10 && borrows(a, b) >= (level === 1 ? 1 : 2)) return { calc, a, b, answer: a - b }; continue; }
    if (calc === "kali") { if (a % 10 !== 0 && b % 10 !== 0) return { calc, a, b, answer: a * b }; continue; }
    // Bagi: a adalah hasil bagi. Tingkat Mudah selalu habis dibagi; Sedang dan Sulit kadang bersisa.
    // Sulit memakai porogapit dengan pembagi satu angka atau dua angka (11 sampai 25).
    if (level === 3 && b < 11 && b > 9) continue;
    const rem = level > 1 && r() < 0.45 ? int(r, 1, b - 1) : 0, total = a * b + rem;
    if (total >= 10000 || String(total).length < 2 || (level === 3 && total < 100)) continue;
    return { calc, a: total, b, answer: a, rem, withRem: level > 1, long: true };
  }
  throw new Error("Soal tidak dapat dibuat");
}

/* Soal cerita: setiap templat memberi operasi dan rentang bilangannya sendiri. */
type Story = { calc: Calc; text: (a: number, b: number) => string; unit: string };
const STORIES: Story[] = [
  { calc: "tambah", unit: "buku", text: (a, b) => `Perpustakaan kelas punya ${a} buku. Hari ini datang kiriman ${b} buku lagi. Berapa banyak buku sekarang?` },
  { calc: "tambah", unit: "pengunjung", text: (a, b) => `Pada hari Sabtu ada ${a} pengunjung taman kota, dan pada hari Minggu ada ${b} pengunjung. Berapa pengunjung selama dua hari itu?` },
  { calc: "tambah", unit: "kg", text: (a, b) => `Pak Tani memanen ${a} kg jagung minggu lalu dan ${b} kg minggu ini. Berapa kg jagung yang dipanen seluruhnya?` },
  { calc: "kurang", unit: "kue", text: (a, b) => `Bu Rina membuat ${a} kue untuk dijual. Sampai sore, ${b} kue sudah terjual. Berapa kue yang belum terjual?` },
  { calc: "kurang", unit: "halaman", text: (a, b) => `Sebuah buku cerita tebalnya ${a} halaman. Dina sudah membaca ${b} halaman. Berapa halaman lagi yang belum dibaca?` },
  { calc: "kurang", unit: "rupiah", text: (a, b) => `Tabungan Raka ${a} ribu rupiah. Ia membeli tas seharga ${b} ribu rupiah. Berapa ribu rupiah sisa tabungannya?` },
  { calc: "kali", unit: "pensil", text: (a, b) => `Setiap kotak berisi ${a} pensil. Guru membeli ${b} kotak. Berapa banyak pensil seluruhnya?` },
  { calc: "kali", unit: "kursi", text: (a, b) => `Di aula ada ${b} baris kursi. Setiap baris berisi ${a} kursi. Berapa kursi di aula itu?` },
  { calc: "kali", unit: "telur", text: (a, b) => `Peternak mengemas telur ke dalam ${b} rak. Setiap rak berisi ${a} telur. Berapa banyak telur seluruhnya?` },
  { calc: "bagi", unit: "permen", text: (a, b) => `Ada ${a} permen yang dibagikan sama banyak kepada ${b} anak. Berapa permen yang diterima setiap anak?` },
  { calc: "bagi", unit: "kelompok", text: (a, b) => `Sebanyak ${a} siswa dibagi menjadi kelompok yang masing-masing berisi ${b} siswa. Berapa kelompok yang terbentuk?` },
  { calc: "bagi", unit: "botol", text: (a, b) => `Ibu menuang ${a} liter jus ke dalam botol yang masing-masing berisi ${b} liter. Berapa botol yang terisi penuh?` },
];
/** Cerita pembagian bersisa: menanyakan hasil bagi dan sisanya. */
const REM_STORIES: Story[] = [
  { calc: "bagi", unit: "kotak", text: (a, b) => `Ada ${a} kue yang dimasukkan ke dalam kotak. Setiap kotak berisi ${b} kue. Berapa kotak yang terisi penuh, dan berapa kue yang tersisa?` },
  { calc: "bagi", unit: "anak", text: (a, b) => `Bu Guru membagikan ${a} buku tulis kepada anak-anak, masing-masing ${b} buku. Berapa anak yang mendapat buku, dan berapa buku yang tersisa?` },
];

export function dailyColumn(date: string, op: ColOp, level: ColLevel): ColQuestion[] {
  if (!validDate(date)) throw new Error("Tanggal tidak valid");
  if (level === 0 && op !== "tambah" && op !== "kurang") throw new Error("Tingkat Dasar hanya untuk tambah dan kurang");
  const day = Math.floor(Date.parse(date) / 86400000), opIndex = COL_OPS.findIndex(o => o.id === op);
  const r = rng(day * 7919 + opIndex * 104729 + level * 1301);
  const out: ColQuestion[] = [], seen = new Set<string>();
  if (op === "cerita") {
    // Urutkan templat dengan acak tetapi pastikan keempat operasi muncul.
    const order = STORIES.map((s, i) => ({ s, i, k: r() })).sort((x, y) => x.k - y.k).map(x => x.s);
    const pick = (["tambah", "kurang", "kali", "bagi"] as Calc[]).map(c => order.find(s => s.calc === c)!);
    for (const s of order) if (pick.length < COUNT && !pick.includes(s)) pick.push(s);
    const shuffled = pick.map(s => ({ s, k: r() })).sort((x, y) => x.k - y.k).map(x => x.s);
    for (const s of shuffled) { const c = makeCalc(s.calc, level, r); const st = c.rem ? REM_STORIES[int(r, 0, REM_STORIES.length - 1)] : s; out.push({ ...c, story: st.text(c.a, c.b), storyUnit: st.unit }); }
    return out;
  }
  while (out.length < COUNT) { const c = makeCalc(op, level, r), key = `${c.a}${c.b}`; if (!seen.has(key)) { seen.add(key); out.push(c); } }
  return out;
}

/* ---------- Kotak jawaban ---------- */
/** Penjumlahan, pengurangan, perkalian satu angka: angka hasil per kolom, dari kanan ke kiri. */
export const answerWidth = (q: ColQuestion) => String(q.answer).length;
/** Perkalian dua angka: hasil kali sebagian per baris. */
export const partials = (q: ColQuestion) => (q.calc === "kali" && q.b >= 10 ? digits(q.b).reverse().map((d, i) => q.a * d * 10 ** i) : []);
export const isCorrect = (q: ColQuestion, cells: string, rem = "") => cells.length === answerWidth(q) && !cells.includes(".") && Number(cells) === q.answer && (!q.withRem || (/^\d+$/.test(rem) && Number(rem) === (q.rem ?? 0)));

/** Porogapit: setiap langkah dengan hasil bagi bukan nol. end = posisi angka terakhir yang dipakai (dari kiri),
 *  prod = hasil kali yang ditulis di bawah, diff = hasil pengurangan, brings = posisi angka yang diturunkan setelahnya. */
export type LongStep = { end: number; prod: number; diff: number; brings: number[] };
export function longDivision(a: number, b: number): LongStep[] {
  const D = digits(a), steps: LongStep[] = [];
  let i = 0, cur = D[0];
  while (i < D.length - 1 && cur < b) { i++; cur = cur * 10 + D[i]; }
  for (let j = i; j < D.length; j++) {
    if (j > i) { cur = cur * 10 + D[j]; if (steps.length) steps[steps.length - 1].brings.push(j); }
    const qd = Math.floor(cur / b);
    if (qd > 0) { steps.push({ end: j, prod: qd * b, diff: cur - qd * b, brings: [] }); cur -= qd * b; }
  }
  return steps;
}
/** Kotak porogapit dalam urutan pengerjaan. kind: q = hasil bagi (atas), p = hasil kali, d = hasil kurang, b = angka yang diturunkan.
 *  row 0 = baris bilangan yang dibagi; langkah ke-s memakai baris 2s+1 (hasil kali) dan 2s+2 (hasil kurang dan angka turun). */
export type LongCell = { key: string; kind: "q" | "p" | "d" | "b"; row: number; col: number; want: string; hint: string };
export function longLayout(q: ColQuestion): { N: number; lead: number; rows: number; cells: LongCell[] } {
  const D = digits(q.a), N = D.length, st = longDivision(q.a, q.b), lead = st[0]?.end ?? N - 1, cells: LongCell[] = [];
  st.forEach((x, s) => {
    const cur = x.prod + x.diff, qd = x.prod / q.b, ps = String(x.prod), ds = String(x.diff);
    const first = s === 0 && lead > 0 ? `${String(q.a).slice(0, lead)} lebih kecil dari ${q.b}, jadi ambil ${cur}. ` : "";
    cells.push({ key: `q${x.end}`, kind: "q", row: -1, col: x.end, want: String(qd), hint: `${first}Berapa ${cur} : ${q.b}? Tulis hasilnya di atas.` });
    ps.split("").forEach((d, k) => cells.push({ key: `p${s}-${x.end - ps.length + 1 + k}`, kind: "p", row: 2 * s + 1, col: x.end - ps.length + 1 + k, want: d, hint: `Berapa ${qd} × ${q.b}? Tulis hasilnya di bawah ${cur}.` }));
    if (x.diff > 0 || x.brings.length === 0) ds.split("").forEach((d, k) => cells.push({ key: `d${s}-${x.end - ds.length + 1 + k}`, kind: "d", row: 2 * s + 2, col: x.end - ds.length + 1 + k, want: d, hint: `Berapa ${cur} − ${x.prod}?` }));
    let run = x.diff;
    x.brings.forEach(j => {
      run = run * 10 + D[j];
      cells.push({ key: `b${s}-${j}`, kind: "b", row: 2 * s + 2, col: j, want: String(D[j]), hint: `Turunkan angka ${D[j]} ke bawah, di samping ${x.diff > 0 ? x.diff : "hasil kurang"}.` });
      if (run < q.b) cells.push({ key: `q${j}`, kind: "q", row: -1, col: j, want: "0", hint: `${run} lebih kecil dari ${q.b}, jadi tulis 0 di atas.` });
    });
  });
  return { N, lead, rows: 1 + 2 * st.length, cells };
}

/** Pengurangan: angka atas setelah meminjam, per kolom dari kiri (null jika tidak berubah). */
export function borrowTops(a: number, b: number): (number | null)[] {
  const x = digits(a).reverse(), y = digits(b).reverse(), out: (number | null)[] = Array(x.length).fill(null);
  const top = [...x];
  for (let i = 0; i < x.length; i++) if (top[i] < (y[i] ?? 0)) { top[i] += 10; let k = i + 1; while (top[k] === 0) { top[k] = 9; k++; } top[k] -= 1; }
  top.forEach((t, i) => { if (t !== x[i]) out[i] = t; });
  return out.reverse();
}

/** Langkah per kolom untuk pembahasan. */
export function steps(q: ColQuestion): string[] {
  const place = ["satuan", "puluhan", "ratusan", "ribuan", "puluh ribuan"];
  const x = digits(q.a).reverse(), y = digits(q.b).reverse(), out: string[] = [];
  if (q.calc === "tambah") { let c = 0; for (let i = 0; i < Math.max(x.length, y.length); i++) { const s = (x[i] ?? 0) + (y[i] ?? 0) + c; out.push(`Kolom ${place[i]}: ${x[i] ?? 0} + ${y[i] ?? 0}${c ? " + 1 (simpanan)" : ""} = ${s}${s >= 10 ? `, tulis ${s % 10}, simpan 1` : `, tulis ${s}`}.`); c = s >= 10 ? 1 : 0; } if (c) out.push("Simpanan 1 ditulis di kolom paling kiri."); }
  if (q.calc === "kurang") { let br = 0; for (let i = 0; i < x.length; i++) { let top = x[i] - br, note = ""; br = 0; if (top < (y[i] ?? 0)) { top += 10; br = 1; note = ` (pinjam 1 dari kolom ${place[i + 1]}, jadi ${top})`; } out.push(`Kolom ${place[i]}: ${top} − ${y[i] ?? 0}${note} = ${top - (y[i] ?? 0)}.`); } }
  if (q.calc === "kali" && q.b < 10) { let c = 0; for (let i = 0; i < x.length; i++) { const s = x[i] * q.b + c; out.push(`Kolom ${place[i]}: ${x[i]} × ${q.b}${c ? ` + ${c} (simpanan)` : ""} = ${s}${s >= 10 && i < x.length - 1 ? `, tulis ${s % 10}, simpan ${Math.floor(s / 10)}` : `, tulis ${s}`}.`); c = Math.floor(s / 10); } }
  if (q.calc === "kali" && q.b >= 10) { partials(q).forEach((p, i) => out.push(`${q.a} × ${digits(q.b).reverse()[i]}${i ? "0" : ""} = ${p}.`)); out.push(`Jumlahkan: ${partials(q).join(" + ")} = ${q.answer}.`); }
  if (q.calc === "bagi" && q.long) { const st = longDivision(q.a, q.b); out.push(`Ambil angka dari kiri sampai bilangannya tidak lebih kecil dari ${q.b}.`); st.forEach(x => { const cur = x.prod + x.diff; out.push(`${cur} : ${q.b} = ${x.prod / q.b}, tulis ${x.prod / q.b} di atas. ${x.prod / q.b} × ${q.b} = ${x.prod}, lalu ${cur} − ${x.prod} = ${x.diff}${x.brings.length ? `, turunkan angka berikutnya` : ""}.`); }); }
  if (q.calc === "bagi" && !q.long) { let rem = 0; digits(q.a).forEach((d, i) => { const cur = rem * 10 + d, qd = Math.floor(cur / q.b); if (i > 0 || qd > 0) out.push(`${cur} : ${q.b} = ${qd}${cur - qd * q.b ? `, sisa ${cur - qd * q.b}${i < String(q.a).length - 1 ? " diturunkan" : ""}` : ""}.`); else out.push(`${d} lebih kecil dari ${q.b}, ambil satu angka lagi.`); rem = cur - qd * q.b; }); }
  if (q.calc === "bagi" && q.withRem) out.push(`Hasil bagi ${q.answer}, sisa ${q.rem ?? 0}. Periksa: ${q.answer} × ${q.b} + ${q.rem ?? 0} = ${q.a}.`);
  if (q.calc === "kurang") { const t = borrowTops(q.a, q.b); if (t.some(v => v !== null)) out.unshift(`Kotak pinjaman: ${t.map((v, i) => (v === null ? null : `${String(q.a)[i]} menjadi ${v}`)).filter(Boolean).join(", ")}.`); }
  return out;
}

/* ---------- Penyimpanan ---------- */
/** answers[i]: isi kotak hasil dari kiri ke kanan, "." untuk kotak kosong. ops[i]: operasi yang dipilih pada soal cerita. */
/** work[i]: isi kotak langkah porogapit (kunci dari longLayout). */
export type SavedColumn = { date: string; answers: string[]; rems: string[]; ops: string[]; checked: boolean[]; helped: boolean[]; work: Record<string, string>[] };
export const columnKey = (op: ColOp, level: ColLevel) => `bsk-bersusun-v2-${op}-${level}`;
export const emptyColumn = (date: string): SavedColumn => ({ date, answers: Array(COUNT).fill(""), rems: Array(COUNT).fill(""), ops: Array(COUNT).fill(""), checked: Array(COUNT).fill(false), helped: Array(COUNT).fill(false), work: Array.from({ length: COUNT }, () => ({})) });
export const cellsToNumber = (cells: string) => cells.replace(/\./g, "");
export function readColumn(raw: string | null): SavedColumn | null {
  try {
    const v = JSON.parse(raw ?? "null");
    if (!v || !validDate(v.date) || !Array.isArray(v.answers) || v.answers.length !== COUNT) return null;
    const list = (x: unknown, f: (y: unknown) => string) => Array.from({ length: COUNT }, (_, i) => (Array.isArray(x) ? f(x[i]) : ""));
    return { date: v.date, answers: list(v.answers, a => (typeof a === "string" ? a.replace(/[^0-9.]/g, "").slice(0, 8) : "")),
      rems: list(v.rems, a => (typeof a === "string" ? a.replace(/\D/g, "").slice(0, 2) : "")),
      helped: Array.from({ length: COUNT }, (_, i) => Array.isArray(v.helped) && v.helped[i] === true),
      work: Array.from({ length: COUNT }, (_, i) => { const w = Array.isArray(v.work) ? v.work[i] : null; return w && typeof w === "object" ? Object.fromEntries(Object.entries(w).filter(([k, x]) => /^[pdb]\d+-\d+$/.test(k) && typeof x === "string" && /^\d?$/.test(x)) as [string, string][]) : {}; }),
      ops: list(v.ops, a => (typeof a === "string" && ["tambah", "kurang", "kali", "bagi"].includes(a) ? a : "")),
      checked: Array.from({ length: COUNT }, (_, i) => Array.isArray(v.checked) && v.checked[i] === true) };
  } catch { return null; }
}
