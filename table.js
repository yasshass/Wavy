import { GAMES } from './games/index.js';
import { clean } from './text.js';
import { Menu } from './soiree/menu.js';
import { Evening } from './soiree/evening.js';

export const MAX_PLAYERS = 12;
export const HEADS = 12; // characters to choose from, drawn in public/art.js
export const MAX_NAME = 16;
export const MAX_TVS = 3;
export const MAX_OWN_EACH = 8; // cards one player can add to a game
const MAX_OWN = 150; // on the whole table, so that its sealed copy stays small

const FORMAT = 1; // grows when saved tables change shape
// A table whose phones all fell asleep can still be brought back this much later.
const MAX_AGE_MS = 7 * 24 * 3600_000;
// Grace given to a phone that sends its last move right at the buzzer.
const GRACE_MS = 1200;
// How long the host can be offline before someone else takes over.
export const HOST_TIMEOUT_MS = 25_000;

/** The people around the table, the game they picked and the TVs that show it. */
export class Table {
  constructor(code, { rng = Math.random, now = Date.now } = {}) {
    this.code = code;
    this.rng = rng;
    this.now = now;
    this.players = new Map(); // public id -> player
    this.hostId = null;
    this.nextId = 1;
    this.tvs = new Map(); // secret id of a TV -> is it connected?
    this.voices = new Set(); // the TVs that can play a recording, and have their sound on
    this.lang = 'ar'; // what the TV is written in
    this.phase = 'lobby'; // lobby, or a phase of the game
    this.step = 0; // grows on every phase change, so late taps are ignored
    this.deadline = null;
    this.mode = 'game'; // one game, or a whole soirée
    this.pick = 'mouja'; // the game chosen in the lobby, or being served
    this.settings = Object.fromEntries(Object.values(GAMES).map((G) => [G.key, G.defaults()]));
    this.game = null;
    this.menu = new Menu(this); // of the soirée
    this.evening = null; // the soirée being played, between its games too
    this.own = []; // cards written by the players: { n, by, game, a, b }
    this.nextOwn = 1;
    this.used = {}; // game -> the numbers of its built-in cards this table has already seen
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

  /** What the table is busy with: a game, or the soirée between two games. */
  get busy() {
    return this.game ?? this.evening;
  }

  get tvOn() {
    return [...this.tvs.values()].some(Boolean);
  }

  freeHead() {
    const used = new Set(this.present().map((p) => p.head));
    const free = Array.from({ length: HEADS }, (_, i) => i).filter((i) => !used.has(i));
    return free[Math.floor(this.rng() * free.length)] ?? 0;
  }

  /** Adds a player, or brings back the one who already had this secret id. */
  join(sid, rawName) {
    const known = this.bySid(sid);
    if (known) {
      if (known.left) {
        if (this.present().length >= MAX_PLAYERS) return { error: 'full' };
        if (this.present().some((p) => p.head === known.head)) known.head = this.freeHead();
        known.left = false;
        this.satDown(known.id);
      }
      known.connected = true;
      this.hostId ??= known.id;
      this.game?.joined?.();
      return { player: known };
    }
    const name = clean(rawName, MAX_NAME);
    if (!name) return { error: 'name' };
    if (this.present().length >= MAX_PLAYERS) return { error: 'full' };

    const taken = new Set(this.present().map((p) => p.name.toLowerCase()));
    let unique = name;
    for (let n = 2; taken.has(unique.toLowerCase()); n++) unique = `${name} ${n}`;

    const player = {
      id: `p${this.nextId++}`, sid, name: unique, head: this.freeHead(),
      score: 0, connected: true, left: false, playing: false, lastSeen: this.now(),
    };
    this.players.set(player.id, player);
    this.hostId ??= player.id;
    this.satDown(player.id);
    this.game?.joined?.();
    return { player };
  }

  satDown(id) {
    this.menu.refresh();
    this.evening?.joined(id);
  }

  setHead(id, head) {
    if (this.phase !== 'lobby' || !Number.isInteger(head) || head < 0 || head >= HEADS) return;
    if (this.present().some((p) => p.head === head)) return;
    this.players.get(id).head = head;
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
    this.own = this.own.filter((o) => o.by !== id);
    if (this.phase === 'lobby') this.players.delete(id);
    if (this.hostId === id) this.passHost();
    this.menu.refresh();
    if (this.phase !== 'lobby' && this.present().length < 2) return this.giveUp();
    this.busy?.gone?.(id);
    this.advanceIfReady();
  }

  passHost() {
    const people = this.present();
    this.hostId = (people.find((p) => p.connected) ?? people[0])?.id ?? null;
  }

  // ---------- TVs ----------

  addTv(id) {
    if (!this.tvs.has(id) && this.tvs.size >= MAX_TVS) return false;
    this.tvs.set(id, true);
    return true;
  }

  // ---------- before the game ----------

  configure({ lang, ...patch }) {
    if (lang === 'ar' || lang === 'lt') this.lang = lang;
    if (this.phase === 'lobby') GAMES[this.pick].configure(this.settings[this.pick], patch);
  }

  /** The game everybody will play. */
  choose(game) {
    if (this.phase === 'lobby' && Object.hasOwn(GAMES, game ?? '')) this.pick = game;
  }

  /** One game or a whole soirée. */
  setMode(mode) {
    if (this.phase !== 'lobby' || (mode !== 'game' && mode !== 'soiree')) return;
    this.mode = mode;
    this.menu.refresh();
  }

  /** The host changes the menu: before the soirée, or between two games. */
  cook(m) {
    if (this.mode === 'soiree' && ['lobby', 'chef', 'dish', 'tally'].includes(this.phase)) this.menu.act(m);
  }

  /** A card of their own for a game; nobody else sees it until it comes out. */
  addOwn(id, rawA, rawB, game = this.pick) {
    if (this.phase !== 'lobby' || !Object.hasOwn(GAMES, game)) return;
    const card = GAMES[game].own(rawA, rawB);
    const there = this.ownOf(game);
    if (!card || this.own.length >= MAX_OWN) return;
    if (there.filter((o) => o.by === id).length >= MAX_OWN_EACH) return;
    if (there.some((o) => o.a === card.a && o.b === card.b)) return;
    this.own.push({ n: this.nextOwn++, by: id, game, ...card });
  }

  dropOwn(id, n) {
    if (this.phase === 'lobby') this.own = this.own.filter((o) => o.n !== n || o.by !== id);
  }

  // ---------- cards, for the games ----------

  ownOf(game) {
    return this.own.filter((o) => o.game === game);
  }

  /** A card the players wrote is played once. */
  spend(n) {
    this.own = this.own.filter((o) => o.n !== n);
  }

  /** The built-in cards of a game that this table has already seen. */
  usedBy(game) {
    return this.used[game] ??= new Set();
  }

  score(id, points) {
    const p = this.players.get(id);
    if (p) p.score = points;
  }

  // ---------- what a soirée changes in a game ----------

  /** The settings a game is played with. */
  rules(game) {
    const { now } = this.evening ?? {};
    return now?.game === game ? now.settings : this.settings[game];
  }

  /** Does this player hold this card of the chef? */
  holds(card, id) {
    return Boolean(this.evening?.holds(card, id));
  }

  /** The chef, if they hold this card. */
  holderOf(card) {
    const chef = this.evening?.now?.chef ?? null;
    return chef !== null && this.holds(card, chef) ? chef : null;
  }

  secondsFor(id, seconds) {
    return this.evening?.secondsFor(id, seconds) ?? seconds;
  }

  // ---------- flow ----------

  shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  enter(phase, seconds = null) {
    this.phase = phase;
    this.step++;
    this.deadline = seconds ? this.now() + seconds * 1000 : null;
  }

  /** How many people must be awake to begin. */
  get least() {
    return this.mode === 'soiree' ? 3 : GAMES[this.pick].minPlayers;
  }

  start() {
    if (this.phase !== 'lobby') return;
    if (this.present().filter((p) => p.connected).length < this.least) return;
    if (this.mode === 'game') return this.launch(this.pick);
    if (!this.menu.dishes.length) return;
    this.evening = new Evening(this);
    this.evening.begin();
  }

  launch(game) {
    for (const p of this.present()) p.score = 0;
    this.game = new GAMES[game](this);
    this.game.start();
  }

  act(id, m) {
    if (!this.busy) return;
    this.busy.act(id, m);
    this.advanceIfReady();
  }

  isDone(id) {
    if (this.game) return !this.players.get(id)?.playing || this.game.isDone(id);
    return !this.evening || this.evening.isDone(id);
  }

  advanceIfReady() {
    // Closing a phase can open one that nobody has anything to do in.
    for (let step = null; step !== this.step;) {
      step = this.step;
      if (this.busy?.waiting() && this.present().every((p) => this.isDone(p.id))) this.busy.close();
    }
  }

  /** Goes on without those who are still busy. */
  skip() {
    if (!this.busy?.waiting()) return;
    this.busy.close();
    this.advanceIfReady();
  }

  next() {
    this.busy?.next();
    this.advanceIfReady();
  }

  clearGame() {
    this.game = null;
    for (const p of this.players.values()) Object.assign(p, { score: 0, playing: false });
  }

  /** A game is over: back to the lobby, or on with the soirée. */
  over() {
    if (this.evening) this.evening.served(); else this.toLobby();
  }

  /** Nearly everybody has left. */
  giveUp() {
    if (!this.evening) this.toLobby();
    else if (this.phase !== 'end') this.evening.finish();
  }

  toLobby() {
    for (const p of [...this.players.values()]) {
      if (p.left) this.players.delete(p.id);
      else Object.assign(p, { score: 0, playing: false });
    }
    this.game = null;
    this.evening = null;
    this.enter('lobby');
    this.menu.refresh();
  }

  /** The host stops before the end. In a soirée: 'count' the points of this game as they
   *  are, 'void' them, or close the kitchen ('all'). */
  stop(how) {
    if (this.phase === 'lobby') return;
    if (!this.evening) return this.toLobby();
    if (how === 'all') return this.phase === 'end' ? this.toLobby() : this.evening.finish();
    if (this.game) this.evening.served(how === 'count');
    this.advanceIfReady();
  }

  /** When the game wants to be woken, if a second more or less matters to it. */
  get alarm() { return this.game?.wakeAt ?? null; }

  /** The server calls this at the time of the alarm. Returns true when it was time. */
  ring() {
    const { alarm } = this;
    if (alarm === null || this.now() < alarm) return false;
    this.game.wake();
    this.advanceIfReady();
    return true;
  }

  /** Called every second. Returns true when something changed. */
  tick() {
    const step = this.step;
    const host = this.hostId;
    const rang = this.ring();
    if (this.deadline && this.now() > this.deadline + GRACE_MS) this.skip();
    const h = this.players.get(this.hostId);
    if (h && !h.connected && this.now() - h.lastSeen > HOST_TIMEOUT_MS
        && this.present().some((p) => p.connected)) this.passHost();
    return rang || step !== this.step || host !== this.hostId;
  }

  // ---------- what may be seen ----------

  common() {
    return {
      code: this.code,
      host: this.hostId,
      mode: this.mode,
      pick: this.pick,
      phase: this.phase,
      step: this.step,
      settings: this.rules(this.pick),
      lang: this.lang,
      remaining: this.deadline ? Math.max(0, this.deadline - this.now()) : null,
      voice: this.voices.size > 0,
      players: [...this.players.values()].filter((p) => !p.left || this.busy?.mentions(p.id)).map((p) => ({
        id: p.id, name: p.name, head: p.head, score: p.score, left: p.left,
        connected: p.connected, playing: p.playing, done: this.isDone(p.id),
      })),
    };
  }

  /** What one phone is allowed to see. */
  view(id) {
    return {
      t: 'state',
      you: id,
      tv: this.tvOn,
      ...this.common(),
      ...this.evening?.common(),
      ...(this.game ? this.game.view(id) : { ...this.choices(id), ...this.evening?.view(id) }),
    };
  }

  /** What there is to choose before a game, or before and during a soirée. */
  choices(id) {
    const v = { games: Object.values(GAMES).map((G) => ({ key: G.key, min: G.minPlayers, light: Boolean(G.light), options: G.options ?? null })) };
    if (this.mode === 'soiree') v.menu = this.menu.view();
    if (this.phase !== 'lobby') return v;
    const own = {};
    for (const o of this.own) own[o.game] = (own[o.game] ?? 0) + 1;
    return {
      ...v,
      least: this.least,
      minutes: Math.max(1, GAMES[this.pick].minutes(this.settings[this.pick], this.present().length)),
      own,
      myOwn: this.own.filter((o) => o.by === id).map(({ n, game, a, b }) => ({ n, game, a, b })),
    };
  }

  /** What the whole room may see: never anybody's secret. */
  tvView() {
    return {
      t: 'table', ...this.common(), ...this.evening?.common(), ...this.game?.tvView(),
      ...(this.mode === 'soiree' && !this.game ? { menu: this.menu.view() } : {}),
    };
  }

  // ---------- after a restart ----------

  save() {
    return {
      v: FORMAT,
      at: this.now(),
      code: this.code,
      hostId: this.hostId,
      nextId: this.nextId,
      players: [...this.players.values()].map(({ connected, lastSeen, ...p }) => p),
      tvs: [...this.tvs.keys()],
      lang: this.lang,
      phase: this.phase,
      step: this.step,
      remaining: this.deadline ? Math.max(0, this.deadline - this.now()) : null,
      pick: this.pick,
      settings: this.settings,
      own: this.own,
      nextOwn: this.nextOwn,
      used: Object.fromEntries(Object.entries(this.used).map(([k, set]) => [k, [...set]])),
      game: this.game?.save() ?? null,
      mode: this.mode,
      menu: this.menu.save(),
      evening: this.evening?.save() ?? null,
    };
  }

  /** Is this something save() made, recent enough and in today's shape? */
  static accepts(data, now = Date.now()) {
    return data?.v === FORMAT && Boolean(GAMES[data.pick]) && now - data.at < MAX_AGE_MS;
  }

  static load(data, opts) {
    const table = new Table(data.code, opts);
    const now = table.now();
    for (const k of ['hostId', 'nextId', 'lang', 'phase', 'step', 'pick', 'own', 'nextOwn']) table[k] = data[k];
    for (const G of Object.values(GAMES)) G.configure(table.settings[G.key], data.settings[G.key] ?? {});
    for (const p of data.players) table.players.set(p.id, { ...p, connected: false, lastSeen: now });
    for (const id of data.tvs) table.tvs.set(id, false);
    // Tables saved when there was only one game did not say which game a card was for.
    for (const o of table.own) o.game ??= 'mouja';
    const used = Array.isArray(data.used) ? { mouja: data.used } : data.used;
    for (const [k, list] of Object.entries(used)) table.used[k] = new Set(list);
    // Everybody needs a moment to find their place again.
    // Whoever was writing gets a moment to find their words again. Against the clock, a restart is no gift.
    if (data.remaining !== null) table.deadline = now + Math.max(data.remaining, table.phase === 'turn' ? 5_000 : 30_000);
    // Tables saved before there were soirées know nothing about them.
    table.mode = data.mode ?? 'game';
    if (data.menu) table.menu.load(data.menu);
    if (data.evening) {
      table.evening = new Evening(table);
      table.evening.load(data.evening);
    }
    if (data.game) {
      table.game = new GAMES[data.pick](table);
      table.game.load(data.game);
    }
    return table;
  }
}
