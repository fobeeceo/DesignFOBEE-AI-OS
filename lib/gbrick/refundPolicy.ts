/**
 * 지브릭커피 주문 앱 — 취소 및 환불 규정 (SSOT).
 * 대표 제공 2026-12-14 (토스페이먼츠 PG 심사용 지시서). 문구 수정은 대표 승인 후에만 한다.
 * 취소 가능 시점(접수 전 = PENDING)은 `/api/gbrick/orders/[orderId]/cancel` 이 실제로 지키는 기준과 같아야 한다.
 */
import { TRANSFER_PAYMENT_ENABLED } from "./paymentFlags";

export const GBRICK_SUPPORT = {
  phone: "02-517-1474",
  phoneHref: "tel:0225171474",
  hours: "09:00~18:00",
  email: "ceo@fobee.co.kr",
} as const;

/**
 * 카드·간편결제(PG) 연동 여부. 연동 전에는 규정에서 카드 환불 문구를 숨긴다(§0 원칙 1 — 없는 결제수단을 안내하지 않는다).
 * PG 연동을 운영에 켜는 날 true 로 바꾼다. (대표 지시 2026-12-14)
 */
export const CARD_PAYMENT_ENABLED = false;

// 계좌이체 환불 문구는 송금 결제 총 스위치(paymentFlags.ts)에 연동 — 송금 결제를 멈춘 동안은 함께 숨긴다 (대표 지시 2026-12-17)

const TRANSFER_REFUND_ITEM = "계좌이체: 매장에서 확인한 뒤 당일 중에 결제하신 계좌로 환불합니다.";
const CARD_REFUND_ITEM = "카드·간편결제: 결제 승인 취소로 처리하며, 카드사 영업일 기준 3~5일이 걸립니다.";

export interface RefundSection {
  title: string;
  items: string[];
}

export const REFUND_POLICY_TITLE = "취소 및 환불 규정";

export const REFUND_POLICY_INTRO =
  "지브릭커피 모바일 스마트오더는 주문 즉시 조리해 드리는 식음료·테이크아웃 서비스입니다. 아래 기준으로 주문 취소와 환불을 처리합니다.";

const REFUND_POLICY_FULL: RefundSection[] = [
  {
    title: "1. 주문 취소 가능 시점",
    items: [
      "매장에서 주문을 '접수(조리 시작)'하기 전까지는 앱에서 바로 취소할 수 있습니다. (주문 상태 화면의 [주문 취소] 버튼)",
      "매장에서 조리가 시작된 이후에는 신선식품(음료·베이커리) 특성상 단순 변심으로 인한 주문 취소와 환불이 불가합니다. (전자상거래 등에서의 소비자보호에 관한 법률 제17조 제2항)",
    ],
  },
  {
    title: "2. 환불 및 재제조 기준",
    items: [
      "제조된 음료·상품에 하자가 있거나, 주문과 다른 메뉴가 제공되었거나, 이물질이 발견되는 등 매장 책임 사유가 있는 경우에는 100% 즉시 재제조해 드리거나 결제를 취소(환불)해 드립니다.",
      CARD_REFUND_ITEM,
      TRANSFER_REFUND_ITEM,
    ],
  },
  {
    title: "3. 고객센터 및 문의",
    items: [
      `지브릭커피 고객문의: ${GBRICK_SUPPORT.phone} (운영시간 ${GBRICK_SUPPORT.hours})`,
      `이메일: ${GBRICK_SUPPORT.email}`,
    ],
  },
];

export const REFUND_POLICY: RefundSection[] = REFUND_POLICY_FULL.map((sec) => ({
  ...sec,
  items: sec.items.filter((t) => (CARD_PAYMENT_ENABLED || t !== CARD_REFUND_ITEM) && (TRANSFER_PAYMENT_ENABLED || t !== TRANSFER_REFUND_ITEM)),
}));
