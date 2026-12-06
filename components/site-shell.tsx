import Link from "next/link";
import { Sun } from "lucide-react";
import { CartLink } from "./cart-link";

export function Wordmark() {
  return <><Sun size={21} strokeWidth={1.5} aria-hidden="true" /><span>Косой свет</span></>;
}

export function SiteHeader() {
  return (
    <header className="site-header nav">
      <a className="skip-link" href="#main">К содержанию</a>
      <div className="shell wrap header-layout">
        <Link className="wordmark" href="/" aria-label="Косой свет — главная"><Wordmark /></Link>
        <nav className="header-nav" aria-label="Основная навигация">
          <Link className="nav-link" href="/menu/">Меню</Link>
          <Link className="nav-link" href="/#visit">Как найти</Link>
        </nav>
        <CartLink />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer closing">
      <div className="shell wrap footer-layout">
        <div>
          <Link className="wordmark" href="/"><Wordmark /></Link>
          <p>Спешелти-кофейня на Петроградской стороне</p>
        </div>
        <nav aria-label="Навигация в подвале">
          <Link className="nav-link" href="/menu/">Меню</Link>
          <Link className="nav-link" href="/#visit">Как найти</Link>
        </nav>
        <p className="footer-note">Демонстрационный сайт вымышленной кофейни.</p>
      </div>
    </footer>
  );
}
