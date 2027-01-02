// ليلة الذيب: one night, one discussion, one vote. Everybody gets a character in secret, and three
// cards sleep under the carpet. During the night the narrator calls the characters one after the
// other; some look at cards, some move them, so that nobody is sure any more of being who they were.
// In the morning the whole neighbourhood talks, lies, and chooses who will spend the night outside.
//
// The narrator is the app: nobody has to sit out, and nobody closes their eyes. At every call, each
// phone shows the same screen and everybody taps: whoever is called does their job, and the others
// throw a pillow in their dreams. Somebody who watches the room learns nothing.
//
//   deal > night > night > … > day > judge > dawn > deal > … > final
import { Dare } from './dare.js';
import { at } from './game.js';

export const RUG = 3; // cards under the carpet
/** team: who they win with. call: what they do when the narrator calls them, or nothing at all. */
export const ROLES = {
  wolf: { team: 'pack', call: 'info' },
  cousin: { team: 'pack', call: 'info' },
  twin: { team: 'town', call: 'info', cards: 2 },
  seer: { team: 'town', call: 'act' },
  snatch: { team: 'town', call: 'act' },
  blend: { team: 'town', call: 'act' },
  walk: { team: 'town', call: 'act' },
  owl: { team: 'town', call: 'info' },
  hunter: { team: 'town' },
  clown: { team: 'clown' },
  plain: { team: 'town' },
};
/** In this order they are called, and in the other one they join the game as the table grows. */
const CALLS = ['wolf', 'cousin', 'twin', 'seer', 'snatch', 'blend', 'walk', 'owl'];
const JOIN = ['seer', 'snatch', 'blend', 'owl', 'walk', 'cousin', 'hunter', 'clown', 'twin'];
const THREE_WOLVES = 9; // from so many players on

const LOOK = 40; // seconds to look at one's card
const VOTE = 30;
const LATE_MS = 300; // for a tap made in time
const PILLOWS = 2; // in one call
const TOWN = 2;
const PACK = 3;
const CLOWN = 4;
const SHARP = 1; // for whoever voted for a wolf, or said there was none

/** The characters of a game: one for each player, and three more. */
export function castFor(players, chosen = JOIN) {
  const all = players + RUG;
  const out = Array(players >= THREE_WOLVES ? 3 : 2).fill('wolf');
  for (const k of JOIN) {
    const many = ROLES[k].cards ?? 1;
    // There is always room for somebody ordinary: it is what everybody claims to be.
    if (chosen.includes(k) && out.length + many < all) out.push(...Array(many).fill(k));
  }
  while (out.length < all) out.push('plain');
  return out;
}

export class Dhib extends Dare {
  static key = 'dhib';

  static light = false;

  static options = {
    rounds: { value: 2, from: [1, 2, 3, 5] },
    talk: { value: 3, from: [2, 3, 4, 5, 6] }, // minutes
    timer: { value: 'slow', from: ['slow', 'fast'] },
    cast: { value: JOIN, from: JOIN, many: true },
  };

  static timers = { slow: { fall: 8, info: 9, act: 13 }, fast: { fall: 6, info: 7, act: 9 } };

  static lengths = [1, 2, 3, 5].map((rounds) => ({ rounds }));

  static gap({ rounds }) { return 0.65 * rounds ** 0.34; }

  static minutes({ rounds, talk, timer, cast }, players) {
    const night = this.night(castFor(Math.max(3, players), cast)).reduce((s, k) => s + this.timers[timer][ROLES[k]?.call ?? 'fall'], 0);
    return Math.max(2, Math.round(rounds * (talk * 0.85 + 1.4 + night / 60)));
  }

  /** The calls of a night. Those whose card is under the carpet are called too: nobody must know. */
  static night(cast) { return ['fall', ...CALLS.filter((k) => cast.includes(k))]; }

  static kept = [...super.kept, 'seats', 'cast', 'dealt', 'cards', 'rug', 'ready', 'calls', 'at', 'notes', 'acted', 'threw', 'hits', 'claims', 'hurry', 'votes', 'end', 'again'];

