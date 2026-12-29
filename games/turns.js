// What the games against the clock share: one player performs, the others guess, then the
// turn is read out and corrected. A game only says where its cards come from, who may see
// them and what they are worth. See mouja.js for what the table expects from any game.
import { clean } from '../text.js';

export const OVERHEAD = 25; // seconds between two turns, for the estimate only

/** Something the players typed is the same in both scripts. */
export const same = (text) => ({ ar: text, lt: text });

/** An item of a list, by a number that came from a phone. */
export const at = (list, i) => (Number.isInteger(i) ? list[i] : undefined);

export class Turns {
  static minPlayers = 3;

  static inTeams = false;

  /** setting -> { value: the default, from: what can be chosen, many: several at once } */
  static options = {};

  static cards = [];

  /** For a soirée, see mouja.js: how it gets longer, how far apart it puts people, which cards it knows. */
  static lengths = [{}];

  static twists = [];

  static gap() { return 1; }

  static defaults() {
    return Object.fromEntries(Object.entries(this.options).map(([k, o]) => [k, o.many ? [...o.value] : o.value]));
  }

  static configure(settings, patch) {
    for (const [k, o] of Object.entries(this.options)) {
      const v = patch[k];
      if (!o.many) { if (o.from.includes(v)) settings[k] = v; continue; }
      const picked = Array.isArray(v) ? o.from.filter((x) => v.includes(x)) : [];
      if (picked.length) settings[k] = picked;
    }
  }

  /** What a player typed, tidied up, or null when it makes no card. */
  static own(a) {
    const text = clean(a, 28);
    return text ? { a: text, b: '' } : null;
  }

  /** The same, in the shape of a built-in card. */
  static fromOwn({ a }) {
    return { w: same(a) };
  }

  /** About how long the game takes, in minutes. */
  static minutes(settings, players) {
    return Math.round(settings.rounds * players * (settings.seconds + OVERHEAD) / 60);
  }

  constructor(table) {
    this.table = table;
    this.settings = table.rules(this.constructor.key);
    this.round = 0;
    this.rounds = this.settings.rounds;
    this.teams = []; // { score, delta, ids }: the next to play comes first
    this.side = -1; // the team that plays
    this.left = 0; // turns left in this round, when playing in teams
    this.order = []; // everybody, when playing alone
    this.queue = []; // those who still have to play in this round
    this.actor = null;
    this.deck = []; // the numbers of built-in cards, or cards written by the players
    this.card = null; // the one being played, as in the deck
    this.n = 0; // grows with every card, so a tap can only concern the card it was meant for
    this.log = []; // what happened in this turn: { card, kind: ok|pass|buzz|time, by }
    this.deltas = {}; // points of each player in this round
    this.stars = {}; // in teams: what each player brought
    this.screen = false; // was there a TV when the turn began?
    this.time = this.settings.seconds; // of this turn: a card can make it longer or shorter
  }

  // ---------- cards ----------

  start() {
    const { table } = this;
    for (const p of table.present()) p.playing = true;
    this.deck = this.fill();
    if (this.constructor.inTeams) {
      this.mix();
      table.enter('teams');
    } else {
      this.order = table.shuffle(table.present().map((p) => p.id));
      this.startRound();
    }
  }

  /** Built-in cards this table has not seen yet, in no order. */
  fresh() {
    const { key, cards } = this.constructor;
    const used = this.table.usedBy(key);
    const unseen = cards.map((_, n) => n).filter((n) => !used.has(n) && !this.deck.includes(n) && this.card !== n);
    if (unseen.length) return this.table.shuffle(unseen);
    used.clear();
    return this.table.shuffle(cards.map((_, n) => n));
  }

  /** The players' own cards come out first, mixed with as many of ours. The last card is dealt first. */
  fill() {
    const theirs = this.table.ownOf(this.constructor.key).map((o) => ({ ...this.constructor.fromOwn(o), own: o.n, by: o.by }));
    const ours = this.fresh();
    const first = this.table.shuffle([...theirs, ...ours.splice(0, theirs.length)]);
    return [...ours, ...first];
  }

