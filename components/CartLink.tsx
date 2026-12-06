"use client";

import Link from "next/link";
import { useCartItems } from "@/lib/cart/store";

export default function CartLink() {
  const count = useCartItems().reduce((sum, item) => sum + item.qty, 0);

  return (
    <Link href="/cart" className="relative shrink-0 rounded-full px-3 py-2 text-sm font-semibold hover:bg-mist">
      장바구니
      {count > 0 && (
        <span className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-cobalt px-1.5 text-xs font-bold text-white">
          <span className="sr-only">담긴 상품 </span>
          {count}
          <span className="sr-only">개</span>
        </span>
      )}
    </Link>
  );
}
