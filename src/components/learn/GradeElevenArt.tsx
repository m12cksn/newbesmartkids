import type { ReactNode } from "react";
import { clipRegion, idn, linText, plain, type Ineq, type Piece, type Pt, type Scene, type Shape, type View } from "@/data/grade-eleven-core";

/* ---------- Penampil rumus: ^{…} pangkat, _{…} atau _n indeks, √{…} akar, {a/b} pecahan ---------- */
function closeAt(s: string, open: number) { let d = 0; for (let i = open; i < s.length; i++) { if (s[i] === "{") d++; else if (s[i] === "}" && --d === 0) return i; } return s.length; }
function topSlash(s: string) { let d = 0; for (let i = 0; i < s.length; i++) { if (s[i] === "{" || s[i] === "(") d++; else if (s[i] === "}" || s[i] === ")") d--; else if (s[i] === "/" && d === 0) return i; } return -1; }
/** Kurung yang membungkus seluruh pembilang atau penyebut tidak perlu ditampilkan. */
function bare(s: string) { const t = s.trim(); if (t[0] !== "(" || t[t.length - 1] !== ")") return t; let d = 0; for (let i = 0; i < t.length; i++) { if (t[i] === "(") d++; else if (t[i] === ")" && --d === 0 && i < t.length - 1) return t; } return t.slice(1, -1); }
function parse(s: string, key = "m"): ReactNode[] {
  const out: ReactNode[] = []; let buf = "", k = 0;
  const flush = () => { if (buf) { out.push(buf); buf = ""; } };
  for (let i = 0; i < s.length; i++) {
    const id = `${key}${k}`;
    if (s.startsWith("^{", i)) { flush(); const e = closeAt(s, i + 1); out.push(<sup key={id} className="whitespace-nowrap text-[0.7em]">{parse(s.slice(i + 2, e), `${id}s`)}</sup>); k++; i = e; continue; }
    if (s.startsWith("_{", i)) { flush(); const e = closeAt(s, i + 1); out.push(<sub key={id} className="whitespace-nowrap text-[0.7em]">{parse(s.slice(i + 2, e), `${id}b`)}</sub>); k++; i = e; continue; }
    if (s[i] === "_" && /[0-9a-z]/i.test(s[i + 1] ?? "")) { flush(); out.push(<sub key={id} className="whitespace-nowrap text-[0.7em]">{s[i + 1]}</sub>); k++; i++; continue; }
    if (s.startsWith("√{", i)) { flush(); const e = closeAt(s, i + 1);
      out.push(<span key={id} className="inline-flex items-stretch whitespace-nowrap"><span>√</span><span className="border-t-[1.5px] border-current px-px">{parse(s.slice(i + 2, e), `${id}r`)}</span></span>); k++; i = e; continue; }
    if (s[i] === "{") { flush(); const e = closeAt(s, i), inner = s.slice(i + 1, e), sl = topSlash(inner);
      out.push(sl < 0 ? <span key={id}>{parse(inner, `${id}g`)}</span>
        : <span key={id} className="mx-0.5 inline-flex flex-col items-stretch text-center align-middle text-[0.92em] leading-tight"><span className="px-0.5">{parse(bare(inner.slice(0, sl)), `${id}n`)}</span><span className="border-t-[1.5px] border-current px-0.5">{parse(bare(inner.slice(sl + 1)), `${id}d`)}</span></span>);
      k++; i = e; continue; }
    buf += s[i];
  }
  flush(); return out;
}
export const M = ({ text }: { text: string }) => <>{parse(text)}</>;
export const plainMath = plain, svgText = plain;
const ink = "#1f3b30", soft = "#5b6b64", grid = "#e6ece9";
export const palette = ["#1c64b5", "#c2410c", "#2b8a3e", "#7048e8"];
const halo = { paintOrder: "stroke" as const, stroke: "#ffffff", strokeWidth: 3, strokeLinejoin: "round" as const };

