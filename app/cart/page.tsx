import type { Metadata } from "next";
import CartView from "@/components/CartView";

export const metadata: Metadata = { title: "장바구니" };

export default function CartPage() {
  return (
    <>
      <h1 className="text-2xl font-extrabold">장바구니</h1>
      <CartView />
    </>
  );
}
