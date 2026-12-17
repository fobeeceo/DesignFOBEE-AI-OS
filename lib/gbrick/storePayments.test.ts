import { describe, it, expect } from "vitest";
import { resolveStorePayment as resolveRaw, isKakaoPayLink, STORE_PAYMENTS, TRANSFER_PAYMENT_ENABLED, type StorePaymentConfig } from "./storePayments";

// 총 스위치를 켠 상태로 검증하는 헬퍼 (설정·형식 검증 로직 자체를 계속 테스트한다)
const resolveStorePayment = (id: string, env?: Record<string, string | undefined>) => resolveRaw(id, env, true);

const dev = { NODE_ENV: "development" };
const prod = { NODE_ENV: "production" };

describe("지점별 송금 결제 정보", () => {
  it("등록 안 된 지점은 null → 현장 결제 안내로 돌아간다", () => {
    expect(resolveStorePayment("store-002", dev)).toBeNull();
    expect(resolveStorePayment("없는지점", dev)).toBeNull();
  });
  it("샘플 A: 계좌 + 카카오페이 + QR", () => {
    const p = resolveStorePayment("sample-store-a", dev)!;
    expect(p.bank).toEqual({ bankName: "국민은행", accountNumber: "123456-01-234567", accountHolder: "(샘플)테스트사업자" });
    expect(p.kakaoPay?.link).toBe("https://qr.kakaopay.com/SAMPLE_TEST_ONLY");
    expect(p.kakaoPay?.qrImage).toBe("/images/gbrick-pay/sample-kakaopay-qr.svg");
  });
  it("샘플 B: 계좌만 — 카카오페이·QR 없음", () => {
    const p = resolveStorePayment("sample-store-b", dev)!;
    expect(p.bank?.bankName).toBe("신한은행");
    expect(p.kakaoPay).toBeNull();
  });
  it("운영(production)에서는 샘플(가짜 계좌)이 절대 나오지 않는다", () => {
    expect(resolveStorePayment("sample-store-a", prod)).toBeNull();
    expect(resolveStorePayment("sample-store-b", prod)).toBeNull();
    expect(resolveStorePayment("sample-store-a", { ...prod, GBRICK_ALLOW_SAMPLE_PAYMENTS: "1" })).not.toBeNull();
  });
  it("실제 지점에 채우면 쓰인다 / 불완전하거나 틀리면 쓰지 않는다", () => {
    const set = (c: StorePaymentConfig | undefined) => { if (c) STORE_PAYMENTS["t-store"] = c; else delete STORE_PAYMENTS["t-store"]; return resolveStorePayment("t-store", prod); };
    expect(set({ bankName: "국민은행", accountNumber: "000-11-222222", accountHolder: "홍길동" })?.bank?.accountHolder).toBe("홍길동");
    expect(set({ bankName: "국민은행", accountNumber: "000-11-222222" })).toBeNull(); // 예금주 없음
    expect(set({ bankName: "국민은행", accountNumber: "abc", accountHolder: "홍길동" })).toBeNull(); // 계좌 형식
    expect(set({ kakaoPayLink: "https://evil.com/qr.kakaopay.com" })).toBeNull(); // 다른 도메인
    expect(set({ kakaoPayLink: "http://qr.kakaopay.com/x" })).toBeNull(); // https 아님
    expect(set({ kakaoPayLink: "https://qr.kakaopay.com/ABC", kakaoPayQrImage: "javascript:alert(1)" })?.kakaoPay?.qrImage).toBeNull();
    expect(set({ kakaoPayLink: "https://qr.kakaopay.com/ABC", kakaoPayQrImage: "/images/../secret" })?.kakaoPay?.qrImage).toBeNull();
    expect(set({ kakaoPayLink: "https://qr.kakaopay.com/ABC" })?.bank).toBeNull(); // 카카오페이만 있는 지점
    set(undefined);
  });
  it("카카오페이 링크 판별", () => {
    expect(isKakaoPayLink("https://qr.kakaopay.com/Ej7abc")).toBe(true);
    expect(isKakaoPayLink("https://kakaopay.com/")).toBe(true);
    expect(isKakaoPayLink("https://notkakaopay.com/")).toBe(false);
    expect(isKakaoPayLink("")).toBe(false);
  });
});

describe("은평 본점 실제 계좌", () => {
  it("국민은행 계좌가 등록되어 있고, 카카오페이는 비어 있다 (운영 환경 기준)", () => {
    const p = resolveStorePayment("store-001", { NODE_ENV: "production" })!;
    expect(p.bank).toEqual({ bankName: "국민은행", accountNumber: "009937-04-034781", accountHolder: "(주)디자인포비" });
    expect(p.kakaoPay).toBeNull();
  });
  it("다른 지점은 아직 현장 결제 안내", () => {
    for (const id of ["store-002", "store-003", "store-004", "store-005"]) expect(resolveStorePayment(id, { NODE_ENV: "production" })).toBeNull();
  });
});

describe("송금 결제 임시 중단 스위치 (2026-12-17)", () => {
  it("기본값은 꺼짐이다", () => { expect(TRANSFER_PAYMENT_ENABLED).toBe(false); });
  it("꺼져 있으면 실제 계좌가 등록된 은평 본점도 null — 계좌가 어디에도 나가지 않는다", () => {
    expect(resolveRaw("store-001", { NODE_ENV: "production" })).toBeNull();
    expect(resolveRaw("store-001", { NODE_ENV: "production" }, false)).toBeNull();
  });
  it("샘플 지점도 꺼져 있으면 null", () => { expect(resolveRaw("sample-store-a", { NODE_ENV: "development" })).toBeNull(); });
});