/* ---------- Bidang koordinat ---------- */
const nice = (span: number) => { const raw = span / 10, p = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 5, 10].map(k => k * p).find(k => k >= raw - 1e-9) ?? 10 * p; };
export type Axes = { X: (v: number) => number; Y: (v: number) => number; W: number; H: number; pad: number };
export function axes([x0, x1, y0, y1]: View, square = false): Axes {
  const W = 320, pad = 24, H = square ? Math.round(2 * pad + ((W - 2 * pad) * (y1 - y0)) / (x1 - x0)) : 250;
  return { W, H, pad, X: v => pad + ((v - x0) / (x1 - x0)) * (W - 2 * pad), Y: v => H - pad - ((v - y0) / (y1 - y0)) * (H - 2 * pad) };
}
export function Grid({ view, ax }: { view: View; ax: Axes }) {
  const [x0, x1, y0, y1] = view, { X, Y, W, H, pad } = ax, sx = Math.max(nice(x1 - x0), x1 - x0 >= 1 ? 1 : 0), sy = Math.max(nice(y1 - y0), y1 - y0 >= 1 ? 1 : 0);
  const gx: number[] = [], gy: number[] = [];
  for (let v = Math.ceil(x0 / sx - 1e-9) * sx; v <= x1 + 1e-9; v += sx) gx.push(Math.round(v * 1e6) / 1e6);
  for (let v = Math.ceil(y0 / sy - 1e-9) * sy; v <= y1 + 1e-9; v += sy) gy.push(Math.round(v * 1e6) / 1e6);
  const ay = Math.min(H - 6, Math.max(pad + 10, Y(Math.max(y0, Math.min(y1, 0))) + 12)), lx = Math.max(pad - 3, Math.min(W - pad, X(Math.max(x0, Math.min(x1, 0))) - 4));
  return <g>
    <rect x={pad} y={pad} width={W - 2 * pad} height={H - 2 * pad} fill="#fff" />
    {gx.map(v => <line key={`gx${v}`} x1={X(v)} x2={X(v)} y1={pad} y2={H - pad} stroke={grid} />)}
    {gy.map(v => <line key={`gy${v}`} y1={Y(v)} y2={Y(v)} x1={pad} x2={W - pad} stroke={grid} />)}
    {y0 <= 0 && y1 >= 0 && <line x1={pad} x2={W - pad} y1={Y(0)} y2={Y(0)} stroke={ink} strokeWidth="1.3" />}
    {x0 <= 0 && x1 >= 0 && <line y1={pad} y2={H - pad} x1={X(0)} x2={X(0)} stroke={ink} strokeWidth="1.3" />}
    {gx.filter(v => v !== 0).map(v => <text key={`tx${v}`} x={X(v)} y={ay} textAnchor="middle" fontSize="9" fill={soft}>{idn(v)}</text>)}
    {gy.filter(v => v !== 0).map(v => <text key={`ty${v}`} x={lx} y={Y(v) + 3} textAnchor="end" fontSize="9" fill={soft}>{idn(v)}</text>)}
  </g>;
}
/** Garis ax + by = c dipotong pada tepi tampilan. */
export function lineEnds(a: number, b: number, c: number, [x0, x1, y0, y1]: View): [Pt, Pt] | null {
  const out: Pt[] = [];
  const add = (x: number, y: number) => { if (x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9 && !out.some(p => Math.hypot(p[0] - x, p[1] - y) < 1e-6)) out.push([x, y]); };
  if (b) { add(x0, (c - a * x0) / b); add(x1, (c - a * x1) / b); }
  if (a) { add((c - b * y0) / a, y0); add((c - b * y1) / a, y1); }
  return out.length >= 2 ? [out[0], out[1]] : null;
}
export function Line({ a, b, c, view, ax, color = ink, dash, label }: { a: number; b: number; c: number; view: View; ax: Axes; color?: string; dash?: boolean; label?: string }) {
  const e = lineEnds(a, b, c, view); if (!e) return null;
  const top = e[0][1] >= e[1][1] ? e[0] : e[1], px = ax.X(top[0]), py = ax.Y(top[1]), right = px > ax.W * 0.6;
  return <g><line x1={ax.X(e[0][0])} y1={ax.Y(e[0][1])} x2={ax.X(e[1][0])} y2={ax.Y(e[1][1])} stroke={color} strokeWidth="2" strokeDasharray={dash ? "6 4" : undefined} />
    {label && <text x={right ? px - 4 : px + 5} y={Math.max(ax.pad + 10, py + 11)} textAnchor={right ? "end" : "start"} fontSize="10" fontWeight="600" fill={color} style={halo}>{svgText(label)}</text>}</g>;
}
const Fig = ({ children, caption }: { children: ReactNode; caption?: string }) => <figure className="flex min-w-0 flex-col items-center gap-1">{children}{caption && <figcaption className="text-center text-xs text-base-content/70"><M text={caption} /></figcaption>}</figure>;
const clipId = (k: string, v: View) => `${k}-${v.join("_")}`.replace(/[^a-z0-9_-]/gi, "p");

