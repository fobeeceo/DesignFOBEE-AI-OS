"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ON_SITE_PAYMENT_NOTICE, PAYMENT_METHODS, PRIVACY_CONSENT_DETAILS, PRIVACY_CONSENT_LABEL, TRANSFER_PAYMENT_NOTICE, type PaymentMethodId } from "@/lib/gbrick/launch";
import { normalizeKrMobile } from "@/lib/gbrick/phone";
import type { StorePaymentInfo } from "@/lib/gbrick/storePayments";
import { CUSTOM_NOTE, NOTE_MAX, NOTE_PRESETS, buildOrderNote } from "@/lib/gbrick/orderNotes";
import { getGroupMode, loadGroupLocal, loadGroupName, saveGroupLocal, setGroupMode } from "@/lib/gbrick/groupClient";

interface CartItem {
  menuId: string;
  menuName: string;
  quantity: number;
  unitPrice: number;
  options: { menuOptionId: string; optionName: string; extraPrice: number }[];
}

interface CartData {
  storeId: string;
  items: CartItem[];
}

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartData | null>(null);
  const [pickupName, setPickupName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [store, setStore] = useState<{ name: string; address?: string } | null>(null);
  const [notePreset, setNotePreset] = useState<string>(NOTE_PRESETS[0]);
  const [customNote, setCustomNote] = useState("");
  const [phone, setPhone] = useState("");
  const [agreed, setAgreed] = useState(false); // [필수] 개인정보 수집·이용 동의
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  // 이 지점의 송금 결제 정보 — undefined 는 아직 확인 중, null 은 없음(현장 결제 안내로 돌아간다)
  const [payment, setPayment] = useState<StorePaymentInfo | null | undefined>(undefined);
  const payMethod: PaymentMethodId = "ON_SITE";

  // 함께오더에 담는 중이면 "주문하기" 대신 "함께오더에 올리기"가 된다 (주문은 방장이 방 화면에서 한 번에 한다)
  const [groupCode, setGroupCode] = useState<string | null>(null);
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("gbrick_cart");
      if (stored) setCart(JSON.parse(stored));
    } catch {}
    setGroupCode(getGroupMode());
  }, []);

  // 주문 화면 위쪽에 보일 매장 이름·주소 (못 읽어도 주문은 된다)
  const storeId = cart?.storeId;
  useEffect(() => {
    if (!storeId) return;
    fetch(`/api/gbrick/stores/${storeId}/payment`, { cache: "no-store" }).then(r => r.json())
      .then((d: { payment?: StorePaymentInfo | null }) => setPayment(d.payment ?? null))
      .catch(() => setPayment(null)); // 못 읽으면 기존처럼 현장 결제 안내
    fetch(`/api/gbrick/admin/stores/${storeId}`).then(r => r.json())
      .then((d: { store?: { name: string; address?: string } }) => { if (d.store) setStore(d.store); })
      .catch(() => {});
  }, [storeId]);

  // 같은 메뉴가 옵션만 달리해 여러 줄일 수 있어, 줄 번호로 고른다
  function updateQty(index: number, delta: number) {
    setCart((prev) => {
      if (!prev) return prev;
      const items = prev.items
        .map((i, idx) => idx === index ? { ...i, quantity: i.quantity + delta } : i)
        .filter((i) => i.quantity > 0);
      const next = { ...prev, items };
      sessionStorage.setItem("gbrick_cart", JSON.stringify(next));
      return next;
    });
  }

  if (!cart || cart.items.length === 0) {
    return (
      <main className="flex flex-col min-h-screen" style={{ background: "#FAF8F5" }}>
        <header
          className="flex items-center px-4 bg-white border-b border-stone-100"
          style={{ height: 56, paddingTop: "env(safe-area-inset-top)" }}
        >
          <Link href="/gbrick/stores" className="p-1 mr-2" aria-label="뒤로">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2C1A0E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </Link>
          <span className="font-bold text-base" style={{ color: "#2C1A0E" }}>장바구니</span>
        </header>

        {/* Empty cart — compose/mammoth style */}
        <div className="flex-1 flex flex-col items-center justify-center gap-6 px-8">
          {/* Shopping bag SVG */}
          <svg width="110" height="110" viewBox="0 0 110 110" fill="none">
            <rect x="15" y="38" width="80" height="62" rx="6" fill="#E8E4DF"/>
            <rect x="15" y="38" width="80" height="62" rx="6" stroke="#D6D2CC" strokeWidth="1.5"/>
            <path d="M38 38V32C38 20 72 20 72 32V38" stroke="#B0A99F" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
            {/* crumpled paper left */}
            <ellipse cx="34" cy="97" rx="11" ry="8" fill="#D1CBC4"/>
            <ellipse cx="34" cy="97" rx="8" ry="5.5" fill="#C8C1BB"/>
            {/* crumpled paper right */}
            <ellipse cx="76" cy="97" rx="11" ry="8" fill="#D1CBC4"/>
            <ellipse cx="76" cy="97" rx="8" ry="5.5" fill="#C8C1BB"/>
          </svg>

          <div className="text-center">
            <p className="font-bold text-stone-800 text-lg">장바구니가 비어있어요.</p>
            <p className="text-sm text-stone-400 mt-2 leading-relaxed">
              원하는 메뉴를 장바구니에 담고<br/>한 번에 주문해 보세요.
            </p>
          </div>

          <Link
            href="/gbrick/stores"
            className="w-full text-center py-4 rounded-2xl text-sm font-bold text-stone-900"
            style={{ background: "#F4C430" }}
          >
            메뉴 담으러 가기
          </Link>
        </div>
      </main>
    );
  }

  const subtotal = cart.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const finalAmount = subtotal;

  async function uploadToGroup() {
    if (!groupCode) return;
    setLoading(true);
    setError("");
    try {
      const mine = loadGroupLocal(groupCode);
      const res = await fetch(`/api/gbrick/group/${groupCode}/items`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pid: mine.pid, secret: mine.secret, name: loadGroupName() || "손님", items: cart!.items }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "올리지 못했어요");
      saveGroupLocal(groupCode, { pid: data.pid, secret: data.secret });
      sessionStorage.removeItem("gbrick_cart");
      router.push(`/gbrick/group/${groupCode}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "올리지 못했어요");
    } finally {
      setLoading(false);
    }
  }

  async function handleOrder() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/gbrick/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeId: cart!.storeId,
          items: cart!.items,
          pickupName: pickupName.trim(),
          note: buildOrderNote(notePreset, customNote),
          customerPhone: phoneDigits,
          privacyConsent: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "주문 실패");

      sessionStorage.removeItem("gbrick_cart");
      router.push(`/gbrick/orders/${data.order.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "주문 실패");
    } finally {
      setLoading(false);
    }
  }

  const checkout = !groupCode; // 함께오더에 담는 중이 아니면 "주문/결제" 화면
  const menuHref = `/gbrick/stores/${cart.storeId}/menu`;
  const phoneDigits = normalizeKrMobile(phone);
  const nameOk = pickupName.trim().length > 0;
  const canOrder = nameOk && !!phoneDigits && agreed && payment !== undefined && !loading;
  const orderHint = !nameOk ? "성함을 입력해 주세요" : !phoneDigits ? "연락처(휴대전화번호)를 입력해 주세요" : !agreed ? "개인정보 수집·이용에 동의해 주세요" : "";
  const transfer = !!payment; // 송금 결제 지점
  const transferLabel = payment?.bank && payment?.kakaoPay ? "계좌이체 · 카카오페이 송금" : payment?.kakaoPay ? "카카오페이 송금" : "계좌이체";

  return (
    <main className="flex flex-col min-h-screen pb-64" style={{ background: "#FAF8F5" }}>
      <header className="flex items-center px-4 bg-white border-b border-stone-100" style={{ height: 56, paddingTop: "env(safe-area-inset-top)" }}>
        <Link href={groupCode ? `/gbrick/group/${groupCode}` : menuHref} className="p-1 mr-2" aria-label="뒤로">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2C1A0E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </Link>
        <div className="min-w-0">
          <p className="font-bold text-base leading-tight" style={{ color: "#2C1A0E" }}>{checkout ? (store?.name ?? "주문하기") : "함께오더 담기"}</p>
          {checkout && store?.address && <p className="text-xs text-stone-500 truncate">{store.address}</p>}
        </div>
      </header>

      <div className="px-4 pt-4 flex flex-col gap-3">
        {/* 주문 메뉴 */}
        <p className="font-black text-lg text-stone-800 mt-1">주문 메뉴</p>
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
          {cart.items.map((item, i) => (
            <div key={`${item.menuId}-${i}`} className={`flex items-center gap-3 px-4 py-3.5 ${i > 0 ? "border-t border-stone-100" : ""}`}>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-stone-800">{item.menuName}</p>
                {item.options.length > 0 && <p className="text-xs text-stone-400 mt-0.5">{item.options.map(o => o.optionName).join(" · ")}</p>}
                <p className="text-sm font-bold mt-0.5" style={{ color: "#2C1A0E" }}>{(item.unitPrice * item.quantity).toLocaleString()}원</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => updateQty(i, -1)} aria-label="수량 줄이기" className="w-8 h-8 rounded-full border border-stone-200 text-stone-600 font-bold flex items-center justify-center">−</button>
                <span className="w-5 text-center text-sm font-semibold">{item.quantity}</span>
                <button onClick={() => updateQty(i, 1)} aria-label="수량 늘리기" className="w-8 h-8 rounded-full border border-stone-200 text-stone-600 font-bold flex items-center justify-center">+</button>
              </div>
            </div>
          ))}
          <Link href={menuHref} className="flex items-center justify-center gap-2 py-3.5 border-t border-stone-100 text-sm font-semibold text-stone-600">
            <span className="text-lg leading-none">＋</span> 메뉴 추가하기
          </Link>
        </div>

        {checkout && (
          <>
            {/* 주문 할인 — 아직 열지 않은 기능은 열린 것처럼 보이지 않게 닫아 둔다 */}
            <p className="font-black text-lg text-stone-800 mt-3">주문 할인</p>
            <div className="bg-white rounded-2xl border border-stone-100 shadow-sm px-4 py-3.5 flex items-center justify-between opacity-60" aria-disabled="true">
              <span className="text-sm text-stone-600">할인 쿠폰</span>
              <span className="text-xs text-stone-500">준비 중이에요</span>
            </div>

            {/* 요청사항 */}
            <p className="font-black text-lg text-stone-800 mt-3">제조/픽업 요청사항</p>
            <div className="bg-white rounded-2xl border border-stone-100 shadow-sm px-4 py-3.5 flex flex-col gap-2">
              <select value={notePreset} onChange={e => setNotePreset(e.target.value)} aria-label="요청사항"
                className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-base bg-white" style={{ fontSize: 16 }}>
                {NOTE_PRESETS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              {notePreset === CUSTOM_NOTE && (
                <input value={customNote} maxLength={NOTE_MAX} onChange={e => setCustomNote(e.target.value)} placeholder="예: 시럽은 반만 넣어 주세요"
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-base focus:outline-none focus:border-amber-400" style={{ fontSize: 16 }} />
              )}
            </div>

            {/* 주문자 정보 — 성함은 호명·입금자명, 연락처는 주문 확인 연락용 (주문이 끝나면 파기) */}
            <p className="font-black text-lg text-stone-800 mt-3">주문자 정보</p>
            <div className="bg-white rounded-2xl border border-stone-100 shadow-sm px-4 py-3.5 flex flex-col gap-2">
              <input type="text" value={pickupName} onChange={e => setPickupName(e.target.value)} maxLength={20} placeholder="성함 (호명·입금자명으로 써요)" aria-label="성함"
                className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-base focus:outline-none focus:border-amber-400" style={{ fontSize: 16 }} />
              <input type="tel" inputMode="numeric" autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} maxLength={20} placeholder="연락처 (예: 010-1234-5678)" aria-label="연락처"
                className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-base focus:outline-none focus:border-amber-400" style={{ fontSize: 16 }} />
              {phone.trim() !== "" && !phoneDigits && <p role="alert" className="text-xs" style={{ color: "#B42318" }}>휴대전화번호를 확인해 주세요 (예: 010-1234-5678)</p>}
            </div>

            {/* 결제수단 */}
            <p className="font-black text-lg text-stone-800 mt-3">결제수단</p>
            {payment === undefined ? (
              <p className="text-sm text-stone-400 px-1">결제 방법을 확인하는 중...</p>
            ) : (
              <div className="flex flex-col gap-2" role="radiogroup" aria-label="결제수단">
                {transfer && (
                  <div role="radio" aria-checked="true" className="rounded-2xl px-4 py-3.5 flex items-center justify-between" style={{ background: "#F5EFE9", border: "1.5px solid #75594C" }}>
                    <div>
                      <p className="text-sm font-bold text-stone-800">{transferLabel}</p>
                      <p className="text-xs text-stone-500 mt-0.5">주문 후 안내되는 계좌·링크로 송금해요</p>
                    </div>
                    <span className="text-xs font-bold" style={{ color: "#75594C" }}>선택됨</span>
                  </div>
                )}
                {PAYMENT_METHODS.map(m => {
                  const selected = !transfer && m.enabled && payMethod === m.id;
                  if (transfer && m.id === "ON_SITE") return null; // 송금 결제 지점은 현장 결제 칸을 감춘다
                  return (
                    <div key={m.id} role="radio" aria-checked={selected} aria-disabled={!m.enabled}
                      className="rounded-2xl px-4 py-3.5 flex items-center justify-between"
                      style={{ background: selected ? "#F5EFE9" : "#fff", border: `1.5px solid ${selected ? "#75594C" : "#E7E5E4"}`, opacity: m.enabled ? 1 : 0.55 }}>
                      <div>
                        <p className="text-sm font-bold text-stone-800">{m.label}</p>
                        <p className="text-xs text-stone-500 mt-0.5">{m.sub}</p>
                      </div>
                      {m.enabled ? <span className="text-xs font-bold" style={{ color: "#75594C" }}>{selected ? "선택됨" : ""}</span>
                        : <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-500">준비 중</span>}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="rounded-2xl px-4 py-3.5 flex items-start gap-3 mt-1" style={{ background: "#FEF3E2", border: "1px solid #F3D9AE" }}>
              <span className="text-xl leading-none mt-0.5">💳</span>
              <p className="text-sm leading-relaxed font-semibold" style={{ color: "#7A4A12" }}>{transfer ? TRANSFER_PAYMENT_NOTICE : ON_SITE_PAYMENT_NOTICE}</p>
            </div>

            {/* 결제정보 */}
            <p className="font-black text-lg text-stone-800 mt-3">결제정보</p>
            <div className="bg-white rounded-2xl border border-stone-100 shadow-sm px-4 py-3.5 flex flex-col gap-2.5">
              <div className="flex justify-between text-sm text-stone-600"><span>주문금액</span><span>{subtotal.toLocaleString()}원</span></div>
              <div className="flex justify-between text-sm text-stone-600"><span>할인금액</span><span>0원</span></div>
              <div className="border-t border-stone-100 pt-2.5 flex justify-between font-bold text-stone-800">
                <span>{transfer ? "총 결제금액 (송금)" : "총 결제금액 (매장에서 결제)"}</span><span>{finalAmount.toLocaleString()}원</span>
              </div>
            </div>

          </>
        )}

        {error && <p role="alert" className="text-sm text-red-500 bg-red-50 px-4 py-3 rounded-xl">{error}</p>}
      </div>

      {/* 하단 버튼 */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] px-4 pt-3 bg-white border-t border-stone-100"
        style={{ zIndex: 100, paddingBottom: "calc(env(safe-area-inset-bottom) + 16px)" }}>
        {groupCode ? (
          <>
            <button onClick={uploadToGroup} disabled={loading} className="w-full py-4 rounded-2xl font-bold text-base disabled:opacity-60" style={{ background: "#F4C430", color: "#1A0E05" }}>
              {loading ? "올리는 중..." : `함께오더에 올리기 · ${finalAmount.toLocaleString()}원`}
            </button>
            <button onClick={() => { setGroupMode(null); setGroupCode(null); }} className="w-full mt-2 text-xs text-stone-500 underline">
              함께오더 말고 나 혼자 주문하기
            </button>
          </>
        ) : (
          <>
            <div className="flex items-start gap-2 pb-2">
              <label className="flex items-start gap-2 flex-1 cursor-pointer">
                <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="mt-0.5 w-5 h-5 shrink-0 accent-stone-800" aria-label="개인정보 수집·이용 동의 (필수)" />
                <span className="text-xs text-stone-700 leading-snug">{PRIVACY_CONSENT_LABEL}</span>
              </label>
              <button type="button" onClick={() => setShowPrivacy(true)} className="shrink-0 text-xs font-semibold underline text-stone-600 py-0.5">내용 보기</button>
            </div>
            {orderHint && <p role="status" className="text-xs pb-1.5" style={{ color: "#B42318" }}>{orderHint}</p>}
            <button onClick={() => setShowConfirm(true)} disabled={!canOrder} className="w-full py-4 rounded-2xl text-white font-bold text-base disabled:opacity-40 flex items-center justify-center gap-2"
              style={{ background: "#75594C" }}>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-white" style={{ color: "#B42318" }}>픽업</span>
              {finalAmount.toLocaleString()}원 주문하기
            </button>
          </>
        )}
      </div>

      {/* 개인정보 수집·이용 내용 보기 */}
      {showPrivacy && (
        <div role="dialog" aria-label="개인정보 수집·이용 안내" className="fixed inset-0 flex items-end justify-center" style={{ zIndex: 210, background: "rgba(0,0,0,0.5)" }} onClick={() => setShowPrivacy(false)}>
          <div className="w-full max-w-[480px] bg-white rounded-t-3xl px-5 pt-6" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 16px)" }} onClick={e => e.stopPropagation()}>
            <p className="font-black text-lg text-stone-900">개인정보 수집·이용 안내</p>
            <dl className="mt-4 flex flex-col gap-3">
              {PRIVACY_CONSENT_DETAILS.map(d => (
                <div key={d.title} className="rounded-xl px-4 py-3" style={{ background: "#FAF8F5" }}>
                  <dt className="text-xs font-bold text-stone-500">{d.title}</dt>
                  <dd className="text-sm font-semibold text-stone-800 mt-0.5">{d.body}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs text-stone-500 mt-3 leading-relaxed">동의하지 않으면 주문할 수 없어요. 자세한 내용은 <Link href="/privacy#app" className="underline">개인정보처리방침</Link>에서 볼 수 있어요.</p>
            <button onClick={() => setShowPrivacy(false)} className="w-full mt-4 py-4 rounded-2xl font-bold text-white" style={{ background: "#75594C" }}>확인</button>
          </div>
        </div>
      )}

      {/* 주문 정보 확인 */}
      {showConfirm && (
        <div role="dialog" aria-label="주문 정보 확인" className="fixed inset-0 flex items-end justify-center" style={{ zIndex: 200, background: "rgba(0,0,0,0.5)" }} onClick={() => !loading && setShowConfirm(false)}>
          <div className="w-full max-w-[480px] bg-white rounded-t-3xl px-5 pt-6" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 16px)", maxHeight: "88vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
            <p className="font-black text-xl text-stone-900">주문 정보를 확인해 주세요!</p>
            <div className="mt-4 rounded-2xl p-4" style={{ background: "#FAF8F5" }}>
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold" style={{ color: "#75594C" }}>{store?.name ?? "지브릭커피"}</p>
                <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ background: "#FDE8E8", color: "#B42318" }}>픽업</span>
              </div>
              <ul className="mt-3 flex flex-col gap-3">
                {cart.items.map((item, i) => (
                  <li key={i}>
                    <p className="font-bold text-stone-800">{item.menuName} <span className="text-xs font-normal text-stone-500">{item.quantity}개</span></p>
                    {item.options.map(o => <p key={o.menuOptionId} className="text-xs text-stone-500">{o.optionName}</p>)}
                  </li>
                ))}
              </ul>
              {buildOrderNote(notePreset, customNote) && <p className="text-xs text-stone-600 mt-3">요청사항: {buildOrderNote(notePreset, customNote)}</p>}
              {pickupName.trim() && <p className="text-xs text-stone-600 mt-1">성함: {pickupName.trim()}</p>}
              <div className="border-t border-stone-200 mt-3 pt-3 text-sm flex flex-col gap-1.5">
                <div className="flex justify-between text-stone-600"><span>주문금액</span><span>{subtotal.toLocaleString()}원</span></div>
                <div className="flex justify-between text-stone-600"><span>할인금액</span><span>0원</span></div>
                <div className="flex justify-between font-black text-stone-900 text-base pt-1"><span>총 결제금액</span><span>{finalAmount.toLocaleString()}원</span></div>
              </div>
            </div>
            <div className="mt-3 rounded-xl px-4 py-3 text-sm font-semibold leading-relaxed" style={{ background: "#FEF3E2", color: "#7A4A12" }}>
              매장명과 주문 내역을 확인해 주세요.<br />{transfer ? TRANSFER_PAYMENT_NOTICE : ON_SITE_PAYMENT_NOTICE}
            </div>
            {error && <p role="alert" className="text-sm text-red-500 mt-3">{error}</p>}
            <div className="flex gap-2 mt-4">
              <button onClick={() => setShowConfirm(false)} disabled={loading} className="flex-1 py-4 rounded-2xl font-bold" style={{ background: "#F5EFE9", color: "#75594C" }}>닫기</button>
              <button onClick={handleOrder} disabled={loading} className="flex-1 py-4 rounded-2xl font-bold text-white disabled:opacity-60" style={{ background: "#75594C" }}>
                {loading ? "접수 중..." : "주문하기"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
