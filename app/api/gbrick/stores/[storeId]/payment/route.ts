export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { resolveStorePayment } from "@/lib/gbrick/storePayments";

/** GET /api/gbrick/stores/:storeId/payment — 이 지점의 송금 결제 정보(검증된 값만). 없으면 payment: null → 현장 결제 안내 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ storeId: string }> }) {
  const { storeId } = await params;
  return NextResponse.json({ payment: resolveStorePayment(storeId) }, { headers: { "Cache-Control": "no-store" } });
}
