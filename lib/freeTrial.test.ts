import { describe, expect, it } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';
import { FREE_GENERATIONS } from '@/lib/constants';
import { FREE_TRIAL_COOKIE, getFreeRemaining, getFreeUsed, setFreeUsed } from '@/lib/freeTrial';

function req(cookie?: string) {
  return new NextRequest('https://www.fobee.co.kr/api/generate', {
    headers: cookie ? { cookie: `${FREE_TRIAL_COOKIE}=${cookie}` } : {},
  });
}

describe('freeTrial — 서버가 세는 무료 체험 횟수', () => {
  it('쿠키가 없으면 무료 횟수 전부가 남아 있다', () => {
    expect(getFreeUsed(req())).toBe(0);
    expect(getFreeRemaining(req())).toBe(FREE_GENERATIONS);
  });

  it('사용 횟수만큼 줄고 0 아래로 내려가지 않는다', () => {
    expect(getFreeRemaining(req('1'))).toBe(FREE_GENERATIONS - 1);
    expect(getFreeRemaining(req(String(FREE_GENERATIONS)))).toBe(0);
    expect(getFreeRemaining(req('99'))).toBe(0);
  });

  it('조작된 값(음수·문자)은 0회 사용으로 본다 — 쿠키 삭제와 같은 효과뿐 추가 횟수는 없다', () => {
    expect(getFreeRemaining(req('-5'))).toBe(FREE_GENERATIONS);
    expect(getFreeRemaining(req('abc'))).toBe(FREE_GENERATIONS);
  });

  it('응답에 HttpOnly 쿠키로 기록한다', () => {
    const res = NextResponse.json({});
    setFreeUsed(res, 1);
    const cookie = res.cookies.get(FREE_TRIAL_COOKIE);
    expect(cookie?.value).toBe('1');
    expect(cookie?.httpOnly).toBe(true);
  });
});
