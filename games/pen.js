// What the games of the pen share: everybody writes, then everybody votes, then what was written
// is unveiled one by one. The order is the same with a TV and without. A game only says what is
// asked, how the sheets are laid on the table, and what a vote is worth.
//
//   write > vote > unveil > unveil > … > scores > write > … > final
import { Game } from './game.js';
import { clean } from '../text.js';

/** How long people may write and vote, in seconds. Each game says its own. */
export const TIMER = { value: 'slow', from: ['off', 'slow', 'fast'] };
/** Questions for everybody, or also those that are better without the parents. */
export const LEVEL = { value: 'family', from: ['family', 'friends'] };

export class Pen extends Game {
  static light = true;

  static max = 60; // letters

  static timers = {};

  static own(a) {
    const text = clean(a, 60);
    return text ? { a: text, b: '' } : null;
  }

  /** What makes the time short or long, besides the number of rounds. */
  static kept = [...super.kept, 'rounds', 'at', 'sheets', 'items', 'votes'];

  constructor(table) {
    super(table);
    this.rounds = this.settings.rounds ?? 1;
    this.at = 0; // which one is being unveiled
    this.sheets = {}; // player -> what they wrote: { text, … }
    this.items = []; // what was written, as it lies on the table
    this.votes = {}; // player -> their vote
  }

  /** The questions for friends stay out of the family's evenings. */
  suits(card) { return !card.friends || this.settings.level === 'friends'; }

  seconds(what) {
    return this.constructor.timers[this.settings.timer]?.[what] ?? null;
  }

  // ---------- flow ----------

  start() {
    this.deck = this.fill();
    this.startRound();
  }

  /** People who arrived, or came back, play from here on. */
  admit() {
    for (const p of this.table.present()) p.playing = true;
  }

  startRound() {
    this.round++;
    Object.assign(this, { at: 0, sheets: {}, items: [], votes: {}, deltas: {} });
    this.admit();
    this.deal();
    this.table.enter('write', this.seconds('write'));
  }

  deal() { this.card = this.draw(); }

  waiting() {
    return this.table.phase === 'write' || this.table.phase === 'vote';
  }

  isDone(id) {
    const { phase } = this.table;
    if (phase === 'write') return Boolean(this.sheets[id]?.text);
    return phase !== 'vote' || this.voted(id);
  }

  voted(id) { return id in this.votes; }

  /** Time is up, or everybody is ready. */
  close() {
    if (this.table.phase === 'write') {
      this.items = this.lay();
      if (this.items.length) this.open(); else this.finishRound();
    } else if (this.table.phase === 'vote') {
      this.count();
      this.at = 0;
      this.table.enter('unveil');
    }
  }

  /** The sheets, as everybody will find them on the table. */
  lay() { return []; }

  open() { this.table.enter('vote', this.seconds('vote')); }

  /** The votes are in. */
  count() {}

  /** How many things there are to unveil. */
  steps() { return this.items.length; }

  next() {
    const { phase } = this.table;
    if (phase === 'unveil') this.goOn();
    else if (phase === 'scores') this.startRound();
    else if (phase === 'final') this.table.over();
  }

  goOn() {
    if (++this.at < this.steps()) this.table.enter('unveil'); else this.finishRound();
  }

  finishRound() {
    this.deltas = this.points();
    for (const [id, n] of Object.entries(this.deltas)) this.table.score(id, (this.table.players.get(id)?.score ?? 0) + n);
    this.table.enter(this.round >= this.rounds ? 'final' : 'scores');
  }

  /** player -> points of this round */
  points() { return {}; }

  // ---------- taps ----------

  act(id, m) {
    if (m.t !== 'play' || !this.here(id)) return;
    const { phase } = this.table;
    if (phase === 'write' && m.do === 'write') {
      const sheet = this.sheet(id, m);
      if (sheet) this.sheets[id] = sheet;
    }
    if (phase === 'vote' && m.do === 'vote') this.vote(id, m);
  }

  /** What a player sent, tidied up, or null. The chef may have to do it with one word. */
  sheet(id, { text: raw }) {
    const text = clean(raw, this.constructor.max);
    if (!text || (this.table.holds('kelma', id) && /\s/.test(text))) return null;
    return { text };
  }

  vote() {}

  // ---------- what may be seen ----------

  /** People who left, but whose name is still needed next to what they wrote. */
  mentions(id) {
    return ['vote', 'unveil', 'plates'].includes(this.table.phase) && (id in this.sheets || id in this.votes);
  }

  /** The question, for everybody. */
  asked() { return this.read(this.card)?.w ?? null; }

  /** What is on the table while people vote: never who wrote it. */
  laid() { return {}; }

  /** What has just been unveiled. */
  unveiled() { return {}; }

  common() {
    const { phase } = this.table;
    const v = { round: this.round, rounds: this.rounds, ask: this.asked() };
    if (phase === 'vote') v.laid = this.laid();
    if (phase === 'unveil') v.unveil = { index: this.at, total: this.steps(), ...this.unveiled() };
    if (phase === 'scores' || phase === 'final') v.deltas = this.deltas;
    return v;
  }

  /** What this player wrote, or has to know to write. */
  mine(id) { return { text: this.sheets[id]?.text ?? '' }; }

  /** What this player may vote for, and has voted. */
  ballot(id) { return { vote: this.votes[id] ?? null }; }

  view(id) {
    const v = this.common();
    if (!this.here(id)) return v;
    if (this.table.phase === 'write') v.sheet = { max: this.constructor.max, ...this.mine(id) };
    if (this.table.phase === 'vote') v.ballot = this.ballot(id);
    return v;
  }

  tvView() { return this.common(); }
}
