import { NextRequest, NextResponse } from 'next/server';
import { AdminAuthError } from '@/lib/auth/requireAdmin';
import { requireServiceOrAdmin } from '@/lib/auth/requireServiceOrAdmin';
import { auditSite } from '@/lib/geo-audit/audit';
import type { Industry } from '@/lib/geo-audit/types';

export const dynamic = 'force-dynamic';
// 4개 주소 × 최대 10초 (robots·sitemap·llms는 병렬)
export const maxDuration = 60;

const INDUSTRIES: Industry[] = ['HOSPITAL', 'CAFE', 'GENERAL'];

/**
 * POST /api/hq/geo-audit
 * body: { url: string, industry: 'HOSPITAL' | 'CAFE' | 'GENERAL' }
 *
 * 외부 사업자 사이트의 AI 검색 준비도를 진단하고 제안서 초안을 돌려준다.
 * - 관리자 세션 또는 서비스 토큰 필요 (서버가 임의 주소로 요청을 보내므로 공개하지 않는다)
 * - AI API 비용 없음. 결과는 저장하지 않는다 (고객 자료 보관은 대표 결정 후)
 */
export async function POST(req: NextRequest) {
  try {
    await requireServiceOrAdmin(req);
    const body = (await req.json().catch(() => ({}))) as { url?: unknown; industry?: unknown };
    const url = typeof body.url === 'string' ? body.url.trim() : '';
    const industry = INDUSTRIES.find((i) => i === body.industry) ?? 'GENERAL';
    if (!url || url.length > 2000) {
      return NextResponse.json({ ok: false, error: '사이트 주소를 입력해 주세요.' }, { status: 400 });
    }
    const data = await auditSite(url, industry);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    if (error instanceof AdminAuthError) {
      const status = error.code === 'NOT_LOGGED_IN' ? 401 : 403;
      return NextResponse.json({ ok: false, error: error.message }, { status });
    }
    const msg = error instanceof Error ? error.message : '알 수 없는 오류';
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
