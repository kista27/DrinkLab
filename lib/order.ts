import { items, milkOptions, unitPrice } from "./menu";

export const maxQuantity = 20;
export type Selection = { itemId: string; size: number; milk: number };
export type CartEntry = Selection & { quantity: number };
export type PricedEntry = CartEntry & { name: string; options: string; price: number };
export type Receipt = { number: string; pickup: number; lines: PricedEntry[]; total: number };

export function entryKey({ itemId, size, milk }: Selection) {
  return `${itemId}:${size}:${milk}`;
}

export function priceEntry(entry: CartEntry): PricedEntry | null {
  const item = items.find(({ id }) => id === entry.itemId);
  if (!item || item.available === false || !Number.isInteger(entry.quantity) ||
    entry.quantity < 1 || entry.quantity > maxQuantity || !Number.isInteger(entry.size) ||
    entry.size < 0 || entry.size >= (item.sizes?.length ?? 1) || !Number.isInteger(entry.milk) ||
    entry.milk < 0 || entry.milk >= (item.milk ? milkOptions.length : 1)) {
    return null;
  }

  const portion = item.sizes?.[entry.size]?.label ?? item.portion;
  const options = item.milk ? `${portion} · ${milkOptions[entry.milk].label.toLowerCase()} молоко` : portion;
  return { ...entry, name: item.name, options, price: unitPrice(item, entry.size, entry.milk) };
}

export function orderTotal(lines: PricedEntry[]) {
  return lines.reduce((total, { price, quantity }) => total + price * quantity, 0);
}
