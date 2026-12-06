export const categories = [
  { id: "coffee", name: "Классический кофе" },
  { id: "signature", name: "Авторские напитки" },
  { id: "tea", name: "Чай" },
  { id: "bakery", name: "Выпечка" },
] as const;

export type Option = { label: string; extra: number };
export type MenuItem = {
  id: string;
  category: (typeof categories)[number]["id"];
  name: string;
  description: string;
  portion: string;
  price: number;
  sizes?: readonly Option[];
  milk?: boolean;
  available?: false;
  photo?: { src: string; alt: string };
};

const cupSizes = [
  { label: "250 мл", extra: 0 },
  { label: "350 мл", extra: 60 },
];

export const milkOptions = [
  { label: "Коровье", extra: 0 },
  { label: "Овсяное", extra: 50 },
];

export const items: readonly MenuItem[] = [
  { id: "espresso", category: "coffee", name: "Эспрессо", description: "Двойной шот на зерне средней обжарки.", portion: "40 мл", price: 180 },
  { id: "americano", category: "coffee", name: "Американо", description: "Двойной эспрессо и горячая вода.", portion: "250 мл", price: 230, sizes: cupSizes },
  { id: "cappuccino", category: "coffee", name: "Капучино", description: "Эспрессо и молоко с плотной пеной.", portion: "250 мл", price: 290, sizes: cupSizes, milk: true },
  { id: "flat-white", category: "coffee", name: "Флэт уайт", description: "Двойной эспрессо и немного молока.", portion: "180 мл", price: 310, milk: true },
  { id: "latte", category: "coffee", name: "Латте", description: "Эспрессо, много молока и тонкая пена.", portion: "250 мл", price: 320, sizes: cupSizes, milk: true },
  {
    id: "cardamom-latte", category: "signature", name: "Латте с кардамоном",
    description: "Тёплый кардамон, эспрессо и молоко. В послевкусии — коричневый сахар.",
    portion: "250 мл", price: 390, sizes: cupSizes, milk: true,
    photo: { src: "/images/cardamom.webp", alt: "Латте в керамической чашке рядом с коробочками кардамона" },
  },
  {
    id: "orange-tonic", category: "signature", name: "Апельсиновый тоник",
    description: "Эспрессо поверх тоника со льдом. Долька апельсина добавляет лёгкую горчинку.",
    portion: "300 мл", price: 410,
    photo: { src: "/images/tonic.webp", alt: "Эспрессо-тоник в высоком стакане со льдом и апельсином" },
  },
  {
    id: "cherry-cold-brew", category: "signature", name: "Вишнёвый колд-брю",
    description: "Кофе холодного заваривания, вишнёвый кордиал и лёд.",
    portion: "300 мл", price: 430,
    photo: { src: "/images/cherry.webp", alt: "Вишнёвый колд-брю со льдом в низком стакане" },
  },
  { id: "sencha", category: "tea", name: "Сенча", description: "Японский зелёный чай с травянистым послевкусием.", portion: "350 мл", price: 260 },
  { id: "earl-grey", category: "tea", name: "Эрл грей", description: "Чёрный чай с бергамотом.", portion: "350 мл", price: 250 },
  {
    id: "hibiscus", category: "tea", name: "Каркаде с корицей и лимоном",
    description: "Рубиновый настой гибискуса с палочкой корицы и долькой лимона.",
    portion: "350 мл", price: 280,
    photo: {
      src: "/images/drink-lab/top-view/05-hibiscus.webp",
      alt: "Чашка каркаде с круглой долькой лимона и палочкой корицы на бортике",
    },
  },
  { id: "buckwheat", category: "tea", name: "Гречишный чай", description: "Обжаренная татарская гречиха со вкусом печенья.", portion: "350 мл", price: 270 },
  { id: "matcha", category: "tea", name: "Матча-латте", description: "Японская матча, взбитая с горячим молоком.", portion: "250 мл", price: 360, sizes: cupSizes, milk: true },
  { id: "croissant", category: "bakery", name: "Сливочный круассан", description: "Слоёное тесто на сливочном масле.", portion: "1 шт.", price: 230 },
  { id: "pain-chocolat", category: "bakery", name: "Булочка с шоколадом", description: "Слоёная булочка с тёмным шоколадом.", portion: "1 шт.", price: 270 },
  { id: "cinnamon-bun", category: "bakery", name: "Булочка с корицей", description: "Мягкое тесто, корица и ванильная глазурь.", portion: "1 шт.", price: 260 },
  { id: "lemon-cake", category: "bakery", name: "Лимонный кекс", description: "Масляный кекс с лимонной цедрой и глазурью.", portion: "1 кусок", price: 250, available: false },
];

export const signatureDrinks = items.filter((item) => item.category === "signature");
const rubles = new Intl.NumberFormat("ru-RU");

export function formatPrice(price: number) {
  return `${rubles.format(price)} ₽`;
}

export function unitPrice(item: MenuItem, sizeIndex: number, milkIndex: number) {
  return item.price + (item.sizes?.[sizeIndex]?.extra ?? 0) +
    (item.milk ? (milkOptions[milkIndex]?.extra ?? 0) : 0);
}
