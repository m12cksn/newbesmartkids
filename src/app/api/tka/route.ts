import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/access-rules";
import { authEnabled, rpc } from "@/lib/supabase-rpc";
import type { TkaAttempt } from "@/lib/tka-progress";

const noStore = { "Cache-Control": "no-store" };

/** Riwayat percobaan Simulasi TKA SMP milik akun yang sedang masuk (terbaru lebih dulu). */
export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!authEnabled || !token) return NextResponse.json({ error: "session" }, { status: 401, headers: noStore });
  try {
    const attempts = await rpc<TkaAttempt[] | null>("bsk_my_tka", { p_token: token });
    if (!attempts) return NextResponse.json({ error: "session" }, { status: 401, headers: noStore });
    return NextResponse.json({ attempts }, { headers: noStore });
  } catch { return NextResponse.json({ error: "server" }, { status: 502, headers: noStore }); }
}
