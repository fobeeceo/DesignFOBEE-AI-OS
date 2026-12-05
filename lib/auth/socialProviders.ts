/**
 * 로그인 화면에 보일 소셜 로그인 버튼. 설정이 끝난 것만 여기에 넣는다.
 *
 * 2026-12-05 확인 (대표 지시: 켜기 전까지 숨김):
 * - apple·google·kakao: 로그인 서버(Supabase "Design FOBEE AI")에서 "provider is not enabled"
 * - naver: 운영 환경에 네이버 Client ID가 비어 있음
 * → 누르면 오류만 나므로 모두 숨겼다. 설정을 마치고 실제로 로그인되는지 확인한 뒤 추가한다.
 */
export type SocialProvider = "apple" | "google" | "kakao" | "naver";

export const ENABLED_SOCIAL_PROVIDERS: readonly SocialProvider[] = [];
