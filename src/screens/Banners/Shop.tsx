import { useRef, useState, type CSSProperties, type RefObject } from "react";
import ticket from "../../assets/images/tickt.webp";
import { readProgress, storageKey, type Progress } from "./gacha";
import s from "./Shop.module.css";

const packs = [
  { size: 5, color: "#a5c8e4" },
  { size: 10, color: "#a5c8e4" },
  { size: 20, color: "#c9c2f2" },
  { size: 40, color: "#c9c2f2" },
  { size: 60, color: "#edd09b" },
  { size: 90, color: "#edd09b" },
];
type Pack = (typeof packs)[number];
function Stack({ pack }: { pack: Pack }) {
  const count = packs.indexOf(pack) + 1;
  return (
    <span className={s.stack} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const offset = i - (count - 1) / 2;
        return (
          <img
            key={i}
            src={ticket}
            alt=""
            draggable={false}
            style={{
              transform:
                "translateX(" +
                offset * 17 +
                "%) rotate(" +
                (offset * 13 - 32) +
                "deg)",
            }}
          />
        );
      })}
    </span>
  );
}
export function Shop({
  dialog,
  progress,
  onChange,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
  progress: Progress;
  onChange: (p: Progress) => void;
}) {
  const [selected, select] = useState<Pack | null>(null);
  const [received, setReceived] = useState(0);
  const [error, setError] = useState("");
  const done = useRef(false);
  const first = (pack: Pack) => !progress.claimed?.includes(pack.size);
  function reset() {
    select(null);
    setReceived(0);
    setError("");
    done.current = false;
  }
  function confirm(pack: Pack) {
    if (done.current) return;
    try {
      const saved = readProgress();
      const claimed = saved.claimed ?? [];
      const bonus = !claimed.includes(pack.size);
      if (bonus !== first(pack)) {
        onChange(saved);
        setError(
          "O bônus já foi usado em outra aba. Confira a quantidade antes de confirmar.",
        );
        return;
      }
      const amount = pack.size * (bonus ? 2 : 1);
      const next = {
        ...saved,
        tickets: saved.tickets + amount,
        claimed: bonus ? [...claimed, pack.size] : claimed,
      };
      localStorage.setItem(storageKey, JSON.stringify(next));
      done.current = true;
      onChange(next);
      setError("");
      setReceived(amount);
    } catch {
      setError(
        "Não foi possível salvar os tickets neste navegador. Tente novamente.",
      );
    }
  }
  return (
    <dialog
      ref={dialog}
      className={s.shop}
      aria-labelledby="shop-title"
      onClose={reset}
      onCancel={(e) => {
        if (selected) {
          e.preventDefault();
          reset();
        }
      }}
    >
      <header>
        <h2 id="shop-title">Loja de tickets</h2>
        <span aria-label="Saldo de tickets">
          <img src={ticket} alt="" />
          {progress.tickets}
        </span>
        <button
          aria-label="Fechar loja"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
      </header>
      {!selected ? (
        <div className={s.catalog}>
          <p>
            Prepara esse cartão que o Dawei precisa de dinheiro e tem que ser
            rápido!
          </p>
          <div className={s.grid}>
            {packs.map((pack) => (
              <button
                key={pack.size}
                className={s.pack}
                style={{ "--light": pack.color } as CSSProperties}
                onClick={() => select(pack)}
              >
                <span className={s.amount}>{pack.size} tickets</span>
                <small>
                  {first(pack) ? "Bônus +" + pack.size : "Pacote padrão"}
                </small>
                <Stack pack={pack} />
                <span className={s.price}>
                  <s>R$ 700,00</s> Grátis
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div
          className={s.stage}
          style={{ "--light": selected.color } as CSSProperties}
        >
          <div className={s.detail} key={received}>
            <h3>{received ? "Tickets recebidos!" : "Confirmar compra?"}</h3>
            <Stack pack={selected} />
            <strong>
              +{received || selected.size * (first(selected) ? 2 : 1)} tickets
            </strong>
            <p>
              {received
                ? "Saldo atual de " + progress.tickets + " tickets"
                : first(selected)
                  ? selected.size + " tickets + " + selected.size + " de bônus"
                  : "Pacote padrão"}
            </p>
            <p>700 reais em cash? Aproveita que é seu aniversário!</p>
            {error && <p role="alert">{error}</p>}
            <div className={s.actions}>
              {received ? (
                <>
                  <button onClick={reset}>Ver pacotes</button>
                  <button autoFocus onClick={() => dialog.current?.close()}>
                    Ir aos banners
                  </button>
                </>
              ) : (
                <>
                  <button autoFocus onClick={reset}>
                    Cancelar
                  </button>
                  <button onClick={() => confirm(selected)}>Confirmar</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
