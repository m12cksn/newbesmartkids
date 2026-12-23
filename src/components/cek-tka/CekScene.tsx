import type { CSSProperties, ReactNode } from "react";
import type { CekScene as Scene } from "@/data/cek-tka";
import { apps, boxes, cakes, freezer, reading, sectors } from "./data-gambar";

const ink = "#17352a";
const blue = "#2a66d9", orange = "#ff8a3d", green = "#208f6d", purple = "#7a4fe0", red = "#e5484d", yellow = "#ffd34f";
const line = { stroke: ink, strokeWidth: 2.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const label = { fill: ink, fontSize: 15, fontWeight: 700 } as const;
const angka = (n: number) => n.toLocaleString("id-ID");

/* ---------- 1. Aplikasi musik ---------- */
const APP_LOOK: { color: string; icon: ReactNode }[] = [
  { color: blue, icon: <path d="M17 33V14l16-4v19M17 33a4 4 0 1 1-4-4h4M33 29a4 4 0 1 1-4-4h4" /> },
  { color: "#c2410c", icon: <path d="M10 26v-4M17 32V16M24 37V11M31 32V16M38 26v-4" /> },
  { color: green, icon: <path d="M11 29v-4a13 13 0 0 1 26 0v4M11 28h5v9h-5zM32 28h5v9h-5z" /> },
  { color: purple, icon: <path d="M19 12a5 5 0 0 1 10 0v11a5 5 0 0 1-10 0zM13 22a11 11 0 0 0 22 0M24 33v6M18 39h12" /> },
];
function Apps() {
  return (
    <div role="group" aria-label="Infografis empat aplikasi musik" className="grid grid-cols-2 gap-2.5">
      {apps.map(([name, users, up], i) => (
        <div key={name} className="overflow-hidden rounded-xl border-2 border-base-content bg-white text-center">
          <div className="flex items-center justify-center gap-2 px-2 py-1.5 text-white" style={{ background: APP_LOOK[i].color }}>
            <svg viewBox="0 0 48 48" className="size-8 shrink-0" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{APP_LOOK[i].icon}</svg>
            <span className="text-lg font-extrabold">{name}</span>
          </div>
          <p className="pt-2 text-lg font-extrabold leading-tight">{angka(users)} juta</p>
          <p className="text-sm">pengguna awal</p>
          <p className="mx-auto mb-2.5 mt-1.5 w-fit rounded-md bg-warning px-2.5 py-0.5 text-sm font-bold text-base-content">naik {up}%</p>
        </div>
      ))}
    </div>
  );
}

/* ---------- 2. Tumpukan kotak kue ---------- */
function CakeBox({ x, y, kind }: { x: number; y: number; kind: "lapis" | "lumpur" }) {
  const [front, side, top] = kind === "lapis" ? ["#1f8a63", "#166a4b", "#4db58d"] : ["#e5653a", "#b94a24", "#f59a78"];
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 12L16 0H106L90 12Z" fill={top} {...line} strokeWidth="2" /><path d="M90 12L106 0V26L90 38Z" fill={side} {...line} strokeWidth="2" /><rect y="12" width="90" height="26" fill={front} {...line} strokeWidth="2" />
      <rect x="17" y="17" width="56" height="16" rx="3" fill="#fffdf6" /><text x="45" y="29.5" textAnchor="middle" fill={ink} fontSize="12" fontWeight="700">{kind === "lapis" ? "Lapis" : "Lumpur"}</text>
    </g>
  );
}
function Cakes() {
  return (
    <svg viewBox="0 0 340 226" role="img" aria-label="Tumpukan kiri: 2 kotak kue lapis dan 3 kotak kue lumpur, harganya Rp64.000. Tumpukan kanan: 3 kotak kue lapis dan 2 kotak kue lumpur, harganya Rp66.000." className="mx-auto w-full max-w-md">
      {cakes.map((c, i) => {
        const x = i ? 202 : 32, pile = [...Array(c.lumpur).fill("lumpur"), ...Array(c.lapis).fill("lapis")] as ("lapis" | "lumpur")[];
        return <g key={i}><path d={`M${x - 14} 176H${x + 120}`} {...line} />{pile.map((k, n) => <CakeBox key={n} x={x} y={137 - n * 27} kind={k} />)}<rect x={x - 8} y="188" width="122" height="32" rx="7" fill={yellow} {...line} strokeWidth="2" /><text x={x + 53} y="210" textAnchor="middle" {...label} fontSize="17">Rp{angka(c.price)}</text></g>;
      })}
    </svg>
  );
}

