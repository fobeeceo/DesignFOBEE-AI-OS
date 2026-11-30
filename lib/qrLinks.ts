// 컵 홀더 등 인쇄물 QR 의 연결 대상 — 인쇄물에는 짧은 고정 주소(/qr/…)만 찍고, 실제 목적지는 여기서 바꾼다.
// (인쇄한 QR 은 고칠 수 없지만 여기는 코드 한 줄로 바꿀 수 있다. 일시 이동(307)이라 브라우저가 오래 기억하지 않는다.)
export const QR_TARGETS = {
  /** 모바일 주문 — 지브릭커피 고객 앱 */
  order: "/gbrick",
  /** 창업 문의 — 가맹 페이지의 무료 가맹상담 신청 칸. 유입 채널(컵 홀더)이 상담 태그로 남는다(attribution.ts). */
  startup: "/franchise?utm_source=cup_holder&utm_medium=qr&utm_campaign=franchise_cup#consult",
} as const;

export type QrTargetKey = keyof typeof QR_TARGETS;
