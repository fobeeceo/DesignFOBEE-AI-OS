// 주문 요청사항 — 고르면 주문 메모(주방 주문서에 찍힘)로 들어간다. 직접 입력은 100자까지(서버가 정리).
export const NOTE_PRESETS = ["요청사항 없음", "얼음 적게", "얼음 많이", "연하게", "진하게", "직접 입력"] as const;
export const CUSTOM_NOTE = "직접 입력";
export const NOTE_MAX = 100;

/** 고른 요청사항과 직접 입력으로 주문 메모를 만든다 — 없으면 undefined */
export function buildOrderNote(preset: string, custom: string): string | undefined {
  if (preset === "요청사항 없음" || !preset) return undefined;
  const text = (preset === CUSTOM_NOTE ? custom : preset).trim().slice(0, NOTE_MAX);
  return text || undefined;
}
