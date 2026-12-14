/**
 * 디자인포비 회사 프로필 — 홈 AboutSection·ServicesSection·/about 페이지가 공유하는 SSOT.
 * 출처: 사업자등록증·전문건설업 등록증(2000/2009), 지명원 연혁(2013), Footer 사업자 정보.
 */
export const COMPANY = {
  name: "주식회사 디자인포비",
  ceo: "이대성",
  founded: "2000.10.27",
  /** 사업자등록번호 — 대표 제공 2026-12-03 */
  businessNumber: "220-81-99805",
  phone: "02-517-1474",
  email: "ceo@fobee.co.kr",
  /** 출처: 대표 제공 fobee-space-consult.html 푸터 (2026-08-10). */
  address: "서울특별시 은평구 연서로48길 12",
  /** 사업장 소재지 전체 표기 — PG 심사용 푸터. 대표 제공 2026-12-14 (지브릭 주문앱 푸터 지시서). */
  addressFull: "서울특별시 은평구 연서로48길 12, 513동 101호(진관동, 은평뉴타운 제각말 상가)",
};

/** 창업 연도(2000). founded 문자열에서 파생해 한 곳에서만 관리한다. */
export const FOUNDED_YEAR = Number(COMPANY.founded.slice(0, 4));
/** 실내건축공사업 등록(설계·시공 직접 수행 시작) 연도. */
export const LICENSE_YEAR = 2009;
/** GBRICK Coffee 직영 1호점(은평본점) 오픈 연도 — 2013-11-11. 카페 운영 노하우 연차의 기준. */
export const GBRICK_FOUNDED_YEAR = 2013;

/**
 * 지브릭커피 / GBRICK Coffee 기준 정보 — 대표 확인 2026-10-26 (CEO 추가 결정).
 * AI 검색 개선 콘텐츠(docs/ai-search-business/drafts/gbrick/)는 이 값만 근거로 쓴다.
 *
 * ⚠️ 여기에 없는 항목(주차 조건·한옥마을까지 도보 시간)은
 *    대표가 확인하지 않았다. 임의로 채우지 않는다(§0-2 원칙 2). 확인되면 이 객체에 추가한다.
 * ⚠️ 팥빙수는 고정된 영업 보장 기간이 아니다. 기온과 매장 상황에 따라 달라질 수 있다.
 */
