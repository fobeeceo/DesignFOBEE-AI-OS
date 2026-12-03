import { describe, expect, it } from 'vitest';
import { categorizeDomain, sourceDomainOf, summarizeCitations } from './citations';

describe('sourceDomainOf', () => {
  it('Gemini 리다이렉트 주소면 title의 도메인을 쓴다', () => {
    expect(
      sourceDomainOf('https://vertexaisearch.cloud.google.com/grounding-api-redirect/AbC123', 'blog.naver.com'),
    ).toBe('blog.naver.com');
  });

  it('일반 주소면 호스트를 쓰고 www를 뗀다', () => {
    expect(sourceDomainOf('https://www.fobee.co.kr/gbrick/info', '지브릭커피')).toBe('fobee.co.kr');
  });

  it('도메인을 알 수 없으면 null (추측하지 않는다)', () => {
    expect(sourceDomainOf('https://vertexaisearch.cloud.google.com/x', '은평 카페 추천')).toBeNull();
    expect(sourceDomainOf(undefined, undefined)).toBeNull();
    expect(sourceDomainOf('not a url', undefined)).toBeNull();
  });
});

describe('categorizeDomain', () => {
  it('자사·네이버·소셜·기타를 구분한다', () => {
    expect(categorizeDomain('fobee.co.kr')).toBe('OWNED');
    expect(categorizeDomain('gbrickcoffee.com')).toBe('OWNED');
    expect(categorizeDomain('m.place.naver.com')).toBe('NAVER');
    expect(categorizeDomain('instagram.com')).toBe('SOCIAL');
    expect(categorizeDomain('notfobee.co.kr')).toBe('OTHER');
    expect(categorizeDomain('tistory.com')).toBe('OTHER');
  });
});

describe('summarizeCitations', () => {
  it('답변 안의 중복 도메인은 1회로 세고, 자사 인용 답변 수를 낸다', () => {
    const s = summarizeCitations([
      { sourceDomains: ['blog.naver.com', 'blog.naver.com', 'fobee.co.kr'] },
      { sourceDomains: ['blog.naver.com', 'instagram.com'] },
      { sourceDomains: [] },
      {},
    ]);
    expect(s.totalCitations).toBe(4);
    expect(s.answersWithCitations).toBe(2);
    expect(s.answersCitingOwned).toBe(1);
    expect(s.byCategory).toEqual({ OWNED: 1, NAVER: 2, SOCIAL: 1, OTHER: 0 });
    expect(s.topDomains[0]).toEqual({ domain: 'blog.naver.com', count: 2, category: 'NAVER' });
  });

  it('데이터가 없으면 0 — 없는 수치를 만들지 않는다', () => {
    const s = summarizeCitations([]);
    expect(s.totalCitations).toBe(0);
    expect(s.topDomains).toEqual([]);
  });
});
