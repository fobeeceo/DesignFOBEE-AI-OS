# CHANGELOG — DesignFOBEE AI OS

모든 주요 변경을 기록한다. AI OS 업그레이드는 Priority 단위로 추적한다.

## [Unreleased]

### 지브릭커피 GEO 1차 측정 후속 — 매장 전화·뱅쇼 알코올·겨울 세트·거리 (2026-12-19, 대표 지시)
- **뱅쇼 "무알콜" 표기 전면 삭제(사실 정정)**: 레드와인 사용·소량 알코올 잔존 가능·핫만·겨울 한정. `/gbrick/info`·`/gbrick/info/en` 메뉴·FAQ·소개·JSON-LD(`suitableForDiet: AlcoholFree` 제거)와 **운영 중인 다국어 메뉴 `public/gbrick-menu.html`(5개 언어)**까지. FAQ "뱅쇼에 알코올이 들어 있나요?"를 JSON-LD에도 넣음. 외부 등록용 문구(`docs/brand` 네이버·Google 3종)도 정정.
- **매장 전화 02-725-1458**(`GBRICK_BRAND.phone`): 두 페이지 본문·FAQ·JSON-LD `telephone`. 하드코딩돼 있던 본사 번호 5곳 제거. 본사·가맹 02-517-1474는 푸터에만 남음.
- **겨울 세트 4종(사전 예약 시 이용 가능)**: 아메리카노+붕어빵 3개 6,500 · 뱅쇼+스콘 9,900 · 뱅쇼+르뱅쿠키 10,900 · 라떼+크로크무슈 9,400. 메뉴·FAQ·JSON-LD `hasMenu`.
- **원두 표기**: "스페셜티 원두 선택형(지브릭 전용 블렌드 / 에티오피아 예가체프)", 메뉴명 `아메리카노 (스페셜티 블렌드)`·`(에티오피아 예가체프)`, 디카페인 +₩500 명시. 팥빙수 → `수제 눈꽃팥빙수(하절기 한정)`.
- **한옥마을 약 800m, 도보 13분**(`hanokVillage.walk` 신설, 미확인 목록에서 도보 시간 제거).
- 테스트: 무알콜 표기 금지·매장 번호·겨울 세트 4종 회귀 테스트 추가.

### AI 인테리어 중심 정리 · 동선 분리 · 차액가맹금 1.5% (2026-12-18, 대표 승인 2단계 ①~⑦)
- **차액가맹금 1.65% → 1.5%**: 2026-12-16 서울시 변경등록 정보공개서(제20141209호), 직전사업연도(2025년) 기준. `/franchise` FAQ·`publicFacts`(챗봇 원천)·CLAUDE.md §0-5(대표 승인)·AI-DEV-RULES·hermes 스킬.
- **"무제한" 표현 삭제**: 본인 Gemini 키는 본인 사용량·요금제 기준으로 추가 이용(요금은 Google이 본인에게 청구)으로 정정. "무료 API 키" 표현도 정정.
- **AI 디자인 단일 흐름** `/design`: 업로드 → 공간·스타일 → 생성·대화형 수정 → 면적·희망 시기 입력 → 상담 접수(AI 디자인 정보가 상담 내용에 자동 첨부).
- **예상 견적 금액은 표시하지 않음**: `prompts/pricing.ts` 단가가 임시값이라 실제 고객 노출 불가(원칙 2). 로그인 흐름의 `EstimateForm` 도 숨김(파일 유지). 실제 단가 확정 시 재연결.
- **무료 체험 2회 서버 집계**: `lib/freeTrial.ts`(HttpOnly 쿠키) — 생성·리파인마다 서버에서 검사, 소진 시 403. 쿠키 삭제 시 초기화되는 한계는 IP당 일일 제한이 보완. 영구 집계는 DB 마이그레이션 필요(대표 결정).
- **본인 키 관리**: 기본 탭 세션 보관, "이 기기에 기억하기" 선택 시에만 localStorage, 키 삭제 버튼, 이번 방문 사용 횟수 표시. 서버 저장 없음.
- **상단 메뉴 11개 → 4개 + 상담 신청**: AI 인테리어·포트폴리오·회사소개·GBRICK Coffee. 점주 포탈은 푸터·로그인 화면으로, 서비스·프로세스·자서전·가맹상담은 푸터로(삭제 없음). 메뉴를 md(768px)부터 표시.
- **모바일 메뉴 버그 수정**: header의 backdrop-blur 때문에 메뉴가 본문 위에 투명하게 겹치던 문제(운영 사이트에서도 재현).
- **포트폴리오 "전체" 탭**: 리테일 → 교회 → 오피스 → 카페 순으로 번갈아 자동 배치(GBRICK 연속 노출 해소).
- **문구 정정**: Hero "예상 견적을 미리 받아보세요" → "예상 견적 상담까지 바로 이어갈 수 있습니다", Process "즉시 확인하는 예상 비용" → "디자인 기준 안내, 실측 후 확정".

### 지브릭커피 메뉴·거리 확정값 반영 — 홈페이지 + 주문 앱 (2026-12-17, 대표 확인)
- **자몽 음료**: 실제 매장 가격은 에이드 ₩5,500 · 티 ₩6,000(홈페이지 값). 주문 앱 운영 DB를 같은 값으로 맞춤 — `menu-001`·`menu-003` 수제 자몽티 5,000→6,000, `dutch-09` 자몽 에이드 4,500→5,500. 지난 주문은 주문 시점 가격(`unitPrice`)으로 남아 영향 없음.
- **딸기 말차 라떼 ₩5,300**: 홈페이지 SSOT(`GBRICK_BRAND.menu` "라떼" 섹션) → `/gbrick/info`·`/gbrick/info/en` 메뉴·JSON-LD. 주문 앱 논커피 맨 뒤에 추가, 옵션은 딸기 라떼와 같게(샷·펄·우유 변경·따뜻하게/아이스). 사진·설명은 실제 자료가 없어 비움. 설명이 빈 메뉴는 화면·JSON-LD에서 설명 줄을 그리지 않게 했다.
- **붕어빵 겨울 한정**: 한/영 메뉴 설명·FAQ·소개 문구·JSON-LD에 명시.
- **은평한옥마을 거리 약 800m**: SSOT `GBRICK_BRAND.hanokVillage` 신설 → 한국어 "관광 연계"·새 FAQ, 영어 소개·FAQ. 도보 시간은 여전히 미확인이라 쓰지 않음.

### 주문 앱에 붕어빵 3개 set 3,500원 추가 (2026-12-17, 대표 지시)
- 운영 DB(`gb_menus`)에 "붕어빵 3개 set"(₩3,500, 시그니처 카테고리, 6개 set 바로 뒤) + 옵션 팥·슈크림(`gb_menu_options`, 그룹 "기타", 추가금 0) 등록. 사진·옵션 구성은 6개 set과 같다. 설명 문구는 판매 시기가 미확인이라 "겨울철"을 빼고 1개 메뉴의 문구를 썼다.
- 메뉴는 전 지점 공통이라 5개 지점에 모두 보인다(품절 표시는 지점별로 사장님 앱에서). 되돌리려면 사장님 앱에서 해당 메뉴를 숨기면 된다.

### 지브릭커피 붕어빵 3개 가격 + Google 비즈니스 프로필 연결 (2026-12-17, 대표 확인)
- 붕어빵 3개 ₩3,500 추가(대표 확인). 한/영 페이지 메뉴·FAQ·JSON-LD에 함께 반영된다(SSOT `GBRICK_BRAND.menu`).
- Google 지도 링크를 검색 링크에서 **공식 비즈니스 프로필 링크**로 교체하고 JSON-LD `sameAs`·`hasMap`에 넣었다(한/영 페이지).
- 대표 회신에서 빈칸으로 남은 항목(자몽 음료 가격 통일, 딸기 말차 라떼, 붕어빵 판매 기간, 한옥마을 거리)은 바꾸지 않았다.

### 지브릭커피 안내 페이지 영어판 + 붕어빵 메뉴 + Google 지도 + CafeOrCoffeeShop (2026-12-16, 대표 전달 지시서)
- **영어판** `/gbrick/info/en`: 영문 주소(택시·지도앱용 한글 주소 병기)·영업시간·국제 전화번호·메뉴·FAQ 9개. 한국어↔영어 전환 링크, `hreflang` ko/en 상호 연결, sitemap·llms.txt 등록.
- **메뉴 SSOT**: 음료·붕어빵·계절 메뉴를 페이지 하드코딩에서 `lib/company/profile.ts` 의 `GBRICK_BRAND.menu` 로 옮김(한/영 이름 함께). 붕어빵 1개 ₩1,200 · 6개 세트 ₩6,500(팥/슈크림) — 주문 앱 메뉴(2026-12-16)와 대조.
- **가격대 자동 계산** `GBRICK_PRICE_RANGE`(메뉴·베이커리 가격에서 최저~최고) — 현재 ₩1,200–₩12,000.
- **구조화 데이터**: `FoodEstablishment` → `CafeOrCoffeeShop`, `hasMap`(Google·네이버 지도), 우편번호 SSOT 이동. 한/영 페이지가 같은 `@id` 를 쓴다.
- **Google 지도 링크**: 한국어 페이지 상단 버튼·오시는 길, 영어 페이지.
- **반영하지 않은 지시서 항목(사실 미확인)**: 붕어빵 3개 ₩3,500·딸기 말차 라떼(주문 앱에 없음), 한옥마을 "800m·도보 13분"(기존 "약 400m"와 충돌), 45평·"대기 줄 없음"·북한산/진관사·"본점" 표기, 좌표(`geo`), Google 비즈니스 프로필 `sameAs`, 중국어·일본어 페이지. 지시서의 영문 주소 "Bldg 101"은 101호(호실)를 동으로 잘못 옮긴 것이라 "Unit 101 (1F)"로 바로잡음.
- **확인 필요**: 자몽 음료 가격이 주문 앱(에이드 4,500·티 5,000)과 웹사이트(5,500·6,000)에서 다르다. 웹사이트 값을 유지했다.

### 송금(계좌이체) 결제 임시 중단 → 전 지점 "매장 현장 결제" (2026-12-17, 대표 지시)
- **이유**: 계좌번호 노출을 이용한 통장 묶기(악용) 예방. 토스페이먼츠 PG 연동 전까지 유지.
- **방법**: `lib/gbrick/storePayments.ts` 의 총 스위치 `TRANSFER_PAYMENT_ENABLED = false` — `resolveStorePayment()` 가 모든 지점에서 null 을 돌려줘 계좌·카카오페이 정보가 화면·API(`/api/gbrick/stores/:id/payment`, 주문 조회)에 나가지 않는다. 계좌 설정·송금 UI(`TransferPaymentCard`)·POS 송금 표시 코드는 **지우지 않았다**(스위치만 켜면 복구). PG 연동 전에는 `true` 로 되돌리지 않는다.
- **문구**: 주문서 결제수단 "매장 현장 결제"(방문 시 카운터에서 카드/현금), 안내문 "앱으로 먼저 주문 접수해 주시면 매장에서 결제 후 바로 제조해 드립니다", 주문 상태 "주문이 접수되었습니다. 매장에서 결제해 주시면 제조를 시작합니다"(푸시 알림 PLACED 동일), 성함 입력칸의 "입금자명" 표현 제거.
- 총 스위치는 `lib/gbrick/paymentFlags.ts`(계좌 데이터와 분리)에 두고 `storePayments.ts` 가 다시 내보낸다. **취소/환불 규정의 "계좌이체 환불" 문구와 개인정보처리방침의 "송금 결제" 문단·"입금 확인" 표현도 이 스위치에 연동해 함께 숨겼다**(대표 지시 2026-12-17). 스위치를 켜면 모두 다시 나온다.
- 유지: 사업자 푸터(본사 대표번호 02-517-1474 — 대표 확인, 매장 안내 번호는 별개)·취소/환불 규정·개인정보처리방침.

### 주문 앱 PG 심사용 사업자 푸터 + 취소/환불 규정 + 손님 주문 취소 (2026-12-14, 대표 지시)
- **푸터** `components/gbrick/GbrickFooter.tsx`: 상호·대표자·사업자등록번호·사업장 주소·대표번호·이메일·서비스명, [개인정보처리방침](`/privacy`)·[취소 및 환불 규정] 링크, 카피라이트. `/gbrick` 홈, `/gbrick/stores`, `/gbrick/mypage`(로딩·실패·비로그인 화면 포함) 하단. 사업자 정보는 `lib/company/profile.ts`(`COMPANY.addressFull` 추가, 대표 제공 주소)에서 가져온다.
- **규정 페이지** `/gbrick/terms/refund` (문구 SSOT: `lib/gbrick/refundPolicy.ts`). 주문 상태 화면에도 링크.
- **손님 주문 취소(신규)** `POST /api/gbrick/orders/[orderId]/cancel` + 주문 상태 화면 [주문 취소] 버튼: 매장이 접수하기 전(PENDING)만 가능, 조건부 UPDATE로 접수와 동시에 눌려도 접수된 주문은 취소되지 않는다. 규정의 "접수 전 앱에서 즉시 취소"를 실제 기능으로 뒷받침하기 위해 추가했다.
- 카드·간편결제 환불 문구는 **PG 연동 전까지 숨김**(대표 지시 2026-12-14). 연동을 켜는 날 `lib/gbrick/refundPolicy.ts` 의 `CARD_PAYMENT_ENABLED` 를 `true` 로 바꾸면 다시 보인다.

### GBRICK 공식 로고(빨간 물방울 G) 교체 + 앱 아이콘 2종 분리 (2026-12-14, 대표 지시)
- **심볼**: `components/gbrick/GbrickLogoMark.tsx`·`public/logo-drop.svg` (물방울 `#D71920` + 흰색 굵은 G). G는 글꼴이 아니라 path(획)로 그려 기기와 상관없이 같은 모양. **공식 로고 원본 벡터가 아니라 이미지를 보고 근사한 도형** — 원본 SVG/AI 파일을 받으면 두 파일의 path만 바꾸면 된다.
- **화면 적용**: `/gbrick` 헤더·근처 매장 카드, `/gbrick/stores` 매장 카드 썸네일, 매장 POS(`store-pos`) 헤더.
- **홈 화면 아이콘**: 고객앱=흰 배경(`#FFFFFF`)+빨간 물방울 G, 사장님앱=차콜(`#18181B`)+빨간 물방울 G+금색 `ADMIN` 배지. 192/512/apple-touch 180/favicon 32, 파일명 `-v2`(iOS 캐시 우회). `manifest.json`·`manifest-admin.json`·각 layout `metadata.icons`·푸시 알림 아이콘(`gbrick-sw.js`) 연결. 기존 갈색 G 파일은 남겨 둠(미사용).
- 이미 설치된 홈 화면 아이콘은 iOS가 **설치 시점 그림을 계속 쓰므로** 삭제 후 다시 "홈 화면에 추가"해야 바뀐다.

### 은평 본점 송금 결제 계좌 등록 (2026-12-07, 대표 제공)
- `lib/gbrick/storePayments.ts` 의 `store-001`: 국민은행 009937-04-034781 / 예금주 (주)디자인포비(대표 확인: 은행 등록 표기). **카카오페이 링크는 비어 있음**(개인 송금용 약관 확인 전). 이 변경으로 **은평 본점의 앱 주문은 송금 결제 흐름**(주문 후 계좌 안내 → 입금 확인 후 접수)으로 바뀐다. 되돌리려면 `store-001` 항목을 지우면 현장 결제로 돌아간다. 다른 4개 지점은 변동 없음.

