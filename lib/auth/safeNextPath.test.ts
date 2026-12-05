import { describe, it, expect } from "vitest";
import { safeNextPath } from "./safeNextPath";

describe("safeNextPath", () => {
  it("사이트 안 경로는 그대로", () => {
    expect(safeNextPath("/hq")).toBe("/hq");
    expect(safeNextPath("/hq/geo-audit?x=1")).toBe("/hq/geo-audit?x=1");
  });
  it("외부 주소·빈 값은 홈으로", () => {
    for (const v of [null, undefined, "", "https://evil.com", "//evil.com", "/\\evil.com", "hq"]) {
      expect(safeNextPath(v)).toBe("/");
    }
  });
});
