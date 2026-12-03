/**
 * 점검 항목 — 순수 함수. 네트워크 없이 수집 결과(AuditInput)만으로 판단한다.
 * 각 항목의 fix 문구는 "우리가 해 줄 수 있는 작업"으로 쓴다 (제안서에 그대로 들어간다).
 */
import { parseHtml, ldTypes, type ParsedPage } from './html';
import { blockedCrawlersFromRobotsTxt } from './robotsTxt';
import { scanAdLaw } from './adLaw';
import {
  CATEGORY_META,
  type AuditInput,
  type AuditReport,
  type CategoryScore,
  type CheckCategory,
  type CheckResult,
  type Industry,
} from './types';

const BUSINESS_TYPES: Record<Industry, string[]> = {
  HOSPITAL: ['MedicalClinic', 'Physician', 'Hospital', 'MedicalBusiness', 'Dentist', 'MedicalOrganization'],
  CAFE: ['CafeOrCoffeeShop', 'Restaurant', 'FoodEstablishment', 'Bakery'],
  GENERAL: ['LocalBusiness', 'Store', 'ProfessionalService'],
};

const GENERIC_BUSINESS = ['LocalBusiness', 'Organization'];

/** 업종 대표 사업장 노드 (없으면 LocalBusiness/Organization, 그것도 없으면 null) */
function findBusinessNode(page: ParsedPage, industry: Industry) {
  const specific = page.jsonLd.find((n) => ldTypes(n).some((t) => BUSINESS_TYPES[industry].includes(t)));
  if (specific) return { node: specific, specific: true };
  const generic = page.jsonLd.find((n) => ldTypes(n).some((t) => GENERIC_BUSINESS.includes(t)));
  return generic ? { node: generic, specific: false } : null;
}

const PHONE_RE = /(0\d{1,2}[-.\s)]\d{3,4}[-.\s]\d{4}|1[5-9]\d{2}-\d{4})/;
const ADDRESS_RE = /(서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주)[^\n]{0,40}?(로|길)\s*\d+/;
const HOURS_RE = /([01]?\d|2[0-4])\s*:\s*[0-5]\d\s*[~\-–—]\s*([01]?\d|2[0-4])\s*:\s*[0-5]\d/;
const PRICE_RE = /\d{1,3}(,\d{3})+\s*원|\d{4,6}\s*원|₩\s?\d{1,3}(,\d{3})+/;
const BIZ_NO_RE = /\d{3}-\d{2}-\d{5}/;

function check(
  category: CheckCategory,
  id: string,
  title: string,
  weight: 1 | 2 | 3,
  status: CheckResult['status'],
  detail: string,
  fix?: string,
  evidence?: string[],
): CheckResult {
  return { id, category, title, weight, status, detail, fix: status === 'PASS' ? undefined : fix, evidence };
}

