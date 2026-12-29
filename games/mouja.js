// عالموجة: each player hints at a secret zone on a scale, the others place a cursor.
//
// What the table (table.js) expects from any game:
//   static key, minPlayers, defaults(), configure(settings, patch), minutes(settings, players)
//   static own(a, b): a card typed by a player, as { a, b }, or null when it makes none
//   for a soirée (see soiree/): static lengths, the settings that make it last, shortest first;
//     gap(settings, players), how much to stretch the distance to the best so that every game
//     counts as much; twists, the cards of the chef it understands
//   start(), act(playerId, message), isDone(playerId), close(), next(), waiting(), mentions(playerId)
//   view(playerId): what one phone may see; tvView(): what everybody in the room may see
//   save() and load(data): everything needed to go on after a restart
//   joined() and gone(playerId), if it cares that somebody sat down or left in the middle of the game
import { SCALES, THEMES } from '../scales.js';
import { clean } from '../text.js';

export const MAX_CLUE = 60;
const MAX_END = 28; // letters at one end of a scale

const ROUND_CHOICES = [1, 2, 3, 4, 5];
// own: everybody places all the answers, then the reveals come one by one.
// together: one answer at a time, revealed before the next. Only when the host asks for it.
const PACES = ['own', 'together'];
// Seconds to write an answer, to guess one answer alone, and to argue about one together.
const TIMERS = {
  off: null,
  slow: { clue: 120, guess: 40, together: 60 },
  fast: { clue: 60, guess: 20, together: 30 },
};
// What the TV plays when it opens a door, in ms. The phones wait for it.
const DOOR_MS = 1900;
const HEAD_MS = 850;
const ALL_HEADS_MS = 5000;
const LAST_MS = 900;

/** Points for a cursor, on a 0-100 scale. The zone is 25 wide: 2·3·4·3·2. */
export function pointsFor(target, value) {
  const d = Math.abs(target - value);
  if (d <= 2.5) return 4;
  if (d <= 7.5) return 3;
  if (d <= 12.5) return 2;
  return 0;
}

export class Mouja {
  static key = 'mouja';

  static minPlayers = 3;

  static lengths = ROUND_CHOICES.map((rounds) => ({ rounds }));

  static twists = ['kelma'];

  static gap({ rounds }) {
    return 1.4 * rounds ** 0.33;
  }

  static defaults() {
    return { rounds: 3, timer: 'off', pace: 'own', themes: [...THEMES] };
  }

  static configure(settings, { rounds, timer, pace, themes }) {
    if (ROUND_CHOICES.includes(rounds)) settings.rounds = rounds;
    if (Object.hasOwn(TIMERS, timer ?? '')) settings.timer = timer;
    if (PACES.includes(pace)) settings.pace = pace;
    if (Array.isArray(themes)) {
      const picked = THEMES.filter((t) => themes.includes(t));
      if (picked.length) settings.themes = picked;
    }
  }

  /** The two ends of a scale. */
  static own(a, b) {
    const card = { a: clean(a, MAX_END), b: clean(b, MAX_END) };
    return card.a && card.b && card.a !== card.b ? card : null;
  }

  /** About how long the game takes: writing, then placing and revealing each answer. */
  static minutes(settings, players) {
    return Math.round(settings.rounds * (1 + 0.9 * players));
  }

  constructor(table) {
    this.table = table;
    this.settings = table.rules('mouja');
    this.round = 0;
    this.entries = [];
    this.at = 0; // the answer being argued about or revealed
    this.together = false; // one answer for everybody at a time
    this.deltas = {};
    this.deck = []; // numbers of built-in scales, or scales written by the players
  }

  start() {
    const { table } = this;
    // The players' own scales come out first, mixed with as many of ours.
    const ours = table.shuffle(this.fresh());
    const theirs = table.ownOf('mouja').map(({ a, b }) => ({ ar: [a, b], lt: [a, b] }));
    const first = table.shuffle([...theirs, ...ours.splice(0, theirs.length)]);
    this.deck = [...ours, ...first];
    this.startRound();
  }

