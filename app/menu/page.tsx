import type { Metadata } from "next";
import { MenuList } from "@/components/menu-list";

export const metadata: Metadata = {
  title: "Меню кофейни",
  description: "Классический кофе, авторские напитки, чай и выпечка. Соберите демозаказ на самовывоз.",
};

export default function MenuPage() {
  return (
    <div className="shell inner-page">
      <div className="page-intro" data-enter>
        <h1>Меню кофейни</h1>
        <p>Выберите кофе и выпечку, а время самовывоза укажите при оформлении.</p>
      </div>
      <MenuList />
    </div>
  );
}
