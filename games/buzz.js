// What the two games of the big button share: a question comes out little by little, whoever knows
// stops everybody and has five seconds to say it out loud. Their phone alone then shows the answer:
// they say themselves whether they were right. A wrong answer costs nothing but silence until the
// next question. The order is the same with a TV and without. A game only says what comes out
// and when, and what the answer is worth at that moment.
//
//   hands > ask > say > check > (ask > say > check >) told > hands > … > final
import { Game } from './game.js';

const HANDS = 3.5; // seconds to put a finger on the button
const SAY = 5;
const CHECK = 20;
/** After the first press, one that comes from a slower connection may still arrive… */
const WINDOW_MS = 200;
/** …and this is the most that a slow connection is forgiven. */
const LAG_MS = 250;
/** For a tap that was made in time. */
const LATE_MS = 300;
/** The question takes its breath after a wrong answer, and leaves the others some time. */
const BREATH_MS = 1200;
const LEFT_MS = 5000;
/** After a restart, before a question goes on. */
const BACK_MS = 5000;

export class Buzz extends Game {
  static light = true;

  static minPlayers = 2;

  static options = {
    questions: { value: 8, from: [3, 5, 8, 12, 16] },
    timer: { value: 'slow', from: ['slow', 'fast'] },
  };

  static lengths = [3, 5, 8, 12, 16].map((questions) => ({ questions }));

  static gap({ questions }) { return 0.6 * questions ** 0.12; }

  /** Seconds that a question takes, from the first word to the next question: for the estimate only. */
  static each = {};

  static minutes({ questions, timer }) {
    return Math.max(1, Math.round(questions * this.each[timer] / 60));
  }

  /** For whoever wrote a question that somebody could answer. */
  static thanks = 1;

  static kept = [...super.kept, 'rounds', 'spent', 'extra', 'out', 'buzzer', 'stake', 'photo', 'winner', 'against'];

  constructor(table) {
    super(table);
    this.rounds = this.settings.questions;
    this.clear();
  }

  /** Before each question. */
  clear() {
    this.card = null;
    this.spent = 0; // how much of the question has gone by when its clock last stopped, in ms
    this.since = 0; // when that clock started again
    this.heard = 0; // how much of it the phones have been told about
    this.extra = 0; // time given to the others after a wrong answer
    this.presses = []; // { id, at }: who pressed, and when, until the first is known
    this.closing = 0; // when it will be known
    this.out = []; // those who were wrong: silent until the next question
    this.buzzer = null; // who stopped everybody
    this.stake = 0; // what the answer was worth then
    this.photo = null; // who was nearly as fast, and how late
    this.winner = null;
    this.against = []; // those who say that the answer was not right
  }

  // ---------- what a game says about its question ----------

  /** How long it lasts, in whole ms. */
  base() { return 0; }

  /** When something new comes out or the value changes. */
  moments() { return []; }

  worth() { return 1; }

  /** What may be seen of it after so many ms. */
  shown() { return {}; }

  // ---------- its clock ----------

  total() { return this.base() + this.extra; }

  elapsed(now = this.table.now()) {
    const more = this.table.phase === 'ask' ? Math.max(0, now - this.since) : 0;
    return Math.min(this.total(), this.spent + more);
  }

  /** When the table must wake this game: a second is far too long here. */
  get wakeAt() {
    const { phase, deadline } = this.table;
    if (phase === 'hands') return deadline;
    if (phase === 'say' || phase === 'check') return deadline + LATE_MS;
    if (phase !== 'ask') return null;
    if (this.presses.length) return this.closing;
    const next = this.moments().find((ms) => ms > this.heard) ?? this.total() + LATE_MS;
    return this.since + next - this.spent;
  }

  /** Something may have come out, or it is time to go on. */
  wake() {
    this.heard = this.elapsed();
    if (this.table.phase !== 'ask' || this.presses.length || this.elapsed() >= this.total()) this.close();
  }

  // ---------- flow ----------

  start() {
    this.deck = this.fill();
    this.startRound();
  }

  /** Whoever arrives plays at once: there is nothing to catch up with. */
  admit() {
    for (const p of this.table.present()) p.playing = true;
  }

  joined() {
    if (this.table.phase !== 'final') this.admit();
  }

  startRound() {
    this.round++;
    this.deltas = {};
    this.clear();
    this.admit();
    this.card = this.draw();
    this.table.enter('hands', HANDS);
  }

  ask(pause = 0) {
    this.presses = [];
    this.heard = this.spent;
    this.since = this.table.now() + pause;
    this.table.enter('ask', (pause + this.total() - this.spent) / 1000);
  }

  /** The first to press, once the presses have had the time to arrive. */
  freeze() {
    const [first, ...others] = this.presses.sort((a, b) => a.at - b.at);
    this.presses = [];
    this.spent = this.elapsed(first.at);
    this.buzzer = first.id;
    this.stake = this.worth(this.spent);
    this.photo = others.length ? { id: others[0].id, ms: others[0].at - first.at } : null;
    this.table.enter('say', SAY);
  }

  /** The others may still know it. */
  goOn() {
    this.buzzer = null;
    this.photo = null;
    if (!this.table.present().some((p) => this.may(p.id))) return this.table.enter('told');
    this.extra = Math.max(this.extra, this.spent + LEFT_MS - this.base());
    this.ask(BREATH_MS);
  }

  judge(ok) {
    if (!ok) { this.out.push(this.buzzer); return this.goOn(); }
    this.winner = this.buzzer;
    this.table.enter('told');
  }

