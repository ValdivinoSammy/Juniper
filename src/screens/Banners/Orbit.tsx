import { useEffect, useRef } from "react";
import { Back } from "./Rewards";
import s from "./Orbit.module.css";

const tau = Math.PI * 2;
const colors = ["#76edff", "#98aaff", "#d8a1ff", "#ffaedd", "#9eefff"];
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
function ease(t: number) {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
}
export const duration = 5400;

export function Orbit({ onFinish }: { onFinish: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = canvas.current!;
    const ctx = layer.getContext("2d");
    if (!ctx) {
      onFinish();
      return;
    }
    const cards = Array.from(ring.current!.children) as HTMLElement[];
    const stars = Array.from({ length: 145 }, () => [
      Math.random() * tau,
      Math.random(),
      Math.random(),
    ]);
    let w = 0,
      h = 0,
      u = 0,
      frame = 0;
    function resize() {
      w = layer.clientWidth || innerWidth;
      h = layer.clientHeight || innerHeight;
      u = Math.min(w, h);
      const d = Math.min(1.5, devicePixelRatio || 1);
      layer.width = w * d;
      layer.height = h * d;
      ctx!.setTransform(d, 0, 0, d, layer.width / 2, layer.height / 2);
    }
    resize();
    window.addEventListener("resize", resize);
    const start = performance.now();
    function animate(now: number) {
      const t = Math.max(0, (now - start) / duration);
      if (t >= 1) {
        onFinish();
        return;
      }
      const c = ctx!;
      c.clearRect(-w / 2, -h / 2, w, h);
      const fly = ease((t - 0.11) / 0.27);
      const gather = ease((t - 0.73) / 0.23);
      const reveal = ease((t - 0.81) / 0.19);
      const burst = Math.exp(-(((t - 0.88) / 0.055) ** 2));
      const radius = Math.min(w * 0.39, h * 0.65);
      const tilt = -0.39 + 0.55 * ease(t / 0.68) - 0.28 * gather;
      const phase = 1.57 + (t - 1) * tau * 2.25 + 3 * (gather - 1);
      const height = mix(0.78, 0.37, fly) + 0.32 * ease((t - 0.52) / 0.26);
      const zoom = 1 + 0.23 * Math.sin(t * Math.PI * 2) ** 2;
      // Perspective projection shared by the cards and their fading light trails.
      function point(a: number) {
        const depth = Math.sin(a);
        const k = 1 / (1 - depth * 0.32);
        const x = Math.cos(a) * radius * k * zoom;
        const y = depth * Math.min(radius * height, h * 0.28) * k * zoom;
        return {
          x: x * Math.cos(tilt) - y * Math.sin(tilt),
          y: y * Math.cos(tilt) + x * Math.sin(tilt),
          k,
          depth,
        };
      }
      c.globalCompositeOperation = "lighter";
      const light = c.createRadialGradient(0, 0, 0, 0, 0, u * (0.55 + burst));
      light.addColorStop(0, "rgba(152,210,255," + (0.3 + burst * 0.65) + ")");
      light.addColorStop(
        0.25,
        "rgba(105,63,239," + (0.27 + burst * 0.38) + ")",
      );
      light.addColorStop(1, "transparent");
      c.fillStyle = light;
      c.fillRect(-w / 2, -h / 2, w, h);
      for (const [a, b, k] of stars) {
        const angle = a + t * (0.25 + k * 0.6);
        const r = ((b + 0.14 * t + burst * 0.08) % 1) * Math.hypot(w, h) * 0.56;
        const size = 0.45 + k * k * 1.3;
        c.globalAlpha = (0.5 + 0.45 * Math.sin(k * 51 + t * 17)) * (1 - reveal);
        c.fillStyle = k > 0.6 ? "#a8eaff" : "#ffe0ff";
        const x = Math.cos(angle) * r,
          y = Math.sin(angle) * r;
        c.fillRect(x, y, size, size);
        if (k > 0.86) {
          c.fillRect(x - size * 2, y, 5 * size, 0.65);
          c.fillRect(x, y - size * 2, 0.65, 5 * size);
        }
      }
      c.save();
      c.rotate(t * 1.3);
      c.globalAlpha = (1 - reveal) * 0.45;
      c.strokeStyle = "#acacff";
      c.lineWidth = 1;
      const dial = u * (0.13 + 0.28 * (1 - fly) + 0.13 * burst);
      for (const size of [0.74, 0.93, 1, 1.1]) {
        c.beginPath();
        c.arc(0, 0, dial * size, 0, tau);
        c.stroke();
      }
      for (let i = 0; i < 48; i++) {
        c.rotate(tau / 48);
        c.fillRect(dial * 0.94, 0, dial * (i % 4 ? 0.035 : 0.14), 1.3);
      }
      c.restore();
      c.save();
      c.rotate(-0.3 + t * 0.6);
      c.globalAlpha = 1 - reveal;
      c.fillStyle = "#fff";
      const ray = u * (0.08 + 0.38 * burst + 0.04 * Math.sin(t * 9));
      for (let i = 0; i < 8; i++) {
        c.rotate(tau / 8);
        c.beginPath();
        c.moveTo(-ray * 0.07, 0);
        c.lineTo(0, i % 2 ? ray : ray * 0.45);
        c.lineTo(ray * 0.07, 0);
        c.fill();
      }
      c.restore();
      const cardWidth = Math.min(w * 0.76, h * 0.38);
      cards.forEach((el, i) => {
        const a = phase + (i * tau) / cards.length;
        const p = point(a);
        const enter = ease((t - 0.035 - i * 0.022) / 0.17);
        const hero = i === 0;
        const fade = hero ? 1 : 1 - ease((t - 0.74 - i * 0.004) / 0.13);
        const spread = enter * (1 - gather);
        const tint = colors[i % colors.length];
        c.strokeStyle = tint;
        for (let j = 0; j < 12; j++) {
          const from = point(a - j * 0.052),
            to = point(a - (j + 1) * 0.052);
          c.globalAlpha = (1 - j / 12) ** 2 * spread * 0.64;
          c.beginPath();
          c.moveTo(from.x * spread, from.y * spread);
          c.lineTo(to.x * spread, to.y * spread);
          c.lineWidth = 1.5 * p.k;
          c.stroke();
          c.globalAlpha *= 0.16;
          c.lineWidth = 9 * p.k;
          c.stroke();
        }
        // The first card sweeps across the lens before joining the orbit.
        const pass = hero ? 1 - ease((t - 0.15) / 0.19) : 0;
        const approach = ease(t / 0.2);
        const x = mix(p.x * spread, mix(-w * 0.62, w * 0.35, approach), pass);
        const y = mix(p.y * spread, mix(h * 0.3, -h * 0.12, approach), pass);
        const size = mix(
          Math.min(w * 0.125, h * 0.144) * p.k * enter * (1 - 0.5 * gather),
          cardWidth,
          reveal,
        );
        const scale = mix(size / cardWidth, 0.15 + approach * 1.08, pass);
        const twist = (Math.cos(a) * 57 + Math.sin(a * 2) * 10) * (1 - reveal);
        const roll =
          mix(Math.cos(a) * 15 + tilt * 34, -32 + approach * 52, pass) *
          (1 - reveal);
        el.style.opacity = String(
          enter *
            fade *
            mix(0.64 + (0.36 * (p.depth + 1)) / 2, 1, pass + reveal),
        );
        el.style.zIndex = String(
          hero && (pass > 0.05 || gather > 0.05)
            ? 40
            : Math.round(12 + 10 * p.depth),
        );
        el.style.transform =
          "translate(-50%,-50%) translate3d(" +
          x +
          "px," +
          y +
          "px,0) perspective(" +
          cardWidth * 4 +
          "px) rotateZ(" +
          roll +
          "deg) rotateY(" +
          twist +
          "deg) scale(" +
          scale +
          ")";
      });
      c.globalAlpha = 1;
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [onFinish]);
  return (
    <div className={s.stage}>
      <h2 id="results-title" className={s.hidden}>
        Sorteando cartas
      </h2>
      <canvas ref={canvas} aria-hidden="true" />
      <div ref={ring} aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <div
            key={i}
            className={s.card}
            style={{ color: colors[i % colors.length] }}
          >
            <Back rarity="neutral" />
          </div>
        ))}
      </div>
    </div>
  );
}
