// What the four games of dares share: the game happens in the room, face to face, and the phones
// only keep the secrets and the score. Points can come and go in the middle of a round.
import { Game } from './game.js';

export class Dare extends Game {
  static light = true;

  /** seconds of each phase, for each setting of the clock */
  static timers = {};

  static own() { return null; }

  static kept = [...super.kept, 'rounds'];

  constructor(table) {
    super(table);
    this.rounds = this.settings.rounds ?? 1;
  }

  /** The cards for friends stay out of the family's evenings. */
  suits(card) { return !card.friends || this.settings.level === 'friends'; }

  seconds(what) { return this.constructor.timers[this.settings.timer]?.[what] ?? null; }

  start() {
    this.deck = this.fill();
    this.startRound();
  }

  startRound() {}

  /** Everybody at the table plays from here on. */
  admit() {
    for (const p of this.table.present()) p.playing = true;
  }

  /** Those who play and are still there. */
  people() { return this.table.present().filter((p) => p.playing).map((p) => p.id); }

  scoreOf(id) { return this.table.players.get(id)?.score ?? 0; }

  /** Points in, or out, at once. */
  give(id, n) {
    if (!n || !this.table.players.has(id)) return;
    this.deltas[id] = (this.deltas[id] ?? 0) + n;
    this.table.score(id, this.scoreOf(id) + n);
  }

  random(list) { return list[Math.floor(this.table.rng() * list.length)]; }

  finishRound() { this.table.enter(this.round >= this.rounds ? 'final' : 'scores'); }

  waiting() { return false; }

  isDone() { return true; }

  close() {}

  next() {
    if (this.table.phase === 'scores') this.startRound();
    else if (this.table.phase === 'final') this.table.over();
  }

  gone() {}

  mentions() { return false; }

  common() {
    const { phase } = this.table;
    const v = { round: this.round, rounds: this.rounds };
    if (phase === 'scores' || phase === 'final') v.deltas = this.deltas;
    return v;
  }

  view() { return this.common(); }

  tvView() { return this.common(); }
}
