// 휴대전화번호 — 입력은 자유롭게(하이픈·공백·+82 허용) 받고, 저장은 숫자만(01012345678).

/** 국내 휴대전화번호면 숫자만 돌려주고, 아니면 null */
export function normalizeKrMobile(input: unknown): string | null {
  if (typeof input !== "string") return null;
  let d = input.replace(/[\s\-().]/g, "");
  if (d.startsWith("+82")) d = "0" + d.slice(3);
  else if (d.startsWith("82") && d.length >= 11 && !d.startsWith("0")) d = "0" + d.slice(2);
  if (!/^\d+$/.test(d)) return null;
  return /^01[016789]\d{7,8}$/.test(d) ? d : null;
}

/** 01012345678 → 010-1234-5678 */
export function formatKrMobile(digits: string): string {
  const d = digits.replace(/\D/g, "");
  if (d.length === 11) return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
  return digits;
}
