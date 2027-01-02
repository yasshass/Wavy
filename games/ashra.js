// من 1 لـ10: the secret is a number. Each of the others gets something that can be measured ("an
// animal: how scary is it?") and writes one that is worth that much, to their taste.
import { Hints, same } from './except.js';
import { plain } from '../public/plain.js';
import { clean } from '../text.js';
import { TOPICS } from '../words/ashra.js';

const MOST = 10;
const CLOSE = 1; // point

export class Ashra extends Hints {
  static key = 'ashra';

  static cards = TOPICS;

  static max = 30;

  /** It takes a while to find something that is worth exactly 4. */
  static options = { rounds: { value: 1, from: [1, 2, 3] }, seconds: { value: 180, from: [120, 180, 240] } };

  static lengths = [1, 2, 3].flatMap((rounds) => [120, 180, 240].map((seconds) => ({ rounds, seconds })));

  static gap({ rounds }, players) { return 1.42 * (players / 4) ** 0.33 * rounds ** 0.32; }

  static own(a) {
    const text = clean(a, 40);
    return text ? { a: text, b: '' } : null;
  }

  static fromOwn({ a }) { return { w: same(a) }; }

  static kept = [...super.kept, 'number', 'before', 'asks', 'swapped'];

  constructor(table) {
    super(table);
    this.before = 0; // the last number, so that it does not come back at once
  }

  clear() {
    super.clear();
    this.number = 0;
    this.asks = {}; // player -> the card they have to answer
    this.swapped = {}; // player -> have they changed it?
  }

  /** What the seeker sees in advance is no secret here: the number is. */
  choose(deck) { return deck.length - 1; }

  deal() {
    super.deal();
    const left = Array.from({ length: MOST }, (_, i) => i + 1).filter((n) => n !== this.before);
    this.number = left[Math.floor(this.table.rng() * left.length)];
    this.before = this.number;
    const cards = [this.card];
    for (const id of this.helpers()) this.asks[id] = cards.pop() ?? this.draw();
    this.card = null;
  }

  again() {
    super.again();
    for (const id of this.helpers()) if (this.given(id) === this.may - 1) this.asks[id] = this.draw();
  }

  tap(id, role, m) {
    if (role === 'helper' && m.do === 'say') this.say(id, m.text);
    else if (role === 'helper' && m.do === 'swap') this.swap(id);
    else super.tap(id, role, m);
  }

  swap(id) {
    if (this.swapped[id] || !(id in this.asks) || this.given(id) >= this.may) return;
    this.swapped[id] = true;
    this.asks[id] = this.draw();
  }

  /** A number would say too much. In Latin letters digits are letters too: 7arra is no number. */
  say(id, raw) {
    const text = clean(raw, this.constructor.max);
    if (!plain(text) || this.given(id) >= this.may) return;
    delete this.refused[id];
    if (/(^|[^\p{L}\p{N}])\p{N}+(?![\p{L}\p{N}])/u.test(text)) { this.refused[id] = { why: 'number', text }; return; }
    this.hints.push({ by: id, text, ask: this.read(this.asks[id]).w });
    if (this.given(id) < this.may) this.asks[id] = this.draw(); else delete this.asks[id];
  }

  /** More or less: said after the first mistake, and by the seeker's own list of numbers. */
  guess({ number }) {
    if (!Number.isInteger(number) || number < 1 || number > MOST || this.guesses.some((g) => g.number === number)) return;
    this.guesses.push({ number, ...(number === this.number ? {} : { more: number < this.number }) });
    if (number === this.number) this.catch(); else this.missed();
  }

  consolation() {
    const last = this.guesses.at(-1);
    return last && Math.abs(last.number - this.number) === 1 ? CLOSE : 0;
  }

  secret() { return this.number; }

  mine(id, role) {
    const v = super.mine(id, role);
    if (role === 'helper' && id in this.asks) Object.assign(v, { ask: this.read(this.asks[id]).w, canSwap: !this.swapped[id] });
    return v;
  }
}
