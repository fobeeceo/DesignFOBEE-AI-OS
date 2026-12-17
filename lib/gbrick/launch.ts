// 고객 앱 소프트 런칭 설정 (2026-11-17 대표 승인)
// 이 파일에는 import 를 두지 않는다 — 서버·브라우저·프린터 코드가 모두 읽는다.

/** 온라인 주문을 받는 매장. 나머지 매장은 "오픈 예정"으로 보이고 서버도 주문을 거절한다. */
export const LAUNCH_STORE_IDS: readonly string[] = ["store-001"]; // GBRICK Coffee 은평뉴타운 본점

export const isLaunchStore = (storeId: string) => LAUNCH_STORE_IDS.includes(storeId);

/** 앱 결제(PG) 연결 전까지는 픽업할 때 매장 카운터에서 결제한다 */
export const ON_SITE_PAYMENT_NOTICE = "매장 현장 결제 (방문 시 카운터에서 카드/현금 결제) — 앱으로 먼저 주문 접수해 주시면 매장에서 결제 후 바로 제조해 드립니다.";

export const NOT_LAUNCHED_MESSAGE = "이 매장은 곧 오픈해요. 지금은 은평뉴타운 본점에서 주문할 수 있어요.";

/**
 * 회원 포인트 적립률 (픽업·결제가 끝난 주문에 대해).
 * 0 = 적립하지 않음. 테스트 기간 중에는 적립하지 않는다 (대표 결정 2026-11-18 — 다른 매장은 본사 결제 후 정산이라
 * 포인트를 주면 정산이 복잡해진다). 켜기 전에 매장 간 정산 방식부터 정할 것. 켤 때 이 값만 바꾼다 (예: 0.02 = 2%).
 * 참고: lib/gbrick/constants.ts 의 POINT_DEFAULTS.rate(0.02) 는 예전 초안이며 아직 승인되지 않았다.
 */
export const MEMBER_POINT_RATE = 0;

/**
 * 결제수단 목록 — 주문 화면이 이 목록을 그대로 보여 준다.
 * 현재는 현장 결제만 연다. 카드·간편결제는 PG 계약·연동이 끝나면 enabled 를 true 로 바꾸고,
 * 주문 화면의 결제 시작 부분(app/gbrick/(app)/cart/page.tsx)에 PG 결제창 호출을 연결한다. 연동 전에는 결제가 된 것처럼 꾸미지 않는다.
 */
export type PaymentMethodId = "ON_SITE" | "CARD" | "SIMPLE";
export const PAYMENT_METHODS: readonly { id: PaymentMethodId; label: string; sub: string; enabled: boolean }[] = [
  { id: "ON_SITE", label: "매장 현장 결제", sub: "방문 시 카운터에서 카드/현금으로 결제해요", enabled: true },
  { id: "CARD", label: "카드결제", sub: "결제 연동을 준비하고 있어요", enabled: false },
  { id: "SIMPLE", label: "간편결제 (카카오페이·네이버페이)", sub: "결제 연동을 준비하고 있어요", enabled: false },
];

/** 송금 결제(계좌이체·카카오페이)를 쓰는 지점의 주문서·확인 시트 안내 — 지점별 계좌는 lib/gbrick/storePayments.ts.
 *  2026-12-17 송금 결제 임시 중단(TRANSFER_PAYMENT_ENABLED=false)으로 현재는 화면에 나오지 않는다. */
export const TRANSFER_PAYMENT_NOTICE = "주문하면 송금 안내(계좌·카카오페이)가 나와요. 입금이 확인되면 제조가 시작돼요.";

/** 개인정보 수집·이용 동의 — 주문서 체크 문구와 "내용 보기" 가 같은 값을 쓴다 (lib 한 곳에서만 고친다) */
export const PRIVACY_CONSENT_LABEL = "[필수] 주문 접수 및 픽업 알림을 위한 성함·연락처 수집·이용에 동의합니다.";
export const PRIVACY_CONSENT_DETAILS = [
  { title: "수집 항목", body: "성함, 연락처" },
  { title: "이용 목적", body: "음료 제조 및 픽업 안내" },
  { title: "보유 기간", body: "주문 처리 완료 후 지체 없이 파기" },
] as const;