export function runChecks(input: AuditInput): CheckResult[] {
  const { industry } = input;
  const html = input.page.body ?? '';
  const page = parseHtml(html);
  const text = page.text;
  const finalUrl = input.page.finalUrl ?? input.url;
  const out: CheckResult[] = [];
  const isHospital = industry === 'HOSPITAL';
  const hoursWord = isHospital ? '진료시간' : '영업시간';

  // ── ACCESS ─────────────────────────────────────────
  out.push(
    check('ACCESS', 'reachable', '페이지 응답', 3, input.page.ok ? 'PASS' : 'FAIL',
      input.page.ok ? `정상 응답 (HTTP ${input.page.status}).` : `페이지를 열 수 없습니다 (${input.page.error ?? `HTTP ${input.page.status}`}).`,
      '서버·도메인 설정을 점검해 AI와 검색엔진이 페이지를 받을 수 있게 합니다.'),
  );

  if (!input.robotsTxt.ok) {
    out.push(check('ACCESS', 'robots-ai', 'AI 크롤러 허용 (robots.txt)', 3, 'PASS',
      'robots.txt가 없어 모든 크롤러가 허용된 상태입니다.'));
  } else {
    const blocked = blockedCrawlersFromRobotsTxt(input.robotsTxt.body ?? '');
    out.push(check('ACCESS', 'robots-ai', 'AI 크롤러 허용 (robots.txt)', 3, blocked.length === 0 ? 'PASS' : 'FAIL',
      blocked.length === 0 ? '주요 AI·검색 크롤러가 모두 허용되어 있습니다.' : `${blocked.length}개 크롤러가 사이트 전체에서 막혀 있습니다.`,
      'robots.txt를 고쳐 ChatGPT·Gemini·Claude·Perplexity·네이버 크롤러가 들어올 수 있게 합니다.', blocked));
  }

  const len = text.length;
  out.push(check('ACCESS', 'server-text', '자바스크립트 없이 보이는 본문', 3,
    len >= 500 ? 'PASS' : len >= 150 ? 'WARN' : 'FAIL',
    `AI 크롤러가 받는 원문에 본문 글자가 ${len.toLocaleString('ko-KR')}자 있습니다.${len < 150 ? ' 화면을 자바스크립트로만 그리는 사이트라 AI가 내용을 거의 읽지 못할 수 있습니다.' : ''}`,
    '핵심 정보(소개·위치·시간·메뉴/진료과목)를 HTML 본문에 직접 넣어 AI가 바로 읽게 합니다.'));

  const sitemapOk = input.sitemap.ok && /<(urlset|sitemapindex)\b/i.test(input.sitemap.body ?? '');
  out.push(check('ACCESS', 'sitemap', '사이트맵 (sitemap.xml)', 1, sitemapOk ? 'PASS' : 'FAIL',
    sitemapOk ? 'sitemap.xml이 있습니다.' : '/sitemap.xml을 찾지 못했습니다.',
    'sitemap.xml을 만들고 Google Search Console·네이버 서치어드바이저에 제출합니다.'));

  out.push(check('ACCESS', 'https', '보안 연결 (HTTPS)', 1, finalUrl.startsWith('https://') ? 'PASS' : 'FAIL',
    finalUrl.startsWith('https://') ? 'HTTPS로 연결됩니다.' : 'HTTPS가 아닙니다.',
    'HTTPS 인증서를 적용하고 http 주소를 https로 넘깁니다.'));

  const llmsOk = input.llmsTxt.ok && (input.llmsTxt.body ?? '').trim().length > 0 && !/<html/i.test(input.llmsTxt.body ?? '');
  out.push(check('ACCESS', 'llms-txt', 'AI용 요약 파일 (llms.txt)', 1, llmsOk ? 'PASS' : 'WARN',
    llmsOk ? '/llms.txt가 있습니다.' : '/llms.txt가 없습니다. (효과가 검증된 표준은 아니므로 감점은 작게 둡니다.)',
    '사이트 핵심 정보를 요약한 /llms.txt를 추가합니다.'));

  // ── STRUCTURED ────────────────────────────────────
  out.push(check('STRUCTURED', 'jsonld', '구조화 데이터 (JSON-LD)', 2, page.jsonLd.length > 0 ? 'PASS' : 'FAIL',
    page.jsonLd.length > 0 ? `JSON-LD ${page.jsonLd.length}개 (${[...new Set(page.jsonLd.flatMap(ldTypes))].join(', ')}).` : '구조화 데이터가 없습니다.',
    'Schema.org JSON-LD로 상호·주소·전화·시간을 기계가 읽는 형식으로 넣습니다.'));

  const biz = findBusinessNode(page, industry);
  const typeHint = BUSINESS_TYPES[industry][0];
  out.push(check('STRUCTURED', 'business-type', '업종 맞춤 스키마', 3, biz?.specific ? 'PASS' : biz ? 'WARN' : 'FAIL',
    biz?.specific ? `업종 스키마(${ldTypes(biz.node).join(', ')})가 있습니다.` : biz ? `일반 스키마(${ldTypes(biz.node).join(', ')})만 있습니다.` : '사업장 스키마가 없습니다.',
    `${typeHint} 같은 업종 전용 스키마로 바꿔 AI가 업종을 정확히 분류하게 합니다.`));

  const node = biz?.node;
  out.push(check('STRUCTURED', 'schema-address', '스키마 주소·전화', 2, node?.address && node?.telephone ? 'PASS' : node?.address || node?.telephone ? 'WARN' : 'FAIL',
    node ? `주소 ${node.address ? '있음' : '없음'} · 전화 ${node.telephone ? '있음' : '없음'}` : '사업장 스키마가 없어 확인할 수 없습니다.',
    '스키마에 address·telephone·geo(좌표)를 채웁니다.'));

  const hasHoursLd = page.jsonLd.some((n) => n.openingHoursSpecification || n.openingHours);
  out.push(check('STRUCTURED', 'schema-hours', `스키마 ${hoursWord}`, 2, hasHoursLd ? 'PASS' : 'FAIL',
    hasHoursLd ? `스키마에 ${hoursWord}이 있습니다.` : `스키마에 ${hoursWord}이 없습니다. AI가 ${hoursWord}을 틀리게 답하는 가장 흔한 원인입니다.`,
    `openingHoursSpecification으로 요일별 ${hoursWord}을 넣습니다.`));

  const hasFaqLd = page.jsonLd.some((n) => ldTypes(n).includes('FAQPage'));
  out.push(check('STRUCTURED', 'schema-faq', 'FAQ 스키마', 2, hasFaqLd ? 'PASS' : 'FAIL',
    hasFaqLd ? 'FAQPage 스키마가 있습니다.' : 'FAQPage 스키마가 없습니다.',
    '자주 묻는 질문을 FAQPage 스키마로 표시해 AI가 질문-답 단위로 가져가게 합니다.'));

  out.push(check('STRUCTURED', 'jsonld-valid', '구조화 데이터 문법', 1, page.jsonLdErrors === 0 ? 'PASS' : 'FAIL',
    page.jsonLdErrors === 0 ? '문법 오류가 없습니다.' : `JSON-LD ${page.jsonLdErrors}개가 문법 오류로 읽히지 않습니다.`,
    '깨진 JSON-LD를 고칩니다.'));

  // ── ESSENTIALS ────────────────────────────────────
  const phone = text.match(PHONE_RE)?.[0] ?? (/href=["']tel:/i.test(html) ? 'tel: 링크' : null);
  out.push(check('ESSENTIALS', 'phone', '전화번호', 3, phone ? 'PASS' : 'FAIL',
    phone ? `본문에서 찾음: ${phone}` : '본문에서 전화번호를 찾지 못했습니다.',
    '대표 전화번호를 본문 텍스트로 넣습니다 (이미지 속 글자는 AI가 읽지 못합니다).'));

  const addr = text.match(ADDRESS_RE)?.[0];
  out.push(check('ESSENTIALS', 'address', '도로명 주소', 3, addr ? 'PASS' : 'FAIL',
    addr ? `본문에서 찾음: ${addr}` : '본문에서 도로명 주소를 찾지 못했습니다.',
    '도로명 주소를 본문 텍스트로 넣고, 지도·스키마 주소와 글자 하나까지 맞춥니다.'));

  const hours = text.match(HOURS_RE)?.[0];
  out.push(check('ESSENTIALS', 'hours', `${hoursWord} 본문 표기`, 3, hours ? 'PASS' : 'FAIL',
    hours ? `본문에서 찾음: ${hours}` : `본문에서 ${hoursWord}(예: 09:00~18:00)을 찾지 못했습니다.`,
    `${hoursWord}·휴무일을 본문에 표로 넣고 네이버·구글 지도와 일치시킵니다.`));

  if (isHospital) {
    const dept = /(진료\s*과목|진료\s*분야|클리닉|전문의|원장)/.exec(text)?.[0];
    out.push(check('ESSENTIALS', 'industry-info', '진료과목·의료진 정보', 2, dept ? 'PASS' : 'FAIL',
      dept ? `관련 표현을 찾음: ${dept}` : '진료과목이나 의료진(전문의·원장) 정보를 본문에서 찾지 못했습니다.',
      '진료과목·의료진 약력을 본문 텍스트로 정리합니다 (AI가 "어떤 병원인가"를 판단하는 핵심).'));
  } else {
    const price = text.match(PRICE_RE)?.[0];
    out.push(check('ESSENTIALS', 'industry-info', industry === 'CAFE' ? '메뉴·가격' : '상품·가격', 2, price ? 'PASS' : 'FAIL',
      price ? `가격 표기를 찾음: ${price}` : '본문에서 가격 표기를 찾지 못했습니다.',
      '대표 메뉴와 가격을 텍스트 표로 넣습니다 (메뉴판 사진만으로는 AI가 읽지 못합니다).'));
  }

  // ── ANSWERABLE ────────────────────────────────────
  const tl = page.title?.length ?? 0;
  out.push(check('ANSWERABLE', 'title', '페이지 제목', 2, tl >= 10 && tl <= 60 ? 'PASS' : tl > 0 ? 'WARN' : 'FAIL',
    page.title ? `"${page.title}" (${tl}자)` : '제목(title)이 없습니다.',
    '제목에 상호·지역·업종을 담습니다 (예: "○○동 ○○카페 — 상호명").', page.title ? [page.title] : undefined));

  const dl = page.metaDescription?.length ?? 0;
  out.push(check('ANSWERABLE', 'description', '페이지 설명 (meta description)', 2, dl >= 50 && dl <= 160 ? 'PASS' : dl > 0 ? 'WARN' : 'FAIL',
    page.metaDescription ? `${dl}자` : '설명문이 없습니다.',
    '50~160자 설명문에 위치·대표 서비스·시간을 한 문장으로 담습니다.', page.metaDescription ? [page.metaDescription] : undefined));

  out.push(check('ANSWERABLE', 'h1', '대표 제목 (H1)', 1, page.h1.length >= 1 ? 'PASS' : 'FAIL',
    page.h1.length ? `H1 ${page.h1.length}개: ${page.h1[0].slice(0, 40)}` : 'H1 제목이 없습니다.',
    '페이지마다 상호·주제를 담은 H1을 하나 둡니다.'));

  const qCount = page.headings.filter((h) => /\?$|？$/.test(h.trim())).length + (text.match(/(^|\s)Q[.:]\s/g)?.length ?? 0);
  const hasFaqText = hasFaqLd || qCount >= 3 || /자주\s*묻는\s*질문|FAQ/i.test(text);
  out.push(check('ANSWERABLE', 'faq', '질문-답 형식 콘텐츠', 3, hasFaqText ? 'PASS' : qCount > 0 ? 'WARN' : 'FAIL',
    hasFaqText ? '질문과 답 형식의 콘텐츠가 있습니다.' : '손님이 AI에게 물을 만한 질문에 답하는 문단이 없습니다.',
    `"${isHospital ? '야간 진료 하나요? 주차 되나요? 예약은 어떻게 하나요?' : '주차 되나요? 단체석 있나요? 대표 메뉴는?'}" 같은 질문 8~20개에 답하는 FAQ를 만듭니다.`));

  out.push(check('ANSWERABLE', 'headings', '소제목 구조', 1, page.headings.length >= 4 ? 'PASS' : page.headings.length >= 2 ? 'WARN' : 'FAIL',
    `H1~H3 소제목 ${page.headings.length}개.`,
    '위치·시간·메뉴(진료)·FAQ처럼 주제별 소제목으로 나눕니다.'));

  out.push(check('ANSWERABLE', 'lang', '언어 표시', 1, page.lang ? 'PASS' : 'FAIL',
    page.lang ? `lang="${page.lang}"` : '<html lang> 표시가 없습니다.', '<html lang="ko">를 지정합니다.'));

  const altRatio = page.imageCount === 0 ? 1 : page.imagesWithAlt / page.imageCount;
  out.push(check('ANSWERABLE', 'image-alt', '이미지 설명 (alt)', 1, altRatio >= 0.8 ? 'PASS' : altRatio >= 0.4 ? 'WARN' : 'FAIL',
    page.imageCount === 0 ? '본문 이미지가 없습니다.' : `이미지 ${page.imageCount}개 중 ${page.imagesWithAlt}개에 설명이 있습니다.`,
    '사진마다 "무엇이 찍혔는지" 설명(alt)을 붙입니다.'));

  // ── TRUST ─────────────────────────────────────────
  const ad = scanAdLaw(text, industry);
  out.push(check('TRUST', 'ad-law', isHospital ? '의료광고 주의 표현' : '과장 광고 주의 표현', 3, ad.length === 0 ? 'PASS' : 'WARN',
    ad.length === 0 ? '주의가 필요한 표현을 찾지 못했습니다. (자동 검사이므로 법률 검토를 대신하지 않습니다.)' :
      `법률 검토가 필요한 표현 ${ad.reduce((s, f) => s + f.count, 0)}건: ${ad.map((f) => f.label).join(', ')}`,
    isHospital ? '문제 소지가 있는 문구를 사실 중심 문장으로 바꾸는 안을 드립니다. 최종 판단은 의료광고 심의·법률 전문가 검토를 거칩니다.'
      : '근거 없는 최상급 표현을 구체적 사실(연도·재료·방식)로 바꾸는 안을 드립니다.',
    ad.flatMap((f) => f.snippets.map((s) => `[${f.label}] ${s}`))));

  out.push(check('TRUST', 'canonical', '대표 주소 지정 (canonical)', 1, page.canonical ? 'PASS' : 'WARN',
    page.canonical ? `canonical: ${page.canonical}` : 'canonical이 없습니다. 같은 내용이 여러 주소로 나뉘어 평가될 수 있습니다.',
    '페이지마다 대표 주소(canonical)를 지정합니다.'));

  const bizNo = text.match(BIZ_NO_RE)?.[0];
  out.push(check('TRUST', 'business-info', '사업자 정보 표기', 2, bizNo ? 'PASS' : /대표자?\s*[:：]/.test(text) ? 'WARN' : 'FAIL',
    bizNo ? `사업자등록번호 표기를 찾음.` : '사업자등록번호를 찾지 못했습니다.',
    '하단에 상호·대표자·사업자등록번호·주소를 넣어 실재하는 사업장임을 보여 줍니다.'));

  return out;
}

const STATUS_SCORE = { PASS: 1, WARN: 0.5, FAIL: 0 } as const;

export function scoreChecks(checks: CheckResult[]): { total: number; categories: CategoryScore[] } {
  const categories = (Object.keys(CATEGORY_META) as CheckCategory[]).map((category) => {
    const list = checks.filter((c) => c.category === category);
    const max = list.reduce((s, c) => s + c.weight, 0);
    const got = list.reduce((s, c) => s + c.weight * STATUS_SCORE[c.status], 0);
    const { label, weight } = CATEGORY_META[category];
    return { category, label, weight, score: max === 0 ? 0 : Math.round((got / max) * weight * 10) / 10 };
  });
  return { total: Math.round(categories.reduce((s, c) => s + c.score, 0)), categories };
}

export function buildReport(input: AuditInput, auditedAt = new Date().toISOString()): AuditReport {
  const base = {
    url: input.url,
    finalUrl: input.page.finalUrl ?? input.url,
    industry: input.industry,
    auditedAt,
  };
  if (!input.page.ok || !input.page.body) {
    return {
      ...base,
      reachable: false,
      totalScore: null,
      categories: [],
      checks: runChecks(input).filter((c) => c.id === 'reachable'),
      siteName: null,
    };
  }
  const checks = runChecks(input);
  const { total, categories } = scoreChecks(checks);
  const page = parseHtml(input.page.body);
  return { ...base, reachable: true, totalScore: total, categories, checks, siteName: page.title };
}
