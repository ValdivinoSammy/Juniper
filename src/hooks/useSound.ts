import { startMusic, type Scene } from "./music";
import { useRef, useEffect, useState } from "react";
function chime(ac: AudioContext, f: number) {
  let o = ac.createOscillator(),
    g = ac.createGain();
  o.frequency.value = f;
  o.connect(g).connect(ac.destination);
  g.gain.setValueAtTime(0.07, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.85);
  o.start();
  o.stop(ac.currentTime + 0.86);
}

function rideSound(ac: AudioContext) {
  const noise = ac.createBuffer(1, ac.sampleRate * 7, ac.sampleRate),
    data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(),
    filter = ac.createBiquadFilter(),
    gain = ac.createGain(),
    t = ac.currentTime;
  src.buffer = noise;
  src.connect(filter).connect(gain).connect(ac.destination);
  for (let [s, f, v] of [
    [0, 120, 0],
    [1.4, 380, 0.19],
    [3.4, 160, 0.12],
    [5.3, 2100, 0.35],
    [6.8, 230, 0],
  ]) {
    filter.frequency.linearRampToValueAtTime(f, t + s);
    gain.gain.linearRampToValueAtTime(v, t + s);
  }
  src.start();
  return src;
}
export function useSound(scene: Scene) {
  const audio = useRef<AudioContext | null>(null);
  const ride = useRef<AudioBufferSourceNode | null>(null);
  const [enabled, setEnabled] = useState(false);
  useEffect(
    () => () => {
      void audio.current?.close();
      audio.current = null;
    },
    [],
  );
  const track = scene === "banners" ? "banners" : "home";
  useEffect(() => {
    if (!enabled || !audio.current) return;
    return startMusic(audio.current, track);
  }, [enabled, track]);

  // Browsers may require a gesture before audio can start.
  useEffect(() => {
    if (typeof AudioContext === "undefined") return;
    const ac = (audio.current ??= new AudioContext());
    const unlock = (event: Event) => {
      if (
        event.target instanceof Element &&
        event.target.closest("[data-sound-toggle]")
      )
        return;
      if (ac.state !== "running") void ac.resume().catch(() => {});
    };
    const ready = () => {
      if (ac.state !== "running" || audio.current !== ac) return;
      setEnabled(true);
      remove();
    };
    function remove() {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      ac.removeEventListener("statechange", ready);
    }
    ac.addEventListener("statechange", ready);
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    ready();
    return remove;
  }, []);
  function toggle() {
    const ac = (audio.current ??= new AudioContext());
    void ac.resume();
    if (!enabled) chime(ac, 740);
    setEnabled(!enabled);
  }
  function play(f: number) {
    if (enabled && audio.current) chime(audio.current, f);
  }
  function depart() {
    if (enabled && audio.current) ride.current = rideSound(audio.current);
  }
  function stop() {
    ride.current?.stop();
    ride.current = null;
  }
  return { enabled, toggle, play, depart, stop };
}