/* ---------- 3. Tangki, botol, jeriken ---------- */
function Tank() {
  return (
    <svg viewBox="0 0 350 214" role="img" aria-label="Tangki berbentuk balok berukuran 5 dm kali 2 m kali 1 m. Botol berisi 2 liter. Jeriken berisi 5 liter." className="mx-auto w-full max-w-md">
      <polygon points="18,58 50,30 212,30 180,58" fill="#d9f1ec" /><rect x="18" y="58" width="162" height="104" fill="#a9dfd2" /><polygon points="180,58 212,30 212,134 180,162" fill="#7cc7b6" />
      <g stroke="#5b7d72" strokeWidth="2" fill="none"><path d="M50.4 58v104M82.8 58v104M115.200 58v104M147.600 58v104M18 84h162M18 110h162M18 136h162M180 84l32-28M180 110l32-28M180 136l32-28M196 44v104" /></g>
      <g fill="none" {...line}><polygon points="18,58 50,30 212,30 180,58" /><rect x="18" y="58" width="162" height="104" /><polygon points="180,58 212,30 212,134 180,162" /></g>
      <ellipse cx="115" cy="43" rx="17" ry="6" fill={red} {...line} strokeWidth="2" /><rect x="58" y="90" width="82" height="34" rx="5" fill="#fffdf6" {...line} strokeWidth="2" /><text x="99" y="112" textAnchor="middle" {...label} fontSize="14">SABUN</text>
      <path d="M14 162H184L216 134" fill="none" stroke={ink} strokeWidth="6" strokeLinejoin="round" />
      <text x="110" y="198" textAnchor="middle" {...label}>5 dm × 2 m × 1 m</text>
      <path d="M262 58h14v12c8 5 11 10 11 18v66a7 7 0 0 1-7 7h-22a7 7 0 0 1-7-7V88c0-8 3-13 11-18z" fill="#a9dfd2" {...line} /><rect x="259" y="46" width="20" height="13" rx="3" fill={blue} {...line} strokeWidth="2" /><rect x="251" y="102" width="36" height="30" fill="#fffdf6" {...line} strokeWidth="2" /><text x="269" y="122" textAnchor="middle" {...label} fontSize="13">2 L</text><text x="269" y="198" textAnchor="middle" {...label} fontSize="13">Botol</text>
      <path d="M300 84l12-14h26a6 6 0 0 1 6 6v79a6 6 0 0 1-6 6h-32a6 6 0 0 1-6-6z" fill={yellow} {...line} /><path d="M318 80h16v9h-16z" fill="#fffdf6" {...line} strokeWidth="2" /><rect x="300" y="58" width="13" height="14" rx="3" fill={red} {...line} strokeWidth="2" transform="rotate(-38 306 66)" /><text x="322" y="128" textAnchor="middle" {...label} fontSize="15">5 L</text><text x="320" y="198" textAnchor="middle" {...label} fontSize="13">Jeriken</text>
    </svg>
  );
}

/* ---------- 4. Pangkat ---------- */
function Power() {
  return (
    <div role="img" aria-label="Tiga pangkat lima dikali tiga pangkat negatif tujuh, dibagi tiga pangkat dua" className="mx-auto w-fit py-3 text-center text-4xl font-bold leading-tight">
      <p className="px-4 pb-2">3<sup className="text-xl">5</sup> × 3<sup className="text-xl">−7</sup></p><p className="border-t-4 border-base-content pt-2">3<sup className="text-xl">2</sup></p>
    </div>
  );
}

/* ---------- 5. Grafik sewa ---------- */
function Rent() {
  const X = (j: number) => 74 + j * 40, Y = (r: number) => 190 - r * 3.8;
  return (
    <svg viewBox="0 0 346 240" role="img" aria-label="Grafik garis lurus. Sumbu mendatar lama sewa dalam jam, sumbu tegak biaya dalam ribu rupiah. Garis melewati 0 jam 10 ribu, 2 jam 20 ribu, 4 jam 30 ribu, dan 6 jam 40 ribu." className="mx-auto w-full max-w-md">
      <rect x={X(0)} y={Y(45)} width={X(6) - X(0) + 12} height={Y(0) - Y(45)} fill="#fff" />
      {[10, 20, 30, 40].map(r => <g key={r}><line x1={X(0)} x2={X(6) + 12} y1={Y(r)} y2={Y(r)} stroke="#c3d6cc" strokeWidth="1.5" /><text x="62" y={Y(r) + 5} textAnchor="end" {...label} fontSize="13">{r}.000</text></g>)}
      {[1, 2, 3, 4, 5, 6].map(j => <g key={j}><line x1={X(j)} x2={X(j)} y1={Y(45)} y2={Y(0)} stroke="#c3d6cc" strokeWidth="1.5" /><text x={X(j)} y="209" textAnchor="middle" {...label} fontSize="13">{j}</text></g>)}
      <text x="66" y="209" textAnchor="end" {...label} fontSize="13">0</text>
      <path d={`M${X(0)} 12V${Y(0)}H${X(6) + 20}`} fill="none" {...line} />
      <path d={`M${X(0)} ${Y(10)}L${X(6)} ${Y(40)}`} fill="none" stroke={red} strokeWidth="5" strokeLinecap="round" />
      {[0, 2, 4, 6].map(j => <circle key={j} cx={X(j)} cy={Y(10 + 5 * j)} r="6.500" fill={yellow} {...line} />)}
      <text x="198" y="233" textAnchor="middle" {...label} fontSize="14">Lama sewa (jam)</text><text transform="translate(11 102) rotate(-90)" textAnchor="middle" {...label} fontSize="14">Biaya (rupiah)</text>
    </svg>
  );
}

