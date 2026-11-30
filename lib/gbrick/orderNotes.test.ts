import { describe, it, expect } from "vitest";
import { buildOrderNote, NOTE_PRESETS, CUSTOM_NOTE } from "./orderNotes";
import { PAYMENT_METHODS } from "./launch";

describe("주문 요청사항", () => {
  it("요청사항 없음이면 메모가 없다", () => { expect(buildOrderNote("요청사항 없음", "무시")).toBeUndefined(); });
  it("고른 문구가 그대로 메모가 된다", () => { expect(buildOrderNote("얼음 적게", "")).toBe("얼음 적게"); });
  it("직접 입력은 앞뒤 공백을 지우고 100자까지", () => {
    expect(buildOrderNote(CUSTOM_NOTE, "  시럽 반만  ")).toBe("시럽 반만");
    expect(buildOrderNote(CUSTOM_NOTE, "가".repeat(300))).toHaveLength(100);
  });
  it("직접 입력을 골랐는데 비어 있으면 메모 없음", () => { expect(buildOrderNote(CUSTOM_NOTE, "   ")).toBeUndefined(); });
  it("목록 첫 항목이 '요청사항 없음'", () => { expect(NOTE_PRESETS[0]).toBe("요청사항 없음"); });
});

describe("결제수단 목록", () => {
  it("지금은 현장 결제만 열려 있다 (카드·간편결제는 PG 연동 전까지 닫힘)", () => {
    expect(PAYMENT_METHODS.filter(m => m.enabled).map(m => m.id)).toEqual(["ON_SITE"]);
    expect(PAYMENT_METHODS.map(m => m.id)).toEqual(["ON_SITE", "CARD", "SIMPLE"]);
  });
});
