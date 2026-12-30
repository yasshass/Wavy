// شكون ورايا؟: everybody sees the card except the one who has to guess it, with yes or no questions.
import { Turns, same } from './turns.js';
import { clean } from '../text.js';
import { WHO, DOES } from '../words/wraya.js';

const LEAD = 4; // seconds

export class Wraya extends Turns {
  static key = 'wraya';

  /** Who, and what they are doing: far more cards than an evening can see. */
  static cards = WHO.map((w) => ({ w }));

  static options = {
    rounds: { value: 1, from: [1, 2, 3] },
    seconds: { value: 180, from: [120, 180, 240] }, // a dozen questions for each half
  };

  static lengths = [1, 2, 3].flatMap((rounds) => [120, 180, 240].map((seconds) => ({ rounds, seconds })));

  static twists = ['barred', 'kar'];

  static gap({ rounds }) {
    return 0.9 * rounds ** 0.2;
  }

  static own(a, b) {
    const [who, does] = [clean(a, 28), clean(b, 28)];
    return who && does ? { a: who, b: does } : null;
  }

  static fromOwn({ a, b }) {
    return { w: same(a), d: same(b) };
  }

  static kept = [...super.kept, 'does', 'todo', 'got'];

  constructor(table) {
    super(table);
    this.does = 0;
    this.todo = []; // the actions that have not come out yet
    this.got = [false, false];
  }

  /** Nobody has to guess the card they wrote. */
  choose(deck) {
    return deck.findLastIndex((card) => card.by !== this.actor);
  }

  deal() {
    super.deal();
    this.got = [false, false];
    if (!this.todo.length) this.todo = this.table.shuffle(DOES.map((_, i) => i));
    this.does = this.todo.pop();
  }

  /** Without a TV, the player needs a moment to bring the phone to their forehead. */
  begin() {
    super.begin();
    if (!this.screen) this.table.deadline += LEAD * 1000;
  }

  /** The two halves of a card. The verb follows the name: he or she. */
  halves(card, does) {
    const { w, d } = this.read(card);
    if (d) return [w, d];
    const f = w.f ? 1 : 0;
    return [{ ar: w.ar, lt: w.lt }, { ar: DOES[does].ar[f], lt: DOES[does].lt[f] }];
  }

  unfinished() {
    return { got: this.got, does: this.does };
  }

  /** Any of the others can say "that's it!", once for each half. */
  tap(id, role, m) {
    if (role !== 'mate') return;
    if (m.do === 'found' && (m.half === 0 || m.half === 1)) {
      this.got[m.half] = true;
      if (this.got.every(Boolean)) this.settle('ok', null, this.unfinished());
    }
    if (m.do === 'pass') this.settle('pass', null, this.unfinished());
  }

  fix(e, m) {
    if (m.half !== 0 && m.half !== 1) return;
    e.got[m.half] = !e.got[m.half];
    e.kind = e.got.every(Boolean) ? 'ok' : e.kind === 'ok' ? 'pass' : e.kind;
  }

  worth(e) {
    const n = e.got.filter(Boolean).length;
    return { team: 0, who: n ? { [this.actor]: n } : {} };
  }

  tally() {
    const out = super.tally();
    if (this.table.phase === 'turn' && this.card !== null) {
      const n = this.got.filter(Boolean).length;
      if (n) out.who[this.actor] = (out.who[this.actor] ?? 0) + n;
    }
    return out;
  }

  /** Without a TV the card is on the player's own phone, held against the forehead. */
  show(role) {
    if (role === 'actor' && this.screen) return null;
    return { halves: this.halves(this.card, this.does), got: this.got };
  }

  told(e, i) {
    return { i, kind: e.kind, by: null, halves: this.halves(e.card, e.does), got: e.got };
  }

  common() {
    return { ...super.common(), ...(this.table.phase === 'turn' ? { screen: this.screen } : {}) };
  }
}
