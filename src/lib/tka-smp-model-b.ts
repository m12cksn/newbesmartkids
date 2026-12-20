/**
 * Model B Simulasi TKA SMP: satu templat tambahan per indikator, bergaya Paket 1 simulasi resmi
 * (bacaan konteks, estimasi, FPB bentuk pangkat, faktor sekutu, kesebangunan segitiga siku-siku, barisan aritmetika,
 * rata-rata dengan data yang kurang, frekuensi relatif). Semua soal orisinal dengan angka acak.
 * Kunci jawaban dihitung oleh program, bukan ditulis tangan.
 */
import type { TkaFigure, TkaQuestion } from "./tka-types.ts";
import { int, pick, shuffle, gcd, sup, dot, rp, dec, frac, single, multi, stmts } from "./tka-bantu.ts";
import type { R } from "./tka-bantu.ts";

type Gen = (r: R) => TkaQuestion;
const BS: [string, string] = ["Benar", "Salah"];
const neg = (n: number) => String(n).replace(/-/g, "−");
const COL = ["#2563eb", "#0d9488", "#7c3aed", "#ea580c"];

/** Faktorisasi prima dalam bentuk pangkat, misalnya 2² × 3² × 5. */
export function faktorPangkat(n: number): string {
  const parts: string[] = []; let m = n;
  for (let p = 2; p * p <= m; p++) { let e = 0; while (m % p === 0) { m /= p; e++; } if (e) parts.push(e === 1 ? String(p) : `${p}${sup(e)}`); }
  if (m > 1) parts.push(String(m));
  return parts.join(" × ");
}
const fpb3 = (a: number, b: number, c: number) => gcd(gcd(a, b), c);

