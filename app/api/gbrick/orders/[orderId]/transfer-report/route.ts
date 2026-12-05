export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { sbOrderRepo, saveTransferReport } from "@/lib/gbrick/repositories/supabase";
import { resolveStorePayment } from "@/lib/gbrick/storePayments";

/**
 * POST /api/gbrick/orders/:orderId/transfer-report — 손님이 "입금 완료했어요"를 누른 사실을 남긴다.
 * 이것은 손님의 신고일 뿐이다. 실제 입금 확인과 접수는 사장님이 은행 앱을 보고 한다(주문 상태는 바뀌지 않는다).
 */
export async function POST(_req: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  try {
    const order = await sbOrderRepo.findById(orderId);
    if (!order) return NextResponse.json({ error: "주문을 찾을 수 없어요" }, { status: 404 });
    if (!resolveStorePayment(order.storeId)) return NextResponse.json({ error: "이 매장은 송금 결제를 쓰지 않아요" }, { status: 400 });
    if (["PICKED_UP", "CANCELLED", "REFUNDED"].includes(order.status)) return NextResponse.json({ error: "이미 끝난 주문이에요" }, { status: 409 });
    if (order.status === "PENDING") await saveTransferReport(order.id); // 이미 접수된 주문이면 남길 필요 없이 성공 처리
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[POST transfer-report]", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "처리하지 못했어요. 잠시 후 다시 눌러 주세요" }, { status: 500 });
  }
}
