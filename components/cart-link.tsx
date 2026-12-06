"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useOrder } from "./order-provider";

export function CartLink({ className }: { className?: string }) {
  const { count } = useOrder();
  return (
    <Link className={className ? `cart-link ${className}` : "cart-link"} href="/checkout/" aria-label={`Корзина, позиций: ${count}`}>
      <ShoppingBag size={18} strokeWidth={1.6} aria-hidden="true" />
      <span className="cart-label">Корзина</span>
      <span className="cart-count" data-empty={count === 0} aria-hidden="true">{count}</span>
    </Link>
  );
}