export function Plot({ pieces, view, pts = [], hollow = [], asymX = [], asymY = [], caption, children, cls = "w-full max-w-sm" }: { pieces: Piece[]; view: View; pts?: [number, number, string][]; hollow?: Pt[]; asymX?: number[]; asymY?: number[]; caption?: string; children?: (ax: Axes) => ReactNode; cls?: string }) {
  const ax = axes(view), { X, Y, W, H, pad } = ax, [, , y0, y1] = view, m = (y1 - y0) * 0.5, id = clipId("plot", view);
  const path = (p: Piece) => { const segs: string[][] = [[]], N = 240; for (let i = 0; i <= N; i++) { const x = p.from + ((p.to - p.from) * i) / N, y = p.f(x);
      if (!Number.isFinite(y) || y < y0 - m || y > y1 + m) { if (segs[segs.length - 1].length) segs.push([]); continue; } segs[segs.length - 1].push(`${X(x).toFixed(1)},${Y(y).toFixed(1)}`); }
    return segs.filter(s => s.length > 1).map(s => s.join(" ")); };
  const names = pieces.map(p => p.label).filter(Boolean) as string[];
  return <Fig caption={caption}><svg viewBox={`0 0 ${W} ${H}`} className={cls} role="img" aria-label={`Grafik ${names.map(plainMath).join(", ")}${asymX.length ? `, garis putus-putus x = ${asymX.map(idn).join(", ")}` : ""}${asymY.length ? `, garis putus-putus y = ${asymY.map(idn).join(", ")}` : ""}${pts.length ? `, titik ${pts.map(p => plainMath(p[2])).join(", ")}` : ""}`}>
    <defs><clipPath id={id}><rect x={pad} y={pad} width={W - 2 * pad} height={H - 2 * pad} /></clipPath></defs>
    <Grid view={view} ax={ax} />
    <g clipPath={`url(#${id})`}>
      {asymX.map(v => <line key={`ax${v}`} x1={X(v)} x2={X(v)} y1={pad} y2={H - pad} stroke="#e8590c" strokeDasharray="5 4" />)}
      {asymY.map(v => <line key={`ay${v}`} y1={Y(v)} y2={Y(v)} x1={pad} x2={W - pad} stroke="#e8590c" strokeDasharray="5 4" />)}
      {pieces.map((p, i) => path(p).map((d, k) => <polyline key={`${i}-${k}`} points={d} fill="none" stroke={palette[i % 4]} strokeWidth="2.4" strokeLinejoin="round" strokeDasharray={p.dash ? "6 4" : undefined} />))}
    </g>
    {children?.(ax)}
    {pieces.flatMap((p, i) => ([["fromDot", p.from], ["toDot", p.to]] as const).filter(([k]) => p[k]).map(([k, x]) => <circle key={`${i}${k}`} cx={X(x)} cy={Y(p.f(x))} r="4" fill={p[k] === "penuh" ? palette[i % 4] : "#fff"} stroke={palette[i % 4]} strokeWidth="2" />))}
    {pts.map(([a, b, t], i) => <g key={i}><circle cx={X(a)} cy={Y(b)} r="3.4" fill={ink} />{t && <text x={X(a) + (t === "kiri" || X(a) > W * 0.7 ? -6 : 6)} textAnchor={t === "kiri" || X(a) > W * 0.7 ? "end" : "start"} y={Y(b) < pad + 14 ? Y(b) + 14 : Y(b) - 6} fontSize="10" fontWeight="600" fill={ink} style={halo}>{svgText(t)}</text>}</g>)}
    {hollow.map(([a, b]) => <circle key={`h${a}-${b}`} cx={X(a)} cy={Y(b)} r="4" fill="#fff" stroke={palette[0]} strokeWidth="2" />)}
    {names.map((t, i) => <text key={t} x={pad + 4} y={14 + (i % 2) * 0} dx={i * 130} fontSize="10.5" fontWeight="600" fill={palette[pieces.findIndex(p => p.label === t) % 4]}>{svgText(t)}</text>)}
  </svg></Fig>;
}

