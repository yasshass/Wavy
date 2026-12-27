import { SCALES } from './scales.js';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;
export const MAX_NAME = 16;
export const MAX_CLUE = 60;
export const COLORS = 12;

const ROUND_CHOICES = [1, 2, 3, 4, 5];
// Seconds to write an answer, and seconds per scale when guessing.
const TIMERS = { off: null, slow: { clue: 120, guess: 40 }, fast: { clue: 60, guess: 20 } };
// Grace given to a phone that sends its last move right at the buzzer.
const GRACE_MS = 1200;
// How long the host can be offline before someone else takes over.
export const HOST_TIMEOUT_MS = 25_000;

/** Points for a cursor, on a 0-100 scale. The zone is 25 wide: 2·3·4·3·2. */
export function pointsFor(target, value) {
  const d = Math.abs(target - value);
  if (d <= 2.5) return 4;
  if (d <= 7.5) return 3;
  if (d <= 12.5) return 2;
  return 0;
}

/** One tidy line: no control or direction characters, never cut inside an emoji. */
const clean = (text, max) =>
  [...String(text ?? '')
    .replace(/[\p{Cc}\p{Cf}]/gu, (c) => (c === '\u200d' || c === '\u200c' ? c : ' '))
    .replace(/\s+/g, ' ')
    .trim()]
    .slice(0, max)
    .join('')
    .trim();

export class Room {
  constructor(code, { rng = Math.random, now = Date.now } = {}) {
    this.code = code;
    this.rng = rng;
    this.now = now;
    this.players = new Map(); // public id -> player
    this.hostId = null;
    this.nextId = 1;
    this.settings = { rounds: 3, timer: 'off' };
    this.phase = 'lobby'; // lobby | clue | guess | reveal | scores | final
    this.step = 0; // grows on every phase change, so late taps are ignored
    this.round = 0;
    this.entries = [];
    this.revealIndex = 0;
    this.deltas = {};
    this.deadline = null;
    this.deck = [];
    this.touched = now();
  }

  // ---------- people ----------

  bySid(sid) {
    for (const p of this.players.values()) if (p.sid === sid) return p;
    return null;
  }

  present() {
    return [...this.players.values()].filter((p) => !p.left);
  }

  /** Adds a player, or brings back the one who already had this secret id. */
  join(sid, rawName) {
    const known = this.bySid(sid);
    if (known) {
      if (known.left) {
        if (this.present().length >= MAX_PLAYERS) return { error: 'full' };
        known.left = false;
      }
      known.connected = true;
      if (!this.hostId) this.hostId = known.id;
      return { player: known };
    }
    const name = clean(rawName, MAX_NAME);
    if (!name) return { error: 'name' };
    if (this.present().length >= MAX_PLAYERS) return { error: 'full' };

    const taken = new Set(this.present().map((p) => p.name.toLowerCase()));
    let unique = name;
    for (let n = 2; taken.has(unique.toLowerCase()); n++) unique = `${name} ${n}`;

    const used = new Set(this.present().map((p) => p.color));
    let color = 0;
    while (used.has(color)) color++;

    const player = {
      id: `p${this.nextId++}`, sid, name: unique, color,
      score: 0, connected: true, left: false, playing: false, lastSeen: this.now(),
    };
    this.players.set(player.id, player);
    this.hostId ??= player.id;
    return { player };
  }

  setConnected(id, connected) {
    const p = this.players.get(id);
    if (!p) return;
    p.connected = connected;
    p.lastSeen = this.now();
  }

  remove(id) {
    const p = this.players.get(id);
    if (!p || p.left) return;
    p.left = true;
    p.connected = false;
    p.playing = false;
    if (this.phase === 'lobby') this.players.delete(id);
    if (this.hostId === id) this.passHost();
    if (this.phase !== 'lobby' && this.present().length < 2) return this.toLobby();
    this.advanceIfReady();
  }

  passHost() {
    const people = this.present();
    this.hostId = (people.find((p) => p.connected) ?? people[0])?.id ?? null;
  }

  // ---------- flow ----------

  enter(phase) {
    this.phase = phase;
    this.step++;
    this.deadline = null;
  }

  configure({ rounds, timer }) {
    if (this.phase !== 'lobby') return;
    if (ROUND_CHOICES.includes(rounds)) this.settings.rounds = rounds;
    if (Object.hasOwn(TIMERS, timer ?? '')) this.settings.timer = timer;
  }

  start() {
    if (this.phase !== 'lobby') return;
    if (this.present().filter((p) => p.connected).length < MIN_PLAYERS) return;
    this.round = 0;
    for (const p of this.present()) p.score = 0;
    this.startRound();
  }

  draw() {
    if (!this.deck.length) this.deck = this.shuffle(SCALES.map((_, i) => i));
    return this.deck.pop();
  }

  shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  startRound() {
    this.round++;
    this.revealIndex = 0;
    this.deltas = {};
    this.entries = [];
    for (const p of this.players.values()) {
      p.playing = !p.left;
      if (!p.playing) continue;
      this.entries.push({
        author: p.id,
        scale: this.draw(),
        target: Math.round((8 + this.rng() * 84) * 10) / 10,
        clue: '',
        swapped: false,
        guesses: new Map(), // player id -> { value, locked }
      });
    }
    this.enter('clue');
    const t = TIMERS[this.settings.timer];
    if (t) this.deadline = this.now() + t.clue * 1000;
  }

