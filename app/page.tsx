import type { Metadata } from "next";
import { DrinkLab } from "@/components/drink-lab";

export const metadata: Metadata = {
  title: { absolute: "DrinkLab — кофе и чай в Петербурге" },
  description: "Пять напитков на мраморном кольце DrinkLab. Меню и заказ на самовывоз.",
};

export default function Home() {
  return <DrinkLab />;
}
