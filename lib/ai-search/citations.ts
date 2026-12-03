/**
 * AI 답변의 인용 출처 집계 — "AI가 어디를 보고 답했는가".
 *
 * 참고: 오픈소스 AEO 추적 도구 elmo(elmohq/elmo)는 인용 URL을 도메인과 분류(자사·경쟁사·소셜 등)로
 * 묶어 보여준다. 언급률만 보면 "왜 안 나오는지"를 알 수 없고, 인용 출처를 보면 어느 채널을
 * 고쳐야 AI 답변이 바뀌는지가 보인다.
 *
 * ⚠️ Gemini Google 검색 그라운딩의 web.uri는 원문 주소가 아니라 Google 리다이렉트 주소다
 *    (vertexaisearch.cloud.google.com/grounding-api-redirect/...). 출처 도메인은 web.title에 담겨 온다.
 *    그래서 리다이렉트 주소면 title을 도메인으로 쓴다.
 */
import { SITE_URL } from '../site';

export type CitationCategory = 'OWNED' | 'NAVER' | 'SOCIAL' | 'OTHER';

const REDIRECT_HOSTS = ['vertexaisearch.cloud.google.com'];
/** 자사 도메인 — gbrickcoffee.com은 대표 확인(2026-12-03) "우리 사이트" */
const OWNED_DOMAINS = [stripWww(new URL(SITE_URL).hostname), 'gbrickcoffee.com'];
const NAVER_DOMAINS = ['naver.com', 'naver.me'];
const SOCIAL_DOMAINS = ['instagram.com', 'youtube.com', 'youtu.be', 'tiktok.com', 'facebook.com', 'threads.net'];

function stripWww(host: string): string {
  return host.toLowerCase().replace(/^www\./, '');
}

function matchesDomain(domain: string, base: string): boolean {
  return domain === base || domain.endsWith(`.${base}`);
}

/** 그라운딩 출처 1개의 도메인. 알 수 없으면 null. */
export function sourceDomainOf(uri: string | undefined, title: string | undefined): string | null {
  let host: string | null = null;
  try {
    if (uri) host = stripWww(new URL(uri).hostname);
  } catch {
    host = null;
  }
  if (host && !REDIRECT_HOSTS.includes(host)) return host;
  const t = title?.trim().toLowerCase();
  return t && /^[a-z0-9.-]+\.[a-z]{2,}$/.test(t) ? stripWww(t) : null;
}

export function categorizeDomain(domain: string): CitationCategory {
  if (OWNED_DOMAINS.some((d) => matchesDomain(domain, d))) return 'OWNED';
  if (NAVER_DOMAINS.some((d) => matchesDomain(domain, d))) return 'NAVER';
  if (SOCIAL_DOMAINS.some((d) => matchesDomain(domain, d))) return 'SOCIAL';
  return 'OTHER';
}

export interface CitationSummary {
  /** 출처 도메인을 확인한 인용 수 (같은 답변 안의 중복 도메인은 1회) */
  totalCitations: number;
  /** 인용이 1개 이상 있는 답변 수 */
  answersWithCitations: number;
  /** 자사 사이트가 인용된 답변 수 */
  answersCitingOwned: number;
  byCategory: Record<CitationCategory, number>;
  topDomains: { domain: string; count: number; category: CitationCategory }[];
}

/** 답변별 출처 도메인 목록을 받아 집계한다. 순수 함수 — API 비용 없음. */
export function summarizeCitations(answers: { sourceDomains?: string[] }[], topN = 10): CitationSummary {
  const counts = new Map<string, number>();
  const byCategory: Record<CitationCategory, number> = { OWNED: 0, NAVER: 0, SOCIAL: 0, OTHER: 0 };
  let answersWithCitations = 0;
  let answersCitingOwned = 0;

  for (const a of answers) {
    const domains = [...new Set(a.sourceDomains ?? [])];
    if (domains.length > 0) answersWithCitations++;
    if (domains.some((d) => categorizeDomain(d) === 'OWNED')) answersCitingOwned++;
    for (const d of domains) {
      counts.set(d, (counts.get(d) ?? 0) + 1);
      byCategory[categorizeDomain(d)]++;
    }
  }

  const topDomains = [...counts.entries()]
    .sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))
    .slice(0, topN)
    .map(([domain, count]) => ({ domain, count, category: categorizeDomain(domain) }));

  return {
    totalCitations: [...counts.values()].reduce((s, n) => s + n, 0),
    answersWithCitations,
    answersCitingOwned,
    byCategory,
    topDomains,
  };
}
