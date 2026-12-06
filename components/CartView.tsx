"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { cart, useCartItems } from "@/lib/cart/store";
import { FREE_SHIPPING_FROM, computeTotals } from "@/lib/cart/totals";
import { formatWon } from "@/lib/format";
import ProductArt from "./ProductArt";
import QtyStepper from "./QtyStepper";

// 서버에서는 false, 브라우저에서 화면이 연결된 뒤에는 true.
// 장바구니는 브라우저에만 있어서, 그 전까지는 "비어 있음" 대신 자리 표시를 보여 줍니다.
const noop = () => () => {};
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

export default function CartView() {
  const hydrated = useHydrated();
  const totals = computeTotals(useCartItems());
  const [notice, setNotice] = useState(false);

  if (!hydrated) {
    return <div className="mt-6 h-64 rounded-md bg-mist" aria-hidden="true" />;
  }

  if (totals.lines.length === 0) {
    return (
      <div className="mt-6 rounded-md bg-mist px-6 py-16 text-center">
        <p className="font-bold">장바구니가 비어 있어요</p>
        <p className="mt-1 text-sm text-sub">마음에 드는 상품을 담아 보세요.</p>
        <Link href="/" className="mt-5 inline-block rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white hover:bg-cobalt">
          상품 보러 가기
        </Link>
      </div>
    );
  }

  const progress = Math.min(100, Math.round((totals.subtotal / FREE_SHIPPING_FROM) * 100));

  return (
    <div className="mt-6 lg:grid lg:grid-cols-[1fr_20rem] lg:items-start lg:gap-12">
      <div>
        {/* 무료 배송까지 남은 금액 */}
        <div className="rounded-md bg-mist p-4">
          <p className="text-sm font-bold">
            {totals.untilFreeShipping > 0
              ? `${formatWon(totals.untilFreeShipping)} 더 담으면 무료 배송`
              : "무료 배송으로 보내 드려요"}
          </p>
          <div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-white"
            role="progressbar"
            aria-label="무료 배송까지"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div className="h-full rounded-full bg-cobalt transition-[width] duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <ul className="divide-y divide-line">
          {totals.lines.map((line) => (
            <li key={line.key} className="flex gap-4 py-5">
              <Link href={`/products/${line.product.id}`} className="shrink-0">
                <ProductArt tint={line.product.tint} container={line.product.container} className="h-28 w-[5.5rem] rounded-md" />
              </Link>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-sub">{line.product.brand}</p>
                <Link href={`/products/${line.product.id}`} className="text-sm font-medium hover:underline">
                  {line.product.name}
                </Link>
                {line.option && <p className="mt-0.5 text-sm text-sub">{line.option}</p>}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <QtyStepper value={line.qty} onChange={(q) => cart.setQty(line.key, q)} label={line.product.name} />
                  <p className="text-right">
                    <span className="text-base font-extrabold">{formatWon(line.total)}</span>
                    {line.listTotal > line.total && (
                      <s className="ml-1.5 text-xs text-sub">
                        <span className="sr-only">정가 </span>
                        {formatWon(line.listTotal)}
                      </s>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => cart.remove(line.key)}
                  className="mt-2 text-sm text-sub underline hover:text-ink"
                  aria-label={`${line.product.name}${line.option ? ` ${line.option}` : ""} 삭제`}
                >
                  삭제
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <section aria-label="결제 금액" className="mt-4 rounded-md border border-line p-5 lg:sticky lg:top-24 lg:mt-0">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt>상품 금액</dt>
            <dd>{formatWon(totals.listTotal)}</dd>
          </div>
          {totals.discount > 0 && (
            <div className="flex justify-between text-sale">
              <dt>할인</dt>
              <dd>-{formatWon(totals.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt>배송비</dt>
            <dd>{totals.shipping === 0 ? "무료" : formatWon(totals.shipping)}</dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-line pt-3">
            <dt className="font-extrabold">결제 예정 금액</dt>
            <dd className="text-xl font-extrabold">{formatWon(totals.total)}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={() => setNotice(true)}
          className="mt-5 w-full rounded-full bg-cobalt py-3.5 text-base font-bold text-white hover:bg-cobalt-deep"
        >
          {totals.count}개 주문하기
        </button>
        <div aria-live="polite">
          {notice && (
            <p className="mt-3 rounded-md bg-mist px-3 py-2 text-sm">
              데모라서 결제 단계는 연결되어 있지 않아요. 실제로 주문되지 않습니다.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
