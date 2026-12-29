// A soirée: several games one after the other, one ranking. For the table it behaves like a
// game that is played between the games (see the top of games/mouja.js).
//
//   chef > dish > … the game … > tally > chef or dish > … > end
import { GAMES } from '../games/index.js';
import { average, chefShare, share, BOOST, extra } from './points.js';
import { deal, isRisk } from './cards.js';
import { playable } from './menu.js';

/** Turns of a player in the evening -> the values they can play, each of them once.
 *  Somebody who chooses only once finds the values on the cards. */
const HANDS = {
  2: [100, 20], 3: [100, 50, 20], 4: [100, 50, 50, 20], 5: [100, 100, 50, 20, 20], 6: [100, 100, 50, 50, 20, 20],
};
const MORE_TIME = 30; // seconds
const LEAST_TIME = 15;

const courses = (dish) => (dish.kind === 'pool' ? dish.turns : 1);

export class Evening {
  static kept = ['at', 'turn', 'points', 'turns', 'played', 'chef', 'passed', 'cards', 'hand', 'now', 'gains', 'note', 'log'];

  constructor(table) {
    this.table = table;
    this.at = -1; // the dish on the table
    this.turn = 0; // how many games it has already given
    this.points = {}; // player -> points of the evening
    this.turns = {}; // player -> how many times they were the chef
    this.played = {}; // player -> the values they have played
    this.chef = null;
    this.passed = []; // those who let somebody else choose this time
    this.cards = []; // the chef's three cards: { game, card, value }
    this.hand = null; // the values the chef can play, or null when they are on the cards
    this.now = null; // the game being announced or played: { game, value, chef, card, stakes, last, settings }
    this.gains = {}; // player -> points of the last game
    this.note = null; // what the chef's card changed: { card, base, points }
    this.log = []; // every game served: { game, value, chef, card, best: ids }
  }

  get dish() {
    return this.table.menu.dishes[this.at] ?? null;
  }

  get finished() {
    return !this.dish || this.turn >= courses(this.dish);
  }

  // ---------- people ----------

  begin() {
    for (const p of this.table.present()) this.sit(p.id);
    this.goOn();
  }

  /** The lowest score around the table, without this player. */
  lowest(but) {
    const others = this.table.present().filter((p) => p.id !== but && p.id in this.points).map((p) => this.points[p.id]);
    return others.length ? Math.min(...others) : 0;
  }

  /** Somebody who arrives, or comes back, is never behind the last player. */
  sit(id) {
    const turns = this.table.present().filter((p) => p.id !== id && p.id in this.turns).map((p) => this.turns[p.id]);
    this.points[id] = Math.max(this.points[id] ?? 0, this.lowest(id));
    this.turns[id] ??= turns.length ? Math.min(...turns) : 0;
    this.played[id] ??= [];
  }

  joined(id) {
    this.sit(id);
  }

  gone(id) {
    if (this.table.phase === 'chef' && this.chef === id) this.callChef();
  }

  // ---------- flow ----------

  goOn() {
    if (this.finished) { this.at++; this.turn = 0; }
    this.serve();
  }

  serve() {
    this.passed = [];
    this.now = null;
    if (!this.dish) return this.table.enter('end');
    if (this.dish.kind === 'pool') return this.callChef();
    this.plate();
    this.table.enter('dish');
  }

  /** The full game that comes next, as the menu has it now. */
  plate() {
    const { dish } = this;
    const { menu } = this.table;
    this.now = { dish: dish.id, game: dish.game, value: menu.valueOf(dish), chef: null, card: null, stakes: false, last: dish.last, settings: menu.settings(dish) };
    this.table.pick = dish.game;
  }

  /** Those who have chosen the least. The first time chance decides, then the last in the ranking goes first. */
  callChef() {
    const { table } = this;
    const people = table.present();
    let free = people.filter((p) => !this.passed.includes(p.id) && p.connected);
    if (!free.length) { this.passed = []; free = people.filter((p) => p.connected); }
    if (!free.length) free = people;
    const [next] = table.shuffle(free.map((p) => p.id))
      .sort((a, b) => this.turns[a] - this.turns[b] || (this.turns[a] ? this.points[a] - this.points[b] : 0));
    this.chef = next;
    const served = {};
    for (const { game } of this.log) served[game] = (served[game] ?? 0) + 1;
    this.hand = this.valuesOf(next);
    this.cards = deal(table, playable(this.dish.games, people.length), { twisted: this.dish.cards, printed: !this.hand, served });
    table.enter('chef');
  }

