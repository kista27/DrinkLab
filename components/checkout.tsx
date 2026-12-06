"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, Clock3, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { formatPickup, getPickupDays } from "@/lib/hours";
import { formatPrice } from "@/lib/menu";
import { entryKey, maxQuantity, type Receipt } from "@/lib/order";
import { useOrder } from "./order-provider";

function CartContents() {
  const { lines, setQuantity } = useOrder();
  return (
    <section className="cart-contents" aria-labelledby="cart-title">
      <h2 id="cart-title">Корзина</h2>
      <ul className="checkout-items">
        {lines.map((line) => {
          const key = entryKey(line);
          return (
            <li className="checkout-line" key={key}>
              <div><h3>{line.name}</h3><p>{line.options}</p></div>
              <div className="quantity-controls">
                <button className="icon-button" type="button" aria-label={`Уменьшить — ${line.name}, ${line.options}`} disabled={line.quantity === 1} onClick={() => setQuantity(key, line.quantity - 1)}><Minus size={16} aria-hidden="true" /></button>
                <span aria-label={`Количество: ${line.quantity}`}>{line.quantity}</span>
                <button className="icon-button" type="button" aria-label={`Увеличить — ${line.name}, ${line.options}`} disabled={line.quantity === maxQuantity} onClick={() => setQuantity(key, line.quantity + 1)}><Plus size={16} aria-hidden="true" /></button>
              </div>
              <strong className="line-total">{formatPrice(line.price * line.quantity)}</strong>
              <button className="icon-button remove-button" type="button" aria-label={`Удалить — ${line.name}, ${line.options}`} onClick={() => setQuantity(key, 0)}><Trash2 size={17} strokeWidth={1.6} aria-hidden="true" /></button>
            </li>
          );
        })}
      </ul>
      <Link className="checkout-back" href="/menu/"><ArrowLeft size={16} aria-hidden="true" /> Вернуться в меню</Link>
    </section>
  );
}

function PickupForm() {
  const [now, setNow] = useState<number>();
  const [date, setDate] = useState<string>();
  const [pickup, setPickup] = useState("");
  const [error, setError] = useState("");
  const selectRef = useRef<HTMLSelectElement>(null);
  const { total, confirm } = useOrder();

  useEffect(() => {
    const refresh = () => setNow(Date.now());
    refresh();
    const timer = window.setInterval(refresh, 15_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const days = now === undefined ? [] : getPickupDays(now);
  const selectedDay = days.find((day) => day.date === date && day.slots.length) ?? days.find((day) => day.slots.length);
  const hasSelectedSlot = selectedDay?.slots.some(({ timestamp }) => String(timestamp) === pickup);
  const slotExpired = Boolean(pickup && !hasSelectedSlot);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pickup && confirm(Number(pickup))) return;
    setError(pickup ? "Это время уже недоступно. Выберите другое." : "Выберите время выдачи.");
    setNow(Date.now());
    selectRef.current?.focus();
  }

  return (
    <form className="pickup-panel" onSubmit={submit} noValidate aria-labelledby="pickup-title">
      <h2 id="pickup-title">Самовывоз</h2>
      <p className="pickup-location">Санкт-Петербург, Петроградская сторона</p>
      <fieldset className="option-group date-group">
        <legend>День выдачи</legend>
        <div className="option-list">
          {days.map((day) => (
            <label key={day.date} className="option">
              <input type="radio" name="pickup-date" checked={selectedDay?.date === day.date} disabled={day.slots.length === 0}
                onChange={() => { setDate(day.date); setPickup(""); setError(""); setNow(Date.now()); }} />
              <span>{day.label}</span>
            </label>
          ))}
        </div>
        {days[0]?.slots.length === 0 && <p className="field-note">На сегодня свободного времени нет.</p>}
      </fieldset>
      <div className="time-field">
        <label htmlFor="pickup-time">Время выдачи</label>
        <div className="select-wrap">
          <Clock3 size={18} aria-hidden="true" />
          <select ref={selectRef} id="pickup-time" value={hasSelectedSlot ? pickup : ""} disabled={!selectedDay}
            aria-invalid={Boolean(error || slotExpired)} aria-describedby="pickup-feedback"
            onChange={(event) => { setPickup(event.target.value); setError(""); }}>
            <option value="">Выбрать время</option>
            {selectedDay?.slots.map(({ timestamp, time }) => <option value={timestamp} key={timestamp}>{time}</option>)}
          </select>
        </div>
        <p id="pickup-feedback" className={error || slotExpired ? "form-error" : "field-note"} aria-live="polite">
          {error || (slotExpired ? "Это время уже недоступно. Выберите другое." : "Время указано по Санкт-Петербургу.")}
        </p>
      </div>
      <div className="checkout-total" aria-live="polite"><span>Итого</span><strong>{formatPrice(total)}</strong></div>
      <p className="demo-note">Демозаказ без оплаты. Данные заказа сохраняются в этом браузере.</p>
      <button className="button button-primary confirm-button" type="submit" disabled={!selectedDay}>
        Оформить демозаказ <ArrowUpRight size={19} aria-hidden="true" />
      </button>
    </form>
  );
}

function ReceiptView({ receipt }: { receipt: Receipt }) {
  const { resetReceipt } = useOrder();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);

  return (
    <section className="receipt-view">
      <div className="receipt" data-enter>
        <div className="receipt-check"><Check size={26} strokeWidth={1.8} aria-hidden="true" /></div>
        <h1 ref={heading} tabIndex={-1}>Заказ оформлен</h1>
        <p className="receipt-id">Демозаказ № {receipt.number}</p>
        <dl className="receipt-pickup"><div><dt>Самовывоз</dt><dd>{formatPickup(receipt.pickup)}</dd></div></dl>
        <ul className="receipt-lines">
          {receipt.lines.map((line) => <li key={entryKey(line)}><div><strong>{line.quantity} × {line.name}</strong><p>{line.options}</p></div><span>{formatPrice(line.price * line.quantity)}</span></li>)}
        </ul>
        <div className="checkout-total"><span>Итого</span><strong>{formatPrice(receipt.total)}</strong></div>
        <p className="demo-note">Демонстрационный чек · без оплаты</p>
      </div>
      <Link href="/menu/" className="button button-outline" onClick={resetReceipt}>Собрать новый заказ <ArrowUpRight size={17} aria-hidden="true" /></Link>
    </section>
  );
}

export function Checkout() {
  const { ready, lines, receipt } = useOrder();
  if (ready && receipt && lines.length === 0) return <ReceiptView receipt={receipt} />;

  return (
    <>
      <div className="page-intro" data-enter><h1>Ваш заказ</h1></div>
      {!ready ? <p className="loading-order" role="status">Загружаем корзину…</p> : lines.length > 0 ? (
        <div className="checkout-grid"><CartContents /><PickupForm /></div>
      ) : (
        <div className="empty-order">
          <ShoppingBag size={30} strokeWidth={1.4} aria-hidden="true" />
          <h2>Корзина пуста</h2>
          <p>Выберите напитки и выпечку в меню кофейни.</p>
          <Link className="button button-primary" href="/menu/">Перейти в меню <ArrowUpRight size={18} aria-hidden="true" /></Link>
        </div>
      )}
    </>
  );
}
