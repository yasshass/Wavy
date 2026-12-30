// غمزة: a secret thief robs people with a wink. Whoever got winked at waits a little and says it on
// their phone. Whoever thinks they know the thief accuses, and is out if they were wrong.
// The screen is the thief's accomplice: it does all it can to make people look elsewhere, but it does
// not know who the thief is, and nor does any phone but the thief's own.
//
//   cards > heist > busted > cards > … > final
import { Dare } from './dare.js';

const LOOK = 30; // seconds to look at one's card
/** A robbery is announced a while later, so that it does not point at whoever was looking. */
const HUSH_MS = [3000, 8000];
const LOUD_MS = 6000; // between two noises
const NEWS = 4;
const ROBBED = 1;
const FREE = 2; // for a thief who was not caught
const CAUGHT = 3;
const SAFE = 1;

export class Ghamza extends Dare {
  static key = 'ghamza';

  static minPlayers = 4;

  static options = { rounds: { value: 3, from: [1, 2, 3, 5] }, heist: { value: 3, from: [2, 3, 5] } };

  static lengths = [1, 2, 3, 5].map((rounds) => ({ rounds }));

  static gap({ rounds }, players) { return (0.42 + 0.06 * players) * rounds ** 0.13; }

  static minutes({ rounds, heist }) { return Math.max(2, Math.round(rounds * (0.8 + heist * 0.75))); }

  static kept = [...super.kept, 'thief', 'thieves', 'ready', 'gang', 'robbed', 'hushed', 'out', 'news', 'newsN', 'why', 'by'];

  constructor(table) {
    super(table);
    this.thieves = {}; // player -> how many times
    this.newsN = 0;
    this.loudAt = 0;
    this.clear();
  }

  clear() {
    Object.assign(this, {
      thief: null, ready: [], gang: [], // those who play this round
      robbed: [], // in the order in which it was announced
      hushed: [], // { id, at }: robbed, but the others do not know yet
      out: [], // those who accused somebody innocent
      news: [], // { n, kind, id, who }
      why: null, by: null,
    });
  }

  // ---------- flow ----------

  startRound() {
    this.round++;
    this.clear();
    this.deltas = {};
    this.admit();
    this.gang = this.people();
    this.thief = this.draft();
    this.thieves[this.thief] = (this.thieves[this.thief] ?? 0) + 1;
    this.table.enter('cards', LOOK);
  }

  /** Anybody can be the thief again, but it is less likely. */
  draft() {
    const weights = this.gang.map((id) => 1 / (1 + 2 * (this.thieves[id] ?? 0)));
    let x = this.table.rng() * weights.reduce((a, b) => a + b, 0);
    return this.gang.find((_, i) => (x -= weights[i]) < 0) ?? this.gang.at(-1);
  }

  /** Honest people who can still lose something. */
  honest() {
    return this.gang.filter((id) => id !== this.thief && !this.robbed.includes(id) && !this.hushed.some((h) => h.id === id) && !this.out.includes(id));
  }

  get wakeAt() {
    return this.table.phase === 'heist' && this.hushed.length ? Math.min(...this.hushed.map((h) => h.at)) : null;
  }

  /** It is time to announce a robbery. */
  wake() {
    const now = this.table.now();
    for (const { id } of this.hushed.filter((h) => h.at <= now)) this.announce(id);
    this.hushed = this.hushed.filter((h) => h.at > now);
    this.check();
  }

  announce(id) {
    this.robbed.push(id);
    this.tell('robbed', id);
  }

  tell(kind, id, who = null) {
    this.news = [...this.news, { n: ++this.newsN, kind, id, who }].slice(-NEWS);
  }

  /** One pocket left: there is nobody left to be suspicious of. */
  check() {
    if (this.table.phase === 'heist' && !this.hushed.length && this.honest().length <= 1) this.bust('all');
  }

  bust(why, by = null) {
    for (const { id } of this.hushed) this.robbed.push(id);
    this.hushed = [];
    Object.assign(this, { why, by });
    if (why !== 'left') {
      this.give(this.thief, this.robbed.length * ROBBED + (by ? 0 : FREE));
      if (by) this.give(by, CAUGHT);
    }
    for (const id of this.honest()) if (id !== by) this.give(id, SAFE);
    this.table.enter('busted');
  }

