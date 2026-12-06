import { discountRate, effectivePrice } from "../format";
import { CATEGORIES, CONCERNS, type CategoryId, type Concern, type Product } from "./types";

// 상품 목록의 필터·정렬.
//
// 필터 상태는 전부 URL 쿼리에 둡니다 (?cat=serum&brand=데모랩&sort=price-asc).
// 새로고침해도 유지되고, 링크를 공유하면 같은 화면이 열리고, 뒤로 가기가 자연스럽게 동작합니다.
// 이 파일은 "쿼리 ↔ 상태 ↔ 결과"를 오가는 순수 함수만 담아 화면 없이 테스트할 수 있습니다.

export const PRICE_BUCKETS = [
  { id: "under15", label: "1만 5천원 미만", min: 0, max: 15000 },
  { id: "15to25", label: "1만 5천원 ~ 2만 5천원", min: 15000, max: 25000 },
  { id: "over25", label: "2만 5천원 이상", min: 25000, max: Infinity },
] as const;
export type PriceBucketId = (typeof PRICE_BUCKETS)[number]["id"];

export const SORTS = [
  { id: "recommended", label: "추천순" },
  { id: "reviews", label: "리뷰 많은순" },
  { id: "price-asc", label: "낮은 가격순" },
  { id: "price-desc", label: "높은 가격순" },
  { id: "discount", label: "할인율 높은순" },
] as const;
export type SortId = (typeof SORTS)[number]["id"];

export interface FilterState {
  cat: CategoryId | null;
  brands: string[];
  price: PriceBucketId | null;
  concerns: Concern[];
  saleOnly: boolean;
  q: string;
  sort: SortId;
}

export const DEFAULT_FILTER: FilterState = {
  cat: null,
  brands: [],
  price: null,
  concerns: [],
  saleOnly: false,
  q: "",
  sort: "recommended",
};

const list = (v: string | null) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : []);

/** URL 쿼리 → 필터 상태. 모르는 값은 조용히 버립니다 (누가 주소를 손으로 고쳐도 깨지지 않게). */
export function parseFilter(params: URLSearchParams, knownBrands: string[]): FilterState {
  const cat = params.get("cat");
  const price = params.get("price");
  const sort = params.get("sort");
  return {
    cat: CATEGORIES.some((c) => c.id === cat) ? (cat as CategoryId) : null,
    brands: list(params.get("brand")).filter((b) => knownBrands.includes(b)),
    price: PRICE_BUCKETS.some((b) => b.id === price) ? (price as PriceBucketId) : null,
    concerns: list(params.get("concern")).filter((c): c is Concern => (CONCERNS as readonly string[]).includes(c)),
    saleOnly: params.get("sale") === "1",
    q: (params.get("q") ?? "").trim().slice(0, 50),
    sort: SORTS.some((s) => s.id === sort) ? (sort as SortId) : "recommended",
  };
}

/** 필터 상태 → URL 쿼리. 기본값은 생략해 주소를 짧게 유지합니다. */
export function toQuery(state: FilterState): string {
  const p = new URLSearchParams();
  if (state.cat) p.set("cat", state.cat);
  if (state.brands.length) p.set("brand", state.brands.join(","));
  if (state.price) p.set("price", state.price);
  if (state.concerns.length) p.set("concern", state.concerns.join(","));
  if (state.saleOnly) p.set("sale", "1");
  if (state.q) p.set("q", state.q);
  if (state.sort !== "recommended") p.set("sort", state.sort);
  return p.toString();
}

/** 정렬을 뺀, 걸려 있는 필터 개수 */
export function activeCount(state: FilterState): number {
  return (
    Number(state.cat !== null) +
    state.brands.length +
    Number(state.price !== null) +
    state.concerns.length +
    Number(state.saleOnly) +
    Number(state.q !== "")
  );
}

type Facet = "cat" | "brands" | "price" | "concerns";

