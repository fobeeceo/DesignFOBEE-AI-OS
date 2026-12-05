/**
 * 로그인 후 돌아갈 주소(?redirect= / ?next=)를 우리 사이트 안의 경로로만 제한한다.
 * "//evil.com" 이나 "https://evil.com" 같은 외부 주소로 보내는 공격(open redirect)을 막는다.
 */
export function safeNextPath(raw: string | null | undefined): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return "/";
  return raw;
}
