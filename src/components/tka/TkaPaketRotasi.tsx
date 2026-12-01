"use client";

import { useSyncExternalStore } from "react";
import { periodInfo, tkaPackage, wibDay } from "@/lib/tka-smp-rotasi";
import { TkaSimulation } from "./TkaSimulation";

const noop = () => () => {};
/** Paket 30 soal yang berganti setiap 10 hari (WIB). Dibuat di peramban agar mengikuti tanggal hari ini. */
export function TkaPaketRotasi() {
  const date = useSyncExternalStore(noop, wibDay, () => "");
  if (!date) return <p role="status" className="py-16 text-center text-slate-600">Menyiapkan paket soal...</p>;
  const info = periodInfo(date);
  return <TkaSimulation key={info.index} questions={tkaPackage(date)} period={info} />;
}