  /** Scales of the chosen themes that this table has not seen yet. */
  fresh() {
    const used = this.table.usedBy('mouja');
    const onTable = new Set(this.entries.map((e) => e.n));
    const all = SCALES.map((_, n) => n).filter((n) => !onTable.has(n));
    const themed = all.filter((n) => this.settings.themes.includes(SCALES[n].theme));
    const unseen = themed.filter((n) => !used.has(n));
    if (unseen.length) return unseen;
    for (const n of themed) used.delete(n);
    return themed.length ? themed : all;
  }

  /** { n, scale }: n is the number of a built-in scale, null for one of the players'. */
  draw() {
    if (!this.deck.length) this.deck = this.table.shuffle(this.fresh());
    const card = this.deck.pop();
    if (typeof card === 'number') {
      this.table.usedBy('mouja').add(card);
      return { n: card, scale: { ar: SCALES[card].ar, lt: SCALES[card].lt } };
    }
    // A scale the players wrote is played once.
    const mine = this.table.ownOf('mouja').find((o) => o.a === card.ar[0] && o.b === card.ar[1]);
    if (mine) this.table.spend(mine.n);
    return { n: null, scale: card };
  }

  startRound() {
    this.round++;
    this.at = 0;
    this.deltas = {};
    this.entries = [];
    for (const p of this.table.players.values()) {
      p.playing = !p.left;
      if (!p.playing) continue;
      this.entries.push({
        author: p.id,
        ...this.draw(),
        target: Math.round((8 + this.table.rng() * 84) * 10) / 10,
        clue: '',
        swapped: false,
        guesses: new Map(), // player id -> { value, locked }
      });
    }
    this.table.enter('clue', this.seconds('clue'));
  }

  seconds(what) {
    return TIMERS[this.settings.timer]?.[what] ?? null;
  }

  entryOf(id) {
    return this.entries.find((e) => e.author === id);
  }

  act(id, m) {
    if (!this.table.players.get(id)?.playing) return;
    if (m.t === 'clue') this.setClue(id, m.text);
    if (m.t === 'swap') this.swap(id);
    if (m.t === 'guess') this.setGuess(id, m.id, m.value, m.lock);
  }

  swap(id) {
    const e = this.entryOf(id);
    if (this.table.phase !== 'clue' || !e || e.swapped || e.clue) return;
    Object.assign(e, this.draw());
    e.swapped = true;
  }

  setClue(id, text) {
    const e = this.entryOf(id);
    if (this.table.phase !== 'clue' || !e) return;
    const clue = clean(text, MAX_CLUE);
    // The chef may have to answer with one word.
    if (this.table.holds('kelma', id) && /\s/.test(clue)) return;
    e.clue = clue;
  }

  setGuess(id, author, value, locked) {
    if (this.table.phase !== 'guess' || id === author) return;
    const e = this.entryOf(author);
    if (!e || (this.together && e !== this.entries[this.at])) return;
    if (typeof value !== 'number' || !Number.isFinite(value)) return;
    const before = e.guesses.get(id);
    e.guesses.set(id, {
      value: Math.round(Math.min(100, Math.max(0, value)) * 10) / 10,
      locked: Boolean(locked) || Boolean(before?.locked),
    });
  }

  /** Has this player finished what the current phase asks of them? */
  isDone(id) {
    const { phase } = this.table;
    if (phase === 'clue') return Boolean(this.entryOf(id)?.clue);
    if (phase === 'guess') {
      const asked = this.together ? [this.entries[this.at]] : this.entries;
      return asked.every((e) => e.author === id || e.guesses.get(id)?.locked);
    }
    return true;
  }

  /** Is the table waiting for the players, so that it moves on when all are done? */
  waiting() {
    return this.table.phase === 'clue' || this.table.phase === 'guess';
  }

  /** Ends writing or guessing with whatever has been sent so far. */
  close() {
    if (this.table.phase === 'clue') {
      this.entries = this.table.shuffle(this.entries.filter((e) => e.clue));
      if (!this.entries.length) return this.finishRound();
      this.together = this.settings.pace === 'together';
      this.at = 0;
      this.startGuessing();
    } else if (this.table.phase === 'guess') {
      if (!this.together) this.at = 0;
      this.table.enter('reveal');
    }
  }

