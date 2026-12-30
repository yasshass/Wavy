// سرّ بنقطة: "the answer is Layla!", but the question is covered. Everybody answers a secret question
// with the name of somebody at the table. Then, one name at a time, the others guess among three
// questions which one it was. Whoever was wrong can pay one point to know, and the person who was
// named earns it. The screen never shows which question was the real one.
//
//   whisper > named > sell > named > sell > … > scores > whisper > … > final
import { Dare } from './dare.js';
import { same } from './game.js';
import { TIMER, LEVEL } from './pen.js';
import { clean } from '../text.js';
import { SECRETS } from '../words/nokta.js';

const POCKET = 3; // points to begin with, to have something to be greedy with
const RIGHT = 2;
const HONEST = 1; // for the one who named somebody, for each person who understood why
const PRICE = 1;
const IDEA = 1; // for whoever wrote the question
const LURES = 2; // questions that nobody asked, next to the real one

export class Nokta extends Dare {
  static key = 'nokta';

  static cards = SECRETS;

  static options = { rounds: { value: 1, from: [1, 2, 3] }, timer: TIMER, level: LEVEL };

  static timers = { slow: { whisper: 45, named: 30 }, fast: { whisper: 25, named: 15 } };

  static lengths = [1, 2, 3].map((rounds) => ({ rounds }));

  static gap({ rounds }) { return 1.5 * rounds ** 0.09; }

  static minutes({ rounds }, players) { return Math.max(2, Math.round(rounds * (0.5 + 0.55 * players))); }

  static own(a) {
    const text = clean(a, 60);
    return text ? { a: text, b: '' } : null;
  }

  static fromOwn({ a }) { return { w: same(a) }; }

  static kept = [...super.kept, 'asked', 'picks', 'swapped', 'items', 'at', 'votes', 'bought', 'buried', 'pocket'];

  constructor(table) {
    super(table);
    this.asked = {}; // player -> their secret question, as in the deck
    this.picks = {}; // player -> whom they named
    this.swapped = []; // those who changed their question
    this.items = []; // { by, who, options: three cards, truth: the place of the real one }
    this.at = 0;
    this.votes = {}; // player -> 0, 1 or 2
    this.bought = []; // those who paid to know
    this.buried = 0; // questions that nobody understood, and nobody paid for
    this.pocket = []; // those who got their first points
  }

  // ---------- flow ----------

  startRound() {
    this.round++;
    Object.assign(this, { asked: {}, picks: {}, swapped: [], items: [], at: 0, votes: {}, bought: [], deltas: {} });
    this.admit();
    this.purse();
    for (const id of this.people()) this.deal(id);
    this.table.enter('whisper', this.seconds('whisper'));
  }

  /** The pocket money, once each. */
  purse() {
    for (const id of this.people()) {
      if (this.pocket.includes(id)) continue;
      this.pocket.push(id);
      this.table.score(id, this.scoreOf(id) + POCKET);
    }
  }

  deal(id) {
    this.dealt = id;
    this.asked[id] = this.draw();
  }

  /** Nobody gets the question they wrote. */
  choose(deck) {
    for (let i = deck.length - 1; i >= 0; i--) if (deck[i]?.by !== this.dealt || !deck[i].by) return i;
    return -1;
  }

  joined() {
    const { phase } = this.table;
    if (phase === 'final' || phase === 'scores') return;
    this.admit();
    this.purse();
    if (phase === 'whisper') for (const id of this.people()) if (!(id in this.asked)) this.deal(id);
  }

  /** The real question between two others that nobody was asked in this round. */
  lay() {
    const real = Object.values(this.asked);
    const lures = this.table.shuffle(SECRETS.map((_, n) => n).filter((n) => this.suits(SECRETS[n]) && !real.includes(n)));
    return this.table.shuffle(Object.entries(this.picks)).map(([by, who]) => {
      const options = this.table.shuffle([this.asked[by], ...lures.splice(0, LURES)]);
      return { by, who, options, truth: options.indexOf(this.asked[by]) };
    });
  }

  get item() { return this.items[this.at]; }

  waiting() { return this.table.phase === 'whisper' || this.table.phase === 'named'; }

  isDone(id) {
    const { phase } = this.table;
    if (phase === 'whisper') return id in this.picks;
    return phase !== 'named' || id in this.votes || !this.mayGuess(id);
  }

