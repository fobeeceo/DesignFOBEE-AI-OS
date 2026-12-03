/**
 * 진단 실행 (네트워크 포함) — 페이지와 robots.txt·sitemap.xml·llms.txt를 함께 가져와 보고서를 만든다.
 * 판단 로직은 checks.ts(순수 함수)에 있다.
 */
import { safeFetch } from './safeFetch';
import { buildReport } from './checks';
import { buildProposal } from './proposal';
import type { AuditReport, Industry } from './types';

export function normalizeUrl(raw: string): string {
  const s = raw.trim();
  return /^https?:\/\//i.test(s) ? s : `https://${s}`;
}

export async function auditSite(rawUrl: string, industry: Industry): Promise<{ report: AuditReport; proposal: string }> {
  const url = normalizeUrl(rawUrl);
  const page = await safeFetch(url);
  const origin = new URL(page.finalUrl ?? url).origin;
  const [robotsTxt, sitemap, llmsTxt] = await Promise.all([
    safeFetch(`${origin}/robots.txt`),
    safeFetch(`${origin}/sitemap.xml`),
    safeFetch(`${origin}/llms.txt`),
  ]);
  const report = buildReport({ url, industry, page, robotsTxt, sitemap, llmsTxt });
  return { report, proposal: buildProposal(report) };
}