### GBRICK 지점별 송금 결제(계좌이체·카카오페이) + 개인정보 수집 동의 (2026-12-05, 대표 요청)
- **지점별 결제 정보**: `lib/gbrick/storePayments.ts` 의 `STORE_PAYMENTS` 에 지점 ID 별로 `bankName`·`accountNumber`·`accountHolder`·`kakaoPayLink`·`kakaoPayQrImage` 를 채운다(DB 변경 없음). 값이 없거나 형식이 틀리면(계좌 불완전, 카카오페이가 아닌 주소 등) 그 지점은 기존 "현장 결제" 안내로 돌아간다. 샘플(가짜) 지점 `sample-store-a/b` 는 **운영에서는 쓰이지 않는다**.
- **주문서(`/gbrick/cart`)**: 성함·연락처 입력, **[필수] 개인정보 수집·이용 동의** 체크 + "내용 보기"(수집 항목·목적·보유 기간 모달), 미입력·미동의 시 주문 버튼 비활성과 안내 문구. 송금 지점은 결제수단이 "계좌이체 · 카카오페이 송금"으로 바뀐다.
- **주문 완료(`/gbrick/orders/:id`)**: 송금 지점이면 큰 금액, [카카오페이로 바로 송금하기](새 탭), QR(있을 때만), 계좌 정보 + [계좌번호 복사](토스트), 입금자명 안내, [입금 완료했어요] → "매장 확인 대기"(새로고침 후에도 유지). 사장님이 접수하면 카드는 접힌다.
- **입금 완료 신고는 신고일 뿐**: `POST /api/gbrick/orders/:id/transfer-report` 는 주문 상태를 바꾸지 않고, 실제 입금 확인·접수는 사장님이 은행 앱으로 한다.
- **POS**: 송금 지점은 주문 카드에 "송금 대기·입금 확인 필요 / 입금 완료 보고됨", 접수 버튼 "입금 확인·접수", 주방 주문서에 "송금 결제 - 입금 확인 후 제조"(현장 결제 문구 대신), 손님 연락처 표시.
- **개인정보**: 연락처는 숫자만 저장(`gb_orders.guestPhone`, 기존 컬럼 — 운영 DB 확인), 동의 없이는 저장·접수 거절. **끝난 주문(픽업 완료·취소·환불)의 성함·연락처는 매일 영업일 종료 크론에서 자동 파기**(동의 문구의 "지체 없이 파기"를 지키는 구현). 관리자 주문 목록 API(`GET /api/gbrick/admin/orders`, PIN 없이 열려 있음)는 **PIN 쿠키가 있을 때만 연락처를 내려준다**.
- 개인정보처리방침 2부에 연락처·송금 결제·파기 문구 반영.
- **미확인**: 실제 계좌·카카오페이 링크로의 송금, 실제 기기. 가짜 서버·모의 DB 로 서버 19개 경로, 화면은 가짜 API 로 확인.
- **법률 확인 필요**: 계좌이체 결제 기록의 전자상거래법 보존 의무(5년)와 "성함·연락처 즉시 파기"의 충돌 여부.

### 소셜 로그인 버튼 숨김 + Supabase 자동 일시정지 방지 (2026-12-05, 대표 지시)
- 설정이 안 된 Apple·Google·카카오·네이버 버튼을 숨김. 켜진 것만 `lib/auth/socialProviders.ts` 목록에 넣는다(지금은 비어 있음 → 이메일 로그인만 표시).
- `/api/cron/keepalive` 매일 03:23 KST(Vercel cron): DB `SELECT 1` + Supabase REST 요청 1회. 무료 요금제 7일 무활동 일시정지 방지. 읽기 전용, 비용 0원.

### 소셜 로그인 후 "페이지를 찾을 수 없음" 수정 (2026-12-05, 대표 제보)
- 원인: Apple·Google·카카오 버튼만 `NEXT_PUBLIC_SITE_URL` 미설정 시 기본값을 `http://localhost:3000`으로 써서, 운영에서 로그인 후 localhost로 돌아갔다. 사이트 주소 기준(`lib/site.ts` SITE_URL)을 쓰도록 통일.
- 로그인 후 원래 가려던 화면(`?redirect=/hq`)으로 돌아간다 — 이메일·Apple·Google·카카오·네이버 모두. 외부 주소로 보내는 공격을 막기 위해 사이트 안 경로만 허용(`lib/auth/safeNextPath.ts`).
- 같은 날: 관리자 로그인용 Supabase 프로젝트(Design FOBEE AI)가 무료 요금제 자동 일시정지 상태였음 → 대표가 재개.

### 고객 AI 검색 진단 → 제안서 서비스 (2026-12-03, 대표 요청)
- 다른 사업자(병원 우선, 카페)의 사이트 주소를 넣으면 **AI 검색 준비도 100점 점수 · 고칠 목록 · 제안서 초안**을 만든다. 화면 `/hq/geo-audit`(HQ 메뉴 "고객 AI 진단"), API `POST /api/hq/geo-audit`(관리자 전용), CLI `scripts/geo-audit.ts`. AI API 비용 0원.
- 점검 5범주 26항목: AI 접근성(robots.txt AI 크롤러 10종·JS 없이 보이는 본문 등) · 구조화 데이터(업종 스키마) · 핵심 정보(주소·전화·시간·진료과목/메뉴) · 답변형 콘텐츠(FAQ) · 신뢰·법규.
- 병원: 의료법 제56조·제27조 기준 주의 표현(후기·전후 비교·완치·할인 유인·최상급)을 **"법률 검토 필요"로만** 표시. 제안서에 법률 자문이 아니라는 안내와 사전심의 안내가 자동으로 들어간다.
- 비용 표기: **진단 무료, 다음 단계(정비·콘텐츠·재측정)부터 유료** (대표 결정 2026-12-03). Footer에 사업자등록번호 220-81-99805 표기(`COMPANY.businessNumber`).
- 제안서는 효과를 보장하지 않고, GBRICK 실측(Set C 25% → Set D 45%)을 인과 미증명 문구와 함께 싣는다. 가격은 "[대표 결정 필요]"로 비워 둔다.
- 서버가 임의 주소로 요청하므로 SSRF 방어(사설·메타데이터 IP 차단, 리다이렉트 재검사, 10초·2MB 제한).
- 시운전(우리 사이트 4곳)에서 오탐 2건(₩ 가격 미인식, "최초 가맹금"을 최상급으로 오인)을 찾아 고침. 문서: `docs/ai-search-business/geo-audit-service.md`.

### 컵 홀더 QR — 모바일오더·창업문의 (2026-11-30, 대표 요청)
- 인쇄물에는 짧은 고정 주소만 찍는다: `/qr/order` → 고객 앱(`/gbrick`), `/qr/startup` → 가맹 페이지 무료 가맹상담 신청 칸(`/franchise?utm_source=cup_holder…#consult`). 일시 이동(307)이라 **인쇄 후에도 연결 대상을 `lib/qrLinks.ts` 한 곳에서 바꿀 수 있다**(홀더를 다시 인쇄하지 않아도 됨).
- 창업 문의로 들어와 상담을 남기면 유입 채널 `cup_holder` 가 상담 태그로 남는다(기존 attribution 규칙). 스캔 수는 Vercel 요청 기록의 `/qr/*` 로 센다.
- 인쇄용 파일(저장소 밖): QR SVG·PNG 2종, 인쇄 규격 PDF. 두 QR 모두 디코딩 검증(축소·흐림 시험 포함).

### 홈페이지 접속 장애 제보 점검 + 오류 보호 장치 (2026-11-30)
- 제보: iPhone Safari 에서 www.fobee.co.kr 이 흰 화면. **점검 시점에는 재현되지 않음**(PC·아이폰 크기 Chromium, WebKit 엔진, 30회 반복 요청 모두 정상, Vercel 배포 READY, 도메인·SSL 정상, 운영 로그 오류 0).
- 약점 발견: 사이트에 `error.tsx`·`global-error.tsx` 가 없어 자바스크립트 오류 한 번에 안내 없이 빈 화면이 될 수 있었다 → `app/error.tsx`, `app/global-error.tsx` 추가(외부 CSS 에 기대지 않는 안내 + 다시 시도·홈으로). 임시 오류 페이지로 동작 확인 후 임시 파일 삭제.
- 확인하지 못함: 제보된 실제 아이폰 기기·당시 시각의 상태. 원인은 확정하지 못했다(가능성: 배포 직후 일시 지연·옛 화면 캐시).

### GBRICK 주문/결제 화면 — 카드 승인 후를 대비한 틀 (2026-11-30, 대표 요청)
- 주문 화면(`/gbrick/cart`)을 매머드오더식 흐름으로 개편: 매장 이름·주소, **주문 메뉴(+메뉴 추가하기)**, 주문 할인(쿠폰은 "준비 중"), **제조/픽업 요청사항**(선택 목록·직접 입력 → 주방 주문서 메모), 픽업 이름, **결제수단**(현장 결제 선택됨 / 카드결제·간편결제 "준비 중"), **결제정보**(주문금액·할인금액·총 결제금액), 확인 체크, **"주문 정보를 확인해 주세요!" 확인 시트**(닫기/주문하기).
- **연동 전에는 결제가 된 것처럼 꾸미지 않는다**: 카드·간편결제는 눌러도 선택되지 않는다. 결제수단 목록은 `lib/gbrick/launch.ts` 의 `PAYMENT_METHODS`(PG 연동 후 `enabled` 를 켠다).
- 함께오더에 담는 중일 때의 화면은 그대로(올리기 버튼만).
- 추가 문서 `GBRICK-PAYMENT-PLAN.md`: 필요한 화면 9가지(우리가 만드는 것/PG가 제공하는 것), 결제 흐름(서버가 승인을 직접 확인한 뒤에만 주문 확정), 서버 필요 사항, 대표 결정 사항.
- **미확인**: 실제 기기. 가짜 API로 화면 흐름(체크 전 버튼 비활성, 확인 시트, 요청·픽업 이름이 주문 요청에 실림)을 확인했다.

### POS(사장님 앱) 창 버튼 — 윈도우 ─ □ ✕ 로 줄이고 돌아오기 (2026-11-23, 대표 요청)
- **원인**: POS 설치 파일이 크롬을 `--kiosk`(창 버튼 없는 전체화면 고정)로 실행해, 다른 프로그램(네이버 주문 등)으로 오갈 수 없었다. 웹 페이지는 브라우저 창을 직접 줄일 수 없어 앱 안 버튼으로는 해결되지 않는다.
- **수정**: `public/downloads/gbrick-pos-setup.bat` 이 `--kiosk` 대신 `--app --start-maximized` 로 바로가기를 만든다 → 창 모드로 열려 윈도우의 ─ □ ✕ 가 오른쪽 위에 나타난다. 이미 자동 시작을 등록한 PC는 묻지 않고 같은 방식으로 갱신(옛 전체화면 바로가기가 남지 않게). 줄 끝을 CRLF 로 고정(`.gitattributes` `*.bat -text`).
- 앱 안의 ─ 버튼: 전체화면이면 풀어 주고, 키오스크로 켜져 있으면 "설정 파일 받기" 안내 창을 연다(이전에는 F11 안내 문구만 떴다).
- **적용 방법**: 매장 POS PC에서 설치 파일을 한 번 다시 실행(옛 POS 창은 Alt+F4). **Windows PC에서는 확인하지 못함**(이 환경은 리눅스) — 화면 안내 창·파일 제공만 확인.

### GBRICK 함께오더 (2026-11-21, 대표 요청)
- **방식**: 메뉴 화면의 "함께오더" 버튼으로 방을 만들고 → 초대 링크(공유 창·복사)를 카카오톡 등으로 보내면 → 친구들이 **로그인·앱 설치 없이** 링크로 들어와 각자 메뉴를 담고 → **방장이 한 번에 주문**한다. 결제는 소프트 런칭 동안 방장이 픽업할 때 매장에서 한다.
- **하지 않은 것**: 연락처(주소록) 접근, 카카오톡 친구 선택·초대장 발송(카카오 비즈 앱 권한 필요). 대신 링크 공유로 같은 목적을 이룬다.
- **API**: `POST /api/gbrick/group`(방 만들기), `GET /api/gbrick/group/:code`(현황), `PUT …/items`(내 메뉴 올리기·고치기·빼기), `POST …/submit`(방장 주문). 방 코드 8자리, 방장·참여자 비밀값은 이 기기에만 저장(링크에 없음), 응답에도 노출하지 않는다.
- **안전장치**: 가격·옵션은 서버가 다시 계산, 참여자 최대 10명, 방장 비밀값이 맞아야 주문, **같은 방은 한 번만 주문**(동시에 두 번 눌러도), 주문이 거절되면 다시 시도 가능, 주문 뒤에는 메뉴 변경 불가.
- **저장**: 새 표 없이 `gb_idempotency_keys` 임시 행(12시간 뒤 만료, 매일 00:05 정리 — `close-day` 크론). 주방 메모에 "함께오더 N명(이름)"이 찍힌다.
- **리팩터링**: 주문 접수 규칙을 `lib/gbrick/orderSubmit.ts` 로 분리해 일반 주문과 함께오더가 같은 검증을 쓴다(기존 주문 동작·메시지 동일, 회귀 테스트 통과).
- **개인정보처리방침 2부**에 함께오더 항목(참여자 이름·임시 보관) 추가.
- **미확인**: 실제 기기(카카오톡 인앱 브라우저의 공유·복사 동작), 운영 DB. 모의 DB로 30개 경로, 화면은 가짜 API로 확인.

### 카카오 연결 해제 웹훅 (2026-11-19)
- `GET|POST /api/gbrick/auth/kakao/unlink`: 고객이 카카오에서 앱 연결을 끊거나 계정을 삭제하면 카카오가 알려 주고, 그 회원의 닉네임을 지우고 비활성화한다(마이페이지 탈퇴와 같은 처리, 주문 기록 보존). 반복 알림에도 결과가 같다.
- 인증: `Authorization: KakaoAK {앱 어드민 키}` 를 환경변수 `GBRICK_KAKAO_ADMIN_KEY` 와 비교(시간 일정 비교). 키가 없으면 503, 틀리면 401.
- **미설정 상태**: Vercel 에 `GBRICK_KAKAO_ADMIN_KEY` 입력 + 카카오 개발자 콘솔 웹훅 등록이 필요하다(대표 작업). 실제 카카오 서버와의 연동은 이 환경에서 확인하지 못했다(모의 요청 11개 경로 + 단위 테스트로 검증).

### 개인정보처리방침에 GBRICK 앱 이용자 항목 추가 (2026-11-19, 대표 승인: 법률 검토 후 게시)
- `/privacy` 를 1부(가맹·상담, 기존 문구 그대로) · 2부(GBRICK Coffee 앱) · 공통 사항으로 구성. 로그인 화면의 방침 링크는 `/privacy#app` 로 연결.
- 2부: 수집 항목(회원번호·닉네임/이름·주문 정보·알림 구독·쿠키), 목적, 보유기간(주문 기록은 전자상거래법 5년/3년), 제3자 제공 없음, 위탁·국외 이전(Supabase Inc., Vercel Inc. — 미국 법인), 쿠키 거부, 이용자 권리, 안전성 확보 조치(실제 시행 항목만).
- 공통: 파기 절차·방법, 권익침해 구제 방법(118·1833-6972·1301·182), 시행일(2026-11-19)·변경 공지.
- **서버 위치 확인(2026-11-19)**: Supabase 프로젝트 gbrick-app-dev 의 Region 은 ap-northeast-2 (서울) — 방침에 반영. Vercel Function Region 은 미확인(방침에는 "설정에 따라 달라질 수 있음"), 1부(상담) 쪽 처리위탁·보관 항목은 이번에 손대지 않음, 법률 전문가 검토는 거치지 않음(코드·법령 상식 기준 점검).

