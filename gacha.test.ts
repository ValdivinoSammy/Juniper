import { it, expect } from "vitest";
import { rates, draw, initial } from "./src/screens/Banners/gacha";
import { pools, rares } from "./src/screens/Banners/cards";
const high = () => 0.99999;
it("aumenta as chances no 74º e no 9º pull", () => {
  expect(rates({ ...initial, legendary: 72, epic: 7 })).toEqual({
    legendary: 0.006,
    epic: 0.051,
  });
  expect(rates({ ...initial, legendary: 73, epic: 8 })).toEqual({
    legendary: 0.066,
    epic: 0.561,
  });
});
it("aplica os limites mesmo trocando de banner e dá prioridade à lendária", () => {
  let p = initial;
  for (let i = 1; i <= 90; i++) {
    const banner = pools[i % 4];
    const { next, results } = draw(p, banner, 1, high)!;
    const card = results[0].card;
    expect(card).toBe(
      i === 90
        ? banner.legendary[0]
        : i === 89 || i % 10 === 0
          ? banner.epic[1]
          : rares[9],
    );
    p = next;
  }
  expect(p).toMatchObject({ tickets: 30, epic: 0, legendary: 0 });
});
it("reinicia os dois contadores ao obter uma lendária antecipada", () => {
  for (const pool of pools) {
    const batch = draw(
      { ...initial, legendary: 34, epic: 6 },
      pool,
      1,
      () => 0,
    )!;
    expect(batch.results[0].card.id).toBe(pool.id);
    expect(batch.next).toMatchObject({ legendary: 0, epic: 0 });
  }
});
it("processa dez pulls em sequência, inclusive após uma garantia no meio", () => {
  const p = { ...initial, legendary: 86, epic: 4 };
  const batch = draw(p, pools[0], 10, high)!;
  let singles = p;
  for (let i = 0; i < 10; i++) singles = draw(singles, pools[0], 1, high)!.next;
  expect(batch.next).toEqual(singles);
  expect(batch.next).toMatchObject({ tickets: 110, epic: 6, legendary: 6 });
  expect(
    batch.results.filter((r) => r.first).map((r) => r.card.rarity),
  ).toEqual(["rare", "epic", "legendary"]);
  expect(p.copies).toEqual({});
});
it("não faz sorteios parciais sem saldo", () => {
  expect(draw({ ...initial, tickets: 9 }, pools[0], 10)).toBeNull();
  expect(draw({ ...initial, tickets: 0 }, pools[0], 1)).toBeNull();
});

it("entrega a lendária do banner quando ambas as garantias coincidem", () => {
  const batch = draw(
    { ...initial, epic: 9, legendary: 89 },
    pools[3],
    1,
    high,
  )!;
  expect(batch.results[0].card).toBe(pools[3].legendary[0]);
  expect(batch.next).toMatchObject({ epic: 0, legendary: 0 });
});

it("reinicia cada pity dentro do ×10 e leva o saldo para outro banner", () => {
  // Cada pull sorteia a raridade e depois a carta dentro dela.
  const rolls = [0.8, 0.8, 0, 0.8, 0.8, 0.8, 0.03, 0.8, 0.8, 0.8];
  const values = rolls.flatMap((roll) => [roll, 0]);
  const batch = draw(initial, pools[0], 10, () => values.shift()!)!;
  expect(batch.results[2].card).toBe(pools[0].legendary[0]);
  expect(batch.results[6].card).toBe(pools[0].epic[0]);
  expect(batch.next).toMatchObject({ legendary: 7, epic: 3 });

  const other = draw(batch.next, pools[1], 10, high)!;
  expect(other.results[6].card).toBe(pools[1].epic[1]);
  expect(other.next).toMatchObject({ legendary: 17, epic: 3 });
});