  read(card) {
    return typeof card === 'number' ? this.constructor.cards[card] : card;
  }

  draw() {
    let at = this.choose(this.deck);
    if (at < 0) {
      this.deck.unshift(...this.fresh());
      at = this.choose(this.deck);
    }
    const [card] = this.deck.splice(at, 1);
    this.seen(card);
    return card;
  }

  /** Which card of the deck comes next: the last one, unless a game knows better. */
  choose(deck) { return deck.length - 1; }

  seen(card) {
    if (typeof card === 'number') this.table.usedBy(this.constructor.key).add(card);
    else this.table.spend(card.own);
  }

  deal() {
    this.card = this.draw() ?? null;
    this.n++;
  }

  // ---------- teams ----------

  here(id) {
    const p = this.table.players.get(id);
    return Boolean(p && !p.left && p.playing);
  }

  members(team) {
    return team.ids.filter((id) => this.here(id));
  }

  teamOf(id) {
    return this.teams.findIndex((t) => t.ids.includes(id));
  }

  mix() {
    const ids = this.table.shuffle(this.table.present().map((p) => p.id));
    const count = Math.max(2, Math.min(this.settings.teams, Math.floor(ids.length / 2)));
    this.teams = Array.from({ length: count }, () => ({ score: 0, delta: 0, ids: [] }));
    ids.forEach((id, i) => this.teams[i % count].ids.push(id));
  }

  ready() {
    return this.teams.every((t) => this.members(t).length > 1);
  }

  /** People who arrived, or came back, play from the next turn on. */
  admit() {
    for (const p of this.table.present()) {
      if (p.playing) continue;
      p.playing = true;
      if (this.constructor.inTeams) {
        if (this.teamOf(p.id) >= 0) continue;
        const team = this.teams.reduce((a, b) => (this.members(b).length < this.members(a).length ? b : a));
        team.ids.push(p.id);
        p.score = team.score;
      } else if (!this.order.includes(p.id)) {
        this.order.push(p.id);
        this.queue.push(p.id);
      }
    }
  }

  /** Nobody can play alone in a team: a big team sends somebody, or a small one opens its door. */
  evenOut() {
    const size = (t) => this.members(t).length;
    const move = (id, from, to) => {
      from.ids = from.ids.filter((x) => x !== id);
      to.ids.push(id);
      this.table.score(id, to.score);
    };
    for (const alone of this.teams.filter((t) => size(t) === 1)) {
      const others = this.teams.filter((t) => t !== alone && size(t) > 1).sort((a, b) => size(b) - size(a));
      if (others[0] && size(others[0]) > 2) move(this.members(others[0]).at(-1), others[0], alone);
      else if (others.length > 1) move(this.members(alone)[0], alone, others.at(-1));
    }
  }

  canPlay() {
    return this.teams.filter((t) => this.members(t).length > 1).length > 1;
  }

  /** Called when somebody sits down in the middle of a game. */
  joined() {
    if (this.table.phase === 'teams') this.admit();
  }

  // ---------- flow: teams, then ready > turn > recap for each player ----------

  startRound() {
    this.round++;
    this.deltas = {};
    this.queue = [...this.order];
    for (const t of this.teams) t.delta = 0;
    this.left = this.teams.length * Math.max(0, ...this.teams.map((t) => this.members(t).length));
    this.openRound();
    this.nextTurn();
  }

  openRound() {}

  roundOver() {
    if (this.constructor.inTeams) return this.left <= 0;
    return !this.queue.some((id) => this.here(id) || this.table.players.get(id)?.left === false);
  }

  nextTurn() {
    const { table } = this;
    this.log = [];
    this.card = null;
    this.actor = null;
    this.admit();
    if (this.constructor.inTeams) {
      this.evenOut();
      if (!this.canPlay()) return table.enter('final');
      do { this.side = (this.side + 1) % this.teams.length; this.left--; } while (this.members(this.teams[this.side]).length < 2);
      const team = this.teams[this.side];
      [this.actor] = this.members(team);
      team.ids = [...team.ids.filter((id) => id !== this.actor), this.actor];
    } else {
      while (this.queue.length && !this.here(this.queue[0])) this.queue.shift();
      if (!this.queue.length) return this.endRound();
      this.actor = this.queue.shift();
    }
    table.enter('ready');
  }