export const GBRICK_BRAND = {
  nameKo: "지브릭커피",
  nameEn: "GBRICK Coffee",
  address: {
    road: "서울 은평구 연서로48길 12",
    detail: "제각말푸르지오 5단지 상가 101호",
    full: "서울 은평구 연서로48길 12, 제각말푸르지오 5단지 상가 101호",
  },
  /**
   * 아메리카노 2종 — 고객이 원두 선택. 2026-11-04 대표 결정으로 분리 확정.
   * (기존값 "자체 블렌딩 원두"는 공개 메뉴와 불일치 — 2026-11-04 사실 정정)
   */
  beans: "스페셜티 원두 (고소한 맛) / 예가체프 원두 (과일 산미) — 선택",
  /**
   * 블렌드 원두 생산 방식 (대표 확인 2026-11-17).
   * 매장 로스팅이 아니라 파주 로스팅 공장 OEM 생산이다 — "직접 로스팅"·"매일 로스팅"이라고 쓰지 않는다.
   */
  blendSourcing: "파주의 협력 로스팅 공장에서 생산하는 지브릭 전용 블렌드 '지브릭 블렌드'",
  /**
   * 현재 판매 중인 베이커리·디저트와 가격.
   * 출처: 베이글·브레드 6종은 주문 앱 메뉴 화면(대표 제공 2026-11-18), 나머지는 대표 진술(2026-11-18).
   * 주문 앱 표기 "이지아고 치즈 베이글"은 아시아고(Asiago) 치즈 베이글이다.
   * dailyBaked: 매일 아침 매장에서 직접 굽는 품목 (대표 확인 2026-11-18). 이 품목에만 "직접 굽는다"고 쓴다.
   * 베이글은 공급사 냉동 제품(오리지널 베이글, 미국산, 95% 구운 상태로 납품 → 매장 오븐에서 마무리.
   * 대표 제공 제품 사양 2026-11-18)이라 "수제"·"직접 굽는"이라고 쓰지 않는다.
   */
  bakery: [
    { name: "플레인 베이글", price: 2900 },
    { name: "어니언 베이글", price: 3200 },
    { name: "블루베리 베이글", price: 3600 },
    { name: "아시아고 치즈 베이글", price: 3900 },
    { name: "스콘", price: 2900, dailyBaked: true },
    { name: "크랜베리 스콘", price: 2900, dailyBaked: true },
    { name: "팥빵", price: 3900, dailyBaked: true },
    { name: "에그타르트", price: 2900 },
    { name: "황치즈 르뱅쿠키", price: 3900, dailyBaked: true },
    { name: "초코칩 르뱅쿠키", price: 3900, dailyBaked: true },
    { name: "레드벨벳 르뱅쿠키", price: 3900, dailyBaked: true },
    { name: "마카다미아 르뱅쿠키", price: 4500, dailyBaked: true },
    { name: "허니브레드", price: 6500 },
    { name: "갈릭브레드", price: 6500 },
    { name: "크로크무슈", price: 6000 },
    { name: "인절미토스트", price: 6000 },
    { name: "햄치즈토스트", price: 6000 },
  ],
  /** 단체 주문·배달 (대표 확인 2026-11-17). */
  groupOrder: {
    delivery: true,
    leadTime: "하루 전 또는 최소 5시간 전 주문",
  },
  mainMenu: [
    "아메리카노 (스페셜티)",
    "아메리카노 (예가체프)",
    "수제 에이드 자몽",
    "수제티 생자몽",
    "뱅쇼",
    "수제 팥빙수",
  ],
  patbingsu: {
    seasonal: true,
    basis: "주간 기온 28℃ 이상",
    typicalMonths: "4~9월경",
    note: "고정된 영업 보장 기간이 아니며, 실제 운영은 기온과 매장 상황에 따라 달라질 수 있습니다.",
  },
  phone: "02-517-1474",
  /** 영업시간 (대표 확인 2026-12-03): 모든 요일 동일, 연중무휴. */
  hours: {
    opens: "09:00",
    closes: "21:00",
    label: "매일 09:00~21:00 (연중무휴)",
  },
  social: {
    instagram: "https://www.instagram.com/gbrickcoffee_seoul/",
    youtube: "https://www.youtube.com/channel/UCHi63A9cGVGGuEgOJASGZkw",
    /** "seou"는 오타가 아니라 실제 계정명이다 (대표 확인 2026-12-03). 임의로 "seoul"로 고치지 않는다. */
    tiktok: "https://www.tiktok.com/@gbrick.coffee.seou",
  },
  confirmedBy: "대표 확인 2026-10-26",
  /** 대표가 아직 확인하지 않은 항목 — 값을 넣지 않는다. */
  unconfirmed: ["주차 조건", "한옥마을까지 도보 시간"],
} as const;

/**
 * 누적 시공 프로젝트 수 — 업무지명원 시공사례 기준(대표 확인 2026-07-31).
 *
 * ⚠️ 이 값만 유일하게 자동 계산이 불가능하다. 홈페이지에 공개한 사진(WORK_GALLERY)은
 *    전체 실적의 일부일 뿐이라 사진 개수로는 실제 실적을 셀 수 없기 때문이다.
 *    출처가 업무지명원이므로, 지명원이 갱신되면 이 값도 함께 수정한다.
 *    추정치이므로 화면에는 "약"을 붙여 단정하지 않는다.
 */
export const TOTAL_PROJECTS = 250;

/**
 * 경과 연차 계산 — 대표 결정(2026-07-31) "모든 신뢰 지표는 자동 계산, 하드코딩 금지".
 * 해가 바뀌면 화면 숫자가 저절로 맞춰지므로 사람이 관리할 필요가 없다.
 */
