"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { drinkLabPanelId } from "@/lib/drink-lab";
import { CartLink } from "./cart-link";

const pages = [
  { href: "/menu/", label: "Меню" },
  { href: "/about/", label: "О нас" },
] as const;

export function SiteSidebar() {
  const pathname = usePathname().replace(/\/$/, "");

  return (
    <aside className="site-sidebar" aria-label="DrinkLab">
      <div className="sidebar-brand">
        <Link className="wordmark" href="/" aria-label="DrinkLab — главная" aria-current={pathname === "" ? "page" : undefined}>DrinkLab</Link>
        <p>Кофейня в Петербурге</p>
      </div>
      <nav className="sidebar-nav" aria-label="Основная навигация">
        {pages.map(({ href, label }) => (
          <Link className="sidebar-link" key={href} href={href} aria-current={pathname === href.slice(0, -1) ? "page" : undefined}>
            {label}<ArrowRight size={19} aria-hidden="true" />
          </Link>
        ))}
        <CartLink current={pathname === "/checkout"} />
      </nav>
      <div id={drinkLabPanelId} className="sidebar-content" />
    </aside>
  );
}
