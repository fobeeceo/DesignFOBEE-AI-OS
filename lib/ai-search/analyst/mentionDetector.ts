import type { MentionDetectionResult } from './types';

/**
 * 브랜드 언급 감지 — 측정 절차서(docs/ai-search/measurement-procedure-v1.md §5) 기준
 * 아래 패턴 중 하나라도 답변 본문에 등장하면 MENTIONED.
 *
 * 실측에서 발견된 공식 브랜드명 변형:
 *   영문: "GBRICK Coffee" (공식), "G.BRICK COFFEE" (2026-10-25), "G-BRICK COFFEE" (2026-10-24 Q06)
 *   한글: "지브릭커피" (공식), "지브릭 커피" (2026-10-25)
 * 표기 변형마다 키워드를 하나씩 추가하면 다음 변형에서 또 놓친다(미언급으로 잘못 집계).
 * 그래서 G와 BRICK, 브랜드와 커피 사이의 구분자(공백·점·하이픈·가운뎃점)를 허용하는 패턴으로 판정한다.
 * 영문은 대소문자 무시.
 */
const BRAND_PATTERNS: readonly RegExp[] = [
  /g[\s.\-·]?brick[\s\-·]*coffee/i, // GBRICK Coffee, G.BRICK COFFEE, G-BRICK COFFEE, GBRICKCOFFEE
  /지브릭[\s\-·]*커피/, // 지브릭커피, 지브릭 커피
];

const SNIPPET_RADIUS = 80;

/** 가장 앞에 나온 브랜드 언급의 위치(0-based)와 길이. 없으면 null. */
function firstMatch(text: string): { index: number; length: number } | null {
  let best: { index: number; length: number } | null = null;
  for (const pattern of BRAND_PATTERNS) {
    const m = pattern.exec(text);
    if (m && (best === null || m.index < best.index)) best = { index: m.index, length: m[0].length };
  }
  return best;
}

/** answerText에서 브랜드 언급을 찾는다. 빈 답변은 미언급이 아니라 FAILED다. */
export function detectMention(answerText: string): MentionDetectionResult {
  if (!answerText || !answerText.trim()) {
    return { status: 'FAILED', failureReason: '답변 텍스트가 비어 있습니다.' };
  }

  const hit = firstMatch(answerText);
  if (!hit) return { status: 'NOT_MENTIONED' };

  const start = Math.max(0, hit.index - SNIPPET_RADIUS);
  const end = Math.min(answerText.length, hit.index + hit.length + SNIPPET_RADIUS);
  const evidence = answerText.slice(start, end).replace(/\s+/g, ' ').trim();
  return { status: 'MENTIONED', evidence };
}

/**
 * answerText에서 최초 언급 위치(1-based 문자 위치)를 반환한다.
 * 언급이 없으면 null.
 */
export function findFirstMentionIndex(answerText: string): number | null {
  const hit = firstMatch(answerText);
  return hit ? hit.index + 1 : null;
}
