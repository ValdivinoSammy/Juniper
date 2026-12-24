import home from "../assets/audios/tela inicial.mpeg?url";
import banners from "../assets/audios/tela de banners.mpeg?url";

export type Scene = "home" | "journey" | "banners";
const tracks = { home, banners };

// Play the intro once. Blend it into the tail, then resume just past it.
export function blendLoop(buffer: AudioBuffer) {
  const frames = Math.min(
    Math.round(buffer.sampleRate * 3),
    Math.floor(buffer.length / 4),
  );
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const samples = buffer.getChannelData(channel);
    const tail = samples.length - frames;
    for (let i = 0; i < frames; i++) {
      const mix = 0.5 - 0.5 * Math.cos((Math.PI * i) / (frames - 1));
      samples[tail + i] = samples[tail + i] * (1 - mix) + samples[i] * mix;
    }
  }
  return frames / buffer.sampleRate;
}

export function startMusic(ac: AudioContext, scene: Exclude<Scene, "journey">) {
  const request = new AbortController();
  let source: AudioBufferSourceNode | undefined;
  const volume = ac.createGain();
  volume.gain.value = 0;
  async function load() {
    const response = await fetch(tracks[scene], { signal: request.signal });
    if (!response.ok) throw new Error(String(response.status));
    const buffer = await ac.decodeAudioData(await response.arrayBuffer());
    if (request.signal.aborted) return;
    source = ac.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = blendLoop(buffer);
    source.loopEnd = buffer.duration;
    source.connect(volume).connect(ac.destination);
    source.onended = () => volume.disconnect();
    const now = ac.currentTime;
    volume.gain.setValueAtTime(0, now);
    volume.gain.linearRampToValueAtTime(0.35, now + 1.6);
    source.start(now);
  }
  void load().catch((error) => {
    if (!request.signal.aborted)
      console.error("Falha ao carregar a trilha", scene, error);
  });
  return () => {
    request.abort();
    if (!source || ac.state === "closed") return;
    const now = ac.currentTime;
    volume.gain.cancelAndHoldAtTime(now);
    volume.gain.linearRampToValueAtTime(0, now + 1.4);
    source.stop(now + 1.45);
  };
}
