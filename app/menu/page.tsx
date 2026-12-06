import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-shell";
import { MenuList } from "@/components/menu-list";

export const metadata: Metadata = {
  title: "Меню кофейни",
  description: "Классический кофе, авторские напитки, чай и выпечка. Соберите демозаказ на самовывоз.",
};

export default function MenuPage() {
  return (
    <>
      <SiteHeader />
      <main className="shell inner-page" id="main" tabIndex={-1}>
        <div className="page-intro" data-enter>
          <h1>Меню кофейни</h1>
          <p>Выберите кофе и выпечку, а время самовывоза укажите при оформлении.</p>
        </div>
        <MenuList />
      </main>
    </>
  );
}
