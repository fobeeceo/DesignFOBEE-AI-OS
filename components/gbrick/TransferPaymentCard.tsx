"use client";

import { useEffect, useRef, useState } from "react";
import type { StorePaymentInfo } from "@/lib/gbrick/storePayments";

interface Props {
  orderId: string;
  orderNumber: string;
  amount: number;
  customerName: string;
  payment: StorePaymentInfo;
  /** 손님이 이미 "입금 완료했어요"를 눌렀는지 (서버에 저장된 값) */
  reported: boolean;
  /** 사장님이 주문을 접수했는지 — 접수되면 송금 카드는 접힌다 */
  accepted: boolean;
  onReported: () => void;
}

const CARD: React.CSSProperties = { background: "#fff", border: "1px solid #E7E0D6", borderRadius: 16, padding: "18px 18px", marginBottom: 12, boxShadow: "0 1px 6px rgba(44,26,14,0.06)" };

/**
 * 송금 결제 안내 카드 — 지점별 계좌이체·카카오페이 송금 정보(lib/gbrick/storePayments.ts)를 보여 준다.
 * "입금 완료했어요"는 손님의 신고일 뿐이다. 실제 입금 확인과 접수는 사장님이 한다 → 그때까지 "확인 대기"로 보인다.
 */
export default function TransferPaymentCard({ orderId, orderNumber, amount, customerName, payment, reported, accepted, onReported }: Props) {
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const flash = (m: string) => { setToast(m); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setToast(""), 2200); };

  async function copyAccount() {
    const text = payment.bank?.accountNumber ?? "";
    try {
      await navigator.clipboard.writeText(text);
      flash("계좌번호가 복사되었습니다");
    } catch {
      // 클립보드를 못 쓰는 환경(일부 인앱 브라우저)은 임시 입력칸으로 복사한다
      try {
        const ta = document.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
        const ok = document.execCommand("copy"); document.body.removeChild(ta);
        flash(ok ? "계좌번호가 복사되었습니다" : "복사하지 못했어요. 계좌번호를 길게 눌러 복사해 주세요");
      } catch { flash("복사하지 못했어요. 계좌번호를 길게 눌러 복사해 주세요"); }
    }
  }

  async function reportPaid() {
    setBusy(true); setError("");
    try {
      const res = await fetch(`/api/gbrick/orders/${orderId}/transfer-report`, { method: "POST" });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "처리하지 못했어요");
      onReported();
    } catch (e) { setError(e instanceof Error ? e.message : "처리하지 못했어요. 잠시 후 다시 눌러 주세요"); }
    finally { setBusy(false); }
  }

  if (accepted) {
    return (
      <div style={{ ...CARD, background: "#ECFDF5", borderColor: "#A7F3D0", color: "#065F46", fontWeight: 700, fontSize: 14 }}>
        ✅ 매장에서 주문을 접수했어요
      </div>
    );
  }

  const last4 = orderNumber.slice(-4).toUpperCase();
  const btn: React.CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", width: "100%", padding: "14px 16px", borderRadius: 12, fontSize: 16, fontWeight: 800, textDecoration: "none", border: "none", cursor: "pointer", boxSizing: "border-box" };

  return (
    <div>
      {/* 1) 총 결제 금액 — 송금할 때 손님이 직접 입력하는 값이라 가장 크게 */}
      <div style={{ ...CARD, textAlign: "center", background: "#2C1A0E", color: "#fff", border: "none" }}>
        <div style={{ fontSize: 13, opacity: 0.75 }}>송금하실 금액</div>
        <div style={{ fontSize: 40, fontWeight: 900, letterSpacing: "-0.02em", margin: "4px 0 2px" }}>{amount.toLocaleString()}원</div>
        <div style={{ fontSize: 12, opacity: 0.7 }}>송금할 때 이 금액을 그대로 입력해 주세요</div>
      </div>

      {/* 2) 카카오페이 + 3) QR */}
      {payment.kakaoPay && (
        <div style={CARD}>
          <a href={payment.kakaoPay.link} target="_blank" rel="noopener noreferrer" style={{ ...btn, background: "#FEE500", color: "#191919" }}>카카오페이로 바로 송금하기</a>
          {payment.kakaoPay.qrImage && (
            <div style={{ textAlign: "center", marginTop: 14 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={payment.kakaoPay.qrImage} alt="카카오페이 송금 QR" width={180} height={180} style={{ background: "#fff", borderRadius: 8, border: "1px solid #EEE" }} />
              <div style={{ fontSize: 12, color: "#777", marginTop: 6 }}>다른 기기에서는 QR을 카카오페이로 스캔해 주세요</div>
            </div>
          )}
        </div>
      )}

      {/* 4) 계좌이체 */}
      {payment.bank && (
        <div style={CARD}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#7A4A12", marginBottom: 8 }}>계좌이체</div>
          <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "64px 1fr", rowGap: 6, fontSize: 15, color: "#2C1A0E" }}>
            <dt style={{ color: "#888" }}>은행</dt><dd style={{ margin: 0, fontWeight: 700 }}>{payment.bank.bankName}</dd>
            <dt style={{ color: "#888" }}>계좌번호</dt><dd style={{ margin: 0, fontWeight: 800, fontSize: 17, letterSpacing: "0.02em", userSelect: "all" }}>{payment.bank.accountNumber}</dd>
            <dt style={{ color: "#888" }}>예금주</dt><dd style={{ margin: 0, fontWeight: 700 }}>{payment.bank.accountHolder}</dd>
          </dl>
          <button type="button" onClick={copyAccount} style={{ ...btn, marginTop: 12, background: "#F5EFE9", color: "#2C1A0E", fontSize: 15 }}>계좌번호 복사</button>
        </div>
      )}

      {/* 5) 입금 안내 */}
      <div style={{ background: "#FEF3E2", border: "1px solid #F3D9AE", borderRadius: 12, padding: "12px 16px", marginBottom: 12, color: "#7A4A12", fontSize: 14, fontWeight: 600, lineHeight: 1.6 }}>
        입금자명은 주문자명(또는 주문번호 뒤 4자리)으로 보내주세요. 입금 확인 후 제조가 시작됩니다.
        <div style={{ fontSize: 13, fontWeight: 700, marginTop: 6, color: "#2C1A0E" }}>
          주문자명 {customerName || "(미입력)"} · 주문번호 뒤 4자리 <span style={{ fontFamily: "monospace", fontSize: 15 }}>{last4}</span>
        </div>
      </div>

      {/* 6) 입금 완료 */}
      {reported ? (
        <div role="status" style={{ ...CARD, background: "#EFF6FF", borderColor: "#BFDBFE", color: "#1E3A8A", fontSize: 14, fontWeight: 700, lineHeight: 1.6 }}>
          ⏳ 매장에서 입금을 확인하고 있어요<br />
          <span style={{ fontWeight: 500, fontSize: 13 }}>확인되면 접수되고 제조가 시작돼요. 이 화면에서 상태가 바뀌어요.</span>
        </div>
      ) : (
        <>
          <button type="button" onClick={reportPaid} disabled={busy} style={{ ...btn, background: "#2C1A0E", color: "#fff", opacity: busy ? 0.6 : 1 }}>{busy ? "전달 중..." : "입금 완료했어요"}</button>
          <div style={{ fontSize: 12, color: "#888", textAlign: "center", marginTop: 6 }}>송금을 마친 뒤에 눌러 주세요. 누르면 매장에 알려 드려요.</div>
          {error && <div role="alert" style={{ fontSize: 13, color: "#B42318", marginTop: 8, textAlign: "center" }}>{error}</div>}
        </>
      )}

      {toast && (
        <div role="status" style={{ position: "fixed", left: "50%", bottom: 96, transform: "translateX(-50%)", background: "rgba(20,20,20,0.92)", color: "#fff", padding: "12px 18px", borderRadius: 24, fontSize: 14, fontWeight: 600, zIndex: 300, whiteSpace: "nowrap" }}>{toast}</div>
      )}
    </div>
  );
}
