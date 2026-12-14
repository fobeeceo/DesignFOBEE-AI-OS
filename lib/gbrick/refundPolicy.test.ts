import { describe, expect, it } from "vitest";
import { CARD_PAYMENT_ENABLED, REFUND_POLICY } from "./refundPolicy";

describe("환불 규정 — 카드 결제 문구", () => {
  const all = REFUND_POLICY.flatMap((s) => s.items).join("\n");
  it("카드 연동 전(false)에는 카드·간편결제 문구를 보여주지 않는다", () => {
    expect(CARD_PAYMENT_ENABLED).toBe(false);
    expect(all).not.toContain("카드");
  });
  it("계좌이체 환불·재제조·고객센터 문구는 유지된다", () => {
    expect(all).toContain("계좌이체");
    expect(all).toContain("재제조");
    expect(all).toContain("02-517-1474");
  });
});
