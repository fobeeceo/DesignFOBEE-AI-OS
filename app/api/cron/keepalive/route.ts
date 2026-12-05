export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/cron/keepalive — 매일 1회 (vercel.json crons)
 *
 * Supabase 무료 요금제는 7일간 활동이 없으면 프로젝트를 일시정지한다.
 * 관리자 로그인용 "Design FOBEE AI" 프로젝트가 그렇게 멈춰 HQ 로그인이 막혔다 (2026-12-05).
 * 하루 한 번 아주 가벼운 요청 두 개를 보내 멈추지 않게 한다. (대표 지시 2026-12-05, 비용 0원)
 * - db: Prisma로 SELECT 1 (DATABASE_URL 데이터베이스)
 * - api: Supabase REST 요청 (NEXT_PUBLIC_SUPABASE_URL 프로젝트)
 * gbrick-app-dev 프로젝트는 매일 도는 close-day 작업이 이미 사용하므로 여기서 다루지 않는다.
 *
 * 읽기만 하고 아무것도 바꾸지 않는다. CRON_SECRET이 설정돼 있으면 그 값만 허용한다.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const db = await prisma
    .$queryRaw`SELECT 1`
    .then(() => "ok")
    .catch((err: unknown) => `fail: ${err instanceof Error ? err.message.slice(0, 120) : String(err)}`);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  const api = url
    ? await fetch(`${url}/rest/v1/`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store" })
        .then((r) => (r.ok ? "ok" : `HTTP ${r.status}`))
        .catch((err: unknown) => `fail: ${err instanceof Error ? err.message : String(err)}`)
    : "skip: NEXT_PUBLIC_SUPABASE_URL 없음";

  const ok = db === "ok" || api === "ok";
  if (!ok) console.error("[cron/keepalive] 두 요청 모두 실패", { db, api });
  return NextResponse.json({ ok, db, api, at: new Date().toISOString() }, { status: ok ? 200 : 500 });
}
