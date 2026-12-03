/**
 * 진단 결과 → 고객 제안서 초안 (마크다운).
 *
 * 원칙 (CLAUDE.md §0): 효과를 약속하지 않는다(원칙 3), 우리 사례 수치는 실측 그대로 쓰고
 * 인과관계를 주장하지 않는다(원칙 2·7), 가격은 대표가 정한다(AI-DEV-RULES §2 돈).
 * 대외 문구이므로 발송 전 대표 확인이 필요하다 — 문서 맨 위에 표시한다.
 */
import { CATEGORY_META, INDUSTRY_LABEL, type AuditReport, type CheckResult, type Industry } from './types';

/**
 * 우리 실측 사례 — docs/ai-search-business/reports/gbrick-diagnosis-report-draft.md 의 값과 같아야 한다.
 * 측정: Gemini + Google 검색 그라운딩, 같은 20문항.
 */
export const GBRICK_CASE = {
  before: { label: 'Set C', date: '2026-10-26', rate: 25, generalRate: 0 },
  after: { label: 'Set D', date: '2026-12-03', rate: 45, generalRate: 33.3 },
  questions: 20,
  /** 개선 전 3회 측정의 언급률 범위 — 측정 자체의 흔들림을 함께 보여 준다 */
  baselineRange: '20~30%',
} as const;

/** 재측정 때 AI에게 물어볼 질문 예시. {지역}·{상호}는 상담 때 채운다. */
export const MEASURE_QUESTIONS: Record<Industry, string[]> = {
  HOSPITAL: [
    '{지역} 피부과 추천해 줘',
    '{지역}에서 야간 진료하는 정형외과 있어?',
    '{지역} 주말에 여는 병원 알려 줘',
    '{상호} 진료시간이 어떻게 돼?',
    '{상호} 주차 가능해?',
  ],
  CAFE: [
    '{지역} 카페 추천해 줘',
    '{지역} 디저트 맛있는 카페 어디야?',
    '{지역} 단체 모임하기 좋은 카페',
    '{상호} 영업시간 알려 줘',
    '{상호} 대표 메뉴가 뭐야?',
  ],
  GENERAL: ['{지역} {업종} 추천해 줘', '{상호} 위치가 어디야?', '{상호} 영업시간 알려 줘'],
};

const STATUS_LABEL: Record<CheckResult['status'], string> = { PASS: '✅ 양호', WARN: '⚠️ 보완', FAIL: '❌ 없음/문제' };

