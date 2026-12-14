import type { Metadata } from "next";
import Link from "next/link";
import GbrickFooter from "@/components/gbrick/GbrickFooter";
import { REFUND_POLICY, REFUND_POLICY_INTRO, REFUND_POLICY_TITLE, GBRICK_SUPPORT } from "@/lib/gbrick/refundPolicy";

export const metadata: Metadata = {
  title: REFUND_POLICY_TITLE,
  description: "지브릭커피 모바일 스마트오더 주문 취소 및 환불 규정",
};

export default function RefundPolicyPage() {
  return (
    <main style={{ minHeight: "100vh", background: "#F7F2EA", color: "#1A0E05", maxWidth: 480, margin: "0 auto", fontFamily: "Pretendard, -apple-system, sans-serif" }}>
      <header style={{ display: "flex", alignItems: "center", gap: 8, padding: "calc(env(safe-area-inset-top) + 14px) 20px 10px" }}>
        <Link href="/gbrick" aria-label="홈으로" style={{ display: "flex", color: "#1A0E05", textDecoration: "none" }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
        </Link>
        <h1 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>{REFUND_POLICY_TITLE}</h1>
      </header>

      <div style={{ padding: "8px 20px 24px" }}>
        <p style={{ fontSize: 15, lineHeight: 1.7, color: "#5A4A3A", margin: "0 0 18px" }}>{REFUND_POLICY_INTRO}</p>
        {REFUND_POLICY.map((sec) => (
          <section key={sec.title} style={{ background: "#fff", borderRadius: 14, padding: "18px 18px 8px", marginBottom: 12 }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 10px" }}>{sec.title}</h2>
            <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
              {sec.items.map((t) => (
                <li key={t} style={{ fontSize: 15, lineHeight: 1.7, color: "#3A2C1F", marginBottom: 10, paddingLeft: 14, textIndent: -14 }}>
                  <span aria-hidden style={{ color: "#C8873A" }}>• </span>{t}
                </li>
              ))}
            </ul>
          </section>
        ))}
        <a href={GBRICK_SUPPORT.phoneHref} style={{ display: "block", textAlign: "center", marginTop: 14, padding: "14px 0", borderRadius: 50, background: "#1A0E05", color: "#fff", fontWeight: 700, fontSize: 15, textDecoration: "none" }}>
          고객센터 전화하기 {GBRICK_SUPPORT.phone}
        </a>
      </div>
      <GbrickFooter />
    </main>
  );
}
