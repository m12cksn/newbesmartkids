/** Pembantu bersama pembuat soal Simulasi TKA SMP (model A dan model B). */
import type { TkaQuestion } from "./tka-types.ts";

export type R = () => number;
export const rng = (seed: number): R => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const int = (r: R, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
export const pick = <T,>(r: R, a: T[]): T => a[Math.floor(r() * a.length)];
export const shuffle = <T,>(r: R, a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export const sup = (n: number) => String(n).replace(/-/g, "−").replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]);
export const dot = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const rp = (n: number) => "Rp" + dot(n);
export const dec = (n: number, d = 2) => String(Number(n.toFixed(d))).replace(".", ",");
export const frac = (a: number, b: number) => { const g = gcd(a, b); return g === b ? String(a / g) : `${a / g}/${b / g}`; };
export const lin = (a: number, b: number) => `${a === 1 ? "" : a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)}`;
export const L4 = ["A", "B", "C", "D"];

export type Opts4 = [string, string, string, string];
/** Pilihan ganda: satu jawaban benar, penyebar unik, urutan diacak. */
export function single(r: R, prompt: string, correct: string, wrong: string[], explanation: string, extra: Partial<TkaQuestion> = {}): TkaQuestion {
  const w = [...new Set(wrong.filter(x => x !== correct))]; if (w.length < 3) throw new Error("Penyebar kurang: " + prompt);
  const opts = shuffle(r, [correct, ...w.slice(0, 3)]) as Opts4;
  return { prompt, options: opts, answer: opts.indexOf(correct), explanation, format: "single", ...extra };
}
/** Pilihan ganda kompleks: dua sampai tiga pernyataan benar dari empat. */
export function multi(r: R, prompt: string, items: { text: string; ok: boolean }[], explanation: string, extra: Partial<TkaQuestion> = {}): TkaQuestion {
  const it = shuffle(r, items), opts = it.map(x => x.text) as Opts4, idx = it.map((x, i) => (x.ok ? i : -1)).filter(i => i >= 0);
  if (idx.length < 1 || idx.length > 3) throw new Error("MCMA tidak valid: " + prompt);
  return { prompt, options: opts, answer: idx[0], answerIndices: idx, explanation, format: "multiple", ...extra };
}
export function stmts(prompt: string, items: { text: string; correct: boolean }[], explanation: string, extra: Partial<TkaQuestion> = {}): TkaQuestion {
  return { prompt, options: ["", "", "", ""], answer: 0, statements: items, explanation, format: "statements", ...extra };
}
