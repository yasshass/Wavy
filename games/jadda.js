// قاموس جدّتي: a word from grandmother's days. Everybody invents a meaning, the true one hides
// among them. A point for each person your lie fools, two for finding the truth.
import { Pen, TIMER } from './pen.js';
import { same, at } from './game.js';
import { sameIdea } from './match.js';
import { clean } from '../text.js';
import { OLD } from '../words/jadda.js';

const LEAST = 4; // meanings on the table: with fewer liars, Si Bambalouni writes one too
const SHOW_MS = 3600; // what the TV needs to unveil a meaning

/** So that nothing but the idea tells a lie from the truth. */
const tidy = (text) => {
  const bare = text.replace(/[\s.،,;!?؟]+$/u, '').replace(/^[«"']+|[»"']+$/gu, '');
  return bare ? bare[0].toLocaleUpperCase('fr') + bare.slice(1) : text;
};

export class Jadda extends Pen {
  static key = 'jadda';

  static cards = OLD;

  static max = 70;

  static options = { rounds: { value: 3, from: [1, 2, 3, 4, 5] }, timer: TIMER };

  static timers = { slow: { write: 90, vote: 75 }, fast: { write: 45, vote: 40 } };

  static lengths = [1, 2, 3, 4, 5].map((rounds) => ({ rounds }));

  static twists = ['kelma'];

  static gap({ rounds }) { return 0.77 * rounds ** 0.14; }

  static minutes({ rounds }, players) {
    return Math.max(2, Math.round(rounds * (1.4 + 0.12 * players)));
  }

  /** A word and what it means. */
  static own(a, b) {
    const card = { a: clean(a, 24), b: clean(b, 60) };
    return card.a && card.b && !sameIdea(card.a, card.b) ? card : null;
  }

  static fromOwn({ a, b }) { return { w: same(a), means: same(b) }; }

  static kept = [...super.kept, 'order'];

  constructor(table) {
    super(table);
    this.order = []; // the lies that fooled somebody, then the truth
  }

  sheet(id, m) {
    const sheet = super.sheet(id, m);
    if (!sheet) return null;
    const { means } = this.read(this.card);
    // Somebody who writes the truth, by chance or by knowledge, is told so and lies again.
    if (sameIdea(sheet.text, means.ar) || sameIdea(sheet.text, means.lt)) return { text: '', hit: true };
    return sheet;
  }

  mine(id) { return { ...super.mine(id), hit: Boolean(this.sheets[id]?.hit) }; }

  lay() {
    const items = [];
    for (const [id, { text }] of Object.entries(this.sheets)) {
      if (!text) continue;
      const twin = items.find((x) => sameIdea(x.text, text));
      if (twin) twin.by.push(id); else items.push({ text: tidy(text), by: [id], truth: false });
    }
    if (!items.length) return [];
    // The truth is written in the script of most lies, or it would give itself away.
    const arabic = items.filter((x) => /[\u0600-\u06ff]/.test(x.text)).length;
    const script = arabic * 2 > items.length || (arabic * 2 === items.length && this.table.rng() < 0.5) ? 'ar' : 'lt';
    const truth = this.read(this.card).means;
    items.push({ text: tidy(truth[script]), by: [], truth: true });
    const others = this.table.shuffle(OLD.filter((c) => c.means !== truth).map((c) => c.means[script]));
    while (items.length < LEAST) {
      const text = others.pop();
      if (!items.some((x) => sameIdea(x.text, text))) items.push({ text: tidy(text), by: [], truth: false });
    }
    return this.table.shuffle(items);
  }

  /** Whoever wrote the card knows the answer: their lie plays for them. */
  knows(id) { return typeof this.card === 'object' && this.card?.by === id; }

  voted(id) { return id in this.votes || this.knows(id); }

  vote(id, { w }) {
    const item = at(this.items, w);
    if (item && !item.by.includes(id) && !this.knows(id)) this.votes[id] = w;
  }

  votersOf(w) { return Object.keys(this.votes).filter((id) => this.votes[id] === w); }

  count() {
    const all = this.items.map((_, w) => w);
    this.order = [
      ...all.filter((w) => !this.items[w].truth && this.votersOf(w).length).sort((a, b) => this.votersOf(a).length - this.votersOf(b).length),
      all.find((w) => this.items[w].truth),
    ];
  }

  steps() { return this.order.length; }

  points() {
    const out = {};
    const give = (id, n) => { out[id] = (out[id] ?? 0) + n; };
    this.items.forEach((x, w) => {
      const voters = this.votersOf(w);
      if (x.truth) voters.forEach((id) => give(id, 2)); else if (voters.length) x.by.forEach((id) => give(id, voters.length));
    });
    return out;
  }

  laid() { return { texts: this.items.map((x) => x.text) }; }

  ballot(id) {
    return { ...super.ballot(id), own: this.items.findIndex((x) => x.by.includes(id)), knows: this.knows(id) };
  }

  unveiled() {
    const w = this.order[this.at];
    const { text, by, truth } = this.items[w];
    const v = { w, text, by, truth, votes: this.votersOf(w), show: SHOW_MS };
    // With the truth come the lies that nobody believed.
    if (truth) v.rest = this.items.filter((x, i) => !x.truth && !this.votersOf(i).length).map((x) => ({ text: x.text, by: x.by }));
    return v;
  }
}
