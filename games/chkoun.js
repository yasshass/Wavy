// شكون قالها؟: everybody answers the same question. The answers stand behind closed shutters:
// who lives there? First everybody guesses all of them, then the shutters open one by one.
import { Pen, TIMER, LEVEL } from './pen.js';
import { same } from './game.js';
import { sameAnswer } from './match.js';
import { PERSONAL } from '../words/chkoun.js';

const FOUND = 1;
const MYSTERY = 2; // for whoever was found by some, but not by everybody
const SHOW_MS = 3200;

export class Chkoun extends Pen {
  static key = 'chkoun';

  static minPlayers = 4;

  static cards = PERSONAL;

  static max = 50;

  static options = { rounds: { value: 2, from: [1, 2, 3, 4, 5] }, timer: TIMER, level: LEVEL };

  // To vote: some seconds, and then some for each answer.
  static timers = { slow: { write: 75, vote: 20, each: 14 }, fast: { write: 40, vote: 10, each: 7 } };

  static lengths = [1, 2, 3, 4, 5].map((rounds) => ({ rounds }));

  static twists = ['kelma'];

  static gap({ rounds }, players) { return (players < 5 ? 1 : 1.28) * rounds ** 0.35; }

  static minutes({ rounds }, players) {
    return Math.max(2, Math.round(rounds * (0.9 + 0.33 * players)));
  }

  static fromOwn({ a }) { return { w: same(a) }; }

  lay() {
    const items = [];
    for (const [id, { text }] of Object.entries(this.sheets)) {
      const twin = items.find((x) => sameAnswer(x.text, text));
      if (twin) twin.by.push(id); else items.push({ text, by: [id] });
    }
    return this.table.shuffle(items);
  }

  open() {
    // One answer, or the same one for everybody: there is nobody to look for.
    if (this.items.length < 2) return this.table.enter('unveil');
    const each = this.seconds('each');
    this.table.enter('vote', each && this.seconds('vote') + each * this.items.length);
  }

  /** Who may be behind the shutters. */
  people() { return Object.keys(this.sheets); }

  voted(id) { return Boolean(this.votes[id]?.lock); }

  vote(id, { picks, lock }) {
    if (!picks || typeof picks !== 'object') return;
    const people = this.people();
    const kept = {};
    this.items.forEach((x, w) => {
      if (!x.by.includes(id) && picks[w] !== id && people.includes(picks[w])) kept[w] = picks[w];
    });
    this.votes[id] = { picks: kept, lock: Boolean(lock) || this.voted(id) };
  }

  guesses(w) {
    const { by } = this.items[w];
    return Object.entries(this.votes).filter(([id]) => !by.includes(id))
      .map(([id, v]) => ({ id, pick: v.picks[w] ?? null, ok: by.includes(v.picks[w]) }));
  }

  /** Found by some, but not by all of them. */
  mystery(w) {
    const all = this.guesses(w);
    const found = all.filter((g) => g.ok).length;
    return found > 0 && found < all.length;
  }

  points() {
    const out = {};
    const give = (id, n) => { out[id] = (out[id] ?? 0) + n; };
    this.items.forEach((x, w) => {
      for (const g of this.guesses(w)) if (g.ok) give(g.id, FOUND);
      if (this.mystery(w)) x.by.forEach((id) => give(id, MYSTERY));
    });
    return out;
  }

  laid() { return { texts: this.items.map((x) => x.text), people: this.people() }; }

  ballot(id) {
    const { picks = {}, lock = false } = this.votes[id] ?? {};
    return { picks, lock, own: this.items.findIndex((x) => x.by.includes(id)) };
  }

  unveiled() {
    const { text, by } = this.items[this.at];
    return { w: this.at, text, by, guesses: this.guesses(this.at), mystery: this.mystery(this.at) ? MYSTERY : 0, texts: this.items.map((x) => x.text), show: SHOW_MS };
  }

  mentions(id) {
    return super.mentions(id) || (this.table.phase === 'unveil' && Object.values(this.votes).some((v) => Object.values(v.picks).includes(id)));
  }
}
