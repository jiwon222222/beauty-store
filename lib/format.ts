import type { Product } from "./catalog/types";

const won = new Intl.NumberFormat("ko-KR");

export function formatWon(amount: number): string {
  return `${won.format(amount)}원`;
}

/** 실제로 내는 가격 */
export function effectivePrice(p: Pick<Product, "price" | "salePrice">): number {
  return p.salePrice ?? p.price;
}

/** 할인율 (%). 할인이 없으면 0 */
export function discountRate(p: Pick<Product, "price" | "salePrice">): number {
  if (!p.salePrice || p.salePrice >= p.price) return 0;
  return Math.round((1 - p.salePrice / p.price) * 100);
}
