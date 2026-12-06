"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { cart } from "@/lib/cart/store";
import type { Product } from "@/lib/catalog/types";
import { effectivePrice, formatWon } from "@/lib/format";
import QtyStepper from "./QtyStepper";

export default function AddToCart({ product }: { product: Product }) {
  const [option, setOption] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  const optionsRef = useRef<HTMLFieldSetElement>(null);

  const needsOption = Boolean(product.options);

  function add() {
    if (needsOption && !option) {
      // 옵션을 고르지 않고 담으면: 이유를 알려 주고 옵션 영역으로 포커스를 옮깁니다.
      setError(true);
      setAdded(null);
      optionsRef.current?.querySelector("input")?.focus();
      return;
    }
    cart.add({ productId: product.id, option, qty });
    setAdded(`${option ? `${option} ` : ""}${qty}개를 장바구니에 담았어요.`);
    setQty(1);
  }

  return (
    <div>
      {product.options && (
        <fieldset ref={optionsRef} className="mt-6" aria-describedby={error ? "option-error" : undefined}>
          <legend className="text-sm font-extrabold">옵션</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {product.options.map((o) => (
              <label
                key={o}
                className="cursor-pointer rounded-full border border-line px-4 py-2 text-sm font-semibold has-[:checked]:border-cobalt has-[:checked]:bg-cobalt has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cobalt"
              >
                <input
                  type="radio"
                  name="option"
                  value={o}
                  checked={option === o}
                  onChange={() => {
                    setOption(o);
                    setError(false);
                  }}
                  className="sr-only"
                />
                {o}
              </label>
            ))}
          </div>
          {error && (
            <p id="option-error" role="alert" className="mt-2 text-sm font-semibold text-sale">
              옵션을 먼저 골라 주세요.
            </p>
          )}
        </fieldset>
      )}

      <div className="mt-6 flex items-center justify-between gap-4">
        <span className="text-sm font-extrabold">수량</span>
        <QtyStepper value={qty} onChange={setQty} label={product.name} />
      </div>

      {/* 모바일에서는 화면 아래에 고정되는 담기 버튼 */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white p-3 lg:static lg:mt-6 lg:border-0 lg:p-0">
        <div aria-live="polite" className="text-sm">
          {added && (
            <p className="mb-2 rounded-md bg-mist px-3 py-2">
              {added}{" "}
              <Link href="/cart" className="font-bold text-cobalt underline">
                장바구니 보기
              </Link>
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={add}
          className="w-full rounded-full bg-cobalt py-3.5 text-base font-bold text-white hover:bg-cobalt-deep"
        >
          {formatWon(effectivePrice(product) * qty)} 장바구니 담기
        </button>
      </div>
    </div>
  );
}
