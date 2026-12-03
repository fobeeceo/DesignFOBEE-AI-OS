import type { Metadata } from 'next';
import { AuditForm } from '@/components/geo-audit/AuditForm';
import { CATEGORY_META } from '@/lib/geo-audit/types';

export const metadata: Metadata = {
  title: '고객 AI 진단 — AI Headquarters',
  robots: { index: false, follow: false },
};

/** 외부 사업자(병원·카페) 사이트 AI 검색 준비도 진단 → 제안서 초안 */
export default function GeoAuditPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold">🩺 고객 AI 검색 진단</h1>
        <p className="mt-1 text-[15px] text-muted-foreground">
          사이트 주소를 넣으면 AI(ChatGPT·Gemini·네이버)가 그 사이트를 읽고 정확히 옮길 준비가 되었는지 점검하고,
          고칠 목록과 제안서 초안을 만듭니다. AI API 비용은 들지 않습니다.
        </p>
      </div>

      <div className="rounded-2xl border border-dashed p-4 text-[15px]">
        <p className="font-semibold">점검 범주 (100점)</p>
        <ul className="mt-2 grid gap-1 sm:grid-cols-2">
          {Object.values(CATEGORY_META).map((m) => (
            <li key={m.label}>
              <b>{m.label} {m.weight}점</b> — {m.why}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted-foreground">
          이 점수는 &quot;준비도&quot;입니다. AI 답변에 실제로 나오는지(노출률)는 /hq/ai-search 측정으로 따로 확인합니다.
        </p>
      </div>

      <AuditForm />
    </div>
  );
}
