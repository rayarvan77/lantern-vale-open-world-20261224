// Tiny WebAudio synth: soft plucks for pickups, a warm chord for task
// completion, a puttering cart hum. No audio files, no network — oscillators
// only, started after the first key press or click (browser autoplay rules).

let context = null;
let cartOscillator = null;
let cartGain = null;

export function unlockAudio() {
  if (context) {
    if (context.state === "suspended") context.resume();
    return;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return;
  context = new AudioCtor();
}

function pluck(frequency, seconds, volume, type = "sine", delay = 0) {
  if (!context) return;
  const start = context.currentTime + delay;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(context.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

export function playShardChime(collected) {
  pluck(660 + collected * 110, 0.35, 0.12, "triangle");
  pluck(1320 + collected * 110, 0.28, 0.05, "sine", 0.05);
}

export function playCoinTick() {
  pluck(1180, 0.12, 0.06, "square");
  pluck(1560, 0.16, 0.05, "square", 0.06);
}

export function playTaskFanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((note, i) => {
    pluck(note, 0.7, 0.11, "triangle", i * 0.13);
  });
}

export function playTalkBlip() {
  pluck(440, 0.14, 0.07, "triangle");
  pluck(554, 0.18, 0.06, "triangle", 0.09);
}

export function setCartHum(speedRatio) {
  if (!context) return;
  if (!cartOscillator) {
    cartOscillator = context.createOscillator();
    cartGain = context.createGain();
    cartOscillator.type = "sawtooth";
    cartGain.gain.value = 0;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    cartOscillator.connect(filter).connect(cartGain).connect(context.destination);
    cartOscillator.start();
  }
  const target = Math.min(0.045, Math.abs(speedRatio) * 0.05);
  cartGain.gain.setTargetAtTime(target, context.currentTime, 0.12);
  cartOscillator.frequency.setTargetAtTime(58 + Math.abs(speedRatio) * 74, context.currentTime, 0.12);
}
