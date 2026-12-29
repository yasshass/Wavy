// زوز كذبات وصحيحة: everybody writes three things about themselves, only one of them true. Then
// each in turn reads theirs out with a straight face, and the others look for the truth.
import { Pen, TIMER, LEVEL } from './pen.js';
import { same } from './game.js';
import { plain } from '../public/plain.js';
import { clean } from '../text.js';
import { IDEAS } from '../words/kethba.js';

const RIGHT = 2;
const FOOLED = 1; // for the teller, for each person who believed a lie
const HINTS = 3; // ideas on each phone, for those who have never done anything
const SHOW_MS = 4200;

export class Kethba extends Pen {
  static key = 'kethba';

  static cards = IDEAS;

  static max = 60;

  static options = { timer: TIMER, level: LEVEL };

  static timers = { slow: { write: 180, vote: 75 }, fast: { write: 90, vote: 40 } };

  static gap(settings, players) { return 0.8 + 0.047 * players; }

  static minutes(settings, players) {
    return Math.round(1.7 + 0.75 * players);
  }

  static own(a) {
    const text = clean(a, 40);
    return text ? { a: text, b: '' } : null;
  }

  static fromOwn({ a }) { return { w: same(a) }; }

  static kept = [...super.kept, 'ideas'];

  constructor(table) {
    super(table);
    this.ideas = {}; // player -> the cards that may help them
  }

  deal() {
    for (const p of this.table.present()) this.ideas[p.id] = Array.from({ length: HINTS }, () => this.draw());
  }

  /** The first is the true one; on the table they lie in any order. */
  sheet(id, { texts }) {
    if (!Array.isArray(texts)) return null;
    const three = texts.slice(0, 3).map((x) => clean(x, this.constructor.max));
    if (three.length < 3 || new Set(three.map(plain)).size < 3 || three.some((x) => !plain(x))) return null;
    return { text: three[0], texts: three };
  }

  mine(id) {
    return { texts: this.sheets[id]?.texts ?? null, ideas: (this.ideas[id] ?? []).map((c) => this.read(c).w) };
  }

  /** One for each teller: { by, texts, truth: which one, votes } */
  lay() {
    return this.table.shuffle(Object.entries(this.sheets).map(([id, { texts }]) => {
      const order = this.table.shuffle([0, 1, 2]);
      return { by: id, texts: order.map((i) => texts[i]), truth: order.indexOf(0), votes: {} };
    }));
  }

  get now() { return this.items[this.at]; }

  open() {
    // Nobody waits for somebody who went home before their turn.
    while (this.now && !this.here(this.now.by)) this.at++;
    if (!this.now) return this.finishRound();
    this.votes = {};
    this.admit();
    super.open();
  }

  close() {
    if (this.table.phase !== 'vote') return super.close();
    this.now.votes = this.votes;
    this.table.enter('unveil');
  }

  goOn() {
    this.at++;
    this.open();
  }

  voted(id) { return id in this.votes || id === this.now.by; }

  vote(id, { w }) {
    if (id !== this.now.by && [0, 1, 2].includes(w)) this.votes[id] = w;
  }

  points() {
    const out = {};
    const give = (id, n) => { out[id] = (out[id] ?? 0) + n; };
    for (const { by, truth, votes } of this.items) {
      for (const [id, w] of Object.entries(votes)) if (w === truth) give(id, RIGHT); else give(by, FOOLED);
    }
    return out;
  }

  laid() { return { teller: this.now.by, texts: this.now.texts }; }

  ballot(id) {
    return { ...super.ballot(id), ...(id === this.now.by ? { truth: this.now.truth } : {}) };
  }

  unveiled() {
    const { by, texts, truth, votes } = this.now;
    return { teller: by, texts, truth, votes: texts.map((_, w) => Object.keys(votes).filter((id) => votes[id] === w)), show: SHOW_MS };
  }

  common() {
    const v = super.common();
    // One teller after the other is what people count here, not the rounds.
    const telling = ['vote', 'unveil'].includes(this.table.phase);
    return { ...v, ask: null, round: telling ? this.at + 1 : 0, rounds: telling ? this.items.length : 0 };
  }
}
