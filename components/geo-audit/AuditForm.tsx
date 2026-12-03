'use client';

import { useState } from 'react';
import type { AuditReport, Industry } from '@/lib/geo-audit/types';

const STATUS_STYLE = {
  PASS: 'text-emerald-700 dark:text-emerald-400',
  WARN: 'text-amber-700 dark:text-amber-400',
  FAIL: 'text-red-700 dark:text-red-400',
} as const;
const STATUS_TEXT = { PASS: '양호', WARN: '보완', FAIL: '문제' } as const;

export function AuditForm() {
  const [url, setUrl] = useState('');
  const [industry, setIndustry] = useState<Industry>('HOSPITAL');
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState<AuditReport | null>(null);
  const [proposal, setProposal] = useState('');
  const [copied, setCopied] = useState(false);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    setRunning(true);
    setError('');
    setReport(null);
    setProposal('');
    try {
      const res = await fetch('/api/hq/geo-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, industry }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
      setReport(json.data.report);
      setProposal(json.data.proposal);
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류');
    } finally {
      setRunning(false);
    }
  }

  function download() {
    if (!report) return;
    const host = new URL(report.finalUrl).hostname.replace(/^www\./, '');
    const blob = new Blob([proposal], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `제안서-${host}-${report.auditedAt.slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function copy() {
    await navigator.clipboard.writeText(proposal);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={run} className="flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-1 text-[15px]">
          <span className="font-semibold">사이트 주소</span>
          <input
            type="text"
            required
            inputMode="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="예: www.example-clinic.co.kr"
            className="rounded-lg border bg-background px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-[15px]">
          <span className="font-semibold">업종</span>
          <select value={industry} onChange={(e) => setIndustry(e.target.value as Industry)} className="rounded-lg border bg-background px-3 py-2">
            <option value="HOSPITAL">병원·의원</option>
            <option value="CAFE">카페·음식점</option>
            <option value="GENERAL">일반 매장</option>
          </select>
        </label>
        <button type="submit" disabled={running} className="rounded-lg bg-foreground px-5 py-2 font-semibold text-background disabled:opacity-50">
          {running ? '진단 중…' : '진단하기'}
        </button>
      </form>

      {error && <p className="rounded-xl border border-red-400/50 bg-red-400/5 p-3 text-[15px] text-red-700 dark:text-red-400">{error}</p>}

      {report && (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border p-4">
            <p className="text-sm text-muted-foreground">{report.finalUrl}</p>
            <p className="mt-1 text-3xl font-bold">
              {report.reachable ? `${report.totalScore} / 100` : '진단 불가'}
            </p>
            {report.reachable && (
              <ul className="mt-3 grid grid-cols-2 gap-2 text-[15px] sm:grid-cols-5">
                {report.categories.map((c) => (
                  <li key={c.category} className="rounded-lg border p-2">
                    <span className="block text-xs text-muted-foreground">{c.label}</span>
                    <span className="font-semibold">{c.score} / {c.weight}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="overflow-x-auto rounded-2xl border">
            <table className="w-full text-left text-[15px]">
              <thead className="border-b text-xs text-muted-foreground">
                <tr><th className="p-2">항목</th><th className="p-2">결과</th><th className="p-2">내용</th></tr>
              </thead>
              <tbody>
                {report.checks.map((c) => (
                  <tr key={c.id} className="border-b last:border-0 align-top">
                    <td className="p-2 font-medium">{c.title}</td>
                    <td className={`p-2 font-semibold ${STATUS_STYLE[c.status]}`}>{STATUS_TEXT[c.status]}</td>
                    <td className="p-2">
                      {c.detail}
                      {c.fix && <span className="mt-1 block text-sm text-muted-foreground">→ {c.fix}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="mr-auto font-bold">제안서 초안</h2>
              <button onClick={copy} className="rounded-lg border px-3 py-1.5 text-sm">{copied ? '복사됨' : '복사'}</button>
              <button onClick={download} className="rounded-lg border px-3 py-1.5 text-sm">.md 내려받기</button>
            </div>
            <p className="mt-1 text-sm text-amber-700 dark:text-amber-400">가격·문구는 대표 확인 후 발송합니다.</p>
            <pre className="mt-3 max-h-[480px] overflow-auto whitespace-pre-wrap rounded-lg bg-muted/40 p-3 text-sm">{proposal}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
