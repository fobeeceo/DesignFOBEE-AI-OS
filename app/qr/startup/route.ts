export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { QR_TARGETS } from "@/lib/qrLinks";

/** 컵 홀더 QR — /qr/startup 로 들어오면 연결 대상(lib/qrLinks.ts)으로 보낸다. 스캔 수는 Vercel 요청 기록에서 센다. */
export function GET(req: NextRequest) {
  return NextResponse.redirect(new URL(QR_TARGETS.startup, req.url), 307);
}
