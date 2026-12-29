// تشنشينة: a riddle that writes itself, letter after letter. Three points for whoever finds it before
// its last word, two once it is complete, one with the first letter of the answer.
import { Buzz } from './buzz.js';
import { same } from './game.js';
import { sameIdea } from './match.js';
import { clean } from '../text.js';
import { RIDDLES } from '../words/chanchina.js';

const LETTERS = { slow: 6, fast: 10 }; // a second
const THINK = { slow: 14_000, fast: 8000 };
const HINTED = 0.7; // of the time to think, once the first letter is out

/** The first letter of an answer: not that of its article. */
function initial(text) {
  const bare = text.replace(/^(ال(?=.{2})|el[\s-]+)/i, '');
  return (/^(ch|th|dh)/i.exec(bare)?.[0] ?? [...bare][0] ?? '').toLocaleUpperCase('fr');
}

export class Chanchina extends Buzz {
  static key = 'chanchina';

  static cards = RIDDLES;

  static each = { slow: 42, fast: 34 };

  /** A riddle and its answer. */
  static own(a, b) {
    const card = { a: clean(a, 90), b: clean(b, 28) };
    return card.a && card.b && !sameIdea(card.a, card.b) ? card : null;
  }

  static fromOwn({ a, b }) { return { q: same(a), w: same(b) }; }

  /** The time to write the riddle: the same in both scripts. */
  writing() {
    const { q } = this.read(this.card);
    return Math.round(1000 * Math.max(q.ar.length, q.lt.length) / LETTERS[this.settings.timer]);
  }

  think() { return THINK[this.settings.timer]; }

  base() { return this.writing() + Math.round(this.think() * (1 + HINTED)); }

  moments() { return [this.writing(), this.writing() + this.think()]; }

  worth(ms) { return 3 - this.moments().filter((at) => ms >= at).length; }

  /** The phones and the TV write it themselves, each in its script: they need all of it to do so. */
  shown(ms) {
    const { q, w } = this.read(this.card);
    const hint = ms >= this.moments()[1] ? { ar: initial(w.ar), lt: initial(w.lt) } : null;
    return { riddle: q, writing: this.writing(), hint };
  }
}
