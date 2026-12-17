"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import OrderPushButton from "@/components/gbrick/OrderPushButton";
import TransferPaymentCard from "@/components/gbrick/TransferPaymentCard";
import type { StorePaymentInfo } from "@/lib/gbrick/storePayments";
import { ON_SITE_PAYMENT_NOTICE } from "@/lib/gbrick/launch";

type OrderItem = { menuName: string; quantity: number; unitPrice: number; optionName?: string };
type Order = {
  id: string;
  orderNumber: string;
  status: string;
  pickupName: string;
  finalAmount: number;
  pointsEarned: number;
  createdAt: string;
  items: OrderItem[];
  storeId: string;
  /** 송금 결제 지점이면 계좌·카카오페이 정보, 아니면 null(현장 결제 안내) */
  payment?: StorePaymentInfo | null;
  transferReported?: boolean;
};

const STATUS_INFO: Record<string, { label: string; desc: string; icon: string; color: string }> = {
  PENDING:   { label: "주문 접수", desc: "주문이 접수되었습니다. 매장에서 결제해 주시면 제조를 시작합니다", icon: "🕐", color: "#F59E0B" },
  CONFIRMED: { label: "주문 확인", desc: "매장에서 주문을 확인했어요", icon: "✅", color: "#3B82F6" },
  PREPARING: { label: "제조 중", desc: "음료를 만들고 있어요", icon: "☕", color: "#8B5CF6" },
  READY:     { label: "픽업 준비 완료", desc: "카운터에서 음료를 받아가세요!", icon: "🎉", color: "#10B981" },
  PICKED_UP: { label: "픽업 완료", desc: "맛있게 드세요!", icon: "😊", color: "#6B7280" },
  CANCELLED: { label: "주문 취소", desc: "주문이 취소되었습니다", icon: "❌", color: "#EF4444" },
};

const STEPS = ["PENDING", "CONFIRMED", "PREPARING", "READY", "PICKED_UP"];

function playCustomerAlert(status: string) {
  try {
    type AudioCtxCtor = typeof AudioContext;
    const Ctx: AudioCtxCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext: AudioCtxCtor }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    // READY(픽업준비완료)면 더 명랑한 톤, 나머지는 단음
    const notes = status === "READY" ? [[523, 0], [659, 0.15], [784, 0.3]] : [[523, 0]];
    notes.forEach(([freq, when]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = "sine"; osc.frequency.value = freq as number;
      gain.gain.setValueAtTime(0.35, ctx.currentTime + (when as number));
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (when as number) + 0.4);
      osc.start(ctx.currentTime + (when as number)); osc.stop(ctx.currentTime + (when as number) + 0.45);
    });
    setTimeout(() => { try { ctx.close(); } catch {} }, 2000);
  } catch {}
  if ("vibrate" in navigator) navigator.vibrate(status === "READY" ? [100, 50, 100, 50, 100] : [100]);
}

