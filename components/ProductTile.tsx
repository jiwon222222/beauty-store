import Link from "next/link";
import type { Product } from "@/lib/catalog/types";
import Price from "./Price";
import ProductArt from "./ProductArt";

export default function ProductTile({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.id}`} className="group block">
      <div className="relative overflow-hidden rounded-md">
        <ProductArt
          tint={product.tint}
          container={product.container}
          className="aspect-[4/5] transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {product.isNew && (
          <span className="absolute left-2 top-2 rounded-sm bg-ink px-1.5 py-0.5 text-xs font-bold text-white">신상</span>
        )}
      </div>
      <p className="mt-3 text-xs font-semibold text-sub">{product.brand}</p>
      <h3 className="mt-0.5 text-sm font-medium leading-snug group-hover:underline">{product.name}</h3>
      <div className="mt-1.5">
        <Price product={product} />
      </div>
      <p className="mt-1 text-xs text-sub">
        <span aria-hidden="true">★ </span>
        <span className="sr-only">평점 </span>
        {product.rating.toFixed(1)}
        <span className="ml-1.5">리뷰 {product.reviewCount.toLocaleString("ko-KR")}</span>
      </p>
    </Link>
  );
}
