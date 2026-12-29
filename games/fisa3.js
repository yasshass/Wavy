// فيسع فيسع: the same words in three passes, told, then in one word, then without a word.
import { Turns, OVERHEAD } from './turns.js';
import { WORDS, DARES } from '../words/fisa3.js';

const PASSES = ['say', 'one', 'mime'];

export class Fisa3 extends Turns {
  static key = 'fisa3';

  static minPlayers = 4;

  static inTeams = true;

  static cards = WORDS;

  static options = {
    words: { value: 20, from: [12, 20, 30, 40, 60] },
    passes: { value: PASSES, from: PASSES, many: true },
    seconds: { value: 45, from: [30, 45, 60] },
    teams: { value: 2, from: [2, 3, 4] },
  };

  static lengths = [12, 20, 30, 40, 60].map((words) => ({ words }));

  static twists = ['for9a'];

  static gap({ words, passes }) {
    return 1.4 * (words * passes.length / 36) ** 0.5;
  }

  static minutes({ words, passes, seconds }) {
    const playing = words * passes.length * 7; // about 7 seconds a word
    return Math.round((playing + playing / seconds * OVERHEAD) / 60);
  }

  static kept = [...super.kept, 'words', 'dare'];

  constructor(table) {
    super(table);
    this.rounds = this.settings.passes.length;
    this.words = []; // the words of the evening, the same in every pass
    this.dare = 0;
  }

  /** Chooses the words now: every pass plays the same ones. */
  fill() {
    const { words } = this.settings;
    this.words = super.fill().slice(-words);
    this.words.forEach((w) => this.seen(w));
    // The table has seen nearly everything: complete with words from other evenings.
    while (this.words.length < words) {
      const more = this.fresh().filter((n) => !this.words.includes(n)).slice(0, words - this.words.length);
      more.forEach((w) => this.seen(w));
      this.words.push(...more);
    }
    return [];
  }

  openRound() {
    this.deck = this.table.shuffle([...this.words]);
  }

  roundOver() {
    return !this.deck.length;
  }

  nextTurn() {
    this.dare = Math.floor(this.table.rng() * DARES.length);
    super.nextTurn();
  }

  begin() {
    this.table.shuffle(this.deck);
    super.begin();
  }

  draw() {
    return this.deck.pop();
  }

  settle(kind, by) {
    const { card } = this;
    // Passed before, found now: only the good news stays.
    this.log = this.log.filter((e) => JSON.stringify(e.card) !== JSON.stringify(card));
    super.settle(kind, by);
    if (this.card === null) this.endTurn(); // that was the last word of the pass
  }

  /** The word comes back once the others have been tried. */
  pass() {
    if (!this.deck.length) return;
    this.deck.unshift(this.card);
    this.settle('pass');
  }

  endTurn() {
    if (this.card !== null) this.deck.push(this.card);
    super.endTurn();
  }

  /** A word that was not found goes back with the others, so only its player may talk about it. */
  fix(e, m, actor) {
    if (!actor && e.kind !== 'ok') return;
    const before = e.kind === 'ok';
    super.fix(e, m);
    const same = (c) => JSON.stringify(c) === JSON.stringify(e.card);
    if (before && e.kind !== 'ok') this.deck.push(e.card);
    if (!before && e.kind === 'ok') this.deck = this.deck.filter((c) => !same(c));
  }

  show(role) {
    return role === 'actor' ? { w: this.read(this.card).w, last: !this.deck.length } : null;
  }

  told(e, i) {
    if (e.kind === 'ok') return super.told(e, i);
    return this.table.phase === 'turn' ? { i, kind: e.kind, by: null } : null;
  }

  common() {
    const pass = this.settings.passes[this.round - 1];
    return { ...super.common(), pass, toGo: this.deck.length + (this.card === null ? 0 : 1), ...(pass === 'mime' ? { dare: DARES[this.dare] } : {}) };
  }

  view(id) {
    const v = super.view(id);
    // The words that got away, for the one who saw them.
    if (this.table.phase === 'recap' && v.role === 'actor') {
      v.missed = this.log.map((e, i) => ({ i, kind: e.kind, by: null, text: this.read(e.card).w })).filter((e) => e.kind !== 'ok');
    }
    return v;
  }
}
