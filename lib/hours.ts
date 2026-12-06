const timeZone = "Europe/Moscow";
const localDay = new Intl.DateTimeFormat("sv-SE", { timeZone, dateStyle: "short" });
const humanDay = new Intl.DateTimeFormat("ru-RU", { timeZone, day: "numeric", month: "long" });
const humanTime = new Intl.DateTimeFormat("ru-RU", { timeZone, hour: "2-digit", minute: "2-digit" });

const minute = 60_000;
const day = 24 * 60 * minute;
const interval = 15 * minute;
const leadTime = 20 * minute;

export const schedule = [
  { days: "Понедельник — пятница", hours: "08:00–20:00" },
  { days: "Суббота — воскресенье", hours: "09:00–20:00" },
];

export type PickupSlot = { timestamp: number; time: string };
export type PickupDay = { date: string; label: string; slots: PickupSlot[] };

function businessDay(now: number, offset = 0) {
  const date = localDay.format(now + offset * day);
  // Moscow uses UTC+03:00 year-round for the demo schedule.
  const midnight = new Date(`${date}T00:00:00+03:00`);
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  const opensAt = midnight.getTime() + (weekday === 0 || weekday === 6 ? 9 : 8) * 60 * minute;
  const closesAt = midnight.getTime() + 20 * 60 * minute;
  return { date, opensAt, closesAt };
}

export function getOpeningStatus(now: number) {
  const today = businessDay(now);
  if (now >= today.opensAt && now < today.closesAt) {
    return { open: true, label: "Открыто сейчас", detail: `до ${humanTime.format(today.closesAt)}` };
  }

  const next = now < today.opensAt ? today : businessDay(now, 1);
  const label = next === today ? "сегодня" : "завтра";
  return { open: false, label: "Сейчас закрыто", detail: `откроемся ${label} в ${humanTime.format(next.opensAt)}` };
}

export function getPickupDays(now: number): PickupDay[] {
  return [0, 1].map((offset) => {
    const { date, opensAt, closesAt } = businessDay(now, offset);
    const first = Math.max(opensAt, Math.ceil((now + leadTime) / interval) * interval);
    const slots: PickupSlot[] = [];

    for (let timestamp = first; timestamp < closesAt; timestamp += interval) {
      slots.push({ timestamp, time: humanTime.format(timestamp) });
    }

    return {
      date,
      label: `${offset === 0 ? "Сегодня" : "Завтра"}, ${humanDay.format(opensAt)}`,
      slots,
    };
  });
}

export function formatPickup(timestamp: number) {
  return `${humanDay.format(timestamp)} в ${humanTime.format(timestamp)}`;
}
