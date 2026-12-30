// حلوة وحارّة: one sweet word and one spicy word, said to somebody's face. The spicy one teases a habit,
// never looks. Then that person owns up or denies it, while the others bet on what they will say.
// Each sweet word puts a rose on a head, and everybody gets as many. Whoever hears speaks next.
//
//   face > admit > rose > face > … > final
import { Dare } from './dare.js';
import { same } from './game.js';
import { TIMER, LEVEL } from './pen.js';
import { clean } from '../text.js';
import { STARTS } from '../words/helwa.js';

const SWEET = 1;
const SPICY = 1;
const GUESS = 1;
const SURPRISE = 2; // for whoever answered what most people did not expect

export class Helwa extends Dare {
  static key = 'helwa';

  static cards = STARTS;

  static options = { turns: { value: 1, from: [1, 2, 3] }, timer: TIMER, level: LEVEL };

  static timers = { slow: { face: 75, admit: 25 }, fast: { face: 45, admit: 15 } };

  static lengths = [1, 2, 3].map((turns) => ({ turns }));

  static gap({ turns }) { return 1.5 * turns ** 0.29; }

  static minutes({ turns }, players) { return Math.max(2, Math.round(turns * players * 0.85)); }

  /** The beginning of a sweet sentence, then of a spicy one. */
  static own(a, b) {
    const sweet = clean(a, 40);
    const hot = clean(b, 40);
    return sweet && hot ? { a: sweet, b: hot } : null;
  }

  static fromOwn({ a, b }) { return { w: same(a), hot: same(b) }; }

  static kept = [...super.kept, 'order', 'at', 'pairs', 'speaker', 'target', 'said', 'answer', 'guesses', 'dropped', 'roses', 'swapped', 'told', 'surprise'];

  constructor(table) {
    super(table);
    this.rounds = this.settings.turns;
    this.order = []; // each speaks to the next one, and the last one to the first
    this.at = -1;
    this.pairs = []; // who has already spoken to whom
    this.told = 0; // turns that are over
    this.roses = {}; // player -> how many
    this.clear();
  }

  clear() {
    Object.assign(this, {
      card: null, speaker: null, target: null, deltas: {}, swapped: false,
      said: null, // 'sweet' or 'both'
      answer: null, // true when they own up
      guesses: {}, // player -> what they think the answer will be
      dropped: false, // the spicy one was taken back
      surprise: false,
    });
  }

  // ---------- flow ----------

  startRound() {
    this.round++;
    this.admit();
    this.order = this.circle(this.people());
    this.at = -1;
    this.startTurn();
  }

  /** A circle in which nobody speaks again to the same person, when there is a way. */
  circle(ids) {
    let best = null;
    for (let k = 0; k < 40; k++) {
      const order = this.table.shuffle([...ids]);
      const twice = order.filter((id, i) => this.pairs.includes(`${id}>${order[(i + 1) % order.length]}`)).length
        + (order[0] === this.speaker ? 0.5 : 0);
      if (!best || twice < best.twice) best = { order, twice };
      if (!twice) break;
    }
    return best.order;
  }

  startTurn() {
    if (++this.at >= this.order.length) {
      if (this.round >= this.rounds) return this.table.enter('final');
      return this.startRound();
    }
    this.clear();
    this.admit();
    this.speaker = this.order[this.at];
    this.target = this.order[(this.at + 1) % this.order.length];
    this.pairs.push(`${this.speaker}>${this.target}`);
    this.card = this.draw();
    this.table.enter('face', this.seconds('face'));
  }

  joined() {
    if (this.table.phase === 'final') return;
    this.admit();
    for (const id of this.people()) if (!this.order.includes(id)) this.order.push(id);
  }

  gone(id) {
    const i = this.order.indexOf(id);
    if (i < 0) return;
    this.order.splice(i, 1);
    if (i <= this.at) this.at--;
    if ((id === this.speaker || id === this.target) && this.waiting()) this.startTurn();
  }

