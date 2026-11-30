"use client";

import { useEffect } from "react";

/** 맨 바깥(루트 레이아웃)에서 오류가 나는 경우의 마지막 안내 화면 — 자체 html·body 를 그린다. 외부 CSS·폰트에 기대지 않는다. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("[app/global-error]", error?.message, error?.digest); }, [error]);
  return (
    <html lang="ko">
      <body style={{ margin: 0, background: "#FBFAF9", color: "#1A1A1A", fontFamily: "-apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif" }}>
        <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: "0 24px", textAlign: "center" }}>
          <p style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>화면을 불러오지 못했어요</p>
          <p style={{ fontSize: 16, lineHeight: 1.6, margin: 0, color: "#555" }}>잠시 후 다시 시도해 주세요.<br />계속 안 되면 02-517-1474 로 연락 주세요.</p>
          <button onClick={() => reset()} style={{ padding: "14px 22px", fontSize: 16, fontWeight: 700, borderRadius: 12, border: "none", background: "#1A1A1A", color: "#fff" }}>다시 시도</button>
        </main>
      </body>
    </html>
  );
}
