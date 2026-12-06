import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, Plus } from "lucide-react";
import { DrinkLab } from "@/components/drink-lab";
import { OpeningStatus } from "@/components/opening-status";
import { schedule } from "@/lib/hours";
import { formatPrice, signatureDrinks } from "@/lib/menu";
import { publicAsset } from "@/lib/public-asset";

export const metadata: Metadata = {
  title: { absolute: "DrinkLab — кофе и чай в Петербурге" },
  description: "Пять напитков на мраморном кольце DrinkLab. Меню и заказ на самовывоз.",
};

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <DrinkLab />

      <section className="signature-section" id="signature">
        <div className="shell wrap">
          <div className="section-heading">
            <h2>Авторские напитки</h2>
            <Link className="button button-outline" href="/menu/">Всё меню <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
          <div className="signature-grid">
            {signatureDrinks.map(({ id, name, description, photo, price, portion }) => (
              <article className="signature-card" key={id}>
                {photo && <div className="signature-photo photo-frame"><Image src={publicAsset(photo.src)} alt={photo.alt} fill sizes="(max-width: 650px) 100vw, 32vw" /></div>}
                <details className="drink-detail">
                  <summary aria-label={`Подробнее — ${name}`}>
                    <span><span className="drink-title">{name}</span><span className="drink-meta">{portion} · {formatPrice(price)}</span></span>
                    <span className="detail-toggle"><Plus size={19} strokeWidth={1.5} aria-hidden="true" /></span>
                  </summary>
                  <div className="drink-description">
                    <p>{description}</p>
                    <Link className="button button-outline" href={`/menu/#${id}`}>Выбрать в меню <ArrowUpRight size={17} aria-hidden="true" /></Link>
                  </div>
                </details>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cafe-section">
        <div className="shell wrap cafe-gallery">
          <div className="room-photo photo-frame">
            <Image src={publicAsset("/images/window.webp")} alt="Деревянный стол и мягкая скамья у окна кофейни" fill sizes="(max-width: 820px) 100vw, 58vw" />
          </div>
          <div className="cafe-copy">
            <h2>Место у окна</h2>
            <p>Утром печём круассаны и настраиваем эспрессо. В солнечный день свет ложится прямо на столы вдоль окна.</p>
          </div>
          <div className="pour-photo photo-frame">
            <Image src={publicAsset("/images/pour.webp")} alt="Эспрессо льётся из кофемашины в вишнёвую чашку" fill sizes="(max-width: 820px) 50vw, 24vw" />
          </div>
          <div className="pastry-photo photo-frame">
            <Image src={publicAsset("/images/pastry.webp")} alt="Сливочные круассаны и булочки с шоколадом на противне" fill sizes="(max-width: 820px) 50vw, 24vw" />
          </div>
        </div>
      </section>

      <section className="visit-section" id="visit">
        <div className="shell wrap visit-grid">
          <div className="visit-copy">
            <h2>Как нас найти</h2>
            <p className="visit-location">Петроградская сторона</p>
            <p className="visit-city"><MapPin size={18} aria-hidden="true" /> Санкт-Петербург</p>
            <dl className="hours-list" data-assumed>
              {schedule.map(({ days, hours }) => <div key={days}><dt>{days}</dt><dd>{hours}</dd></div>)}
            </dl>
            <OpeningStatus />
            <p className="visit-note">Кофейня вымышленная, часы работы демонстрационные.</p>
            <Link className="button button-primary visit-action" href="/menu/">Заказать на самовывоз <ArrowUpRight size={19} aria-hidden="true" /></Link>
          </div>
          <div className="visit-photo photo-frame">
            <Image src={publicAsset("/images/guest.webp")} alt="Гость с чашкой кофе за столом у солнечного окна" fill sizes="(max-width: 820px) 100vw, 45vw" />
          </div>
        </div>
      </section>
    </main>
  );
}
