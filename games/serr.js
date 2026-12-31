// كلمة السرّ: a wall of shutters with a word on each. Behind them: people of both teams,
// sleeping cats, and a couscoussier about to boil over. Only the two captains hold the map.
// They say one word and a number; their team opens the shutters it thinks of.
import { Turns, at } from './turns.js';
import { clean } from '../text.js';
import { near, plain } from '../public/plain.js';
import { WORDS } from '../words/serr.js';

export const MAX_HINT = 20;
export const CAT = 'cat';
export const POT = 'pot';

/** Words on the wall -> how many are for the team that starts. The other team has one less. */
const SHARE = { 16: 6, 20: 7, 25: 8 };
const MINUTES = { 16: 8, 20: 11, 25: 14 };
const STOP = -1; // a vote for "that's enough"

export class Serr extends Turns {
  static key = 'serr';

  static minPlayers = 4;

  static inTeams = true;

  static cards = WORDS;

  static options = {
    words: { value: 20, from: [16, 20, 25] },
    rounds: { value: 2, from: [1, 2, 3, 4] },
    pots: { value: 1, from: [0, 1, 2, 3] },
    seconds: { value: 0, from: [0, 60, 90, 120, 180] }, // for the captain, then for the team; 0: no hurry
    mixed: { value: false, from: [false, true] }, // new teams in every round
  };

  static lengths = [1, 2, 3].flatMap((rounds) => [16, 20, 25].map((words) => ({ words, rounds })));

  static twists = ['for9a', 'cap'];

  static gap({ words, rounds }) {
    return (0.73 + (words - 16) * 0.02) * rounds ** 0.55;
  }

  /** What fits on a shutter. */
  static own(a) {
    const text = clean(a, 14);
    return plain(text) ? { a: text, b: '' } : null;
  }

  static minutes({ words, rounds }) {
    return MINUTES[words] * rounds;
  }

  static kept = [...super.kept, 'cells', 'first', 'captains', 'led', 'saw', 'hint', 'hints', 'votes', 'last', 'result'];

  constructor(table) {
    super(table);
    this.cells = []; // the wall: { card, k: 0 | 1 | cat | pot, on: is it open? }
    this.first = 0; // the team that starts the round
    this.captains = [null, null];
    this.led = {}; // how many times each player was captain
    this.saw = []; // who has seen the map in this round
    this.hint = null; // { side, text, count, got: how many shutters it opened }
    this.hints = []; // all those of the round
    this.votes = {}; // player -> number of a shutter, or STOP
    this.last = null; // the shutter that has just been opened: { w, k, side }
    this.result = null; // { winner, why: all | pot | gone }
    this.full = new Set(); // the themes that this wall has enough of
  }

  // ---------- teams and captains ----------

  start() {
    for (const p of this.table.present()) p.playing = true;
    this.deck = this.fill();
    this.mix();
    this.table.enter('teams');
  }

  mix() {
    const ids = this.table.shuffle(this.table.present().map((p) => p.id));
    this.teams = [0, 1].map((side) => ({ score: 0, delta: 0, ids: ids.filter((_, i) => i % 2 === side) }));
    this.captains = [this.nextCaptain(0), this.nextCaptain(1)];
  }

  /** Everybody gets the map in turn, as long as their phone is awake. */
  nextCaptain(side) {
    const forced = this.forced;
    if (forced && this.teamOf(forced) === side) return forced;
    const turns = (id) => (this.led[id] ?? 0) + (this.table.players.get(id).connected ? 0 : 1000);
    return this.members(this.teams[side]).sort((a, b) => turns(a) - turns(b))[0] ?? null;
  }

  /** The chef whose card makes them captain in the first round. */
  get forced() {
    const chef = this.table.holderOf('cap');
    return this.round === 0 && this.here(chef) ? chef : null;
  }

  /** Teams can change before the first round, or before each one if the host wants it so. */
  get canMove() {
    return this.round === 0 || this.settings.mixed;
  }

