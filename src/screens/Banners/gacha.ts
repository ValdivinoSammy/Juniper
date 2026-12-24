import { pools, rares, type Card } from "./cards";

export type Progress = {
  tickets: number;
  legendary: number;
  epic: number;
  copies: Record<string, number>;
  claimed?: number[];
};
export const initial: Progress = {
  tickets: 120,
  legendary: 0,
  epic: 0,
  copies: {},
};
export const storageKey = "juniper.pulls.v1";
export function readProgress(): Progress {
  const data = localStorage.getItem(storageKey);
  if (data === null) return initial;
  const p = JSON.parse(data);
  if (
    !Number.isSafeInteger(p.tickets) ||
    p.tickets < 0 ||
    !Number.isInteger(p.legendary) ||
    p.legendary < 0 ||
    p.legendary >= 90 ||
    !Number.isInteger(p.epic) ||
    p.epic < 0 ||
    p.epic >= 10 ||
    (p.claimed !== undefined &&
      (!Array.isArray(p.claimed) || !p.claimed.every(Number.isSafeInteger))) ||
    !p.copies ||
    typeof p.copies !== "object" ||
    Array.isArray(p.copies) ||
    !Object.values(p.copies).every(
      (n) => typeof n === "number" && Number.isSafeInteger(n) && n > 0,
    )
  )
    throw Error("Progresso inválido");
  return p;
}
// Community estimates for soft pity. Each threshold is evaluated before the draw.
export function rates(p: Progress) {
  const legendary =
    p.legendary === 89 ? 1 : 0.006 + Math.max(0, p.legendary - 72) * 0.06;
  const epic =
    p.epic === 9
      ? 1 - legendary
      : Math.min(1 - legendary, p.epic === 8 ? 0.561 : 0.051);
  return { legendary, epic };
}

export type Reward = { card: Card; first: boolean };
export function draw(
  progress: Progress,
  banner: (typeof pools)[number],
  count: 1 | 10,
  random = Math.random,
) {
  if (progress.tickets < count) return null;
  const next = {
    ...progress,
    copies: { ...progress.copies },
    tickets: progress.tickets - count,
  };
  const results: Reward[] = [];
  for (let i = 0; i < count; i++) {
    const { legendary, epic } = rates(next);
    const roll = random();
    const pool =
      roll < legendary
        ? banner.legendary
        : next.epic === 9 || roll < legendary + epic
          ? banner.epic
          : rares;
    const card = pool[Math.floor(random() * pool.length)];
    const copies = next.copies[card.id] ?? 0;
    next.copies[card.id] = copies + 1;
    results.push({ card, first: copies === 0 });
    next.legendary = card.rarity === "legendary" ? 0 : next.legendary + 1;
    next.epic = card.rarity === "rare" ? next.epic + 1 : 0;
  }
  return { next, results };
}