  begin() {
    this.screen = this.table.tvOn;
    this.deal();
    this.time = this.table.secondsFor(this.actor, this.settings.seconds);
    this.table.enter('turn', this.time);
  }

  /** The card is over: write down how, then deal the next one. */
  settle(kind, by = null, more = {}) {
    this.log.push({ card: this.card, kind, by, ...more });
    this.card = null;
    if (this.table.phase === 'turn') this.deal();
  }

  endTurn() {
    if (this.card !== null) this.log.push({ card: this.card, kind: 'time', by: null, ...this.unfinished() });
    this.card = null;
    this.table.enter('recap');
  }

  unfinished() { return {}; }

  leaveRecap() {
    const { team, who } = this.tally();
    if (this.constructor.inTeams) {
      const t = this.teams[this.side];
      t.score += team;
      t.delta += team;
      for (const [id, n] of Object.entries(who)) this.stars[id] = (this.stars[id] ?? 0) + n;
      for (const side of this.teams) for (const id of side.ids) this.table.score(id, side.score);
    } else {
      for (const [id, n] of Object.entries(who)) {
        this.deltas[id] = (this.deltas[id] ?? 0) + n;
        this.table.score(id, (this.table.players.get(id)?.score ?? 0) + n);
      }
    }
    this.log = [];
    this.goOn();
  }

  goOn() {
    if (this.roundOver()) this.endRound(); else this.nextTurn();
  }

  endRound() {
    this.actor = null;
    this.table.enter(this.round >= this.rounds ? 'final' : 'scores');
  }

  /** Points of the turn: for the team, and for each player who had a hand in it. */
  tally() {
    const out = { team: 0, who: {} };
    for (const e of this.log) {
      const { team, who } = this.worth(e);
      out.team += team;
      for (const [id, n] of Object.entries(who)) out.who[id] = (out.who[id] ?? 0) + n;
    }
    return out;
  }

  worth(e) {
    if (e.kind !== 'ok') return { team: 0, who: {} };
    return { team: 1, who: { [this.actor]: 1, ...(e.by ? { [e.by]: 1 } : {}) } };
  }

  // ---------- what the table asks ----------

  waiting() {
    return this.table.phase === 'ready' || this.table.phase === 'turn';
  }

  isDone(id) {
    return !this.waiting() || id !== this.actor;
  }

  /** The time is up, or the player who had to play is gone or asleep. */
  close() {
    if (this.table.phase === 'turn') this.endTurn();
    else if (this.table.phase === 'ready') this.goOn();
  }

  next() {
    const { phase } = this.table;
    if (phase === 'teams' && this.ready()) this.startRound();
    else if (phase === 'recap') this.leaveRecap();
    else if (phase === 'scores') this.startRound();
    else if (phase === 'final') this.table.over();
  }

  mentions(id) {
    return ['turn', 'recap'].includes(this.table.phase) && (this.actor === id || this.log.some((e) => e.by === id));
  }

  // ---------- taps ----------

  /** The one who performs, somebody on the same side, on the other side, or just watching. */
  role(id) {
    if (id === this.actor) return 'actor';
    if (!this.here(id)) return 'crowd';
    if (!this.constructor.inTeams) return 'mate';
    return this.teamOf(id) === this.side ? 'mate' : 'rival';
  }

  act(id, m) {
    if (m.t !== 'play' || !this.here(id)) return;
    const { phase } = this.table;
    const actor = id === this.actor;
    const isHost = id === this.table.hostId;
    if (phase === 'teams') {
      if (this.arranger) return this.arrange(id, m);
      if (m.do === 'mix' && isHost) this.mix();
      const side = at(this.teams, m.side);
      if (m.do === 'side' && side) {
        for (const t of this.teams) t.ids = t.ids.filter((x) => x !== id);
        side.ids.push(id);
      }
    } else if (phase === 'ready') {
      if (m.do === 'go' && actor) this.begin();
    } else if (phase === 'turn') {
      if (m.n === this.n && this.card !== null) this.tap(id, this.role(id), m);
    } else if (phase === 'recap' && (actor || isHost)) {
      if (m.do === 'go') this.leaveRecap();
      if (m.do === 'fix' && at(this.log, m.i)) this.fix(this.log[m.i], m, actor);
    }
  }

