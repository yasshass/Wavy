// The menu of a soirée: what will be served, in which order. A dish is either one full game
// (قصعة) or a pool of games among which a different player chooses each time (صحن تونسي).
import { GAMES } from '../games/index.js';
import { BOOST } from './points.js';

export const MAX_DISHES = 12;
const MAX_TURNS = 24; // in one pool
/** About how long a game of each size takes, in minutes. */
const SIZES = { short: 7, normal: 14, long: 24 };
const PAUSE = 1.5; // minutes to choose, to announce, to look at the ranking
const PRESETS = [45, 90, 120];
/** How much we would rather not end with each size of game, in minutes of delay. */
const FINALES = { normal: 0, long: 2, short: 8, none: 12 };
const PER_MINUTE = 10; // points
const MOST = 500; // points for one dish
/** The cards of a hand are worth this much on average. */
const TYPICAL = 57;

const between = (n, low, high) => Math.min(high, Math.max(low, n));

/** The settings of a game that make it last about as long as asked with that many players. */
export function fitted(game, size, base, players) {
  const G = GAMES[game];
  const off = (s) => Math.abs(G.minutes(s, players) - SIZES[size]);
  return G.lengths.map((l) => ({ ...structuredClone(base), ...l })).reduce((a, b) => (off(b) < off(a) ? b : a));
}

/** The games of the list that so many players can play. There is always something to eat. */
export function playable(games, players) {
  const ok = (key) => GAMES[key].minPlayers <= players;
  const some = games.filter(ok);
  if (some.length) return some;
  const others = Object.keys(GAMES).filter(ok);
  return others.length ? others : ['mouja'];
}

export class Menu {
  constructor(table) {
    this.table = table;
    this.dishes = [];
    this.nextId = 1;
    this.auto = 90; // minutes: the menu we suggest, until the host touches it
  }

  /** Before everybody has arrived, count on an ordinary evening. */
  get people() {
    const n = this.table.present().length;
    return n < 3 ? 6 : n;
  }

  // ---------- one dish ----------

  settings(dish) {
    return dish.settings ?? fitted(dish.game, dish.size, this.table.settings[dish.game], this.people);
  }

  /** The settings of a game chosen in a pool. */
  portion(dish, game) {
    return fitted(game, dish.size, this.table.settings[game], this.people);
  }

  minutesOf(dish) {
    if (dish.kind === 'full') return Math.max(1, GAMES[dish.game].minutes(this.settings(dish), this.people));
    const games = playable(dish.games, this.people);
    const each = games.reduce((sum, g) => sum + GAMES[g].minutes(this.portion(dish, g), this.people), 0) / games.length;
    return Math.round(dish.turns * (each + PAUSE));
  }

  /** What a full game is worth: about 10 points a minute, and more for the last dish. */
  valueOf(dish) {
    if (dish.kind === 'pool') return Math.round(dish.turns * TYPICAL * (dish.last ? BOOST : 1) / 10) * 10;
    if (dish.value) return dish.value;
    const points = this.minutesOf(dish) * PER_MINUTE * (dish.last ? BOOST : 1);
    return between(Math.round(points / 50) * 50, 50, MOST);
  }

  make(kind) {
    const id = this.nextId++;
    return kind === 'pool'
      ? { id, kind, games: Object.keys(GAMES), turns: this.people, size: 'short', cards: true, stakes: false, last: false }
      : { id, kind: 'full', game: 'mouja', size: 'normal', settings: null, value: null, last: false };
  }

  // ---------- menus we suggest ----------