/** Daerah penyelesaian (bagian yang diwarnai) dari sistem pertidaksamaan linear. */
export function Region({ ineqs, view, corners = [], lines = [], shade = true, caption, children }: { ineqs: Ineq[]; view: View; corners?: Pt[]; lines?: { a: number; b: number; c: number; label?: string }[]; shade?: boolean; caption?: string; children?: (ax: Axes) => ReactNode }) {
  const ax = axes(view), poly = shade ? clipRegion(ineqs, view) : [], shown = ineqs.filter(i => i.a && i.b || i.c);
  return <Fig caption={caption}><svg viewBox={`0 0 ${ax.W} ${ax.H}`} className="w-full max-w-sm" role="img" aria-label={`Bidang koordinat dengan ${ineqs.map(i => linText(i.a, i.b, i.op, i.c)).join(", ")}${corners.length ? `; titik ${corners.map(c => `(${c.map(idn).join(", ")})`).join(", ")}` : ""}`}>
    <Grid view={view} ax={ax} />
    {poly.length > 2 && <polygon points={poly.map(p => `${ax.X(p[0])},${ax.Y(p[1])}`).join(" ")} fill="#2b8a3e" fillOpacity="0.2" />}
    {shown.map((i, k) => <Line key={k} a={i.a} b={i.b} c={i.c} view={view} ax={ax} color={palette[k % 4]} label={linText(i.a, i.b, "=", i.c)} />)}
    {lines.map((l, k) => <Line key={`l${k}`} {...l} view={view} ax={ax} color="#7048e8" dash label={l.label} />)}
    {children?.(ax)}
    {corners.map(([a, b]) => <g key={`${a},${b}`}><circle cx={ax.X(a)} cy={ax.Y(b)} r="3.6" fill={ink} /><text x={ax.X(a) + (ax.X(a) > ax.W * 0.7 ? -6 : 5)} textAnchor={ax.X(a) > ax.W * 0.7 ? "end" : "start"} y={ax.Y(b) < ax.pad + 14 ? ax.Y(b) + 14 : ax.Y(b) - 5} fontSize="10" fontWeight="600" fill={ink} style={halo}>({idn(a)}, {idn(b)})</text></g>)}
  </svg></Fig>;
}

/** Bangun pada bidang koordinat: benda asal, bayangan, cermin, pusat, atau vektor geser. */
export function Shapes({ view, shapes, mirror, center, vector, caption, children }: { view: View; shapes: Shape[]; mirror?: { a: number; b: number; c: number; label: string }; center?: Pt; vector?: [Pt, Pt]; caption?: string; children?: (ax: Axes) => ReactNode }) {
  const ax = axes(view, true), { X, Y } = ax;
  const desc = shapes.map(s => s.pts.map((p, i) => `${s.names?.[i] ?? ""}(${p.map(idn).join(", ")})`).join(", ")).join("; ");
  return <Fig caption={caption}><svg viewBox={`0 0 ${ax.W} ${ax.H}`} className="w-full max-w-sm" role="img" aria-label={`Bidang koordinat: ${desc}${mirror ? `; cermin ${mirror.label}` : ""}${center ? `; pusat (${center.map(idn).join(", ")})` : ""}`}>
    <defs><marker id="k11-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c2410c" /></marker></defs>
    <Grid view={view} ax={ax} />
    {mirror && <Line {...mirror} view={view} ax={ax} color="#e8590c" dash />}
    {shapes.map((s, i) => { const col = palette[(s.tone ?? i) % 4], d = s.pts.map(p => `${X(p[0])},${Y(p[1])}`).join(" ");
      return <g key={i}>{s.pts.length > 2 && !s.open ? <polygon points={d} fill={col} fillOpacity="0.18" stroke={col} strokeWidth="2" /> : s.pts.length > 1 && <polyline points={d} fill="none" stroke={col} strokeWidth="2" />}
        {s.pts.map((p, k) => <g key={k}><circle cx={X(p[0])} cy={Y(p[1])} r="3" fill={col} />{s.names?.[k] && <text x={X(p[0]) + 5} y={Y(p[1]) - 5} fontSize="11" fontWeight="700" fill={col} style={halo}>{s.names[k]}</text>}</g>)}</g>; })}
    {vector && <line x1={X(vector[0][0])} y1={Y(vector[0][1])} x2={X(vector[1][0])} y2={Y(vector[1][1])} stroke="#c2410c" strokeWidth="1.8" markerEnd="url(#k11-head)" />}
    {center && <g><path d={`M${X(center[0]) - 5} ${Y(center[1])}h10M${X(center[0])} ${Y(center[1]) - 5}v10`} stroke="#e8590c" strokeWidth="2.4" /></g>}
    {children?.(ax)}
  </svg></Fig>;
}

