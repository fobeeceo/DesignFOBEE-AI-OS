import { describe, it, expect } from 'vitest';
import { isPrivateAddress, checkUrlAllowed } from './safeFetch';
import { parseHtml } from './html';
import { blockedCrawlersFromRobotsTxt } from './robotsTxt';
import { scanAdLaw } from './adLaw';
import { buildReport, runChecks } from './checks';
import { buildProposal, GBRICK_CASE, prioritize } from './proposal';
import type { AuditInput, FetchedResource } from './types';

const ok = (body: string, url = 'https://example.com/'): FetchedResource => ({ url, ok: true, status: 200, body, finalUrl: url });
const missing = (url: string): FetchedResource => ({ url, ok: false, status: 404, body: '' });

const GOOD_HTML = `<!doctype html><html lang="ko"><head>
<title>은평뉴타운 카페 — 테스트커피 메뉴·영업시간</title>
<meta name="description" content="서울 은평구 은평뉴타운에 있는 테스트커피입니다. 매일 09:00~21:00 영업하며 스페셜티 아메리카노와 매일 굽는 스콘을 판매합니다.">
<link rel="canonical" href="https://example.com/">
<script type="application/ld+json">{"@context":"https://schema.org","@graph":[
 {"@type":"CafeOrCoffeeShop","name":"테스트커피","telephone":"02-123-4567","address":{"@type":"PostalAddress","streetAddress":"연서로 12"},
  "openingHoursSpecification":[{"@type":"OpeningHoursSpecification","opens":"09:00","closes":"21:00"}]},
 {"@type":"FAQPage","mainEntity":[]}]}</script>
</head><body>
<h1>테스트커피</h1><h2>위치</h2><h2>영업시간</h2><h2>메뉴</h2><h2>자주 묻는 질문</h2>
<p>서울 은평구 연서로 12에 있습니다. 전화 02-123-4567. 영업시간 09:00~21:00.</p>
<p>아메리카노 ₩3,500. ${'테스트커피는 편안한 공간입니다. '.repeat(30)}</p>
<img src="a.jpg" alt="매장 외관">
<footer>대표: 홍길동 · 사업자등록번호 123-45-67890</footer>
</body></html>`;

function input(html: string, overrides: Partial<AuditInput> = {}): AuditInput {
  return {
    url: 'https://example.com/',
    industry: 'CAFE',
    page: ok(html),
    robotsTxt: ok('User-agent: *\nAllow: /\n', 'https://example.com/robots.txt'),
    sitemap: ok('<?xml version="1.0"?><urlset></urlset>', 'https://example.com/sitemap.xml'),
    llmsTxt: ok('# 테스트커피\n', 'https://example.com/llms.txt'),
    ...overrides,
  };
}

describe('SSRF 방어', () => {
  it.each(['127.0.0.1', '10.1.2.3', '172.16.0.1', '192.168.0.10', '169.254.169.254', '100.64.0.1', '0.0.0.0', '::1', 'fd00::1', 'fe80::1', '::ffff:127.0.0.1'])(
    '%s 는 내부 주소',
    (ip) => expect(isPrivateAddress(ip)).toBe(true),
  );
  it.each(['8.8.8.8', '76.76.21.241', '2606:4700::1111'])('%s 는 공인 주소', (ip) => expect(isPrivateAddress(ip)).toBe(false));

  it('IP 직접 입력·이상한 스킴·포트·계정정보를 거절', async () => {
    expect(await checkUrlAllowed('http://169.254.169.254/latest/meta-data')).not.toBeNull();
    expect(await checkUrlAllowed('http://127.0.0.1/')).not.toBeNull();
    expect(await checkUrlAllowed('file:///etc/passwd')).not.toBeNull();
    expect(await checkUrlAllowed('https://8.8.8.8:8080/')).not.toBeNull();
    expect(await checkUrlAllowed('https://user:pw@8.8.8.8/')).not.toBeNull();
    expect(await checkUrlAllowed('http://localhost/')).not.toBeNull();
    expect(await checkUrlAllowed('https://8.8.8.8/')).toBeNull();
  });
});

describe('HTML 추출', () => {
  it('제목·설명·JSON-LD(@graph 펼침)·본문을 뽑는다', () => {
    const p = parseHtml(GOOD_HTML);
    expect(p.title).toContain('테스트커피');
    expect(p.metaDescription).toContain('은평뉴타운');
    expect(p.lang).toBe('ko');
    expect(p.jsonLd.map((n) => n['@type'])).toEqual(['CafeOrCoffeeShop', 'FAQPage']);
    expect(p.text).not.toContain('schema.org');
    expect(p.imagesWithAlt).toBe(1);
  });
  it('깨진 JSON-LD는 오류로 센다', () => {
    expect(parseHtml('<script type="application/ld+json">{bad</script>').jsonLdErrors).toBe(1);
  });
});

