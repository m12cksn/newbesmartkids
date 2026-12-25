/**
 * Inti bersama Kelas 11: angka, bentuk jawaban, gambar soal, dan pemeriksa jawaban.
 * Isi setiap bab ada di file datanya sendiri (grade-eleven-<bab>.ts).
 */
import type { Question } from "./grade-four-whole-numbers";

export type Level = "Sedang" | "Menantang" | "Sangat menantang";
export type Pt = [number, number];

/* ---------- Angka ---------- */
export const num = (s: string): number => {
  const t = s.trim().replace(/[−–]/g, "-").replace(/\s/g, "");
  const f = /^(-?[\d.,]+)\/(-?[\d.,]+)$/.exec(t);
  if (f) { const a = num(f[1]), b = num(f[2]); return b === 0 ? NaN : a / b; }
  const u = t.replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(u) ? Number(u) : NaN;
};
export const idn = (n: number) => { const r = Math.round(n * 1e6) / 1e6; const [i, f] = String(Math.abs(r)).split("."); return `${r < 0 ? "−" : ""}${i.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}${f ? `,${f}` : ""}`; };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** Tulisan kunci: bulat, pecahan sederhana, atau desimal koma. */
export const str = (n: number) => {
  for (let d = 1; d <= 40; d++) { const k = n * d; if (Math.abs(k - Math.round(k)) < 1e-9 * Math.max(1, Math.abs(k))) { const p = Math.round(k) || 0; if (d === 1) return String(p); const c = gcd(p, d); return `${p / c}/${d / c}`; } }
  return String(Math.round(n * 1e6) / 1e6).replace(".", ",");
};
/** Angka untuk teks bergaya rumus: {3/4}, −2, 1.250. */
export const fmt = (n: number) => { const s = str(n).replace("-", "−"); const f = /^(−?)(\d+)\/(\d+)$/.exec(s); return f ? `${f[1]}{${f[2]}/${f[3]}}` : /^−?\d+$/.test(s) ? idn(Number(s.replace("−", "-"))) : s; };
/** Polinom dari koefisien (pangkat tertinggi dulu): [2, 0, −3] → 2x^{2} − 3. */
export function polyText(coef: number[], v = "x") {
  const deg = coef.length - 1; let out = "";
  coef.forEach((c, i) => { if (!c) return; const p = deg - i, a = Math.abs(c), body = p === 0 ? fmt(a) : `${a === 1 ? "" : fmt(a)}${v}${p > 1 ? `^{${p}}` : ""}`; out += out ? ` ${c < 0 ? "−" : "+"} ${body}` : `${c < 0 ? "−" : ""}${body}`; });
  return out || "0";
}
export const polyAt = (coef: number[], x: number) => coef.reduce((s, c) => s * x + c, 0);
/** ax + by op c dengan koefisien 1 disembunyikan. */
export function linText(a: number, b: number, op: string, c: number, X = "x", Y = "y") {
  const term = (k: number, v: string, first: boolean) => (k === 0 ? "" : `${first ? (k < 0 ? "−" : "") : k < 0 ? " − " : " + "}${Math.abs(k) === 1 ? "" : idn(Math.abs(k))}${v}`);
  return `${term(a, X, true)}${term(b, Y, a === 0)} ${op} ${idn(c)}`;
}

/* ---------- Pertidaksamaan ---------- */
export type Ineq = { a: number; b: number; op: "≤" | "≥"; c: number };
export const holds = (i: Ineq, x: number, y: number) => { const v = i.a * x + i.b * y - i.c; return i.op === "≤" ? v <= 1e-9 : v >= -1e-9; };
/** Potong persegi panjang tampilan dengan setiap pertidaksamaan. Hasil: titik sudut daerah penyelesaian yang terlihat. */
export function clipRegion(ineqs: Ineq[], [x0, x1, y0, y1]: [number, number, number, number]): Pt[] {
  let poly: Pt[] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  for (const i of ineqs) {
    const g = (p: Pt) => (i.a * p[0] + i.b * p[1] - i.c) * (i.op === "≤" ? 1 : -1), out: Pt[] = [];
    poly.forEach((p, k) => { const r = poly[(k + 1) % poly.length], u = g(p), w = g(r);
      if (u <= 1e-9) out.push(p);
      if ((u < -1e-9 && w > 1e-9) || (u > 1e-9 && w < -1e-9)) { const t = u / (u - w); out.push([p[0] + t * (r[0] - p[0]), p[1] + t * (r[1] - p[1])]); } });
    poly = out.filter((p, k) => out.findIndex(o => Math.hypot(o[0] - p[0], o[1] - p[1]) < 1e-7) === k);
  }
  return poly;
}