### GBRICK 영업시간 밖에도 메뉴 보기 (2026-11-18, 대표 지시)
- 매장 목록에서 영업시간 밖(영업 종료)인 은평뉴타운 본점도 **"메뉴 보기 (지금은 주문 불가)"** 로 메뉴 화면에 들어갈 수 있다. 이전에는 버튼이 비활성이라 메뉴를 볼 수 없었다.
- 주문은 그대로 막는다: 메뉴 화면 상단 안내("지금은 영업시간이 아니라 주문할 수 없어요"), 담기 버튼 비활성, 서버(`POST /api/gbrick/orders`)도 영업시간 밖 주문을 거절한다. 오픈 예정·영업 준비중 매장은 이번 범위가 아니라 그대로.

### GBRICK 카카오·네이버 회원 로그인 + 회원 포인트 기반 (2026-11-18)
- **로그인**: `/api/gbrick/auth/kakao|naver`(시작) · `…/callback`(돌아오는 곳). 서명된 쿠키 `gbrick_member`(60일)로 로그인 유지. 회원 번호는 `kakao_<고유번호>` — 기존 `gb_customers.id`(TEXT)를 그대로 쓰므로 **DB 표 변경 없음**. 받는 정보는 닉네임·회원번호뿐.
- **환경변수(Vercel, 대표 입력)**: `GBRICK_KAKAO_REST_API_KEY`, `GBRICK_KAKAO_CLIENT_SECRET`, `GBRICK_NAVER_CLIENT_ID`, `GBRICK_NAVER_CLIENT_SECRET`. 기업 홈페이지 네이버 로그인(`NAVER_CLIENT_ID`)과 **다른 앱**이라 이름을 분리했다. 키가 없으면 로그인 버튼은 "준비 중" 안내를 보인다.
- **주문 연결**: 로그인한 회원의 주문은 회원에게 연결(`customerId`), 쿠키가 위조·만료·탈퇴 회원이면 비회원 주문으로 접수.
- **사실 정정(원칙 1)**: `GET /api/gbrick/orders` 가 **샘플(가짜) 주문 목록**을 돌려주던 것을 회원의 실제 주문만 돌려주도록 수정. 비로그인은 빈 목록.
- **포인트(테스트 기간 중 적립 없음 — 대표 결정 2026-11-18)**: 다른 매장은 본사 결제 후 정산이라 포인트를 주면 정산이 복잡해진다. 마이페이지의 포인트 박스는 적립이 켜질 때까지 숨긴다. 켜기 전에 매장 간 정산 방식부터 정한다. 기반 기능: 픽업(PICKED_UP) 확인된 주문만 적립, 같은 주문은 장부(`idempotencyKey`)로 한 번만. 적립률 `MEMBER_POINT_RATE = 0`(대표 결정 전까지 꺼짐 — `lib/gbrick/launch.ts`). 포인트 사용(차감)은 아직 없음.
- **마이페이지·로그인 화면 재작성**: 옛 Supabase 로그인(동작하지 않는 아이디/비밀번호 폼)과 쓸 수 없는 스탬프·쿠폰 탭 제거. 마이페이지 "주문 금액의 2% 자동 적립" 문구는 사실과 달라 삭제.
- **탈퇴**: 이름 삭제·비활성화, 주문 기록 유지, 진행 중 주문이 있으면 거절.
- **알려진 문제(2026-11-18, 실제 아이폰 확인)**: 홈 화면 앱(standalone)에서 네이버 로그인이 "개발자센터에 등록되지 않은 사이트"로 막힌다. 사파리는 정상, 카카오는 홈 화면 앱에서도 정상. 원인 미확정(앱 안 브라우저가 출처 정보를 보내지 않는 것으로 추정). 임시로 홈 화면 앱에서는 네이버 버튼을 숨기고 안내한다. 원인 확인 시 되돌릴 것.
- **버그 수정**: `findOrCreateAccount` 가 `updatedAt`(NOT NULL) 없이 INSERT 해 항상 실패하던 것을 수정.
- **미확인**: 실제 카카오·네이버 서버와의 로그인, 운영 DB 동작은 이 환경에서 확인하지 못했다(모의 서버·모의 DB 로 37개 경로 검증). 카카오 연결 해제 웹훅, 개인정보처리방침의 GBRICK 회원 항목은 미구현·미확인.

### GBRICK 고객 앱 소프트 런칭 준비 — 은평뉴타운 본점, 현장 결제 (2026-11-18, 대표 승인)
- **방식**: 웹앱(PWA)으로 먼저 오픈. 앱 결제(PG) 연결 전까지는 픽업할 때 매장 카운터에서 결제. 비회원 주문, 포인트·회원 기능은 이번 단계에서 제외.
- **은평뉴타운 본점만 주문 가능** (`lib/gbrick/launch.ts` 의 `LAUNCH_STORE_IDS`). 나머지 매장은 "오픈 예정"으로 보이고 서버도 거절한다.
- **주문 접수 서버 검증** (`POST /api/gbrick/orders`): 금액·옵션을 DB의 메뉴·옵션으로 다시 계산(화면이 보낸 가격 무시), 품절·판매 중지·하나만 선택하는 묶음 위반·수량 범위 검증, 영업시간(KST)·매장 상태 확인, 10분 40건 초과 시 일시 제한, 포인트 사용값 무시.
- **가짜 성공 제거**: DB 오류 때 임시(mock) 주문을 성공처럼 돌려주던 동작을 없애고 "주문을 접수하지 못했어요"로 알린다.
- **영수증 프린터 보안**: 손님이 이름·메모에 넣은 제어문자(ESC/GS)가 프린터 명령(금전함 열기·용지 절단 등)으로 해석되지 않도록 서버에서 제거하고 프린터 코드에서도 공백으로 바꾼다.
- **화면**: 장바구니·주문 상태에 결제 안내, 포인트 문구 제거, 영업시간 밖·오픈 예정 매장은 담기 비활성, 홈 화면의 회원가입 안내를 소프트 런칭 안내로 교체, POS 주문 카드·주방 주문서에 "현장결제" 표시.
- **미확인**: 실제 운영 사이트·매장 POS 에서의 동작은 이 환경에서 확인하지 못했다(운영 사이트 접속 불가).


### Supabase RLS 활성화 — 치명적 보안 경고 해소 (2026-11-03)
- **문제**: 전체 17개 테이블에 RLS(Row Level Security)가 비활성화 상태. anon 키로 누구든 데이터 전체를 읽기·수정·삭제 가능했음.
- **처리**: 신규 마이그레이션 `20261103000000_enable_rls` + `database/rls-policies.sql` 작성.
- **정책 설계**:
  - `profiles / projects / space_photos / design_generations / design_images / estimates` — 본인 소유 행만 접근, 관리자 전체 조회
  - `leads / public_generations` — 비인증 INSERT 허용(문의 폼·공개 AI 스튜디오), 읽기·수정·삭제는 관리자만
  - `lead_notes / ai_search_*` (7개) — 관리자 전용
  - `is_admin()` SECURITY DEFINER 함수 → profiles RLS 재귀 없이 관리자 판정
- **기존 API 영향 없음**: Prisma 백엔드는 service_role 키 사용 → RLS 자동 우회
- **적용 방법**: Supabase 대시보드 SQL Editor에서 `database/rls-policies.sql` 실행 (§0 원칙 6 — 대표 최종 확인 후 실행)

### 「대화로 주문」 웹 체험판 — fobee.co.kr/gbrick-order (2026-10-03, 대표 지시)
- 매장용 음성 주문(voice-order/)을 홈페이지에서 휴대폰으로 체험할 수 있게 했다. 원본은 voice-order/ 하나이고, `next.config.mjs`가 빌드 때 `scripts/sync-voice-order.mjs`로 `public/gbrick-order/`에 복사한다(복사본은 git 제외 — 같은 코드를 두 곳에 두지 않음).
- **사실대로 표시**: 홈페이지(Vercel)는 매장 PC와 연결되어 있지 않아 주문이 매장에 가지 않는다. 그래서 첫 화면·완료 화면에 "체험판이에요. 여기서 하는 주문은 매장에 전달되지 않아요"를 적고, 주문서 출력 버튼을 숨기고, 직원 호출은 "체험판에서는 되지 않아요"로 안내한다(§0 원칙 1·3). 검색 노출 제외(noindex), 메뉴(내비게이션) 링크 없음.
- 같은 주문 엔진을 브라우저 안에서 돌린다(`voice-order/frontend/web-demo.js`, API 경로표 `backend/router.mjs`를 매장 서버와 공유). 체험 기록은 그 기기 브라우저에만 저장.
- **검증**: `npm run qa` 통과(lint 0 · tsc · build 45페이지 · vitest 141) · `next start` 운영 빌드에서 /gbrick-order 200, JS MIME 정상, 홈 200 · 아이폰 크기 브라우저 8단계(음성 모의·텍스트·완료 문구·직원 호출 문구·JS 끔) PASS · voice-order 자체 테스트 28 + 브라우저 21 PASS.
- **확인하지 못한 것**: 배포 후 실제 fobee.co.kr 화면과 실제 아이폰 마이크 — 이 작업 환경에서는 fobee.co.kr에 접속이 막혀 있다.

### GBRICK AI VOICE ORDER MVP v0.1 — 독립 데모 `voice-order/` (2026-10-02, 대표 지시)
- **기존 시스템과 분리**: 저장소 안 별도 폴더, 의존성 0개 Node 서버. 홈페이지 빌드·lint·tsc·배포 대상이 아니다. POS·키오스크·결제·HERMES·JARVIS·ERP·DB는 건드리지 않았다.
- 음성(Web Speech API)/텍스트 → 규칙 기반 주문 분석 → 확인 질문 → 주문 확인 → `GB-YYYYMMDD-001` → 브라우저 인쇄 주문서 → "결제는 카운터에서" (`PAY_AT_COUNTER`). 테스트 대시보드 상단 **DEMO / TEST DATA**.
- **추측 금지**: "커피"는 "아메리카노를 말씀하시나요?", 온도를 말하지 않으면 묻는다, 없는 메뉴는 만들지 않는다. 가격은 `voice-order/data/menu.json` 한 곳.
- 휴대폰 마이크용 HTTPS(자체 서명, openssl) 포트를 함께 연다.
- **검증**: `npm test` 18건 PASS · 브라우저 E2E(Chromium, iPhone 390px·태블릿 820px, 음성은 모의 객체) 14단계 PASS.
- **확인하지 못한 것**: 실제 아이폰·태블릿 접속과 실제 마이크 음성 인식 — 이 클라우드 컨테이너에는 기기·마이크·매장 Wi-Fi가 없다.

### 자서전 코너 `/memoir` — 질문에 답하면 원고가 되는 도구 (2026-08-21, 대표 지시)
- **별도 사이트가 아니라 DesignFOBEE 안에 붙였다**: 도메인 신뢰도·헤더/푸터·배포 파이프라인·SEO를 그대로 쓰고, 나중에 트래픽이 붙으면 서브도메인만 이 경로로 돌리면 된다. 지금 사이트를 하나 더 만들면 배포·인증서·개인정보 처리방침이 두 벌이 된다.
- **질문 156개 · 13장 · 5부** (`lib/memoir/questions.ts`): 대표 원고 「유리 벽돌을 쌓다」의 구성(5 PART / 15장 / 부록)에서 도출해 누구에게나 쓸 수 있는 형태로 일반화했다. 요약이 아니라 장면을, 감각과 숫자를 묻는다. 무너졌던 때·미안했던 사람·부끄러웠던 일을 정면으로 묻는 장을 넣었다(§0-2 원칙 3).
- **300쪽 계산을 화면에 공개한다**: 한 쪽 = 660자. 대표 원고 PDF 본문 49,517자 / 75쪽 ≈ 660에서 나온 값이고, 신국판 단행본 통상치(600~700자/쪽)와도 맞는다. 156문항 × 1,269자 = 197,964자 ≈ 300쪽. 화면의 모든 수치는 배열에서 계산하므로 질문을 늘리면 저절로 맞는다(§14-A ①). "실제 인쇄 쪽수는 판형·글자 크기·사진에 따라 달라집니다"를 함께 적었다(§0-2 원칙 3).
- **말로 답한다**: `VoiceInput`이 브라우저 음성 인식(Web Speech API, `ko-KR`)으로 실시간 받아쓴다. 음성을 서버로 보내지 않아 비용도 개인정보 이동도 없다. 지원하지 않는 브라우저에서는 버튼을 감추고 **키보드의 마이크 버튼**을 안내한다 — 이 경로가 실제로는 어느 기기에서나 동작한다.
- **원고는 이 기기 안에만 둔다**(`lib/memoir/storage.ts`, localStorage): 자서전에는 회복·가족·신앙까지 들어간다. 기본값을 "내 폰에만"으로 잡으면 로그인도 필요 없다 — 주 사용자가 40~80대다. 대신 브라우저 기록을 지우면 사라지므로 **내보내기 버튼을 화면 맨 위 눈에 띄는 자리**에 두고 반복해 권한다. 서버 동기화가 필요해지면 이 모듈만 어댑터로 바꾸면 된다(DB 마이그레이션은 승인 대상, §0-2 원칙 6).
- **AI는 묻기만 하고 사실을 만들지 않는다**: `/api/memoir/followup`은 답변에 실제로 나온 내용만 근거로 꼬리질문 3개를 만든다. `/api/memoir/polish`는 문장만 다듬고 "원문에 없는 사실·숫자·이름·감정을 절대 만들어 넣지 마세요"를 프롬프트 첫 줄에 둔다. 다듬은 글은 원본을 덮어쓰지 않고 나란히 보여주고 사용자가 고른다(§14-A ②⑤).
- **두 버튼을 누를 때만 답변이 서버를 거친다**는 사실을 버튼 바로 아래 명시했다.
- **기존 원고 가져오기**: 이미 써둔 글을 장을 골라 붙여넣으면 원고에 그대로 합쳐진다. 백업 JSON 복원은 덮어쓰기이므로 `confirm`으로 한 번 받는다.
- **JS가 실패해도 질문이 보인다**(§0-6): `opacity: 0` 기본값을 쓰지 않았다. 배포본 HTML을 직접 확인해 랜딩 본문과 쓰기 화면의 첫 질문이 서버 렌더 결과에 들어 있는 것을 확인했다. 본문 15px 이상, 버튼 높이 48~56px.
- **검증**: `npm run lint` exit 0 · `npx tsc --noEmit` exit 0 · `npm run build` exit 0(`/memoir`·`/memoir/write`·`/memoir/book` 3개 라우트 + API 2개 생성) · `npm run test` **115건 PASS**(자서전 18건 신규) · `next start`로 띄워 세 페이지 200 응답과 SSR 본문·계산 수치(156/13/5/1,269/197,964/300/660) 실제 확인.
- **확인하지 못한 것(정직 기록, §0-2 원칙 7)**: ① 실제 아이폰 사파리에서의 음성 인식 동작 — 이 컨테이너에는 마이크도 iOS 기기도 없다. 배포 후 실기기 확인이 필요하다. ② 두 AI API의 실제 응답 — `GEMINI_API_KEY`가 이 환경에 없어 호출하지 못했다. 라우트의 입력 검증·오류 처리 경로만 코드로 확인했다. ③ 실제 인쇄 쪽수 — 판형이 정해지지 않아 환산값이다.

