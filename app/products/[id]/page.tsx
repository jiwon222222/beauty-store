import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCart from "@/components/AddToCart";
import Price from "@/components/Price";
import ProductArt from "@/components/ProductArt";
import ProductTile from "@/components/ProductTile";
import { FREE_SHIPPING_FROM, SHIPPING_FEE } from "@/lib/cart/totals";
import { PRODUCTS, getProduct } from "@/lib/catalog/products";
import { CATEGORIES } from "@/lib/catalog/types";
import { formatWon } from "@/lib/format";

type Props = { params: Promise<{ id: string }> };

// 상품 수가 정해져 있으므로 빌드할 때 모든 상세 페이지를 미리 만들어 둡니다.
export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = getProduct((await params).id);
  return product ? { title: `${product.brand} ${product.name}`, description: product.summary } : {};
}

export default async function ProductPage({ params }: Props) {
  const product = getProduct((await params).id);
  if (!product) notFound();

  const category = CATEGORIES.find((c) => c.id === product.category)!;
  const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  return (
    <>
      <nav aria-label="현재 위치" className="text-sm text-sub">
        <Link href="/" className="hover:underline">
          전체
        </Link>
        <span aria-hidden="true" className="mx-1.5">
          /
        </span>
        <Link href={`/?cat=${category.id}`} className="hover:underline">
          {category.label}
        </Link>
      </nav>

      <div className="mt-4 lg:grid lg:grid-cols-2 lg:gap-12">
        <ProductArt tint={product.tint} container={product.container} className="aspect-square rounded-md lg:sticky lg:top-24" />

        <div className="mt-6 lg:mt-0">
          <p className="text-sm font-bold text-sub">{product.brand}</p>
          <h1 className="mt-1 text-2xl font-extrabold leading-tight sm:text-3xl">{product.name}</h1>
          <p className="mt-2 text-sm text-sub">
            <span aria-hidden="true">★ </span>
            <span className="sr-only">평점 </span>
            {product.rating.toFixed(1)}
            <span className="ml-2">리뷰 {product.reviewCount.toLocaleString("ko-KR")}</span>
          </p>

          <div className="mt-5">
            <Price product={product} size="lg" />
          </div>

          <p className="mt-5 max-w-prose leading-relaxed">{product.summary}</p>

          <AddToCart product={product} />

          <dl className="mt-8 divide-y divide-line border-y border-line text-sm">
            <div className="flex gap-4 py-3">
              <dt className="w-20 shrink-0 font-bold">용량</dt>
              <dd>{product.volume}</dd>
            </div>
            {product.concerns.length > 0 && (
              <div className="flex gap-4 py-3">
                <dt className="w-20 shrink-0 font-bold">피부 고민</dt>
                <dd>{product.concerns.join(", ")}</dd>
              </div>
            )}
            <div className="flex gap-4 py-3">
              <dt className="w-20 shrink-0 font-bold">배송</dt>
              <dd>
                {formatWon(FREE_SHIPPING_FROM)} 이상 무료, 그 미만은 {formatWon(SHIPPING_FEE)}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-lg font-extrabold">다른 {category.label}</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4">
            {related.map((p) => (
              <li key={p.id}>
                <ProductTile product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
