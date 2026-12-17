// 지점별 송금 결제 정보 (계좌이체·카카오페이 송금) — 가맹점 정산 분리용 설정 파일.
//
// ★ 실제 계좌·카카오페이 링크는 아래 STORE_PAYMENTS 에 지점 ID(store-001 …)로 채워 넣는다. DB 는 건드리지 않는다.
//   - 값이 없거나 형식이 틀리면 그 지점은 기존처럼 "매장 현장 결제" 안내로 돌아간다 (fallback).
//   - 이 파일은 서버(API)에서만 읽는다. 브라우저는 /api/gbrick/stores/:id/payment 로 검증된 값만 받는다.
//
// 계좌번호·링크는 손님이 입금할 곳이라 틀리면 돈이 다른 곳으로 간다 → 채운 뒤 반드시 본인 폰으로 한 번 송금 테스트(소액)할 것.

/**
 * 송금 결제(계좌이체·카카오페이) 총 스위치 — 대표 지시 2026-12-17.
 * false 이면 어느 지점에서도 계좌·카카오페이 정보가 화면·API 에 나가지 않고 전부 "매장 현장 결제"로 안내된다.
 * 계좌 노출을 이용한 통장 묶기(악용) 예방용 임시 중단이다. 코드·설정은 지우지 않았다.
 * 토스페이먼츠 PG 연동이 끝나기 전에는 true 로 되돌리지 않는다.
 */
export const TRANSFER_PAYMENT_ENABLED = false;

export interface StorePaymentConfig {
  /** 은행명 (예: "국민은행") */
  bankName?: string;
  /** 사업자 계좌번호 (숫자와 - 만) */
  accountNumber?: string;
  /** 예금주 (해당 지점 사업자명) */
  accountHolder?: string;
  /** 카카오페이 송금 링크 (예: "https://qr.kakaopay.com/…") — kakaopay.com 주소만 허용 */
  kakaoPayLink?: string;
  /** 카카오페이 송금 QR 이미지 (선택) — /images/… 경로 또는 https 주소 */
  kakaoPayQrImage?: string;
}

/**
 * 운영 지점 — 여기에 채운다. (비워 두면 현장 결제 안내)
 * 은평뉴타운 본점이 직영이면 본사 계좌, 가맹점이면 그 점주 사업자 계좌를 넣는다.
 */
export const STORE_PAYMENTS: Record<string, StorePaymentConfig> = {
  "store-001": { // 은평뉴타운 본점 — 2026-12-07 대표 제공 (카카오페이 링크는 개인 송금용 약관 확인 전이라 비워 둠)
    bankName: "국민은행",
    accountNumber: "009937-04-034781",
    accountHolder: "(주)디자인포비",
  },
  // "store-002": {}, // 일산 가좌점
  // "store-003": {}, // 김포 월곶점
  // "store-004": {}, // 고양 덕은점
  // "store-005": {}, // 경기도 인덕원점
};

/**
 * 테스트용 샘플 — 가짜 값이다. 운영(production)에서는 쓰이지 않는다(실제 손님에게 가짜 계좌가 보이면 안 됨).
 * 로컬·미리보기에서 화면을 확인할 때만 동작한다. 운영에서 강제로 켜려면 환경변수 GBRICK_ALLOW_SAMPLE_PAYMENTS=1 (권장하지 않음).
 */
export const SAMPLE_STORE_PAYMENTS: Record<string, StorePaymentConfig> = {
  // 계좌이체 + 카카오페이 + QR 모두 있는 지점
  "sample-store-a": {
    bankName: "국민은행",
    accountNumber: "123456-01-234567",
    accountHolder: "(샘플)테스트사업자",
    kakaoPayLink: "https://qr.kakaopay.com/SAMPLE_TEST_ONLY",
    kakaoPayQrImage: "/images/gbrick-pay/sample-kakaopay-qr.svg",
  },
  // 계좌이체만 있는 지점 (카카오페이·QR 요소는 나오지 않아야 한다)
  "sample-store-b": {
    bankName: "신한은행",
    accountNumber: "110-123-456789",
    accountHolder: "(샘플)B지점",
  },
};

export interface StorePaymentInfo {
  bank: { bankName: string; accountNumber: string; accountHolder: string } | null;
  kakaoPay: { link: string; qrImage: string | null } | null;
}

type Env = Record<string, string | undefined>;

const clean = (v: unknown, max: number): string | undefined => {
  if (typeof v !== "string") return undefined;
  const t = v.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, " ").replace(/\s+/g, " ").trim();
  return t && t.length <= max ? t : undefined;
};

/** 카카오페이 주소만 허용한다 — 오타나 엉뚱한 주소로 손님을 보내지 않기 위함 */
export function isKakaoPayLink(v: unknown): v is string {
  if (typeof v !== "string" || v.length > 300) return false;
  try {
    const u = new URL(v);
    return u.protocol === "https:" && (u.hostname === "kakaopay.com" || u.hostname.endsWith(".kakaopay.com"));
  } catch { return false; }
}

function validQrImage(v: unknown): string | undefined {
  if (typeof v !== "string" || v.length > 300) return undefined;
  if (v.startsWith("/images/") && !v.includes("..") && !v.includes("//")) return v;
  try { return new URL(v).protocol === "https:" ? v : undefined; } catch { return undefined; }
}

/** 이 지점의 송금 결제 정보. 쓸 수 있는 값이 하나도 없으면 null → 현장 결제 안내로 돌아간다. */
export function resolveStorePayment(storeId: string, env: Env = process.env, enabled: boolean = TRANSFER_PAYMENT_ENABLED): StorePaymentInfo | null {
  if (!enabled) return null; // 송금 결제 임시 중단 — 어떤 지점도 계좌 정보를 내보내지 않는다
  const allowSample = env.NODE_ENV !== "production" || env.GBRICK_ALLOW_SAMPLE_PAYMENTS === "1";
  const cfg = STORE_PAYMENTS[storeId] ?? (allowSample ? SAMPLE_STORE_PAYMENTS[storeId] : undefined);
  if (!cfg) return null;

  const bankName = clean(cfg.bankName, 20);
  const holder = clean(cfg.accountHolder, 30);
  const number = typeof cfg.accountNumber === "string" ? cfg.accountNumber.trim() : "";
  const numberOk = /^[0-9][0-9-]{5,29}$/.test(number);
  const bank = bankName && holder && numberOk ? { bankName, accountNumber: number, accountHolder: holder } : null;

  const kakaoPay = isKakaoPayLink(cfg.kakaoPayLink) ? { link: cfg.kakaoPayLink, qrImage: validQrImage(cfg.kakaoPayQrImage) ?? null } : null;

  if ((cfg.bankName || cfg.accountNumber || cfg.accountHolder) && !bank) console.warn(`[storePayments] ${storeId}: 계좌 정보가 불완전하거나 형식이 틀려 사용하지 않음`);
  if (cfg.kakaoPayLink && !kakaoPay) console.warn(`[storePayments] ${storeId}: 카카오페이 링크 형식이 틀려 사용하지 않음`);

  return bank || kakaoPay ? { bank, kakaoPay } : null;
}