### Hermes Agent 설치 키트 — 노트북 + 디스코드로 업무 (2026-08-11, 대표 지시)
- **공식 저장소를 직접 받아 확인했다**: `github.com/NousResearch/hermes-agent`(MIT, 커밋 `69ae247`). 공식 문서 사이트는 네트워크 정책에 막혀 있어 저장소를 클론해 `website/docs/`를 읽었다. **추측으로 쓴 명령어는 없다.**
- **[HERMES-SETUP-WINDOWS.md](HERMES-SETUP-WINDOWS.md) 신설**: 설치(PowerShell 한 줄) → 모델 선택 → 디스코드 봇 생성 → 게이트웨이 연결 → 로그인 시 자동실행 → GBRICK 스킬 적용. 약 40분.
- **`hermes-skills/gbrick-hq/SKILL.md` 신설**: 헤르메스에 넣는 회사 규칙 스킬. §0-5 공개/비공개 기준, 금지 표현("3년간 폐점 0건" 등), 전령 API 호출법, 배포 전 5항목 자체 점검. `blueprint.schedule: "0 7 * * *"`로 매일 07:00 아침 브리핑 예약이 스킬 안에 포함된다. frontmatter YAML 파싱 검증 완료.
- **"브리핑을 다시 쓰지 마라"를 스킬에 명시**: 전령이 사내 규칙에 맞춰 완성한 문안을 LLM이 재작성하면 단서("이보다 높을 수 있습니다", "추정하지 않음")가 빠질 수 있다. 받은 마크다운을 그대로 전달하게 했다.
- **보안**: 공식을 흉내 낸 도메인(`hermes-agent.org`·`hermesagents.net`·`hermesagent.agency` 등)이 다수 확인돼 설치 문서에 경고를 넣었다. 코드 실행 권한을 갖는 프로그램이라 가짜 설치 시 피해가 크다. Public Bot OFF + 수동 초대 URL, `DISCORD_ALLOWED_USERS` 본인 ID만을 권장한다.
- **미검증(정직 기록)**: 실제 설치를 실행해보지 않았다(이 세션은 임시 컨테이너, 대표님 노트북 접근 불가). `/api/hq/courier/morning`이 `main` 미병합이라 운영 도메인에서 아직 응답하지 않는다. `N8N_SERVICE_TOKEN`의 운영 환경 설정 여부도 확인하지 못했다. 전부 문서 §7에 명시.

### 아침 브리핑 + 이름 정리 — "헤르메스"는 외부 에이전트에 양보 (2026-08-11)
- **이름 변경**: 대표님이 말씀하신 "헤르메스"는 그리스 신화 비유가 아니라 **Nous Research의 오픈소스 자율 에이전트 Hermes Agent**였다. 같은 이름이 사내에 둘 생기는 것을 막기 위해 이 저장소의 전달 계층을 **전령(Courier)**로 바꿨다 — `lib/hermes/**`→`lib/courier/**`, `agents/hermesAgent.ts`→`agents/courierAgent.ts`, `/api/hq/hermes`→`/api/hq/courier`, `AI_STAFF` 표기 포함. 앞으로 "헤르메스"는 외부 에이전트만 가리킨다.
- **아침 브리핑 신설**: `lib/courier/morning.ts` + `runMorning()` + `/api/hq/courier/morning`(GET/POST). 그날 만들어진 봉투를 중요도별로 접어 한 장으로 만든다.
- **아무것도 계산하지 않는다**: ERP 숫자를 다시 세지 않고 `signals.ts`가 만든 봉투를 요약만 한다. 계산을 두 곳에서 하면 숫자가 갈라지기 때문이다(§14-A ⑥). `discord_brief.py`(생활 브리핑 8섹션)와는 목적이 달라 병존시키되, 양쪽 다 상류에서 수치를 받아 쓴다.
- **조용한 아침과 고장난 아침을 구분한다**: 봉투가 0건이어도 `runCourier`와 달리 오류를 내지 않고 "오늘은 조용합니다"를 만든다. 아무것도 안 오면 대표는 시스템이 멈춘 건지 조용한 건지 알 수 없다.
- **날짜는 한국 기준**: `seoulDate()`. `toISOString()`을 그대로 자르면 서버가 UTC일 때 한국 오전 9시가 전날로 찍혀 브리핑 전체가 어제 것이 된다.
- **`?format=md`**: 외부 에이전트가 받은 문안을 그대로 메신저에 붙여넣게 하기 위한 것. JSON을 파싱해 다시 조립하게 하면 그 과정에서 문구가 바뀔 여지가 생긴다.
- **문서**: [HERMES-AGENT-PLAN.md](HERMES-AGENT-PLAN.md) 신설 — Hermes Agent 도입 계획서(사양·비용추정·단계별 절차·승인 대상 2항목). **CEO 승인 대기**. 공식 문서가 네트워크 정책에 막혀 직접 확인하지 못한 점을 문서 §0에 명시.
- **검증**: `npm run qa` exit 0(lint·tsc·build·test) · `npm run audit` exit 0(발견 2건 전부 기존 항목) · `npm run check-docs` 0건 · vitest **60건 PASS**(아침 브리핑 6건 신규) · 실제 실행으로 브리핑 원문 생성 확인(봉투 5건, 미전달 5건). Docker 운영환경 반영은 미실행.

### 전령(Courier) — AI HQ 전달 계층 신설 (2026-08-11)
- 대표 지시로 신설. 역할은 4가지 전부(내부 알림 라우터·대외 응대 초안·에이전트 배분·외부 소식 전달)로 확정.
- **설계**: 4가지 업무(①내부신호 ②대외응대 ③부서배분 ④외부소식)를 각각 다른 알림 코드로 만들지 않고, 전부 하나의 **봉투(Envelope) → 라우팅 → 발송대기함(Outbox)** 파이프라인으로 합류시켰다.
- **신규 코드**: `agents/courierAgent.ts`(통합 진입점), `lib/courier/{types,channels,signals,reply,directory,briefing}.ts`, `app/api/hq/courier/route.ts`(GET 채널현황 / POST 발송대기함).
- **발송하지 않는다**: `Outbox.delivered`가 타입 수준에서 `false` 리터럴이다 — "보냈다"고 쓸 수 있는 코드 경로 자체가 없다(AI-STAFF-POLICY §4).
- **채널은 선언이 아니라 판정**: 환경변수를 매 호출 시점에 확인해 `available`/`reason`을 만든다. 현재 실측 결과 이메일(Resend)만 조건부 가용, Discord·Notion·Telegram·카카오는 사유와 함께 `false`(§0-2 원칙 2). 긴급 건에 한해 우선 채널이 전부 막히면 남은 채널을 `fallback`으로 연다.
- **대외 응대는 LLM을 쓰지 않는다**: 생성 모델은 공개하지 않기로 한 수치(가맹점 수·평균 매출)를 문맥에 맞게 지어낼 수 있다. CLAUDE.md §0-5 표를 `lib/franchise/publicFacts.ts`로 코드화하고 인용 가능한 문장만 조립한다. 창업비용 인용 시 "이보다 높을 수 있습니다" 단서와 법정고지가 자동으로 붙는다(§0-2 원칙 3).
- **SSOT 정리**: 법정고지 문구가 `marketerAgent.ts`와 중복될 상황이라 `publicFacts.ts` 한 곳으로 모으고 마케터가 import하도록 바꿨다(§14-A ⑥). 연차는 `yearsSince()` 계산값이라 해가 바뀌어도 저절로 맞는다(§0-2 원칙 5).
- **인사**: `AI_STAFF`에 "전령(Courier)" 등록, 상태 **수습** — 11조건 중 Docker 운영검증·Notion 조직도·Training Center·평가기준 4건 미충족이라 정규직으로 올리지 않았다(AI-STAFF-POLICY §2).
- **검증**: `npm run qa` exit 0 · `npm run audit` exit 0 · vitest 54건 PASS(전령 20건 신규) · 실제 실행으로 봉투 8건 생성 확인. Docker 운영환경 반영은 미실행.

### CTO 업무지시 — 운영 안정화 10단계 (2026-07-29)
- **타입/구조**: `lib/hq/types.ts`·`kpi.ts`·`format.ts`로 API 응답·계산·표시 3계층 분리. `lib/core/`(logger·config·errors·types·constants·helpers) 신설, `/api/hq/erp`에 배선.
- **Discord Morning Brief**: `content-automation-agent/src/discord_brief.py` + `agents/`(Weather·News·Government·Bible·CEO·Dashboard·ERPAgent 7개) 신설. 실WebSearch 데이터로 종단 테스트 완료, 종교 콘텐츠는 자동 생성 안 함.
- **테스트**: pytest 22건(agents 100%·erp_engine 92%·discord_brief 91%) + vitest 7건(kpi.ts) 신규 도입, `npm run qa`에 편입.
- **커밋 게이트**: `npm run verify`(qa→audit→check-docs-sync) + pre-commit 훅으로 실제 강제.
- **Public Repo 점검**: Secrets·Env·Actions·Webhook·Deploy 전수 점검 — Private 전환을 막을 노출 없음 확인(전환 자체는 대표님 액션 대기).
- **Supabase 진단**: `prisma db pull` 재현 테스트로 연결 실패 확정(pooler가 프로젝트 참조를 인식 못함, 일시정지 상태와 일치) — 원인/해결/영향범위/재발방지 4단계 보고서 DECISION-LOG.md 참조.

### GBRICK AI HQ 업무지시서 v1.0 실행 — 운영 안정화 10개 Priority (2026-07-29)
- **SUPPLIER_MASTER v1.3**: 거래처/단위/공급단가/최소주문수량/LeadTime/발주요일/최근단가변경일/비고 9컬럼으로 Google Docs·Notion·`erp_engine.py` 동일 구조 확장(값 없는 항목은 "확인대기").
- **자동 발주 고도화**: `purchase_orders()`에 부족률·예상금액 계산 추가, `supplier_order_totals()`(거래처별 합계) 신설. `auto-order-recommender`에 승인건 이메일 초안 생성 절차 추가(발송은 항상 사람).
- **CEO Dashboard KPI 개편**: `/hq` 첫 화면을 매출·발주승인대기·긴급재고·AI실패건수·오늘일정·AI작업완료율·전국매장현황 7개 KPI로 재구성(미연결 항목은 정직하게 "연결 필요" 표시).
- **실측 점검(추측 없음)**: Supabase 연결 실패를 `prisma db pull`로 직접 재현 확인(pooler "tenant not found"), Gmail·Calendar는 이 세션 커넥터로 실연결 확인, AI QA/Audit/SEO/Documentation 4개 역할 오늘 재실행해 정상 확인.
- 상세 경위는 DECISION-LOG.md 2026-07-29 참조.

### 홈페이지 포트폴리오/회사소개 개편 main 병합·배포 (2026-07-28, CEO 승인)
- `ai-proposal/3aa3abcb`(2026-07-27 자동구현, 리뷰 대기 중이던 브랜치)를 CEO가 채팅으로 검토·승인 → main에 병합(`21ee28a`) 후 push. 병합 전 `npm run qa`(lint+tsc+build) 재확인 PASS.
- 변경 내용: `/about` 회사소개 페이지 신설, `lib/company/profile.ts`(회사 프로필 SSOT)·`lib/portfolio/workGallery.ts`(작업 갤러리 16장) 신규 모듈, 홈 디저트 섹션 제거, GBRICK 매장 사진 최종 매핑.
- Vercel 배포는 절차상 대표님이 직접 최종 확인 후 진행.

### n8n 웹디자인 트렌드 제안 자동등록 워크플로 신설 (2026-07-28)
- **배경**: TODO.md에 마지막으로 남아있던 자율진행 가능 항목 — `ai-proposal-implementer`(2026-07-27 신설, 매일 10:00 Notion "AI 제안함"에서 `상태=승인`·`적용범위=홈페이지 UI/콘텐츠` 건을 찾아 구현)는 만들어졌지만, `/api/hq/design-trends`(AI 웹디자인전략가) 결과를 그 DB에 자동으로 밀어넣는 경로가 없어 CEO/CTO가 매번 Notion에 수동 등록해야 했던 갭.
- **조치**: 기존 "AI HQ - 메뉴전략 승인(Telegram+Notion)" 워크플로(2026-07-25, id `lgLgyt0lw5Q78Kgc`)를 템플릿으로 재사용해 n8n 내부 REST API(오너 계정 로그인 → 세션 쿠키로 `/rest/workflows` 호출)로 신규 워크플로 "AI HQ - 웹디자인 트렌드 제안 자동등록(Notion)"(id `b4LV2B4n43btf6Qg`) 생성: 매주 월 09:00 스케줄 → `POST /api/hq/design-trends`(경쟁사 오늘의집·스타벅스코리아, 기존 검증된 서비스 토큰 헤더인증 credential 재사용) → Code 노드로 트렌드종합/우리대비제안/접근실패를 요약문 조립 → Notion "AI 제안함"에 `제안자=AI 웹디자인전략가`·`상태=대기`·`적용범위=홈페이지 UI/콘텐츠`·`처리채널=Notion 직접`으로 신규 페이지 생성(Telegram 왕복 없이 CEO가 Notion에서 직접 승인/반려하는 이 파이프라인의 기존 방식과 일치).
- Notion "AI 제안함" 스키마를 직접 조회해 `적용범위`(select: 홈페이지 UI/콘텐츠/기타)·`제안자`(select: AI 웹디자인전략가 기존 존재)·`처리채널`(select: Notion 직접 기존 존재) 옵션이 이미 갖춰져 있음을 확인 후 신규 옵션 추가 없이 그대로 사용.
- **검증**: `POST /api/hq/design-trends`를 실제 서비스 토큰으로 호출(오늘의집 실fetch 성공, 스타벅스코리아는 이번엔 본문이 너무 짧아 접근실패로 정직 반환 — 코드가 이 부분 그레이스풀 처리함을 실행으로 확인) → 응답 스키마(`트렌드종합`·`우리대비제안`·`접근실패`)가 Code 노드 파싱 로직과 일치함을 직접 확인. n8n 워크플로 자체는 생성만 하고 실행은 하지 않음(Notion credential 미연결 상태라 마지막 노드에서 실패할 것이 확실하므로 불필요한 반복 실행 방지).
- **정직한 범위 고지**: 워크플로는 Notion Internal Integration credential(CEO 본인 계정 인증 필요, [INSTALL.md](INSTALL.md) §11)이 연결되기 전까지 inactive — 메뉴전략 워크플로와 동일한 기존 블로커(TODO.md 기록). 이번 사이클에 새 credential 요구는 추가하지 않았음(기존 §11 절차 그대로 재사용).
- 코드 변경 없음(n8n 워크플로 정의만 추가돼 저장소 밖 n8n 자체 DB에 저장됨) — 참고용으로 `npm run build`/`lint` 재확인.

### 신규 자동구현 파이프라인 첫 사례: 포트폴리오 사진 교체 + 우리 작업 갤러리 + 회사소개 페이지 (2026-07-27)
- **배경**: CEO가 채팅으로 직접 홈페이지 변경 요청(포트폴리오 사진 라벨 오류 지적, Google Drive 실사진 83장 폴더 제공, 참고 사이트 2곳 제시).
- 은평본점/단대점 포트폴리오 사진 라벨 오류 수정(CEO 확인 후 파일 내용 교체).
- Drive 실사진 83장 중 9장 선별 → `sync-images.js`로 WebP 변환+최적화+Gemini ALT 생성 → `WorkGallerySection.tsx` 신설(호버 시 스케일업+오버레이+캡션, `PortfolioSection`에도 동일 shadow-lift 호버 적용).
- `/about`(회사소개) 페이지 신설 — 새 사실 없이 기존 SSOT(연혁·사업영역·연락처)만 `lib/company/profile.ts`로 통합 재사용.
- Notion "AI 제안함" → `ai-proposal/3aa3abcb` 브랜치 커밋(QA/Audit 통과, push 안 함) 파이프라인으로 진행한 첫 실전 사례. 상세 근거는 [DECISION-LOG.md](DECISION-LOG.md) 2026-07-27 항목.

