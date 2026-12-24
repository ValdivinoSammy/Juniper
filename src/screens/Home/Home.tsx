import { useEffect, useRef, type RefObject, type PointerEvent } from "react";
import { motion } from "motion/react";
import { Logo } from "./Logo";
import styles from "./Home.module.css";
type Props = {
  progress: RefObject<number>;
  traveling: boolean;
  onStart: () => void;
  onConfirm: () => void;
};
const holdTime = 1800;
export function Home({ progress, traveling, onStart, onConfirm }: Props) {
  const bar = useRef<HTMLElement>(null);
  const active = useRef<{ id: number | string; start: number } | null>(null);
  function reset() {
    active.current = null;
  }
  function begin(id: number | string) {
    if (active.current || traveling) return;
    active.current = { id, start: performance.now() };
    progress.current = 0;
    onStart();
  }
  function confirm() {
    reset();
    progress.current = 0;
    onConfirm();
  }
  function release(id: number | string) {
    const hold = active.current;
    if (hold?.id !== id) return;
    if (performance.now() - hold.start >= holdTime) confirm();
    else reset();
  }
  function update() {
    const hold = active.current;
    progress.current = hold
      ? Math.min(1, (performance.now() - hold.start) / holdTime)
      : Math.max(0, progress.current - 0.065);
    if (progress.current >= 1) confirm();
    bar.current!.style.width = progress.current * 100 + "%";
    return active.current !== null || progress.current > 0;
  }
  const animation = useRef<number | null>(null);
  function animate() {
    animation.current = update() ? requestAnimationFrame(animate) : null;
  }
  function start(id: number | string) {
    begin(id);
    if (animation.current === null)
      animation.current = requestAnimationFrame(animate);
  }
  useEffect(() => {
    function visibility() {
      if (document.hidden) reset();
    }
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      if (animation.current !== null) cancelAnimationFrame(animation.current);
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  function endPointer(e: PointerEvent<HTMLButtonElement>) {
    release(e.pointerId);
  }
  return (
    <motion.div
      className={styles.home}
      inert={traveling}
      animate={{ opacity: traveling ? 0 : 1 }}
      transition={{ duration: 0.65, ease: "linear" }}
    >
      <Logo />
      <footer>
        <button
          className={styles.enter}
          aria-describedby="hint"
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            if (e.button === 0 && e.isPrimary) {
              e.currentTarget.setPointerCapture(e.pointerId);
              start(e.pointerId);
            }
          }}
          onPointerUp={endPointer}
          onLostPointerCapture={endPointer}
          onPointerCancel={endPointer}
          onBlur={reset}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              if (!e.repeat) start(e.key);
            }
          }}
          onKeyUp={(e) => release(e.key)}
        >
          <span className={styles.track}>
            <i ref={bar} />
          </span>
          <b>ENTRAR</b>
        </button>
        <p id="hint">Segure para confirmar</p>
      </footer>
    </motion.div>
  );
}