  /** How many times this player will have chosen when the evening ends, this time included. */
  forecast(id) {
    const { dishes } = this.table.menu;
    let left = -this.turn;
    for (const d of dishes.slice(this.at)) if (d.kind === 'pool') left += d.turns;
    const mine = this.turns[id] + 1;
    const people = this.table.present();
    const before = people.reduce((n, p) => n + (p.id === id ? 0 : Math.max(0, mine - this.turns[p.id])), 0);
    return mine + Math.max(0, Math.floor((left - 1 - before) / people.length));
  }

  /** The values this player can still play, or null when they are written on the cards. */
  valuesOf(id) {
    const all = [...(HANDS[Math.min(6, this.forecast(id))] ?? [])];
    for (const v of this.played[id]) if (all.includes(v)) all.splice(all.indexOf(v), 1);
    return all.length ? [...new Set(all)] : null;
  }

  worth(value) {
    return this.dish.last ? value * BOOST : value;
  }

  choose(id, { card: i, value }) {
    const card = Number.isInteger(i) ? this.cards[i] : null;
    const v = card?.value ?? value;
    if (!card || (card.value === null && !this.hand.includes(v))) return;
    this.turns[id]++;
    if (card.value === null) this.played[id].push(v);
    this.now = {
      game: card.game, value: this.worth(v), chef: id, card: card.card, stakes: this.dish.stakes, last: this.dish.last,
      settings: this.table.menu.portion(this.dish, card.game), fromHand: card.value === null ? v : null,
    };
    this.table.pick = card.game;
    this.table.enter('dish');
  }

  enough() {
    return this.table.present().filter((p) => p.connected).length >= GAMES[this.now.game].minPlayers;
  }

  launch() {
    if (!this.enough()) return;
    // Somebody may have arrived since the game was announced.
    this.now.settings = this.now.chef === null ? this.table.menu.settings(this.dish) : this.table.menu.portion(this.dish, this.now.game);
    this.table.launch(this.now.game);
  }

  /** The game that was announced will not be played. */
  refuse() {
    const { chef, fromHand } = this.now;
    if (chef === null) { this.turn++; return this.goOn(); }
    // The chef chooses again, with the value back in hand.
    this.turns[chef]--;
    if (fromHand !== null) this.played[chef].splice(this.played[chef].lastIndexOf(fromHand), 1);
    this.now = null;
    this.callChef();
  }

  /** A game is over, or the host stopped it: then its points may not count. */
  served(counts = true) {
    const { table, now } = this;
    const players = table.present().filter((p) => p.playing);
    if (counts && players.length) this.count(players);
    table.clearGame();
    this.turn++;
    if (counts && players.length) {
      this.log.push({ game: now.game, value: now.value, chef: now.chef, card: now.card, best: this.best() });
      table.enter('tally');
    } else this.goOn();
  }

  count(players) {
    const { game, settings, value, chef, card, stakes } = this.now;
    const raw = Object.fromEntries(players.map((p) => [p.id, p.score]));
    const base = share(raw, this.table.game.stars ?? {}, value, GAMES[game].gap(settings, players.length));
    this.gains = { ...base };
    this.note = null;
    if (chef in base) {
      this.gains[chef] = chefShare(base[chef], average(base), value, { stakes, card, risky: isRisk(card) });
      if (card || stakes) this.note = { chef, card, stakes, base: Math.round(base[chef]), points: Math.round(this.gains[chef]) };
    }
    for (const id of Object.keys(this.gains)) {
      this.gains[id] = Math.round(this.gains[id]);
      this.points[id] += this.gains[id];
    }
    // Those who only watched stay beside the last player.
    for (const p of this.table.present()) if (!(p.id in this.gains)) this.points[p.id] = Math.max(this.points[p.id], Math.min(...players.map((q) => this.points[q.id])));
  }

