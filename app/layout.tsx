import type { Metadata, Viewport } from "next";
import "@fontsource/dela-gothic-one/latin-400.css";
import "@fontsource-variable/golos-text";
import { OrderProvider } from "@/components/order-provider";
import { SiteSidebar } from "@/components/site-shell";
import { labDrinks, themeStorageKey } from "@/lib/drink-lab";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:4173";
const restoreTheme = `
  try {
    const theme = localStorage.getItem(${JSON.stringify(themeStorageKey)});
    if (${JSON.stringify(labDrinks.map(({ theme }) => theme))}.includes(theme)) {
      document.documentElement.dataset.drinkTheme = theme;
    }
  } catch {}
`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "DrinkLab — кофе и чай в Петербурге", template: "%s · DrinkLab" },
  description: "Кофе и выпечка на Петроградской стороне. Меню и демонстрационный заказ на самовывоз.",
  openGraph: {
    title: "DrinkLab — кофе и чай в Петербурге",
    description: "Авторские напитки, выпечка и заказ на самовывоз.",
    type: "website",
    locale: "ru_RU",
  },
  other: { "page-type": "place", "site-kind": "other", "page-kind": "place" },
};

export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" data-type="place" data-drink-theme={labDrinks[0].theme} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: restoreTheme }} />
      </head>
      <body>
        <OrderProvider>
          <a className="skip-link" href="#main">К содержанию</a>
          <div className="site-frame">
            <SiteSidebar />
            <main className="site-content" id="main" tabIndex={-1}>{children}</main>
          </div>
        </OrderProvider>
      </body>
    </html>
  );
}