  /** Tries the possible menus and keeps the one closest to the time asked. Everybody chooses as often. */
  compose(minutes) {
    const n = this.people;
    const teams = n >= GAMES.serr.minPlayers;
    const firsts = teams ? ['mouja', 'fisa3', 'mamnou3', 'mathal'] : ['mouja', 'wraya', 'mathal'];
    const last = { ...this.make('full'), game: teams ? 'serr' : 'mouja', last: true };
    const pool = this.make('pool');
    const full = (game, size) => ({ ...this.make('full'), game, size });
    // How long each piece takes, once and for all: there are thousands of menus to compare.
    const sizes = [null, 'short', 'normal', 'long'];
    const timed = (dish) => sizes.map((size) => (size ? { ...dish, size, time: this.minutesOf({ ...dish, size }) + PAUSE } : null));
    const starters = firsts.map((game) => timed(full(game, 'normal')));
    const pools = [0, 1, 2, 3].map((k) => ({ turns: k * n, time: k ? this.minutesOf({ ...pool, turns: k * n }) : 0 }));
    const finals = timed(last);
    let best = null;
    const walk = (i, fulls, time) => {
      if (i < starters.length) {
        for (const d of starters[i]) walk(i + 1, d ? [...fulls, d] : fulls, time + (d?.time ?? 0));
        return;
      }
      for (const { turns, time: more } of pools) for (const final of finals) {
        // A good evening: on time, everybody chooses, and it ends with something worth waiting for.
        const cost = Math.abs(time + more + (final?.time ?? 0) - minutes)
          + (turns ? 0 : 14) + FINALES[final?.size ?? 'none'] + fulls.length * (turns ? 1.5 : 0.2)
          + fulls.filter((d) => d.size === 'long').length * 3 + (fulls.length && fulls[0].game !== 'mouja' ? 1 : 0);
        if (!best || cost < best.cost) best = { cost, fulls, turns, final };
      }
    };
    walk(0, [], 0);

    // The pool is cut in two when it is long, with something else in the middle.
    const { fulls, turns, final } = best;
    const halves = turns > 6 ? [Math.ceil(turns / 2), Math.floor(turns / 2)] : turns ? [turns] : [];
    const plates = halves.map((t) => ({ ...pool, turns: t }));
    const order = [fulls[0], plates[0], ...fulls.slice(1, 2), plates[1], ...fulls.slice(2), final].filter(Boolean);
    this.dishes = order.map(({ time, ...d }, i) => ({ ...d, id: i + 1 }));
    this.nextId = this.dishes.length + 1;
  }

  /** The suggestion follows the number of people around the table. */
  refresh() {
    if (this.auto && this.table.mode === 'soiree' && this.table.phase === 'lobby') this.compose(this.auto);
  }

  // ---------- the host in the kitchen ----------

  /** What may still change: everything before the evening, then only what has not been served. */
  freedom(i) {
    const { evening, phase } = this.table;
    if (!evening) return { edit: true, move: true, drop: true };
    if (i < evening.at || (i === evening.at && evening.finished)) return {};
    if (i > evening.at) return { edit: true, move: true, drop: true };
    const waiting = phase === 'dish' && this.dishes[i].kind === 'full';
    return { edit: this.dishes[i].kind === 'pool' || waiting, move: false, drop: waiting };
  }

  act(m) {
    if (m.do === 'preset' && PRESETS.includes(m.minutes) && this.table.phase === 'lobby') {
      this.auto = m.minutes;
      return this.compose(m.minutes);
    }
    if (m.do === 'load' && this.table.phase === 'lobby') return this.bring(m.dishes);
    const at = this.dishes.findIndex((d) => d.id === m.id);
    const free = at < 0 ? {} : this.freedom(at);
    if (m.do === 'add' && this.dishes.length < MAX_DISHES) this.add(this.make(m.kind));
    else if (m.do === 'drop' && free.drop) this.dishes.splice(at, 1);
    else if (m.do === 'move' && free.move && (m.by === 1 || m.by === -1)) this.move(at, at + m.by);
    else if (m.do === 'set' && free.edit) this.change(this.dishes[at], m);
    else return;
    this.auto = null;
    this.table.evening?.menuChanged();
  }

  add(dish) {
    // The last dish stays the last.
    const end = this.dishes.at(-1)?.last && this.freedom(this.dishes.length - 1).move ? this.dishes.length - 1 : this.dishes.length;
    this.dishes.splice(end, 0, dish);
  }

  move(from, to) {
    const other = this.dishes[to];
    if (!other || other.last || this.dishes[from].last || !this.freedom(to).move) return;
    [this.dishes[from], this.dishes[to]] = [other, this.dishes[from]];
  }

