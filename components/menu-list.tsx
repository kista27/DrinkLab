"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Plus, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { categories, formatPrice, items, milkOptions, unitPrice, type MenuItem, type Option } from "@/lib/menu";
import { maxQuantity } from "@/lib/order";
import { publicAsset } from "@/lib/public-asset";
import { useOrder } from "./order-provider";

function OptionGroup({ title, name, options, value, onChange }: {
  title: string; name: string; options: readonly Option[]; value: number; onChange: (value: number) => void;
}) {
  return (
    <fieldset className="option-group">
      <legend>{title}</legend>
      <div className="option-list">
        {options.map(({ label, extra }, index) => (
          <label className="option" key={label}>
            <input type="radio" name={name} value={index} checked={value === index} onChange={() => onChange(index)} />
            <span>{label}{extra > 0 && <small> +{formatPrice(extra)}</small>}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function ItemDialog({ item, onClose, onAdd, returnFocus }: {
  item: MenuItem; onClose: () => void; onAdd: (name: string) => void; returnFocus: HTMLButtonElement;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [size, setSize] = useState(0);
  const [milk, setMilk] = useState(0);
  const [error, setError] = useState("");
  const { add } = useOrder();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function close() {
    ref.current?.close();
    returnFocus.focus();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (add({ itemId: item.id, size, milk })) {
      onAdd(item.name);
      close();
    } else {
      setError(`Можно добавить до ${maxQuantity} одинаковых позиций.`);
    }
  }

  return (
    <dialog
      className="item-dialog" ref={ref} aria-labelledby="item-title"
      onClose={onClose} onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
    >
      <div className="dialog-content">
        <button className="icon-button dialog-close" type="button" onClick={close} aria-label="Закрыть настройки"><X size={21} aria-hidden="true" /></button>
        <h2 id="item-title">{item.name}</h2>
        <p>{item.description}</p>
        <form onSubmit={submit}>
          {item.sizes && <OptionGroup title="Объём" name="size" options={item.sizes} value={size} onChange={setSize} />}
          {item.milk && <OptionGroup title="Молоко" name="milk" options={milkOptions} value={milk} onChange={setMilk} />}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="button button-primary dialog-submit">
            <span>Добавить в корзину</span><span>{formatPrice(unitPrice(item, size, milk))}</span>
          </button>
        </form>
      </div>
    </dialog>
  );
}

export function MenuList() {
  const [currentCategory, setCurrentCategory] = useState<MenuItem["category"]>(categories[0].id);
  const [selection, setSelection] = useState<{ item: MenuItem; trigger: HTMLButtonElement }>();
  const [notice, setNotice] = useState<{ text: string; success: boolean; id: number }>();
  const { ready, add, count, total } = useOrder();

  useEffect(() => {
    function syncCategory() {
      const target = window.location.hash.slice(1);
      const category = categories.find(({ id }) => id === target)?.id
        ?? items.find(({ id }) => id === target)?.category;
      setCurrentCategory(category ?? categories[0].id);
    }

    syncCategory();
    window.addEventListener("hashchange", syncCategory);
    return () => window.removeEventListener("hashchange", syncCategory);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(undefined), 3_000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  function notifyAdded(name: string) {
    setNotice({ text: `${name} добавлен в корзину`, success: true, id: Date.now() });
  }

  function addItem(item: MenuItem, trigger: HTMLButtonElement) {
    if (item.sizes || item.milk) {
      setSelection({ item, trigger });
    } else if (add({ itemId: item.id, size: 0, milk: 0 })) {
      notifyAdded(item.name);
    } else {
      setNotice({ text: `Можно добавить до ${maxQuantity} одинаковых позиций`, success: false, id: Date.now() });
    }
  }

  return (
    <>
      <nav className="menu-categories" aria-label="Категории меню">
        {categories.map(({ id, name }) => (
          <a key={id} href={`#${id}`} className="button button-outline" aria-current={currentCategory === id ? "location" : undefined}>{name}</a>
        ))}
      </nav>
      <div className="catalog" data-assumed>
        {categories.map((category) => (
          <section className="catalog-section" id={category.id} key={category.id} aria-labelledby={`heading-${category.id}`}>
            <h2 id={`heading-${category.id}`}>{category.name}</h2>
            <ul className="menu-list">
              {items.filter(({ category: itemCategory }) => itemCategory === category.id).map((item) => (
                <li className="menu-item" key={item.id} id={item.id}>
                  {item.photo && <div className="menu-thumb photo-frame"><Image src={publicAsset(item.photo.src)} alt="" fill sizes="110px" /></div>}
                  <div className="item-copy">
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                    <span className="item-portion">{item.portion}</span>
                  </div>
                  <div className="item-action">
                    <span className="item-price">{formatPrice(item.price)}</span>
                    {item.available === false
                      ? <span className="unavailable">Нет в наличии</span>
                      : <button
                        className="icon-button add-button" type="button" disabled={!ready}
                        onClick={(event) => addItem(item, event.currentTarget)}
                        aria-label={`Добавить — ${item.name}`}
                        aria-haspopup={item.milk || item.sizes ? "dialog" : undefined}
                      ><Plus size={21} strokeWidth={1.6} aria-hidden="true" /></button>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="catalog-cart">
        <div className="menu-notice" role="status" aria-atomic="true">
          {notice && <span key={notice.id}>{notice.success && <Check size={17} aria-hidden="true" />}{notice.text}</span>}
        </div>
        {count > 0 && <Link className="button button-primary" href="/checkout/"><ShoppingBag size={18} aria-hidden="true" /> К оформлению · {formatPrice(total)} <ArrowRight size={19} aria-hidden="true" /></Link>}
      </div>
      {selection && <ItemDialog key={selection.item.id} item={selection.item} returnFocus={selection.trigger} onClose={() => setSelection(undefined)} onAdd={notifyAdded} />}
    </>
  );
}
