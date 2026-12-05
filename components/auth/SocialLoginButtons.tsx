"use client";

import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { SITE_URL } from "@/lib/site";
import { safeNextPath } from "@/lib/auth/safeNextPath";
import { ENABLED_SOCIAL_PROVIDERS, type SocialProvider } from "@/lib/auth/socialProviders";

/** 로그인 화면 주소의 ?redirect= (예: /hq) — 로그인 후 그 화면으로 돌아간다 */
function nextPath(): string {
  return safeNextPath(new URLSearchParams(window.location.search).get("redirect"));
}

/**
 * Apple / Google / Kakao / Naver 소셜 로그인 버튼.
 * Apple, Google, Kakao는 Supabase 내장 OAuth 사용(공용 /auth/callback).
 * Naver는 Supabase 미지원이라 자체 라우트(/api/auth/naver)로 우회한다.
 *
 * ⚠️ Apple: Supabase 대시보드 → Authentication → Providers에서 Apple을 활성화해야 동작한다.
 *    또한 provider 정식 기록(AuthProvider enum에 APPLE 추가)은 Core DB(Phase 3) 안건이며,
 *    그 전까지는 deriveProvider 폴백(EMAIL)으로 잠정 기록된다.
 */
export function SocialLoginButtons() {
  const supabase = createClient();

  async function loginWith(provider: "apple" | "google" | "kakao") {
    await supabase.auth.signInWithOAuth({
      provider,
      // SITE_URL은 lib/site.ts 단일 기준(기본값 운영 도메인). 예전엔 이 파일만 localhost를 기본값으로 써서
      // 운영에서 로그인 후 localhost로 돌아가는 사고가 났다 (2026-12-05).
      options: { redirectTo: `${SITE_URL}/auth/callback?next=${encodeURIComponent(nextPath())}` },
    });
  }

  function loginWithNaver() {
    window.location.href = `/api/auth/naver?next=${encodeURIComponent(nextPath())}`;
  }

  const buttons: Record<SocialProvider, { label: string; className: string; onClick: () => void }> = {
    apple: { label: "Apple로 계속하기", className: "bg-black text-white hover:opacity-90", onClick: () => loginWith("apple") },
    google: { label: "Google로 계속하기", className: "border border-border bg-background hover:bg-muted", onClick: () => loginWith("google") },
    kakao: { label: "카카오로 계속하기", className: "bg-[#FEE500] text-[#191919] hover:opacity-90", onClick: () => loginWith("kakao") },
    naver: { label: "네이버로 계속하기", className: "bg-[#03C75A] text-white hover:opacity-90", onClick: loginWithNaver },
  };

  // 설정이 끝난 로그인 방법만 보인다 (lib/auth/socialProviders.ts)
  if (ENABLED_SOCIAL_PROVIDERS.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      {ENABLED_SOCIAL_PROVIDERS.map((p) => (
        <button
          key={p}
          type="button"
          onClick={buttons[p].onClick}
          className={cn(
            "flex h-11 items-center justify-center gap-2 rounded-md text-sm font-medium transition-opacity",
            buttons[p].className
          )}
        >
          {buttons[p].label}
        </button>
      ))}
    </div>
  );
}