  voters() { return this.people().filter((id) => id !== this.speaker && id !== this.target); }

  waiting() { return this.table.phase === 'face' || this.table.phase === 'admit'; }

  isDone(id) {
    const { phase } = this.table;
    if (phase === 'face') return id !== this.speaker;
    if (phase !== 'admit' || id === this.speaker) return true;
    return id === this.target ? this.answer !== null : id in this.guesses;
  }

  close() {
    if (this.table.phase === 'face') this.spoken('sweet');
    else if (this.table.phase === 'admit') {
      this.answer ??= true; // silence is a sign of agreement
      this.settle();
    }
  }

  spoken(what) {
    this.said = what;
    if (what === 'both') this.table.enter('admit', this.seconds('admit')); else this.settle();
  }

  settle() {
    this.roses[this.target] = (this.roses[this.target] ?? 0) + 1;
    this.told++;
    this.give(this.speaker, SWEET);
    if (this.said === 'both' && !this.dropped) {
      this.give(this.speaker, SPICY);
      const bets = Object.keys(this.guesses).filter((id) => this.here(id));
      const right = bets.filter((id) => this.guesses[id] === this.answer);
      for (const id of right) this.give(id, GUESS);
      this.surprise = right.length * 2 < bets.length;
      if (this.surprise) this.give(this.target, SURPRISE);
    }
    this.table.enter('rose');
  }

  next() {
    if (this.table.phase === 'rose') this.startTurn(); else super.next();
  }

  mentions(id) { return this.table.phase !== 'final' && (id === this.speaker || id === this.target || id in this.guesses); }

  // ---------- taps ----------

  act(id, m) {
    if (m.t !== 'play' || !this.here(id)) return;
    const { phase } = this.table;
    if (phase === 'face' && id === this.speaker) {
      if (m.do === 'swap' && !this.swapped) { this.swapped = true; this.card = this.draw(); }
      if (m.do === 'said') this.spoken(m.both === true ? 'both' : 'sweet');
    } else if (phase === 'admit') {
      // Either of the two can take the spicy one back, and nobody is told which one did.
      if (m.do === 'drop' && (id === this.speaker || id === this.target)) { this.dropped = true; this.settle(); }
      if (m.do === 'answer' && typeof m.yes === 'boolean') {
        if (id === this.target) this.answer = m.yes; else if (id !== this.speaker) this.guesses[id] = m.yes;
      }
    } else if (phase === 'rose' && m.do === 'go' && id === this.speaker) this.startTurn();
  }

  // ---------- what may be seen ----------

  common() {
    const { phase } = this.table;
    const v = { round: this.round, rounds: this.rounds, roses: this.roses };
    if (phase === 'final') return { ...v, deltas: this.deltas };
    Object.assign(v, { speaker: this.speaker, target: this.target, index: this.told + (phase === 'rose' ? 0 : 1), total: this.told + (phase === 'rose' ? 0 : 1) + (this.order.length - 1 - this.at) + (this.rounds - this.round) * this.order.length });
    // Everybody has just heard it.
    if (phase === 'admit') v.hot = this.read(this.card).hot;
    if (phase === 'rose') {
      const both = this.said === 'both' && !this.dropped;
      Object.assign(v, { deltas: this.deltas, both, flew: this.dropped });
      if (both) Object.assign(v, { hot: this.read(this.card).hot, answer: this.answer, guesses: this.guesses, surprise: this.surprise });
    }
    return v;
  }

  view(id) {
    const v = this.common();
    const { phase } = this.table;
    if (phase === 'final') return v;
    v.role = !this.here(id) ? 'late' : id === this.speaker ? 'speaker' : id === this.target ? 'target' : 'voter';
    if (phase === 'face' && v.role === 'speaker') Object.assign(v, { sweet: this.read(this.card).w, hot: this.read(this.card).hot, swap: !this.swapped });
    if (phase === 'admit') v.mine = (v.role === 'target' ? this.answer : this.guesses[id]) ?? null;
    return v;
  }
}