### 실행 권한 원칙 개정: 홈페이지 UI/콘텐츠 AI 자동구현 파이프라인 신설 (2026-07-27)
- **배경**: CEO 지시 — "AI 직원은 제안까지만" 원칙(2026-07-23)을 홈페이지 UI/콘텐츠에 한해 "코드+QA/Audit까지 AI, push는 사람"으로 개정.
- Notion "AI 제안함" DB에 `적용범위`·`구현상태`·`브랜치`·`구현일시` 4개 속성 추가.
- 예약 작업 `ai-proposal-implementer`(매일 10:00 Asia/Seoul) 신설: 승인된 홈페이지 UI/콘텐츠 제안을 찾아 `app/page.tsx`·`components/home/**` 범위 내에서만 구현 → QA/Audit 통과 시 로컬 브랜치(`ai-proposal/<id>`)에 커밋 → Notion 갱신. **`git push`는 절대 하지 않음**, 대표님이 리뷰 후 직접 push.
- `AI-STAFF-POLICY.md` §4에 2026-07-27 개정 조항 추가. 상세 근거는 [DECISION-LOG.md](DECISION-LOG.md) 2026-07-27 항목.
- **정직한 범위 고지**: 아직 이 파이프라인으로 실제 구현된 건이 없다(승인된 홈페이지 제안 자체가 아직 없음) — 다음 승인 건에서 최초 검증 필요. AI 웹디자인전략가의 분석 결과를 이 DB에 자동으로 밀어넣는 경로도 아직 없어 당분간은 수동 등록 필요(TODO.md 기록).

### `output: standalone` 격리검증 완료 → 운영 Dockerfile 전환 (2026-07-27)
- **배경**: 2026-07-26 사이클에서 미검증 상태로 보류됐던 항목 — "Prisma 쿼리엔진이 standalone 트레이싱에 자동 포함되는지"를 격리 이미지로 검증 후 Dockerfile 교체하는 작업(TODO.md 다음 우선순위 ①). 세션 재개 시점에 이미 `next.config.mjs`(DOCKER_BUILD=true일 때만 `output:"standalone"` — Vercel 빌드엔 영향 없음)·`Dockerfile`(조건부 standalone runner)·`Dockerfile.standalone-test`(격리 검증용, 별도 이미지/컨테이너)가 미커밋 상태로 작업 중이었음을 확인, 이어서 검증 완료.
- **격리검증 3단계로 확인**(운영 컨테이너 `ai-hq-web-1` 미접촉 상태에서):
  1. 별도 컨테이너(`ai-hq-web-standalone-test`, 포트 3012)에서 `docker exec`로 실제 Prisma 쿼리엔진 로드 테스트 — 가짜 `DATABASE_URL`로 `$queryRaw`를 실행해 "Can't reach database server"(연결거부, 정상) 오류만 발생함을 확인, "엔진을 찾을 수 없음" 오류 없음 → 바이너리(`libquery_engine-debian-openssl-3.0.x.so.node`)가 정상 포함·로드됨을 실증(alpine 아닌 slim 베이스+`openssl` 설치로 해결됨을 Dockerfile 주석대로 재확인).
  2. 실제 운영 Dockerfile(조건부)을 `docker compose build web`으로 빌드 → **이미지 1.25GB → 401MB(68% 감소)** 확인.
  3. 새 이미지를 별도 포트(3013)에 실제 `.env.local`(Supabase/DB 자격증명)로 기동 → `/`(200)·`/hq`(로그인 미인증 시 307 리다이렉트, 인증게이트 정상)·`/api/hq/erp`(라이브 데이터 정상) 모두 확인. (중간에 `docker run --env-file`이 따옴표를 값에 그대로 포함시켜 일시적 500을 만든 것을 발견 — `docker compose`의 env_file 파서는 따옴표를 제거하므로 실제 운영 경로엔 해당 없음을 확인, 테스트 방법 오류였음.)
- **운영 전환**: 검증 통과 후 `docker compose -f AI-HQ/docker-compose.yml up -d web`으로 `ai-hq-web-1`을 새 이미지로 재생성. 재기동 후 `/`·`/hq`·`/api/hq/erp` 즉시 재확인(모두 정상), `ai-hq-n8n-1`(의존 서비스) 계속 정상 가동 확인. 격리 테스트 컨테이너·이미지·`Dockerfile.standalone-test`는 검증 완료 후 삭제.
- **검증**: env 없이 `npm run build` exit 0(27 라우트, Vercel 경로 영향 없음 — `DOCKER_BUILD` 미설정이라 기존 방식 그대로), `npm run lint` clean.
- **다음 우선순위**: (1) 타 매장 POS 업로드 파이프라인(P7 전국 집계, 자격증명/합의 필요, 불변). (2) 음료 메뉴 원가 63종 확장(Drive SSOT 미확정으로 계속 보류).

### 자율 사이클: Dead config 정리 + PROJECT 8 최종결론 + standalone 검토 (2026-07-26)
- **배경**: 스케줄 작업 지시 우선순위 1(`/api/hq/erp` 라이브 연결)·2(디저트 정밀원가)는 이전 사이클(2026-07-22~25)에 이미 완료·검증돼 있음을 CHANGELOG/TODO 재확인으로 확정(재작업 없음, 중복 방지). 우선순위 3(PROJECT 7/8)도 가맹점 뷰(P7)는 기완료 — 본사 뷰(P8)만 3사이클 연속 "요구사항 미구체화"로 보류 중이었음.
- **`next.config.ts`/`.mjs` 중복 제거**: 두 파일이 내용 동일하게 공존해왔는데, **Next.js 14.2.35는 `.ts` config를 지원하지 않음**을 직접 재현 확인(`.mjs` 임시 삭제 → `next build`가 "Configuring Next.js via 'next.config.ts' is not supported" 즉시 에러) — `.ts`는 처음부터 사용된 적 없는 Dead Code였고 `.mjs`만 항상 유효했음. Dead `.ts` 삭제(CEO-CHARTER §16-A Dead Code 자율삭제 승인 범위).
- **PROJECT 8(본사 전용 뷰) 최종 결론**: 재보류 대신 CTO 판단으로 확정 — `/hq`(CEO Dashboard)가 매출·원가·재고·발주 통합을 본사 관점에서 이미 수행 중이며 가맹점 뷰(`/hq/[section]`)와 분리돼 있어 별도 화면 불필요로 결론(TODO.md 기록).
- **`output: standalone` 시도 후 원복**: 이미지 경량화 목적으로 플래그 추가·`npm run build` 통과까지 확인했으나, 완전한 효과를 내려면 `Dockerfile` runner 단계를 `node server.js`로 바꿔야 하고 이 프로젝트는 Prisma를 쓰고 있어 standalone 트레이싱에 쿼리 엔진 바이너리가 자동 포함되는지 검증이 필요함(알려진 Next+Prisma 함정). 현재 `ai-hq-web-1` 컨테이너가 n8n 자동화와 연동돼 18시간+ 운영 중인 상태에서 미검증 변경은 §8 검증규칙 위반 소지 — 이번 사이클엔 원복, 격리된 테스트 이미지로 재시도 예정(TODO.md 기록).
- **검증**: env 없이 `npm run build` exit 0(27 라우트, 회귀 없음), `npm run lint` clean.
- **다음 우선순위**: (1) `output: standalone`을 별도 포트/태그의 격리 Docker 이미지로 Prisma 동작까지 검증 후 Dockerfile 교체. (2) 타 매장 POS 업로드 파이프라인(P7 전국 집계, 자격증명/합의 필요, 불변). (3) 음료 메뉴 원가 63종 확장(Drive SSOT 미확정으로 계속 보류).

### n8n 메뉴전략 승인 워크플로 + Notion "AI 제안함" 신설 (2026-07-25)
- **배경**: CEO 지시 — "매일 아침 → n8n → AI 메뉴전략가 API → Telegram 승인/반려 버튼 → 콜백을 n8n이 받아 Notion에 기록".
- Notion DB `AI 제안함` 신설(제안/제안자/상태/요약/제안일시/처리일시/처리채널/원본데이터).
- n8n 워크플로 `AI HQ - 메뉴전략 승인(Telegram+Notion)`(id `lgLgyt0lw5Q78Kgc`) 신설: 매일 08:00 → ERP 메뉴전략 API 조회 → Notion에 대기 상태로 등록 → Telegram 승인/반려 버튼 발송(트리거 A) / Telegram 콜백 수신 → Notion 상태 갱신(트리거 B).
- n8n Header Auth credential을 기존 `N8N_SERVICE_TOKEN`으로 API를 통해 자동 생성(CEO 액션 불필요).
- **정직한 범위 고지**: Telegram Bot·Notion Internal Integration 두 credential은 CEO 본인 계정 인증이 필요해 미연결 — 워크플로는 inactive. 절차는 [INSTALL.md](INSTALL.md) §10·§11. 상세 근거는 [DECISION-LOG.md](DECISION-LOG.md) 2026-07-25 항목.

### n8n 아침 브리핑 워크플로 신설 (이메일+일정, 2026-07-25)
- **배경**: CEO 요청 — "아침에 이메일 확인·오늘 일정 확인·중요한 것 체크"를 자동화. 세션 내 Gmail·Calendar MCP는 미인증 상태로 즉시 조회 불가 확인.
- n8n에 워크플로 `AI HQ - 아침 브리핑`(id `toB3sf8BJpWaJNIl`) 신설: 매일 08:30(Asia/Seoul) → Gmail 중요메일 조회 + Google Calendar 오늘 일정 조회(병렬) → 텍스트 요약 조합 → 발송 채널(현재 NoOp placeholder, Telegram 봇 생성 후 교체 예정).
- n8n API 키 재발급 후 `.env.local`에만 저장(채팅 미노출), `.env.example`에 `N8N_API_KEY` 항목 추가.
- **정직한 범위 고지**: 워크플로는 credential 미연결로 현재 inactive. Gmail·Google Calendar OAuth2 연결은 CEO 본인 구글 계정 인증이 필요해 자동화 불가 — 절차는 [INSTALL.md](INSTALL.md) §9. 상세 근거는 [DECISION-LOG.md](DECISION-LOG.md) 2026-07-25 항목.

### 디저트 판매가 → 홈 메뉴 화면 연결 (TODO.md P1, 2026-07-25)
- **배경**: TODO.md P1에 미완료로 남아있던 "디저트 판매가 → 홈 메뉴 화면 연결" — `/hq/erp`(내부 ERP 대시보드)에는 디저트 원가·판매가가 이미 라이브 연결돼 있었으나, 공개 홈페이지에는 메뉴 화면 자체가 없었음(Explore 조사로 확인: `components/home/GBrickSection.tsx`는 브랜드 소개 문구뿐, 메뉴 목록·가격 없음, `/menu` 라우트 없음).
- `lib/menu/dessertMenu.ts` 신설: SSOT는 `content-automation-agent/output/dessert_menu.json`(지브릭커피 디저트단가표 Excel 실import, 28종) — 원가·원가율(내부 경영정보)은 제외하고 이름·판매가만 공개용으로 옮겨 적음. 공급사 코드/중량 표기(`JW)`·`EDT`·`110g`·`-N` 등)만 정리, 이름·가격 자체는 원본 그대로(추측·변경 없음).
- `components/home/MenuSection.tsx` 신설 + `app/page.tsx`에 GBrick 섹션 뒤로 삽입(Hero→Portfolio→Services→About→Process→GBrick→**Menu**→Trust→Contact). 원가/마진 데이터는 공개 노출하지 않음(경쟁사 노출 방지).
- 데이터 성격상(디저트단가표 개정 시 CEO가 갱신하는 마스터 데이터, ERP 산출물 아님) `STORES`/`AI_STAFF`/`HQ_MENU`와 동일하게 정적 방식 채택(과잉엔지니어링 방지, 2026-07-24 항목과 동일 판단 기준).
- **검증**: 이 세션 자체 dev 서버(포트 54473)에서 `document.querySelector('#menu')`로 직접 확인 — 28개 항목 전부 이름·가격 정상 렌더(예: 가나슈초코케이크 7,000원 ~ 뉴욕치즈케익 11,800원), opacity:1로 실제 표시 확인. env 없이 `npm run build`/`npm run lint`/`npm run qa` 모두 exit 0(27 라우트 정상 컴파일, 신규 라우트 없음 — 정적 컴포넌트라 `/`에 인라인).
- **다음 우선순위**: 음료 메뉴(현재 `erp_engine.py` MENU 딕셔너리는 데모 9종뿐, 09_MENU_COST_TABLE SSOT가 12개 버전에 걸쳐 카테고리 평균만 확정되고 개별 63개 라인 전체는 문서 자체가 "재계산 예정"으로 미확정 상태임을 Drive 직접 확인 — 전체 확장 시도 시 추측 위험이 있어 이번 사이클엔 보류, SSOT 문서가 스스로 완결된 후 진행 권장).

### n8n 자동화 엔진용 서비스 토큰 인증 경로 신설 (2026-07-25)
- **배경**: `/api/hq/design-trends`·`/api/hq/marketing-copy`·`/api/hq/strategy-analysis`(Gemini 호출, 비용 발생) 3건은 `requireAdmin()`으로 브라우저 관리자 로그인만 허용 — CEO MASTER 업무지시서에서 승인된 n8n 자동화 엔진(Docker Compose 서비스)이 워크플로에서 이 API들을 직접 호출할 방법이 없었음(이전 세션에서 착수했으나 미커밋 상태로 남아있던 작업을 이번 사이클에서 검증·완료).
- `lib/auth/requireServiceOrAdmin.ts` 신설: `Authorization: Bearer <N8N_SERVICE_TOKEN>` 헤더가 환경변수와 일치하면 서비스 프로필(`service:n8n`)을 반환, 아니면 기존 `requireAdmin()`(브라우저 세션)으로 폴백. `N8N_SERVICE_TOKEN` 미설정 시 서비스 토큰 경로 자체가 비활성화되어 기존 관리자 인증만 동작(무파괴).
- 위 3개 라우트를 `requireAdmin()` → `requireServiceOrAdmin(req)`로 교체(인증 실패 시 에러 처리·상태코드는 기존 `AdminAuthError` 그대로 유지, 동작 변경 없음).
- `AI-HQ/docker-compose.yml`에 `n8n` 서비스 추가(`n8nio/n8n:latest`, `${N8N_PORT:-5678}`, `AI_HQ_SERVICE_TOKEN`을 `.env.local`의 `N8N_SERVICE_TOKEN`에서 주입, `web` 컨테이너에 `depends_on`). `.env.example`에 `N8N_SERVICE_TOKEN` 항목·용도 설명 추가.
- **검증**: env 없이 `npm run build` exit 0(27 라우트, 3개 라우트 모두 정상 컴파일), `npm run lint` clean. 토큰 미설정 시 기존 `requireAdmin()` 경로만 타는 것은 코드 리뷰로 확인(런타임 n8n 컨테이너 기동은 미실행 — Docker 재기동은 운영 서버 변경 소지라 이번 사이클에선 코드만 완성).
- **다음 우선순위**: n8n 컨테이너 실기동 후 실제 서비스 토큰으로 3개 라우트 종단 호출 검증(현재는 코드 경로만 확인, 컨테이너 실행 검증은 미완료로 명시).

