import { getProduct } from "../catalog/products";
import type { Product } from "../catalog/types";
import { effectivePrice } from "../format";

// 장바구니 금액 계산. 저장소(store.ts)와 분리된 순수 함수라 화면 없이 테스트합니다.

export interface CartItem {
  productId: string;
  /** 선택한 옵션. 옵션이 없는 상품은 null */
  option: string | null;
  qty: number;
}

export const MAX_QTY = 10;
/** 이 금액 이상이면 무료 배송 (가상의 정책) */
export const FREE_SHIPPING_FROM = 30000;
export const SHIPPING_FEE = 3000;

/** 같은 상품이라도 옵션이 다르면 다른 줄입니다 */
export const lineKey = (item: Pick<CartItem, "productId" | "option">) => `${item.productId}::${item.option ?? ""}`;

export interface CartLine extends CartItem {
  key: string;
  product: Product;
  /** 정가 × 수량 */
  listTotal: number;
  /** 실제 가격 × 수량 */
  total: number;
}

export interface CartTotals {
  lines: CartLine[];
  count: number;
  /** 정가 합계 */
  listTotal: number;
  /** 할인 금액 합계 */
  discount: number;
  /** 상품 금액 (할인 적용 후) */
  subtotal: number;
  shipping: number;
  total: number;
  /** 무료 배송까지 남은 금액. 이미 무료면 0 */
  untilFreeShipping: number;
}

export function computeTotals(items: CartItem[]): CartTotals {
  const lines: CartLine[] = [];
  for (const item of items) {
    const product = getProduct(item.productId);
    if (!product) continue; // 판매가 끝난 상품이 저장돼 있어도 깨지지 않게
    lines.push({
      ...item,
      key: lineKey(item),
      product,
      listTotal: product.price * item.qty,
      total: effectivePrice(product) * item.qty,
    });
  }

  const listTotal = lines.reduce((sum, l) => sum + l.listTotal, 0);
  const subtotal = lines.reduce((sum, l) => sum + l.total, 0);
  const shipping = lines.length === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;

  return {
    lines,
    count: lines.reduce((sum, l) => sum + l.qty, 0),
    listTotal,
    discount: listTotal - subtotal,
    subtotal,
    shipping,
    total: subtotal + shipping,
    untilFreeShipping: lines.length === 0 ? 0 : Math.max(0, FREE_SHIPPING_FROM - subtotal),
  };
}

const clampQty = (qty: number) => Math.min(MAX_QTY, Math.max(1, Math.floor(qty)));

// ── 장바구니를 바꾸는 함수들. 모두 새 배열을 돌려주고 원본은 건드리지 않습니다. ──

export function addItem(items: CartItem[], add: CartItem): CartItem[] {
  const key = lineKey(add);
  const existing = items.find((i) => lineKey(i) === key);
  if (!existing) return [...items, { ...add, qty: clampQty(add.qty) }];
  return items.map((i) => (i === existing ? { ...i, qty: clampQty(i.qty + add.qty) } : i));
}

export function setQty(items: CartItem[], key: string, qty: number): CartItem[] {
  return items.map((i) => (lineKey(i) === key ? { ...i, qty: clampQty(qty) } : i));
}

export function removeItem(items: CartItem[], key: string): CartItem[] {
  return items.filter((i) => lineKey(i) !== key);
}

/** localStorage 에서 읽은 값 검증. 모양이 맞지 않는 항목은 버립니다. */
export function sanitize(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  const result: CartItem[] = [];
  for (const raw of value) {
    const r = raw as Partial<CartItem> | null;
    if (!r || typeof r.productId !== "string" || typeof r.qty !== "number" || !Number.isFinite(r.qty)) continue;
    const product = getProduct(r.productId);
    if (!product) continue;
    const option = typeof r.option === "string" && product.options?.includes(r.option) ? r.option : null;
    if (product.options && option === null) continue; // 옵션이 필요한데 없는 항목
    result.push({ productId: r.productId, option, qty: clampQty(r.qty) });
  }
  return result;
}
