/**
 * 광고 규제 위험 표현 찾기 — "위반이다"가 아니라 "법률 검토가 필요한 문구"를 표시한다.
 * 우리는 법률 자문을 하지 않는다. 고객에게는 항상 "검토 필요"로만 전달한다.
 *
 * 병원: 의료법 제56조(의료광고 금지 사항), 제27조 제3항(환자 유인)
 * 카페·일반: 표시·광고의 공정화에 관한 법률 — 근거 없는 최상급·비교 표현
 */
import type { Industry } from './types';

export interface AdLawRule {
  id: string;
  label: string;
  basis: string;
  pattern: RegExp;
}

const SUPERLATIVE: AdLawRule = {
  id: 'superlative',
  label: '최상급·비교 표현',
  basis: '근거 자료 없이 쓰면 부당 광고가 될 수 있음 (의료기관은 의료법 제56조 제2항)',
  pattern: /(최고의?|(국내|세계|업계|지역|한국|아시아)\s*최초|유일(한|무이)|최상의?|업계\s*1위|넘버\s*원|No\.?\s*1|가장\s*(잘|많이|좋은|유명))/gi,
};

const HOSPITAL_RULES: AdLawRule[] = [
  {
    id: 'testimonial',
    label: '치료 경험담·후기',
    basis: '의료법 제56조 제2항 제2호 — 치료 경험담 광고 금지',
    pattern: /((치료|시술|수술|진료)\s*(후기|경험담|체험기)|리얼\s*후기|환자\s*후기)/g,
  },
  {
    id: 'before-after',
    label: '치료 전후 비교',
    basis: '의료법 시행령 제23조 — 전후 비교 사진 등으로 효과를 오인하게 하는 광고 제한',
    pattern: /(전\s*[·\/&]\s*후\s*(사진|비교)|before\s*[&\/]?\s*after|비포\s*(&|앤)?\s*애프터)/gi,
  },
  {
    id: 'guarantee',
    label: '효과 보장·부작용 부정',
    basis: '의료법 제56조 제2항 — 거짓·과장 광고, 부작용 등 중요 정보 누락 금지',
    pattern: /(100\s*%\s*(만족|효과|성공)|완치|부작용\s*(이\s*)?(없|zero|제로)|통증\s*(이\s*)?(없는|없이|제로)|효과\s*보장|확실한\s*효과)/gi,
  },
  {
    id: 'inducement',
    label: '할인·이벤트로 환자 유인',
    basis: '의료법 제27조 제3항 — 비급여 진료비 할인 등으로 환자 유인 금지',
    pattern: /(\d{1,2}\s*%\s*할인|이벤트\s*가(격)?|특가|선착순|무료\s*시술)/g,
  },
  SUPERLATIVE,
];

export function rulesFor(industry: Industry): AdLawRule[] {
  return industry === 'HOSPITAL' ? HOSPITAL_RULES : [SUPERLATIVE];
}

export interface AdLawFinding {
  ruleId: string;
  label: string;
  basis: string;
  /** 발견 문구 앞뒤를 조금 붙인 발췌 (최대 3개) */
  snippets: string[];
  count: number;
}

export function scanAdLaw(text: string, industry: Industry): AdLawFinding[] {
  const findings: AdLawFinding[] = [];
  for (const rule of rulesFor(industry)) {
    const matches = [...text.matchAll(new RegExp(rule.pattern.source, rule.pattern.flags))];
    if (matches.length === 0) continue;
    findings.push({
      ruleId: rule.id,
      label: rule.label,
      basis: rule.basis,
      count: matches.length,
      snippets: matches.slice(0, 3).map((m) => {
        const i = m.index ?? 0;
        return `…${text.slice(Math.max(0, i - 20), i + m[0].length + 20).trim()}…`;
      }),
    });
  }
  return findings;
}
