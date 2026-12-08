import type { Metadata } from "next";
import { Checkout } from "@/components/checkout";

export const metadata: Metadata = {
  title: "Заказ на самовывоз",
  description: "Корзина и время выдачи демозаказа в кофейне DrinkLab.",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <div className="shell inner-page checkout-page">
      <Checkout />
    </div>
  );
}
