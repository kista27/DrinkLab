import { items } from "./menu";

const drinkStyles = [
  { id: "cardamom-latte", image: "01-cardamom-latte.webp", theme: "orange" },
  { id: "cherry-cold-brew", image: "02-cherry-cold-brew.webp", theme: "rose" },
  { id: "sencha", image: "03-sencha.webp", theme: "lime" },
  { id: "americano", image: "04-americano.webp", theme: "violet" },
  { id: "hibiscus", image: "05-hibiscus.webp", theme: "red" },
] as const;

export const labDrinks = drinkStyles.map(({ id, ...style }) => {
  const item = items.find((drink) => drink.id === id);
  if (!item) throw new Error(`Missing menu item for DrinkLab: ${id}`);
  return { id, ...style, name: item.name, description: item.description };
});

export const labImageSize = 820;
export const drinkLabPanelId = "drink-lab-panel";
export const themeStorageKey = "drinklab:theme:v1";
export const turnStep = 360 / labDrinks.length;
export const holdDuration = 1400;
export const turnDuration = 500;
export const reducedHoldDuration = 3000;
export const turnEasing = "cubic-bezier(.42,0,.58,1)";

export function indexForStep(step: number) {
  return ((step % labDrinks.length) + labDrinks.length) % labDrinks.length;
}

export function nearestStep(index: number, angle: number) {
  const turns = (-angle / turnStep - index) / labDrinks.length;
  return index + labDrinks.length * Math.round(turns);
}

export function orbitPoses(angle: number) {
  const points = labDrinks.map((_, index) => {
    const radians = (angle + index * turnStep) * Math.PI / 180;
    return { x: Math.sin(radians), depth: Math.cos(radians) };
  });
  const backToFront = points.map((_, index) => index)
    .sort((left, right) => points[left].depth - points[right].depth);

  return points.map(({ x, depth }, index) => {
    const distance = Math.acos(depth) / (turnStep * Math.PI / 180);
    const scale = distance <= 1 ? 1 - 0.38 * distance : 0.62 - (distance - 1) * 0.08;

    return {
      // Center the overhead view of each vessel on the circular band.
      transform: `translate(calc(-50% + var(--orbit-radius) * ${x.toFixed(5)}), calc(-50% + var(--orbit-radius) * ${depth.toFixed(5)})) scale(${scale.toFixed(5)})`,
      zIndex: backToFront.indexOf(index) + 2,
    };
  });
}

export function turnAngles(from: number, to: number, velocity?: number) {
  const frameCount = Math.max(12, Math.ceil(Math.abs(to - from) / 3), velocity === undefined ? 0 : 32);
  return Array.from({ length: frameCount + 1 }, (_, index) => {
    const progress = index / frameCount;
    if (index === frameCount) return to;
    if (velocity === undefined) return from + (to - from) * progress;

    // Critically damped spring, starting at the pointer's angular velocity.
    const seconds = progress * turnDuration / 1000;
    const displacement = from - to;
    const damping = 16;
    return to + (displacement + (velocity * 1000 + damping * displacement) * seconds) * Math.exp(-damping * seconds);
  });
}
