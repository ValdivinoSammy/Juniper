import "@fontsource/pixelify-sans/latin-600.css";
import { useRef, useState } from "react";
import { pools, rares, type Card, type Rarity } from "./cards";
import s from "./Rewards.module.css";

export function Back({ rarity }: { rarity: Rarity | "neutral" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 176"
      className={s.back + " " + s[rarity]}
      fill="none"
      stroke="currentColor"
    >
      <rect x="1" y="1" width="98" height="174" rx="7" strokeWidth="2" />
      <path d="M18 6H82Q83 17 94 18V158Q83 159 82 170H18Q17 159 6 158V18Q17 17 18 6Z" />
      <g opacity=".55" strokeWidth=".7">
        <ellipse cx="50" cy="88" rx="39" ry="60" />
        <ellipse cx="50" cy="88" rx="23" ry="61" transform="rotate(32 50 88)" />
        <circle cx="50" cy="88" r="33" />
        <circle cx="50" cy="88" r="29" />
        <path d="M50 10V166M10 88H90M11 29Q50 57 89 29M11 147Q50 119 89 147" />
      </g>
      <g fill="currentColor" stroke="none">
        {[
          [10, 10],
          [90, 10],
          [10, 166],
          [90, 166],
          [50, 18],
          [50, 158],
          [19, 53],
          [81, 123],
          [27, 135],
          [73, 41],
        ].map(([x, y]) => (
          <path
            key={x + "-" + y}
            transform={"translate(" + x + " " + y + ")"}
            d="M0 -5L1 -1L4 0L1 1L0 5L-1 1L-4 0L-1 -1Z"
          />
        ))}
        <path d="M44 33A8 8 0 1 0 56 33A6 6 0 0 1 44 33M50 135L54 142L50 149L46 142Z" />
      </g>
      <path
        d="M29 67L50 78L71 67L60 88L71 109L50 98L29 109L40 88Z"
        fill="currentColor"
        opacity=".65"
      />
      <path
        d="M50 45L58 80L86 88L58 96L50 131L42 96L14 88L42 80Z"
        fill="#071637"
      />
      <path
        fill="currentColor"
        stroke="none"
        d="M50 45V88L58 80ZM86 88H50L58 96ZM50 131V88L42 96ZM14 88H50L42 80Z"
      />
    </svg>
  );
}
const labels = {
  legendary: "Lendárias limitadas",
  epic: "Épicas",
  rare: "Raras compartilhadas",
};
const empty = new Set<string>();
export function titleOf(c: Card) {
  if (c.rarity === "legendary") return pools.find((p) => p.id === c.id)!.name;
  return c.rarity === "rare" ? "Carta " + c.id : c.id;
}

const dedications: Readonly<Record<string, string>> = {
  hiroshi: "De Hiroshi para Jun",
  diana: "De Diana para Jun",
  sammy: "De Sammy para Jun",
  towa: "De Caelum para Jun",
};

export function Letter({ card }: { card: Card }) {
  return (
    <span className={s.letter} data-owner={card.id}>
      <span className={s.sprite} aria-hidden="true" />
      <span className={s.inscription}>{dedications[card.id]}</span>
    </span>
  );
}

export function Collection({
  owned = empty,
  messages = {},
}: {
  owned?: ReadonlySet<string>;
  messages?: Readonly<Partial<Record<string, string>>>;
}) {
  const [visited, visit] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Card | null>(null);
  const unlocked = (c: Card) =>
    owned.has(c.id) && (c.rarity === "legendary" || !!c.front);
  const all = [...pools.flatMap((p) => [...p.legendary, ...p.epic]), ...rares];
  function slot(c: Card) {
    return (
      <div className={s.slot} key={c.id}>
        {unlocked(c) ? (
          <button
            className={s.reveal}
            aria-label={"Abrir " + titleOf(c)}
            onClick={() => {
              setSelected(c);
              viewer.current?.showModal();
              if (viewer.current) viewer.current.scrollTop = 0;
            }}
          >
            {c.rarity === "legendary" ? (
              <Letter card={c} />
            ) : (
              <img loading="lazy" src={c.front} alt={c.id} />
            )}
          </button>
        ) : (
          <div role="img" aria-label="Carta não obtida">
            <Back rarity={c.rarity} />
          </div>
        )}
      </div>
    );
  }
  return (
    <>
      <button
        className={s.open}
        onClick={() => {
          visit(true);
          dialog.current?.showModal();
        }}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <rect x="8" y="3" width="13" height="18" rx="2" />
          <path d="M5 5L2 6L5 20M14.5 7L16 11L19 12L16 13L14.5 17L13 13L10 12L13 11Z" />
        </svg>{" "}
        Coleção
      </button>
      <dialog ref={dialog} aria-labelledby="album" className={s.album}>
        <header>
          <h2 id="album">Coleção</h2>
          <span>
            {all.filter(unlocked).length} / {all.length}
          </span>
          <button
            aria-label="Fechar coleção"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
        </header>
        {visited && (
          <div className={s.pages}>
            {(["legendary", "epic", "rare"] as const).map((r) => {
              const groups =
                r === "rare"
                  ? []
                  : pools.map((p) => ({ name: p.name, cards: p[r] }));
              const cards =
                r === "rare" ? rares : groups.flatMap((g) => g.cards);
              return (
                <section key={r} className={s[r]} aria-label={labels[r]}>
                  <h3>
                    {labels[r]}{" "}
                    <small>
                      {cards.filter(unlocked).length} / {cards.length}
                    </small>
                  </h3>
                  {r === "rare" ? (
                    <div className={s.common}>{rares.map(slot)}</div>
                  ) : (
                    <div className={s.groups}>
                      {groups.map((g) => (
                        <div key={g.name}>
                          <h4>{g.name}</h4>
                          <div className={s.row}>{g.cards.map(slot)}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </dialog>
      <dialog
        ref={viewer}
        className={s.reader}
        aria-labelledby="card-title"
        onClose={() => setSelected(null)}
      >
        {selected && unlocked(selected) && (
          <>
            <header>
              <h2 id="card-title">{titleOf(selected)}</h2>
              <button
                aria-label="Fechar carta"
                onClick={() => viewer.current?.close()}
              >
                ×
              </button>
            </header>
            {selected.rarity === "legendary" ? (
              <div className={s.stationery} data-owner={selected.id}>
                <span className={s.sprite} aria-hidden="true" />
                {messages[selected.id]?.trim() && (
                  <article>{messages[selected.id]?.trim()}</article>
                )}
              </div>
            ) : (
              <img src={selected.front} alt={titleOf(selected)} />
            )}
          </>
        )}
      </dialog>
    </>
  );
}