/* ---------- 6. Meja dan kursi ---------- */
function Tables() {
  const w = 38, chair = (cx: number, cy: number, r: number) => <g key={`${cx}-${cy}`} transform={`translate(${cx} ${cy}) rotate(${r})`}><rect x="-7.500" y="-5" width="15" height="12" rx="3" fill={orange} stroke={ink} strokeWidth="1.800" /><rect x="-8.500" y="-8.500" width="17" height="5" rx="2.500" fill="#b94a24" stroke={ink} strokeWidth="1.500" /></g>;
  const set = (n: number, x: number) => (
    <g key={n}>
      {Array.from({ length: n }, (_, i) => <g key={i}>{[9.5, 28.5].flatMap(d => [chair(x + i * w + d, 36, 0), chair(x + i * w + d, 86, 180)])}<rect x={x + i * w} y="46" width={w} height="30" fill="#f2c894" stroke={ink} strokeWidth="2" /></g>)}
      {chair(x - 10, 61, -90)}{chair(x + n * w + 10, 61, 90)}
      <text x={x + (n * w) / 2} y="121" textAnchor="middle" {...label} fontSize={14}>{n} meja</text>
    </g>
  );
  return <svg viewBox="0 0 366 128" role="img" aria-label="Satu meja dikelilingi 6 kursi. Dua meja disambung dikelilingi 10 kursi. Tiga meja disambung dikelilingi 14 kursi." className="mx-auto w-full max-w-lg">{set(1, 24)}{set(2, 108)}{set(3, 230)}</svg>;
}

/* ---------- 7. Aturan suhu makanan beku ---------- */
const FOOD: ReactNode[] = [
  <g key="es"><path d="M15 23L24 43L33 23Z" fill="#e0a458" /><path d="M12 23a12 12 0 1 1 24 0Z" fill="#f7a8c4" /><circle cx="24" cy="9" r="3" fill={red} /></g>,
  <g key="roti"><path d="M8 20c0-13 32-13 32 0 0 4-3 5-3 5v14H11V25s-3-1-3-5z" fill="#c9812f" /><path d="M13 21c0-8 22-8 22 0 0 3-2 3-2 3v11H15V24s-2 0-2-3z" fill="#fbe3b5" strokeWidth="1.500" /></g>,
  <g key="ikan"><path d="M5 25c7-13 22-13 29-2l9-8v20l-9-8c-7 11-22 11-29-2z" fill="#8fc7e8" /><circle cx="13" cy="23" r="1.800" fill={ink} /><path d="M20 18c3 4 3 9 0 13" fill="none" /></g>,
  <g key="daging"><path d="M7 27c-2-13 14-19 25-14 10 4 12 17 2 21-9 4-12-2-17 1-5 2-9-2-10-8z" fill="#d2483b" /><path d="M16 23c4-5 11-5 15-2" fill="none" stroke="#fbd5cf" /><circle cx="32" cy="26" r="4" fill="#fffdf6" /></g>,
];
function Freezer() {
  return (
    <div role="group" aria-label="Aturan suhu makanan beku" className="mx-auto max-w-md overflow-hidden rounded-xl border-2 border-base-content bg-white">
      <p className="border-b-2 border-base-content bg-[#cfe4fb] px-3 py-2 text-center font-extrabold">Aturan Suhu Makanan Beku</p>
      <ul className="divide-y divide-base-300">
        {freezer.map(([name, t], i) => <li key={name} className="flex items-center gap-3 px-3 py-1.5"><svg viewBox="0 0 48 48" className="size-11 shrink-0" {...line} strokeWidth="2.2" aria-hidden="true">{FOOD[i]}</svg><span className="flex-1 font-semibold">{name}</span><span className="text-lg font-extrabold">≤ −{Math.abs(t)}°C</span></li>)}
      </ul>
    </div>
  );
}

