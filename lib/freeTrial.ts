import type { NextRequest, NextResponse } from 'next/server';
import { FREE_GENERATIONS } from '@/lib/constants';

/**
 * 공개 AI 스튜디오(/design) 무료 체험 횟수 — 서버가 세는 기준.
 * 예전에는 브라우저 localStorage가 남은 횟수를 들고 있어 개발자도구로 값을 바꿀 수 있었다.
 * 이제 서버가 HttpOnly 쿠키로 사용 횟수를 기록하고, 생성 요청마다 서버에서 검사한다.
 *
 * 한계(정직하게 남긴다): 쿠키를 지우면 다시 2회가 생긴다. 그래서 lib/ipLimit.ts의 IP당 일일
 * 제한을 함께 건다. 기기·IP를 넘어 영구히 세려면 DB 테이블이 필요하다(마이그레이션 = 대표 승인).
 */
export const FREE_TRIAL_COOKIE = 'dfb_free_used';

export function getFreeUsed(req: NextRequest): number {
  const used = Number(req.cookies.get(FREE_TRIAL_COOKIE)?.value);
  return Number.isInteger(used) && used > 0 ? Math.min(used, FREE_GENERATIONS) : 0;
}

export function getFreeRemaining(req: NextRequest): number {
  return Math.max(0, FREE_GENERATIONS - getFreeUsed(req));
}

export function setFreeUsed(res: NextResponse, used: number): void {
  res.cookies.set(FREE_TRIAL_COOKIE, String(Math.min(used, FREE_GENERATIONS)), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });
}

export const FREE_TRIAL_EXHAUSTED_MESSAGE = `무료 체험 ${FREE_GENERATIONS}회를 모두 사용하셨습니다. "내 Gemini API 키로 계속 이용"을 켜고 본인 API 키를 등록하면 본인 사용량·요금제에 따라 추가로 이용할 수 있습니다.`;
