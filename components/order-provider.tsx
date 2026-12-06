"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { getPickupDays } from "@/lib/hours";
import { entryKey, maxQuantity, orderTotal, priceEntry, type CartEntry, type PricedEntry, type Receipt, type Selection } from "@/lib/order";

type OrderState = { cart: CartEntry[]; receipt: Receipt | null };
type OrderContext = {
  ready: boolean;
  lines: PricedEntry[];
  count: number;
  total: number;
  receipt: Receipt | null;
  add: (selection: Selection) => boolean;
  setQuantity: (key: string, quantity: number) => void;
  confirm: (pickup: number) => boolean;
  resetReceipt: () => void;
};

const storageKey = "kosoy-svet:order:v1";
const initialState: OrderState = { cart: [], receipt: null };
const context = createContext<OrderContext | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readOrder(): OrderState {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (!isRecord(saved)) return initialState;

    const cart = Array.isArray(saved.cart)
      ? saved.cart.filter((entry): entry is CartEntry => isRecord(entry) && !!priceEntry(entry as CartEntry))
      : [];
    const receipt = saved.receipt;
    if (isRecord(receipt) && typeof receipt.number === "string" && typeof receipt.pickup === "number" &&
      Number.isFinite(receipt.pickup) && typeof receipt.total === "number" && Number.isFinite(receipt.total) &&
      Array.isArray(receipt.lines) && receipt.lines.length > 0 && receipt.lines.every((line) =>
        isRecord(line) && typeof line.itemId === "string" && typeof line.name === "string" &&
        typeof line.options === "string" && typeof line.price === "number" && Number.isFinite(line.price) &&
        Number.isInteger(line.quantity))) {
      return { cart, receipt: receipt as Receipt };
    }
    return { cart, receipt: null };
  } catch {
    return initialState;
  }
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initialState);
  const [ready, setReady] = useState(false);
  const latest = useRef(initialState);

  useEffect(() => {
    const saved = readOrder();
    latest.current = saved;
    setState(saved);
    setReady(true);
  }, []);

  function update(next: OrderState) {
    latest.current = next;
    setState(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // The order still works for the duration of this visit when storage is disabled.
    }
  }

  function add(selection: Selection) {
    const { cart } = latest.current;
    const key = entryKey(selection);
    const previous = cart.find((entry) => entryKey(entry) === key);
    const entry = { ...selection, quantity: (previous?.quantity ?? 0) + 1 };
    if (!priceEntry(entry)) return false;

    const nextCart = previous
      ? cart.map((line) => entryKey(line) === key ? entry : line)
      : [...cart, entry];
    update({ cart: nextCart, receipt: null });
    return true;
  }

  function setQuantity(key: string, quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > maxQuantity) return;
    const { cart, receipt } = latest.current;
    const nextCart = quantity === 0
      ? cart.filter((line) => entryKey(line) !== key)
      : cart.map((line) => entryKey(line) === key ? { ...line, quantity } : line);
    update({ cart: nextCart, receipt });
  }

  function confirm(pickup: number) {
    const lines = latest.current.cart.map(priceEntry).filter((line) => line !== null);
    const validTime = getPickupDays(Date.now()).some(({ slots }) => slots.some(({ timestamp }) => timestamp === pickup));
    if (!lines.length || !validTime) return false;

    const bytes = crypto.getRandomValues(new Uint8Array(3));
    const number = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
    update({ cart: [], receipt: { number, pickup, lines, total: orderTotal(lines) } });
    return true;
  }

  const lines = state.cart.map(priceEntry).filter((line) => line !== null);
  const count = lines.reduce((quantity, line) => quantity + line.quantity, 0);

  return (
    <context.Provider value={{
      ready, lines, count, total: orderTotal(lines), receipt: state.receipt,
      add, setQuantity, confirm, resetReceipt: () => update({ ...latest.current, receipt: null }),
    }}>
      {children}
    </context.Provider>
  );
}

export function useOrder() {
  const order = useContext(context);
  if (!order) throw new Error("OrderProvider is required");
  return order;
}
