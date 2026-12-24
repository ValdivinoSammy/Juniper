import { expect, it, vi } from "vitest";
import { blendLoop, startMusic } from "./src/hooks/music";
function buffer() {
  const channels = [
    Float32Array.from({ length: 48 }, (_, i) => i / 48),
    Float32Array.from({ length: 48 }, (_, i) => -i / 48),
  ];
  return {
    sampleRate: 3,
    length: 48,
    duration: 16,
    numberOfChannels: 2,
    getChannelData: (i: number) => channels[i],
  } as AudioBuffer;
}
it("mantém a continuidade dos dois canais na repetição", () => {
  const audio = buffer();
  expect(blendLoop(audio)).toBe(3);
  for (const i of [0, 1]) {
    const samples = audio.getChannelData(i);
    expect(samples[39]).toBeCloseTo(((i ? -1 : 1) * 39) / 48);
    expect(samples[43]).toBeCloseTo(((i ? -1 : 1) * 23.5) / 48);
    expect(samples[47]).toBe(samples[8]);
  }
});
it.each([
  ["home", "tela inicial"],
  ["banners", "tela de banners"],
] as const)("reproduz %s com loop e transições", async (scene, name) => {
  const ramp = vi.fn();
  const gain = {
    gain: {
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: ramp,
      cancelAndHoldAtTime: vi.fn(),
    },
    connect: vi.fn(),
  };
  const source = { connect: () => gain, start: vi.fn(), stop: vi.fn() };
  const context = {
    currentTime: 0,
    createGain: () => gain,
    createBufferSource: () => source,
    decodeAudioData: async () => buffer(),
  };
  const fetchAudio = vi.fn(async () => new Response(new Uint8Array(1)));
  vi.stubGlobal("fetch", fetchAudio);
  try {
    const stop = startMusic(context as unknown as AudioContext, scene);
    await vi.waitFor(() => expect(source.start).toHaveBeenCalled());
    expect(
      decodeURI(String((fetchAudio.mock.calls as unknown[][])[0][0])),
    ).toContain(name);
    expect(source).toMatchObject({ loop: true, loopStart: 3, loopEnd: 16 });
    expect(ramp).toHaveBeenCalledWith(0.35, 1.6);
    context.currentTime = 5;
    stop();
    expect(ramp).toHaveBeenCalledWith(0, 6.4);
    expect(source.stop).toHaveBeenCalledWith(6.45);
  } finally {
    vi.unstubAllGlobals();
  }
});