/* ---------- Matriks ---------- */
export function MatrixView({ name, rows, rowHead, colHead, mark }: { name?: string; rows: (number | string)[][]; rowHead?: string[]; colHead?: string[]; mark?: (r: number, c: number) => string | undefined }) {
  return <div role="img" aria-label={`Matriks ${plainMath(name ?? "")}: ${rows.map((r, i) => `baris ${i + 1}: ${r.map(c => (typeof c === "number" ? idn(c) : plainMath(c))).join(", ")}`).join("; ")}`} className="inline-flex items-center gap-1.5 text-base">
    {name && <span className="font-bold italic"><M text={name} /> =</span>}
    <span className="inline-block">
      {colHead && <span className="mb-0.5 flex text-[0.65rem] leading-tight text-base-content/70">{rowHead && <span className="w-16 shrink-0" />}{colHead.map(h => <span key={h} className="w-14 text-center">{h}</span>)}</span>}
      <span className="flex items-stretch">
        {rowHead && <span className="flex w-16 shrink-0 flex-col justify-around pe-1 text-right text-[0.65rem] leading-tight text-base-content/70">{rowHead.map(h => <span key={h}>{h}</span>)}</span>}
        <span className="rounded-s-xl border-y-0 border-s-2 border-neutral px-1"><span className="block">{rows.map((r, i) => <span key={i} className="flex">{r.map((c, j) => <span key={j} className={`${colHead ? "w-14" : "min-w-9"} px-1 py-0.5 text-center font-semibold tabular-nums ${mark?.(i, j) ?? ""}`}>{typeof c === "number" ? idn(c) : <M text={c} />}</span>)}</span>)}</span></span>
        <span className="w-1.5 rounded-e-xl border-e-2 border-neutral" />
      </span>
    </span>
  </div>;
}

