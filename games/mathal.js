// مثل بلا كلام: a proverb without a word; each word that is found lights up for everybody.
import { Turns, same, at } from './turns.js';
import { clean } from '../text.js';
import { PROVERBS } from '../words/mathal.js';

const SMALL = new Set(['في', 'من', 'على', 'اللي', 'ما', 'لا', 'كي', 'كان', 'يا', 'هو', 'هي', 'fi', 'men', 'mel', '3la', 'elli', 'ma', 'la', 'ki', 'ken', 'ya', 'w', 'el', 'houa', 'hiya']);

export class Mathal extends Turns {
  static key = 'mathal';

  static cards = PROVERBS;

  static options = {
    rounds: { value: 1, from: [1, 2, 3] },
    seconds: { value: 90, from: [60, 90, 120] },
  };

  static lengths = [1, 2, 3].flatMap((rounds) => [60, 90, 120].map((seconds) => ({ rounds, seconds })));

  static twists = ['barred', 'kar'];

  static gap({ rounds }) {
    return 0.85 * rounds ** 0.25;
  }

  static own(a) {
    const words = clean(a, 60).split(' ').slice(0, 12);
    return words.length > 1 ? { a: words.join(' '), b: '' } : null;
  }

  static fromOwn({ a }) {
    return { words: a.split(' ').map(same) };
  }

  static kept = [...super.kept, 'lit', 'swapped'];

  constructor(table) {
    super(table);
    this.lit = [];
    this.swapped = false;
  }

  /** A proverb goes to the one who wrote it: the others would know it at the first word. */
  choose(deck) {
    const mine = deck.findLastIndex((card) => card.by === this.actor);
    return mine >= 0 ? mine : deck.findLastIndex((card) => typeof card === 'number');
  }

  begin() {
    this.swapped = false;
    super.begin();
  }

  deal() {
    super.deal();
    // The little words are given: nobody can mime "from".
    this.lit = this.read(this.card).words.map((w) => SMALL.has(w.ar));
  }

  tap(id, role, m) {
    if (role !== 'actor') return;
    if (m.do === 'word' && at(this.lit, m.w) !== undefined) this.lit[m.w] = !this.lit[m.w];
    // One proverb a turn: when it is found, the turn is over.
    if (m.do === 'found' && this.canFind(m.by)) {
      this.log.push({ card: this.card, kind: 'ok', by: m.by });
      this.card = null;
      this.endTurn();
    }
    if (m.do === 'pass' && !this.swapped) {
      this.swapped = true;
      this.deal();
    }
  }

  show(role) {
    const { words } = this.read(this.card);
    return {
      words: words.map((w, i) => (role === 'actor' || this.lit[i] ? w : null)),
      lit: this.lit,
      ...(role === 'actor' ? { canSwap: !this.swapped } : {}),
    };
  }

  told(e, i) {
    const { words } = this.read(e.card);
    const line = (k) => words.map((w) => w[k]).join(' ');
    return { i, kind: e.kind, by: e.by, text: { ar: line('ar'), lt: line('lt') } };
  }
}
