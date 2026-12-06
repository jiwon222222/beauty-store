import { describe, expect, it } from "vitest";
import {
  FREE_SHIPPING_FROM,
  MAX_QTY,
  SHIPPING_FEE,
  addItem,
  computeTotals,
  lineKey,
  removeItem,
  sanitize,
  setQty,
  type CartItem,
} from "@/lib/cart/totals";

const toner: CartItem = { productId: "t-01", option: null, qty: 1 }; // 18,000 → 14,400
const cushion21: CartItem = { productId: "b-01", option: "21호 아이보리", qty: 1 }; // 29,000 → 23,200
const cushion23: CartItem = { productId: "b-01", option: "23호 샌드", qty: 1 };

describe("장바구니 담기", () => {
  it("같은 상품·같은 옵션은 수량을 합치고, 옵션이 다르면 줄을 나눈다", () => {
    let items = addItem([], toner);
    items = addItem(items, { ...toner, qty: 2 });
    expect(items).toEqual([{ ...toner, qty: 3 }]);

    items = addItem(addItem([], cushion21), cushion23);
    expect(items).toHaveLength(2);
    expect(lineKey(items[0])).not.toBe(lineKey(items[1]));
  });

  it("수량은 1~10 사이로 제한한다", () => {
    expect(addItem([], { ...toner, qty: 99 })[0].qty).toBe(MAX_QTY);
    expect(addItem([{ ...toner, qty: 9 }], { ...toner, qty: 5 })[0].qty).toBe(MAX_QTY);
    expect(setQty([toner], lineKey(toner), 0)[0].qty).toBe(1);
    expect(setQty([toner], lineKey(toner), 3.7)[0].qty).toBe(3);
  });

  it("원본 배열을 바꾸지 않는다", () => {
    const original = [toner];
    addItem(original, toner);
    setQty(original, lineKey(toner), 5);
    removeItem(original, lineKey(toner));
    expect(original).toEqual([{ productId: "t-01", option: null, qty: 1 }]);
  });
});

describe("금액 계산", () => {
  it("빈 장바구니는 배송비도 0", () => {
    expect(computeTotals([])).toMatchObject({ count: 0, subtotal: 0, shipping: 0, total: 0, untilFreeShipping: 0 });
  });

  it("3만원 미만이면 배송비가 붙고 남은 금액을 알려 준다", () => {
    const t = computeTotals([toner]);
    expect(t).toMatchObject({
      count: 1,
      listTotal: 18000,
      discount: 3600,
      subtotal: 14400,
      shipping: SHIPPING_FEE,
      total: 17400,
      untilFreeShipping: FREE_SHIPPING_FROM - 14400,
    });
  });

  it("할인 적용 후 금액이 3만원 이상이면 무료 배송", () => {
    const t = computeTotals([toner, cushion21]);
    expect(t.subtotal).toBe(37600);
    expect(t.shipping).toBe(0);
    expect(t.total).toBe(37600);
    expect(t.untilFreeShipping).toBe(0);
    expect(t.discount).toBe(3600 + 5800);
  });

  it("딱 3만원이면 무료 배송", () => {
    // 15,000원 선크림 2개
    expect(computeTotals([{ productId: "u-01", option: null, qty: 2 }])).toMatchObject({ subtotal: 30000, shipping: 0 });
  });

  it("없어진 상품은 건너뛴다", () => {
    expect(computeTotals([{ productId: "gone", option: null, qty: 1 }, toner]).lines).toHaveLength(1);
  });
});

describe("저장된 값 검증", () => {
  it("모양이 잘못된 항목을 버린다", () => {
    expect(
      sanitize([
        toner,
        { productId: "t-01", option: null, qty: "2" },
        { productId: "gone", option: null, qty: 1 },
        { productId: "b-01", option: "99호", qty: 1 }, // 없는 옵션
        { productId: "b-01", option: null, qty: 1 }, // 옵션이 필요한 상품
        null,
        cushion21,
        { productId: "u-01", option: "아무거나", qty: 500 }, // 옵션 없는 상품은 옵션을 지우고, 수량은 제한
      ]),
    ).toEqual([toner, cushion21, { productId: "u-01", option: null, qty: MAX_QTY }]);
    expect(sanitize("not an array")).toEqual([]);
    expect(sanitize(null)).toEqual([]);
  });
});
