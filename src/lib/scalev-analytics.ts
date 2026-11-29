/** Data pengunjung landing page dari Scalev Web Analytics (agregat, tanpa data pribadi).
 *  Hanya dipanggil di server. Butuh SCALEV_API_KEY dengan izin web_analytics:read. */
export const LANDING_PAGES = {
  reguler: { id: "396427", nama: "Paket Belajar (reguler)", url: "https://be-smart-kids.myscalev.com/paket-belajar-besmartkids" },
  recovery: { id: "405767", nama: "Promo Recovery", url: "https://be-smart-kids.myscalev.com/besmartkids-promo-recovery-20261128" },
} as const;
export type HalamanKey = keyof typeof LANDING_PAGES | "semua";

export type Bucket = { day: string; views: number; visitors: number; sessions: number };
export type Traffic = { buckets: Bucket[]; totals: { views: number; visitors: number; sessions: number } };
export type SourceRow = { bucket_kind: "label" | "direct" | "unknown"; value: string; views: number | null; visitors: number | null; sessions: number | null };
export type AudienceRow = { bucket: string; views: number; visitors: number };
export type Audience = { devices: AudienceRow[]; countries: AudienceRow[]; regions: AudienceRow[]; cities: AudienceRow[] };
export type Engagement = { avg_session_ms: number | null; avg_page_ms: number | null; session_coverage: number | null; page_coverage: number | null };
export type Funnel = { visitors: number; views: number; views_with_order: number; views_with_paid_order: number; orders_created: number; orders_paid: number };
export type AdClickRow = { bucket: string; views: number; visitors: number; sessions?: number };

export type Laporan = {
  traffic: Traffic; sumber: SourceRow[]; materi: SourceRow[]; kampanye: SourceRow[]; jaringan: AdClickRow[];
  audience: Audience; engagement: Engagement; funnel: Funnel; dari: string; sampai: string;
};
export type HasilLaporan = { ok: true; data: Laporan } | { ok: false; alasan: "belum_diatur" | "izin" | "gagal"; pesan: string };

const tanggal = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

/** Nilai UTM yang sama bisa tercatat dengan spasi atau "+", misalnya "V7 Persiapan ASAS" dan "V7+Persiapan+ASAS". Digabung. */
export function gabungUtm(rows: SourceRow[]): SourceRow[] {
  const m = new Map<string, SourceRow>();
  for (const r of rows) {
    let v = r.value ?? "";
    try { v = decodeURIComponent(v.replace(/\+/g, " ")); } catch { v = v.replace(/\+/g, " "); }
    v = v.trim();
    const key = `${r.bucket_kind}|${v.toLowerCase()}`;
    const ada = m.get(key);
    if (!ada) { m.set(key, { ...r, value: v }); continue; }
    if (r.bucket_kind === "unknown") continue;
    ada.views = (ada.views ?? 0) + (r.views ?? 0); ada.visitors = (ada.visitors ?? 0) + (r.visitors ?? 0); ada.sessions = (ada.sessions ?? 0) + (r.sessions ?? 0);
  }
  return [...m.values()].sort((a, b) => (b.visitors ?? -1) - (a.visitors ?? -1));
}

