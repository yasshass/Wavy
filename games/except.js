// What the games "everybody knows except one" share: one player, the seeker, turns their back;
// everybody else sees the secret, on their phone or on the TV, and helps without saying it. The
// order is the same with a TV and without. A game only says what the secret is, how the others
// help and how the seeker answers.
//
//   back > hunt > caught > back > … > scores > back > … > final
import { Game, same } from './game.js';

export { same };
/** Seconds between two hunts, and how much of the time a hunt really takes: for the estimate only. */
const OVERHEAD = 35;
const USED = 0.8;
const HELPED = 1;
const CROWN = 1;

export class Except extends Game {
  /** What finding it is worth, with the first try, the second… There are as many tries. */
  static found = [3, 2];

  static options = {
    rounds: { value: 1, from: [1, 2, 3] },
    seconds: { value: 90, from: [60, 90, 120] },
  };

  static lengths = [1, 2, 3].flatMap((rounds) => [60, 90, 120].map((seconds) => ({ rounds, seconds })));

  static twists = ['barred', 'kar'];

  /** About how long the game takes, in minutes. */
  static minutes({ rounds, seconds }, players) {
    return Math.round(rounds * players * (seconds * USED + OVERHEAD) / 60);
  }

  static kept = [...super.kept, 'rounds', 'order', 'queue', 'seeker', 'time', 'tries', 'guesses', 'found', 'crown'];

  constructor(table) {
    super(table);
    this.rounds = this.settings.rounds;
    this.order = []; // everybody
    this.queue = []; // those who still have to search in this round
    this.seeker = null;
    this.time = this.settings.seconds; // of this hunt: a card can make it longer or shorter
    this.clear();
  }

  /** Before each hunt. */
  clear() {
    this.card = null;
    this.tries = 0; // how many were missed
    this.guesses = []; // what the seeker said, as everybody may read it: { text, … }
    this.found = false;
    this.crown = null; // who helped the most, or made the seeker laugh
  }

  // ---------- flow ----------

  start() {
    const { table } = this;
    for (const p of table.present()) p.playing = true;
    this.deck = this.fill();
    this.order = table.shuffle(table.present().map((p) => p.id));
    this.startRound();
  }

  startRound() {
    this.round++;
    this.deltas = {};
    this.queue = [...this.order];
    this.nextHunt();
  }

  /** People who arrived, or came back, play from the next hunt on. */
  admit() {
    for (const p of this.table.present()) {
      if (p.playing) continue;
      p.playing = true;
      if (this.order.includes(p.id)) continue;
      this.order.push(p.id);
      this.queue.push(p.id);
    }
  }

  nextHunt() {
    this.clear();
    this.seeker = null;
    this.admit();
    while (this.queue.length && !this.here(this.queue[0])) this.queue.shift();
    if (!this.queue.length) return this.table.enter(this.round >= this.rounds ? 'final' : 'scores');
    this.seeker = this.queue.shift();
    this.table.enter('back');
  }

  /** Nobody has to find a secret they wrote, nor one that needs more people than are left. */
  choose(deck) {
    return deck.findLastIndex((card) => card.by !== this.seeker && this.suits(this.read(card)));
  }

  hunt() {
    this.card = this.draw();
    this.deal();
    this.time = this.table.secondsFor(this.seeker, this.settings.seconds);
    this.table.enter('hunt', this.time);
  }

  /** Whatever else a hunt needs, once its secret is known. */
  deal() {}

  /** The seeker said something wrong. */
  missed() {
    if (++this.tries >= this.constructor.found.length) this.table.enter('caught'); else this.again();
  }

  /** After the first mistake, the others can help once more. */
  again() {}

  catch() {
    this.found = true;
    if (this.table.phase === 'hunt') this.table.enter('caught');
  }

  /** Points of this hunt: player -> n */
  gains() {
    const out = {};
    const give = (id, n) => { if (n) out[id] = (out[id] ?? 0) + n; };
    if (this.found) {
      // Found after the last miss was accepted by the others: it counts for the try it was.
      const { found } = this.constructor;
      give(this.seeker, found[Math.max(0, this.guesses.length - 1)] ?? found.at(-1));
      for (const id of this.helped()) give(id, HELPED);
    } else give(this.seeker, this.consolation());
    if (this.crown) give(this.crown, CROWN);
    return out;
  }

  /** Those who helped the seeker to find it. */
  helped() { return []; }

  /** For a seeker who was very close. */
  consolation() { return 0; }

  leave() {
    for (const [id, n] of Object.entries(this.gains())) {
      this.deltas[id] = (this.deltas[id] ?? 0) + n;
      this.table.score(id, (this.table.players.get(id)?.score ?? 0) + n);
    }
    this.nextHunt();
  }

