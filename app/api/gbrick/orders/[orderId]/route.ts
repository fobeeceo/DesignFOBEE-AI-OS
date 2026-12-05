import { NextRequest, NextResponse } from "next/server";
import { sbOrderRepo, findTransferReports } from "@/lib/gbrick/repositories/supabase";
import { resolveStorePayment } from "@/lib/gbrick/storePayments";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;

  // mock fallback: POST route returned ord_<timestamp> when Supabase was unavailable
  if (orderId.startsWith("ord_")) {
    return NextResponse.json({
      order: {
        id: orderId,
        orderNumber: `GB${orderId.replace("ord_", "")}`,
        storeId: "",
        status: "PENDING",
        pickupName: "손님",
        finalAmount: 0,
        pointsEarned: 0,
        createdAt: new Date().toISOString(),
        items: [],
        mock: true,
      },
    });
  }

  try {
    const raw = await sbOrderRepo.findById(orderId);
    if (!raw) return NextResponse.json({ error: "주문 없음" }, { status: 404 });

    const r = raw as unknown as Record<string, unknown>;
    const rawItems = (r.items as Record<string, unknown>[] | undefined) ?? [];

    // 송금 결제를 쓰는 매장이면 계좌·카카오페이 정보와, 손님이 "입금 완료"를 눌렀는지를 함께 준다 (없으면 null → 현장 결제 안내)
    const payment = resolveStorePayment(String(r.storeId ?? ""));
    const transferReported = payment ? (await findTransferReports([String(r.id)]).catch(() => new Set<string>())).has(String(r.id)) : false;

    const order = {
      payment,
      transferReported,
      id: r.id,
      orderNumber: r.orderNumber,
      storeId: r.storeId,
      status: r.status ?? "PENDING",
      pickupName: r.pickupName ?? "",
      finalAmount: r.finalAmount ?? 0,
      // 실제로 적립된 값만 보여 준다 (포인트가 아직 적립되지 않는 동안은 0)
      pointsEarned: (r.pointEarned as number) ?? 0,
      createdAt: r.createdAt,
      items: rawItems.map((item) => ({
        menuName: item.menuName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        optionName: (item.options as { optionName: string }[] | undefined)
          ?.map((o) => o.optionName)
          .join(" · ") || undefined,
      })),
    };

    return NextResponse.json({ order });
  } catch (err) {
    console.error(`[GET /api/gbrick/orders/${orderId}]`, err);
    return NextResponse.json({ error: "서버 오류" }, { status: 500 });
  }
}