export function yearsSince(year: number): number {
  return new Date().getFullYear() - year;
}

export const MILESTONES = [
  { year: "2000", title: "디자인포비 설립", desc: "공간디자인 전문기업으로 법인 설립" },
  { year: "2009", title: "실내건축공사업 등록", desc: "설계부터 시공까지 직접 책임지는 면허 취득" },
  { year: "2013", title: "GBRICK Coffee 런칭", desc: "공간 철학을 담은 브랜드로 확장" },
  {
    year: "2026",
    title: "AI 공간 설계 도입",
    desc: `${yearsSince(FOUNDED_YEAR)}년의 경험을 AI 분석·제안으로 연결`,
  },
];

/**
 * 대표 소개 — CEO 업무지시(홈페이지 신뢰도 강화 Priority 3)에서 대표님이 직접 제시한
 * 항목만 기록한다. 학력·수상·직함 등 확인되지 않은 개인 정보는 추가하지 않는다.
 * 대표 사진은 보유 자산이 없고 스톡 이미지 사용이 금지되어 있어 텍스트로만 구성한다.
 */
export const CEO_PROFILE = {
  name: COMPANY.ceo,
  title: "대표이사",
  intro: `${FOUNDED_YEAR}년 디자인포비를 창업해 ${yearsSince(FOUNDED_YEAR)}년간 공간을 직접 설계하고 시공해왔습니다. 도면을 그리는 일에서 끝내지 않고, 현장에서 마감까지 확인하는 방식으로 일해왔습니다.`,
  careers: [
    { label: "2000년 창업", desc: "공간디자인 전문기업 디자인포비 설립" },
    { label: "설계·시공 직접 수행", desc: "2009년 실내건축공사업 등록 — 외주 없이 본사가 직접 책임" },
    { label: "교회 인테리어 전문", desc: "예배공간과 부속시설 설계·시공" },
    { label: "상업공간 브랜드 구축", desc: "매장·리테일·오피스 공간 브랜딩" },
    { label: "GBRICK Coffee 개발", desc: "2013년 공간 중심 카페 브랜드 런칭" },
    {
      label: "AI 기반 설계 시스템",
      desc: `${yearsSince(FOUNDED_YEAR)}년의 경험을 AI 분석·제안으로 연결`,
    },
  ],
};

export const SERVICES = [
  { title: "상업공간", desc: "브랜드 경험을 담은 매장·상업 공간 디자인" },
  { title: "교회", desc: "공동체의 가치를 담은 예배 공간 설계" },
  { title: "교육시설", desc: "배움에 몰입하는 학습 환경 조성" },
  { title: "오피스", desc: "일하는 방식을 바꾸는 업무 공간 설계" },
  { title: "주거공간", desc: "삶의 질을 높이는 주거 공간 디자인" },
];

/**
 * 신뢰지표(Statistics) — CEO 업무지시(홈페이지 신뢰지표 개선): 매장 수·폐점 수처럼
 * 시간이 지나며 바뀌는 숫자는 유지보수 부담과 신뢰도 저하 우려로 제외하고,
 * 변하지 않는 지표만 사용한다. 대표 승인 없이 새 통계 숫자를 추가하지 않는다.
 *
 * 연차는 하드코딩하지 않고 창업 연도에서 계산한다 — 대표 결정(2026-07-31)
 * "모든 신뢰 지표는 자동 계산을 기본으로 한다. 하드코딩 금지."
 */
export function getStats() {
  return [
    { value: `${yearsSince(FOUNDED_YEAR)}년`, label: "공간을 만들어온 시간" },
    { value: "직접 설계·시공", label: "One Stop Service" },
    { value: "AI 기반 설계", label: "Design AI" },
    // 직영 1호점 오픈(2013-11-11) 기준 자동 계산 — 해가 바뀌면 저절로 맞춰진다.
    { value: `${yearsSince(GBRICK_FOUNDED_YEAR)}년+`, label: "운영 노하우" },
  ];
}
