// سخّن مخّك: a thing talks about itself, from the hardest clue to the easiest, while its value melts
// like an ice cream in August. The first who knows stops everybody.
import { Buzz } from './buzz.js';
import { same } from './game.js';
import { sameIdea } from './match.js';
import { clean } from '../text.js';
import { QUESTIONS } from '../words/mokh.js';

/** Between two clues, in ms; the last one stays half as long again. */
const PACE = { slow: 9000, fast: 6000 };
const FULL = 100;
const STEPS = 10;
const OWN_CLUES = 3;

export class Mokh extends Buzz {
  static key = 'mokh';

  static cards = QUESTIONS;

  static thanks = 20;

  static each = { slow: 48, fast: 40 };

  /** The answer, then three clues, the hardest first. */
  static own(a, b) {
    const answer = clean(a, 28);
    const clues = (Array.isArray(b) ? b : []).slice(0, OWN_CLUES).map((x) => clean(String(x).replaceAll('/', ' '), 60)).filter(Boolean);
    if (!answer || clues.length < OWN_CLUES || clues.some((x) => sameIdea(x, answer))) return null;
    return { a: answer, b: clues.join(' / ') };
  }

  static fromOwn({ a, b }) { return { kind: 'own', w: same(a), clues: b.split(' / ').map(same) }; }

  pace() { return PACE[this.settings.timer]; }

  clues() { return this.read(this.card).clues; }

  base() { return (this.clues().length + 0.5) * this.pace(); }

  moments() {
    const melts = Array.from({ length: STEPS - 1 }, (_, i) => Math.ceil((i + 1) * this.base() / STEPS));
    return [...this.clues().map((_, i) => i * this.pace()), ...melts].sort((a, b) => a - b);
  }

  worth(ms) {
    return Math.max(1, STEPS - Math.floor(ms * STEPS / this.base())) * FULL / STEPS;
  }

  topic() { return { kind: this.read(this.card).kind }; }

  shown(ms) {
    const clues = this.clues();
    return { clues: clues.slice(0, 1 + Math.floor(ms / this.pace())), many: clues.length };
  }
}
