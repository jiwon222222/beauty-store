import type { Container } from "@/lib/catalog/types";

// 상품 사진 대신 쓰는 그림. 내용물 색(tint) 위에 용기 실루엣을 같은 색 계열로 그립니다.
// 외부 이미지가 없어도 상품마다 다른 그림이 나오고, 색만 봐도 제형이 짐작되도록 했습니다.

function mix(hex: string, target: string, amount: number): string {
  const parse = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = parse(hex);
  const b = parse(target);
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * amount).toString(16).padStart(2, "0")).join("")}`;
}

const INK = "#1b1f27";

export default function ProductArt({
  tint,
  container,
  className = "",
}: {
  tint: string;
  container: Container;
  className?: string;
}) {
  const body = mix(tint, INK, 0.22);
  const cap = mix(tint, INK, 0.5);
  const light = mix(tint, "#ffffff", 0.55);

  const shapes: Record<Container, React.ReactNode> = {
    bottle: (
      <>
        <rect x="47" y="14" width="26" height="18" rx="3" fill={cap} />
        <rect x="52" y="32" width="16" height="8" fill={body} />
        <rect x="34" y="40" width="52" height="96" rx="9" fill={body} />
        <rect x="42" y="74" width="36" height="34" rx="2" fill={light} />
      </>
    ),
    dropper: (
      <>
        <rect x="51" y="8" width="18" height="22" rx="9" fill={cap} />
        <rect x="45" y="30" width="30" height="11" rx="2" fill={cap} />
        <rect x="37" y="41" width="46" height="95" rx="11" fill={body} />
        <rect x="45" y="78" width="30" height="30" rx="2" fill={light} />
      </>
    ),
    jar: (
      <>
        <rect x="24" y="56" width="72" height="22" rx="5" fill={cap} />
        <rect x="28" y="78" width="64" height="56" rx="12" fill={body} />
        <rect x="42" y="94" width="36" height="22" rx="2" fill={light} />
      </>
    ),
    tube: (
      <>
        <rect x="33" y="14" width="54" height="9" rx="2" fill={cap} />
        <path d="M36 23 H84 L77 116 H43 Z" fill={body} />
        <rect x="45" y="116" width="30" height="20" rx="3" fill={cap} />
        <rect x="48" y="50" width="24" height="34" rx="2" fill={light} />
      </>
    ),
    compact: (
      <>
        <circle cx="60" cy="82" r="46" fill={cap} />
        <circle cx="60" cy="82" r="38" fill={body} />
        <circle cx="60" cy="82" r="22" fill={light} />
        <rect x="52" y="124" width="16" height="10" rx="2" fill={cap} />
      </>
    ),
    stick: (
      <>
        <path d="M48 44 a12 12 0 0 1 24 0 V84 H48 Z" fill={body} />
        <rect x="42" y="80" width="36" height="9" rx="2" fill={light} />
        <rect x="45" y="89" width="30" height="47" rx="4" fill={cap} />
      </>
    ),
  };

  return (
    <div className={`flex items-end justify-center ${className}`} style={{ backgroundColor: tint }} aria-hidden="true">
      <svg viewBox="0 0 120 150" className="h-[82%] w-auto">
        {shapes[container]}
      </svg>
    </div>
  );
}
