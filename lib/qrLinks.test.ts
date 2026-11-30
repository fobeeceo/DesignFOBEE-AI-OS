import { describe, it, expect } from "vitest";
import { QR_TARGETS } from "./qrLinks";
import { sanitizeToken } from "./franchise/attribution";

describe("QR 연결 대상", () => {
  it("모바일 주문은 고객 앱으로", () => { expect(QR_TARGETS.order).toBe("/gbrick"); });
  it("창업 문의는 가맹상담 신청 칸으로, 유입 채널 꼬리표가 상담 태그로 남는다", () => {
    const u = new URL(QR_TARGETS.startup, "https://www.fobee.co.kr");
    expect(u.pathname).toBe("/franchise");
    expect(u.hash).toBe("#consult");
    expect(sanitizeToken(u.searchParams.get("utm_source"))).toBe("cup_holder");
    expect(sanitizeToken(u.searchParams.get("utm_medium"))).toBe("qr");
  });
});