/* ---------- Gambar ---------- */
export type View = [number, number, number, number];
export type Piece = { f: (x: number) => number; from: number; to: number; fromDot?: "penuh" | "kosong"; toDot?: "penuh" | "kosong"; label?: string; dash?: boolean };
export type Shape = { pts: Pt[]; names?: string[]; tone?: number; open?: boolean };
export type Scene =
  | { type: "plot"; pieces: Piece[]; view: View; pts?: [number, number, string][]; hollow?: Pt[]; asymX?: number[]; asymY?: number[]; caption?: string }
  | { type: "region"; ineqs: Ineq[]; view: View; corners?: Pt[]; lines?: { a: number; b: number; c: number; label?: string }[]; shade?: boolean; caption?: string }
  | { type: "shapes"; view: View; shapes: Shape[]; mirror?: { a: number; b: number; c: number; label: string }; center?: Pt; vector?: [Pt, Pt]; caption?: string }
  | { type: "matrix"; items: { name: string; rows: (number | string)[][]; rowHead?: string[]; colHead?: string[] }[]; caption?: string }
  | { type: "table"; head: string[]; rows: (string | number)[][]; caption?: string }
  | { type: "card"; title: string; lines: string[] }
  | { type: "dots"; pattern: "persegi" | "segitiga" | "lapis" | "korek"; ns: number[]; caption?: string }
  | { type: "domino"; n: number; first: boolean; gap?: number; caption?: string }
  | { type: "hanoi"; pegs: number[][]; caption?: string }
  | { type: "sign"; at: { x: string; mark: string }[]; signs: ("+" | "−")[]; label: string; caption?: string }
  | { type: "bars"; values: number[]; labels: string[]; unit?: string; caption?: string }
  | { type: "box"; side: number; cut: string; caption?: string }
  | { type: "pen"; w: string; h: string; wall?: boolean; caption?: string };

/* ---------- Bentuk jawaban ---------- */
export type Part =
  | { kind: "num"; label: string; value: number; unit?: string; tol?: number }
  | { kind: "vals"; label: string; values: number[] }
  | { kind: "poly"; label: string; coef: number[]; v?: string; plusC?: boolean }
  | { kind: "terms"; label: string; terms: [number, number][]; plusC?: boolean }
  | { kind: "matrix"; label: string; rows: number[][] }
  | { kind: "point"; label: string; x: number; y: number }
  | { kind: "line"; label: string; abc: [number, number, number] }
  | { kind: "grid"; label: string; view: View; points: Pt[]; shapes?: Shape[]; mirror?: { a: number; b: number; c: number; label: string }; center?: Pt; lines?: { a: number; b: number; c: number; label?: string }[] }
  | { kind: "order"; items: string[] }
  | { kind: "choice"; label: string; options: string[]; answer: string; pics?: Scene[] }
  | { kind: "classify"; options: string[]; rows: { text: string; answer: string }[] }
  | { kind: "tf"; statements: { text: string; answer: boolean }[] };
export type PQuestion = Question & { topic: number; level?: Level; scene?: Scene; parts: Part[] };

