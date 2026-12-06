import type { Product } from "./types";

// 가상의 상품 데이터입니다. 브랜드, 상품, 가격, 평점, 리뷰 수 모두 실제가 아닙니다.
// 실제 서비스라면 이 파일 대신 API 응답이 들어옵니다.

export const PRODUCTS: Product[] = [
  // 토너
  { id: "t-01", brand: "데모랩", name: "시카 카밍 토너", category: "toner", volume: "200ml", price: 18000, salePrice: 14400, rating: 4.7, reviewCount: 1284, concerns: ["진정", "보습"], tint: "#BFE3D0", container: "bottle", summary: "병풀 추출물이 든 물 제형 토너. 세안 직후 화장솜 없이 손으로 두드려 바릅니다." },
  { id: "t-02", brand: "테스트온", name: "AHA BHA 클리어 토너", category: "toner", volume: "150ml", price: 16000, rating: 4.4, reviewCount: 512, concerns: ["모공"], tint: "#CFE8F5", container: "bottle", summary: "각질 케어용 토너. 저녁에만, 주 2~3회로 시작하세요." },
  { id: "t-03", brand: "가상소", name: "쌀겨 밀키 토너", category: "toner", volume: "300ml", price: 22000, salePrice: 17600, rating: 4.8, reviewCount: 2210, concerns: ["보습", "톤 개선"], tint: "#F1EBDD", container: "bottle", summary: "우윳빛 에멀전 토너. 건조한 계절에 여러 번 겹쳐 바르기 좋습니다." },
  { id: "t-04", brand: "예시원", name: "어성초 진정 패드", category: "toner", volume: "70매", price: 19500, rating: 4.5, reviewCount: 876, concerns: ["진정", "모공"], tint: "#D7E7B5", container: "jar", isNew: true, summary: "토너가 적셔진 패드. 붉어진 부위에 3분간 올려 두는 팩으로도 씁니다." },

  // 세럼
  { id: "s-01", brand: "데모랩", name: "레티놀 0.1 나이트 세럼", category: "serum", volume: "30ml", price: 32000, rating: 4.3, reviewCount: 431, concerns: ["탄력"], tint: "#F3D48A", container: "dropper", summary: "저녁 전용 세럼. 다음 날 아침에는 선크림을 꼭 바르세요." },
  { id: "s-02", brand: "샘플리에", name: "비타C 15 브라이트닝 앰플", category: "serum", volume: "30ml", price: 28000, salePrice: 22400, rating: 4.6, reviewCount: 1502, concerns: ["톤 개선"], tint: "#F7C873", container: "dropper", summary: "순수 비타민 C 앰플. 개봉 후에는 냉장 보관하고 6개월 안에 쓰세요." },
  { id: "s-03", brand: "테스트온", name: "나이아신아마이드 10 세럼", category: "serum", volume: "30ml", price: 15900, rating: 4.5, reviewCount: 980, concerns: ["톤 개선", "모공"], tint: "#DDE3F3", container: "dropper", summary: "가벼운 물 제형 세럼. 아침저녁 어느 단계에나 넣기 쉽습니다." },
  { id: "s-04", brand: "가상소", name: "히알루론 워터 앰플", category: "serum", volume: "50ml", price: 24000, salePrice: 16800, rating: 4.7, reviewCount: 3120, concerns: ["보습"], tint: "#BFDDF2", container: "dropper", summary: "끈적임 없는 수분 앰플. 토너 다음, 크림 전에 바릅니다." },
  { id: "s-05", brand: "예시원", name: "펩타이드 탄력 세럼", category: "serum", volume: "30ml", price: 38000, rating: 4.4, reviewCount: 265, concerns: ["탄력"], tint: "#E9C9D6", container: "dropper", isNew: true, summary: "쫀쫀한 젤 제형 세럼. 눈가와 팔자 주름 부위에 한 번 더 덧바릅니다." },

  // 크림
  { id: "c-01", brand: "데모랩", name: "세라마이드 장벽 크림", category: "cream", volume: "80ml", price: 26000, rating: 4.8, reviewCount: 1873, concerns: ["보습", "진정"], tint: "#F4EFE6", container: "jar", summary: "묵직한 보습 크림. 레티놀이나 각질 케어를 한 날 마지막 단계로 좋습니다." },
  { id: "c-02", brand: "가상소", name: "수분 젤 크림", category: "cream", volume: "100ml", price: 21000, salePrice: 16800, rating: 4.6, reviewCount: 1422, concerns: ["보습"], tint: "#C9E6EE", container: "jar", summary: "산뜻한 젤 크림. 지성 피부나 여름철 아침에 잘 맞습니다." },
  { id: "c-03", brand: "예시원", name: "병풀 수딩 크림", category: "cream", volume: "50ml", price: 19000, rating: 4.5, reviewCount: 640, concerns: ["진정"], tint: "#CFE5C3", container: "tube", summary: "튜브형 진정 크림. 붉어진 부위에만 얇게 덧바르기 편합니다." },
  { id: "c-04", brand: "샘플리에", name: "콜라겐 탄력 크림", category: "cream", volume: "50ml", price: 42000, salePrice: 33600, rating: 4.3, reviewCount: 318, concerns: ["탄력"], tint: "#F2D9C7", container: "jar", summary: "밤에 바르는 영양 크림. 소량을 손바닥에 녹여 눌러 바릅니다." },

  // 선케어
  { id: "u-01", brand: "테스트온", name: "데일리 워터 선크림 SPF50+ PA++++", category: "sun", volume: "50ml", price: 15000, rating: 4.7, reviewCount: 4031, concerns: ["보습"], tint: "#FBEFB4", container: "tube", summary: "백탁 없는 워터 제형. 야외에서는 2시간마다 덧바르세요." },
  { id: "u-02", brand: "테스트온", name: "마일드 미네랄 선크림 SPF50+ PA++++", category: "sun", volume: "50ml", price: 17000, salePrice: 13600, rating: 4.5, reviewCount: 1190, concerns: ["진정"], tint: "#F6F0DC", container: "tube", summary: "무기 자외선 차단제. 약한 톤 보정이 있어 맨얼굴에 바르기 좋습니다." },
  { id: "u-03", brand: "가상소", name: "톤업 선 베이스 SPF50+ PA++++", category: "sun", volume: "40ml", price: 18500, rating: 4.2, reviewCount: 388, concerns: ["톤 개선"], tint: "#F6DCE0", container: "tube", summary: "분홍빛 톤업 선크림. 파운데이션 전 베이스로 씁니다." },
  { id: "u-04", brand: "예시원", name: "선 스틱 SPF50+ PA++++", category: "sun", volume: "20g", price: 14000, rating: 4.4, reviewCount: 702, concerns: [], tint: "#FFE9A8", container: "stick", isNew: true, summary: "손에 묻히지 않고 덧바르는 스틱. 화장 위에는 가볍게 눌러 바릅니다." },

  // 베이스
  { id: "b-01", brand: "샘플리에", name: "글로우 커버 쿠션", category: "base", volume: "15g", price: 29000, salePrice: 23200, rating: 4.6, reviewCount: 2644, concerns: ["보습"], options: ["17호 포슬린", "21호 아이보리", "23호 샌드"], tint: "#EBCDB2", container: "compact", summary: "윤기 나는 마무리의 쿠션. 건조한 날이나 실내에서 잘 맞습니다." },
  { id: "b-02", brand: "샘플리에", name: "세미매트 핏 쿠션", category: "base", volume: "15g", price: 29000, rating: 4.5, reviewCount: 1987, concerns: [], options: ["17호 포슬린", "21호 아이보리", "23호 샌드"], tint: "#E3C2A4", container: "compact", summary: "보송한 마무리의 쿠션. 습하거나 바람 부는 날에도 덜 무너집니다." },
  { id: "b-03", brand: "데모랩", name: "스킨 핏 파운데이션", category: "base", volume: "30ml", price: 34000, rating: 4.3, reviewCount: 421, concerns: [], options: ["N1 라이트", "N2 미디엄", "W2 웜 미디엄"], tint: "#DDB896", container: "bottle", summary: "얇게 밀착되는 리퀴드 파운데이션. 스펀지로 두드려 바릅니다." },
  { id: "b-04", brand: "가상소", name: "포어 블러 프라이머", category: "base", volume: "30ml", price: 16000, salePrice: 12800, rating: 4.4, reviewCount: 903, concerns: ["모공"], tint: "#EADFD6", container: "tube", summary: "모공 요철을 메우는 프라이머. 코와 볼 안쪽에만 소량 씁니다." },

  // 립
  { id: "l-01", brand: "예시원", name: "듀이 글로우 틴트", category: "lip", volume: "4g", price: 12000, rating: 4.7, reviewCount: 3310, concerns: [], options: ["01 로지", "02 코랄", "03 베리"], tint: "#E0707F", container: "stick", summary: "물기 어린 광택의 틴트. 한 번 바르면 맑게, 두 번 바르면 선명하게 올라옵니다." },
  { id: "l-02", brand: "샘플리에", name: "벨벳 매트 립", category: "lip", volume: "3.5g", price: 14000, salePrice: 9800, rating: 4.5, reviewCount: 1650, concerns: [], options: ["01 브릭", "02 로즈우드", "03 플럼"], tint: "#B8475A", container: "stick", summary: "보송하게 마무리되는 립스틱. 립밤을 먼저 바르면 주름 끼임이 줄어듭니다." },
  { id: "l-03", brand: "데모랩", name: "시어버터 립밤", category: "lip", volume: "10g", price: 9900, rating: 4.8, reviewCount: 2890, concerns: ["보습"], tint: "#F3C9B5", container: "tube", summary: "무색 립밤. 자기 전에 도톰하게 올려 수면 팩으로 씁니다." },
];

export const BRANDS = [...new Set(PRODUCTS.map((p) => p.brand))].sort((a, b) => a.localeCompare(b, "ko"));

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
