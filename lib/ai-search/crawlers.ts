/**
 * AI 검색 크롤러 접근 점검 — robots.txt가 AI 검색 봇을 막고 있지 않은지 확인한다.
 *
 * 참고: GEO 진단 도구(geo-seo-claude, claude-seo)는 공통으로 "AI 크롤러가 사이트에 들어올 수 있는가"를
 * 첫 점검 항목으로 둔다. 봇이 막혀 있으면 콘텐츠를 아무리 고쳐도 AI 답변에 반영되지 않는다.
 * 우리 robots는 전체 허용(*)이라 지금은 막힌 봇이 없다. 이 점검은 나중에 누가 disallow를
 * 넓히거나 봇별 차단을 추가했을 때 테스트에서 바로 드러나게 하는 안전장치다.
 */
import type { MetadataRoute } from 'next';

/** 회사별 AI 검색·답변용 크롤러 (user-agent 토큰) */
export const AI_CRAWLERS = [
  'GPTBot', // OpenAI 학습
  'OAI-SearchBot', // ChatGPT 검색
  'ChatGPT-User', // ChatGPT가 사용자 요청으로 페이지 열람
  'ClaudeBot', // Anthropic
  'Claude-SearchBot',
  'PerplexityBot',
  'Google-Extended', // Gemini 학습·그라운딩 사용 허용 여부
  'Googlebot', // Google 검색·AI 개요
  'Bingbot', // Bing·Copilot
  'Yeti', // 네이버 검색
] as const;

type Rule = NonNullable<MetadataRoute.Robots['rules']>;

function asList<T>(v: T | T[] | undefined): T[] {
  return v === undefined ? [] : Array.isArray(v) ? v : [v];
}

/**
 * 사이트 전체(/)가 막힌 AI 크롤러 목록을 반환한다.
 * robots.txt 규칙대로, 봇 이름이 직접 적힌 규칙이 있으면 그것을, 없으면 * 규칙을 따른다.
 */
export function blockedAiCrawlers(robots: MetadataRoute.Robots): string[] {
  const rules = asList(robots.rules as Rule | Rule[]) as Exclude<Rule, unknown[]>[];
  return AI_CRAWLERS.filter((bot) => {
    const own = rules.filter((r) => asList(r.userAgent).some((ua) => ua.toLowerCase() === bot.toLowerCase()));
    const applicable = own.length > 0 ? own : rules.filter((r) => asList(r.userAgent).includes('*'));
    return applicable.some((r) => asList(r.disallow).includes('/') && !asList(r.allow).includes('/'));
  });
}