export const SEP = "‖";
export const splitParts = (value: string, n: number) => { const p = value ? value.split(SEP) : []; return Array.from({ length: n }, (_, i) => p[i] ?? ""); };
export function fieldCount(p: Part): number {
  switch (p.kind) {
    case "classify": return p.rows.length;
    case "tf": return p.statements.length;
    case "poly": return p.coef.length;
    case "terms": return p.terms.length * 2;
    case "matrix": return p.rows.length * p.rows[0].length;
    case "point": return 2;
    case "line": return 3;
    case "order": return p.items.length;
    default: return 1;
  }
}
export const cells = (p: Part, v: string) => { if (fieldCount(p) === 1) return [v ?? ""]; const x = v ? v.split("|") : []; return Array.from({ length: fieldCount(p) }, (_, i) => x[i] ?? ""); };
const list = (v: string) => v.split(";").map(s => s.trim()).filter(Boolean);
const gridKey = (pts: Pt[]) => pts.map(([a, b]) => `${a},${b}`).sort().join(";");
/** Urutan tampil langkah pada soal menyusun: tetap untuk setiap soal, tidak pernah sama dengan urutan benar. */
export function shownOrder(items: string[]): number[] {
  const n = items.length, h = [...items.join("")].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9973, 7);
  const idx = items.map((_, i) => i).sort((a, b) => ((a + 1) * (h + 17)) % 101 - ((b + 1) * (h + 17)) % 101);
  return idx.every((v, i) => v === i) ? [...idx.slice(1), idx[0]].slice(0, n) : idx;
}
export function fields(p: Part): string[] {
  switch (p.kind) {
    case "num": return [str(p.value)];
    case "vals": return [p.values.map(str).join("; ")];
    case "poly": return p.coef.map(str);
    case "terms": return p.terms.flatMap(([c, e]) => [str(c), str(e)]);
    case "matrix": return p.rows.flat().map(str);
    case "point": return [str(p.x), str(p.y)];
    case "line": return p.abc.map(str);
    case "grid": return [gridKey(p.points)];
    case "order": return p.items.map((_, i) => String(i));
    case "choice": return [p.answer];
    case "classify": return p.rows.map(r => r.answer);
    case "tf": return p.statements.map(s => (s.answer ? "B" : "S"));
  }
}
const near = (a: number, b: number, tol = 0) => !Number.isNaN(a) && Math.abs(a - b) <= Math.max(tol, 1e-6 * Math.max(1, Math.abs(b)));
function partCorrect(p: Part, v: string): boolean {
  const x = cells(p, v);
  switch (p.kind) {
    case "num": return near(num(v), p.value, p.tol);
    case "vals": { const got = [...new Set(list(v).map(num))]; return got.length === p.values.length && !got.some(Number.isNaN) && p.values.every(t => got.some(g => near(g, t))); }
    case "poly": return p.coef.every((c, k) => near(num(x[k]), c));
    case "matrix": return p.rows.flat().every((c, k) => near(num(x[k]), c));
    case "terms": { const got = p.terms.map((_, k) => [num(x[2 * k]), num(x[2 * k + 1])]); const left = [...p.terms];
      return got.every(([c, e]) => { const i = left.findIndex(t => near(c, t[0]) && near(e, t[1])); if (i < 0) return false; left.splice(i, 1); return true; }); }
    case "point": return near(num(x[0]), p.x) && near(num(x[1]), p.y);
    case "line": { const g = x.map(num); if (g.some(Number.isNaN) || (g[0] === 0 && g[1] === 0)) return false; const [a, b, c] = p.abc;
      return near(g[0] * b, g[1] * a) && near(g[0] * c, g[2] * a) && near(g[1] * c, g[2] * b); }
    default: return x.join("|") === fields(p).join("|");
  }
}
const partReady = (p: Part, v: string) => (fieldCount(p) > 1 ? cells(p, v).every(c => c.trim() !== "") : v.trim() !== "");
export const correct = (q: PQuestion, raw: string | undefined) => { const v = splitParts(raw ?? "", q.parts.length); return q.parts.every((p, i) => partCorrect(p, v[i])); };
export const ready = (q: PQuestion, raw: string) => { const v = splitParts(raw, q.parts.length); return q.parts.every((p, i) => partReady(p, v[i])); };
const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", n: "ⁿ", k: "ᵏ", t: "ᵗ", "+": "⁺", "−": "⁻" };
const SUB: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉", n: "ₙ", k: "ₖ", m: "ₘ", x: "ₓ", "+": "₊", "−": "₋" };
const small = (t: string, map: Record<string, string>, mark: string) => { const u = t.replace(/\s/g, ""); return [...u].every(c => map[c]) ? [...u].map(c => map[c]).join("") : `${mark}(${t})`; };
/** Teks biasa untuk label aksesibilitas, SVG, dan ringkasan jawaban. */
export function plain(s: string): string {
  let t = s, before = "";
  while (t !== before) { before = t;
    t = t.replace(/√\{([^{}]*)\}/g, (_, d: string) => (/^[\w,.]+$/.test(d) ? `√${d}` : `√(${d})`)).replace(/\^\{([^{}]*)\}/g, (_, d: string) => small(d, SUP, "^")).replace(/_\{([^{}]*)\}/g, (_, d: string) => small(d, SUB, "_"))
      .replace(/(^|[^√^_])\{([^{}]*)\}/g, "$1$2"); }
  return t.replace(/_([0-9nkmx])/g, (_, d: string) => SUB[d]);
}
export function formatAnswer(q: PQuestion, raw: string): string {
  if (!raw) return "(kosong)";
  const v = splitParts(raw, q.parts.length);
  return q.parts.map((p, i) => {
    const x = cells(p, v[i]).map(c => (c || "…").replace(/^-/, "−"));
    switch (p.kind) {
      case "num": return `${plain(p.label)} ${x[0]}${p.unit ? ` ${p.unit}` : ""}`;
      case "vals": return `${plain(p.label)} ${x[0]}`;
      case "poly": return `${plain(p.label)} ${x.map((c, k) => { const d = x.length - 1 - k; return `(${c})${d ? `${p.v ?? "x"}${d > 1 ? `^${d}` : ""}` : ""}`; }).join(" + ")}${p.plusC ? " + C" : ""}`;
      case "terms": return `${plain(p.label)} ${p.terms.map((_, k) => `(${x[2 * k]})x^(${x[2 * k + 1]})`).join(" + ")}${p.plusC ? " + C" : ""}`;
      case "matrix": { const w = p.rows[0].length; return `${plain(p.label)} ${p.rows.map((_, r) => `(${x.slice(r * w, r * w + w).join("  ")})`).join(" ")}`; }
      case "point": return `${plain(p.label)} (${x[0]}, ${x[1]})`;
      case "line": return `${plain(p.label)} (${x[0]})x + (${x[1]})y + (${x[2]}) = 0`;
      case "grid": return `${plain(p.label)} ${v[i] ? v[i].split(";").map(t => `(${t.replace(/-/g, "−").replace(",", ", ")})`).join(", ") : "…"}`;
      case "order": return x.map((c, k) => `${k + 1}. ${c === "…" ? c : plain(p.items[Number(c)] ?? "…")}`).join("\n");
      case "choice": return `${plain(p.label)} ${plain(v[i]) || "…"}`;
      case "classify": return p.rows.map((r, k) => `${plain(r.text)}: ${plain(x[k])}`).join("; ");
      case "tf": return p.statements.map((_, k) => (x[k] === "B" ? "Benar" : x[k] === "S" ? "Salah" : "…")).join(", ");
    }
  }).join(" | ");
}