  best() {
    const most = Math.max(...Object.values(this.gains));
    return most > 0 ? Object.keys(this.gains).filter((id) => this.gains[id] === most) : [];
  }

  /** The host closes the kitchen, or nearly everybody has left. */
  finish() {
    this.table.clearGame();
    this.now = null;
    if (this.log.length) this.table.enter('end'); else this.table.toLobby();
  }

  /** The host changed the menu while the next dish is on its way. */
  menuChanged() {
    if (this.table.phase !== 'dish' || this.now.chef !== null) return;
    if (this.dish?.id === this.now.dish) this.plate();
    else this.serve(); // it was taken off the menu: whatever has moved up is served instead
  }

  // ---------- what the table asks ----------

  waiting() {
    return this.table.phase === 'chef';
  }

  isDone(id) {
    return this.table.phase !== 'chef' || id !== this.chef;
  }

  /** The host goes on without a chef who fell asleep. */
  close() {
    this.passed.push(this.chef);
    this.callChef();
  }

  next() {
    const { phase } = this.table;
    if (phase === 'dish') this.launch();
    else if (phase === 'tally') this.goOn();
    else if (phase === 'end') this.table.toLobby();
  }

  act(id, m) {
    if (m.t !== 'play') return;
    if (this.table.phase === 'chef' && id === this.chef && m.do === 'choose') this.choose(id, m);
    if (this.table.phase === 'dish' && id === this.table.hostId && m.do === 'refuse') this.refuse();
  }

  /** The winner of an earlier game may have gone home. */
  mentions(id) {
    return this.table.phase === 'end' && this.log.some((x) => x.best.includes(id));
  }

  // ---------- what the chef's card does during the game ----------

  /** Is this player the chef, with this card? */
  holds(card, id) {
    return this.now?.card === card && this.now.chef === id;
  }

  secondsFor(id, seconds) {
    if (this.holds('barred', id)) return seconds + MORE_TIME;
    if (this.holds('kar', id)) return Math.max(LEAST_TIME, Math.round(seconds / 2));
    return seconds;
  }

  // ---------- what may be seen ----------

  common() {
    const { phase, menu } = this.table;
    const games = menu.dishes.reduce((n, d) => n + courses(d), 0);
    const before = menu.dishes.slice(0, Math.max(0, this.at)).reduce((n, d) => n + courses(d), 0);
    const v = { no: before + this.turn, of: games, points: this.points, chef: this.chef };
    if (this.now) {
      const { game, value, chef, card, stakes, last, settings } = this.now;
      v.now = {
        game, value, chef, card, stakes, last, risk: isRisk(card), extra: extra(value),
        minutes: Math.max(1, GAMES[game].minutes(settings, this.table.present().length)), min: GAMES[game].minPlayers,
      };
      if (phase === 'dish') v.enough = this.enough();
    }
    if (phase === 'tally') Object.assign(v, { gains: this.gains, note: this.note, more: v.no < v.of });
    if (phase === 'end') v.log = this.log;
    if (phase === 'chef') Object.assign(v, { last: this.dish.last, stakes: this.dish.stakes });
    return { evening: v };
  }

  view(id) {
    const v = this.common();
    if (this.table.phase === 'chef' && id === this.chef) {
      const people = this.table.present().length;
      v.choice = {
        cards: this.cards.map((c) => ({
          ...c, risk: isRisk(c.card), value: c.value && this.worth(c.value), min: GAMES[c.game].minPlayers,
          minutes: Math.max(1, GAMES[c.game].minutes(this.table.menu.portion(this.dish, c.game), people)),
        })),
        hand: this.hand?.map((value) => ({ value, worth: this.worth(value) })) ?? null,
      };
    }
    return v;
  }

  // ---------- after a restart ----------

  save() {
    return structuredClone(Object.fromEntries(Evening.kept.map((k) => [k, this[k]])));
  }

  load(data) {
    for (const k of Evening.kept) if (k in data) this[k] = structuredClone(data[k]);
  }
}
