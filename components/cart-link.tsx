"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useOrder } from "./order-provider";

export function CartLink({ current }: { current: boolean }) {
  const { count } = useOrder();
  return (
    <Link className="sidebar-link cart-link" href="/checkout/" aria-current={current ? "page" : undefined} aria-label={`Корзина, позиций: ${count}`}>
      <span className="cart-label"><ShoppingBag size={18} strokeWidth={1.6} aria-hidden="true" />Корзина</span>
      <span className="cart-count" aria-hidden="true">{count}</span>
    </Link>
  );
}
