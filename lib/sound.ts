let ctx: AudioContext | null = null;

function tone(freq: number, at: number, dur: number, vol: number): void {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + dur);
}

/** Synthesized cues, no audio files: a soft tick when a card opens, two tones when time is up. */
export function play(cue: "open" | "end"): void {
  if (typeof AudioContext === "undefined") return;
  ctx ??= new AudioContext();
  const t = ctx.currentTime;
  if (cue === "open") tone(660, t, 0.08, 0.08);
  else {
    tone(880, t, 0.25, 0.2);
    tone(660, t + 0.28, 0.4, 0.2);
  }
}

export function buzz(pattern: number | number[]): void {
  // iOS Safari has no vibrate, even though lib.dom types it.
  if ("vibrate" in navigator) navigator.vibrate(pattern);
}
