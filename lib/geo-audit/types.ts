/**
 * AI 검색 노출 진단 서비스 (외부 사업자용) — 공유 타입.
 *
 * 흐름: 사이트 주소 입력 → 페이지·robots.txt·sitemap.xml·llms.txt 수집 → 점검(checks.ts)
 *       → 점수·문제 목록 → 제안서(proposal.ts)
 *
 * 참고한 오픈소스: geo-seo-claude(점검 범주·가중치 방식), claude-seo(AI 크롤러·인용 가능성 점검),
 * elmo·llm-answer-watcher(답변 측정 지표). 점검 항목과 가중치는 우리 실측(GBRICK Set A~D)에 맞춰 새로 정했다.
 */

export type Industry = 'HOSPITAL' | 'CAFE' | 'GENERAL';

export const INDUSTRY_LABEL: Record<Industry, string> = {
  HOSPITAL: '병원·의원',
  CAFE: '카페·음식점',
  GENERAL: '일반 매장',
};

export type CheckStatus = 'PASS' | 'WARN' | 'FAIL';

export type CheckCategory = 'ACCESS' | 'STRUCTURED' | 'ESSENTIALS' | 'ANSWERABLE' | 'TRUST';

/** 범주와 배점. 합계 100. 우리 실측에서 영향이 컸던 순서로 배점했다. */
export const CATEGORY_META: Record<CheckCategory, { label: string; weight: number; why: string }> = {
  ACCESS: {
    label: 'AI 접근성',
    weight: 25,
    why: 'AI가 페이지를 읽지 못하면 다른 개선은 효과가 없습니다.',
  },
  STRUCTURED: {
    label: '구조화 데이터',
    weight: 25,
    why: '주소·시간·메뉴를 기계가 읽는 형식으로 알려 주면 AI가 정확히 옮깁니다.',
  },
  ESSENTIALS: {
    label: '핵심 정보',
    weight: 20,
    why: '주소·전화·영업(진료)시간이 없으면 AI가 추측해서 답합니다.',
  },
  ANSWERABLE: {
    label: '답변형 콘텐츠',
    weight: 20,
    why: 'AI는 질문과 답 형태의 문단을 그대로 인용하는 경우가 많습니다.',
  },
  TRUST: {
    label: '신뢰·법규',
    weight: 10,
    why: '과장 표현은 광고 규제 위험이 있고, AI도 근거 없는 주장을 덜 인용합니다.',
  },
};

export interface CheckResult {
  id: string;
  category: CheckCategory;
  title: string;
  status: CheckStatus;
  /** 범주 안에서의 상대 비중 (1~3) */
  weight: 1 | 2 | 3;
  /** 무엇을 봤고 무엇이 나왔는지 — 고객에게 그대로 보여 줄 문장 */
  detail: string;
  /** 우리가 해 줄 수 있는 개선 작업 (PASS면 비움) */
  fix?: string;
  /** 근거 (발견한 문구·값 등) */
  evidence?: string[];
}

export interface FetchedResource {
  url: string;
  ok: boolean;
  status: number | null;
  body: string | null;
  error?: string;
  /** 리다이렉트 후 최종 주소 */
  finalUrl?: string;
  elapsedMs?: number;
}

export interface AuditInput {
  url: string;
  industry: Industry;
  page: FetchedResource;
  robotsTxt: FetchedResource;
  sitemap: FetchedResource;
  llmsTxt: FetchedResource;
}

export interface CategoryScore {
  category: CheckCategory;
  label: string;
  weight: number;
  /** 0~weight */
  score: number;
}

export interface AuditReport {
  url: string;
  finalUrl: string;
  industry: Industry;
  auditedAt: string;
  /** 페이지 자체를 못 가져오면 점수를 내지 않는다 (없는 수치를 만들지 않음) */
  reachable: boolean;
  totalScore: number | null;
  categories: CategoryScore[];
  checks: CheckResult[];
  siteName: string | null;
}
