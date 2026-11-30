"use client";

import { useEffect } from "react";

/**
 * 화면 일부에서 자바스크립트 오류가 나도 빈 화면이 되지 않게 하는 안내 화면 (CLAUDE.md §0-6 — JS가 실패해도 콘텐츠·안내는 보여야 한다).
 * 이 파일이 없으면 오류 한 번에 화면 전체가 흰색이 될 수 있다. 스타일은 외부 CSS에 기대지 않는다(CSS 로딩 실패 때도 보이게).
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("[app/error]", error?.message, error?.digest); }, [error]);
  return (
    <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: "0 24px", textAlign: "center", background: "#FBFAF9", color: "#1A1A1A", fontFamily: "-apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif" }}>
      <p style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>화면을 불러오지 못했어요</p>
      <p style={{ fontSize: 16, lineHeight: 1.6, margin: 0, color: "#555" }}>잠시 후 다시 시도해 주세요.<br />계속 안 되면 02-517-1474 로 연락 주세요.</p>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={() => reset()} style={{ padding: "14px 22px", fontSize: 16, fontWeight: 700, borderRadius: 12, border: "none", background: "#1A1A1A", color: "#fff" }}>다시 시도</button>
        <a href="/" style={{ padding: "14px 22px", fontSize: 16, fontWeight: 700, borderRadius: 12, border: "1px solid #CCC", color: "#1A1A1A", textDecoration: "none", background: "#fff" }}>홈으로</a>
      </div>
    </main>
  );
}
