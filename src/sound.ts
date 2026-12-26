import { get } from "./flight";
function create() {
  const ctx = new AudioContext(),
    master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  function layer(frequency: number, q: number) {
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = q;
    source.connect(filter).connect(gain).connect(master);
    source.start();
    gain.gain.value = 0;
    return gain.gain;
  }
  const air = layer(360, 0.6),
    chain = layer(3200, 2),
    leaves = layer(1600, 1);
  return {
    ctx,
    update(volume: number, speed: number, distance: number) {
      const t = ctx.currentTime,
        ratio = Math.min(1, Math.abs(speed) / 12);
      master.gain.setTargetAtTime(volume, t, 0.04);
      air.setTargetAtTime(ratio * ratio * 0.65, t, 0.09);
      chain.setTargetAtTime(
        0.15 * ratio * Math.pow(0.5 + 0.5 * Math.cos(distance * 13), 4),
        t,
        0.009,
      );
      leaves.setTargetAtTime(0.025 + 0.012 * Math.sin(t * 0.78), t, 0.2);
    },
  };
}
export function sound() {
  let audio: ReturnType<typeof create> | undefined,
    enabled = false;
  const toggle = get("audio"),
    volume = get("volume") as HTMLInputElement;
  toggle.onclick = async () => {
    audio ??= create();
    enabled = !enabled;
    if (enabled) await audio.ctx.resume();
    toggle.textContent = enabled ? "Mute" : "Enable sound";
    toggle.setAttribute("aria-pressed", String(enabled));
  };
  return (riding: boolean, speed: number, distance: number) => {
    audio?.update(
      enabled && riding && !document.hidden ? volume.valueAsNumber / 100 : 0,
      speed,
      distance,
    );
  };
}
