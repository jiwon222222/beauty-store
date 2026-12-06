export type CategoryId = "toner" | "serum" | "cream" | "sun" | "base" | "lip";

export interface Category {
  id: CategoryId;
  label: string;
  /** 카테고리 스와치 색. 그 카테고리 제형의 대표 색입니다 */
  tint: string;
}

export const CATEGORIES: Category[] = [
  { id: "toner", label: "토너", tint: "#BFE3D0" },
  { id: "serum", label: "세럼", tint: "#F7C873" },
  { id: "cream", label: "크림", tint: "#F4EFE6" },
  { id: "sun", label: "선케어", tint: "#FBEFB4" },
  { id: "base", label: "베이스", tint: "#E3C2A4" },
  { id: "lip", label: "립", tint: "#E0707F" },
];

export const CONCERNS = ["진정", "보습", "톤 개선", "모공", "탄력"] as const;
export type Concern = (typeof CONCERNS)[number];

/** 용기 모양. 상품 그림을 그릴 때 사용 */
export type Container = "bottle" | "dropper" | "jar" | "tube" | "compact" | "stick";

export interface Product {
  id: string;
  brand: string;
  name: string;
  category: CategoryId;
  volume: string;
  /** 정가 (원) */
  price: number;
  /** 할인가 (원). 할인 중일 때만 */
  salePrice?: number;
  rating: number;
  reviewCount: number;
  concerns: Concern[];
  /** 호수·컬러 같은 선택 옵션. 없으면 단일 상품 */
  options?: string[];
  /** 내용물 색 */
  tint: string;
  container: Container;
  isNew?: boolean;
  summary: string;
}