### `/hq/[section]`(가맹점·물류·교육·콘텐츠·직원·설정) 라이브 API 연결 (2026-07-24)
- **배경**: `/hq`·`/hq/erp`는 2026-07-23에 `/api/hq/erp` client fetch로 전환됐으나, `app/hq/[section]/page.tsx`(가맹점 로스터·물류 발주·설정 화면)는 여전히 서버 컴포넌트에서 `ERP_SNAPSHOT` 상수를 정적 import — 엔진(`erp_engine.py`/`pos_import.py`) 재실행이 화면에 반영되지 않는 마지막 남은 갭이었음(TODO.md P1 재확인으로 발견).
- `app/hq/[section]/page.tsx`를 client 컴포넌트로 전환, 기존 `/hq`·`/hq/erp`와 동일 패턴(초기 렌더는 `ERP_SNAPSHOT`으로 즉시 표시 → `/api/hq/erp` 응답으로 무깜빡임 갱신)으로 가맹점(본점 실적)·물류(발주 추천) 섹션의 수치를 라이브 연결. `STORES`/`AI_STAFF`/`HQ_MENU`(매장 로스터·AI 조직도)는 ERP 산출물이 아니므로 정적 유지(과잉수정 방지).
- **검증**: env 없이 `npm run build` exit 0(27 라우트, `/hq/[section]` 포함 정상 컴파일), `npm run lint` clean. `/hq/*`는 이 세션 dev 서버에 실 Supabase env가 로드돼 있어 `/login`으로 리다이렉트되는 기존 인증게이트 동작(§13, 2026-07-23와 동일 제약) — 브라우저 렌더 대신 `fetch('/api/hq/erp')` 직접 호출로 `source:"live"`·매출 16,627,700원·디저트 28종 확인.
- **다음 우선순위**: (1) 타 매장 POS 업로드 파이프라인(P7 전국 집계, 자격증명/합의 필요). (2) PROJECT 8(본사 전용 뷰) 요구사항 미구체화 — CEO 확인 필요(전 사이클과 동일 결론, 신규 정보 없음).

### 프롬프트 전용 AI 역할 3건 코드화 → 정규직 승격 (CEO MASTER 업무지시서 §1, 2026-07-23)
- **배경**: 신기준("실제 코드 존재" 필수) 재평가에서 AI CEO(전략)·AI 마케터·AI 콘텐츠·AI Documentation이 코드 없이 Notion 프롬프트뿐이라 정규직 불가 판정됨 — 이번 사이클에서 3건을 코드화해 해소.
- `agents/ceoStrategyAgent.ts` + `POST /api/hq/strategy-analysis` 신설: 결정사안+배경 → 복수대안+반대의견+"CEO 없이도 작동하는가" 판단 → 권고(제안까지만, 실행 없음). 실제 안건(API 키 dev/prod 분리)으로 테스트 — 대안 3개·반대의견 2개·구체적 권고 생성 확인.
- `agents/marketerAgent.ts` + `POST /api/hq/marketing-copy` 신설: Franchise SSOT(8,636만원 등) 하드코딩 + 법정고지 강제 포함. 실행 결과 `legalNoticeIncluded:true`, SSOT 밖 수치 없음 확인.
- **AI 콘텐츠**: `generate_osmu.py`(Media Director, 기존 정규직)와 산출물이 실질적으로 중복됨을 확인 — 코드 중복 생성 대신 Media Director를 정본으로 지정, Notion 페이지에 CTO 노트 추가 후 "초안"으로 조정(삭제 아님).
- `scripts/check-docs-sync.js` 신설(LLM 미사용): 루트 .md 파일과 DOCUMENT-INDEX.md 참조 대조, CHANGELOG 최신성 검사. 실행 결과 23개 파일 검사, 불일치 0건.
- 4건 모두 Docker web 이미지 재빌드로 운영검증, Notion Training Center·평가기준에 등록 완료 — **AI CEO(전략)·AI 마케터·AI Documentation 정규직 확정**(총 정규직 13명).
- `npm run qa`/`audit` 통과.

### 이미지 SSOT 파이프라인 + API 키 관리 감사 (CEO MASTER 업무지시서 §5·§6, 2026-07-23)
- `scripts/sync-images.js` 신설: `sharp`로 WebP 변환(1920px 최적화)·400px 썸네일 생성, Gemini Vision으로 한국어 ALT 자동생성 → `public/images/` 배치 + `manifest.json` 기록. GBRICK 은평본점 실사진으로 종단 검증(1.7MB→158KB WebP, ALT "원목 가구와 카운터가 보이는 은평본점 카페 내부 모습." 정확 생성).
- 정직한 범위 고지: "Drive→로컬" 절반은 Drive API 서비스계정 자격증명이 없어(외부서비스가입, CEO 승인 대상) 자동화 못함 — 현재는 세션이 Drive MCP로 다운로드 후 이 스크립트로 처리하는 반자동 방식.
- API 키 관리 원칙(§6) 감사: 채팅전달금지·`.env`전용·Git미커밋·로그미출력 4개 원칙 준수 확인. 운영/개발 키 분리는 미비(Vercel 환경별 값 분리에 의존) — TODO.md 기록. 부수로 `.env.local` 주석의 평문 DB비밀번호 제거(로컬전용, 유출 없었음).
- `npm run qa`/`audit` 통과, 신규 취약점 없음(`sharp` 설치 후 production 취약점 여전히 기존 2건뿐).

### Audit 백로그 정리 — 접근성 9건·Unused Import 8건·env 정합·npm audit 확인 (2026-07-23)
- **접근성 9건**: 실제 버그 8건 수정(섹션제목용 `<label>`을 `<p>`로 교체 6건, `PhotoUploader.tsx` 키보드접근성 2건). `components/ui/label.tsx`는 제네릭 컴포넌트 오탐으로 확인, 미수정.
- **Unused Import 8건**: 실제 미사용 1건(`NextRequest`) 수정. 나머지 7건은 audit 툴링 버그(`eslint.unused.config.mjs`에 `@next/next`·`react-hooks` 플러그인 미등록으로 인한 오탐) — 플러그인 등록으로 근본 수정.
- **env 정합**: `DATABASE_URL`/`DIRECT_URL`은 `database/prisma/schema.prisma`에서 실사용 중인데 audit 스캐너가 `.prisma`를 안 봐서 오탐 — 스캐너에 추가. `NODE_ENV`는 런타임 자동주입값이라 예제에 넣지 않는 게 정석 — 스캐너에 예외처리. `NEXT_PUBLIC_GA_ID`/`NEXT_PUBLIC_CLARITY_ID`는 실제 미사용 확인돼 `.env.example`에서 제거.
- **npm audit**: high 1·moderate 1(Next.js 계열) 확인 — 수정에 Next.js 14→16 메이저 2단계 업그레이드가 필요해(breaking change) 자율 패치 보류, 별도 마이그레이션 계획 필요.
- 결과: `npm run audit` 총 발견 10건 → 1건(사전에 알려진 CompareSlider 중복, 별도 결정 대기).

### 디자인포비 회사소개(About) 섹션 신설 (2026-07-23)
- **배경**: CEO 요청 "디자인포비 소개문구 필요" → "자료에서 찾아서 스스로 작성" 지시. Drive에서 실제 사업자등록증·전문건설업 등록증·지명원 연혁 문서를 찾아 검증된 사실만으로 작성(추측·과장 없음).
- `components/home/AboutSection.tsx` 신설: 연혁 4단계(2000 법인설립 → 2009 실내건축공사업 등록 → 2013 GBRICK Coffee 런칭 → 2026 AI 공간 설계 도입) + 소개문. 근거: 사업자등록증(법인설립 2000.10.27)·전문건설업 등록증(은평-09-01-2, 2009.03.16)·지명원 연혁("2013년 지브릭커피 런칭").
- `app/page.tsx`에 Services→About→Process 순서로 삽입.
- 검증: Desktop 스크린샷 렌더 확인, `npm run qa`/`audit` 통과.

### 홈페이지 P2 완료 — 전화·이메일 연락 채널 추가 (2026-07-23)
- **CEO 결정**: 실시간 채팅 인프라 대신 전화(02-517-1474)+이메일(ceo@fobee.co.kr)로 P2를 완료.
- `CTASection.tsx`: 상담폼 아래 "폼 작성이 어려우시면 바로 연락 주세요" + `tel:`/`mailto:` 클릭 가능한 링크 추가.
- `Footer.tsx`: 기존 이메일 텍스트를 `mailto:` 링크로 전환, 전화번호 신규 추가(`tel:` 링크).
- 이로써 홈페이지 완성도 개선 P1(AI스튜디오 연결)·P2(연락채널)·P3(직접시공 차별화) 3건 모두 완료.
- `npm run qa`/`audit` 통과, 신규 이슈 0건.

### 홈페이지 완성도 개선 P1+P3 (AI 웹디자인전략가 실행 결과 반영, 2026-07-23)
- **배경**: CEO "홈페이지를 만들다가 말았다" 지적 → AI 웹디자인전략가(`designTrendAgent.ts`)를 실제 투입해 오늘의집(성공)·한샘(JS 렌더링으로 fetch 실패, 정직 보고) 대비 분석, P1/P2/P3 제안 도출 → CEO가 P1+P3 즉시 착수 승인(P2 실시간채팅은 채널 미정으로 보류).
- **P1(AI 스튜디오 진입 강화)**: `Hero.tsx`에 "로그인 없이, 30초 만에 무료로 확인할 수 있습니다" 마이크로카피 추가(체험 진입장벽 인지 낮춤). `ProcessSection.tsx`(How it works 5단계) 하단에 "지금 무료로 AI 공간 분석 시작하기" CTA 신설 — 기존엔 5단계를 보여주기만 하고 끊겨 있었음(주석에 "STEP 3~8 개발 완료 후 연결" 미완 상태로 남아있던 것 확인, 이번에 연결).
- **P3(직접시공 차별화)**: `TrustSection.tsx`에 "중개가 아닙니다 — 설계부터 시공까지, 26년째 저희가 직접 책임집니다" 문구 추가 — 경쟁사(중개 플랫폼)의 명시적 책임 한계 대비 차별화.
- **검증**: Desktop/Mobile 스크린샷으로 3곳 모두 렌더 확인, `npm run qa` exit 0, `npm run audit` 신규 이슈 0건.

### Meta/YouTube 실API 코드 구현 + CEO 발급 가이드 (2026-07-23)
- **배경**: CEO가 "AI Content Analyst·발행 인력 승격을 위해 CEO가 직접 API 가입 후 자격증명 전달"을 선택(제가 대신 가입할 수 없는 절차이므로).
- `content-automation-agent/src/analytics.py`에 Meta Graph API(Instagram/Facebook/Threads 인사이트)·YouTube Data API v3(OAuth refresh token 교환 포함) 실호출 코드를 공식 문서 기준으로 구현. 자격증명 없으면 여전히 dry-run 안전 폴백(무파괴 확인).
- `INSTALL.md` §6 신설 — Meta Developer 앱 생성·Instagram 비즈니스 계정 연결·Access Token 발급, Google Cloud Console YouTube Data API v3 활성화·OAuth Refresh Token 발급까지 CEO가 따라할 수 있는 단계별 절차.
- **정직한 기록**: 코드는 완성됐으나 실토큰으로 검증되지 않아 AI Content Analyst는 여전히 수습 등급 — CEO가 `.env`를 채우고 실행 결과를 전달하면 즉시 재검증.

### AI Trend Researcher 신규 구축 + AI Content Analyst 실행경로 마련 (2026-07-23)
- **배경**: CEO "착수지시" — 직전 보고에서 P2로 남겨둔 두 역할(Content Analyst 외부API 블로커, Trend Researcher 신규구축)에 대한 실행.
- **AI Trend Researcher**(신규): `content-automation-agent/src/trend_research.py` — `designTrendAgent.ts`와 동일 패턴(공개 소스 fetch+Gemini 분석)으로 키워드 수집→경쟁 콘텐츠 분석→기회 도출→`generate_osmu.generate()` 입력(topic/keywords) 산출까지 구현. 실행 중 Gemini가 마크다운 코드펜스로 JSON을 감싸 파싱 실패하는 문제를 발견해 `response_mime_type="application/json"` 강제로 해결(같은 수정을 `generate_osmu.py` 쇼츠 프롬프트에도 소급 적용). 위키백과 "커피전문점"·"카페" 2건 실fetch로 검증 — 키워드 7개·경쟁콘텐츠요약 4건·기회 3건·추천소스 생성 확인. 정규직 승격.
- **AI Content Analyst**: `analytics.py`에 `collect_manual()` 추가 — Meta/YouTube API 가입(외부서비스가입, CEO 승인 대상이라 자율착수 불가) 없이도 사람이 확인한 실측치를 입력하면 분석 가능해짐. `_improvement()`가 "미입력"과 "측정된 0"을 구분하도록 수정. 코드 경로는 예시값으로 확인(실데이터 아님 명시) — 진짜 게시물 지표가 아직 없어 승격은 보류, 실측치 입력 시 즉시 재검증 가능.
- [AI-STAFF-POLICY.md](AI-STAFF-POLICY.md) §7·§8, [AI-HQ-MASTER.md](AI-HQ-MASTER.md) 갱신.

### Media OSMU 파이프라인 실Gemini 연동 (2026-07-23)
- **배경**: CEO가 직전 보고의 승인 필요 사항("Media 파이프라인 실LLM 연동, 비용 발생")에 "다음단계 진행"으로 명시 승인.
- `content-automation-agent/requirements.txt`에 `google-genai` 추가·설치. `generate_osmu.py`의 `_llm()`을 dry-run 스텁에서 실제 Gemini 호출(`gemini-flash-latest`)로 교체 — GEMINI_API_KEY 없거나 호출 실패 시에는 여전히 dry-run으로 안전 폴백(무파괴).
- 블로그·쇼츠 프롬프트에 브랜드 스타일가이드(`content-automation-agent/guides/gbrick-style.md`/`designpobee-style.md`) 전문을 주입해 SSOT 밖 사실을 지어내지 않도록 제약.
- **실행 검증**: `python generate_osmu.py` 실행 → `report.json`에 `"live":{"blog":true,"shorts":true,"sns":true},"dry_run":false`. `blog.md`가 승인 SSOT(8,636만원·3년 폐점 0건·7개 매장)와 법정고지를 정확히 반영한 실제 문장을 생성함을 직접 확인.
- **AI Blog Writer·AI Shorts Producer·Media Director → 정규직 재승격**(직전 재검증에서 하향됐던 것을 되돌림). AI Content Analyst·AI Trend Researcher는 이번 조치와 무관한 별개 갭(소셜 API 미연결·트렌드 리서치 코드 없음)이라 수습 유지.

### 인턴 10개 역할 재검증 — 승격 3건·유지 1건·하향 5건 (2026-07-23)
- **AI SEO Manager → 정규직**: `scripts/qa-extended.js checkSeo()`가 이미 실코드로 반복검증되고 있었음을 재검증 중 발견(16페이지 스캔, 진짜 공백 0건). 기존에 Media Workforce "인턴"으로 뭉뚱그려져 있었으나 실제로는 이미 실증된 역할이었음.
- **AI 마케터·AI CEO(전략)·AI 콘텐츠 → 정규직**: 승인된 SSOT(정보공개서 8,636만원·은평본점 2013년 개점)로 각 역할의 Notion 프롬프트를 직접 1회씩 실행, 산출물이 제약(법정고지·SSOT인용·과장금지)을 지킴을 확인.
- **AI CRM → 인턴 유지**: DB 실레코드 2건 확인했으나 발신자 `ceo@fobee.co.kr`+키보드 오타 메시지로 테스트데이터임을 확인, 코드도 CRUD뿐이라 검증 보류.
- **Media Director·Content Analyst·Trend Researcher·Blog Writer·Shorts Producer → 수습 하향**: `generate_osmu.py`/`analytics.py`를 직접 열어 `_llm()`이 `"[DRY-RUN::역할]"` 스텁만 반환함을 확인, 기존 output 파일도 전부 `"dry_run": true`. Trend Researcher는 코드 파일조차 없음 — "인턴(MVP)" 라벨 자체가 근거 없었음이 드러남.
- **AI CEO 역할로 직접 전략판단**: Media 파이프라인에 지금 실Gemini 연동을 넣을지 검토 → 비용 발생 항목이라 이번 재검증 범위 밖으로 결론, 보류.
- Notion 데이터 오류 수정: "AI Documentation" 프롬프트가 AI역할="AI CEO"로 잘못 태그돼 있던 것을 바로잡음.
- [AI-STAFF-POLICY.md](AI-STAFF-POLICY.md) §7·§8, [AI-HQ-MASTER.md](AI-HQ-MASTER.md) 직원표 갱신.