/* ---------- Pembuat soal ---------- */
export const q = (topic: number, prompt: string, parts: Part[], explanation: string, scene?: Scene): PQuestion =>
  ({ topic, prompt, parts, explanation, answer: parts.map(p => fields(p).join("|")).join(SEP), scene });
export const lvl = (level: Level, x: PQuestion): PQuestion => ({ ...x, level });
export const S: Level = "Sedang", Mn: Level = "Menantang", SM: Level = "Sangat menantang";
export const n = (label: string, value: number, unit?: string, tol?: number): Part => ({ kind: "num", label, value, unit, tol });
export const vals = (label: string, values: number[]): Part => ({ kind: "vals", label, values });
export const poly = (label: string, coef: number[], opt: { v?: string; plusC?: boolean } = {}): Part => ({ kind: "poly", label, coef, ...opt });
export const terms = (label: string, t: [number, number][], plusC?: boolean): Part => ({ kind: "terms", label, terms: t, plusC });
export const mat = (label: string, rows: number[][]): Part => ({ kind: "matrix", label, rows });
export const pt = (label: string, x: number, y: number): Part => ({ kind: "point", label, x, y });
export const line = (label: string, a: number, b: number, c: number): Part => ({ kind: "line", label, abc: [a, b, c] });
export const order = (...items: string[]): Part => ({ kind: "order", items });
export const ch = (label: string, options: string[], answer: string, pics?: Scene[]): Part => ({ kind: "choice", label, options, answer, pics });
export const tf = (...s: [string, boolean][]): Part => ({ kind: "tf", statements: s.map(([text, answer]) => ({ text, answer })) });
export const cls = (options: string[], ...rows: [string, string][]): Part => ({ kind: "classify", options, rows: rows.map(([text, answer]) => ({ text, answer })) });

/* ---------- Bentuk bab ---------- */
export type Section = { title: string; lab: string; steps: string[]; life: string; example: string; work: string[]; notes: string[]; demo: string };
export type Topic = { code: string; title: string; sections: Section[] };
export type CodedSection = Section & { code: string; topic: Topic };
export const code = (topics: Topic[]): CodedSection[] => topics.flatMap(t => t.sections.map((s, j) => ({ ...s, code: `${t.code}.${j + 1}`, topic: t })));
export type Chapter = { chapter: number; title: string; intro: string; heroTitle: string; heroText: string; topics: Topic[]; sections: CodedSection[]; practice: PQuestion[][]; assessment: PQuestion[] };
