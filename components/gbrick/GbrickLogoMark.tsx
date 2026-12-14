/**
 * GBRICK 공식 심볼 — 빨간 물방울 + 흰색 굵은 G.
 * 글꼴에 의존하지 않도록 G를 path(획)로 그렸다. 어떤 기기에서도 같은 모양으로 보인다.
 * 같은 도형이 public/logo-drop.svg 에도 있다 — 바꾸면 두 곳을 함께 고친다.
 */
export const GBRICK_RED = "#D71920";

export default function GbrickLogoMark({
  size = 32,
  title = "G.BRICK COFFEE",
  className,
  style,
}: {
  /** 가로(px). 세로는 비율(100:116)에 맞춰 자동 */
  size?: number;
  title?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={Math.round((size * 116) / 100)}
      viewBox="0 0 100 116"
      role="img"
      aria-label={title}
      className={className}
      style={{ display: "block", flexShrink: 0, ...style }}
    >
      <path
        d="M50 4 C50 4 92 46 92 74 A42 42 0 1 1 8 74 C8 46 50 4 50 4 Z"
        fill={GBRICK_RED}
      />
      <path
        d="M65.4 65.0 A19.5 19.5 0 1 0 69.5 77 H49"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="12.5"
        strokeLinejoin="miter"
        strokeLinecap="butt"
      />
    </svg>
  );
}