  /** In new teams, points are personal: somebody who arrives starts with the last player. */
  admit() {
    const { table } = this;
    const least = Math.min(...table.present().filter((p) => p.playing).map((p) => p.score));
    const late = table.present().filter((p) => !p.playing);
    const before = new Map(late.map((p) => [p, p.score]));
    super.admit();
    if (this.settings.mixed) for (const [p, score] of before) p.score = Math.max(score, Number.isFinite(least) ? least : 0);
  }

  /** At least two in each team, if there are enough people. */
  evenOut() {
    const [small, big] = [...this.teams].sort((a, b) => this.members(a).length - this.members(b).length);
    while (this.members(small).length < 2 && this.members(big).length > 2) {
      const id = this.members(big).at(-1);
      big.ids = big.ids.filter((x) => x !== id);
      small.ids.push(id);
      if (!this.settings.mixed) this.table.score(id, small.score);
    }
  }

  /** The captains are still at the head of their teams? */
  checkCaptains() {
    for (const side of [0, 1]) {
      if (this.forced && this.teamOf(this.forced) === side) this.captains[side] = this.forced;
      if (!this.members(this.teams[side]).includes(this.captains[side])) this.captains[side] = this.nextCaptain(side);
    }
  }

  guessers(side) {
    return this.members(this.teams[side]).filter((id) => !this.saw.includes(id));
  }

  /** Called when somebody sits down: in the middle of a round, they wait for the next turn. */
  joined() {
    if (this.table.phase === 'teams') { this.admit(); this.checkCaptains(); }
  }

  /** Called when somebody leaves. */
  gone(id) {
    const { phase } = this.table;
    if (phase === 'teams') { this.evenOut(); this.checkCaptains(); }
    if (!this.waiting()) return;
    delete this.votes[id];
    for (const side of [0, 1]) if (this.captains[side] === id) this.replace(side);
    if ([0, 1].some((side) => !this.captains[side] || !this.guessers(side).length)) this.finish(null, 'gone');
  }

  /** Somebody else takes the map: one who has seen it already, or else a guesser. */
  replace(side) {
    const old = this.captains[side];
    const others = this.members(this.teams[side]).filter((id) => id !== old);
    const awake = (id) => (this.table.players.get(id).connected ? 1 : 0);
    const score = (id) => awake(id) * 2 + (this.saw.includes(id) ? 1 : 0);
    const next = others.sort((a, b) => score(b) - score(a))[0] ?? null;
    this.captains[side] = next;
    if (next && !this.saw.includes(next)) this.saw.push(next);
    delete this.votes[next];
  }

  // ---------- flow: teams > (hint > open)… > over > scores > teams … > final ----------

  startRound() {
    const { table, settings } = this;
    const { words, pots } = settings;
    this.round++;
    this.first = this.round === 1 ? Math.floor(table.rng() * 2) : 1 - this.first;
    this.side = this.first;
    this.deltas = {};
    for (const t of this.teams) t.delta = 0;
    this.saw = [...this.captains];
    for (const id of this.captains) this.led[id] = (this.led[id] ?? 0) + 1;
    this.hints = [];
    this.last = null;
    this.result = null;
    const many = SHARE[words];
    const kinds = [...Array(many).fill(this.first), ...Array(many - 1).fill(1 - this.first), ...Array(pots).fill(POT)];
    while (kinds.length < words) kinds.push(CAT);
    table.shuffle(kinds);
    this.cells = this.pickCards(words).map((card, i) => ({ card, k: kinds[i], on: false }));
    this.table.shuffle(this.cells);
    this.toHint();
  }

  /** The next word whose theme still has room on the wall. */
  choose(deck) {
    return deck.findLastIndex((card) => !this.full.has(this.read(card).t));
  }

  /** Cards for the wall: never two with the same word, and only a few of each theme. */
  pickCards(many) {
    const out = [];
    const there = new Set();
    const themes = {};
    const most = Math.ceil(many / 10);
    this.full.clear();
    while (out.length < many) {
      const card = this.draw();
      const { t, w: { ar, lt } } = this.read(card);
      if (there.has(plain(ar)) || there.has(plain(lt))) continue;
      there.add(plain(ar)).add(plain(lt));
      out.push(card);
      if (t === undefined) continue; // written by a player
      themes[t] = (themes[t] ?? 0) + 1;
      if (themes[t] >= most) this.full.add(t);
    }
    return out;
  }

