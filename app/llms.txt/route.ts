/**
 * /llms.txt — AI가 이 사이트를 읽을 때 먼저 볼 안내문 (llmstxt.org 형식: 제목 · 요약 · 링크 목록).
 *
 * ⚠️ 효과는 확인되지 않았다. Google은 llms.txt를 쓰지 않는다고 밝혔고, 다른 AI가 실제로
 *    읽는지도 공개된 근거가 없다. 비용이 거의 없고 사실값을 SSOT에서만 가져오므로 둔다.
 *    AI 검색 노출을 좌우하는 것은 이 파일이 아니라 /gbrick/info의 구조화 데이터와 외부 채널이다.
 * 값은 lib/company/profile.ts에서만 가져온다 — 여기서 사실을 새로 쓰지 않는다(§14-A ⑥).
 */
import { COMPANY, FOUNDED_YEAR, GBRICK_BRAND, GBRICK_FOUNDED_YEAR, SERVICES } from "@/lib/company/profile";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const body = `# ${COMPANY.name} (DesignFOBEE)

> ${FOUNDED_YEAR}년 설립된 공간디자인 전문기업. ${SERVICES.map((s) => s.title).join("·")}을 직접 설계하고 시공한다. ${GBRICK_FOUNDED_YEAR}년부터 공간과 커피를 결합한 카페 브랜드 ${GBRICK_BRAND.nameKo}(${GBRICK_BRAND.nameEn})를 운영한다.

- 디자인포비 주소: ${COMPANY.address} / 전화 ${COMPANY.phone}
- ${GBRICK_BRAND.nameKo} 은평 매장 주소: ${GBRICK_BRAND.address.full} / 전화 ${GBRICK_BRAND.phone}
- ${GBRICK_BRAND.nameKo} 영업시간: ${GBRICK_BRAND.hours.label}

## 지브릭커피 (GBRICK Coffee)

- [${GBRICK_BRAND.nameKo} 매장 안내](${SITE_URL}/gbrick/info): 위치, 메뉴와 가격, 베이커리, 단체 주문, 자주 묻는 질문
- [${GBRICK_BRAND.nameEn} — English guide](${SITE_URL}/gbrick/info/en): address in English and Korean, hours, menu and prices, FAQ
- [가맹 상담](${SITE_URL}/franchise): 창업 비용, 계약 조건, 가맹 절차

## 디자인포비

- [회사 소개](${SITE_URL}/about): 연혁, 대표, 사업 분야
- [홈](${SITE_URL}/): 시공 사례와 서비스
`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