  change(dish, m) {
    if (dish.kind === 'full') this.changeFull(dish, m); else this.changePool(dish, m);
    if (typeof m.last === 'boolean' && this.freedom(this.dishes.indexOf(dish)).move) this.setLast(dish, m.last);
  }

  changeFull(dish, { game, size, settings, value }) {
    if (Object.hasOwn(GAMES, game ?? '') && game !== dish.game) {
      Object.assign(dish, { game, size: dish.size === 'mine' ? 'normal' : dish.size, settings: null, value: null });
    }
    if (Object.hasOwn(SIZES, size ?? '')) Object.assign(dish, { size, settings: null });
    if (settings && typeof settings === 'object') {
      const mine = structuredClone(this.settings(dish));
      GAMES[dish.game].configure(mine, settings);
      Object.assign(dish, { size: 'mine', settings: mine });
    }
    if (value === null) dish.value = null;
    if (Number.isInteger(value)) dish.value = between(Math.round(value / 10) * 10, 10, MOST);
  }

  changePool(dish, { games, turns, size, cards, stakes }) {
    if (Array.isArray(games)) {
      const picked = Object.keys(GAMES).filter((g) => games.includes(g));
      if (picked.length) dish.games = picked;
    }
    const { evening, phase } = this.table;
    const least = evening?.dish === dish ? evening.turn + (phase === 'tally' ? 0 : 1) : 1;
    if (Number.isInteger(turns)) dish.turns = between(turns, Math.max(1, least), MAX_TURNS);
    if (size === 'short' || size === 'normal') dish.size = size;
    if (typeof cards === 'boolean') dish.cards = cards;
    if (typeof stakes === 'boolean') dish.stakes = stakes;
  }

  setLast(dish, last) {
    for (const d of this.dishes) if (d !== dish && last && this.freedom(this.dishes.indexOf(d)).edit) d.last = false;
    dish.last = last;
    if (last) this.dishes = [...this.dishes.filter((d) => d !== dish), dish];
  }

  /** A menu the host kept on their phone. Nothing in it is trusted: each dish is made again. */
  bring(dishes) {
    if (!Array.isArray(dishes) || !dishes.length) return;
    this.dishes = [];
    for (const d of dishes.slice(0, MAX_DISHES)) {
      if (!d || typeof d !== 'object') continue;
      const dish = this.make(d.kind);
      this.add(dish);
      this.change(dish, { ...d, settings: d.size === 'mine' ? d.settings : null, last: d.last === true });
    }
    this.auto = null;
  }

  // ---------- what may be seen: everything ----------

  view() {
    const { evening } = this.table;
    const people = this.people;
    const rows = this.dishes.map((d, i) => {
      const { edit = false, move = false, drop = false } = this.freedom(i);
      const min = Math.min(...(d.kind === 'full' ? [d.game] : d.games).map((g) => GAMES[g].minPlayers));
      return {
        ...d, ...(d.kind === 'full' ? { settings: this.settings(d), own: d.value !== null, value: this.valueOf(d) } : { value: this.valueOf(d) }),
        minutes: this.minutesOf(d), short: min > people ? min : 0,
        edit, move: move && !d.last, drop,
        state: !evening || i > evening.at ? '' : i < evening.at || evening.finished ? 'done' : 'now',
      };
    });
    const left = rows.filter((r) => r.state !== 'done');
    const sum = (list, k) => list.reduce((total, r) => total + r[k], 0);
    return {
      rows, people, auto: this.auto,
      minutes: Math.round(sum(left, 'minutes') + PAUSE * left.filter((r) => r.kind === 'full').length),
      points: sum(rows, 'value'),
      turns: rows.reduce((n, r) => n + (r.kind === 'pool' ? r.turns : 0), 0),
      full: rows.length >= MAX_DISHES,
    };
  }

  save() {
    const { dishes, nextId, auto } = this;
    return structuredClone({ dishes, nextId, auto });
  }

  load(data) {
    Object.assign(this, structuredClone(data));
  }
}
