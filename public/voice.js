// The narrator's voice: the phone reads him aloud, if it knows how to speak Arabic. Nothing is sent
// anywhere by this page: the voice is the phone's own.
const speech = window.speechSynthesis;
let arabic = null;

function look() {
  arabic = speech?.getVoices().find((v) => /^ar\b|^ar[-_]/i.test(v.lang)) ?? null;
}
if (speech) {
  look();
  speech.addEventListener?.('voiceschanged', look);
}

export const canSpeak = () => Boolean(arabic);

/** Phones only speak after a tap: this is called inside one, before the night begins. */
export function warmUp() {
  if (!speech) return;
  look();
  speech.speak(new SpeechSynthesisUtterance(' '));
}

export function speak(text) {
  if (!arabic) return;
  const line = new SpeechSynthesisUtterance(text);
  line.voice = arabic;
  line.lang = arabic.lang;
  line.rate = 0.95;
  line.pitch = 0.85;
  speech.cancel();
  speech.speak(line);
}

export function hush() { speech?.cancel(); }

let audio = null;
/** His drum, for the tables without a TV. */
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