  constructor(table) {
    super(table);
    this.again = false; // dealt once more, because somebody left
    this.clear();
  }

  clear() {
    Object.assign(this, {
      seats: [], cast: [],
      dealt: {}, // player -> the character they got
      cards: {}, // player -> the one in front of them now
      rug: [], // and those under the carpet
      ready: [],
      calls: [], at: 0,
      notes: [], // what everybody learnt or did: { by, k, … }
      acted: [], // those who have done their job in this call
      threw: {}, // player -> at whom, in this call
      hits: {}, // player -> pillows received in the night
      claims: {}, // player -> who they say they are
      hurry: [], // those who want to vote
      votes: {}, // player -> somebody, or 'none'
      end: null, // { why, out, shot, winners }
    });
  }

  // ---------- flow ----------

  start() { this.startRound(); }

  startRound() {
    const { table } = this;
    this.round++;
    this.clear();
    this.deltas = {};
    this.admit();
    this.seats = this.people();
    this.cast = castFor(this.seats.length, this.settings.cast);
    const pile = table.shuffle([...this.cast]);
    for (const id of this.seats) this.dealt[id] = pile.pop();
    this.cards = { ...this.dealt };
    this.rug = pile;
    this.calls = Dhib.night(this.cast);
    table.enter('deal', LOOK);
  }

  get call() { return this.calls[this.at]; }

  /** Those who were dealt this character. */
  who(k) { return this.seats.filter((id) => this.dealt[id] === k); }

  /** The next call, or the morning. */
  enterCall(n) {
    this.at = n;
    this.acted = [];
    this.threw = {};
    if (n >= this.calls.length) return this.table.enter('day', this.settings.talk * 60);
    const k = this.call;
    const them = this.who(k);
    if (k === 'wolf' && them.length > 1) for (const by of them) this.notes.push({ by, k: 'pack', ids: them.filter((x) => x !== by) });
    if (k === 'cousin') for (const by of them) this.notes.push({ by, k: 'wolves', ids: this.who('wolf') });
    if (k === 'twin') for (const by of them) this.notes.push({ by, k: 'twin', ids: them.filter((x) => x !== by) });
    if (k === 'owl') for (const by of them) this.notes.push({ by, k: 'now', role: this.cards[by] });
    this.table.enter('night', this.seconds(ROLES[k]?.call ?? 'fall'));
  }

  /** What this player has to do in this call: act, read, or sleep. A wolf alone may look under the carpet. */
  job(id) {
    if (this.dealt[id] !== this.call) return null;
    return this.call === 'wolf' && this.who('wolf').length === 1 ? 'act' : ROLES[this.call].call;
  }

  get wakeAt() {
    const { phase, deadline } = this.table;
    return phase === 'night' && deadline ? deadline + LATE_MS : null;
  }

  wake() { this.close(); }

  waiting() { return ['deal', 'night', 'day', 'judge'].includes(this.table.phase); }

  /** In the night nobody is ever "done": the room must not see who was faster. */
  isDone(id) {
    const { phase } = this.table;
    if (!this.seats.includes(id)) return true;
    if (phase === 'deal') return this.ready.includes(id);
    if (phase === 'day') return this.hurry.includes(id);
    return phase === 'judge' ? id in this.votes : phase !== 'night';
  }

  close() {
    const { phase } = this.table;
    if (phase === 'deal') return this.enterCall(0);
    if (phase === 'night') {
      // Somebody who walks in their sleep always takes a card.
      if (this.call === 'walk') for (const id of this.who('walk')) if (!this.acted.includes(id)) this.walk(id, Math.floor(this.table.rng() * RUG));
      return this.enterCall(this.at + 1);
    }
    if (phase === 'day') this.table.enter('judge', VOTE);
    else if (phase === 'judge') this.verdict();
  }

  next() {
    if (this.table.phase !== 'dawn') return super.next();
    this.again = false;
    if (this.round >= this.rounds) this.table.enter('final'); else this.startRound();
  }

  /** How many have to be in a hurry for the vote to begin. */
  get need() { return Math.floor(this.seats.length / 2) + 1; }

  // ---------- the vote ----------