export async function ambilLaporan(halaman: HalamanKey, hari: number): Promise<HasilLaporan> {
  const key = process.env.SCALEV_API_KEY;
  if (!key) return { ok: false, alasan: "belum_diatur", pesan: "SCALEV_API_KEY belum diatur di server." };
  const base = (process.env.SCALEV_API_BASE_URL || "https://api.scalev.com").replace(/\/$/, "");
  const sampai = new Date(), dari = new Date(Date.now() - (hari - 1) * 86_400_000);
  const q = { from: tanggal(dari), to: tanggal(sampai), timezone: "Asia/Jakarta", ...(halaman === "semua" ? {} : { entity_type: "landing_page", entity_id: LANDING_PAGES[halaman].id }) };
  const get = async <T,>(path: string, extra: Record<string, string> = {}): Promise<T> => {
    const u = new URL(`${base}/v3/web-analytics/${path}`);
    for (const [k, v] of Object.entries({ ...q, ...extra })) u.searchParams.set(k, v);
    const r = await fetch(u, { headers: { Authorization: `Bearer ${key}` }, next: { revalidate: 300 } });
    if (r.status === 401 || r.status === 403) throw Object.assign(new Error("izin"), { izin: true });
    if (!r.ok) throw new Error(`scalev_${r.status}`);
    return r.json() as Promise<T>;
  };
  try {
    const [traffic, sumber, materi, kampanye, jaringan, audience, engagement, funnel] = await Promise.all([
      get<Traffic>("traffic"),
      get<{ data: SourceRow[] }>("sources", { utm_type: "source" }),
      get<{ data: SourceRow[] }>("sources", { utm_type: "content", limit: "100" }),
      get<{ data: SourceRow[] }>("sources", { utm_type: "campaign" }),
      get<{ data: AdClickRow[] }>("ad-clicks", { ad_click_type: "network" }),
      get<Audience>("audience"),
      get<Engagement>("engagement"),
      get<Funnel>("order-funnel"),
    ]);
    return { ok: true, data: { traffic, sumber: gabungUtm(sumber.data), materi: gabungUtm(materi.data), kampanye: gabungUtm(kampanye.data), jaringan: jaringan.data, audience, engagement, funnel, dari: q.from, sampai: q.to } };
  } catch (e) {
    if ((e as { izin?: boolean }).izin) return { ok: false, alasan: "izin", pesan: "Kunci Scalev di server belum punya izin web_analytics:read. Tambahkan izin itu pada kunci API di Scalev." };
    return { ok: false, alasan: "gagal", pesan: "Data pengunjung belum dapat dimuat dari Scalev. Coba muat ulang beberapa saat lagi." };
  }
}

/** Data contoh untuk pratinjau lokal dan uji browser (PENGUNJUNG_CONTOH=1). Bukan data sungguhan. */
export function contohLaporan(hari: number): Laporan {
  const sampai = new Date(), dari = new Date(Date.now() - (hari - 1) * 86_400_000);
  const buckets: Bucket[] = Array.from({ length: hari }, (_, i) => { const d = new Date(dari.getTime() + i * 86_400_000); const v = 20 + ((i * 7) % 30); return { day: tanggal(d), views: v + 8, visitors: v, sessions: v + 3 }; });
  const sum = (k: keyof Bucket) => buckets.reduce((a, b) => a + (b[k] as number), 0);
  const row = (value: string, visitors: number, kind: SourceRow["bucket_kind"] = "label"): SourceRow => ({ bucket_kind: kind, value, visitors, views: visitors + 4, sessions: visitors + 2 });
  return {
    traffic: { buckets, totals: { views: sum("views"), visitors: sum("visitors"), sessions: sum("sessions") } },
    sumber: [row("facebook", 120), row("", 16, "direct")], kampanye: [row("Contoh kampanye", 120)],
    materi: gabungUtm([row("Contoh A", 60), row("Contoh+A", 4), row("Contoh B", 40), row("", 16, "direct")]),
    jaringan: [{ bucket: "meta", views: 110, visitors: 100 }, { bucket: "organic", views: 30, visitors: 36 }],
    audience: { devices: [{ bucket: "mobile", views: 130, visitors: 120 }, { bucket: "desktop", views: 9, visitors: 8 }], countries: [{ bucket: "ID", views: 120, visitors: 110 }, { bucket: "US", views: 20, visitors: 18 }], regions: [], cities: [{ bucket: "Kota Contoh, Provinsi Contoh, ID", views: 22, visitors: 18 }] },
    engagement: { avg_session_ms: 51_000, avg_page_ms: 46_000, session_coverage: 78.5, page_coverage: 76.4 },
    funnel: { visitors: 136, views: 150, views_with_order: 6, views_with_paid_order: 2, orders_created: 6, orders_paid: 2 },
    dari: tanggal(dari), sampai: tanggal(sampai),
  };
}
