export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { GbOrderStatus } from "@prisma/client";
import { sbOrderRepo, findTransferReports } from "@/lib/gbrick/repositories/supabase";
import { POS_COOKIE, verifyPosSession } from "@/lib/gbrick/posAuth";
import { kstDayStartIso } from "@/lib/gbrick/utils/time";

// GET /api/gbrick/admin/orders?storeId=xxx&status=PENDING&today=1
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const storeId = searchParams.get("storeId");
  const rawStatus = searchParams.get("status") ?? undefined;
  const status = rawStatus as GbOrderStatus | undefined;

  if (!storeId) {
    return NextResponse.json({ error: "storeId 필수" }, { status: 400 });
  }

  try {
    const since = searchParams.get("today") === "1" ? kstDayStartIso() : undefined;
    const found = await sbOrderRepo.findByStore(storeId, status, since);
    // 이 주소는 PIN 없이도 열려 있으므로, 손님 연락처는 PIN 쿠키가 있는(사장님 앱) 요청에만 내려 준다
    const isPos = await verifyPosSession(req.cookies.get(POS_COOKIE)?.value);
    const reported = await findTransferReports(found.map(o => o.id)).catch(() => new Set<string>());
    const orders = found.map(o => {
      const row: Record<string, unknown> = { ...(o as unknown as Record<string, unknown>), transferReported: reported.has(o.id) };
      if (!isPos) delete row.guestPhone;
      return row;
    });
    return NextResponse.json({ orders }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[GET /api/gbrick/admin/orders]", err);
    // 테이블 없으면 빈 배열 반환 (앱이 깨지지 않도록)
    if (message.includes("does not exist") || message.includes("relation")) {
      return NextResponse.json({ orders: [], _warn: "gb_orders 테이블 미생성" }, { headers: { "Cache-Control": "no-store" } });
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
