import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Space } from "./components/Space";
import { Home } from "./screens/Home/Home";
import { Banners } from "./screens/Banners/Banners";
import { useSound } from "./hooks/useSound";
import portrait from "./assets/images/jun.webp";
import styles from "./App.module.css";
type Screen =
  | { name: "home" }
  | { name: "journey"; departure: number }
  | { name: "banners" };
export function App() {
  const [screen, setScreen] = useState<Screen>(
    location.hash === "#banners"
      ? { name: "banners" }
      : {
          name: "home",
        },
  );
  const progress = useRef(0);
  const reduced = !!useReducedMotion();
  const sound = useSound(screen.name);
  const traveling = screen.name === "journey";
  function arrive() {
    sound.stop();
    setScreen({ name: "banners" });
  }
  function enter() {
    sound.play(880);
    if (reduced) return arrive();
    sound.depart();
    setScreen({ name: "journey", departure: performance.now() });
  }
  return (
    <main
      onClickCapture={(event) => {
        if (reduced || !(event.target instanceof Element)) return;
        const button = event.target.closest("button");
        if (!button?.animate || button.hasAttribute("data-advance")) return;
        button.animate(
          [{ scale: "0.95" }, { scale: "1.02", offset: 0.6 }, { scale: "1" }],
          { duration: 260, easing: "ease-out" },
        );
      }}
    >
      {screen.name !== "banners" && (
        <motion.div
          className={styles.sky}
          animate={{ opacity: traveling ? 0 : 1 }}
          transition={{ delay: traveling ? 0.85 : 0, duration: 0 }}
        >
          <img src={portrait} alt="" />
        </motion.div>
      )}
      <Space
        departure={traveling ? screen.departure : null}
        reduced={reduced}
        progress={progress}
        onArrival={arrive}
      />
      {screen.name === "banners" ? (
        <Banners />
      ) : (
        <Home
          traveling={traveling}
          progress={progress}
          onStart={() => sound.play(440)}
          onConfirm={enter}
        />
      )}
      {!traveling && (
        <button
          className={styles.sound}
          data-banner={screen.name === "banners"}
          aria-label={sound.enabled ? "Desativar som" : "Ativar som"}
          aria-pressed={sound.enabled}
          data-sound-toggle=""
          onClick={sound.toggle}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 9H7L13 4V20L7 15H3Z" />
            <path
              d={
                sound.enabled
                  ? "M17 8Q21 12 17 16M19 5Q26 12 19 19"
                  : "M17 10L22 15M22 10L17 15"
              }
            />
          </svg>
        </button>
      )}
      {screen.name === "banners" && !reduced && (
        <motion.div
          className={styles.flash}
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: "linear" }}
        />
      )}
    </main>
  );
}
