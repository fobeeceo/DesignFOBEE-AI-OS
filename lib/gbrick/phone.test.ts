import { describe, it, expect } from "vitest";
import { normalizeKrMobile, formatKrMobile } from "./phone";

describe("휴대전화번호", () => {
  it("여러 입력 형식을 숫자로 통일", () => {
    for (const v of ["010-1234-5678", "01012345678", "010 1234 5678", "+82 10-1234-5678", "(010)1234.5678"]) expect(normalizeKrMobile(v)).toBe("01012345678");
    expect(normalizeKrMobile("011-123-4567")).toBe("0111234567");
  });
  it("휴대전화가 아니거나 이상하면 null", () => {
    for (const v of ["", "02-517-1474", "010-123", "abc", "010-1234-56789", "0101234567a", null, undefined, 1012345678]) expect(normalizeKrMobile(v)).toBeNull();
  });
  it("보기 좋게 하이픈", () => { expect(formatKrMobile("01012345678")).toBe("010-1234-5678"); expect(formatKrMobile("0111234567")).toBe("011-123-4567"); });
});