  startGuessing() {
    let seconds = this.seconds(this.together ? 'together' : 'guess');
    if (seconds && !this.together) {
      seconds *= Math.max(...this.table.present().map(
        (p) => (p.playing ? this.entries.filter((e) => e.author !== p.id).length : 0)));
    }
    this.table.enter('guess', seconds);
  }

  next() {
    const { phase } = this.table;
    if (phase === 'reveal') {
      if (this.at >= this.entries.length - 1) return this.finishRound();
      this.at++;
      if (this.together) this.startGuessing();
      else this.table.enter('reveal');
    } else if (phase === 'scores') {
      this.startRound();
    } else if (phase === 'final') {
      this.table.over();
    }
  }

  result(entry) {
    const guesses = [...entry.guesses].map(([id, g]) => ({
      id, value: g.value, points: pointsFor(entry.target, g.value),
    }));
    guesses.sort((a, b) => b.points - a.points
      || Math.abs(entry.target - a.value) - Math.abs(entry.target - b.value));
    const sum = guesses.reduce((s, g) => s + g.points, 0);
    return { guesses, authorPoints: guesses.length ? Math.round(sum / guesses.length) : 0 };
  }

  finishRound() {
    const deltas = {};
    for (const e of this.entries) {
      const { guesses, authorPoints } = this.result(e);
      deltas[e.author] = (deltas[e.author] ?? 0) + authorPoints;
      for (const g of guesses) deltas[g.id] = (deltas[g.id] ?? 0) + g.points;
    }
    for (const [id, d] of Object.entries(deltas)) this.table.players.get(id).score += d;
    this.deltas = deltas;
    this.table.enter(this.round >= this.settings.rounds ? 'final' : 'scores');
  }

  // ---------- what may be seen ----------

  /** People who left but whose name is still needed next to an answer. */
  mentions(id) {
    return this.table.phase === 'reveal' && this.entries.some((e) => e.author === id || e.guesses.has(id));
  }

  card(e) {
    return { id: e.author, scale: e.scale, clue: e.clue };
  }

  /** Part of the state that is no secret for anybody. */
  common() {
    const { phase } = this.table;
    const v = { round: this.round, rounds: this.settings.rounds, together: this.together };
    if (phase === 'guess' && this.together) {
      v.now = { ...this.card(this.entries[this.at]), index: this.at, total: this.entries.length };
    }
    if (phase === 'reveal') {
      const e = this.entries[this.at];
      const result = this.result(e);
      const head = Math.min(HEAD_MS, ALL_HEADS_MS / Math.max(1, result.guesses.length));
      v.reveal = {
        index: this.at, total: this.entries.length, ...this.card(e), target: e.target, ...result,
        show: { door: DOOR_MS, head, total: DOOR_MS + head * result.guesses.length + LAST_MS },
      };
    }
    if (phase === 'scores' || phase === 'final') v.deltas = this.deltas;
    return v;
  }

  view(id) {
    const { phase } = this.table;
    const v = this.common();
    if (!this.table.players.get(id)?.playing) return v;
    const mine = this.entryOf(id);
    if (phase === 'clue') {
      v.mine = { scale: mine.scale, target: mine.target, clue: mine.clue, canSwap: !mine.swapped };
    }
    if (phase === 'guess') {
      if (this.together && this.entries[this.at] === mine) {
        v.yours = { scale: mine.scale, target: mine.target, clue: mine.clue };
      } else {
        v.cards = (this.together ? [this.entries[this.at]] : this.entries.filter((e) => e !== mine))
          .map((e) => ({ ...this.card(e), ...(e.guesses.get(id) ?? { value: null, locked: false }) }));
      }
    }
    return v;
  }

  tvView() {
    return this.common();
  }

  // ---------- after a restart ----------

  save() {
    const { round, at, together, deltas, deck } = this;
    return { round, at, together, deltas, deck, entries: this.entries.map((e) => ({ ...e, guesses: [...e.guesses] })) };
  }

  load(data) {
    const { round, at, together, deltas, deck } = data;
    Object.assign(this, { round, at, together, deltas, deck });
    this.entries = data.entries.map((e) => ({ ...e, guesses: new Map(e.guesses) }));
  }
}
