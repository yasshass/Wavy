// The menu of a soirée: what will be served, in which order. A dish is one full game (قصعة), a pool
// of games among which a different player chooses each time (صحن تونسي), or a few small games
// in a row, to breathe between two dishes (بريكات).
import { GAMES } from '../games/index.js';
import { BOOST } from './points.js';

export const MAX_DISHES = 12;
const MAX_TURNS = 24; // in one pool
/** About how long a game of each size takes, in minutes. */
const SIZES = { short: 7, normal: 14, long: 24 };
const PAUSE = 1.5; // minutes to choose, to announce, to look at the ranking
// The small games of a break: how long each of them lasts, and when it is too long for a break.
const LIGHT = Object.keys(GAMES).filter((key) => GAMES[key].light);
const BITE = 2.5;
const TOO_LONG = 5;
const BITE_PAUSE = 0.6;
const BITES = { least: 2, most: 4 };
const EACH = [10, 20, 30, 50]; // points for one of them
const PRESETS = [45, 90, 120];
/** How much we would rather not end with each size of game, in minutes of delay. */
const FINALES = { normal: 0, long: 2, short: 8, none: 12 };
const BREAK = 4; // the same, for an evening without a break
const PER_MINUTE = 10; // points
const MOST = 500; // points for one dish
/** The cards of a hand are worth this much on average. */
const TYPICAL = 57;

const between = (n, low, high) => Math.min(high, Math.max(low, n));

/** The settings of a game that make it last about as long as asked with that many players. */
export function fitted(game, size, base, players) {
  const G = GAMES[game];
  const off = (s) => Math.abs(G.minutes(s, players) - (SIZES[size] ?? BITE));
  return G.lengths.map((l) => ({ ...structuredClone(base), ...l })).reduce((a, b) => (off(b) < off(a) ? b : a));
}

/** The games of the list that so many players can play. There is always something to eat. */
export function playable(games, players, all = Object.keys(GAMES)) {
  const ok = (key) => GAMES[key].minPlayers <= players;
  const some = games.filter(ok);
  if (some.length) return some;
  const others = all.filter(ok);
  return others.length ? others : [all.reduce((a, b) => (GAMES[b].minPlayers < GAMES[a].minPlayers ? b : a))];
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

  /** The settings of a game chosen in a pool, or of a small one. */
  portion(dish, game) {
    const base = this.table.settings[game];
    if (dish.kind === 'pool') return fitted(game, dish.size, base, this.people);
    return fitted(game, 'bite', { ...base, ...(GAMES[game].options.level ? { level: dish.level } : {}) }, this.people);
  }

  /** The small games that so many people can play without making a meal of it. */
  bites(dish) {
    const some = playable(dish.games, this.people, LIGHT);
    const quick = some.filter((g) => GAMES[g].minutes(this.portion(dish, g), this.people) <= TOO_LONG);
    return quick.length ? quick : some;
  }

  minutesOf(dish) {
    if (dish.kind === 'full') return Math.max(1, GAMES[dish.game].minutes(this.settings(dish), this.people));
    const games = dish.kind === 'pool' ? playable(dish.games, this.people) : this.bites(dish);
    const each = games.reduce((sum, g) => sum + GAMES[g].minutes(this.portion(dish, g), this.people), 0) / games.length;
    return Math.round(dish.turns * (each + (dish.kind === 'pool' ? PAUSE : BITE_PAUSE)));
  }

  /** What a small game is worth. */
  biteValue(dish) { return dish.each * (dish.last ? BOOST : 1); }

  /** What a full game is worth: about 10 points a minute, and more for the last dish. */
  valueOf(dish) {
    if (dish.kind === 'bites') return dish.turns * this.biteValue(dish);
    if (dish.kind === 'pool') return Math.round(dish.turns * TYPICAL * (dish.last ? BOOST : 1) / 10) * 10;
    if (dish.value) return dish.value;
    const points = this.minutesOf(dish) * PER_MINUTE * (dish.last ? BOOST : 1);
    return between(Math.round(points / 50) * 50, 50, MOST);
  }

  make(kind) {
    const id = this.nextId++;
    if (kind === 'bites') return { id, kind, games: [...LIGHT], turns: 3, each: 20, level: 'family', last: false };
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
    const small = this.make('bites');
    const breaks = [0, 2, 3].map((k) => ({ bites: k, time: k ? this.minutesOf({ ...small, turns: k }) + PAUSE : 0 }));
    let best = null;
    const walk = (i, fulls, time) => {
      if (i < starters.length) {
        for (const d of starters[i]) walk(i + 1, d ? [...fulls, d] : fulls, time + (d?.time ?? 0));
        return;
      }
      for (const { turns, time: more } of pools) for (const { bites, time: rest } of breaks) for (const final of finals) {
        // A good evening: on time, everybody chooses, a break in the middle, and it ends with something worth waiting for.
        const cost = Math.abs(time + more + rest + (final?.time ?? 0) - minutes)
          + (turns ? 0 : 14) + (bites ? 0 : BREAK) + (bites && !fulls.length && !turns ? 20 : 0) + FINALES[final?.size ?? 'none'] + fulls.length * (turns ? 1.5 : 0.2)
          + fulls.filter((d) => d.size === 'long').length * 3 + (fulls.length && fulls[0].game !== 'mouja' ? 1 : 0);
        if (!best || cost < best.cost) best = { cost, fulls, turns, bites, final };
      }
    };
    walk(0, [], 0);

    // The pool is cut in two when it is long, with something else in the middle.
    const { fulls, turns, bites, final } = best;
    const halves = turns > 6 ? [Math.ceil(turns / 2), Math.floor(turns / 2)] : turns ? [turns] : [];
    const plates = halves.map((t) => ({ ...pool, turns: t }));
    const rest = bites ? { ...small, turns: bites } : null;
    const order = [fulls[0], plates[0], rest, ...fulls.slice(1, 2), plates[1], ...fulls.slice(2), final].filter(Boolean);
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
    const { kind } = this.dishes[i];
    const waiting = phase === 'dish' && kind !== 'pool' && evening.turn === 0;
    return { edit: kind !== 'full' || waiting, move: false, drop: waiting };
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
    if (dish.kind === 'full') this.changeFull(dish, m); else if (dish.kind === 'pool') this.changePool(dish, m); else this.changeBites(dish, m);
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

  changeGames(dish, games, all) {
    if (!Array.isArray(games)) return;
    const picked = all.filter((g) => games.includes(g));
    if (picked.length) dish.games = picked;
  }

  /** What has been served, or announced, cannot be taken back. */
  changeTurns(dish, turns, least, most) {
    if (!Number.isInteger(turns)) return;
    const { evening, phase } = this.table;
    const served = evening?.dish === dish ? evening.turn + (phase === 'tally' ? 0 : 1) : 0;
    dish.turns = between(turns, Math.max(least, served), most);
  }

  changeBites(dish, { games, turns, each, level }) {
    this.changeGames(dish, games, LIGHT);
    this.changeTurns(dish, turns, BITES.least, BITES.most);
    if (EACH.includes(each)) dish.each = each;
    if (level === 'family' || level === 'friends') dish.level = level;
  }

  changePool(dish, { games, turns, size, cards, stakes }) {
    this.changeGames(dish, games, Object.keys(GAMES));
    this.changeTurns(dish, turns, 1, MAX_TURNS);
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
      minutes: Math.round(sum(left, 'minutes') + PAUSE * left.filter((r) => r.kind !== 'pool').length),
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