export default function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [polling, setPolling] = useState(true);
  const prevStatusRef = useRef<string>("");
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  const load = useCallback(async () => {
    try {
      // mock orders (ord_* prefix): restore from sessionStorage so items/amount display correctly
      if (orderId.startsWith("ord_")) {
        try {
          const cached = sessionStorage.getItem(`gbrick_order_${orderId}`);
          if (cached) {
            const parsed = JSON.parse(cached);
            setOrder({
              id: parsed.id,
              orderNumber: parsed.orderNumber ?? `GB${parsed.id.replace("ord_", "")}`,
              storeId: parsed.storeId ?? "",
              status: parsed.status ?? "PENDING",
              pickupName: parsed.pickupName ?? "손님",
              finalAmount: parsed.finalAmount ?? 0,
              pointsEarned: Math.floor((parsed.finalAmount ?? 0) * 0.02),
              createdAt: parsed.createdAt ?? new Date().toISOString(),
              items: (parsed.items ?? []).map((item: { menuName: string; quantity: number; unitPrice: number; options?: { optionName: string }[] }) => ({
                menuName: item.menuName,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                optionName: item.options?.map((o) => o.optionName).join(" · ") || undefined,
              })),
            });
            setPolling(false);
            return;
          }
        } catch {}
      }
      const res = await fetch(`/api/gbrick/orders/${orderId}`);
      if (!res.ok) return;
      const data = await res.json();
      const newOrder: Order = data.order;
      // 상태 변경 감지 → 소리 알림
      if (newOrder && prevStatusRef.current && prevStatusRef.current !== newOrder.status) {
        playCustomerAlert(newOrder.status);
      }
      prevStatusRef.current = newOrder?.status ?? "";
      setOrder(newOrder);
      if (newOrder?.status === "PICKED_UP" || newOrder?.status === "CANCELLED") {
        setPolling(false);
      }
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    load();
  }, [load]);

  // 10초마다 폴링 (PICKED_UP/CANCELLED 아닐 때)
  useEffect(() => {
    if (!polling) return;
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, [polling, load]);

  // 접수 전(PENDING) 주문만 앱에서 취소할 수 있다 — /gbrick/terms/refund 규정과 같은 기준
  async function cancelOrder() {
    if (!order || cancelling) return;
    const msg = order.payment
      ? "주문을 취소할까요?\n이미 입금하셨다면 매장에서 확인한 뒤 당일 중에 결제하신 계좌로 환불해 드려요."
      : "주문을 취소할까요?";
    if (!window.confirm(msg)) return;
    setCancelling(true); setCancelError("");
    try {
      const res = await fetch(`/api/gbrick/orders/${order.id}/cancel`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setCancelError(data.error ?? "취소하지 못했어요. 잠시 후 다시 눌러 주세요"); await load(); return; }
      await load();
    } catch {
      setCancelError("취소하지 못했어요. 인터넷 연결을 확인해 주세요");
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <main style={{ minHeight: "100vh", background: "#f8f7f5", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", color: "#888" }}>
          <div style={{ fontSize: 32, marginBottom: 16 }}>☕</div>
          <div>주문 정보를 불러오는 중...</div>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main style={{ minHeight: "100vh", background: "#f8f7f5", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
        <div style={{ fontSize: 32 }}>😕</div>
        <div style={{ color: "#888" }}>주문을 찾을 수 없습니다</div>
        <Link href="/gbrick" style={{ color: "#C8873A", fontSize: 14 }}>홈으로</Link>
      </main>
    );
  }

  const statusInfo = STATUS_INFO[order.status] ?? { label: order.status, desc: "", icon: "📋", color: "#888" };
  const currentStep = STEPS.indexOf(order.status);

  return (
    <main style={{ minHeight: "100vh", background: "#f8f7f5", fontFamily: "Pretendard, -apple-system, sans-serif", maxWidth: 480, margin: "0 auto" }}>
      {/* Header */}
      <header style={{ background: "#2C1A0E", color: "#fff", padding: "16px 20px", display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={() => router.push("/gbrick/history")} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.7)", fontSize: 20, cursor: "pointer", padding: 0 }}>←</button>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>주문 상태</div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", marginTop: 1, fontFamily: "monospace" }}>{order.orderNumber}</div>
        </div>
      </header>

      <div style={{ padding: "24px 20px" }}>
        {/* READY 강조 배너 */}
        {order.status === "READY" && (
          <div style={{ background: "#10B981", borderRadius: 14, padding: "14px 20px", marginBottom: 12, textAlign: "center", color: "#fff" }}>
            <div style={{ fontSize: 24, marginBottom: 4 }}>🎉</div>
            <div style={{ fontWeight: 800, fontSize: 17 }}>음료가 준비됐습니다!</div>
            <div style={{ fontSize: 13, opacity: 0.9, marginTop: 2 }}>카운터에서 픽업해 주세요</div>
          </div>
        )}

        {/* 송금 결제 지점: 계좌이체·카카오페이 안내 카드 (정보가 없는 지점은 아래의 현장 결제 안내로 돌아간다) */}
        {order.payment && !order.id.startsWith("ord_") && !["PICKED_UP", "CANCELLED"].includes(order.status) && (
          <TransferPaymentCard
            orderId={order.id}
            orderNumber={order.orderNumber}
            amount={order.finalAmount}
            customerName={order.pickupName}
            payment={order.payment}
            reported={!!order.transferReported}
            accepted={order.status !== "PENDING"}
            onReported={() => setOrder(o => (o ? { ...o, transferReported: true } : o))}
          />
        )}

        {/* 결제 안내 — 송금 정보가 없는 지점은 픽업할 때 매장에서 낸다 */}
        {!order.payment && !["PICKED_UP", "CANCELLED"].includes(order.status) && (
          <div style={{ background: "#FEF3E2", border: "1px solid #F3D9AE", borderRadius: 12, padding: "12px 16px", marginBottom: 12, color: "#7A4A12", fontSize: 14, fontWeight: 600, lineHeight: 1.5 }}>
            💳 {ON_SITE_PAYMENT_NOTICE}
            <div style={{ fontWeight: 800, fontSize: 15, marginTop: 2 }}>결제 예정 금액 {order.finalAmount.toLocaleString()}원</div>
          </div>
        )}

        {/* 픽업 알림 등록 — 진행 중인 실제 주문에서만 */}
        {!["PICKED_UP", "CANCELLED"].includes(order.status) && !order.id.startsWith("ord_") && (
          <OrderPushButton orderId={order.id} />
        )}

        {/* Status Hero */}
        <div style={{ background: "#fff", borderRadius: 16, padding: 28, textAlign: "center", marginBottom: 16, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>{statusInfo.icon}</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: statusInfo.color, marginBottom: 6 }}>{statusInfo.label}</div>
          <div style={{ fontSize: 14, color: "#888" }}>{statusInfo.desc}</div>

          {order.pickupName && (
            <div style={{ marginTop: 16, padding: "10px 20px", background: "#f8f7f5", borderRadius: 10, display: "inline-block" }}>
              <div style={{ fontSize: 11, color: "#aaa", marginBottom: 2 }}>픽업 이름</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#2C1A0E" }}>{order.pickupName}</div>
            </div>
          )}
        </div>

        {/* Progress Steps */}
        {order.status !== "CANCELLED" && (
          <div style={{ background: "#fff", borderRadius: 12, padding: "20px 16px", marginBottom: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              {STEPS.slice(0, 4).map((step, i) => {
                const done = currentStep > i;
                const active = currentStep === i;
                const info = STATUS_INFO[step];
                return (
                  <div key={step} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1, position: "relative" }}>
                    {i < 3 && (
                      <div style={{ position: "absolute", top: 12, left: "50%", width: "100%", height: 2, background: done ? "#C8873A" : "#e8e0d8", zIndex: 0 }} />
                    )}
                    <div style={{ width: 24, height: 24, borderRadius: "50%", background: done || active ? "#C8873A" : "#e8e0d8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, zIndex: 1, fontWeight: 700, color: done || active ? "#fff" : "#aaa" }}>
                      {done ? "✓" : i + 1}
                    </div>
                    <div style={{ fontSize: 9, color: active ? "#C8873A" : done ? "#888" : "#ccc", marginTop: 6, textAlign: "center", lineHeight: 1.2 }}>
                      {info.label.replace(" 완료", "")}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Order Items */}
        <div style={{ background: "#fff", borderRadius: 12, padding: "18px 20px", marginBottom: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#2C1A0E", marginBottom: 14 }}>주문 내역</div>
          {order.items.map((item, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 14, color: "#2C1A0E" }}>{item.menuName}</div>
                {item.optionName && <div style={{ fontSize: 11, color: "#aaa" }}>{item.optionName}</div>}
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <span style={{ fontSize: 13, color: "#888" }}>×{item.quantity}</span>
                <span style={{ fontSize: 14, fontWeight: 600, color: "#2C1A0E" }}>{(item.unitPrice * item.quantity).toLocaleString()}원</span>
              </div>
            </div>
          ))}
          <div style={{ borderTop: "1px solid #f0ebe4", marginTop: 12, paddingTop: 12, display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 14, fontWeight: 700 }}>합계</span>
            <span style={{ fontSize: 16, fontWeight: 800, color: "#C8873A" }}>{order.finalAmount.toLocaleString()}원</span>
          </div>
          {order.pointsEarned > 0 && (
            <div style={{ marginTop: 8, fontSize: 12, color: "#10B981", textAlign: "right" }}>+{order.pointsEarned}P 적립 예정</div>
          )}
        </div>

        {/* 주문 취소 — 매장이 접수하기 전까지만 */}
        {order.status === "PENDING" && !order.id.startsWith("ord_") && (
          <div style={{ marginBottom: 16, textAlign: "center" }}>
            <button onClick={cancelOrder} disabled={cancelling} style={{ width: "100%", background: "#fff", color: "#B91C1C", border: "1px solid #F1C6C6", borderRadius: 12, padding: "14px", fontWeight: 700, fontSize: 14, cursor: "pointer", opacity: cancelling ? 0.6 : 1 }}>
              {cancelling ? "취소 중…" : "주문 취소"}
            </button>
            {cancelError && <p role="alert" style={{ color: "#B91C1C", fontSize: 13, margin: "8px 0 0" }}>{cancelError}</p>}
            <p style={{ fontSize: 12, color: "#999", margin: "8px 0 0", lineHeight: 1.5 }}>매장에서 주문을 접수(조리 시작)하기 전까지만 취소할 수 있어요.</p>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", gap: 10 }}>
          <Link href="/gbrick/history" style={{ flex: 1, background: "#f0ebe4", color: "#2C1A0E", borderRadius: 12, padding: "14px", textAlign: "center", fontWeight: 600, fontSize: 14, textDecoration: "none" }}>
            주문 내역
          </Link>
          <Link href="/gbrick" style={{ flex: 1, background: "#C8873A", color: "#fff", borderRadius: 12, padding: "14px", textAlign: "center", fontWeight: 600, fontSize: 14, textDecoration: "none" }}>
            홈으로
          </Link>
        </div>
        <p style={{ textAlign: "center", marginTop: 16, fontSize: 12 }}>
          <Link href="/gbrick/terms/refund" style={{ color: "#999", textDecoration: "underline" }}>취소 및 환불 규정</Link>
        </p>
      </div>
    </main>
  );
}