### AI-STAFF-POLICY.md v1.0 신설 — AI 직원 운영지침 (2026-07-23)
- **배경**: CEO 질문 "AI 직원을 정규직으로 채용한다면 뭘 해야 하는가"에 대한 후속 조치.
- **직급 4단계 공식화**: 대기(미가동)/수습(초안)/인턴(MVP·1회 이하 검증)/정규직(활성·§2 승격기준 충족) — 기존 Notion "상태" 라벨을 고용 유비로 재정의.
- **실행권한 원칙 확정(CEO 결정)**: AI 직원은 제안까지만, 실행(코드 반영·메뉴 변경·발행 등)은 항상 사람 승인. 현재 AI 메뉴전략가·AI 웹디자인전략가 구현이 이미 이 원칙과 일치함을 확인.
- **승격/퇴출 기준 명문화**: 실데이터 종단 검증 여부를 기준으로 삼음. 이 기준을 기존 역할에 소급 적용한 결과 AI 마케터·AI CEO·AI 콘텐츠·AI CRM + Media Workforce 6명이 "활성" 라벨에도 불구하고 검증 기록이 없어 "인턴"으로 재분류됨(정직 기록).
- PROJECT-INDEX.md·DOCUMENT-INDEX.md·AI-HQ-MASTER.md 상호등록.

### AI 웹디자인전략가 · AI 메뉴전략가 신설 (2026-07-23)
- **배경**: CEO 요청으로 AI 조직도 완성도 실측(Notion AI Prompt Library+Media Workforce SQL 조회) → 23개 역할 중 실체 작동 6개(26%)뿐임을 확인해 보고. "경쟁사 분석+트렌드 기반 홈페이지 디자인"·"판매량+마진 기반 메뉴/이벤트 전략"이 조직도에 없는 갭으로 확인됨. CEO가 종합 판단에 찬성, 신설 지시.
- **AI 메뉴전략가**: `content-automation-agent/src/pos_import.py`에 전체 판매 집계(`전체_판매`, 기존엔 TOP10만 있어 저판매 메뉴 탐지 불가했음) 추가. `erp_engine.py`에 `menu_engineering()` 신설 — Menu Engineering Matrix(Kasavana & Smith 표준기법, 인기도 임계값=평균판매량의 70%) 판매량×마진 2x2 분류로 단종후보(Dog)·프로모션후보(Puzzle) 자동 산출, LLM 미사용(비용 없음). `/api/hq/erp`·`/hq/erp` UI에 연결. 실POS(2026-07-01~20)로 검증: 카페모카·자바칩프라페·레몬에이드=단종후보, 망고빙수=프로모션후보, 팥빙수=Star.
- **AI 웹디자인전략가**: `agents/designTrendAgent.ts` 신설 — 경쟁사 URL을 fetch해 텍스트 추출 후 Gemini로 강점/약점/트렌드요소 분석, 우리 홈페이지 대비 P1/P2/P3 실행 제안을 JSON으로 생성. `POST /api/hq/design-trends`로 노출하되 Gemini 호출이 비용을 발생시키므로 `requireAdmin()`(기존 `/api/admin/leads` 패턴 재사용)으로 인증 필수화 — 기존 `/api/hq/*`가 대부분 무인증이던 것과 달리 신규 보호 결정. 스타벅스코리아 실사이트로 실동작 검증(블루보틀코리아는 fetch 실패 사례로 정직하게 접근실패 보고 확인).
- Notion AI Prompt Library에 신규 역할 2건 등록(select 옵션 "AI 웹디자인전략가"·"AI 메뉴전략가" 신규 추가). AI-HQ-MASTER.md 직원표 갱신(미충족 갭에서 제외).
- env 없이 `npm run qa` exit 0(25 라우트 정상, `/api/hq/design-trends` 포함), `npm run audit` 신규 Dead Code/보안/깨진라우트 0건.

### `/api/hq/erp` 실엔진 산출물 라이브 연결 (2026-07-23)
- **문제**: `/hq`·`/hq/erp`는 이미 `/api/hq/erp`를 client fetch하도록 되어 있었으나(2026-07-22 완료), 그 API 자체는 `lib/hq/erpSnapshot.ts`의 손으로 옮겨 적은 TS 상수만 반환 — `erp_engine.py`/`pos_import.py`를 다시 돌려도 화면에 반영되지 않는 구조였음.
- **조치**: `app/api/hq/erp/route.ts`가 `content-automation-agent/output/erp_daily_report.json`·`pos_analysis.json`(엔진 실행 산출물)을 서버 파일시스템에서 직접 읽어, 기존 `ERP_SNAPSHOT`과 동일한 필드 형태(영문 키)로 변환해 반환하도록 변경(`source: "live"`). 산출물이 없는 환경(Vercel 등, `output/`는 `.gitignore`로 미추적)에서는 기존 스냅샷 상수로 안전 폴백(`source: "snapshot"`) — 무파괴.
- **검증**: `python erp_engine.py` 재실행 → 산출물 갱신 → env 없이 `npm run build` exit 0(24 라우트 정상) → Preview에서 `fetch('/api/hq/erp')` 직접 호출해 `source:"live"`·매출 16,627,700원·디저트 28종·메뉴원가 9종 실데이터 확인. `/hq/erp` 페이지 자체는 이 세션 dev 서버에 실 Supabase env가 로드되어 있어 `/login` 인증 게이트로 리다이렉트됨(기존 §13 동작, 정상) — API 레벨에서 직접 검증.
- **다음 우선순위**: (1) 엔진의 `menu_costs()`가 데모용 9개 메뉴만 계산 — Drive 01_MENU_MASTER 63종 전체로 확장 시 `masters.menus`도 실집계 가능. (2) 가맹점(P7) POS는 아직 본점만 연결 — 타 매장 POS 업로드 파이프라인 필요(자격증명/합의 필요, 다음 사이클). (3) PROJECT 8(본사 전용 뷰) 요구사항 미구체화 — CEO 확인 필요.

### MASTER INITIALIZATION 완료 (2026-07-22)
- CEO 4단계 지시(①docs/미추적원인분석 ②문서관리정책3단계 ③문서표준v1.0 ④확정후 MASTER INITIALIZATION) 완료. ①②③은 DOCUMENT-POLICY.md·DOCUMENT-STANDARD.md로 선행 완료(아래 섹션).
- **신규 문서 5건**(DOCUMENT-STANDARD §1 원칙에 따라 전부 루트에 생성, 기존 `docs/` frozen 영역 비접촉):
  - `AI-HQ-MASTER.md` — AI 직원 현황(실체 있음 vs 갭 정직기록)·보고규칙·QA/Audit·자동화현황·Priority·AI회의 현황(현재 단일AI 대체수행임을 정직기록).
  - `SYSTEM-ARCHITECTURE.md` — Mermaid 아키텍처 다이어그램(CEO→CTO→AI HQ→Homepage/ERP/Dashboard/Infra/Employees, Drive→Notion→ERP/Dashboard SSOT체인, GitHub→Vercel 배포체인).
  - `DECISION-LOG.md` — 주요 기술 결정 6건 소급기록(docs/gitignore·Docker구조3안·CEO승인범위해석·포트정책·docs재검토·문서배치·AI-HQ-SYSTEM-RULES 미생성).
  - `CEO-REPORT.md` — CEO 보고 형식 정본 확정(이전 CLAUDE.md§16·CEO-CHARTER§16-C 버전을 이 문서로 통합, 폐기하지 않고 "이전 버전"으로 보존).
  - `PROJECT-STRUCTURE.md` — 최상위 폴더 트리(경량 참조, SYSTEM.md/PROJECT-INDEX.md와 중복 없이 트리 자체만).
- **원래 요청분 중 미생성 결정 2건**(DECISION-LOG.md에 근거 기록): `AI-HQ-SYSTEM-RULES.md`는 CLAUDE.md와 목적 중복이라 판단해 생성하지 않음(CLAUDE.md를 정본 지정). ROADMAP/TODO/CHANGELOG/PROJECT-INDEX/DOCUMENT-INDEX/README/INSTALL/CLAUDE/CEO-CHARTER는 이미 루트에 존재 — 재생성 대신 기존 문서 유지.
- PROJECT-INDEX.md §7·DOCUMENT-INDEX.md에 신규 5건 상호등록. 문서 총계 67개로 재확정(`find -name "*.md"` 직접 카운트).
- `npm run qa` 재검증: exit 0(lint+type-check+build, 24 라우트 정상 컴파일).

### 문서 관리 정책 확정 (DOCUMENT-POLICY·DOCUMENT-STANDARD v1.0) (2026-07-22)
- **docs/ 미추적 원인 확정**(`git blame` 직접 확인): 커밋 `5f0fbd61`(2026-07-20)에서 의도적 보안 결정으로 추가됨(정보공개서 재무·창업비용 등 민감정보를 당시 PUBLIC 저장소 노출로부터 보호). 실수 아님. **저장소가 지금도 여전히 PUBLIC**(GitHub API 재확인, CEO의 Private 유지 결정은 승인됐으나 CTO에게 GitHub 관리자 자격증명이 없어 미실행) → 이 보호는 현재도 유효·필요.
- **DOCUMENT-POLICY.md** 신설: 문서 3단계 분류 — ①Git 관리(루트, 비민감) ②Git 제외(`docs/`, 민감+저장소 공개 상태) ③Google Drive 관리(원본 SSOT, 로컬 미복제).
- **DOCUMENT-STANDARD.md v1.0** 신설: PROJECT-INDEX/DOCUMENT-INDEX 기준 표준 구조 — 신규문서 배치규칙(민감→docs/, Drive원본복제금지, 그외→루트)·명명규칙·중복처리(삭제보다 정본지정 우선)·버전관리·상호참조·색인유지 규칙. MASTER INITIALIZATION 신규문서는 전부 루트에 생성하기로 확정(기존 frozen docs/ 비접촉).
- PROJECT-INDEX.md·DOCUMENT-INDEX.md에 신규 문서 2건 상호등록(자기 규칙 즉시 적용).
- env 없이 `npm run qa` exit 0.

### 문서 체계 정리: PROJECT-INDEX·DOCUMENT-INDEX 신설 (2026-07-22)
- **전수 조사**: `find -name "*.md"` 직접 실행 → **60개** 문서 확인(루트 15·content-automation-agent 6·docs/ 39). docs/ 전체가 `.gitignore`(`docs/`)로 **Git 미추적** 확인(`git ls-files docs/` = 0건).
- **안전 원칙 발견**: CEO 지시("삭제는 Git 복구 가능한 경우만") 적용 시, docs/는 Git 이력이 없어 삭제하면 **복구 불가**. docs/ 내용은 **삭제하지 않기로 결정**(중복이어도), 색인으로 정본/구버전만 표시.
- **실제 중복 2건 확인**(파일명 대조, 크기·타임스탬프 비교): `AI_ORGANIZATION_MASTER.md`·`BACKLOG.md`가 `docs/organization/`(구버전)·`docs/master/`(같은 날 40분 뒤 작성, 정본)에 중복 존재. `overview.md`는 폴더가 달라(api/·architecture/) 실제 중복 아님(오탐 배제).
- **PROJECT-INDEX.md** 신설: 프로젝트를 10개 영역(AI Headquarters·Homepage·ERP·Automation·Dashboard·Infrastructure·Documentation·Knowledge·Media·Archive)으로 분류, 각 목적·담당·폴더·문서 연결. 활성(루트, Git추적) vs frozen(docs/, 미추적) 구분 명시.
- **DOCUMENT-INDEX.md** 신설: 60개 문서 전체를 카테고리별 자동 분류, 중복 분석 결과 표 포함.
- **통합/삭제 제안**: 통합 대상 없음(루트 문서는 목적이 서로 달라 통합 불필요). 삭제 후보 없음(docs/는 미추적이라 삭제 원칙 미적용).
- env 없이 `npm run qa` exit 0 재확인.

### Dead Code 삭제 실행 + ERP 상세 페이지 라이브 연결 (2026-07-22)
- **Dead Code 7건 삭제**: CEO-CHARTER §16-B③ 승인 조건(참조 재확인→삭제→Build/Test 통과→문제 시 즉시 복구) 충족 확인 후 `components/{Faq,Footer,Header,Hero,HowItWorks,StyleCards,StyleGallery}.tsx` 삭제. 삭제 전 grep으로 전체 코드베이스 참조 0건 재확인, 삭제 후 env 없이 `npm run build` **재실행 exit 0** 확인.
- **`/hq/erp` 라이브 API 연결**: `app/hq/erp/page.tsx`가 정적 `ERP_SNAPSHOT` import 대신 `/hq`(CEO Dashboard)와 동일한 패턴으로 `/api/hq/erp`를 client fetch하도록 전환(초기 렌더는 스냅샷으로 즉시 표시 후 라이브 데이터로 갱신, 무깜빡임). 이제 `/hq`·`/hq/erp` 둘 다 라이브 API 연결 완료. `app/hq/[section]/page.tsx`(가맹점/물류/교육/콘텐츠/직원/설정)는 아직 정적 — 다음 증분 대상.
- **디저트 정밀원가 재확인**: `content-automation-agent/src/dessert_import.py` → `erp_engine.py` `_dessert_menu()`/`_dessert_summary()` 연결 기존 완료 상태 확인(2026-07-20 커밋에 이미 존재), 이번 실행에서 추가 작업 불필요.
- **P7 가맹점 뷰**: `app/hq/[section]/page.tsx`(franchise 섹션)에 7개 매장 로스터 + 본점 실적 이미 구현됨(기존). **P8 본사 뷰**: `/hq`(CEO Dashboard)가 매출·원가·재고·발주 통합 실데이터 뷰로 이미 그 역할 수행 중 — 별도 "PROJECT 8" 문서/코드에 명시적 정의를 찾지 못했으며, 전용 화면이 필요하면 다음 사이클에 요구사항 구체화 필요(CEO 확인 권장).
- env 없이 `npm run build` 2회(삭제 전/후) 모두 exit 0, `npm run lint` clean.

### 재검증: CEO가 C:\AI-HQ에서 파일 없음 보고 → 원인 확인 + 재실행 (2026-07-22)
- **원인**: CEO가 확인한 `C:\AI-HQ`(드라이브 루트)는 **이 프로젝트와 무관한 별도 폴더**(backup/compose/dashboard/data/docker/knowledge/logs/projects/scripts/workspace 하위 전부 비어있음, `Google Docs.lnk` 바로가기만 존재). 이 세션은 처음부터 끝까지 `D:\Project\ReRoomAI\`에서만 작업했으며 `C:\`에는 아무 파일도 생성한 적 없음(직접 확인).
- **실제 위치 재확인**(경로+크기+수정시각+git 추적 여부 모두 확인): `D:\Project\ReRoomAI\AI-HQ\docker-compose.yml`(1410바이트)·`Dockerfile`(671바이트)·`content-automation-agent\Dockerfile`(368바이트)·`.env.example`(양쪽)·`INSTALL.md`·`README.md` 전부 존재, `git ls-files`로 추적 확인, 커밋 `cb85763`에 포함되어 이미 GitHub `main`에 푸시됨.
- **`docker compose up -d` 실제 실행**(이전엔 `run`만 검증, `up -d` 미검증이었음 — 지적 타당): 컨테이너 `ai-hq-web-1` **기동 후 3분 이상 생존 확인**, `docker ps`로 직접 확인, `curl http://localhost:3011` **HTTP 200**, 콘텐츠 마커(DesignFOBEE/공간을넘어) 확인. 포트 3000 호스트 충돌(기존 dev 프로세스, 안 건드림) → `WEB_PORT` 환경변수로 오버라이드 가능하도록 compose 개선.
- **보고 절차 수정**(재발 방지): 이후 "구축/기동 완료" 보고 시 반드시 ①절대경로 명시 ②`git ls-files` 추적 확인 ③실행 중인 컨테이너를 `docker ps`로 직접 확인 ④HTTP 응답 확인을 **같은 보고에 함께** 제시한다. INSTALL.md에 프로젝트 루트 경로를 명시해 향후 경로 혼동을 방지.

