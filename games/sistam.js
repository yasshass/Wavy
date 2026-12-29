// شنوّة السيستام؟: the secret is a rule that all the answers follow. The seeker asks anybody anything,
// out loud; the others tap on whoever breaks the rule. The first try is said out loud and judged by
// the others, the second is a choice among four.
import { Except, same } from './except.js';
import { at } from './game.js';
import { clean } from '../text.js';
import { SYSTEMS, QUESTIONS } from '../words/sistam.js';

const CHOICES = 4;
const ALIKE = 2; // of the wrong ones, from the same family
const LAST = 30; // seconds to choose, when the time ran out before the first try
const DOUBLE_MS = 4000; // two people who tap on the same mistake
const ASKED = 12; // questions on the seeker's phone

export class Sistam extends Except {
  static key = 'sistam';

  static cards = SYSTEMS;

  static options = {
    rounds: { value: 1, from: [1, 2] },
    seconds: { value: 150, from: [90, 150, 210] },
  };

  static lengths = [1, 2].flatMap((rounds) => [90, 150, 210].map((seconds) => ({ rounds, seconds })));

  static gap({ rounds }) { return 1.17 * rounds ** 0.27; }

  static own(a) {
    const text = clean(a, 50);
    return text ? { a: text, b: '' } : null;
  }

  static fromOwn({ a }) { return { w: same(a) }; }

  static kept = [...super.kept, 'slips', 'slip', 'stopped', 'choices', 'asks'];

  clear() {
    super.clear();
    this.slips = {}; // player -> how many mistakes
    this.slip = null; // the last one: { by, n, at }
    this.stopped = null; // what is left on the clock while the others judge an answer, in ms
    this.choices = null; // the systems to choose from
    this.asks = []; // the questions we suggest
  }

  /** Some systems need two neighbours. */
  suits(card) { return !card.crowd || this.table.present().length > 3; }

  deal() {
    this.asks = this.table.shuffle(QUESTIONS.map((_, i) => i)).slice(0, ASKED);
  }

  again() {
    const { cards } = this.constructor;
    const right = this.read(this.card);
    const others = this.table.shuffle(cards.map((_, n) => n).filter((n) => n !== this.card && this.suits(cards[n])));
    const alike = others.filter((n) => cards[n].kind === right.kind).slice(0, ALIKE);
    const rest = others.filter((n) => !alike.includes(n)).slice(0, CHOICES - 1 - alike.length);
    this.choices = this.table.shuffle([this.card, ...alike, ...rest]);
  }

  tap(id, role, m) {
    if (this.stopped !== null) {
      if (role === 'helper' && m.do === 'judge' && typeof m.ok === 'boolean') this.judge(m.ok);
      if (role === 'seeker' && m.do === 'lower') this.resume(this.stopped);
      return;
    }
    if (role === 'helper' && m.do === 'slip') this.wrong(m.id);
    if (role !== 'seeker') return;
    if (m.do === 'raise' && !this.choices) this.raise();
    if (m.do === 'show' && !this.choices) this.guess({ ok: false });
    if (m.do === 'pick' && at(this.choices ?? [], m.w) !== undefined) this.guess({ ok: this.choices[m.w] === this.card, w: this.wording(this.choices[m.w]) });
    if (m.do === 'give') this.table.enter('caught');
  }

  wording(card) { return this.read(card).w; }

  /** "He did not follow it!" */
  wrong(id) {
    if (this.role(id) !== 'helper') return;
    const now = this.table.now();
    if (this.slip?.by === id && now - this.slip.at < DOUBLE_MS) return;
    this.slips[id] = (this.slips[id] ?? 0) + 1;
    this.slip = { by: id, n: (this.slip?.n ?? 0) + 1, at: now };
  }

  /** The seeker has an idea: the clock stops while they say it and the others judge. */
  raise() {
    this.stopped = Math.max(0, this.table.deadline - this.table.now());
    this.table.deadline = null;
  }

  resume(left) {
    this.table.deadline = this.table.now() + left;
    this.stopped = null;
  }

  judge(ok) {
    this.resume(Math.max(this.stopped, LAST * 1000));
    this.guess({ ok });
  }

  guess({ ok, w = null }) {
    this.guesses.push({ w, ok });
    if (ok) this.catch(); else this.missed();
  }

  /** Whoever ran out of time before the first try can still choose. */
  close() {
    if (this.table.phase !== 'hunt') return super.close();
    if (this.stopped !== null) return this.judge(false);
    if (this.choices) return super.close();
    this.guess({ ok: false });
    this.table.enter('hunt', LAST);
  }

  helped() { return this.helpers().filter((id) => !this.slips[id]); }

  mentions(id) {
    return super.mentions(id) || (['hunt', 'caught'].includes(this.table.phase) && id in this.slips);
  }

  shown() {
    const { by, n } = this.slip ?? {};
    return { slips: this.slips, slip: this.slip && { by, n }, judging: this.stopped !== null, choosing: this.choices !== null };
  }

  secret() {
    const { w, ex } = this.read(this.card);
    return { ...w, ex: ex ?? null };
  }

  mine(id, role) {
    return role === 'seeker' ? { asks: this.asks.map((i) => QUESTIONS[i]), choices: this.choices?.map((c) => this.wording(c)) ?? null } : {};
  }
}
