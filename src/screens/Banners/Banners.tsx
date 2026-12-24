import { Orbit } from "./Orbit";
import { useReducedMotion } from "motion/react";
import { Shop } from "./Shop";
import { draw, readProgress, storageKey, initial, type Reward } from "./gacha";
import { Back, titleOf, Collection, Letter } from "./Rewards";
import { pools } from "./cards";
import ticket from "../../assets/images/tickt.webp";
import { useState, useEffect, useRef, useCallback } from "react";
import styles from "./Banners.module.css";
import art from "../../assets/images/cards.png";

import severian from "../../assets/images/icons dos banners/severian.png";
import vivian from "../../assets/images/icons dos banners/vivian.jpg";
import welt from "../../assets/images/icons dos banners/welt.jpg";
import sparxie from "../../assets/images/icons dos banners/sparxie.webp";

const banners = [
  { tone: 0, icon: severian, position: "50% 26%" },
  { tone: 38, icon: vivian, position: "50% 51%" },
  {
    tone: -26,
    icon: welt,
    position: "50% 32%",
  },
  { tone: 66, icon: sparxie, position: "50% 34%" },
];
function Ticket() {
  return (
    <img className={styles.ticket} src={ticket} alt="" draggable={false} />
  );
}
function Flip({
  reward,
  hint,
  instant,
  onFinish,
}: {
  reward: Reward;
  hint: string;
  instant: boolean;
  onFinish: () => void;
}) {
  const reduced = useReducedMotion();
  const [finished, finish] = useState(false);
  const [ready, setReady] = useState(!reward.card.front);
  const revealed = instant || (ready && (finished || reduced));
  useEffect(() => {
    if (revealed) onFinish();
  }, [revealed, onFinish]);
  const flip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = flip.current!;
    function reveal(event: AnimationEvent) {
      if (event.target === element) finish(true);
    }
    element.addEventListener("animationend", reveal);
    return () => element.removeEventListener("animationend", reveal);
  }, []);
  return (
    <div
      className={
        styles.scene +
        " " +
        (revealed ? styles[reward.card.rarity] : styles.pending)
      }
    >
      <h2 id="results-title" aria-live="polite">
        {revealed &&
          (reward.card.rarity === "legendary"
            ? "Lendária"
            : reward.card.rarity === "epic"
              ? "Épica"
              : "Rara")}
      </h2>
      <div
        className={styles.flip}
        data-ready={ready || instant}
        style={instant ? { animation: "none" } : undefined}
        ref={flip}
      >
        <div className={styles.reverse}>
          <Back rarity="neutral" />
        </div>
        <div className={styles.face} aria-hidden={!revealed}>
          {reward.card.front ? (
            <img
              src={reward.card.front}
              alt={titleOf(reward.card)}
              draggable={false}
              onLoad={() => setReady(true)}
              onError={() => setReady(true)}
            />
          ) : (
            <Letter card={reward.card} />
          )}
          {reward.first && <small>Nova</small>}
        </div>
      </div>
      <span>{hint}</span>
    </div>
  );
}
export function Banners() {
  const [selected, select] = useState(0);
  const [notice, setNotice] = useState("");
  const current = pools[selected];
  const [progress, setProgress] = useState(() => {
    try {
      return readProgress();
    } catch {
      return null;
    }
  });
  const [results, setResults] = useState<Reward[]>([]);
  const shop = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const reward = results[index];
  const multiple = results.length > 1;
  const reduced = useReducedMotion();
  const [singleDone, setSingleDone] = useState(false);
  const finishSingle = useCallback(() => setSingleDone(true), []);
  const [intro, setIntro] = useState(false);
  const finishIntro = useCallback(() => setIntro(false), []);
  const orbiting = intro && !reduced;
  const modal = useRef<HTMLDialogElement>(null);
  const state = progress ?? initial;
  useEffect(() => {
    function refresh() {
      try {
        setProgress(readProgress());
      } catch {
        setProgress(null);
      }
    }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);
  function pull(count: 1 | 10) {
    if (modal.current?.open) return;
    try {
      const saved = readProgress();
      const batch = draw(saved, current, count);
      if (!batch) {
        setProgress(saved);
        setNotice("Tickets insuficientes. Toque em + para obter mais grátis.");
        return;
      }
      localStorage.setItem(storageKey, JSON.stringify(batch.next));
      setProgress(batch.next);
      setNotice("");
      setIndex(0);
      setSingleDone(false);
      setIntro(!reduced);
      setResults(batch.results);
    } catch {
      setNotice("Não foi possível salvar. Nenhum ticket foi gasto.");
    }
  }
  useEffect(() => {
    if (results.length && !modal.current?.open) {
      modal.current?.showModal();
      if (modal.current) modal.current.scrollTop = 0;
    }
  }, [results]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);
  return (
    <section className={styles.panel} aria-label="Banners">
      <img
        key={selected}
        className={styles.art}
        src={art}
        alt=""
        style={{ filter: "hue-rotate(" + banners[selected].tone + "deg)" }}
      />
      <div className={styles.shade} />
      <div className={styles.topBar}>
        <div className={styles.pity} role="group" aria-label="Pity">
          <b>Pity</b>
          <div title="Lendária">
            <span>✦ {state.legendary} / 90</span>
            <progress
              aria-label="Progresso da lendária"
              value={state.legendary}
              max={90}
            />
          </div>
          <div title="Épica ou superior">
            <span>✦ {state.epic} / 10</span>
            <progress
              aria-label="Progresso da épica ou superior"
              value={state.epic}
              max={10}
            />
          </div>
        </div>
        <div className={styles.balance}>
          <Ticket />
          <span aria-label={state.tickets + " tickets"}>{state.tickets}</span>
          <button
            aria-label="Comprar tickets"
            onClick={() => {
              setNotice("");
              shop.current?.showModal();
            }}
          >
            +
          </button>
        </div>
      </div>
      <nav aria-label="Escolher banner">
        {banners.map(({ icon, position }, i) => (
          <button
            key={pools[i].id}
            aria-label={pools[i].name}
            aria-pressed={selected === i}
            onClick={() => {
              select(i);
              setNotice("");
            }}
          >
            <img
              className={icon === severian ? styles.severian : undefined}
              src={icon}
              alt=""
              draggable={false}
              style={{ objectPosition: position }}
            />
          </button>
        ))}
      </nav>
      <div key={current.id} className={styles.title} aria-live="polite">
        <div className={styles.eyebrow}>
          <svg
            viewBox="0 0 32 32"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            <circle cx="16" cy="16" r="11" />
            <path
              d="M16 0L18 13L30 16L18 19L16 32L14 19L2 16L14 13Z"
              fill="currentColor"
            />
            <path d="M7 7L25 25M7 25L25 7" />
          </svg>
          Coleção de cartas <span>0{selected + 1}</span>
        </div>
        <h2 className={current.name.length > 18 ? styles.longTitle : undefined}>
          {current.name}
        </h2>
      </div>
      <div className={styles.guarantees}>
        <div>
          <b>
            90 <span>pulls</span>
          </b>
          <p>
            Garantia de uma <strong>lendária exclusiva</strong> deste banner.
          </p>
        </div>
        <div>
          <b>
            10 <span>pulls</span>
          </b>
          <p>
            Pelo menos uma carta <strong>épica ou superior</strong>.
          </p>
        </div>
      </div>
      <Collection owned={new Set(Object.keys(state.copies))} />
      <div className={styles.pulls}>
        {([1, 10] as const).map((n) => (
          <button key={n} onClick={() => pull(n)}>
            <Ticket />
            {n}
            <strong>Pull ×{n}</strong>
          </button>
        ))}
      </div>
      <dialog
        className={reward ? styles.revealing : styles.results}
        onCancel={(event) => {
          if (reward && multiple) {
            event.preventDefault();
            setIndex(results.length);
          }
        }}
        ref={modal}
        aria-labelledby="results-title"
        onClose={() => setResults([])}
      >
        {reward ? (
          <>
            {orbiting ? (
              <Orbit onFinish={finishIntro} />
            ) : (
              <>
                <Flip
                  key={index}
                  reward={reward}
                  instant={!multiple && singleDone}
                  onFinish={finishSingle}
                  hint={
                    !multiple
                      ? "Toque para continuar"
                      : index === results.length - 1
                        ? "Toque para ver o resumo"
                        : "Toque para avançar"
                  }
                />
                <button
                  data-advance=""
                  className={styles.advance}
                  aria-label={
                    !multiple
                      ? "Continuar"
                      : index === results.length - 1
                        ? "Ver resumo"
                        : "Próxima carta"
                  }
                  onClick={() =>
                    multiple ? setIndex(index + 1) : modal.current?.close()
                  }
                />
              </>
            )}
            {(multiple || (!singleDone && !reduced)) && (
              <button
                className={styles.skip}
                onClick={() => {
                  if (multiple) setIndex(results.length);
                  else {
                    finishIntro();
                    finishSingle();
                  }
                }}
              >
                Pular <span aria-hidden="true">››</span>
              </button>
            )}
          </>
        ) : (
          <>
            <h2 id="results-title">Cartas obtidas</h2>
            <div className={styles.grid}>
              {results.map(({ card, first }, i) => (
                <figure key={i} className={styles[card.rarity]}>
                  {card.front ? (
                    <img alt={titleOf(card)} src={card.front} />
                  ) : (
                    <div>
                      <Letter card={card} />
                    </div>
                  )}
                  <figcaption>
                    {card.rarity === "legendary"
                      ? "Lendária"
                      : card.rarity === "epic"
                        ? "Épica"
                        : "Rara"}
                    {first && <small>Nova</small>}
                  </figcaption>
                </figure>
              ))}
            </div>
            <button onClick={() => modal.current?.close()}>Continuar</button>
          </>
        )}
      </dialog>
      <Shop dialog={shop} progress={state} onChange={setProgress} />
      <div role="status" className={styles.notice}>
        {notice}
      </div>
    </section>
  );
}
