import Link from "next/link";
import { COMPANY } from "@/lib/company/profile";
import { GBRICK_SUPPORT } from "@/lib/gbrick/refundPolicy";

/**
 * 지브릭커피 주문 앱 공통 푸터 — 전자상거래 사업자 정보(PG 심사 필수 표기) + 개인정보처리방침·취소/환불 규정 링크.
 * 사업자 정보는 COMPANY(lib/company/profile.ts)에서 가져온다(SSOT).
 * withNav: 하단 탭바(고정 62px)가 있는 화면에서는 푸터가 탭바에 가려지지 않게 여백을 더한다.
 */
export default function GbrickFooter({ withNav = false }: { withNav?: boolean }) {
  const year = new Date().getFullYear();
  const linkStyle: React.CSSProperties = { color: "#6B5B4B", textDecoration: "underline", textUnderlineOffset: 3 };
  return (
    <footer
      style={{
        marginTop: "auto",
        padding: `24px 20px ${withNav ? "calc(env(safe-area-inset-bottom) + 96px)" : "calc(env(safe-area-inset-bottom) + 28px)"}`,
        borderTop: "1px solid rgba(26,14,5,0.08)",
        color: "#8A7B6C",
        fontSize: 12,
        lineHeight: 1.7,
        textAlign: "left",
      }}
    >
      <p style={{ fontWeight: 800, color: "#5A4A3A", fontSize: 13, margin: "0 0 6px" }}>GBRICK Coffee (지브릭커피) 모바일 스마트오더</p>
      <p style={{ margin: 0 }}>상호명 (주)디자인포비 | 대표자 {COMPANY.ceo}</p>
      <p style={{ margin: 0 }}>사업자등록번호 {COMPANY.businessNumber}</p>
      <p style={{ margin: 0 }}>사업장 주소 {COMPANY.addressFull}</p>
      <p style={{ margin: 0 }}>
        대표번호 <a href={GBRICK_SUPPORT.phoneHref} style={{ color: "inherit" }}>{GBRICK_SUPPORT.phone}</a>
        {" | "}이메일 <a href={`mailto:${GBRICK_SUPPORT.email}`} style={{ color: "inherit" }}>{GBRICK_SUPPORT.email}</a>
      </p>
      <p style={{ margin: "10px 0 0", display: "flex", gap: 14, flexWrap: "wrap" }}>
        <Link href="/privacy" style={linkStyle}>개인정보처리방침</Link>
        <Link href="/gbrick/terms/refund" style={linkStyle}>취소 및 환불 규정</Link>
      </p>
      <p style={{ margin: "10px 0 0", fontSize: 11, color: "#A99A8B" }}>© {year} DesignFOBEE Inc. All rights reserved.</p>
    </footer>
  );
}
