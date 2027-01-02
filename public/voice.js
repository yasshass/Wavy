// The voice of the narrator: one short recording for each thing he says, in public/voice.
const player = new Audio();
player.preload = 'auto';

/** Phones only make a sound that began with a tap: this is called inside one, before the night. */
export function warmUp() {
  player.src = '/voice/silence.mp3';
  player.play().catch(() => {});
}

/** So that he does not start late. */
export function fetchLines(keys) {
  for (const key of keys) fetch(`/voice/${key}.mp3`).catch(() => {});
}

export function speak(key) {
  player.src = `/voice/${key}.mp3`;
  // After a reload there was no tap yet: he will be heard again from the next one on.
  player.play().catch(() => document.addEventListener('pointerdown', warmUp, { once: true }));
}

export function hush() { player.pause(); }

let audio = null;
/** His drum alone, for a table without a TV that does not want his voice. */
export function beat() {
  try {
    audio ??= new AudioContext();
    audio.resume();
    for (const [when, from, to, length] of [[0, 170, 55, 0.35], [0.28, 170, 55, 0.35], [0.56, 900, 420, 0.08]]) {
      const at = audio.currentTime + when;
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.frequency.setValueAtTime(from, at);
      o.frequency.exponentialRampToValueAtTime(to, at + length);
      g.gain.setValueAtTime(0.6, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + length);
      o.connect(g).connect(audio.destination);
      o.start(at);
      o.stop(at + length);
    }
  } catch { /* no sound is fine */ }
}
