// Wordloom's sounds: tiny synthesized plucks from the Web Audio oscillator,
// no audio files and no network. Sound is a garnish; the game plays fine
// with it muted, and the mute button on screen toggles it.
let context = null;
let muted = false;

/** True when sound is currently muted. */
export function isMuted() {
  return muted;
}

/** Flip the mute switch; returns the new state. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensureContext() {
  if (context) return context;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  context = new AudioContext();
  return context;
}

function pluck(frequency, duration, type, volume) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

/** A soft tick as a tile joins the path. */
export function playPick(step) {
  pluck(420 + step * 46, 0.09, 'sine', 0.12);
}

/** A rising two-note chime when a word is woven in. */
export function playWeave(chain) {
  pluck(523, 0.12, 'triangle', 0.16);
  setTimeout(() => pluck(659 + chain * 30, 0.18, 'triangle', 0.16), 70);
}

/** A low buzz when a word is refused. */
export function playReject() {
  pluck(160, 0.22, 'sawtooth', 0.08);
}

/** A little fanfare when the round ends. */
export function playFinish() {
  [523, 659, 784, 1047].forEach((freq, i) => {
    setTimeout(() => pluck(freq, 0.22, 'triangle', 0.15), i * 110);
  });
}
