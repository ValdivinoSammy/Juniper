const fronts = import.meta.glob<string>(
  "../../assets/images/recompensa_banners/*/*.png",
  { eager: true, query: "?url", import: "default" },
);
export type Rarity = "legendary" | "epic" | "rare";
export type Card = { id: string; rarity: Rarity; front?: string };
function card(id: string, rarity: Rarity): Card {
  return {
    id,
    rarity,
    front: Object.entries(fronts).find(([path]) =>
      path.endsWith("/" + id + ".png"),
    )?.[1],
  };
}
export const rares = Array.from({ length: 10 }, (_, i) =>
  card(String(i + 1).padStart(2, "0"), "rare"),
);
// Uma épica de cada pasta por banner, em ordem alfabética.
export const pools = [
  ["hiroshi", "F/F Lover", "Cinderella", "Galbrena"],
  ["diana", "Banshee", "Cyrene", "Kafka"],
  ["sammy", "Emanador da inexistencia", "Himeko", "Remielle"],
  ["towa", "Delulu", "Tsaritsa", "Yaoguang"],
].map(([id, name, a, b]) => ({
  id,
  name,
  legendary: [card(id, "legendary")],
  epic: [card(a, "epic"), card(b, "epic")],
}));