  toHint() {
    this.hint = null;
    this.votes = {};
    this.admit();
    this.table.enter('hint', this.settings.seconds);
  }

  pass() {
    this.side = 1 - this.side;
    this.toHint();
  }

  /** How many shutters a team still has to open. */
  todo(side) {
    return this.cells.filter((c) => c.k === side && !c.on).length;
  }

  open(w) {
    const { side, hint } = this;
    const cell = this.cells[w];
    cell.on = true;
    this.n++;
    this.last = { w, k: cell.k, side };
    if (cell.k === side) {
      hint.got++;
      const helped = [this.captains[side], ...Object.keys(this.votes).filter((id) => this.votes[id] === w)];
      for (const id of helped) this.stars[id] = (this.stars[id] ?? 0) + 1;
    }
    for (const id of Object.keys(this.votes)) if (this.votes[id] === w) delete this.votes[id];
    if (cell.k === POT) return this.finish(1 - side, 'pot');
    for (const team of [side, 1 - side]) if (!this.todo(team)) return this.finish(team, 'all');
    // One more than the number, to catch up with an earlier word.
    if (cell.k !== side || hint.got > hint.count) this.pass();
  }

  /** The winners get all the words of the wall's bigger team, and one more. The others, what they found. */
  finish(winner, why) {
    this.result = { winner, why };
    this.hint = null;
    this.votes = {};
    this.teams.forEach((team, side) => {
      const found = this.cells.filter((c) => c.k === side && c.on).length;
      const points = side === winner ? SHARE[this.settings.words] + 1 : found;
      team.score += points;
      team.delta = points;
      for (const id of team.ids) {
        this.deltas[id] = points;
        this.table.score(id, this.settings.mixed ? (this.table.players.get(id)?.score ?? 0) + points : team.score);
      }
    });
    this.table.enter('over');
  }

  /** Before the next round: other captains, perhaps other teams. */
  prepare() {
    this.admit();
    if (this.settings.mixed) this.mix();
    else {
      this.evenOut();
      this.captains = [this.nextCaptain(0), this.nextCaptain(1)];
    }
    this.table.enter(this.ready() ? 'teams' : 'final');
  }

  // ---------- what the table asks ----------

  waiting() {
    return this.table.phase === 'hint' || this.table.phase === 'open';
  }

  isDone(id) {
    const { phase } = this.table;
    if (phase === 'hint') return id !== this.captains[this.side];
    return phase !== 'open' || !this.guessers(this.side).includes(id);
  }

  /** The time is up, or the host goes on without those who are asleep. */
  close() {
    const { side } = this;
    const captain = this.table.players.get(this.captains[side]);
    if (this.table.phase === 'hint' && !captain?.connected && this.guessers(side).length > 1) {
      this.replace(side);
      return this.toHint();
    }
    this.pass();
  }

  next() {
    const { phase } = this.table;
    if (phase === 'teams' && this.ready()) this.startRound();
    else if (phase === 'over') this.table.enter(this.round >= this.rounds ? 'final' : 'scores');
    else if (phase === 'scores') this.prepare();
    else if (phase === 'final') this.table.over();
  }

  mentions(id) {
    return (this.waiting() || this.table.phase === 'over') && this.captains.includes(id);
  }

  // ---------- taps ----------

  /** Who holds the map, who opens shutters, and who only watches until the next turn. */
  role(id) {
    if (!this.here(id) || this.teamOf(id) < 0) return 'crowd';
    if (this.captains.includes(id)) return 'captain';
    return this.saw.includes(id) ? 'crowd' : 'guesser';
  }

  /** How many have to agree: more than half of those who are awake. */
  need() {
    const awake = this.guessers(this.side).filter((id) => this.table.players.get(id).connected).length;
    return Math.floor(awake / 2) + 1;
  }

  count(w) {
    return this.guessers(this.side).filter((id) => this.votes[id] === w).length;
  }