  waiting() { return this.table.phase === 'cards' || this.table.phase === 'heist'; }

  /** While the thief is at work, nobody looks busier than anybody else. */
  isDone(id) {
    if (this.table.phase === 'heist') return false;
    return this.table.phase !== 'cards' || this.ready.includes(id);
  }

  close() {
    if (this.table.phase === 'cards') this.table.enter('heist', this.settings.heist * 60);
    else if (this.table.phase === 'heist') this.bust('time');
  }

  next() {
    if (this.table.phase !== 'busted') return super.next();
    if (this.round >= this.rounds) this.table.enter('final'); else this.startRound();
  }

  gone(id) {
    this.gang = this.gang.filter((x) => x !== id);
    this.hushed = this.hushed.filter((h) => h.id !== id);
    if (!this.waiting()) return;
    if (id === this.thief) this.bust('left'); else if (this.table.phase === 'heist') this.check();
  }

  mentions(id) {
    if (this.table.phase === 'final') return false;
    return this.robbed.includes(id) || this.out.includes(id) || this.news.some((x) => x.id === id || x.who === id)
      || (this.table.phase === 'busted' && (id === this.thief || id === this.by));
  }

  // ---------- taps ----------

  act(id, m) {
    if (m.t !== 'play' || !this.gang.includes(id) || !this.here(id)) return;
    const { phase } = this.table;
    if (phase === 'cards' && m.do === 'seen' && !this.ready.includes(id)) this.ready.push(id);
    if (phase !== 'heist') return;
    if (m.do === 'noise') return this.noise(id);
    if (m.do === 'undo') { this.hushed = this.hushed.filter((h) => h.id !== id); return; }
    if (!this.honest().includes(id)) return; // the buttons of the thief are there for show
    if (m.do === 'robbed') {
      const [least, most] = HUSH_MS;
      this.hushed.push({ id, at: this.table.now() + Math.round(least + this.table.rng() * (most - least)) });
    } else if (m.do === 'accuse' && m.id !== id && this.gang.includes(m.id)) {
      if (m.id === this.thief) return this.bust('caught', id);
      this.out.push(id);
      this.tell('wrong', id, m.id);
      this.check();
    }
  }

  /** Those who have nothing left to lose can at least be annoying. */
  noise(id) {
    const now = this.table.now();
    if (!(this.robbed.includes(id) || this.out.includes(id)) || now < this.loudAt) return;
    this.loudAt = now + LOUD_MS;
    this.tell('noise', id);
  }

  // ---------- what may be seen ----------

  common() {
    const { phase } = this.table;
    const v = { round: this.round, rounds: this.rounds };
    if (phase === 'final') return { ...v, deltas: this.deltas };
    if (phase === 'cards') return { ...v, total: this.gang.length };
    // Those who said it but were not announced yet still count among the full pockets.
    Object.assign(v, { robbed: this.robbed, out: this.out, news: this.news, gang: this.gang, left: this.honest().length + this.hushed.length });
    if (phase === 'busted') Object.assign(v, { thief: this.thief, why: this.why, by: this.by, deltas: this.deltas });
    return v;
  }

  view(id) {
    const v = this.common();
    if (this.table.phase === 'final') return v;
    v.role = !this.gang.includes(id) ? 'late' : id === this.thief ? 'thief' : 'honest';
    if (this.table.phase === 'heist') {
      v.mine = this.hushed.some((h) => h.id === id) ? 'hushed' : this.robbed.includes(id) ? 'robbed' : this.out.includes(id) ? 'out' : 'in';
    }
    return v;
  }

  // ---------- after a restart ----------

  save() {
    const now = this.table.now();
    return { ...super.save(), hushed: this.hushed.map(({ id, at }) => ({ id, at: Math.max(0, at - now) })) };
  }

  load(data) {
    super.load(data);
    const now = this.table.now();
    this.hushed = this.hushed.map(({ id, at }) => ({ id, at: now + at + 3000 }));
  }
}
