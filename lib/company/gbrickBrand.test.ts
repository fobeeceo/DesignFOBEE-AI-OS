import { describe, expect, it } from "vitest";
import { GBRICK_BRAND, GBRICK_PRICE_RANGE } from "./profile";

describe("GBRICK_BRAND (대표 확인 2026-10-26, 2026-11-04 갱신)", () => {
  it("브랜드명·주소·원두·주요 메뉴가 대표 확인값과 같다", () => {
    expect(GBRICK_BRAND.nameKo).toBe("지브릭커피");
    expect(GBRICK_BRAND.nameEn).toBe("GBRICK Coffee");
    expect(GBRICK_BRAND.address.full).toBe("서울 은평구 연서로48길 12, 제각말푸르지오 5단지 상가 101호");
    // 2026-11-04 대표 결정: 아메리카노 2종(스페셜티/예가체프)으로 분리 — "자체 블렌딩 원두" 단일 표기 폐기
    expect(GBRICK_BRAND.beans).toContain("지브릭 전용 블렌드");
    expect(GBRICK_BRAND.beans).toContain("에티오피아 예가체프");
    // 2026-11-04 대표 결정: 아메리카노 2종 + 자몽 2종 → 6개 메뉴로 확장
    expect([...GBRICK_BRAND.mainMenu]).toContain("아메리카노 (스페셜티 블렌드)");
    expect([...GBRICK_BRAND.mainMenu]).toContain("아메리카노 (에티오피아 예가체프)");
    expect([...GBRICK_BRAND.mainMenu]).toContain("수제 에이드 자몽");
    expect([...GBRICK_BRAND.mainMenu]).toContain("수제티 생자몽");
    expect([...GBRICK_BRAND.mainMenu]).toContain("뱅쇼");
    expect([...GBRICK_BRAND.mainMenu]).toContain("수제 눈꽃팥빙수");
    expect([...GBRICK_BRAND.mainMenu]).toHaveLength(6);
  });

  it("팥빙수는 기온 기준 하절기 운영이며 영업 보장이 아니라고 명시한다", () => {
    expect(GBRICK_BRAND.patbingsu.basis).toContain("28℃");
    expect(GBRICK_BRAND.patbingsu.typicalMonths).toBe("4~9월경");
    expect(GBRICK_BRAND.patbingsu.note).toContain("달라질 수 있습니다");
  });

  it("원두는 OEM 생산이라 매장 로스팅으로 표현하지 않는다 (대표 확인 2026-11-17)", () => {
    expect(GBRICK_BRAND.blendSourcing).toContain("파주");
    expect(GBRICK_BRAND.blendSourcing).toContain("지브릭 블렌드");
    expect(GBRICK_BRAND.blendSourcing).not.toMatch(/직접 로스팅|매일 로스팅/);
  });

  it("베이커리·단체 주문이 대표 확인값이다 (2026-11-17)", () => {
    const names = GBRICK_BRAND.bakery.map((b) => b.name);
    expect(names).toEqual(
      expect.arrayContaining(["플레인 베이글", "아시아고 치즈 베이글", "크랜베리 스콘", "에그타르트", "마카다미아 르뱅쿠키", "햄치즈토스트"]),
    );
    expect(names).toHaveLength(17);
    expect(new Set(names).size).toBe(names.length);
    const price = (n: string) => GBRICK_BRAND.bakery.find((b) => b.name === n)?.price;
    expect(price("플레인 베이글")).toBe(2900);
    expect(price("아시아고 치즈 베이글")).toBe(3900);
    expect(price("마카다미아 르뱅쿠키")).toBe(4500);
    expect(price("허니브레드")).toBe(6500);
    expect(price("크로크무슈")).toBe(6000);
    expect(GBRICK_BRAND.groupOrder.delivery).toBe(true);
    expect(GBRICK_BRAND.groupOrder.leadTime).toContain("5시간 전");
  });

  it("매장에서 매일 굽는 품목은 스콘·팥빵·르뱅쿠키뿐이고 베이글은 아니다 (대표 확인 2026-11-18)", () => {
    const baked = GBRICK_BRAND.bakery.filter((b) => "dailyBaked" in b && b.dailyBaked).map((b) => b.name);
    expect(baked).toEqual([
      "스콘", "크랜베리 스콘", "팥빵",
      "황치즈 르뱅쿠키", "초코칩 르뱅쿠키", "레드벨벳 르뱅쿠키", "마카다미아 르뱅쿠키",
    ]);
    expect(baked.some((n) => n.includes("베이글"))).toBe(false);
  });

  it("매장 전화는 02-725-1458, 본사·가맹 번호와 구분한다 (대표 지시 2026-12-19)", () => {
    expect(GBRICK_BRAND.phone).toBe("02-725-1458");
    expect(GBRICK_BRAND.phone).not.toBe("02-517-1474");
  });

  it("뱅쇼를 무알콜로 표기하지 않는다 (대표 정정 2026-12-19)", () => {
    const all = JSON.stringify(GBRICK_BRAND);
    expect(all).not.toMatch(/무알콜|무알코올|alcohol-free|non-alcoholic|alcoholFree/i);
    const vin = GBRICK_BRAND.menu.flatMap((sec) => [...sec.items]).find((m) => m.name === "뱅쇼")!;
    expect(vin.note).toContain("소량 알코올 잔존 가능");
    expect(vin.noteEn).toContain("may contain a small amount of alcohol");
  });

  it("겨울 세트 4종은 사전 예약 표기와 함께 둔다 (대표 지시 2026-12-19)", () => {
    const sets = GBRICK_BRAND.menu.find((sec) => sec.section === "겨울 세트")!.items;
    expect(sets.map((s) => [s.name, s.price])).toEqual([
      ["아메리카노 + 붕어빵 3개", 6500],
      ["뱅쇼 + 스콘", 9900],
      ["뱅쇼 + 르뱅쿠키", 10900],
      ["라떼 + 크로크무슈", 9400],
    ]);
    expect(sets.every((s) => s.note.includes("사전 예약 시 이용 가능"))).toBe(true);
  });

  it("영업시간은 매일 09:00~21:00, 연중무휴다 (대표 확인 2026-12-03)", () => {
    expect(GBRICK_BRAND.hours.opens).toBe("09:00");
    expect(GBRICK_BRAND.hours.closes).toBe("21:00");
    expect(GBRICK_BRAND.hours.label).toContain("연중무휴");
    expect([...GBRICK_BRAND.unconfirmed]).not.toContain("영업시간");
  });

  it("대표가 확인하지 않은 항목은 값을 채우지 않고 목록으로만 둔다", () => {
    const keys = Object.keys(GBRICK_BRAND);
    for (const forbidden of ["parking"]) {
      expect(keys).not.toContain(forbidden);
    }
    expect([...GBRICK_BRAND.unconfirmed]).toEqual(expect.arrayContaining(["주차 조건"]));
    expect([...GBRICK_BRAND.unconfirmed]).not.toContain("전화번호");
  });

  it("음료·간식 메뉴는 한 곳에서 관리하고, 확인된 값만 넣는다 (2026-12-16·17)", () => {
    const items: { name: string; nameEn: string; price: number }[] = GBRICK_BRAND.menu.flatMap((sec) => [...sec.items]);
    const price = (n: string) => items.find((m) => m.name === n)?.price;
    expect(price("붕어빵 1개")).toBe(1200);
    expect(price("붕어빵 3개")).toBe(3500); // 대표 확인 2026-12-17
    expect(price("붕어빵 6개 세트")).toBe(6500);
    expect(price("아메리카노 (스페셜티 블렌드)")).toBe(3500);
    expect(price("뱅쇼")).toBe(7800);
    // 대표 확인 2026-12-17
    expect(price("딸기 말차 라떼")).toBe(5300);
    expect(price("수제 에이드 자몽")).toBe(5500);
    expect(price("수제티 생자몽")).toBe(6000);
    const bungeoppang = GBRICK_BRAND.menu.find((sec) => sec.section === "붕어빵")!.items;
    expect(bungeoppang.every((m) => m.note.includes("겨울 한정") && m.noteEn.includes("winter only"))).toBe(true);
    expect(GBRICK_BRAND.hanokVillage.distance).toBe("약 800m");
    expect(GBRICK_BRAND.hanokVillage.walk).toBe("도보 13분");
    // 모든 메뉴에 영문 이름이 있다
    expect(items.every((m) => m.nameEn.length > 0)).toBe(true);
    expect(GBRICK_BRAND.bakery.every((b) => b.nameEn.length > 0)).toBe(true);
  });

  it("영문 주소는 상가 101호(1층)이고 101동이 아니다", () => {
    expect(GBRICK_BRAND.address.en.street).toContain("Unit 101 (1F)");
    expect(GBRICK_BRAND.address.en.street).toContain("12 Yeonseo-ro 48-gil");
    expect(GBRICK_BRAND.address.en.street).not.toMatch(/Bldg/i);
  });

  it("가격대는 메뉴·베이커리 가격에서 자동 계산된다", () => {
    expect(GBRICK_PRICE_RANGE).toBe("₩1,200–₩12,000");
  });
});