  act(id, m) {
    if (m.t !== 'play' || !this.here(id)) return;
    const { phase } = this.table;
    if (phase === 'teams') this.actTeams(id, m);
    if (phase === 'hint' && id === this.captains[this.side] && m.do === 'hint') this.say(m);
    if (phase === 'open') {
      if (m.do === 'unhint' && id === this.captains[this.side]) this.takeBack();
      else if (this.guessers(this.side).includes(id)) this.guess(id, m);
    }
  }

  actTeams(id, m) {
    const mine = this.teamOf(id);
    if (m.do === 'captain' && mine >= 0 && this.teamOf(this.forced) !== mine) this.captains[mine] = id;
    if (this.arranger) {
      this.arrange(id, m);
      return this.checkCaptains();
    }
    if (this.canMove && m.do === 'mix' && id === this.table.hostId) this.mix();
    if (this.canMove && m.do === 'side' && at(this.teams, m.side)) {
      for (const t of this.teams) t.ids = t.ids.filter((x) => x !== id);
      this.teams[m.side].ids.push(id);
      this.checkCaptains();
    }
  }

  /** One word that is not on the wall, and for how many shutters. */
  say({ text: raw, count }) {
    const text = clean(raw, MAX_HINT);
    if (!plain(text) || /\s/.test(text)) return;
    if (!Number.isInteger(count) || count < 1 || count > this.todo(this.side)) return;
    if (this.cells.some((c) => !c.on && Object.values(this.read(c.card).w).some((w) => near(text, w)))) return;
    this.hint = { side: this.side, text, count, got: 0 };
    this.hints.push(this.hint);
    this.table.enter('open', this.settings.seconds);
  }

  /** A slip of the finger: the captain can write again as long as nobody has moved. */
  takeBack() {
    if (this.hint.got || Object.keys(this.votes).length) return;
    this.hints.pop();
    this.toHint();
  }

  guess(id, m) {
    const { w } = m;
    if (m.do === 'vote') {
      const possible = w === STOP ? this.hint.got > 0 : at(this.cells, w)?.on === false;
      if (!possible) return;
      if (this.votes[id] === w) delete this.votes[id]; else this.votes[id] = w;
    }
    if (m.do === 'open' && m.n === this.n && this.votes[id] === w && this.count(w) >= this.need()) {
      if (w === STOP) this.pass(); else this.open(w);
    }
  }

  // ---------- what may be seen ----------

  common() {
    const { phase } = this.table;
    const v = {
      round: this.round + (phase === 'teams' ? 1 : 0),
      rounds: this.rounds,
      side: this.side,
      seconds: this.settings.seconds,
      mixed: this.settings.mixed,
      captains: this.captains,
      teams: this.teams.map((t) => ({ score: t.score, delta: t.delta, ids: this.members(t) })),
    };
    if (phase === 'teams') Object.assign(v, { even: this.ready(), canMove: this.canMove, arranger: this.arranger, forced: this.forced });
    if (this.waiting() || phase === 'over') {
      const all = phase === 'over';
      Object.assign(v, {
        n: this.n,
        wall: this.cells.map((c) => ({ w: this.read(c.card).w, k: all || c.on ? c.k : null, on: c.on })),
        todo: [this.todo(0), this.todo(1)],
        hint: this.hint,
        hints: this.hints,
        last: this.last,
        result: this.result,
      });
    }
    if (phase === 'open') Object.assign(v, { votes: this.votes, need: this.need() });
    if (phase === 'scores' || phase === 'final') {
      Object.assign(v, { deltas: this.deltas, stars: this.stars });
      // When teams change all the time, the race is between people.
      if (v.mixed) delete v.teams;
    }
    return v;
  }

  view(id) {
    const v = { ...this.common(), role: this.role(id) };
    if (this.waiting() && v.role === 'captain') v.map = this.cells.map((c) => c.k);
    return v;
  }

  tvView() {
    return this.common();
  }

  load(data) {
    super.load(data);
    // The word being played is the last of the list, not a copy of it.
    if (this.hint) this.hint = this.hints.at(-1);
  }
}