  /** Who spends the night outside: those with the most votes, two at least, and more than "nobody". */
  counted() {
    const n = (who) => Object.values(this.votes).filter((x) => x === who).length;
    const most = Math.max(0, ...this.seats.map(n));
    return most > 1 && most > n('none') ? this.seats.filter((id) => n(id) === most) : [];
  }

  verdict() {
    const out = this.counted();
    // The hunter does not go alone.
    const shot = [];
    for (const id of out) {
      const prey = this.cards[id] === 'hunter' ? this.votes[id] : null;
      if (this.seats.includes(prey) && !out.includes(prey) && !shot.includes(prey)) shot.push(prey);
    }
    const gone = [...out, ...shot];
    const team = (id) => ROLES[this.cards[id]].team;
    const wolves = this.seats.filter((id) => this.cards[id] === 'wolf');
    const clowns = gone.filter((id) => this.cards[id] === 'clown');
    const caught = gone.some((id) => this.cards[id] === 'wolf');
    const town = caught || (!wolves.length && !gone.length);
    // The cousin wins alone when the neighbourhood puts somebody innocent outside for nothing.
    const pack = !caught && !clowns.length && (wolves.length > 0 || gone.some((id) => team(id) !== 'pack'));
    const winners = this.seats.filter((id) => (team(id) === 'town' && town) || (team(id) === 'pack' && pack) || clowns.includes(id));
    const why = caught ? 'caught' : clowns.length ? 'clown' : wolves.length ? 'free' : gone.length ? 'wrong' : 'peace';
    for (const id of winners) this.give(id, { town: TOWN, pack: PACK, clown: CLOWN }[team(id)]);
    for (const id of this.seats) {
      if (team(id) === 'pack') continue;
      const vote = this.votes[id];
      if (wolves.length ? wolves.includes(vote) : vote === 'none') this.give(id, SHARP);
    }
    this.end = { why, out, shot, winners };
    this.table.enter('dawn');
  }

  // ---------- people ----------

  /** Without somebody's card the night makes no sense any more: deal again. In the day, go on. */
  gone(id) {
    if (!this.seats.includes(id) || !this.waiting()) return;
    const { phase } = this.table;
    if (phase === 'deal' || phase === 'night') {
      if (this.people().length < 3) return this.table.enter('final');
      this.round--;
      this.again = true;
      return this.startRound();
    }
    const wolf = this.cards[id] === 'wolf';
    this.seats = this.seats.filter((x) => x !== id);
    for (const list of ['ready', 'hurry']) this[list] = this[list].filter((x) => x !== id);
    delete this.votes[id];
    delete this.claims[id];
    for (const [k, who] of Object.entries(this.votes)) if (who === id) delete this.votes[k];
    if (!wolf || this.seats.some((x) => this.cards[x] === 'wolf')) return;
    const winners = this.seats.filter((x) => ROLES[this.cards[x]].team === 'town');
    for (const x of winners) this.give(x, TOWN);
    this.end = { why: 'fled', out: [], shot: [], winners, fled: id };
    this.table.enter('dawn');
  }

  mentions(id) {
    return this.table.phase === 'dawn' && id in this.dealt;
  }

  // ---------- taps ----------

  act(id, m) {
    if (m.t !== 'play' || !this.seats.includes(id) || !this.here(id)) return;
    const { phase } = this.table;
    if (phase === 'deal' && m.do === 'seen' && !this.ready.includes(id)) this.ready.push(id);
    if (phase === 'night') this.actNight(id, m);
    if (phase === 'day') {
      if (m.do === 'claim' && Object.hasOwn(ROLES, m.role) && this.cast.includes(m.role)) this.claims[id] = m.role;
      if (m.do === 'unclaim') delete this.claims[id];
      if (m.do === 'hurry') {
        this.hurry = this.hurry.includes(id) ? this.hurry.filter((x) => x !== id) : [...this.hurry, id];
        if (this.hurry.length >= this.need) this.close();
      }
    }
    if (phase === 'judge' && m.do === 'vote' && (m.id === 'none' || (m.id !== id && this.seats.includes(m.id)))) this.votes[id] = m.id;
  }

