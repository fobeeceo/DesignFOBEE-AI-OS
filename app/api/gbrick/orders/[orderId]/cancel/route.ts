export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { sbOrderRepo, cancelPendingOrderByCustomer } from "@/lib/gbrick/repositories/supabase";

/**
 * POST /api/gbrick/orders/:orderId/cancel — 손님이 접수 전(PENDING) 주문을 직접 취소한다.
 * 취소·환불 규정(/gbrick/terms/refund)과 같은 기준: 매장이 접수하면(CONFIRMED 이후) 앱에서는 취소할 수 없다.
 */
export async function POST(_req: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  try {
    const order = await sbOrderRepo.findById(orderId);
    if (!order) return NextResponse.json({ error: "주문을 찾을 수 없어요" }, { status: 404 });
    if (order.status === "CANCELLED") return NextResponse.json({ ok: true, alreadyCancelled: true });
    if (order.status !== "PENDING") {
      return NextResponse.json({ error: "매장에서 이미 주문을 접수해 앱에서는 취소할 수 없어요. 매장에 문의해 주세요.", code: "ALREADY_ACCEPTED" }, { status: 409 });
    }
    const cancelled = await cancelPendingOrderByCustomer(orderId);
    if (!cancelled) {
      return NextResponse.json({ error: "방금 매장에서 주문을 접수해 앱에서는 취소할 수 없어요. 매장에 문의해 주세요.", code: "ALREADY_ACCEPTED" }, { status: 409 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[POST order cancel]", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "처리하지 못했어요. 잠시 후 다시 눌러 주세요" }, { status: 500 });
  }
}