/* ---------- 8. Juring ---------- */
function Sectors() {
  const cx = 130, cy = 116, r = 100, p = (d: number, k = r) => `${(cx + k * Math.cos(d * Math.PI / 180)).toFixed(2)} ${(cy - k * Math.sin(d * Math.PI / 180)).toFixed(2)}`;
  const wedge = (from: number, size: number, fill: string, name: string) => { const mid = from + size / 2, [tx, ty] = p(mid, size < 50 ? 82 : 68).split(" "), [ax, ay] = p(mid, size < 50 ? 54 : 34).split(" "); return <g key={name}><path d={`M${cx} ${cy}L${p(from)}A${r} ${r} 0 0 0 ${p(from + size)}Z`} fill={fill} {...line} /><text x={tx} y={+ty + 8} textAnchor="middle" fontSize="24" fontWeight="800" fill={ink}>{name}</text><text x={ax} y={+ay + 5} textAnchor="middle" {...label} fontSize="13.500">{size}°</text></g>; };
  return <svg viewBox="0 0 260 232" role="img" aria-label="Satu lingkaran dengan tiga juring berwarna: A bersudut 120 derajat, B bersudut 60 derajat, dan C bersudut 40 derajat" className="mx-auto w-full max-w-[17rem]"><circle cx={cx} cy={cy} r={r} fill="#fff" {...line} />{wedge(60, sectors.A, "#ffc99e", "A")}{wedge(-20, sectors.B, "#a9c8ff", "B")}{wedge(210, sectors.C, "#a5dcc6", "C")}</svg>;
}

/* ---------- 9. Diagram batang ---------- */
function Reading() {
  const Y = (v: number) => 172 - v * 15;
  return (
    <svg viewBox="0 0 350 226" role="img" aria-label={`Diagram batang lama membaca dalam jam, minggu 1 sampai 10: ${reading.join(", ")}`} className="mx-auto w-full max-w-lg">
      {[0, 2, 4, 6, 8].map(v => <g key={v}><line x1="36" x2="344" y1={Y(v)} y2={Y(v)} stroke="#c3d6cc" strokeWidth="1.500" /><text x="30" y={Y(v) + 5} textAnchor="end" {...label} fontSize="13">{v}</text></g>)}
      {reading.map((v, i) => <g key={i}><rect x={43 + i * 30} y={Y(v)} width="22" height={v * 15} fill={purple} {...line} strokeWidth="2" /><text x={54 + i * 30} y={Y(v) - 6} textAnchor="middle" {...label}>{v}</text><text x={54 + i * 30} y="190" textAnchor="middle" {...label} fontSize="13">{i + 1}</text></g>)}
      <path d="M36 20V172H346" fill="none" {...line} /><text x="192" y="215" textAnchor="middle" {...label} fontSize="14">Minggu ke-</text><text transform="translate(12 98) rotate(-90)" textAnchor="middle" {...label} fontSize="14">Lama membaca (jam)</text>
    </svg>
  );
}

/* ---------- 10. Kotak kejutan ---------- */
function Boxes() {
  const rocket = <g><path d="M24 4c8 6 10 16 7 26H17C14 20 16 10 24 4z" fill="#fffdf6" /><path d="M17 21l-7 9v7l8-5M31 21l7 9v7l-8-5" fill={red} /><circle cx="24" cy="17" r="4" fill="#8fc7e8" /><path d="M20 33l4 10 4-10z" fill={yellow} /></g>;
  const planet = <g><ellipse cx="24" cy="25" rx="21" ry="6.500" fill="none" transform="rotate(-18 24 25)" /><circle cx="24" cy="24" r="12" fill={orange} /><path d="M3.800 31.500C10 34 38 25 44 18.500" fill="none" /><path d="M16 18h9M18 30h8" stroke="#b94a24" /></g>;
  return (
    <div role="group" aria-label="Isi 15 kotak kejutan" className="grid grid-cols-2 gap-2.5">
      {([["Roket", boxes.roket, rocket, "#cfe4fb"], ["Planet", boxes.planet, planet, "#e6dcff"]] as [string, number, ReactNode, string][]).map(([name, n, art, bg]) => (
        <div key={name} className="overflow-hidden rounded-xl border-2 border-base-content bg-white text-center">
          <svg viewBox="0 0 48 48" className="mx-auto h-28 w-full py-2" style={{ background: bg } as CSSProperties} {...line} strokeWidth="2" aria-hidden="true">{art}</svg>
          <p className="border-t-2 border-base-content py-1.5"><span className="block text-sm font-semibold">{name}</span><span className="block text-xl font-extrabold leading-tight">{n} kotak</span></p>
        </div>
      ))}
    </div>
  );
}

const SCENES: Record<Scene, () => ReactNode> = { apps: Apps, cakes: Cakes, tank: Tank, power: Power, rent: Rent, tables: Tables, freezer: Freezer, sectors: Sectors, reading: Reading, boxes: Boxes };
export function CekScene({ scene }: { scene: Scene }) { const View = SCENES[scene]; return <View />; }