  /** How many must say no before an answer does not count: more than half of the others. */
  needs() {
    const others = this.table.present().filter((p) => p.playing && p.id !== this.winner).length;
    return Math.floor(others / 2) + 1;
  }

  refused() {
    return this.against.filter((id) => this.here(id)).length >= this.needs();
  }

  /** Points of this question: player -> n */
  gains() {
    if (!this.winner || this.refused()) return {};
    const by = this.author();
    return { [this.winner]: this.stake, ...(by && this.here(by) ? { [by]: this.constructor.thanks } : {}) };
  }

  leave() {
    this.deltas = this.gains();
    for (const [id, n] of Object.entries(this.deltas)) this.table.score(id, (this.table.players.get(id)?.score ?? 0) + n);
    if (this.round >= this.rounds) this.table.enter('final'); else this.startRound();
  }

  // ---------- what the table asks ----------

  waiting() {
    return ['hands', 'ask', 'say', 'check'].includes(this.table.phase);
  }

  /** Who wrote the question, if a player did. */
  author() { return (typeof this.card === 'object' && this.card?.by) || null; }

  /** May this player still answer? */
  may(id) {
    return this.here(id) && !this.out.includes(id) && id !== this.author();
  }

  isDone(id) {
    const { phase } = this.table;
    if (phase === 'hands') return false;
    if (phase === 'ask') return !this.may(id);
    return !this.waiting() || id !== this.buzzer;
  }

  /** The time is up, or nobody can answer any more. */
  close() {
    const { phase } = this.table;
    if (phase === 'hands') this.ask();
    else if (phase === 'ask') { if (this.presses.length) this.freeze(); else this.table.enter('told'); }
    else if (phase === 'say') this.table.enter('check', CHECK);
    else if (phase === 'check') this.judge(false);
  }

  next() {
    if (this.table.phase === 'told') this.leave();
    else if (this.table.phase === 'final') this.table.over();
  }

  gone(id) {
    this.presses = this.presses.filter((p) => p.id !== id);
    if (id === this.buzzer && ['say', 'check'].includes(this.table.phase)) this.goOn();
  }

  mentions(id) {
    return this.table.phase !== 'final' && (id === this.author() || id === this.buzzer || id === this.winner || id === this.photo?.id || this.out.includes(id));
  }

  // ---------- taps ----------

  /** lag: how long this phone's messages take to arrive, measured by the server. */
  press(id, lag) {
    if (!this.may(id) || this.presses.some((p) => p.id === id)) return;
    const now = this.table.now();
    if (!this.presses.length) this.closing = now + WINDOW_MS;
    this.presses.push({ id, at: now - Math.round(Math.min(LAG_MS, Math.max(0, lag || 0))) });
  }

  act(id, m) {
    if (m.t !== 'play' || !this.here(id)) return;
    const { phase } = this.table;
    if (phase === 'ask' && m.do === 'buzz') this.press(id, m.lag);
    else if (phase === 'say' && m.do === 'said' && id === this.buzzer) this.close();
    else if (phase === 'check' && m.do === 'judge' && id === this.buzzer) this.judge(m.ok === true);
    else if (phase === 'told') {
      if (m.do === 'no' && this.winner && id !== this.winner) {
        this.against = this.against.includes(id) ? this.against.filter((x) => x !== id) : [...this.against, id];
      } else if (m.do === 'go' && (id === this.winner || id === this.table.hostId)) this.leave();
    }
  }

  // ---------- what may be seen ----------

  answer() { return this.read(this.card).w; }

  common() {
    const { phase } = this.table;
    const v = { round: this.round, rounds: this.rounds };
    if (phase === 'final') return { ...v, deltas: this.deltas };
    const gone = phase === 'told' ? this.total() : this.elapsed();
    Object.assign(v, { ...this.topic(), by: this.author(), out: this.out, seconds: this.total() / 1000 });
    if (phase === 'hands') return v;
    // Whether the clock is still holding its breath: letters must not run ahead of it.
    if (phase === 'ask') v.pause = Math.max(0, this.since - this.table.now());
    Object.assign(v, this.shown(gone), { gone, worth: phase === 'ask' ? this.worth(gone) : this.stake });
    if (phase === 'say' || phase === 'check') Object.assign(v, { buzzer: this.buzzer, photo: this.photo });
    if (phase === 'told') {
      Object.assign(v, { answer: this.answer(), winner: this.winner, gains: this.gains(), against: this.against, needs: this.needs(), refused: this.refused() });
    }
    return v;
  }

  /** What is known before the question comes out. */
  topic() { return {}; }

  role(id) {
    if (!this.here(id)) return 'late';
    if (id === this.author()) return 'author';
    if (id === this.buzzer) return 'buzzer';
    return this.out.includes(id) ? 'out' : 'player';
  }

  view(id) {
    const v = this.common();
    if (this.table.phase === 'final') return v;
    v.role = this.role(id);
    if (this.table.phase === 'check' && id === this.buzzer) v.answer = this.answer();
    return v;
  }

  tvView() { return this.common(); }

  // ---------- after a restart ----------

  save() { return { ...super.save(), spent: this.elapsed() }; }

  load(data) {
    super.load(data);
    this.heard = this.spent;
    const { table } = this;
    const now = table.now();
    if (table.phase === 'ask') {
      this.since = now + BACK_MS;
      table.deadline = this.since + this.total() - this.spent;
    } else if (table.phase === 'hands' || table.phase === 'say') table.deadline = now + BACK_MS * 2;
  }
}
