/**
 * 외부 사업자 사이트 AI 검색 준비도 진단 → 제안서 초안 생성 (CLI)
 *
 * 사용:
 *   npx tsx scripts/geo-audit.ts <사이트 주소> [HOSPITAL|CAFE|GENERAL]
 *   클라우드 세션: NODE_USE_ENV_PROXY=1 npx tsx scripts/geo-audit.ts https://example.com CAFE
 *
 * 결과: data/geo-audit/<도메인>-<날짜>.json, .md  (data/는 gitignore — 고객 자료는 커밋하지 않는다)
 * 비용: 없음 (AI API를 호출하지 않는다. 사이트 HTML만 읽는다)
 */
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { auditSite } from '../lib/geo-audit/audit';
import type { Industry } from '../lib/geo-audit/types';

async function main() {
  const [url, industryArg = 'GENERAL'] = process.argv.slice(2);
  if (!url) {
    console.error('사용법: npx tsx scripts/geo-audit.ts <사이트 주소> [HOSPITAL|CAFE|GENERAL]');
    process.exit(1);
  }
  const industry = industryArg.toUpperCase() as Industry;
  if (!['HOSPITAL', 'CAFE', 'GENERAL'].includes(industry)) {
    console.error(`업종은 HOSPITAL, CAFE, GENERAL 중 하나여야 합니다: ${industryArg}`);
    process.exit(1);
  }

  const { report, proposal } = await auditSite(url, industry);
  const u = new URL(report.finalUrl);
  const slug = `${u.hostname.replace(/^www\./, '')}${u.pathname}`.replace(/[^a-z0-9.]+/gi, '_').replace(/_+$/, '');
  const dir = join(process.cwd(), 'data', 'geo-audit');
  mkdirSync(dir, { recursive: true });
  const base = join(dir, `${slug}-${report.auditedAt.slice(0, 10)}`);
  writeFileSync(`${base}.json`, JSON.stringify(report, null, 2));
  writeFileSync(`${base}.md`, proposal);

  console.log(`\n${report.finalUrl} (${industry})`);
  console.log(report.reachable ? `AI 검색 준비도: ${report.totalScore} / 100` : '페이지를 열 수 없어 점수를 내지 않음');
  for (const c of report.categories) console.log(`  ${c.label.padEnd(8)} ${c.score} / ${c.weight}`);
  for (const c of report.checks.filter((x) => x.status !== 'PASS')) console.log(`  [${c.status}] ${c.title} — ${c.detail}`);
  console.log(`\n저장: ${base}.json / .md`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