export function TableView({ head, rows, caption }: { head: string[]; rows: (string | number)[][]; caption?: string }) {
  return <div className="w-full max-w-lg overflow-x-auto"><table className="w-full border-collapse bg-base-100 text-center text-sm">{caption && <caption className="mb-1 font-bold">{caption}</caption>}
    <thead><tr className="bg-success text-success-content">{head.map((h, i) => <th key={i} className="px-2 py-1"><M text={h} /></th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-base-300">{r.map((c, j) => <td key={j} className={`px-2 py-1 ${j === 0 ? "font-bold" : ""}`}>{typeof c === "number" ? idn(c) : <M text={c} />}</td>)}</tr>)}</tbody></table></div>;
}

/* ---------- Benda ---------- */
/** Kelereng tersusun persegi/segitiga/lapisan ganjil, atau korek api membentuk persegi berjajar. */
export function Dots({ pattern, ns, caption }: { pattern: "persegi" | "segitiga" | "lapis" | "korek"; ns: number[]; caption?: string }) {
  const tone = ["#1c64b5", "#e8590c", "#2b8a3e", "#7048e8", "#c2255c", "#0c8599"];
  const marble = (x: number, y: number, c: string, k: string) => <g key={k}><circle cx={x} cy={y} r="7" fill={c} stroke="#17352a" strokeWidth="0.7" /><path d={`M${x - 4} ${y - 2}a5 5 0 0 1 4-3`} stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" /></g>;
  const stick = (x: number, y: number, dx: number, dy: number, k: string) => <g key={k}><line x1={x + dx * 3} y1={y + dy * 3} x2={x + dx * 25} y2={y + dy * 25} stroke="#d9a866" strokeWidth="3" strokeLinecap="round" /><circle cx={x + dx * 25} cy={y + dy * 25} r="2.8" fill="#c0392b" /></g>;
  return <Fig caption={caption}><div className="flex flex-wrap items-end justify-center gap-4">{ns.map((n, g) => {
    const w = pattern === "korek" ? n * 28 + 10 : n * 16 + 4, h = pattern === "korek" ? 40 : n * 16 + 4, items: ReactNode[] = [];
    if (pattern === "korek") { for (let i = 0; i <= n; i++) items.push(stick(5 + i * 28, 5, 0, 1, `v${i}`)); for (let i = 0; i < n; i++) { items.push(stick(5 + i * 28, 5, 1, 0, `t${i}`)); items.push(stick(5 + i * 28, 33, 1, 0, `b${i}`)); } }
    else for (let r = 0; r < n; r++) for (let c = 0; c < (pattern === "segitiga" ? r + 1 : n); c++)
      items.push(marble(10 + c * 16 + (pattern === "segitiga" ? (n - 1 - r) * 8 : 0), 10 + r * 16, pattern === "lapis" ? tone[Math.max(n - 1 - r, c) % 6] : pattern === "segitiga" ? tone[0] : tone[2], `${r}-${c}`));
    return <span key={g} className="flex flex-col items-center gap-1"><svg viewBox={`0 0 ${w} ${h}`} style={{ width: w * 1.05 }} role="img" aria-label={`Susunan ke-${n}, pola ${pattern}`}>{items}</svg><span className="text-xs font-semibold">ke-{n}</span></span>; })}</div></Fig>;
}

/** Barisan kartu domino. gap = nomor domino yang jaraknya terlalu jauh dari domino sebelumnya. */
export function Domino({ n, first, gap, caption }: { n: number; first: boolean; gap?: number; caption?: string }) {
  const fallen = first ? (gap ? gap - 1 : n) : 0;
  const xs = Array.from({ length: n }, (_, i) => 24 + i * 25 + (gap && i + 1 >= gap ? 33 : 0)), W = xs[n - 1] + 50;
  return <Fig caption={caption}><svg viewBox={`0 0 ${W} 76`} className="w-full" style={{ maxWidth: Math.min(460, W * 1.3) }} role="img" aria-label={`${n} domino berjajar, ${fallen} domino jatuh`}>
    <line x1="4" x2={W - 4} y1="64" y2="64" stroke="#8d6e63" strokeWidth="3" />
    {xs.map((v, i) => { const down = i < fallen, last = down && i === fallen - 1; return <g key={i} transform={`rotate(${down ? (last ? 84 : 52) : 0} ${v + 8} 63)`}>
      <rect x={v} y="21" width="8" height="42" rx="1.5" fill={down ? "#ffe8cc" : "#fffaf0"} stroke="#17352a" strokeWidth="1.4" /><line x1={v} x2={v + 8} y1="42" y2="42" stroke="#17352a" /><circle cx={v + 4} cy="31" r="1.5" fill="#17352a" /><circle cx={v + 4} cy="49" r="1.5" fill="#17352a" /><circle cx={v + 4} cy="56" r="1.5" fill="#17352a" /></g>; })}
    {xs.map((v, i) => <text key={`t${i}`} x={v + 4} y="75" fontSize="9" textAnchor="middle" fill={soft}>{i + 1}</text>)}
  </svg></Fig>;
}

export function Hanoi({ pegs, caption }: { pegs: number[][]; caption?: string }) {
  const tone = ["#e8590c", "#1c64b5", "#2b8a3e", "#7048e8", "#c2255c"], cx = [62, 170, 278];
  return <Fig caption={caption}><svg viewBox="0 0 340 118" className="w-full max-w-sm" role="img" aria-label={`Menara Hanoi: ${pegs.map((p, i) => `tiang ${"ABC"[i]} ${p.length ? `berisi cakram ${p.join(", ")}` : "kosong"}`).join("; ")}`}>
    <rect x="8" y="98" width="324" height="8" rx="3" fill="#8d6e63" />
    {pegs.map((p, i) => <g key={i}><rect x={cx[i] - 3} y="18" width="6" height="80" rx="3" fill="#a1887f" />
      {p.map((d, k) => <rect key={d} x={cx[i] - 12 - d * 8} y={84 - k * 14} width={24 + d * 16} height="13" rx="6" fill={tone[(d - 1) % 5]} stroke="#17352a" strokeWidth="0.8" />)}
      <text x={cx[i]} y="117" textAnchor="middle" fontSize="11" fontWeight="700" fill={ink}>{"ABC"[i]}</text></g>)}
  </svg></Fig>;
}

/** Garis bilangan tanda (misalnya tanda f′). */
export function Sign({ at, signs, label, caption }: { at: { x: string; mark: string }[]; signs: ("+" | "−")[]; label: string; caption?: string }) {
  const W = 320, x = (i: number) => 60 + ((W - 80) / (at.length + 1)) * (i + 1), mid = (i: number) => 60 + ((W - 80) / (at.length + 1)) * (i + 0.5);
  return <Fig caption={caption}><svg viewBox={`0 0 ${W} 92`} className="w-full max-w-sm" role="img" aria-label={`Tanda ${plainMath(label)}: ${signs.map((s, i) => `${s === "+" ? "positif" : "negatif"}${at[i] ? `, ${at[i].mark} di x = ${at[i].x}` : ""}`).join(", ")}`}>
    <text x="6" y="33" fontSize="13" fontWeight="700" fill={ink}>{svgText(label)}</text><text x="6" y="82" fontSize="12" fontWeight="700" fill={ink}>x</text>
    <line x1="52" x2={W - 6} y1="56" y2="56" stroke={ink} strokeWidth="1.6" />
    {signs.map((s, i) => <text key={i} x={mid(i)} y="34" textAnchor="middle" fontSize="19" fontWeight="800" fill={s === "+" ? "#2b8a3e" : "#c92a2a"}>{s}</text>)}
    {at.map((a, i) => <g key={i}><line x1={x(i)} x2={x(i)} y1="50" y2="62" stroke={ink} strokeWidth="2" /><text x={x(i)} y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill={ink}>{a.mark}</text><text x={x(i)} y="81" textAnchor="middle" fontSize="12" fontWeight="700" fill={ink}>{a.x}</text></g>)}
  </svg></Fig>;
}

export function Bars({ values, labels, unit, caption, hot }: { values: number[]; labels: string[]; unit?: string; caption?: string; hot?: number }) {
  const W = 320, H = 170, top = Math.max(...values, 1e-9), bw = (W - 20) / values.length;
  return <Fig caption={caption}><svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-sm" role="img" aria-label={`Diagram batang: ${values.map((v, i) => `${labels[i]} ${idn(v)}${unit ? ` ${unit}` : ""}`).join(", ")}`}>
    <line x1="10" x2={W - 10} y1={H - 22} y2={H - 22} stroke={ink} strokeWidth="1.3" />
    {values.map((v, i) => { const h = Math.max(1, (v / top) * (H - 56)); return <g key={i}><rect x={10 + i * bw + bw * 0.14} y={H - 22 - h} width={bw * 0.72} height={h} rx="2" fill={i === hot ? "#e8590c" : "#1c64b5"} />
      <text x={10 + (i + 0.5) * bw} y={H - 26 - h} textAnchor="middle" fontSize={values.length > 7 ? 8 : 10} fontWeight="600" fill={ink}>{idn(Math.round(v * 100) / 100)}</text><text x={10 + (i + 0.5) * bw} y={H - 8} textAnchor="middle" fontSize="10" fill={soft}>{labels[i]}</text></g>; })}
  </svg></Fig>;
}

/** Karton persegi yang dipotong persegi kecil di keempat pojoknya. */
export function Box({ side, cut, caption }: { side: number; cut: string; caption?: string }) {
  return <Fig caption={caption}><svg viewBox="0 0 200 196" className="w-52" role="img" aria-label={`Karton persegi bersisi ${side} cm, setiap pojok dipotong persegi bersisi ${cut} cm`}>
    <rect x="24" y="10" width="150" height="150" fill="#f3d9b1" stroke="#8d6e63" strokeWidth="1.6" />
    {([[24, 10], [140, 10], [24, 126], [140, 126]] as const).map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="34" height="34" fill="#fff" stroke="#c92a2a" strokeWidth="1.4" strokeDasharray="4 3" />)}
    <path d="M58 44h82v82h-82z" fill="none" stroke="#8d6e63" strokeDasharray="6 4" />
    <text x="41" y="31" textAnchor="middle" fontSize="11" fontWeight="700" fill="#c92a2a">{cut}</text><text x="99" y="89" textAnchor="middle" fontSize="11" fontWeight="600" fill={ink}>alas kotak</text>
    <path d="M24 172h150M24 168v8M174 168v8" stroke={ink} /><text x="99" y="188" textAnchor="middle" fontSize="12" fontWeight="700" fill={ink}>{side} cm</text>
  </svg></Fig>;
}

/** Kandang ayam berpagar; satu sisi boleh memakai tembok. */
export function Pen({ w, h, wall, caption }: { w: string; h: string; wall?: boolean; caption?: string }) {
  return <Fig caption={caption}><svg viewBox="0 0 250 165" className="w-64" role="img" aria-label={`Kandang persegi panjang, panjang ${w}, lebar ${h}${wall ? ", satu sisi berupa tembok" : ""}`}>
    <rect x="35" y="26" width="170" height="96" fill="#e9f5db" />
    {wall ? <g>{Array.from({ length: 12 }, (_, i) => <rect key={i} x={20 + i * 17} y={i % 2 ? 8 : 8} width="16" height="8" fill="#c97b63" stroke="#8d4b38" strokeWidth="0.8" />)}{Array.from({ length: 12 }, (_, i) => <rect key={`b${i}`} x={20 + i * 17} y="17" width="16" height="8" fill="#d68c74" stroke="#8d4b38" strokeWidth="0.8" />)}</g> : <path d="M35 26h170" stroke="#8d6e63" strokeWidth="3" />}
    <path d="M35 26v96h170V26" fill="none" stroke="#8d6e63" strokeWidth="3" />
    {Array.from({ length: 11 }, (_, i) => <line key={i} x1={35 + i * 17} x2={35 + i * 17} y1="114" y2="128" stroke="#6d4c41" strokeWidth="3" />)}
    <g transform="translate(108 58)"><ellipse cx="14" cy="16" rx="13" ry="9" fill="#fffdf5" stroke="#5d4037" /><path d="M2 12l-7-6 3 10z" fill="#fffdf5" stroke="#5d4037" /><circle cx="26" cy="6" r="6" fill="#fffdf5" stroke="#5d4037" /><path d="M23 1c1-4 3-3 3 0 1-3 3-2 3 1" fill="#e03131" /><path d="M32 6l6 2-6 2z" fill="#f59f00" /><circle cx="28" cy="5" r="1" fill="#17352a" /><path d="M11 25v6M17 25v6" stroke="#f59f00" strokeWidth="2" /></g>
    <text x="120" y="146" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1c64b5">{w}</text><text x="213" y="80" fontSize="13" fontWeight="700" fill="#1c64b5">{h}</text>
  </svg></Fig>;
}

export function SceneView({ scene }: { scene: Scene }) {
  switch (scene.type) {
    case "plot": return <Plot {...scene} />;
    case "region": return <Region {...scene} />;
    case "shapes": return <Shapes {...scene} />;
    case "matrix": return <Fig caption={scene.caption}><div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">{scene.items.map(m => <MatrixView key={m.name} {...m} />)}</div></Fig>;
    case "table": return <TableView {...scene} />;
    case "card": return <div className="w-full max-w-sm rounded-xl border border-base-300 bg-base-100 p-3 text-sm"><p className="mb-1 font-bold">{scene.title}</p><ul className="space-y-0.5">{scene.lines.map(l => <li key={l}><M text={l} /></li>)}</ul></div>;
    case "dots": return <Dots {...scene} />;
    case "domino": return <Domino {...scene} />;
    case "hanoi": return <Hanoi {...scene} />;
    case "sign": return <Sign {...scene} />;
    case "bars": return <Bars {...scene} />;
    case "box": return <Box {...scene} />;
    case "pen": return <Pen {...scene} />;
  }
}
