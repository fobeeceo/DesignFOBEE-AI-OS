import { describe, expect, it } from "vitest";
import { CARD_PAYMENT_ENABLED, REFUND_POLICY } from "./refundPolicy";
import { TRANSFER_PAYMENT_ENABLED } from "./paymentFlags";

describe("환불 규정 — 카드 결제 문구", () => {
  const all = REFUND_POLICY.flatMap((s) => s.items).join("\n");
  it("카드 연동 전(false)에는 카드·간편결제 문구를 보여주지 않는다", () => {
    expect(CARD_PAYMENT_ENABLED).toBe(false);
    expect(all).not.toContain("카드");
  });
  it("재제조·고객센터 문구는 유지된다", () => {
    expect(all).toContain("재제조");
    expect(all).toContain("02-517-1474");
  });
});

describe("환불 규정 — 계좌이체 문구는 송금 결제 스위치에 연동", () => {
  it("송금 결제 중단(false) 동안에는 계좌이체 환불 문구가 보이지 않는다", () => {
    expect(TRANSFER_PAYMENT_ENABLED).toBe(false);
    expect(REFUND_POLICY.flatMap((s) => s.items).join("\n")).not.toContain("계좌이체");
  });
});
