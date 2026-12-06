import { describe, expect, it } from "vitest";
import {
  DEFAULT_FILTER,
  activeCount,
  applyFilter,
  facetCounts,
  parseFilter,
  toQuery,
  toggle,
  type FilterState,
} from "@/lib/catalog/filter";
import { BRANDS, PRODUCTS } from "@/lib/catalog/products";
import { discountRate, effectivePrice, formatWon } from "@/lib/format";

const state = (patch: Partial<FilterState>): FilterState => ({ ...DEFAULT_FILTER, ...patch });
const parse = (qs: string) => parseFilter(new URLSearchParams(qs), BRANDS);

describe("format", () => {
  it("금액과 할인율", () => {
    expect(formatWon(14400)).toBe("14,400원");
    expect(discountRate({ price: 18000, salePrice: 14400 })).toBe(20);
    expect(discountRate({ price: 18000 })).toBe(0);
    expect(effectivePrice({ price: 18000, salePrice: 14400 })).toBe(14400);
  });
});

describe("상품 데이터", () => {
  it("id 가 겹치지 않고 가격이 올바르다", () => {
    expect(new Set(PRODUCTS.map((p) => p.id)).size).toBe(PRODUCTS.length);
    for (const p of PRODUCTS) {
      expect(p.price).toBeGreaterThan(0);
      if (p.salePrice !== undefined) expect(p.salePrice).toBeLessThan(p.price);
    }
  });
});

describe("URL 쿼리 ↔ 필터 상태", () => {
  it("쿼리를 상태로 읽는다", () => {
    expect(parse("cat=serum&brand=데모랩,가상소&price=15to25&concern=보습,진정&sale=1&q=앰플&sort=price-asc")).toEqual({
      cat: "serum",
      brands: ["데모랩", "가상소"],
      price: "15to25",
      concerns: ["보습", "진정"],
      saleOnly: true,
      q: "앰플",
      sort: "price-asc",
    });
  });

  it("모르는 값은 버리고 기본값을 쓴다", () => {
    expect(parse("cat=shoes&brand=없는브랜드,데모랩&price=free&concern=키&sort=random&sale=yes")).toEqual(
      state({ brands: ["데모랩"] }),
    );
    expect(parse("")).toEqual(DEFAULT_FILTER);
  });

  it("기본값은 주소에서 생략하고, 다시 읽으면 같은 상태가 된다", () => {
    expect(toQuery(DEFAULT_FILTER)).toBe("");
    const s = state({ cat: "cream", brands: ["가상소"], concerns: ["보습"], saleOnly: true, sort: "discount" });
    expect(parse(toQuery(s))).toEqual(s);
  });

  it("걸린 필터 개수에 정렬은 넣지 않는다", () => {
    expect(activeCount(state({ sort: "price-asc" }))).toBe(0);
    expect(activeCount(state({ cat: "lip", brands: ["데모랩", "가상소"], saleOnly: true, q: "밤" }))).toBe(5);
  });
});

describe("필터 적용", () => {
  it("묶음 안에서는 '또는', 묶음끼리는 '그리고'", () => {
    const result = applyFilter(PRODUCTS, state({ cat: "serum", concerns: ["보습", "탄력"] }));
    expect(result.map((p) => p.id).sort()).toEqual(["s-01", "s-04", "s-05"]);
    expect(applyFilter(PRODUCTS, state({ cat: "serum", concerns: ["보습", "탄력"], brands: ["가상소"] })).map((p) => p.id)).toEqual(["s-04"]);
  });

  it("가격대는 할인가 기준이다", () => {
    // 정가 18,000원이지만 할인가 14,400원이라 '1만 5천원 미만'에 들어감
    expect(applyFilter(PRODUCTS, state({ price: "under15" })).some((p) => p.id === "t-01")).toBe(true);
    expect(applyFilter(PRODUCTS, state({ price: "15to25" })).some((p) => p.id === "t-01")).toBe(false);
  });

  it("할인 중만 보기", () => {
    const result = applyFilter(PRODUCTS, state({ saleOnly: true }));
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.salePrice !== undefined)).toBe(true);
  });

  it("검색은 브랜드와 상품명에서 띄어쓰기를 무시하고 찾는다", () => {
    expect(applyFilter(PRODUCTS, state({ q: "선크림" })).map((p) => p.id).sort()).toEqual(["u-01", "u-02"]);
    expect(applyFilter(PRODUCTS, state({ q: "글로우커버" })).map((p) => p.id)).toEqual(["b-01"]);
    expect(applyFilter(PRODUCTS, state({ q: "예시원" }))).toHaveLength(5);
    expect(applyFilter(PRODUCTS, state({ q: "없는상품" }))).toEqual([]);
  });
});

describe("정렬", () => {
  it("가격순은 할인가 기준이고 원본 배열을 바꾸지 않는다", () => {
    const before = PRODUCTS.map((p) => p.id);
    const asc = applyFilter(PRODUCTS, state({ sort: "price-asc" })).map(effectivePrice);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    const desc = applyFilter(PRODUCTS, state({ sort: "price-desc" })).map(effectivePrice);
    expect(desc).toEqual([...desc].sort((a, b) => b - a));
    expect(PRODUCTS.map((p) => p.id)).toEqual(before);
  });

  it("리뷰순, 할인율순", () => {
    expect(applyFilter(PRODUCTS, state({ sort: "reviews" }))[0].id).toBe("u-01");
    const byDiscount = applyFilter(PRODUCTS, state({ sort: "discount" }));
    expect(discountRate(byDiscount[0])).toBe(30);
    expect(discountRate(byDiscount[byDiscount.length - 1])).toBe(0);
  });
});

describe("선택지별 상품 수", () => {
  it("필터가 없으면 전체 분포", () => {
    const c = facetCounts(PRODUCTS, DEFAULT_FILTER);
    expect(c.catAll).toBe(24);
    expect(c.cat).toEqual({ toner: 4, serum: 5, cream: 4, sun: 4, base: 4, lip: 3 });
    expect(Object.values(c.brands).reduce((a, b) => a + b, 0)).toBe(24);
    expect(Object.values(c.price).reduce((a, b) => a + b, 0)).toBe(24);
  });

  it("자기 묶음의 선택은 무시하고 나머지 필터만 반영한다", () => {
    const c = facetCounts(PRODUCTS, state({ cat: "serum", brands: ["데모랩"] }));
    // 브랜드 수: 세럼 안에서 브랜드별 (데모랩을 골랐어도 다른 브랜드 숫자가 0 이 되지 않음)
    expect(c.brands).toEqual({ 데모랩: 1, 샘플리에: 1, 테스트온: 1, 가상소: 1, 예시원: 1 });
    // 카테고리 수: 데모랩 안에서 카테고리별
    expect(c.cat).toEqual({ toner: 1, serum: 1, cream: 1, base: 1, lip: 1 });
    expect(c.catAll).toBe(5);
  });
});

describe("toggle", () => {
  it("있으면 빼고 없으면 넣는다", () => {
    expect(toggle(["a"], "b")).toEqual(["a", "b"]);
    expect(toggle(["a", "b"], "a")).toEqual(["b"]);
  });
});