  close() {
    if (this.table.phase === 'whisper') {
      this.items = this.lay();
      this.at = -1;
      this.goOn();
    } else if (this.table.phase === 'named') this.settle();
  }

  /** Names of people who went home are not worth guessing. */
  goOn() {
    do this.at++; while (this.item && !(this.here(this.item.by) && this.here(this.item.who)));
    Object.assign(this, { votes: {}, bought: [] });
    if (this.item) this.table.enter('named', this.seconds('named')); else this.finishRound();
  }

  /** Whoever understood is paid, and so is whoever named somebody well. */
  settle() {
    for (const id of this.right()) {
      this.give(id, RIGHT);
      this.give(this.item.by, HONEST);
    }
    if (this.author()) this.give(this.author(), IDEA);
    this.table.enter('sell');
  }

  leave() {
    if (!this.right().length && !this.bought.length) this.buried++;
    this.goOn();
  }

  next() {
    if (this.table.phase === 'sell') this.leave(); else super.next();
  }

  gone(id) {
    if (this.table.phase !== 'whisper') return;
    delete this.asked[id];
    delete this.picks[id];
    for (const [by, who] of Object.entries(this.picks)) if (who === id) delete this.picks[by];
  }

  mentions(id) {
    if (this.table.phase !== 'named' && this.table.phase !== 'sell') return false;
    return id === this.item.by || id === this.item.who || id in this.votes || this.bought.includes(id);
  }

  // ---------- taps ----------

  /** Whoever wrote this question, unless they are the one who was asked. */
  author() {
    const card = this.item.options[this.item.truth];
    return (typeof card === 'object' && this.here(card.by) && card.by) || null;
  }

  mayGuess(id) { return this.here(id) && id !== this.item.by && id !== this.author(); }

  right() { return Object.keys(this.votes).filter((id) => this.votes[id] === this.item.truth); }

  knows(id) { return id === this.item.by || id === this.author() || this.votes[id] === this.item.truth || this.bought.includes(id); }

  /** Who gets the point of a curious person. */
  paid(id) { return id === this.item.who ? this.item.by : this.item.who; }

  act(id, m) {
    if (m.t !== 'play' || !this.here(id)) return;
    const { phase } = this.table;
    if (phase === 'whisper') {
      if (m.do === 'name' && m.id !== id && this.here(m.id)) this.picks[id] = m.id;
      if (m.do === 'swap' && !(id in this.picks) && !this.swapped.includes(id)) {
        this.swapped.push(id);
        this.deal(id);
      }
    } else if (phase === 'named') {
      if (m.do === 'guess' && this.mayGuess(id) && Number.isInteger(m.w) && m.w >= 0 && m.w < this.item.options.length) this.votes[id] = m.w;
    } else if (phase === 'sell') {
      if (m.do === 'pay' && !this.knows(id) && this.scoreOf(id) >= PRICE) {
        this.bought.push(id);
        this.give(id, -PRICE);
        this.give(this.paid(id), PRICE);
      }
      if (m.do === 'go' && id === this.item.by) this.leave();
    }
  }

  // ---------- what may be seen ----------

  common() {
    const { phase } = this.table;
    const v = super.common();
    if (phase === 'whisper') v.total = this.people().length;
    if (phase === 'named' || phase === 'sell') {
      Object.assign(v, { by: this.item.by, who: this.item.who, index: this.at + 1, total: this.items.length });
    }
    if (phase === 'named') v.options = this.item.options.map((c) => this.read(c).w);
    if (phase === 'sell') Object.assign(v, { right: this.right(), bought: this.bought, author: this.author(), price: PRICE });
    if (phase === 'final') v.buried = this.buried;
    return v;
  }

  view(id) {
    const v = this.common();
    const { phase } = this.table;
    if (phase === 'scores' || phase === 'final') return v;
    v.role = !this.here(id) ? 'late' : 'player';
    if (v.role === 'late') return v;
    if (phase === 'whisper') {
      const card = this.asked[id];
      Object.assign(v, { secret: card === undefined ? null : this.read(card).w, named: this.picks[id] ?? null, swap: !this.swapped.includes(id) });
    }
    if (phase === 'named') {
      if (id === this.item.by) v.role = 'by'; else if (id === this.author()) v.role = 'author';
      if (v.role !== 'player') v.truth = this.item.truth;
      v.vote = this.votes[id] ?? null;
    }
    if (phase === 'sell' && this.knows(id)) v.secret = this.read(this.item.options[this.item.truth]).w;
    return v;
  }
}