/**
 * 상품이 필터에 맞는지.
 * 같은 묶음 안에서는 "또는"(데모랩 또는 가상소), 묶음끼리는 "그리고"로 조합합니다.
 * @param skip 이 묶음은 검사에서 제외 (선택지별 상품 수를 셀 때 사용)
 */
export function matches(p: Product, state: FilterState, skip?: Facet): boolean {
  if (skip !== "cat" && state.cat && p.category !== state.cat) return false;
  if (skip !== "brands" && state.brands.length && !state.brands.includes(p.brand)) return false;
  if (skip !== "concerns" && state.concerns.length && !state.concerns.some((c) => p.concerns.includes(c))) return false;
  if (skip !== "price" && state.price) {
    const bucket = PRICE_BUCKETS.find((b) => b.id === state.price)!;
    const price = effectivePrice(p);
    if (price < bucket.min || price >= bucket.max) return false;
  }
  if (state.saleOnly && discountRate(p) === 0) return false;
  if (state.q) {
    const haystack = `${p.brand} ${p.name}`.toLowerCase().replace(/\s/g, "");
    if (!haystack.includes(state.q.toLowerCase().replace(/\s/g, ""))) return false;
  }
  return true;
}

/** 추천 점수: 평점이 높고 리뷰가 많을수록, 할인 중이면 조금 더 */
function score(p: Product): number {
  return p.rating * Math.log10(p.reviewCount + 10) + (discountRate(p) > 0 ? 0.5 : 0);
}

export function sortProducts(products: Product[], sort: SortId): Product[] {
  const by: Record<SortId, (a: Product, b: Product) => number> = {
    recommended: (a, b) => score(b) - score(a),
    reviews: (a, b) => b.reviewCount - a.reviewCount,
    "price-asc": (a, b) => effectivePrice(a) - effectivePrice(b),
    "price-desc": (a, b) => effectivePrice(b) - effectivePrice(a),
    discount: (a, b) => discountRate(b) - discountRate(a) || score(b) - score(a),
  };
  // 원본을 바꾸지 않도록 복사한 뒤 정렬. 동점이면 원래 순서를 유지합니다.
  return [...products].sort(by[sort]);
}

export function applyFilter(products: Product[], state: FilterState): Product[] {
  return sortProducts(products.filter((p) => matches(p, state)), state.sort);
}

export interface FacetCounts {
  cat: Record<string, number>;
  /** 카테고리를 고르지 않았을 때의 전체 수 */
  catAll: number;
  brands: Record<string, number>;
  price: Record<string, number>;
  concerns: Record<string, number>;
}

/**
 * 선택지마다 "이걸 고르면 몇 개가 나오는지"를 셉니다.
 * 자기 묶음의 현재 선택은 무시하고 나머지 필터만 적용해서 셉니다.
 * 예: 브랜드에서 데모랩을 골랐어도 가상소 옆의 숫자는 "가상소를 추가하면 늘어나는 수"여야 하기 때문입니다.
 */
export function facetCounts(products: Product[], state: FilterState): FacetCounts {
  const counts: FacetCounts = { cat: {}, catAll: 0, brands: {}, price: {}, concerns: {} };
  const inc = (rec: Record<string, number>, key: string) => (rec[key] = (rec[key] ?? 0) + 1);

  for (const p of products) {
    if (matches(p, state, "cat")) {
      counts.catAll++;
      inc(counts.cat, p.category);
    }
    if (matches(p, state, "brands")) inc(counts.brands, p.brand);
    if (matches(p, state, "concerns")) for (const c of p.concerns) inc(counts.concerns, c);
    if (matches(p, state, "price")) {
      const price = effectivePrice(p);
      const bucket = PRICE_BUCKETS.find((b) => price >= b.min && price < b.max)!;
      inc(counts.price, bucket.id);
    }
  }
  return counts;
}

/** 배열에 값이 있으면 빼고 없으면 넣습니다 (체크박스 토글용) */
export function toggle<T>(values: T[], value: T): T[] {
  return values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
}