  actNight(id, m) {
    const other = m.id !== id && this.seats.includes(m.id);
    if (this.job(id) !== 'act') {
      if (m.do !== 'pillow' || !other || (this.threw[id]?.length ?? 0) >= PILLOWS) return;
      (this.threw[id] ??= []).push(m.id);
      this.hits[m.id] = (this.hits[m.id] ?? 0) + 1;
      return;
    }
    if (this.acted.includes(id)) return;
    const card = m.do === 'rug' ? at(this.rug, m.i) : undefined;
    const mine = this.notes.filter((x) => x.by === id);
    const done = (note) => { this.notes.push({ by: id, ...note }); this.acted.push(id); };
    if (this.call === 'wolf' && card) done({ k: 'rug', i: [m.i], roles: [card] });
    if (this.call === 'seer') {
      const first = mine.find((x) => x.k === 'rug');
      if (m.do === 'pick' && other && !first) done({ k: 'seen', id: m.id, role: this.cards[m.id] });
      // One player, or two cards from under the carpet.
      if (card && !first) this.notes.push({ by: id, k: 'rug', i: [m.i], roles: [card] });
      if (card && first && !first.i.includes(m.i)) { first.i.push(m.i); first.roles.push(card); this.acted.push(id); }
    }
    if (this.call === 'snatch' && m.do === 'pick' && other) {
      this.swap(id, m.id);
      done({ k: 'got', id: m.id, role: this.cards[id] });
    }
    if (this.call === 'blend' && m.do === 'pick' && other) {
      const one = this.threw[id]?.[0];
      if (!one) this.threw[id] = [m.id];
      else if (one === m.id) delete this.threw[id];
      else { this.swap(one, m.id); done({ k: 'mixed', ids: [one, m.id] }); }
    }
    if (this.call === 'walk' && card) this.walk(id, m.i);
  }

  swap(a, b) { [this.cards[a], this.cards[b]] = [this.cards[b], this.cards[a]]; }

  walk(id, i) {
    [this.cards[id], this.rug[i]] = [this.rug[i], this.cards[id]];
    this.notes.push({ by: id, k: 'walked', i, role: this.cards[id] });
    this.acted.push(id);
  }

  // ---------- what may be seen ----------

  common() {
    const { phase } = this.table;
    const v = { round: this.round, rounds: this.rounds };
    if (phase === 'scores' || phase === 'final') return { ...v, deltas: this.deltas };
    Object.assign(v, { seats: this.seats, cast: this.cast });
    if (phase === 'deal') v.again = this.again;
    if (phase === 'night') Object.assign(v, { call: this.call, at: this.at, calls: this.calls });
    if (phase === 'day') Object.assign(v, { claims: this.claims, hurry: this.hurry.length, need: this.need });
    if (phase === 'judge') v.claims = this.claims;
    if (phase === 'dawn') {
      const { dealt, cards, rug, notes, votes, hits, claims, end, deltas } = this;
      Object.assign(v, { dealt, now: cards, rug, notes, votes, hits, claims, end, deltas });
    }
    return v;
  }

  view(id) {
    const v = this.common();
    const { phase } = this.table;
    if (phase === 'scores' || phase === 'final') return v;
    v.role = this.seats.includes(id) ? 'in' : 'late';
    if (v.role === 'late' || phase === 'dawn') return v;
    v.card = this.dealt[id];
    // Somebody who walked in their sleep does not know what they took.
    v.mine = this.notes.filter((x) => x.by === id).map((x) => (x.k === 'walked' ? { ...x, role: undefined } : x));
    if (phase === 'night') Object.assign(v, { job: this.job(id), acted: this.acted.includes(id), threw: this.threw[id] ?? [] });
    if (phase === 'day') v.wants = this.hurry.includes(id);
    if (phase === 'judge') v.vote = this.votes[id] ?? null;
    return v;
  }

  // ---------- after a restart ----------

  load(data) {
    super.load(data);
    // The phones are coming back: whoever is called must not miss their turn.
    if (this.table.phase === 'night') this.table.deadline = this.table.now() + 15_000;
  }
}
