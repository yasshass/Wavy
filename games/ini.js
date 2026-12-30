// عينك في عيني: heads down, and everybody secretly chooses on their phone whom they will look at. Three,
// two, one, heads up! Two people who look at each other are out. Those who are out stand guard:
// they bet on who will be caught next.
//
//   heads > count > look > zap > heads > … > scores > heads > … > final
import { Dare } from './dare.js';

const COUNT = 3;
const LOOK = 3;
const FIRST = 8; // more seconds, the first time of all
const LATE_MS = 300; // for a tap made in time
const MOST = 6; // counts, in one round
const LAST = 3; // points for the last one, or the last two
const SAFE = 1;
const BET = 2;

export class Ini extends Dare {
  static key = 'ini';

  static options = { rounds: { value: 3, from: [1, 3, 5] }, timer: { value: 'slow', from: ['slow', 'fast'] } };

  static timers = { slow: { heads: 14, zap: 9 }, fast: { heads: 8, zap: 6 } };

  static lengths = [1, 3, 5].map((rounds) => ({ rounds }));

  static gap({ rounds }, players) { return (0.5 + 0.05 * players) * rounds ** 0.4; }

  static minutes({ rounds, timer }, players) {
    const counts = Math.min(MOST, 0.6 + 0.5 * players);
    return Math.max(1, Math.round(rounds * (0.25 + counts * (timer === 'fast' ? 0.27 : 0.4))));
  }

  static kept = [...super.kept, 'count', 'alive', 'picks', 'auto', 'bets', 'pairs', 'asleep', 'lucky', 'over'];

  constructor(table) {
    super(table);
    this.count = 0; // in this round
    this.alive = [];
    this.over = false; // this round
    this.clear();
  }

  /** Before each count. */
  clear() {
    this.picks = {}; // player -> whom they will look at
    this.auto = []; // those whose phone chose for them
    this.bets = {}; // guard -> who will be caught
    this.pairs = []; // [one, the other]
    this.asleep = []; // their phone is off
    this.lucky = []; // the guards who were right
  }

  // ---------- flow ----------

  startRound() {
    this.round++;
    this.admit();
    Object.assign(this, { count: 0, deltas: {}, over: false, alive: this.people() });
    this.bow();
  }

  bow() {
    this.count++;
    this.clear();
    this.table.enter('heads', this.seconds('heads') + (this.round === 1 && this.count === 1 ? FIRST : 0));
  }

  /** Whoever arrives in the middle of a round stands guard until the next one. */
  joined() {
    if (this.table.phase !== 'final') this.admit();
  }

  get wakeAt() {
    const { phase, deadline } = this.table;
    if (!deadline || !['heads', 'count', 'look', 'zap'].includes(phase)) return null;
    return deadline + (phase === 'heads' ? LATE_MS : 0);
  }

  wake() { if (this.table.phase === 'zap') this.next(); else this.close(); }

  waiting() { return ['heads', 'count', 'look'].includes(this.table.phase); }

  isDone(id) {
    if (this.table.phase !== 'heads') return !this.waiting();
    return id in (this.alive.includes(id) ? this.picks : this.bets);
  }

  close() {
    const { phase } = this.table;
    if (phase === 'heads') { this.complete(); this.table.enter('count', COUNT); }
    else if (phase === 'count') this.table.enter('look', LOOK);
    else if (phase === 'look') this.resolve();
  }

  /** The phone of whoever did not choose does it for them, if it is still on. */
  complete() {
    for (const id of this.alive) {
      if (id in this.picks) continue;
      if (this.table.players.get(id)?.connected) {
        this.picks[id] = this.random(this.alive.filter((x) => x !== id));
        this.auto.push(id);
      } else this.asleep.push(id);
    }
  }

  resolve() {
    this.pairs = this.alive.filter((id) => id < this.picks[id] && this.picks[this.picks[id]] === id).map((id) => [id, this.picks[id]]);
    const caught = this.pairs.flat();
    this.alive = this.alive.filter((id) => !caught.includes(id) && !this.asleep.includes(id));
    for (const id of this.alive) this.give(id, SAFE);
    this.lucky = Object.keys(this.bets).filter((id) => caught.includes(this.bets[id]) && this.here(id));
    for (const id of this.lucky) this.give(id, BET);
    this.over = this.alive.length <= 2 || this.count >= MOST;
    this.crown();
    this.table.enter('zap', this.seconds('zap'));
  }

  /** The last one, or the last two: they could only look at each other. */
  crown() {
    if (this.alive.length <= 2) for (const id of this.alive) this.give(id, LAST);
  }

  next() {
    if (this.table.phase !== 'zap') return super.next();
    if (this.over) this.finishRound(); else this.bow();
  }

  gone(id) {
    if (!this.alive.includes(id)) return;
    this.alive = this.alive.filter((x) => x !== id);
    if (this.over || this.table.phase === 'scores' || this.table.phase === 'final') return;
    if (this.table.phase !== 'zap') {
      delete this.picks[id];
      for (const map of [this.picks, this.bets]) for (const [k, who] of Object.entries(map)) if (who === id) delete map[k];
    }
    if (this.alive.length > 2) return;
    this.over = true;
    this.crown();
    if (this.table.phase !== 'zap') this.finishRound();
  }

  mentions(id) {
    return this.table.phase === 'zap'
      && (id in this.picks || id in this.bets || this.asleep.includes(id) || [this.picks, this.bets].some((x) => Object.values(x).includes(id)));
  }

  // ---------- taps ----------

  act(id, m) {
    if (m.t !== 'play' || !this.here(id) || this.table.phase !== 'heads' || m.do !== 'look') return;
    if (m.id === id || !this.alive.includes(m.id)) return;
    (this.alive.includes(id) ? this.picks : this.bets)[id] = m.id;
  }

  // ---------- what may be seen ----------

  common() {
    const { phase } = this.table;
    const v = super.common();
    if (phase === 'scores' || phase === 'final') return v;
    Object.assign(v, { count: this.count, alive: this.alive });
    if (phase === 'zap') {
      const { picks, auto, bets, pairs, asleep, lucky, over, deltas } = this;
      Object.assign(v, { picks, auto, bets, pairs, asleep, lucky, over, deltas });
    }
    return v;
  }

  view(id) {
    const v = this.common();
    if (!v.alive) return v;
    v.role = !this.here(id) ? 'late' : this.table.phase === 'zap' ? (id in this.picks ? 'in' : 'guard') : this.alive.includes(id) ? 'in' : 'guard';
    if (this.table.phase !== 'zap') {
      v.mine = (v.role === 'in' ? this.picks : this.bets)[id] ?? null;
      if (this.auto.includes(id)) v.chose = true;
    }
    return v;
  }

  // ---------- after a restart ----------

  load(data) {
    super.load(data);
    const { table } = this;
    // The phones are coming back: nobody may be taken for asleep meanwhile.
    if (this.wakeAt !== null) table.deadline = table.now() + (table.phase === 'heads' ? 20_000 : 12_000);
  }
}
