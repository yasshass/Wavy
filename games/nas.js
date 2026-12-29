// كيما الناس الكل: do not write what you like, write what everybody is going to write. The same
// answers gather on one plate, and the biggest plate feeds its guests.
import { Pen, TIMER, LEVEL } from './pen.js';
import { same, at } from './game.js';
import { sameAnswer } from './match.js';
import { plain } from '../public/plain.js';
import { ASKED } from '../words/nas.js';

const BIG = 3; // points for the biggest plate, and for any other with company
const SMALL = 1;
const FALL_MS = 420; // one head falling on its plate, on the TV

export class Nas extends Pen {
  static key = 'nas';

  static cards = ASKED;

  static max = 28;

  static options = { rounds: { value: 5, from: [2, 3, 5, 7, 10] }, timer: TIMER, level: LEVEL };

  static timers = { slow: { write: 45 }, fast: { write: 25 } };

  static lengths = [2, 3, 5, 7, 10].map((rounds) => ({ rounds }));

  static gap({ rounds }) { return 0.72 * rounds ** 0.35; }

  static minutes({ rounds }, players) {
    return Math.max(2, Math.round(rounds * (0.8 + 0.04 * players)));
  }

  static fromOwn({ a }) { return { w: same(a) }; }

  /** The answers that are the same, together: { by: ids, texts: { id: what they wrote } } */
  lay() {
    const plates = [];
    for (const [id, { text }] of Object.entries(this.sheets)) {
      const plate = plates.find((x) => Object.values(x.texts).some((other) => sameAnswer(other, text)));
      if (plate) { plate.by.push(id); plate.texts[id] = text; } else plates.push({ by: [id], texts: { [id]: text } });
    }
    return this.sorted(plates);
  }

  sorted(plates) { return plates.sort((a, b) => b.by.length - a.by.length); }

  open() { this.table.enter('plates'); }

  next() {
    if (this.table.phase === 'plates') this.finishRound(); else super.next();
  }

  /** "But it is the same thing!": the host joins two plates, or takes one apart. */
  act(id, m) {
    super.act(id, m);
    if (m.t !== 'play' || this.table.phase !== 'plates' || id !== this.table.hostId) return;
    const [a, b] = [at(this.items, m.a), at(this.items, m.b)];
    if (m.do === 'join' && a && b && a !== b) {
      a.by.push(...b.by);
      Object.assign(a.texts, b.texts);
      this.items = this.sorted(this.items.filter((x) => x !== b));
    }
    if (m.do === 'apart' && a) {
      const parts = [];
      for (const who of a.by) {
        const same = parts.find((x) => plain(Object.values(x.texts)[0]) === plain(a.texts[who]));
        if (same) { same.by.push(who); same.texts[who] = a.texts[who]; } else parts.push({ by: [who], texts: { [who]: a.texts[who] } });
      }
      if (parts.length > 1) this.items = this.sorted([...this.items.filter((x) => x !== a), ...parts]);
    }
  }

  worth(plate) {
    const n = plate.by.length;
    if (n < 2) return 0;
    return n === Math.max(...this.items.map((x) => x.by.length)) ? BIG : SMALL;
  }

  points() {
    return Object.fromEntries(this.items.flatMap((x) => x.by.map((id) => [id, this.worth(x)])));
  }

  /** The name of a plate is the spelling most people used. */
  static title(texts) {
    const seen = {};
    for (const text of texts) seen[text] = (seen[text] ?? 0) + 1;
    return Object.keys(seen).reduce((a, b) => (seen[b] > seen[a] ? b : a));
  }

  common() {
    const v = super.common();
    if (this.table.phase !== 'plates') return v;
    v.plates = this.items.map((x) => {
      const texts = Object.values(x.texts);
      const title = Nas.title(texts);
      return {
        text: title, by: x.by, points: this.worth(x),
        also: [...new Set(texts.filter((o) => plain(o) !== plain(title)))],
      };
    });
    v.show = 900 + FALL_MS * Object.keys(this.sheets).length;
    return v;
  }
}
