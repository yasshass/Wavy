// ما تقولهاش!: make your team say a word without saying the words around it.
import { Turns, OVERHEAD, same, at } from './turns.js';
import { clean } from '../text.js';
import { FORBIDDEN } from '../words/mamnou3.js';

export class Mamnou3 extends Turns {
  static key = 'mamnou3';

  static minPlayers = 4;

  static inTeams = true;

  static cards = FORBIDDEN;

  static options = {
    rounds: { value: 1, from: [1, 2, 3] },
    seconds: { value: 60, from: [45, 60, 90] },
    minus: { value: false, from: [false, true] },
    teams: { value: 2, from: [2, 3, 4] },
  };

  static lengths = [1, 2, 3].flatMap((rounds) => [45, 60, 90].map((seconds) => ({ rounds, seconds })));

  static twists = ['for9a', 'barred', 'kar'];

  static gap({ rounds }, players) {
    return 0.67 * (rounds * players) ** 0.45;
  }

  /** Every team plays as often as the biggest one has players. */
  static minutes({ rounds, seconds, teams }, players) {
    const count = Math.max(2, Math.min(teams, Math.floor(players / 2)));
    return Math.round(rounds * count * Math.ceil(players / count) * (seconds + OVERHEAD) / 60);
  }

  /** b: the forbidden words, with commas between them. */
  static own(a, b) {
    const word = clean(a, 28);
    const no = String(b ?? '').split(/[,،؛;\n]/).map((x) => clean(x, 20)).filter(Boolean).slice(0, 5);
    return word && no.length ? { a: word, b: no.join('، ') } : null;
  }

  static fromOwn({ a, b }) {
    return { w: same(a), no: b.split('، ').map(same) };
  }

  tap(id, role, m) {
    if (role === 'rival' && m.do === 'buzz') {
      const { w, no } = this.read(this.card);
      // Which word slipped out: the one to guess, a forbidden one, or something too close to them.
      this.settle('buzz', id, { slip: at([w, ...no], m.w) ?? null });
    } else super.tap(id, role, m);
  }

  worth(e) {
    if (e.kind === 'buzz' && this.settings.minus) return { team: -1, who: {} };
    return super.worth(e);
  }

  show(role) {
    return role === 'actor' || role === 'rival' ? this.read(this.card) : null;
  }

  told(e, i) {
    return { ...super.told(e, i), ...(e.kind === 'buzz' ? { slip: e.slip } : {}) };
  }
}
