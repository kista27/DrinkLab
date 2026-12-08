import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { OpeningStatus } from "@/components/opening-status";
import { schedule } from "@/lib/hours";
import { publicAsset } from "@/lib/public-asset";

export const metadata: Metadata = {
  title: "О нас",
  description: "Кофейня DrinkLab на Петроградской стороне. Интерьер, часы работы и заказ на самовывоз.",
};

export default function AboutPage() {
  return (
    <>
      <div className="shell about-intro page-intro" data-enter><h1>О нас</h1></div>
      <section className="cafe-section">
        <div className="shell cafe-gallery">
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
        <div className="shell visit-grid">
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
    </>
  );
}
