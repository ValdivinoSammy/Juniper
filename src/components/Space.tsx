import { useEffect, useEffectEvent, useRef, type RefObject } from "react";
import { createScene } from "./scene";
type Props = {
  progress: RefObject<number>;
  departure: number | null;
  reduced: boolean;
  onArrival: () => void;
};
export function Space({ progress, departure, reduced, onArrival }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const render = useEffectEvent(
    (scene: ReturnType<typeof createScene>, time: number) => {
      const elapsed =
        departure === null ? null : Math.max(0, (time - departure) / 1000);
      if (elapsed !== null && elapsed > 6.85) {
        onArrival();
        scene.draw(time, 0, reduced, null);
        return;
      }
      scene.draw(time, progress.current, reduced, elapsed);
    },
  );
  useEffect(() => {
    const scene = createScene(canvas.current!);
    scene.resize();
    window.addEventListener("resize", scene.resize);
    let id = requestAnimationFrame(frame);
    function frame(time: number) {
      render(scene, time);
      id = requestAnimationFrame(frame);
    }
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", scene.resize);
    };
  }, []);
  return <canvas ref={canvas} aria-hidden="true" />;
}
