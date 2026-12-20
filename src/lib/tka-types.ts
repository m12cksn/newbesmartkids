/** Tipe soal Simulasi TKA SMP. Gambar soal dideskripsikan sebagai data (TkaFigure) dan digambar oleh TkaFigures.tsx. */
export type TkaFigure =
  | { t: "table"; title?: string; head: string[]; rows: string[][] }
  | { t: "cards"; title?: string; cards: { name: string; lines: string[]; color: string }[] }
  | { t: "bars"; title: string; labels: string[]; values: number[]; unit: string }
  | { t: "line"; title: string; labels: string[]; values: number[]; ymin: number; ymax: number; step: number; unit: string; small?: boolean }
  | { t: "xy"; title: string; xlabel: string; ylabel: string; xTicks: number[]; yTicks: number[]; line: [number, number][]; yFormat?: "rp" }
  | { t: "arrows"; diagrams: { title: string; from: string[]; to: string[]; pairs: [number, number][] }[] }
  | { t: "quadrants"; range: number; blocks: { x: number; y: number; w: number; h: number }[]; names: [string, string, string, string] }
  | { t: "numline"; min: number; max: number; point: number; open: boolean; dir: "left" | "right" }
  | { t: "bricks"; levels: number }
  | { t: "angle"; known: number; expr: string }
  | { t: "parallel"; a: number; b: number }
  | { t: "net"; order: number[] }
  | { t: "stairs"; base: string; steps: number; stepH: string }
  | { t: "tri2"; p: [number, number][]; q: [number, number][]; range: [number, number]; names: [string, string] }
  | { t: "sectors"; items: { label: string; deg: number; show: boolean; color: string }[] }
  | { t: "rects"; big: { w: number; h: number; wl?: string; hl?: string }; small: { w: number; h: number; wl?: string; hl?: string } }
  | { t: "tank"; title: string; l: string; w: string; h: string; color: string }
  | { t: "tank2"; tanks: { title: string; l: string; w: string; h: string; color: string }[] }
  | { t: "dots"; groups: { label: string; n: number; color: string }[] }
  | { t: "xangle"; e1: string; e2: string }
  | { t: "ladder"; foot: string; height: string; length: string }
  | { t: "altitude"; ab: string; bd: string }
  | { t: "prismnet"; a: string; b: string; c: string; h: string };

export type TkaIndicator = { element: string; subelement: string; competency: string; indicator: string };

export type TkaQuestion = {
  prompt: string;
  options: [string, string, string, string];
  answer: number;
  answerIndices?: number[];
  explanation: string;
  format?: "single" | "multiple" | "statements";
  visual?: "brick" | "chart" | "geometry" | "grid";
  /** Gambar soal baru (data), digambar oleh TkaFigures. */
  figure?: TkaFigure;
  /** Gambar untuk tiap pilihan jawaban (pilihan bergambar). */
  optionFigures?: TkaFigure[];
  statements?: { text: string; correct: boolean }[];
  /** Label dua kolom pada soal kategori (default Benar dan Salah). */
  optionLabels?: [string, string];
  indicator?: TkaIndicator;
  /** Nomor indikator 1 sampai 30 pada paket rotasi. */
  no?: number;
  /** Model templat: A (model awal) atau B (model tambahan bergaya Paket 1). */
  model?: "A" | "B";
};
