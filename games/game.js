// What most games share: settings that can be chosen, a deck of cards that this table has not
// seen yet mixed with those the players wrote, and going on after a restart.
// See mouja.js for what the table expects from any game.
import { clean } from '../text.js';

/** Something the players typed is the same in both scripts. */
export const same = (text) => ({ ar: text, lt: text });

/** An item of a list, by a number that came from a phone. */
export const at = (list, i) => (Number.isInteger(i) ? list[i] : undefined);

export class Game {
  static minPlayers = 3;

  /** Short enough for a break between two dishes of a soirée. */
  static light = false;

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

  constructor(table) {
    this.table = table;
    this.settings = table.rules(this.constructor.key);
    this.round = 0;
    this.deck = []; // the numbers of built-in cards, or cards written by the players
    this.card = null; // the one being played, as in the deck
    this.deltas = {}; // points of each player in this round
  }

  // ---------- cards ----------

  /** May this built-in card come out with these settings? */
  suits() { return true; }

  /** Built-in cards this table has not seen yet, in no order. */
  fresh() {
    const { key, cards } = this.constructor;
    const used = this.table.usedBy(key);
    const all = cards.map((_, n) => n).filter((n) => this.suits(cards[n]));
    const unseen = all.filter((n) => !used.has(n) && !this.deck.includes(n) && this.card !== n);
    if (unseen.length) return this.table.shuffle(unseen);
    for (const n of all) used.delete(n);
    return this.table.shuffle(all);
  }

  /** The players' own cards come out first, mixed with as many of ours. The last card is dealt first. */
  fill() {
    const theirs = this.table.ownOf(this.constructor.key).map((o) => ({ ...this.constructor.fromOwn(o), own: o.n, by: o.by }));
    const ours = this.fresh();
    const first = this.table.shuffle([...theirs, ...ours.splice(0, theirs.length)]);
    return [...ours, ...first];
  }

  /** A table saved before an update can hold a number that the list no longer has. */
  read(card) {
    const { cards } = this.constructor;
    return typeof card === 'number' ? cards[card % cards.length] : card;
  }

  draw() {
    let i = this.choose(this.deck);
    if (i < 0) {
      this.deck.unshift(...this.fresh());
      i = this.choose(this.deck);
    }
    const [card] = this.deck.splice(i, 1);
    this.seen(card);
    return card;
  }

  /** Which card of the deck comes next: the last one, unless a game knows better. */
  choose(deck) { return deck.length - 1; }

  seen(card) {
    if (typeof card === 'number') this.table.usedBy(this.constructor.key).add(card);
    else this.table.spend(card.own);
  }

  // ---------- people ----------

  here(id) {
    const p = this.table.players.get(id);
    return Boolean(p && !p.left && p.playing);
  }

  // ---------- after a restart ----------

  static kept = ['round', 'deck', 'card', 'deltas'];

  save() {
    return structuredClone(Object.fromEntries(this.constructor.kept.map((k) => [k, this[k]])));
  }

  load(data) {
    for (const k of this.constructor.kept) if (k in data) this[k] = structuredClone(data[k]);
  }
}