### CEO Operating Charter v1.0 갱신 + Docker Compose 인프라 구축 (2026-07-21)
- **CEO-CHARTER.md 갱신**: 승인 대상 5항목(데이터삭제·비용발생·외부서비스가입·GitHub공개변경·정책변경)으로 재정의. Dead Code(소스코드) 삭제는 CTO 해석상 보류 유지 — 직전 명시적 지시와의 충돌 가능성을 문서화하고 신중을 택함(§문제해결규칙).
- **Docker Compose 인프라**(`AI-HQ/docker-compose.yml`, 헌장 §Docker규칙): `web`(Next.js, 상시)·`erp`(Python ERP/Media, 온디맨드) 2서비스. Dockerfile은 각 서비스 폴더 유지, 오케스트레이션만 AI-HQ/ 소유(구조결정 근거 3안 비교 → AI-HQ-ARCHITECTURE.md).
- **실행 검증(실제 빌드·기동, 추측 없음)**: `docker compose build web/erp` 둘 다 exit 0 → 이미지 생성. `docker compose run erp`가 **실제 실행**되어 ERP 대시보드 JSON을 로컬 실행과 동일하게 출력. `docker compose run -p 3011:3000 web` 기동 → `curl` **HTTP 200**, "DesignFOBEE"·"공간을 넘어" 마커 확인. 검증 후 컨테이너 정리 완료.
- **사고 발견·즉시 시정**: 검증 중 `docker compose config`가 `.env.local`의 실제 시크릿(Gemini/Supabase 키)을 표준출력에 노출 → 즉시 로그파일 삭제(git/원격 노출 없음, 로컬 한정 확인) → 이후 `config --services`로 절차 변경, INSTALL.md에 경고 명시.
- **신규 문서**(§문서규칙): INSTALL.md·AI-HQ-ARCHITECTURE.md 신설. CLAUDE.md §16 보고형식·§16-A 승인규칙 새 헌장에 정합.
- `.dockerignore`·`content-automation-agent/requirements.txt` 추가. `npm run qa` 회귀 없음(재확인 exit 0).

### CEO Delegation Charter + QA/Audit 시스템 구축 (2026-07-21)
- **CEO-CHARTER.md 채택**: 최상위 명령. 승인 규칙 5항목(정책변경·삭제·비용발생·외부공개·데이터구조변경)으로 축소, 그 외는 연속 자율실행. CLAUDE.md §16/16-A 갱신 반영.
- **QA 확장 시스템** (`npm run qa:extended`, §9): Accessibility(jsx-a11y)·SEO(metadata 상속 추적)·Broken Link(라우트 매칭)·Image(disable주석 인지)·Performance(번들 예산) 5종 실제 검사, QA-REPORT.md 자동 생성. **검증 실행 결과(2026-07-21)**: 실제조치 9건(a11y — label 미연결 7·키보드접근성 2), SEO공백 0, 깨진링크 0, 미검토이미지 0, 예산초과 0.
- **Audit 시스템** (`npm run audit`, §10): Dead Code(연쇄전파 포함)·중복컴포넌트·Unused Import·Broken Route·독립 Build·Security(시크릿+npm audit)·Env Var·Git Status 8종, audit-report.md 자동 생성. **검증 실행 결과**: Dead Code 7건(components/{Header,Footer,Hero,Faq,HowItWorks,StyleGallery,StyleCards}.tsx, 전부 CEO 승인 대기·미삭제)·중복 4쌍·Unused Import 8건·Broken Route 0·Build PASS·하드코딩시크릿 0·npm audit(high 1, moderate 1)·env 문서화갭 1(NODE_ENV)·env 미사용선언 4건.
- **자기검증으로 스크립트 버그 2건 직접 발견·수정**(§10 다른 AI를 믿지 않는다): ① Dead Code 체커가 basename 접미사만 비교해 동명이경로 파일(Header.tsx 등)을 오판정 → 정확한 import-specifier 경로해석으로 수정, 재실행 검증. ② SEO/Image 체커가 상속 metadata·disable주석을 몰라 오탐 다수 발생 → 상위 layout 상속 추적 + disable주석 인지 추가, 재실행 검증(9건 오탐 → 0건).
- **AI 조직 4개 역할 신설**(실체 있는 시스템 뒷받침, Notion AI Prompt Library): AI QA·AI Audit·AI Security·AI Documentation. 나머지(COO·PM·Research·Interior·UX 등)는 실체 없이 조작하지 않고 TODO에 갭으로 정직 기록.

### Creative Director — 홈 리디자인 (2026-07-21, CEO 승인)
- **Hero 재구성**: 다크 텍스트 → **공간사진 풀블리드 + 브랜드 먼저**("공간을 넘어, 경험을 디자인 · 26년") + **CTA 2트랙**(상담·견적 문의 / AI로 미리보기). 데스크톱·모바일 Preview 검증.
- **포트폴리오 승격**: 홈 2번째 섹션으로 이동 + **카테고리 필터**(전체/카페/오피스). 전 이미지 로드 확인(network 200).
- QA(lint+tsc+build) 통과 × 각 증분. (남은 승인 항목: 스크롤 인터랙션·에디토리얼 팔레트 홈 확장)

### AI HQ 헌장 채택 + Hardening (2026-07-21)
- **CLAUDE.md 헌장 v1.0** 확정 + 문서 6종(README·CHANGELOG·ROADMAP·TODO·SYSTEM·API) 완비 + `npm run qa` 스크립트.
- **/hq 인증 게이트**(§13): 미들웨어에서 env 있을 때 비로그인 → `/login?redirect=/hq`, env 없으면 데모 렌더(빌드 안전). `npm run qa`(lint+tsc+build) 통과.

### GBRICK AI SYSTEM Master Command (2026-07-21 이어서)
- **디저트 원가율 100% 완성** ✅: `src/dessert_import.py` — 지브릭커피 디저트단가표(xlsx) 파싱 → 28품목 원가·판매가·원가율(output/dessert_menu.json). erp_engine 이 읽어 디저트 요약 반영(평균 판매가 4,411원·**평균 원가율 49.9%**, 고원가 가나슈초코케이크 62%). /hq/erp 웹에 디저트 원가 테이블 표시. 음료 22.6% vs 디저트 49.9% 대비 노출.
- **디저트 정밀원가** ✅: 제원 단가표(생지/디저트 xlsx)에서 실 매입 개당단가 12품목(베이글 500~650·크로아상 630·머핀 750~900·마들렌 300~550) → erp_engine 연결. 평균 매입 640원.
- **P7 가맹점 뷰 + 물류 뷰** ✅: `/hq/franchise` 전국 7매장 로스터(직영1+가맹6, 폐점0)·본점 실적 · `/hq/logistics` 발주 집계. env 없이 빌드 OK.
- **/api/hq/erp** 라이브 JSON 엔드포인트 추가.
- **HQ 8섹션 실데이터 완성**: AI 직원(6 역할+13 Media Worker)·교육센터(교육체계)·설정(SSOT 요약) 채움. 이제 CEO Dashboard·ERP·가맹점·물류·교육·콘텐츠·AI직원·설정 전부 실데이터/실조직 표시. env 없이 빌드 OK.

### GBRICK AI SYSTEM Master Command (2026-07-20)
- **AI HQ 웹 셸 (PROJECT 5)** ✅: `/hq` 라우트 + 8메뉴 사이드바(CEO Dashboard·ERP·가맹점·물류·교육센터·콘텐츠센터·AI직원·설정). CEO Dashboard·ERP는 **실데이터**(매출 16,627,700원·재고부족 15·원가율 22.6%), 나머지는 연결 스텁. 로그인 헤더에 AI Headquarters 링크. env 없이 빌드 OK(exit 0)·Preview 렌더 확인. `lib/hq/erpSnapshot.ts`(SSOT 스냅샷) → 추후 라이브 API 대체 가능.
- **INGREDIENT/OPTION/SUPPLIER 마스터** SSOT 등록 + ERP 옵션단가 8종·원재료 57품목 연결(정밀단가는 SUPPLIER 매핑 대기).
- **PROJECT 1 (Drive 전체 분석·MASTER INDEX)** ✅: GBRICK_AI_SYSTEM 11개 공식 폴더 전수 열거 → Notion에 MASTER INDEX 자동문서화(구조·핵심 마스터·중복 버전 분석·누락/확인대기·연결관계). SSOT=Drive.
- 세션 누적으로 이미 구축: P6 ERP 엔진(실데이터)·P9 OSMU+7퍼블리셔·P4 메뉴/원가·P10 Living Document·P11 AI Prompt/Workforce·Master DB(SSOT). (상세 최종보고서 참조)
- 미구축(멀티세션/자격증명/설계결정 필요): P2 홈 전 페이지·P3 포트폴리오 자동분류·P5 AI HQ(로그인)·P7 가맹점·P8 본사·P10 완전자동감지·P12 자동테스트스위트·P13 전수검수.

### AI OS 업그레이드 (2026-07-20)

#### Priority 1 — SSOT (Master DB) ✅ 완료 (MVP)
- **Master DB (SSOT) 레지스트리** 생성 (Notion, Company Knowledge Base 하위) — `fb9143dc7e9946af8da0926e143d4561`.
- **정본 10개 데이터셋 등록**: Franchise Facts/창업비용/재무/가맹점/FAQ, AI Prompt Library, Change Report, Portfolio(대기), 메뉴원가(제안), CompanyProfile(대기). 각 행 = 도메인·담당 AI 역할·레코드수·버전·도메인 DB 링크·접근정책·최종갱신.
- **SSOT 접근 정책 명문화**: 모든 AI는 Master DB만 참조, Drive/Sheet 직접 읽기 금지, 변경은 Change Report 경유.
- **2-Plane 정의**: 운영 SSOT=Notion Master DB / 실행 앱 SSOT=코드(`prompts/*`,Prisma), Living Document로 정합.
- **테스트**: notion-fetch로 Master DB 단일 질의 → 스키마+10개 데이터셋 조회 확인. ✅

#### GBRICK AI ERP Phase 3 — 실데이터 엔진 ✅ MVP (기존 구조 연결, 새 폴더 없음)
- **`src/erp_engine.py`**: MASTER_DB Reader(MENU/RECIPE/INVENTORY 스냅샷, Drive=SSOT) + 계산 체인(레시피→원재료 차감→재고→안전재고→**자동 발주추천**→원가→일일리포트→대시보드).
- **실데이터**: 01_MENU_MASTER v1.4(실매장가)·09_MENU_COST_TABLE(원가율)·05_RECIPE_ADE v1.1(레시피)·재고관리 DB(현재/적정/부족).
- **테스트 통과(exit 0)**: 재고부족 15건·긴급발주 3건·발주추천 TOP(딸기라떼소분 6)·평균원가율 22.6%·고원가경고(카페모카 30.9%). `output/erp_daily_report.json`·`erp_dashboard.json` 생성.
- **Master DB(SSOT) 등록**: MENU/RECIPE/INVENTORY_MASTER 3건(Drive 링크=SSOT).
- **POS Excel Import(Priority 2)** ✅: `src/pos_import.py`(openpyxl) — 실제 POS 마감 Excel(clsProd) 파싱. **테스트: 상품 182종·판매 5,406잔·매출 16,627,700원·할인 169,250원·판매순위/카테고리** 산출(output/pos_analysis.json). erp_engine 대시보드에 실매출 연결. Master DB 등록.

#### Media OS Phase 2 — 7 Publisher 완성 ✅ (기존 구조 연결, 새 폴더 없음)
- **`src/publishers.py`**: YouTube·Blogger·Naver·Instagram·Threads·Facebook·TikTok 7종 Publisher (우선순위 순). OAuth 인증(Google refresh→access / Meta / TikTok / Naver), 의존성 없이 stdlib urllib.
- **`base_publisher.py` 강화**: **CEO 승인 게이트**(approved=False → '승인대기', 업로드 금지) + dry-run/실업로드 분기 + 성공 리포트(output/report_<platform>.json) + 실패 로그(logs/).
- **`src/publish_all.py`**: 오케스트레이터(생성물→승인→7종 배포→통합 report). 기본 Private 가드레일.
- **테스트 통과**: `publish_all` 승인없음→7종 '승인대기', `--approve`→7종 dry_run(키 없어 안전). 리포트 8개·로그 7개 생성 확인. exit 0.
- 🔌 실업로드: `.env`에 각 플랫폼 OAuth 키 입력 + DRY_RUN=false + approved → `_do_publish()` 실행(코드 완비).

#### AI Media Automation OS (v3.0 모듈) ✅ MVP
- **`content-automation-agent/` 워크스페이스** 신설: guides/src/output/assets/templates/prompts/logs/config + README + .env.example + config.
- **OSMU 생성기**(`src/generate_osmu.py`): 1 소스 → blog/blogger/naver.md·shorts/youtube.json·instagram/facebook/threads/x.txt·report.json 생성. **테스트 통과(exit 0, 산출물 10종)**.
- **가드레일 내장**(`src/base_publisher.py`): API키는 .env만, 기본 dry-run/Private, 자격증명 없으면 강제 dry-run, 실패 시 logs/ 저장.
- **성과 환류**(`src/analytics.py`): 지표→분석→Living Document Change Report 제안(상태=제안, CEO 승인 게이트 준수).
- **AI Media Workforce DB**(Notion) + 13 Worker 등록(Director/Trend/Blog/Shorts/Voice/Video/Thumbnail/SEO/Instagram/YouTube/TikTok/Naver/Analyst), 각 Mission/SOP/KPI.
- **가이드**: gbrick-style·designpobee-style(브랜드 SSOT).
- **Master DB 등록** + `.gitignore`(.env/output/logs 제외).
- 🔌 업로드 API(YouTube/Meta/TikTok/Naver/Blogger)·Voice/Video 생성 = OAuth 자격증명+플랫폼 심사 후 활성(그 전 dry-run).

### 이전 완료 (이번 세션)
- **Living Document 자동 루프**: Change Report DB(상태머신) + SOP + CEO 승인 게이트. 메뉴원가 PDF로 1사이클 실증(제안 3건).
- **AI 역할팀**: AI Prompt Library + 6개 역할 시스템프롬프트(디자이너/견적/마케터/CRM/콘텐츠/CEO).
- **ReRoom→DesignFOBEE UI 통합**: 무로그인 AI 스튜디오(`/design`), 공통 테마·브랜드 치환.
- **Portfolio 실제 교체**: GBRICK 매장 실제 사진 5장 + 에디토리얼.
- **반응형**: Desktop/Tablet/Mobile 점검, 태블릿 내비 수정.
- **배포 자동화**: `git push → Vercel 자동배포`, env 없이 빌드되도록 미들웨어 가드 + auth 페이지 동적화.
- **Franchise KB**: 정보공개서 SSOT 63레코드(출처·공개범위·법정고지).
