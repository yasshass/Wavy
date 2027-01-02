// شنوّة السيستام؟: the secret is a rule that all the answers follow. The seeker asks anybody anything,
// out loud; the others tap on whoever breaks the rule. The seeker never gets a list to choose from:
// they say the rule out loud, three times at most, and the others judge.
import { Except, same } from './except.js';
import { clean } from '../text.js';
import { SYSTEMS, QUESTIONS } from '../words/sistam.js';

const LAST = 25; // seconds for a last word, when the time has run out
const DOUBLE_MS = 4000; // two people who tap on the same mistake
const ASKED = 12; // questions on the seeker's phone

export class Sistam extends Except {
  static key = 'sistam';

  static cards = SYSTEMS;

  static found = [3, 2, 1];

  static options = {
    rounds: { value: 1, from: [1, 2] },
    seconds: { value: 180, from: [120, 180, 240] },
  };

  static lengths = [1, 2].flatMap((rounds) => [120, 180, 240].map((seconds) => ({ rounds, seconds })));

  static gap({ rounds }) { return 1.06 * rounds ** 0.27; }

  static own(a) {
    const text = clean(a, 50);
    return text ? { a: text, b: '' } : null;
  }

  static fromOwn({ a }) { return { w: same(a) }; }

  static kept = [...super.kept, 'slips', 'slip', 'stopped', 'last', 'asks'];

  clear() {
    super.clear();
    this.slips = {}; // player -> how many mistakes
    this.slip = null; // the last one: { by, n, at }
    this.stopped = null; // what is left on the clock while the others judge an answer, in ms
    this.last = false; // the time has run out: one more word, and that is all
    this.asks = []; // the questions we suggest
  }

  /** Some systems need two neighbours. */
  suits(card) { return !card.crowd || this.table.present().length > 3; }

  deal() {
    this.asks = this.table.shuffle(QUESTIONS.map((_, i) => i)).slice(0, ASKED);
  }

  tap(id, role, m) {
    if (role === 'seeker' && m.do === 'give') return this.table.enter('caught');
    if (this.stopped !== null) {
      if (role === 'helper' && m.do === 'judge' && typeof m.ok === 'boolean') this.judge(m.ok);
      if (role === 'seeker' && m.do === 'lower' && !this.last) this.resume();
      return;
    }
    if (role === 'helper' && m.do === 'slip') this.wrong(m.id);
    if (role === 'seeker' && m.do === 'raise') this.raise();
  }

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

  resume() {
    this.table.deadline = this.table.now() + this.stopped;
    this.stopped = null;
  }

  judge(ok) {
    this.guesses.push({ ok });
    if (ok) return this.catch();
    if (this.last) return this.table.enter('caught');
    this.resume();
    this.missed();
  }

  /** Nobody runs out of time without a last word. */
  close() {
    if (this.table.phase !== 'hunt') return super.close();
    if (this.last) return this.table.enter('caught');
    if (this.stopped !== null) return this.judge(false);
    this.last = true;
    this.stopped = 0;
    this.table.enter('hunt', LAST);
  }

  helped() { return this.helpers().filter((id) => !this.slips[id]); }

  mentions(id) {
    return super.mentions(id) || (['hunt', 'caught'].includes(this.table.phase) && id in this.slips);
  }

  shown() {
    const { by, n } = this.slip ?? {};
    return { slips: this.slips, slip: this.slip && { by, n }, judging: this.stopped !== null, last: this.last };
  }

  secret() {
    const { w, ex } = this.read(this.card);
    return { ...w, ex: ex ?? null };
  }

  mine(id, role) {
    return role === 'seeker' ? { asks: this.asks.map((i) => QUESTIONS[i]) } : {};
  }
}