  /** The chef whose card lets them make the teams, if there is one. */
  get arranger() {
    const chef = this.table.holderOf('for9a');
    return this.round === 0 && this.here(chef) ? chef : null;
  }

  arrange(id, m) {
    const side = at(this.teams, m.side);
    if (id !== this.arranger || m.do !== 'put' || !side || !this.here(m.id)) return;
    for (const t of this.teams) t.ids = t.ids.filter((x) => x !== m.id);
    side.ids.push(m.id);
  }

  /** During the turn. By default the performer says who found it, or passes. */
  tap(id, role, m) {
    if (role !== 'actor') return;
    if (m.do === 'found' && this.canFind(m.by)) this.settle('ok', m.by);
    if (m.do === 'pass') this.pass();
  }

  canFind(id) {
    return this.here(id) && this.role(id) === 'mate';
  }

  pass() { this.settle('pass'); }

  /** "But we did say it!": turns a card around, or says who found it. */
  fix(e, m) {
    if (m.by !== undefined && !this.canFind(m.by)) return;
    if (m.by !== undefined) {
      if (e.kind !== 'ok') e.was = e.kind;
      Object.assign(e, { kind: 'ok', by: m.by });
    } else if (e.kind === 'ok') Object.assign(e, { kind: e.was ?? 'pass', by: null });
    else Object.assign(e, { was: e.kind, kind: 'ok', by: null });
  }

  // ---------- what may be seen ----------

  /** The card as this role may see it during the turn, or null. */
  show() { return null; }

  /** A card that has been played, as everybody may read it. */
  told(e, i) {
    return { i, kind: e.kind, by: e.by, text: this.read(e.card).w };
  }

  common() {
    const { phase } = this.table;
    const live = phase === 'turn' || phase === 'recap';
    const now = live ? this.tally() : { team: 0, who: {} };
    const v = { round: this.round, rounds: this.rounds, actor: this.actor, side: this.side, seconds: phase === 'turn' ? this.time : this.settings.seconds };
    if (this.constructor.inTeams) {
      v.teams = this.teams.map((t, i) => {
        const more = i === this.side ? now.team : 0;
        return { score: t.score + more, delta: t.delta + more, ids: this.members(t) };
      });
    }
    const points = this.constructor.inTeams ? now.team : now.who[this.actor] ?? 0;
    if (phase === 'teams') Object.assign(v, { even: this.ready(), arranger: this.arranger });
    if (phase === 'turn') {
      const last = this.log.at(-1);
      v.turn = { n: this.n, points, last: last ? { n: this.log.length, ...this.told(last, this.log.length - 1) } : null };
    }
    if (phase === 'recap') v.recap = { points, log: this.log.map((e, i) => this.told(e, i)).filter(Boolean) };
    if (phase === 'scores' || phase === 'final') Object.assign(v, { deltas: this.deltas, stars: this.stars });
    return v;
  }

  view(id) {
    const v = this.common();
    v.role = this.role(id);
    if (this.table.phase === 'turn' && this.card !== null) v.card = this.show(v.role);
    return v;
  }

  tvView() {
    const v = this.common();
    if (this.table.phase === 'turn' && this.card !== null) v.card = this.show('tv');
    return v;
  }

  // ---------- after a restart ----------

  static kept = ['round', 'rounds', 'teams', 'side', 'left', 'order', 'queue', 'actor', 'deck', 'card', 'n', 'log', 'deltas', 'stars', 'screen', 'time'];

  save() {
    return structuredClone(Object.fromEntries(this.constructor.kept.map((k) => [k, this[k]])));
  }

  load(data) {
    for (const k of this.constructor.kept) if (k in data) this[k] = structuredClone(data[k]);
  }
}
