"use client";

import { MAX_QTY } from "@/lib/cart/totals";

export default function QtyStepper({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (next: number) => void;
  /** 화면 낭독기용: 어떤 상품의 수량인지 */
  label: string;
}) {
  const button = "grid size-9 place-items-center text-lg font-semibold disabled:text-line";
  return (
    <div className="inline-flex items-center rounded-md border border-line" role="group" aria-label={`${label} 수량`}>
      <button type="button" className={button} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="수량 줄이기">
        −
      </button>
      <output className="w-8 text-center text-sm font-bold" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className={button}
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QTY}
        aria-label="수량 늘리기"
      >
        +
      </button>
    </div>
  );
}