describe('robots.txt', () => {
  it('전체 차단이면 모든 AI 봇이 막힘', () => {
    expect(blockedCrawlersFromRobotsTxt('User-agent: *\nDisallow: /')).toContain('GPTBot');
  });
  it('봇 전용 그룹이 * 그룹보다 우선', () => {
    const blocked = blockedCrawlersFromRobotsTxt('User-agent: GPTBot\nUser-agent: ClaudeBot\nDisallow: /\n\nUser-agent: *\nAllow: /');
    expect(blocked).toEqual(['GPTBot', 'ClaudeBot']);
  });
  it('일부 경로 차단은 전체 차단이 아님', () => {
    expect(blockedCrawlersFromRobotsTxt('User-agent: *\nDisallow: /admin')).toEqual([]);
  });
});

describe('광고 규제 표현', () => {
  it('병원: 후기·전후·완치·할인·최상급을 찾는다', () => {
    const ids = scanAdLaw('리얼 후기 모음. 전/후 사진. 완치 보장, 부작용 없는 시술. 30% 할인 이벤트. 지역 최고의 병원', 'HOSPITAL').map((f) => f.ruleId);
    expect(ids).toEqual(expect.arrayContaining(['testimonial', 'before-after', 'guarantee', 'inducement', 'superlative']));
  });
  it('카페는 최상급 표현만 본다', () => {
    expect(scanAdLaw('30% 할인. 최고의 원두', 'CAFE').map((f) => f.ruleId)).toEqual(['superlative']);
  });
  it('"최초 가맹금"·"최초 계약일" 같은 법률 용어는 최상급이 아니다', () => {
    expect(scanAdLaw('최초 가맹금 1,100만원. 최초 계약일로부터 10년', 'CAFE')).toEqual([]);
    expect(scanAdLaw('국내 최초 개발', 'CAFE').map((f) => f.ruleId)).toEqual(['superlative']);
  });
  it('평범한 문장은 걸리지 않는다', () => {
    expect(scanAdLaw('진료시간은 평일 09:00~18:00입니다. 전문의가 진료합니다.', 'HOSPITAL')).toEqual([]);
  });
});

describe('점검·점수', () => {
  it('잘 갖춘 페이지는 높은 점수', () => {
    const r = buildReport(input(GOOD_HTML));
    expect(r.reachable).toBe(true);
    expect(r.totalScore).toBeGreaterThanOrEqual(95);
    expect(r.categories.reduce((s, c) => s + c.weight, 0)).toBe(100);
  });

  it('자바스크립트로만 그리는 빈 페이지는 낮은 점수와 우선 과제', () => {
    const r = buildReport(input('<html><head><title>x</title></head><body><div id="root"></div></body></html>', {
      robotsTxt: missing('r'), sitemap: missing('s'), llmsTxt: missing('l'),
    }));
    expect(r.totalScore).toBeLessThan(40);
    expect(r.checks.find((c) => c.id === 'server-text')?.status).toBe('FAIL');
    expect(prioritize(r.checks)[0].status).toBe('FAIL');
  });

  it('페이지를 못 열면 점수를 만들지 않는다', () => {
    const r = buildReport(input('', { page: { url: 'https://x', ok: false, status: null, body: null, error: '도메인을 찾을 수 없습니다.' } }));
    expect(r.reachable).toBe(false);
    expect(r.totalScore).toBeNull();
  });

  it('병원은 진료시간·진료과목 기준으로 본다', () => {
    const checks = runChecks(input(GOOD_HTML, { industry: 'HOSPITAL' }));
    expect(checks.find((c) => c.id === 'industry-info')?.title).toContain('진료과목');
    expect(checks.find((c) => c.id === 'business-type')?.status).toBe('FAIL');
  });

  it('robots.txt가 HTML(404 페이지 등)이어도 오판하지 않는다', () => {
    const r = runChecks(input(GOOD_HTML, { robotsTxt: ok('<html>not found</html>') }));
    expect(r.find((c) => c.id === 'robots-ai')?.status).toBe('PASS');
  });
});

describe('제안서', () => {
  it('가격은 대표 결정으로 비워 두고, 효과를 보장하지 않으며, 우리 사례는 실측 그대로', () => {
    const md = buildProposal(buildReport(input(GOOD_HTML)));
    expect(md).toContain('[대표 결정 필요]');
    expect(md).toContain('| 진단 (이 문서) | **무료** |');
    expect(md).toMatch(/재측정·월 관리 \| 유료/);
    expect(md).toContain('| 1. 기술 정비 |');
    expect(md).toContain('보장하지 않습니다');
    expect(md).toContain('대표 확인 후 발송');
    expect(md).toContain(`${GBRICK_CASE.before.rate}%`);
    expect(md).toContain(`${GBRICK_CASE.after.rate}%`);
    expect(md).toMatch(/증명된 것은 아닙니다/);
  });
  it('병원 제안서에는 의료광고 안내가 들어간다', () => {
    const md = buildProposal(buildReport(input(GOOD_HTML.replace('<p>아메리카노', '<p>리얼 후기 모음. 아메리카노'), { industry: 'HOSPITAL' })));
    expect(md).toContain('의료법 제56조');
    expect(md).toContain('법률 판단이 아닙니다');
  });
});