  entryOf(id) {
    return this.entries.find((e) => e.author === id);
  }

  swap(id) {
    const e = this.entryOf(id);
    if (this.phase !== 'clue' || !e || e.swapped || e.clue) return;
    e.scale = this.draw();
    e.swapped = true;
  }

  setClue(id, text) {
    const e = this.entryOf(id);
    if (this.phase !== 'clue' || !e || !this.players.get(id).playing) return;
    e.clue = clean(text, MAX_CLUE);
    this.advanceIfReady();
  }

  setGuess(id, author, value, locked) {
    if (this.phase !== 'guess' || id === author) return;
    const e = this.entryOf(author);
    if (!e || !this.players.get(id)?.playing) return;
    if (typeof value !== 'number' || !Number.isFinite(value)) return;
    const before = e.guesses.get(id);
    e.guesses.set(id, {
      value: Math.round(Math.min(100, Math.max(0, value)) * 10) / 10,
      locked: Boolean(locked) || Boolean(before?.locked),
    });
    this.advanceIfReady();
  }

  /** Has this player finished what the current phase asks of them? */
  isDone(id) {
    const p = this.players.get(id);
    if (!p?.playing) return true;
    if (this.phase === 'clue') return Boolean(this.entryOf(id)?.clue);
    if (this.phase === 'guess') {
      return this.entries.every((e) => e.author === id || e.guesses.get(id)?.locked);
    }
    return true;
  }

  advanceIfReady() {
    if (this.phase !== 'clue' && this.phase !== 'guess') return;
    if (this.present().every((p) => this.isDone(p.id))) this.closePhase();
  }

  /** Ends writing or guessing with whatever has been sent so far. */
  closePhase() {
    if (this.phase === 'clue') {
      this.entries = this.shuffle(this.entries.filter((e) => e.clue));
      if (!this.entries.length) return this.finishRound();
      this.enter('guess');
      const t = TIMERS[this.settings.timer];
      const most = Math.max(...this.present().map(
        (p) => (p.playing ? this.entries.filter((e) => e.author !== p.id).length : 0)));
      if (t) this.deadline = this.now() + t.guess * most * 1000;
      this.advanceIfReady();
    } else if (this.phase === 'guess') {
      this.revealIndex = 0;
      this.enter('reveal');
    }
  }

  next() {
    if (this.phase === 'reveal') {
      if (this.revealIndex < this.entries.length - 1) {
        this.revealIndex++;
        this.step++;
      } else {
        this.finishRound();
      }
    } else if (this.phase === 'scores') {
      this.startRound();
    } else if (this.phase === 'final') {
      this.toLobby();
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
    for (const [id, d] of Object.entries(deltas)) this.players.get(id).score += d;
    this.deltas = deltas;
    this.enter(this.round >= this.settings.rounds ? 'final' : 'scores');
  }

  toLobby() {
    for (const p of [...this.players.values()]) {
      if (p.left) this.players.delete(p.id);
      else Object.assign(p, { score: 0, playing: false });
    }
    this.entries = [];
    this.deltas = {};
    this.round = 0;
    this.enter('lobby');
  }

  /** Called every second. Returns true when something changed. */
  tick() {
    const step = this.step;
    const host = this.hostId;
    if (this.deadline && this.now() > this.deadline + GRACE_MS) this.closePhase();
    const h = this.players.get(this.hostId);
    if (h && !h.connected && this.now() - h.lastSeen > HOST_TIMEOUT_MS
        && this.present().some((p) => p.connected)) this.passHost();
    return step !== this.step || host !== this.hostId;
  }

  // ---------- what one phone is allowed to see ----------

  view(id) {
    const card = (e) => ({ id: e.author, scale: SCALES[e.scale], clue: e.clue });
    const inReveal = this.phase === 'reveal';
    // People who left still need a name next to answers they already gave.
    const shown = [...this.players.values()].filter((p) => !p.left
      || (inReveal && this.entries.some((e) => e.author === p.id || e.guesses.has(p.id))));

    const v = {
      t: 'state',
      code: this.code,
      you: id,
      host: this.hostId,
      phase: this.phase,
      step: this.step,
      round: this.round,
      settings: this.settings,
      remaining: this.deadline ? Math.max(0, this.deadline - this.now()) : null,
      players: shown.map((p) => ({
        id: p.id, name: p.name, color: p.color, score: p.score, left: p.left,
        connected: p.connected, playing: p.playing, done: this.isDone(p.id),
      })),
    };

    const playing = Boolean(this.players.get(id)?.playing);
    if (this.phase === 'clue' && playing) {
      const e = this.entryOf(id);
      v.mine = { scale: SCALES[e.scale], target: e.target, clue: e.clue, canSwap: !e.swapped };
    }
    if (this.phase === 'guess' && playing) {
      v.cards = this.entries.filter((e) => e.author !== id)
        .map((e) => ({ ...card(e), ...(e.guesses.get(id) ?? { value: null, locked: false }) }));
    }
    if (inReveal) {
      const e = this.entries[this.revealIndex];
      v.reveal = {
        index: this.revealIndex, total: this.entries.length,
        ...card(e), target: e.target, ...this.result(e),
      };
    }
    if (this.phase === 'scores' || this.phase === 'final') v.deltas = this.deltas;
    return v;
  }
}