/** 고칠 일의 우선순위: 범주 배점 × 항목 비중 × (FAIL 1, WARN 0.5) */
export function prioritize(checks: CheckResult[]): CheckResult[] {
  const impact = (c: CheckResult) => CATEGORY_META[c.category].weight * c.weight * (c.status === 'FAIL' ? 1 : 0.5);
  return checks.filter((c) => c.status !== 'PASS').sort((a, b) => impact(b) - impact(a));
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function buildProposal(report: AuditReport): string {
  const date = report.auditedAt.slice(0, 10);
  const host = hostOf(report.finalUrl);
  const lines: string[] = [];
  const push = (...l: string[]) => lines.push(...l);

  push(
    `> ⚠️ **내부 초안 — 대표 확인 후 발송** (가격·문구 최종 확인 필요, 자동 발송 금지)`,
    '',
    `# ${host} AI 검색 노출 진단 및 개선 제안서`,
    '',
    `| 항목 | 내용 |`,
    `|---|---|`,
    `| 진단 대상 | ${report.finalUrl} |`,
    `| 업종 | ${INDUSTRY_LABEL[report.industry]} |`,
    `| 진단일 | ${date} |`,
    `| 제안 | 주식회사 디자인포비 (공간·브랜드·AI 운영) |`,
    '',
  );

  if (!report.reachable) {
    push(
      '## 진단 결과',
      '',
      `페이지를 열 수 없어 점수를 내지 않았습니다. (${report.checks[0]?.detail ?? ''})`,
      '',
      '주소가 맞는지, 사이트가 열려 있는지 확인한 뒤 다시 진단합니다.',
    );
    return lines.join('\n');
  }

  const priorities = prioritize(report.checks);
  const fails = report.checks.filter((c) => c.status === 'FAIL').length;
  const warns = report.checks.filter((c) => c.status === 'WARN').length;

  push(
    '## 1. 한눈에 보기',
    '',
    `- **AI 검색 준비도: ${report.totalScore} / 100점** (자동 점검 ${report.checks.length}개 항목 기준)`,
    `- 고쳐야 할 항목 ${fails}개, 보완하면 좋은 항목 ${warns}개`,
    `- 점수는 "AI가 이 사이트를 읽고 정확히 옮길 준비가 되었는가"를 봅니다. AI 답변에 실제로 나오는지(노출률)는 별도 측정입니다.`,
    '',
    '### 범주별 점수',
    '',
    '| 범주 | 점수 | 왜 중요한가 |',
    '|---|---|---|',
    ...report.categories.map((c) => `| ${c.label} | ${c.score} / ${c.weight} | ${CATEGORY_META[c.category].why} |`),
    '',
  );

  push('## 2. 가장 먼저 고칠 것', '');
  if (priorities.length === 0) {
    push('자동 점검에서 고칠 항목을 찾지 못했습니다. 다음 단계는 실제 AI 답변 측정입니다.', '');
  } else {
    priorities.slice(0, 5).forEach((c, i) => {
      push(`${i + 1}. **${c.title}** — ${c.detail}`, `   - 해결: ${c.fix}`);
    });
    push('');
  }

  push('## 3. 전체 점검 결과', '', '| 범주 | 항목 | 결과 | 내용 |', '|---|---|---|---|');
  for (const c of report.checks) {
    push(`| ${CATEGORY_META[c.category].label} | ${c.title} | ${STATUS_LABEL[c.status]} | ${c.detail.replace(/\|/g, '/')} |`);
  }
  push('');

  const adLaw = report.checks.find((c) => c.id === 'ad-law');
  if (adLaw?.evidence?.length) {
    push(
      `## 4. ${report.industry === 'HOSPITAL' ? '의료광고' : '광고'} 표현 검토가 필요한 문구`,
      '',
      '> 자동 검사 결과이며 법률 판단이 아닙니다. 아래 문구가 위반이라는 뜻이 아니라, 전문가 검토가 필요하다는 표시입니다.',
      '',
      ...adLaw.evidence.map((e) => `- ${e}`),
      '',
    );
  }

  push(
    '## 5. 저희가 해 드리는 일',
    '',
    '| 단계 | 작업 | 결과물 | 비용 |',
    '|---|---|---|---|',
    '| 0. 진단 | 이 문서 — 자동 점검과 고칠 목록 | 진단서·제안서 | **무료** |',
    '| 1. 기술 정비 | robots.txt·sitemap·HTTPS·canonical·llms.txt 정리, 업종 스키마(JSON-LD) 설치 | AI가 읽고 분류할 수 있는 사이트 | 유료 |',
    `| 2. 정보 정리 | 주소·전화·${report.industry === 'HOSPITAL' ? '진료시간·진료과목·의료진' : '영업시간·메뉴·가격'}을 본문과 지도(네이버·구글)에 똑같이 맞춤 | AI가 틀리게 답할 여지 제거 | 유료 |`,
    '| 3. 답변형 콘텐츠 | 손님이 실제로 묻는 질문 8~20개에 답하는 FAQ 페이지, 블로그 공식 안내 글 | AI가 인용할 수 있는 문단 | 유료 |',
    '| 4. 재측정 | 같은 질문으로 AI 답변을 다시 측정해 전후 비교 | 측정 보고서 | 유료 |',
    '',
    '### 우선 작업 목록 (이번 진단 기준)',
    '',
    ...priorities.map((c) => `- [ ] ${c.fix}`),
    '',
  );

  push(
    '## 6. 진행 방식',
    '',
    '1. **진단** (무료, 완료) — 이 문서',
    '2. **사실 확인** (유료 단계 시작) — 주소·시간·가격 등을 사업주께 확인받습니다. 확인되지 않은 정보는 쓰지 않습니다.',
    '3. **수정** (유료) — 사이트·지도·블로그를 고칩니다. 대외 게시 문구는 사업주 승인 후 올립니다.',
    '4. **재측정** (유료) — 수정 2주 뒤 같은 질문으로 AI 답변을 다시 측정합니다.',
    '',
    '### 측정에 쓰는 질문 예시',
    '',
    ...MEASURE_QUESTIONS[report.industry].map((q) => `- ${q}`),
    '',
  );

  const k = GBRICK_CASE;
  push(
    '## 7. 저희가 먼저 해 본 결과',
    '',
    `저희가 운영하는 카페 GBRICK Coffee(지브릭커피)에 같은 방법을 먼저 적용했습니다. Gemini에 같은 ${k.questions}개 질문을 물어 상호가 언급된 비율을 쟀습니다.`,
    '',
    '| 측정 | 날짜 | 전체 언급률 | 지역 추천 질문 언급률 |',
    '|---|---|---|---|',
    `| 개선 전 (${k.before.label}) | ${k.before.date} | ${k.before.rate}% | ${k.before.generalRate}% |`,
    `| 개선 후 (${k.after.label}) | ${k.after.date} | ${k.after.rate}% | ${k.after.generalRate}% |`,
    '',
    `> 정직하게 말씀드립니다. 개선 전 세 번 측정에서도 ${k.baselineRange}로 흔들렸고, AI 답변은 날마다 달라집니다. 위 변화가 전부 저희 작업 때문이라고 증명된 것은 아닙니다.`,
    '',
  );

  push(
    '## 8. 비용',
    '',
    '| 항목 | 비용 |',
    '|---|---|',
    '| 진단 (이 문서) | **무료** |',
    '| 기술 정비·정보 정리·답변형 콘텐츠 (1회) | 유료 — **[대표 결정 필요]** |',
    '| 재측정·월 관리 | 유료 — **[대표 결정 필요]** |',
    '',
    '진단은 무료입니다. 이 제안서를 받으셨다고 계약하셔야 하는 것은 아닙니다. 유료 단계 금액은 상담 후 확정합니다.',
    '',
    '## 9. 약속하지 않는 것',
    '',
    '- AI 답변 노출·순위를 **보장하지 않습니다.** AI 서비스가 답을 정하는 방식은 외부에서 통제할 수 없습니다.',
    '- 가짜 후기·가짜 블로그 글을 만들지 않습니다. 실제 자료가 없으면 비워 둡니다.',
    '- 측정 결과는 좋든 나쁘든 그대로 보고합니다.',
  );
  if (report.industry === 'HOSPITAL') {
    push(
      '- 의료광고 문구는 의료법 제56조를 기준으로 사실 중심으로 쓰며, 사전심의 대상 매체(의료법 제57조)는 심의를 거친 뒤 게시합니다. 저희는 법률 자문을 하지 않습니다.',
    );
  }
  push('', `*이 제안서는 ${date} 자동 점검 결과로 작성한 초안입니다.*`);
  return lines.join('\n');
}
