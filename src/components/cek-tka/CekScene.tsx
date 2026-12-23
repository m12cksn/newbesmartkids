import type { CekScene as Scene } from "@/data/cek-tka";

const ink = "#17352a";
const label = { fill: ink, fontSize: 15, fontWeight: 700 } as const;

function Tables() {
  const set = (n: number, x: number) => {
    const w = 38;
    return (
      <g key={n}>
        {Array.from({ length: n }, (_, i) => (
          <g key={i}>
            <rect x={x + i * w} y={46} width={w} height={30} fill="#f2c894" stroke={ink} strokeWidth="2" />
            {[9.5, 28.5].map(d => <g key={d}><circle cx={x + i * w + d} cy={34} r="7" fill="#208f6d" /><circle cx={x + i * w + d} cy={88} r="7" fill="#208f6d" /></g>)}
          </g>
        ))}
        <circle cx={x - 11} cy={61} r="7" fill="#208f6d" /><circle cx={x + n * w + 11} cy={61} r="7" fill="#208f6d" />
        <text x={x + (n * w) / 2} y={120} textAnchor="middle" {...label} fontSize={13}>{n} meja</text>
      </g>
    );
  };
  return <svg viewBox="0 0 360 130" role="img" aria-label="Satu meja dikelilingi 6 kursi. Dua meja disambung dikelilingi 10 kursi. Tiga meja disambung dikelilingi 14 kursi." className="mx-auto w-full max-w-md">{set(1, 24)}{set(2, 104)}{set(3, 222)}</svg>;
}

function Tank() {
  // Kotak miring: depan 180 x 150, kedalaman digeser (50, -36). Air = 3/4 tinggi.
  return (
    <svg viewBox="0 0 330 232" role="img" aria-label="Akuarium berbentuk balok, panjang 60 cm, lebar 40 cm, tinggi 50 cm. Air mengisi tiga perempat tingginya." className="mx-auto w-full max-w-xs">
      <polygon points="40,84 90,48 270,48 220,84" fill="#bfe3f5" />
      <rect x="40" y="84" width="180" height="112" fill="#8fcdec" />
      <polygon points="220,84 270,48 270,160 220,196" fill="#6db9de" />
      <g fill="none" stroke={ink} strokeWidth="2.5" strokeLinejoin="round">
        <rect x="40" y="46" width="180" height="150" /><polygon points="40,46 90,10 270,10 220,46" /><polyline points="270,10 270,160 220,196" />
      </g>
      <text x="130" y="220" textAnchor="middle" {...label}>60 cm</text>
      <text x="254" y="196" {...label}>40 cm</text>
      <text x="278" y="90" {...label}>50 cm</text>
    </svg>
  );
}

function Pizza() {
  return (
    <svg viewBox="0 0 260 190" role="img" aria-label="Potongan pizza berbentuk juring dengan sudut 90 derajat dan jari-jari 14 cm" className="mx-auto w-full max-w-[17rem]">
      <circle cx="120" cy="96" r="84" fill="none" stroke="#9db5aa" strokeWidth="2" strokeDasharray="5 6" />
      <path d="M120 96 L120 12 A84 84 0 0 1 204 96 Z" fill="#c9812f" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M120 96 L120 24 A72 72 0 0 1 192 96 Z" fill="#ffd34f" />
      <circle cx="142" cy="50" r="9" fill="#d2483b" /><circle cx="170" cy="72" r="9" fill="#d2483b" /><circle cx="140" cy="78" r="7" fill="#d2483b" />
      <path d="M120 82 H134 V96" fill="none" stroke={ink} strokeWidth="2.5" />
      <text x="162" y="118" textAnchor="middle" {...label}>14 cm</text>
      <text x="110" y="92" textAnchor="end" {...label}>90°</text>
    </svg>
  );
}

function Marbles() {
  const colors = [...Array(5).fill(["#d2483b", "M"]), ...Array(3).fill(["#2f6fc4", "B"]), ...Array(2).fill(["#208f6d", "H"])] as [string, string][];
  return (
    <svg viewBox="0 0 330 120" role="img" aria-label="Kotak berisi 5 kelereng merah bertanda M, 3 biru bertanda B, dan 2 hijau bertanda H" className="mx-auto w-full max-w-sm">
      <path d="M20 14 V106 H310 V14" fill="#fff8e6" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
      {colors.map(([fill, letter], i) => { const x = 55 + (i % 5) * 55, y = i < 5 ? 38 : 82; return <g key={i}><circle cx={x} cy={y} r="17" fill={fill} /><text x={x} y={y + 5} textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700">{letter}</text></g>; })}
    </svg>
  );
}

export function CekScene({ scene }: { scene: Scene }) {
  return <div className="mt-4 rounded-xl bg-base-200 p-3">{scene === "tables" ? <Tables /> : scene === "tank" ? <Tank /> : scene === "pizza" ? <Pizza /> : <Marbles />}</div>;
}
