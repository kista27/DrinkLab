import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-shell";
import { Checkout } from "@/components/checkout";

export const metadata: Metadata = {
  title: "Заказ на самовывоз",
  description: "Корзина и время выдачи демозаказа в кофейне «Косой свет».",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <>
      <SiteHeader />
      <main className="shell inner-page checkout-page" id="main" tabIndex={-1}>
        <Checkout />
      </main>
    </>
  );
}