export const GEN_B: Record<number, Gen> = {
  1: r => { // faktor persekutuan dari bentuk a² − b², c² + d, e × f (bentuk pangkat), MCMA
    for (let t = 0; t < 400; t++) {
      const G = pick(r, [36, 60, 72, 84, 90, 120, 180]), k = [int(r, 2, 9), int(r, 2, 9), int(r, 2, 9)];
      const N = k.map(x => G * x); if (fpb3(N[0], N[1], N[2]) !== G || new Set(N).size < 3) continue;
      // N1 = a² − b² = (a − b)(a + b), dua faktor berparitas sama, b ≥ 1
      const pairs: [number, number][] = []; for (let d = 2; d * d < N[0]; d++) if (N[0] % d === 0 && (N[0] / d - d) % 2 === 0) pairs.push([d, N[0] / d]);
      if (!pairs.length) continue; const [d1, d2] = pick(r, pairs), a = (d1 + d2) / 2, b = (d2 - d1) / 2; if (b < 1 || a > 60) continue;
      const c = Math.floor(Math.sqrt(N[1])) - int(r, 1, 4); if (c < 3) continue; const dd = N[1] - c * c; if (dd <= 0) continue;
      const fs: [number, number][] = []; for (let e = 11; e * e <= N[2]; e++) if (N[2] % e === 0 && N[2] / e < 100) fs.push([e, N[2] / e]); if (!fs.length) continue;
      const [e, f] = pick(r, fs);
      const divs: number[] = []; for (let x = 6; x <= G; x++) if (G % x === 0 && faktorPangkat(x).includes("×")) divs.push(x);
      const nondiv = [G * 2, G * 3, G * 5, G * 7, (G / 2) * 7, (G / 3) * 7].filter(x => Number.isInteger(x) && G % x !== 0 && faktorPangkat(x).includes("×"));
      if (divs.length < 2 || nondiv.length < 2) continue;
      const nOk = int(r, 1, 3), oks = shuffle(r, divs).slice(0, nOk), bad = shuffle(r, nondiv).slice(0, 4 - nOk);
      if (oks.length + bad.length !== 4) continue;
      const items = [...oks.map(x => ({ text: faktorPangkat(x), ok: true })), ...bad.map(x => ({ text: faktorPangkat(x), ok: false }))];
      if (new Set(items.map(x => x.text)).size !== 4) continue;
      return multi(r, `Terdapat tiga bilangan yang dinyatakan dengan (${a}² − ${b}²), (${c}² + ${dd}), dan (${e} × ${f}).\nBilangan manakah yang merupakan faktor persekutuan ketiga bilangan tersebut? Pilih semua jawaban yang benar.`, items,
        `Gunakan a² − b² = (a − b)(a + b): ${a}² − ${b}² = ${d1} × ${d2} = ${dot(N[0])}. ${c}² + ${dd} = ${c * c} + ${dd} = ${dot(N[1])}. ${e} × ${f} = ${dot(N[2])}. Faktorisasi: ${faktorPangkat(N[0])}; ${faktorPangkat(N[1])}; ${faktorPangkat(N[2])}. FPB = ${faktorPangkat(G)} = ${G}. Faktor persekutuan adalah faktor dari ${G}.`,
        { figure: { t: "cards", title: "Tiga bilangan", cards: [{ name: "Bilangan 1", lines: [`${a}² − ${b}²`], color: COL[0] }, { name: "Bilangan 2", lines: [`${c}² + ${dd}`], color: COL[1] }, { name: "Bilangan 3", lines: [`${e} × ${f}`], color: COL[2] }] } });
    }
    throw new Error("Soal B1");
  },
  2: r => { // perbandingan berbalik nilai dengan perubahan di tengah jalan (bacaan proyek)
    for (let t = 0; t < 300; t++) {
      const W = pick(r, [8, 10, 12, 15, 16, 20]), D = pick(r, [30, 36, 40, 45, 48, 60]), d1 = pick(r, [5, 6, 8, 10, 12]), W2 = W + pick(r, [2, 4, 5, 6, 8, 10]);
      const rest = (W * D - W * d1) / W2; if (!Number.isInteger(rest) || d1 >= D) continue;
      const total = d1 + rest, naive = (D * W) / W2;
      const wrong = [rest + d1, D - d1, Number.isInteger(naive) ? naive : D - d1 + 2, Math.round((D - d1) * W2 / W), rest + 2, rest - 2].filter(x => x > 0 && Number.isInteger(x) && x !== rest);
      return single(r, `Proyek renovasi gedung sekolah direncanakan selesai dalam ${D} hari oleh ${W} pekerja. Semua pekerja bekerja dengan kecepatan yang sama. Setelah ${d1} hari bekerja sesuai rencana, jumlah pekerja ditambah sehingga menjadi ${W2} orang.\nBerapa hari lagi sisa pekerjaan akan selesai?`, `${rest} hari`, wrong.map(x => `${x} hari`),
        `Beban kerja seluruhnya = ${W} pekerja × ${D} hari = ${W * D} hari-orang. Selama ${d1} hari terselesaikan ${W} × ${d1} = ${W * d1} hari-orang, sisa ${W * D - W * d1} hari-orang. Dengan ${W2} pekerja: ${W * D - W * d1} ÷ ${W2} = ${rest} hari (proyek selesai pada hari ke-${total}). Makin banyak pekerja, makin singkat waktunya (berbalik nilai).`,
        { figure: { t: "cards", title: "Rencana proyek renovasi", cards: [{ name: "Rencana awal", lines: [`${W} pekerja`, `${D} hari`], color: COL[0] }, { name: `Setelah hari ke-${d1}`, lines: [`menjadi ${W2} pekerja`], color: COL[3] }] } });
    }
    throw new Error("Soal B2");
  },
  3: r => { // estimasi hasil kali desimal, MCMA
    for (let t = 0; t < 300; t++) {
      const P = int(r, 101, 159) * 125, wInt = int(r, 12, 29), wDec = pick(r, [0.4, 0.6, 0.7, 0.8]), w = Number((wInt + wDec).toFixed(1));
      const T = Math.round(P * w), P0 = Math.round(P / 1000) * 1000, w0 = Math.round(w);
      if (P % 1000 === 0 || Math.abs(P - P0) < 200) continue;
      const up = Math.ceil(T / 10000) * 10000 + 10000, lo = Math.floor(T / 10000) * 10000 - 10000, far = Math.round((T - 30000) / 10000) * 10000;
      const it = [
        { text: `Kurang dari ${rp(r() < .6 ? up : lo)}.`, ok: false },
        { text: `Lebih dari ${rp(r() < .6 ? lo : up)}.`, ok: false },
        { text: `Dapat diperkirakan dengan ${w0} × ${dot(P0)}.`, ok: true },
        { text: `Mendekati ${rp(far)}.`, ok: false },
      ];
      it[0].ok = T < Number(it[0].text.replace(/\D/g, "")); it[1].ok = T > Number(it[1].text.replace(/\D/g, ""));
      if (r() < .4) it[2] = { text: `Dapat diperkirakan dengan ${w0 + 2} × ${dot(P0)}.`, ok: false };
      const n = it.filter(x => x.ok).length; if (n < 1 || n > 3) continue;
      return multi(r, `Sebuah toko menjual 1 kg beras seharga ${rp(P)}. Seseorang membeli ${dec(w, 1)} kg beras yang sama.\nPernyataan mana saja yang benar tentang perkiraan total harganya? Pilih semua jawaban yang benar.`, it,
        `Total sebenarnya = ${dec(w, 1)} × ${dot(P)} = ${rp(T)}. Perkiraan wajar: bulatkan ${dec(w, 1)} menjadi ${w0} dan ${dot(P)} menjadi ${dot(P0)}, hasilnya sekitar ${rp(w0 * P0)}. Bandingkan setiap pernyataan dengan ${rp(T)}.`,
        { figure: { t: "cards", title: "Harga beras", cards: [{ name: "Harga per kg", lines: [rp(P)], color: COL[1] }, { name: "Dibeli", lines: [`${dec(w, 1)} kg`], color: COL[0] }] } });
    }
    throw new Error("Soal B3");
  },
  4: r => { // mengurutkan pecahan, desimal, dan persen
    const fr: [number, number][] = [[3, 4], [5, 8], [7, 10], [2, 3], [4, 5], [3, 5], [7, 8], [5, 6]];
    for (let t = 0; t < 300; t++) {
      const [p, q] = pick(r, fr), v1 = p / q, v2 = Number((int(r, 55, 90) / 100 + pick(r, [0, 0.005])).toFixed(3)), v3 = int(r, 55, 90), v4 = Number((int(r, 550, 900) / 1000).toFixed(3));
      const vals = [v1, v2, v3 / 100, v4]; if (new Set(vals.map(x => x.toFixed(4))).size < 4) continue;
      if (vals.some((a, i) => vals.some((b, j) => i !== j && Math.abs(a - b) < 0.004))) continue;
      const nm = shuffle(r, ["Ani", "Budi", "Citra", "Dodi"]), show = [`${p}/${q} bagian`, dec(v2, 3), `${v3}%`, dec(v4, 3)];
      const order = [0, 1, 2, 3].sort((a, b) => vals[a] - vals[b]), txt = (o: number[]) => o.map(i => nm[i]).join(", ");
      const sw = (o: number[], i: number) => { const c = [...o]; [c[i], c[i + 1]] = [c[i + 1], c[i]]; return c; };
      return single(r, `Empat siswa menyatakan bagian soal latihan yang sudah mereka kerjakan dengan cara berbeda (lihat gambar).\nUrutan siswa dari yang paling sedikit mengerjakan sampai yang paling banyak adalah ....`, txt(order), [txt([...order].reverse()), txt(sw(order, 0)), txt(sw(order, 2)), txt(sw(order, 1))],
        `Ubah semua ke desimal: ${nm.map((n, i) => `${n} = ${dec(vals[i], 3)}`).join(", ")}. Urutkan dari terkecil: ${txt(order)}.`,
        { figure: { t: "cards", title: "Bagian soal yang sudah dikerjakan", cards: nm.map((n, i) => ({ name: n, lines: [show[i]], color: COL[i] })) } });
    }
    throw new Error("Soal B4");
  },
  5: r => { // notasi ilmiah
    const items: [string, number, number, string][] = [ // nama, mantissa, pangkat, satuan
      ["jarak Bumi ke Bulan", 3.84, 5, "km"], ["diameter sel darah merah", 7.5, -6, "m"], ["massa satu butir debu", 7.53, -10, "kg"], ["jarak Bumi ke Matahari", 1.496, 8, "km"], ["tebal selembar kertas", 1.2, -4, "m"], ["jumlah penduduk sebuah provinsi", 4.85, 7, "jiwa"], ["ukuran sebuah virus", 1.3, -7, "m"],
    ];
    const [nm, m, e, u] = pick(r, items);
    const plain = (mm: number, ee: number) => { const s = mm.toString().replace(".", ""), dp = mm.toString().split(".")[1]?.length ?? 0; if (ee >= 0) return dot(Number(s + "0".repeat(Math.max(0, ee - dp)))); return "0," + "0".repeat(-ee - 1) + s; };
    const sci = (mm: number, ee: number) => `${dec(mm, 3)} × 10${sup(ee)}`;
    return single(r, `Dalam sebuah buku sains tertulis bahwa ${nm} kira-kira ${plain(m, e)} ${u}.\nBentuk baku (notasi ilmiah) dari bilangan tersebut adalah ....`, `${sci(m, e)} ${u}`, [`${sci(m, e + 1)} ${u}`, `${sci(m, e - 1)} ${u}`, `${sci(m * 10, e)} ${u}`, `${sci(m, -e)} ${u}`],
      `Bentuk baku a × 10ⁿ dengan 1 ≤ a < 10. Geser tanda koma sampai tersisa satu angka bukan nol di depan koma: ${dec(m, 3)}. Koma bergeser ${Math.abs(e)} tempat ke ${e >= 0 ? "kiri, jadi pangkatnya positif" : "kanan, jadi pangkatnya negatif"}: ${sci(m, e)}.`,
      { figure: { t: "cards", title: "Data dari buku sains", cards: [{ name: nm[0].toUpperCase() + nm.slice(1), lines: [`${plain(m, e)} ${u}`], color: COL[2] }] } });
  },
  6: r => { // suku sejenis dan penyederhanaan
    for (let t = 0; t < 200; t++) {
      const a1 = int(r, 3, 9), a2 = int(r, 1, a1 - 1), b = int(r, 2, 7), c1 = int(r, 2, 8), c2 = int(r, 1, 6), k = int(r, 2, 9);
      const exprTxt = `${a1}x² − ${b}xy + ${c1}x − ${a2}x² + ${c2}x + ${k}`;
      const A = a1 - a2, C = c1 + c2; // hasil: A x² − b xy + C x + k (4 suku)
      const s1 = r() < .5, s2 = r() < .5, s3 = r() < .5;
      const list = [
        { text: `Setelah disederhanakan, bentuk tersebut terdiri atas ${s1 ? 4 : 6} suku.`, correct: s1 },
        { text: `Koefisien x² setelah disederhanakan adalah ${s2 ? A : a1 + a2}.`, correct: s2 },
        { text: s3 ? `${c1}x dan ${c2}x merupakan suku sejenis.` : `−${b}xy dan ${c1}x merupakan suku sejenis.`, correct: s3 },
      ];
      if (list.every(x => x.correct) || list.every(x => !x.correct)) continue;
      return stmts(`Diketahui bentuk aljabar ${exprTxt}.\nTentukan Benar atau Salah pada setiap pernyataan.`, list, `Suku sejenis memiliki variabel dan pangkat yang sama. Kelompokkan: (${a1} − ${a2})x² − ${b}xy + (${c1} + ${c2})x + ${k} = ${A}x² − ${b}xy + ${C}x + ${k}, terdiri atas 4 suku. xy dan x bukan suku sejenis.`,
        { optionLabels: BS, figure: { t: "cards", title: "Bentuk aljabar", cards: [{ name: "Bentuk awal", lines: [exprTxt], color: COL[2] }] } });
    }
    throw new Error("Soal B6");
  },
  7: r => { // fungsi atau bukan, himpunan pasangan berurutan
    const A = [1, 2, 3, 4], B = ["a", "b", "c", "d"];
    for (let t = 0; t < 200; t++) {
      const fl = [r() < .5, r() < .5, r() < .5]; if (fl.every(x => x) || fl.every(x => !x)) continue;
      const sets = fl.map(isFn => {
        const pairs: [number, string][] = A.map(x => [x, pick(r, B)]);
        if (isFn) return pairs;
        return r() < .5 ? [...pairs, [pick(r, A), pick(r, B)] as [number, string]] : pairs.filter((_, i) => i !== int(r, 0, 3));
      });
      const isF = (s: [number, string][]) => A.every(x => s.filter(p => p[0] === x).length === 1) && new Set(s.map(p => p[0] + p[1])).size === s.length;
      const uniq = sets.map(s => s.filter((p, i) => s.findIndex(q => q[0] === p[0] && q[1] === p[1]) === i));
      if (uniq.some((s, i) => isF(s) !== fl[i])) continue;
      const txt = (s: [number, string][]) => "{" + s.map(p => `(${p[0]}, ${p[1]})`).join(", ") + "}";
      return stmts(`Diketahui A = {1, 2, 3, 4} dan B = {a, b, c, d}. Tiga relasi dari A ke B dinyatakan dengan himpunan pasangan berurutan pada gambar.\nTentukan apakah setiap relasi merupakan Fungsi atau Bukan fungsi.`, uniq.map((s, i) => ({ text: `Relasi ${["P", "Q", "R"][i]}`, correct: isF(s) })),
        `Relasi disebut fungsi jika setiap anggota A muncul tepat satu kali sebagai unsur pertama. ${uniq.map((s, i) => `Relasi ${["P", "Q", "R"][i]}: ${isF(s) ? "setiap anggota A tepat satu pasangan, fungsi" : A.some(x => s.filter(p => p[0] === x).length > 1) ? "ada anggota A yang punya dua pasangan, bukan fungsi" : "ada anggota A yang tidak punya pasangan, bukan fungsi"}.`).join(" ")}`,
        { optionLabels: ["Fungsi", "Bukan fungsi"], figure: { t: "cards", title: "Relasi dari A ke B", cards: uniq.map((s, i) => ({ name: `Relasi ${["P", "Q", "R"][i]}`, lines: [txt(s)], color: COL[i] })) } });
    }
    throw new Error("Soal B7");
  },
  8: r => { // grafik biaya antar (biaya tetap + per km)
    for (let t = 0; t < 200; t++) {
      const F = pick(r, [8, 10, 12, 15]) * 1000, rate = pick(r, [3, 4, 5]) * 1000, B = pick(r, [40, 45, 50, 60]) * 1000;
      const maxKm = Math.floor((B - F) / rate); if (maxKm < 4 || maxKm > 12) continue;
      const over = maxKm + 1, s1 = r() < .5, s2 = r() < .5, s3 = r() < .5;
      const list = [
        { text: `Dengan anggaran ${rp(B)}, jarak pengantaran terjauh yang bisa dipilih adalah ${s1 ? maxKm : maxKm + 1} km.`, correct: s1 },
        { text: `Pengantaran sejauh ${over} km ${s2 ? "melebihi" : "tidak melebihi"} anggaran.`, correct: s2 },
        { text: `Setiap tambahan jarak 1 km menambah biaya ${rp(s3 ? rate : rate + F)}.`, correct: s3 },
      ];
      if (list.every(x => x.correct) || list.every(x => !x.correct)) continue;
      return stmts(`Grafik menunjukkan biaya jasa antar barang terhadap jarak pengantaran. Seorang pelanggan memiliki anggaran tidak lebih dari ${rp(B)} untuk satu kali pengantaran.\nTentukan Benar atau Salah pada setiap pernyataan.`, list,
        `Dari grafik, biaya pada jarak 0 km adalah ${rp(F)} (biaya tetap) dan biaya naik ${rp(rate)} setiap 1 km, jadi biaya = ${dot(F)} + ${dot(rate)}x. Syarat ${dot(F)} + ${dot(rate)}x ≤ ${dot(B)} memberi x ≤ ${dec((B - F) / rate, 2)}, jadi jarak terjauh ${maxKm} km. Untuk ${over} km biayanya ${rp(F + rate * over)}, melebihi anggaran.`,
        { optionLabels: BS, figure: { t: "xy", title: "Biaya jasa antar", xlabel: "Jarak (km)", ylabel: "Biaya (Rp)", xTicks: [0, 2, 4, 6, 8, 10], yTicks: [0, 1, 2, 3, 4, 5].map(k => F + rate * 2 * k), line: [[0, F], [10, F + rate * 10]], yFormat: "rp" } });
    }
    throw new Error("Soal B8");
  },
  9: r => { // koordinat: rangkaian gerakan robot
    for (let t = 0; t < 200; t++) {
      const x0 = int(r, -6, 6), y0 = int(r, -6, 6), m = [int(r, 2, 6) * (r() < .5 ? 1 : -1), int(r, 2, 6) * (r() < .5 ? 1 : -1), int(r, 1, 4) * (r() < .5 ? 1 : -1)];
      const x = x0 + m[0] + m[2], y = y0 + m[1];
      if (Math.abs(x) > 10 || Math.abs(y) > 10 || x === 0 || y === 0) continue;
      const hz = (d: number) => `${Math.abs(d)} satuan ke ${d > 0 ? "kanan" : "kiri"}`, vt = (d: number) => `${Math.abs(d)} satuan ke ${d > 0 ? "atas" : "bawah"}`;
      const P = (a: number, b: number) => `(${neg(a)}, ${neg(b)})`;
      const qd = x > 0 && y > 0 ? "I" : x < 0 && y > 0 ? "II" : x < 0 && y < 0 ? "III" : "IV";
      return single(r, `Sebuah robot pembersih berada di titik ${P(x0, y0)} pada bidang koordinat. Robot bergerak ${hz(m[0])}, lalu ${vt(m[1])}, kemudian ${hz(m[2])}.\nPosisi akhir robot adalah ....`, P(x, y), [P(y, x), P(x0 + m[0] - m[2], y), P(x, y0 - m[1]), P(-x, y), P(x + 1, y)],
        `Gerakan ke kanan atau kiri mengubah koordinat x: ${neg(x0)} ${m[0] >= 0 ? "+" : "−"} ${Math.abs(m[0])} ${m[2] >= 0 ? "+" : "−"} ${Math.abs(m[2])} = ${neg(x)}. Gerakan ke atas atau bawah mengubah koordinat y: ${neg(y0)} ${m[1] >= 0 ? "+" : "−"} ${Math.abs(m[1])} = ${neg(y)}. Posisi akhir ${P(x, y)}, berada di kuadran ${qd}.`,
        { figure: { t: "table", title: "Urutan gerakan robot", head: ["Langkah", "Gerakan"], rows: [["Mulai", P(x0, y0)], ["1", hz(m[0])], ["2", vt(m[1])], ["3", hz(m[2])]] } });
    }
    throw new Error("Soal B9");
  },
  10: r => { // pertidaksamaan dari konteks anggaran, garis bilangan
    for (let t = 0; t < 200; t++) {
      const F = pick(r, [10, 12, 15, 20]) * 1000, rate = pick(r, [2, 3, 4, 5]) * 1000, k = int(r, 3, 9), slack = pick(r, [0, 0, 1000]);
      const B = F + rate * k + slack; if (slack >= rate) continue;
      const lo = k - 4, hi = k + 4;
      const mk = (p: number, o: boolean, d: "left" | "right"): TkaFigure => ({ t: "numline", min: lo, max: hi, point: p, open: o, dir: d });
      const figs = [mk(k, false, "left"), mk(k, true, "left"), mk(k, false, "right"), mk(k + 2, false, "left")];
      const order = shuffle(r, [0, 1, 2, 3]);
      const q = single(r, `Sewa sepeda di taman: biaya pendaftaran ${rp(F)} dan ${rp(rate)} untuk setiap jam. Rani hanya membawa uang ${rp(B)}. Jika x menyatakan lama sewa (jam), pertidaksamaan ${dot(F)} + ${dot(rate)}x ≤ ${dot(B)}.\nManakah garis bilangan yang menunjukkan himpunan penyelesaian pertidaksamaan tersebut?`, "(gambar benar)", ["(salah1)", "(salah2)", "(salah3)"],
        `Kurangkan ${dot(F)}: ${dot(rate)}x ≤ ${dot(B - F)}. Bagi ${dot(rate)}: x ≤ ${dec((B - F) / rate, 2)}${slack ? `, dan untuk jam bulat x ≤ ${k}` : ""}. Titik ${k} berupa titik penuh (termasuk) dan arsiran ke kiri.`);
      q.options = ["A", "B", "C", "D"]; q.answer = order.indexOf(0); q.optionFigures = order.map(i => figs[i]);
      if (slack) continue; // titik batas harus tepat agar garis bilangan jujur
      return q;
    }
    throw new Error("Soal B10");
  },
  11: r => { // SPLDV: menentukan koefisien dari penyelesaian
    for (let t = 0; t < 300; t++) {
      const x0 = int(r, 2, 7), y0 = -int(r, 1, 4), a = int(r, 2, 9), b = int(r, -5, 5); if (b === 0) continue;
      const p = int(r, 2, 4), q = int(r, 2, 3), c1 = p * x0 + a * y0, c2 = b * x0 - q * y0;
      if (p * -q - a * b === 0) continue;
      const prime = (n: number) => n > 1 && [...Array(n).keys()].slice(2).every(d => n % d);
      const v = 10 * a + b, s3 = r() < .5;
      const list = [
        { text: "a merupakan bilangan prima.", correct: prime(a) },
        { text: "b merupakan bilangan ganjil.", correct: Math.abs(b) % 2 === 1 },
        { text: `10a + b = ${s3 ? v : v + 2}.`, correct: s3 },
      ];
      if (list.every(x => x.correct) || list.every(x => !x.correct)) continue;
      const e2 = `${b === 1 ? "" : b === -1 ? "−" : neg(b)}x − ${q}y = ${neg(c2)}`;
      return stmts(`Misalkan a dan b bilangan real sehingga sistem persamaan linear\n${p}x + ay = ${neg(c1)}\n${e2}\nmempunyai penyelesaian (x, y) = (${x0}, ${neg(y0)}).\nTentukan Benar atau Salah pada setiap pernyataan.`, list,
        `Substitusikan x = ${x0} dan y = ${neg(y0)}. Persamaan pertama: ${p}(${x0}) + a(${neg(y0)}) = ${neg(c1)}, jadi ${neg(y0)}a = ${neg(c1 - p * x0)} dan a = ${a}. Persamaan kedua: b(${x0}) − ${q}(${neg(y0)}) = ${neg(c2)}, jadi ${x0}b = ${neg(c2 + q * y0)} dan b = ${neg(b)}. Maka 10a + b = ${neg(v)}.`,
        { optionLabels: BS, figure: { t: "cards", title: "Sistem persamaan", cards: [{ name: "Persamaan 1", lines: [`${p}x + ay = ${neg(c1)}`], color: COL[0] }, { name: "Persamaan 2", lines: [`bx − ${q}y = ${neg(c2)}`], color: COL[1] }, { name: "Penyelesaian", lines: [`(${x0}, ${neg(y0)})`], color: COL[3] }] } });
    }
    throw new Error("Soal B11");
  },
  12: r => { // faktor sekutu: (x + p)(q + y) + (x + p)(s − y)
    const p = int(r, 1, 9), q = int(r, 2, 8), s = int(r, 1, 7), k = q + s;
    const X = `(x + ${p})`;
    return single(r, `Perhatikan bentuk aljabar berikut.\n${X}(${q} + y) + ${X}(${s} − y)\nBentuk sederhana dari bentuk aljabar tersebut adalah ....`, `${k}(x + ${p})`, [`x + ${p} + ${k}y`, `${k}(x + ${p + k})`, `${k}x + 2y`, `${k}(x + ${p}) + 2y`, `${q * s}(x + ${p})`],
      `Kedua suku memuat faktor sekutu ${X}. Keluarkan: ${X}[(${q} + y) + (${s} − y)] = ${X}(${q} + ${s} + y − y) = ${X}(${k}) = ${k}(x + ${p}). Suku y saling menghabiskan.`,
      { figure: { t: "cards", title: "Bentuk aljabar", cards: [{ name: "Suku 1", lines: [`${X}(${q} + y)`], color: COL[0] }, { name: "Suku 2", lines: [`${X}(${s} − y)`], color: COL[1] }] } });
  },
  13: r => { // fungsi linear dari dua data produksi
    for (let t = 0; t < 200; t++) {
      const m = int(r, 3, 9), c = int(r, 5, 20), x1 = int(r, 2, 5), x2 = x1 + int(r, 2, 6), n = int(r, x2 + 2, 20);
      const y1 = m * x1 + c, y2 = m * x2 + c, ans = m * n + c;
      return single(r, `Sebuah pabrik memproduksi batang logam. Berat total (kg) untuk x batang logam dinyatakan dengan fungsi linear f(x). Diketahui f(${x1}) = ${y1} dan f(${x2}) = ${y2}.\nJika pabrik memproduksi ${n} batang logam, berapa total beratnya?`, `${ans} kg`, [`${m * n} kg`, `${ans + m} kg`, `${(y2 / x2) * n === Math.round((y2 / x2) * n) ? (y2 / x2) * n : ans - c + 1} kg`, `${ans - m} kg`, `${y2 + m * (n - x1)} kg`],
        `Laju = (${y2} − ${y1}) ÷ (${x2} − ${x1}) = ${m}. Konstanta = ${y1} − ${m} × ${x1} = ${c}. Jadi f(x) = ${m}x + ${c}, sehingga f(${n}) = ${m} × ${n} + ${c} = ${ans} kg.`,
        { figure: { t: "table", title: "Data produksi", head: ["Banyak batang (x)", "Berat total (kg)"], rows: [[String(x1), String(y1)], [String(x2), String(y2)], [String(n), "?"]] } });
    }
    throw new Error("Soal B13");
  },
  14: r => { // pola titik segitiga atau korek persegi
    if (r() < .5) {
      const n = int(r, 6, 12), T = (k: number) => (k * (k + 1)) / 2;
      return single(r, `Susunan titik membentuk pola: pola ke-1 terdiri atas 1 titik, pola ke-2 terdiri atas 3 titik, pola ke-3 terdiri atas 6 titik, dan pola ke-4 terdiri atas 10 titik (setiap pola menambah satu baris di bawahnya).\nJika pola tersebut berlanjut, banyak titik pada pola ke-${n} adalah ....`, String(T(n)), [String(T(n - 1)), String(T(n + 1)), String(n * n), String(2 * n + 1), String(T(n) + 1)],
        `Pola ke-n = 1 + 2 + … + n = n(n + 1) ÷ 2. Pola ke-${n} = ${n} × ${n + 1} ÷ 2 = ${T(n)}.`, { figure: { t: "dots", groups: [1, 2, 3, 4].map((k, i) => ({ label: `Pola ke-${k}: ${T(k)} titik`, n: T(k), color: COL[i] })) } });
    }
    const n = pick(r, [20, 25, 30, 40, 50, 60]);
    return single(r, `Batang korek api disusun membentuk persegi yang berjajar: 1 persegi memerlukan 4 batang, 2 persegi memerlukan 7 batang, dan 3 persegi memerlukan 10 batang.\nBerapa batang korek api yang diperlukan untuk ${n} persegi berjajar?`, `${3 * n + 1} batang`, [`${4 * n} batang`, `${3 * n} batang`, `${3 * n + 3} batang`, `${4 * n - 1} batang`],
      `Setiap persegi cukup menambah 3 batang (atas, bawah, kanan), karena sisi kirinya memakai sisi kanan persegi sebelumnya. Ditambah 1 batang sisi paling kiri: 3 × ${n} + 1 = ${3 * n + 1}.`, { figure: { t: "cards", title: "Pola korek api", cards: [1, 2, 3].map((k, i) => ({ name: `${k} persegi`, lines: [`${3 * k + 1} batang`], color: COL[i] })) } });
  },
  15: r => { // barisan aritmetika: potongan kayu
    for (let t = 0; t < 200; t++) {
      const a = pick(r, [200, 240, 250, 300, 180]), d = pick(r, [8, 10, 12, 15]), n = int(r, 8, 12), U = (k: number) => a - (k - 1) * d;
      if (U(n) <= 20) continue;
      const k1 = int(r, 3, 6), i = int(r, 1, 3), j = int(r, n - 2, n);
      const s1 = r() < .5, s2 = r() < .5, s3 = r() < .5;
      const list = [
        { text: `Panjang potongan ke-${k1} adalah ${s1 ? U(k1) : U(k1) + d} cm.`, correct: s1 },
        { text: `Panjang potongan terakhir adalah ${s2 ? U(n) : U(n) - d} cm.`, correct: s2 },
        { text: `Selisih panjang potongan ke-${i} dan ke-${j} adalah ${s3 ? (j - i) * d : (j - i + 1) * d} cm.`, correct: s3 },
      ];
      if (list.every(x => x.correct) || list.every(x => !x.correct)) continue;
      return stmts(`Seorang tukang memotong papan kayu. Potongan pertama panjangnya ${a} cm, dan setiap potongan berikutnya ${d} cm lebih pendek dari potongan sebelumnya. Tukang tersebut menghasilkan ${n} potongan kayu.\nTentukan Benar atau Salah pada setiap pernyataan.`, list,
        `Ini barisan aritmetika dengan a = ${a} dan beda −${d}: Uₙ = ${a} − (n − 1) × ${d}. U${k1} = ${U(k1)} cm, U${n} = ${U(n)} cm. Selisih suku ke-${i} dan ke-${j} = (${j} − ${i}) × ${d} = ${(j - i) * d} cm.`,
        { optionLabels: BS, figure: { t: "bars", title: "Panjang potongan kayu (cm)", labels: [1, 2, 3, 4].map(k => `ke-${k}`), values: [1, 2, 3, 4].map(U), unit: "cm" } });
    }
    throw new Error("Soal B15");
  },
  16: r => { // sudut bertolak belakang dengan variabel
    for (let t = 0; t < 200; t++) {
      const x = int(r, 8, 30), p = int(r, 2, 4), q = p + int(r, 1, 3), c1 = int(r, 5, 40), c2 = q * x - p * x - c1 + 2 * c1; // p x + c1 = q x − (c2 - ...) diatur di bawah
      void c2;
      const ang = p * x + c1, d = q * x - ang; if (d <= 0 || ang >= 170 || ang <= 20) continue;
      const askAngle = r() < .5;
      const corr = askAngle ? `${180 - ang}°` : `${x}`;
      const wrong = askAngle ? [`${ang}°`, `${180 - ang + 10}°`, `${180 - ang - 10}°`, `${180 - x}°`] : [`${x + 2}`, `${x - 3}`, `${Math.round((180 - c1 + d) / (p + q))}`, `${x + 10}`];
      return single(r, `Dua garis lurus berpotongan di titik O. Dua sudut yang saling bertolak belakang besarnya (${p}x + ${c1})° dan (${q}x − ${d})°.\n${askAngle ? "Besar sudut pelurus dari sudut (" + p + "x + " + c1 + ")° adalah ...." : "Nilai x adalah ...."}`, corr, wrong,
        `Sudut bertolak belakang sama besar: ${p}x + ${c1} = ${q}x − ${d}, sehingga ${q - p}x = ${c1 + d} dan x = ${x}. Besar sudut = ${p}(${x}) + ${c1} = ${ang}°${askAngle ? `. Sudut pelurusnya = 180° − ${ang}° = ${180 - ang}°` : ""}.`,
        { figure: { t: "cards", title: "Dua garis berpotongan", cards: [{ name: "Sudut 1", lines: [`(${p}x + ${c1})°`], color: COL[0] }, { name: "Sudut 2 (bertolak belakang)", lines: [`(${q}x − ${d})°`], color: COL[1] }] } });
    }
    throw new Error("Soal B16");
  },
  17: r => { // jaring-jaring prisma segitiga dan luas karton
    for (let t = 0; t < 200; t++) {
      const k = pick(r, [1, 2]), a = 3 * k * 2, b = 4 * k * 2, c = 5 * k * 2, h = pick(r, [10, 12, 15, 20]);
      const LP = a * b + (a + b + c) * h, P = pick(r, [50, 60, 80, 100]), Lk = pick(r, [80, 100, 120]), area = P * Lk, n = Math.floor(area / LP);
      if (n < 3 || n > 30) continue;
      const order = [1, 2, 3];
      return single(r, `Kemasan makanan berbentuk prisma segitiga dengan alas segitiga siku-siku bersisi ${a} cm, ${b} cm, dan ${c} cm, serta tinggi prisma ${h} cm. Setiap kemasan dibuat dari satu jaring-jaring utuh seperti gambar. Tersedia karton berukuran ${P} cm × ${Lk} cm. Anggap sisa potongan karton boleh disambung, sehingga hanya luas karton yang diperhitungkan.\nPaling banyak berapa kemasan yang dapat dibuat?`, `${n} kemasan`, [`${n + 1} kemasan`, `${Math.floor(area / ((a + b + c) * h))} kemasan`, `${Math.floor(area / (a * b * h / 2))} kemasan`, `${n - 2} kemasan`, `${n + 3} kemasan`],
        `Luas jaring-jaring = 2 × luas alas + keliling alas × tinggi = 2 × (½ × ${a} × ${b}) + (${a} + ${b} + ${c}) × ${h} = ${a * b} + ${(a + b + c) * h} = ${LP} cm². Luas karton = ${P} × ${Lk} = ${dot(area)} cm². Banyak kemasan = ⌊${dot(area)} ÷ ${LP}⌋ = ${n}.`, { figure: { t: "net", order } });
    }
    throw new Error("Soal B17");
  },
  18: r => { // sudut pada dua garis sejajar, Benar/Salah
    for (let k = 0; k < 100; k++) {
      const a = int(r, 3, 12) * 5 + 20, b = int(r, 3, 12) * 5 + 20, c = 180 - a - b; if (c < 25 || c > 100) continue;
      const s1 = r() < .5, s3 = r() < .5;
      const list = [
        { text: `Besar sudut x adalah ${s1 ? c : 180 - a}°.`, correct: s1 || 180 - a === c },
        { text: `Sudut ${a}° sama besar dengan salah satu sudut dalam segitiga karena sudut dalam berseberangan.`, correct: true },
        { text: `Jumlah sudut ${a}°, ${b}°, dan x adalah ${s3 ? 180 : 360}°.`, correct: s3 },
      ];
      if (list.every(x => x.correct)) continue;
      return stmts(`Garis l dan garis m sejajar. Sebuah segitiga berada di antara kedua garis dengan satu titik sudut pada garis l. Dua sudut terhadap garis l ditunjukkan ${a}° dan ${b}°, dan sudut segitiga di titik pada garis l adalah x.\nTentukan Benar atau Salah pada setiap pernyataan.`, list,
        `Karena l sejajar m, sudut ${a}° dan ${b}° sama besar dengan dua sudut alas segitiga (sudut dalam berseberangan). Jumlah sudut segitiga 180°, jadi x = 180° − ${a}° − ${b}° = ${c}°.`,
        { optionLabels: BS, figure: { t: "parallel", a, b } });
    }
    throw new Error("Soal B18");
  },
  19: r => { // Pythagoras: tangga bersandar pada dinding
    const tr = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as [number, number, number][]), k = pick(r, [20, 25, 30, 40, 50]);
    const foot = tr[0] * k, H = tr[1] * k, L = tr[2] * k, askH = r() < .5;
    const corr = askH ? H : L, wrong = askH ? [L - foot, H + k, Math.round(Math.sqrt(L * L + foot * foot)), L] : [foot + H, H, Math.round(Math.sqrt(H * H - foot * foot)), L + k];
    return single(r, askH ? `Sebuah tangga sepanjang ${dot(L)} cm disandarkan pada dinding tegak. Jarak kaki tangga ke dinding ${dot(foot)} cm.\nBerapa tinggi ujung atas tangga dari lantai?` : `Ujung atas sebuah tangga menyentuh dinding tegak pada ketinggian ${dot(H)} cm. Jarak kaki tangga ke dinding ${dot(foot)} cm.\nBerapa panjang tangga tersebut?`,
      `${dot(corr)} cm`, wrong.map(x => `${dot(x)} cm`),
      `Dinding, lantai, dan tangga membentuk segitiga siku-siku dengan tangga sebagai sisi miring. ${askH ? `Tinggi = √(${L}² − ${foot}²) = ${H} cm` : `Panjang = √(${foot}² + ${H}²) = ${L} cm`}. Perhatikan perbandingan ${tr.join(" : ")} (tripel Pythagoras) dikali ${k}.`,
      { figure: { t: "cards", title: "Tangga bersandar", cards: [{ name: "Jarak kaki tangga", lines: [`${dot(foot)} cm`], color: COL[0] }, askH ? { name: "Panjang tangga", lines: [`${dot(L)} cm`], color: COL[1] } : { name: "Tinggi di dinding", lines: [`${dot(H)} cm`], color: COL[1] }] } });
  },
  20: r => { // translasi titik ke salah satu titik bernama
    for (let t = 0; t < 200; t++) {
      const x0 = int(r, -3, 7), y0 = int(r, -3, 8), v: [number, number] = [int(r, 2, 5) * (r() < .5 ? 1 : -1), int(r, 2, 5) * (r() < .5 ? 1 : -1)];
      const tgt: [number, number] = [x0 + v[0], y0 + v[1]]; if (Math.abs(tgt[0]) > 10 || Math.abs(tgt[1]) > 10) continue;
      const decoys: [number, number][] = [[x0 + v[1], y0 + v[0]], [x0 - v[0], y0 - v[1]], [x0 + v[0], y0 - v[1]]];
      const pts = shuffle(r, [tgt, ...decoys]); if (new Set(pts.map(p => p.join())).size < 4) continue;
      const nm = ["A", "B", "C", "D"], ans = nm[pts.findIndex(p => p === tgt)];
      const P = (p: [number, number]) => `(${neg(p[0])}, ${neg(p[1])})`;
      return single(r, `Robot pembersih berada di titik ${P([x0, y0])}. Robot kemudian bergerak mengikuti translasi T = ${P(v)}.\nPosisi robot setelah berpindah sesuai translasi tersebut adalah ....`, `titik ${ans}`, nm.filter(n => n !== ans).map(n => `titik ${n}`),
        `Translasi T = ${P(v)} menambah koordinat x dengan ${neg(v[0])} dan koordinat y dengan ${neg(v[1])}: (${neg(x0)} + ${neg(v[0])}, ${neg(y0)} + ${neg(v[1])}) = ${P(tgt)}, yaitu titik ${ans}.`,
        { figure: { t: "table", title: "Titik-titik di ruangan", head: ["Titik", "Koordinat"], rows: pts.map((p, i) => [nm[i], P(p)]) } });
    }
    throw new Error("Soal B20");
  },
  21: r => { // panjang busur dan luas juring, Benar/Salah
    for (let t = 0; t < 200; t++) {
      const R0 = pick(r, [7, 14, 21, 28]), a = pick(r, [30, 45, 60, 90, 120]), b = pick(r, [60, 90, 120, 180]); if (a === b) continue;
      const arc = (d: number) => (d / 360) * 2 * (22 / 7) * R0, area = (d: number) => (d / 360) * (22 / 7) * R0 * R0;
      const A1 = arc(a), L2 = area(b); if (!Number.isInteger(A1 * 3) || !Number.isInteger(L2 * 3)) continue;
      const ratio = b / a, s1 = r() < .5, s2 = r() < .5, s3 = r() < .5;
      const word = (v: number) => (v === 2 ? "dua kali" : v === 3 ? "tiga kali" : v === 4 ? "empat kali" : v === 1.5 ? "satu setengah kali" : v === 6 ? "enam kali" : "");
      if (!word(ratio)) continue;
      const list = [
        { text: `Panjang busur juring P adalah ${dec(s1 ? A1 : A1 * 2, 2)} cm.`, correct: s1 },
        { text: `Panjang busur juring Q ${s2 ? word(ratio) : ["dua kali", "tiga kali", "empat kali", "enam kali"].find(w => w !== word(ratio))} panjang busur juring P.`, correct: s2 },
        { text: `Luas juring Q adalah ${dec(s3 ? L2 : L2 + 11, 2)} cm².`, correct: s3 },
      ];
      if (list.every(x => x.correct) || list.every(x => !x.correct)) continue;
      return stmts(`Sebuah lingkaran berjari-jari ${R0} cm memiliki juring P dengan sudut pusat ${a}° dan juring Q dengan sudut pusat ${b}°. Gunakan π = 22/7.\nTentukan Benar atau Salah pada setiap pernyataan.`, list,
        `Busur P = ${a}/360 × 2 × 22/7 × ${R0} = ${dec(A1, 2)} cm. Panjang busur sebanding dengan sudut pusat: ${b}° : ${a}° = ${dec(ratio, 2)}, jadi busur Q ${word(ratio)} busur P. Luas juring Q = ${b}/360 × 22/7 × ${R0}² = ${dec(L2, 2)} cm².`,
        { optionLabels: BS, figure: { t: "sectors", items: [{ label: "P", deg: a, show: true, color: "#d6a46a" }, { label: "Q", deg: b, show: true, color: "#3b82f6" }] } });
    }
    throw new Error("Soal B21");
  },
  22: r => { // kesebangunan segitiga siku-siku dengan garis tinggi
    for (let t = 0; t < 200; t++) {
      // segitiga 15 : 20 : 25 dengan garis tinggi 12 dan BD 9, dikali k
      const k = pick(r, [0.4, 0.8, 1, 1.2, 1.6, 2]), ab = 15 * k, ac = 20 * k, bc = 25 * k, bd = 9 * k, ad = 12 * k;
      const s2 = r() < .5, s3 = r() < .5;
      const list = [
        { text: "Segitiga ABD dan segitiga CAD sebangun.", correct: true },
        { text: `Panjang sisi BC adalah ${dec(s2 ? bc : bc - 2 * k, 1)} cm.`, correct: s2 },
        { text: `Panjang sisi AC adalah ${dec(s3 ? ac : ac + 2 * k, 1)} cm.`, correct: s3 },
      ];
      if (list.every(x => x.correct)) continue;
      return stmts(`Segitiga ABC siku-siku di A. Titik D terletak pada BC sehingga AD tegak lurus BC. Diketahui AB = ${dec(ab, 1)} cm dan BD = ${dec(bd, 1)} cm.\nTentukan Benar atau Salah pada setiap pernyataan.`, list,
        `Segitiga ABD, CAD, dan CBA sebangun (sudut siku-siku dan satu sudut yang sama). Dari kesebangunan ABD dan CBA: AB² = BD × BC, jadi BC = ${dec(ab, 1)}² ÷ ${dec(bd, 1)} = ${dec(bc, 1)} cm. AC = √(BC² − AB²) = √(${dec(bc * bc, 2)} − ${dec(ab * ab, 2)}) = ${dec(ac, 1)} cm. (AD = ${dec(ad, 1)} cm.)`,
        { optionLabels: BS, figure: { t: "cards", title: "Segitiga ABC siku-siku di A, AD tegak lurus BC", cards: [{ name: "AB", lines: [`${dec(ab, 1)} cm`], color: COL[0] }, { name: "BD", lines: [`${dec(bd, 1)} cm`], color: COL[1] }] } });
    }
    throw new Error("Soal B22");
  },
  23: r => { // volume gabungan balok dan limas, banyak bata
    for (let t = 0; t < 300; t++) {
      const s = pick(r, [4, 5, 6]), hb = pick(r, [4, 5, 6]), hl = pick(r, [3, 6]), bata = pick(r, [[40, 20, 10], [50, 20, 10], [60, 20, 10]] as [number, number, number][]);
      const V = s * s * hb + (s * s * hl) / 3, vb = (bata[0] * bata[1] * bata[2]) / 1e6, n = V / vb;
      if (!Number.isInteger(V) || Math.abs(n - Math.round(n)) > 1e-9) continue;
      const N = Math.round(n);
      return single(r, `Sebuah monumen berbentuk balok beralas persegi ${s} m × ${s} m dengan tinggi ${hb} m, di atasnya terdapat limas beralas sama dengan tinggi ${hl} m. Monumen dibuat pejal dari bata ringan berukuran ${bata.join(" cm × ")} cm.\nBerapa jumlah minimal bata ringan yang diperlukan?`, `${dot(N)} buah`, [`${dot(Math.round((s * s * (hb + hl)) / vb))} buah`, `${dot(Math.round((s * s * hb) / vb))} buah`, `${dot(Math.round((s * s * hb + s * s * hl / 2) / vb))} buah`, `${dot(N + 1200)} buah`],
        `Volume balok = ${s} × ${s} × ${hb} = ${s * s * hb} m³. Volume limas = ⅓ × ${s} × ${s} × ${hl} = ${(s * s * hl) / 3} m³. Total ${V} m³. Volume satu bata = ${dec(vb, 3)} m³. Banyak bata = ${V} ÷ ${dec(vb, 3)} = ${dot(N)} buah.`,
        { figure: { t: "tank", title: "Bagian balok monumen", l: `${s} m`, w: `${s} m`, h: `${hb} m`, color: "#a8a29e" } });
    }
    throw new Error("Soal B23");
  },
  24: r => { // kolam balok dan debit air, Benar/Salah
    for (let t = 0; t < 300; t++) {
      const p = pick(r, [4, 5, 6, 8]), l = pick(r, [2, 3, 4]), d = pick(r, [1, 1.2, 1.5]), q = pick(r, [40, 50, 60, 80, 100]);
      const V = Math.round(p * l * d * 1000), mins = V / q; if (!Number.isInteger(mins) || mins % 2) continue;
      const s1 = r() < .5, s2 = r() < .5, s3 = r() < .5;
      const list = [
        { text: `Volume kolam saat penuh adalah ${dot(s1 ? V : V / 10)} liter.`, correct: s1 },
        { text: `Kolam penuh dalam waktu ${s2 ? mins : mins + 30} menit.`, correct: s2 },
        { text: `Setelah ${mins / 2} menit, kolam terisi ${s3 ? "setengah" : "sepertiga"} bagian.`, correct: s3 },
      ];
      if (list.every(x => x.correct) || list.every(x => !x.correct)) continue;
      return stmts(`Kolam ikan berbentuk balok berukuran panjang ${p} m, lebar ${l} m, dan kedalaman ${dec(d, 1)} m. Kolam kosong diisi air dengan debit ${q} liter per menit.\nTentukan Benar atau Salah pada setiap pernyataan.`, list,
        `Volume = ${p} × ${l} × ${dec(d, 1)} = ${dec(p * l * d, 2)} m³ = ${dot(V)} liter (1 m³ = 1.000 liter). Waktu = ${dot(V)} ÷ ${q} = ${mins} menit. Debit tetap, jadi setengah waktunya (${mins / 2} menit) mengisi setengah kolam.`,
        { optionLabels: BS, figure: { t: "tank", title: "Kolam ikan", l: `${p} m`, w: `${l} m`, h: `${dec(d, 1)} m`, color: "#0ea5e9" } });
    }
    throw new Error("Soal B24");
  },
  25: r => { // membaca diagram garis, MCMA
    for (let t = 0; t < 300; t++) {
      const bl = ["Januari", "Februari", "Maret", "April", "Mei"], v = [int(r, 10, 14) * 10];
      for (let i = 1; i < 5; i++) v.push(v[i - 1] + pick(r, [-20, -15, -10, 10, 15, 20, 25, 30]));
      if (v.some(x => x < 60 || x > 220)) continue;
      const inc = v.slice(1).map((x, i) => x - v[i]), mx = Math.max(...inc); if (inc.filter(x => x === mx).length !== 1 || mx <= 0) continue;
      const im = inc.indexOf(mx), always = inc.every(x => x > 0), pct = pick(r, [20, 25, 40]), may = v[4] * pct / 100; if (!Number.isInteger(may)) continue;
      const wi = (im + 1 + int(r, 1, 3)) % 4;
      const items = [
        { text: `Kenaikan jumlah pengunjung paling besar terjadi dari ${bl[im]} ke ${bl[im + 1]}.`, ok: true },
        { text: `Kenaikan jumlah pengunjung paling besar terjadi dari ${bl[wi]} ke ${bl[wi + 1]}.`, ok: wi === im },
        { text: "Jumlah pengunjung selalu naik setiap bulan.", ok: always },
        { text: `Jika ${pct}% pengunjung bulan Mei membeli pulpen, maka pulpen terjual ${may} buah.`, ok: true },
      ];
      if (wi === im) continue;
      const n = items.filter(x => x.ok).length; if (n < 1 || n > 3) continue;
      return multi(r, `Diagram garis menunjukkan jumlah pengunjung koperasi sekolah selama lima bulan. Setiap pengunjung membeli satu barang.\nPilih semua pernyataan yang benar.`, items,
        `Kenaikan tiap bulan: ${inc.map((x, i) => `${bl[i]}→${bl[i + 1]} ${x > 0 ? "+" : "−"}${Math.abs(x)}`).join(", ")}. Kenaikan terbesar ${bl[im]}→${bl[im + 1]}. ${always ? "Semua naik." : "Ada bulan yang turun, jadi tidak selalu naik."} ${pct}% × ${v[4]} = ${may}.`,
        { figure: { t: "line", title: "Jumlah pengunjung koperasi per bulan", labels: bl.map(b => b.slice(0, 3)), values: v, ymin: 0, ymax: 240, step: 40, unit: "orang" } });
    }
    throw new Error("Soal B25");
  },
  26: r => { // modus dari tabel frekuensi
    for (let t = 0; t < 200; t++) {
      const sz = [36, 37, 38, 39, 40, 41], f = sz.map(() => int(r, 2, 12)), mx = Math.max(...f); if (f.filter(x => x === mx).length !== 1) continue;
      const mode = sz[f.indexOf(mx)], total = f.reduce((a, b) => a + b, 0), mean = sz.reduce((s, x, i) => s + x * f[i], 0) / total;
      return single(r, `Tabel menunjukkan ukuran sepatu siswa kelas IX. Toko koperasi ingin menyediakan paling banyak sepatu dengan ukuran yang paling sering dipakai siswa.\nUkuran sepatu yang paling banyak disediakan adalah ....`, `Ukuran ${mode}`, [`Ukuran ${sz[f.indexOf(Math.min(...f))]}`, `Ukuran ${Math.round(mean) === mode ? mode + 1 : Math.round(mean)}`, `Ukuran ${mx}`, `Ukuran ${sz[(f.indexOf(mx) + 2) % 6]}`],
        `Ukuran yang paling sering dipakai adalah modus, yaitu ukuran dengan frekuensi terbesar: ukuran ${mode} dipakai ${mx} siswa. Ukuran ${mx} bukan jawaban karena ${mx} adalah banyak siswa, bukan ukuran sepatu.`,
        { figure: { t: "table", title: "Ukuran sepatu siswa", head: ["Ukuran", "Banyak siswa"], rows: sz.map((x, i) => [String(x), String(f[i])]) } });
    }
    throw new Error("Soal B26");
  },
  27: r => { // rata-rata: memilih dua barang tambahan
    for (let t = 0; t < 300; t++) {
      const kc = pick(r, [40, 45, 50]), gap = pick(r, [10, 8]), sd = kc + gap, bs = sd + gap, n = 10, M = sd + pick(r, [0, 2, -2]);
      const have = [int(r, 0, 3), int(r, 2, 5), int(r, 0, 3)]; if (have[0] + have[1] + have[2] !== n - 2) continue;
      const need = M * n - (have[0] * kc + have[1] * sd + have[2] * bs);
      const combos: [string, number][] = [["2 telur kecil", 2 * kc], ["2 telur sedang", 2 * sd], ["2 telur besar", 2 * bs], ["1 telur besar dan 1 telur kecil", bs + kc], ["1 telur besar dan 1 telur sedang", bs + sd], ["1 telur sedang dan 1 telur kecil", sd + kc]];
      const ok = combos.filter(c => c[1] === need); if (ok.length !== 1) continue;
      const others = combos.filter((c, i) => c[1] !== need && combos.findIndex(d => d[1] === c[1]) === i);
      if (others.length < 3) continue;
      return single(r, `Rata-rata berat telur kecil ${kc} gram, telur sedang ${sd} gram, dan telur besar ${bs} gram. Setiap kemasan berisi ${n} butir dengan aturan rata-rata berat per telur ${M} gram. Satu kemasan sudah berisi ${have[2]} telur besar, ${have[1]} telur sedang, dan ${have[0]} telur kecil.\nDua telur tambahan yang harus dipilih agar aturan terpenuhi adalah ....`, ok[0][0], others.map(c => c[0]),
        `Berat total yang diperlukan = ${M} × ${n} = ${M * n} gram. Berat yang sudah ada = ${have[2]}×${bs} + ${have[1]}×${sd} + ${have[0]}×${kc} = ${M * n - need} gram. Kekurangan = ${need} gram untuk 2 telur, yaitu ${ok[0][0]}.`,
        { figure: { t: "table", title: "Isi kemasan saat ini", head: ["Jenis telur", "Berat rata-rata", "Sudah ada"], rows: [["Kecil", `${kc} g`, String(have[0])], ["Sedang", `${sd} g`, String(have[1])], ["Besar", `${bs} g`, String(have[2])]] } });
    }
    throw new Error("Soal B27");
  },
  28: r => { // peluang dua kondisi: barang baik dan rusak
    for (let t = 0; t < 200; t++) {
      const N = pick(r, [500, 800, 1000, 1200]), bad = pick(r, [10, 16, 20, 24, 25, 40, 50]); if (bad >= N / 4) continue;
      const askBad = r() < .6, num = askBad ? bad : N - bad;
      return single(r, `Tim pemeriksa kualitas memeriksa ${dot(N)} lampu: ${dot(N - bad)} lampu baik dan ${bad} lampu rusak. Semua lampu kemudian tercampur dalam satu wadah.\nJika satu lampu diambil secara acak, peluang terambil lampu ${askBad ? "rusak" : "baik"} adalah ....`, frac(num, N), [frac(N - num, N), frac(num, N - num), frac(num + (askBad ? 1 : -1), N), frac(1, num)],
        `Peluang = banyak lampu ${askBad ? "rusak" : "baik"} ÷ banyak semua lampu = ${num}/${dot(N)} = ${frac(num, N)}.`,
        { figure: { t: "cards", title: "Hasil pemeriksaan lampu", cards: [{ name: "Baik", lines: [`${dot(N - bad)} lampu`], color: "#16a34a" }, { name: "Rusak", lines: [`${bad} lampu`], color: "#dc2626" }] } });
    }
    throw new Error("Soal B28");
  },
  29: r => { // frekuensi relatif dan harapan dari tabel, MCMA
    for (let t = 0; t < 400; t++) {
      const uji = [100, 150, 250], gagal = uji.map(u => Math.round(u * pick(r, [0.06, 0.08, 0.1, 0.12, 0.14, 0.16]))), tot = 500, g = gagal.reduce((a, b) => a + b, 0);
      const fr = g / tot, add = pick(r, [1000, 2000]), exp = fr * add; if (!Number.isInteger(exp)) continue;
      const r1 = gagal[0] / uji[0], r3 = gagal[2] / uji[2]; if (Math.abs(r1 - r3) < 1e-9) continue;
      const wrongSucc = Number((1 - fr + pick(r, [0.03, 0.04, -0.02])).toFixed(3));
      const items = [
        { text: `Frekuensi relatif kegagalan dari seluruh pengujian adalah ${dec(fr, 3)}.`, ok: true },
        { text: "Frekuensi relatif kegagalan pada Tahap III lebih besar daripada pada Tahap I.", ok: r3 > r1 },
        { text: `Jika dilakukan ${dot(add)} pengujian tambahan, frekuensi harapan sensor gagal adalah ${dot(exp)} kali.`, ok: true },
        { text: `Peluang sensor berhasil pada satu kali deteksi berikutnya adalah ${dec(wrongSucc, 3)}.`, ok: false },
      ];
      return multi(r, `Sebuah sensor diuji untuk mendeteksi kendaraan yang lewat dalam tiga tahap (lihat tabel). Data digunakan untuk memperkirakan peluang sensor gagal.\nPilih semua pernyataan yang benar.`, items,
        `Total gagal = ${gagal.join(" + ")} = ${g} dari ${tot} uji, frekuensi relatif = ${g}/${tot} = ${dec(fr, 3)}. Tahap I: ${gagal[0]}/${uji[0]} = ${dec(r1, 3)}; Tahap III: ${gagal[2]}/${uji[2]} = ${dec(r3, 3)}. Frekuensi harapan = ${dec(fr, 3)} × ${dot(add)} = ${dot(exp)}. Peluang berhasil = 1 − ${dec(fr, 3)} = ${dec(1 - fr, 3)}.`,
        { figure: { t: "table", title: "Hasil pengujian sensor", head: ["Tahap", "Jumlah uji", "Berhasil", "Gagal"], rows: ["I", "II", "III"].map((s, i) => [s, String(uji[i]), String(uji[i] - gagal[i]), String(gagal[i])]) } });
    }
    throw new Error("Soal B29");
  },
  30: r => { // jumlah awal dari peluang setelah pengambilan
    for (let t = 0; t < 300; t++) {
      const pn = int(r, 1, 3), pd = pn + int(r, 2, 5); if (gcd(pn, pd) !== 1) continue;
      const k = int(r, 3, 8), T = pd * k, red = pn * k, taken = int(r, 2, 5), init = red + taken; if (T < 12 || T > 48) continue;
      return single(r, `Dalam sebuah kotak terdapat kupon undian berwarna merah dan putih. Panitia mengambil ${taken} kupon merah tanpa mengembalikannya. Setelah itu tersisa ${T} kupon di dalam kotak, dan peluang terambil kupon merah menjadi ${frac(pn, pd)}.\nBerapa banyak kupon merah mula-mula?`, `${init} kupon`, [`${red} kupon`, `${T + taken} kupon`, `${init + 1} kupon`, `${red - taken > 0 ? red - taken : init + 2} kupon`],
        `Kupon merah yang tersisa = ${T} × ${frac(pn, pd)} = ${red}. Sebelumnya sudah diambil ${taken} kupon merah, jadi kupon merah mula-mula = ${red} + ${taken} = ${init}. (Jumlah semua kupon mula-mula ${T + taken}.)`,
        { figure: { t: "dots", groups: [{ label: `Kupon tersisa: ${T}`, n: T, color: "#94a3b8" }, { label: `Kupon merah yang diambil: ${taken}`, n: taken, color: "#dc2626" }] } });
    }
    throw new Error("Soal B30");
  },
};
