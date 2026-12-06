import type { Metadata, Viewport } from "next";
import "@fontsource-variable/golos-text";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/playfair-display/wght-italic.css";
import { OrderProvider } from "@/components/order-provider";
import { SiteFooter } from "@/components/site-shell";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:4173";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Косой свет — спешелти-кофейня в Петербурге", template: "%s · Косой свет" },
  description: "Кофе и выпечка на Петроградской стороне. Меню и демонстрационный заказ на самовывоз.",
  openGraph: {
    title: "Косой свет — спешелти-кофейня",
    description: "Авторские напитки, выпечка и заказ на самовывоз.",
    type: "website",
    locale: "ru_RU",
  },
  other: { "page-type": "place", "site-kind": "other", "page-kind": "place" },
};

export const viewport: Viewport = { themeColor: "#f7f1e7" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" data-type="place">
      <body>
        <OrderProvider>
          {children}
          <SiteFooter />
        </OrderProvider>
      </body>
    </html>
  );
}
