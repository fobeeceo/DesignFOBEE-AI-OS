import { describe, expect, it } from 'vitest';
import robots from '../../app/robots';
import { blockedAiCrawlers } from './crawlers';

describe('AI 크롤러 접근 (robots.txt)', () => {
  it('운영 robots는 AI 검색 크롤러를 막지 않는다', () => {
    expect(blockedAiCrawlers(robots())).toEqual([]);
  });

  it('봇별 차단 규칙을 찾아낸다', () => {
    expect(
      blockedAiCrawlers({
        rules: [
          { userAgent: '*', allow: '/' },
          { userAgent: ['GPTBot', 'Yeti'], disallow: '/' },
        ],
      }),
    ).toEqual(['GPTBot', 'Yeti']);
  });

  it('* 전체 차단이면 봇별 규칙이 없는 크롤러는 모두 막힌다', () => {
    const blocked = blockedAiCrawlers({
      rules: [
        { userAgent: '*', disallow: '/' },
        { userAgent: 'Googlebot', allow: '/' },
      ],
    });
    expect(blocked).toContain('OAI-SearchBot');
    expect(blocked).not.toContain('Googlebot');
  });
});