  // ---------- what the table asks ----------

  waiting() {
    return this.table.phase === 'back' || this.table.phase === 'hunt';
  }

  isDone(id) {
    return !this.waiting() || id !== this.seeker;
  }

  /** The time is up, or the player who had to search is gone or asleep. */
  close() {
    if (this.table.phase === 'back') this.nextHunt(); else this.table.enter('caught');
  }

  /** Nobody helps a seeker who went home. */
  gone(id) {
    if (id === this.seeker && this.waiting()) this.nextHunt();
  }

  next() {
    const { phase } = this.table;
    if (phase === 'caught') this.leave();
    else if (phase === 'scores') this.startRound();
    else if (phase === 'final') this.table.over();
  }

  mentions(id) {
    return ['hunt', 'caught'].includes(this.table.phase) && (id === this.seeker || id === this.crown);
  }

  helpers() {
    return this.table.present().filter((p) => p.playing && p.id !== this.seeker).map((p) => p.id);
  }

  role(id) {
    if (id === this.seeker) return 'seeker';
    return this.here(id) ? 'helper' : 'late';
  }

  // ---------- taps ----------

  act(id, m) {
    if (m.t !== 'play' || !this.here(id)) return;
    const { phase } = this.table;
    const role = this.role(id);
    if (phase === 'back' && role === 'seeker' && m.do === 'go') this.hunt();
    else if (phase === 'hunt') this.tap(id, role, m);
    else if (phase === 'caught') {
      if (m.do === 'crown' && role === 'seeker' && this.role(m.id) === 'helper') this.crown = m.id;
      else if (m.do === 'accept' && role === 'helper') this.accept(m);
      else if (m.do === 'go' && (role === 'seeker' || id === this.table.hostId)) this.leave();
    }
  }

  /** During the hunt. */
  tap(id, role, m) {
    if (role !== 'seeker') return;
    if (m.do === 'guess') this.guess(m);
    if (m.do === 'give') this.table.enter('caught');
  }

  guess() {}

  /** "But that is the same thing!": the others can be kinder than the server. */
  accept() {}

  // ---------- what may be seen ----------

  /** The secret, as the others read it. */
  secret() { return this.read(this.card).w; }

  common() {
    const { phase } = this.table;
    const v = { round: this.round, rounds: this.rounds, seeker: this.seeker, seconds: phase === 'hunt' ? this.time : this.settings.seconds };
    if (phase === 'back') v.toGo = this.queue.filter((id) => this.here(id)).length;
    if (phase === 'hunt' || phase === 'caught') Object.assign(v, { tries: this.tries, more: this.constructor.found.length - this.tries, guesses: this.guesses }, this.shown());
    if (phase === 'caught') Object.assign(v, { secret: this.secret(), found: this.found, crown: this.crown, gains: this.gains() });
    if (phase === 'scores' || phase === 'final') v.deltas = this.deltas;
    return v;
  }

  /** What everybody may see of this hunt, the seeker too: never the secret. */
  shown() { return {}; }

  /** What only this player needs. */
  mine() { return {}; }

  view(id) {
    const v = this.common();
    v.role = this.role(id);
    if (this.table.phase !== 'hunt' || v.role === 'late') return v;
    if (v.role === 'helper') v.secret = this.secret();
    return { ...v, ...this.mine(id, v.role) };
  }

  /** The TV shows it behind the back of the seeker. */
  tvView() {
    const v = this.common();
    if (this.table.phase === 'hunt') v.secret = this.secret();
    return v;
  }
}

/** The games where the others write their help, one short text at a time. */
export class Hints extends Except {
  static max = 24; // letters

  static kept = [...super.kept, 'hints', 'may', 'refused'];

  clear() {
    super.clear();
    this.hints = []; // { by, text, … }
    this.may = 1; // how many each of the others can give
    this.refused = {}; // player -> why their last one was not taken
  }

  /** A small table needs more than one word from each. */
  deal() {
    this.may = this.helpers().length > 3 ? 1 : 2;
  }

  again() { this.may++; }

  given(id) { return this.hints.filter((x) => x.by === id).length; }

  isDone(id) {
    return super.isDone(id) && (this.table.phase !== 'hunt' || this.given(id) >= this.may);
  }

  helped() { return this.helpers().filter((id) => this.given(id)); }

  mentions(id) {
    return super.mentions(id) || (['hunt', 'caught'].includes(this.table.phase) && this.hints.some((x) => x.by === id));
  }

  shown() { return { hints: this.hints, may: this.may }; }

  mine(id, role) {
    return role === 'helper' ? { max: this.constructor.max, refused: this.refused[id] ?? null } : {};
  }
}
