import type { Product } from "@/lib/catalog/types";
import { discountRate, effectivePrice, formatWon } from "@/lib/format";

export default function Price({ product, size = "md" }: { product: Product; size?: "md" | "lg" }) {
  const rate = discountRate(product);
  const big = size === "lg";

  return (
    <p className={`flex flex-wrap items-baseline gap-x-1.5 ${big ? "text-2xl" : "text-base"}`}>
      {rate > 0 && (
        <span className="font-extrabold text-sale">
          <span className="sr-only">할인율 </span>
          {rate}%
        </span>
      )}
      <span className="font-extrabold">{formatWon(effectivePrice(product))}</span>
      {rate > 0 && (
        <s className={`font-medium text-sub ${big ? "text-base" : "text-xs"}`}>
          <span className="sr-only">정가 </span>
          {formatWon(product.price)}
        </s>
      )}
    </p>
  );
}
