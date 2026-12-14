import { beforeEach, describe, expect, it, vi } from "vitest";

const findById = vi.fn();
const cancelPending = vi.fn();
vi.mock("@/lib/gbrick/repositories/supabase", () => ({
  sbOrderRepo: { findById: (...a: unknown[]) => findById(...a) },
  cancelPendingOrderByCustomer: (...a: unknown[]) => cancelPending(...a),
}));

import { POST } from "@/app/api/gbrick/orders/[orderId]/cancel/route";

const call = (id = "o1") => POST(new Request("http://x") as never, { params: Promise.resolve({ orderId: id }) });

describe("POST /api/gbrick/orders/:id/cancel (손님 취소: 접수 전만)", () => {
  beforeEach(() => { findById.mockReset(); cancelPending.mockReset(); });

  it("없는 주문은 404", async () => {
    findById.mockResolvedValue(null);
    expect((await call()).status).toBe(404);
  });
  it("PENDING 이면 취소한다", async () => {
    findById.mockResolvedValue({ id: "o1", status: "PENDING" });
    cancelPending.mockResolvedValue(true);
    const res = await call();
    expect(res.status).toBe(200);
    expect(cancelPending).toHaveBeenCalledWith("o1");
  });
  it.each(["CONFIRMED", "PREPARING", "READY", "PICKED_UP"])("%s 는 앱에서 취소 불가(409)", async (status) => {
    findById.mockResolvedValue({ id: "o1", status });
    const res = await call();
    expect(res.status).toBe(409);
    expect(cancelPending).not.toHaveBeenCalled();
  });
  it("조회 직후 매장이 접수해 조건부 UPDATE 가 실패하면 409", async () => {
    findById.mockResolvedValue({ id: "o1", status: "PENDING" });
    cancelPending.mockResolvedValue(false);
    expect((await call()).status).toBe(409);
  });
  it("이미 취소된 주문은 200(멱등)", async () => {
    findById.mockResolvedValue({ id: "o1", status: "CANCELLED" });
    expect((await call()).status).toBe(200);
    expect(cancelPending).not.toHaveBeenCalled();
  });
  it("DB 오류는 500", async () => {
    findById.mockRejectedValue(new Error("db"));
    expect((await call()).status).toBe(500);
  });
});
