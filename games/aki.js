// أوصف عكي الحاجة: the secret is a thing that everybody has. The others describe their own in a word
// or two, never twice the same word; the seeker writes what it is.
import { Hints, same } from './except.js';
import { sameAnswer, gives } from './match.js';
import { plain } from '../public/plain.js';
import { clean } from '../text.js';
import { THINGS } from '../words/aki.js';

const spells = (names, text) => names.some((name) => plain(name) === plain(text));

/** Is this what the card says? Spelling is free, unless it spells another thing: a door is not a dad. */
function right(card, text) {
  if (spells(card.also, text)) return true;
  if (THINGS.some((c) => c !== card && spells(c.also, text))) return false;
  return card.also.some((name) => sameAnswer(text, name));
}

export class Aki extends Hints {
  static key = 'aki';

  static cards = THINGS;

  static gap({ rounds }) { return 1.3 * rounds ** 0.27; }

  static fromOwn({ a }) { return { w: same(a), also: [a] }; }

  tap(id, role, m) {
    if (role === 'helper' && m.do === 'say') this.say(id, m.text);
    else if (role === 'helper' && m.do === 'accept') this.accept(m);
    else super.tap(id, role, m);
  }

  /** The words that would give the secret away, or that somebody has already said, are sent back. */
  say(id, raw) {
    const text = clean(raw, this.constructor.max);
    if (!plain(text) || this.given(id) >= this.may) return;
    delete this.refused[id];
    if (this.read(this.card).also.some((name) => gives(text, name))) this.refused[id] = { why: 'tells', text };
    else if (this.hints.some((x) => sameAnswer(x.text, text))) this.refused[id] = { why: 'said', text };
    else this.hints.push({ by: id, text });
  }

  guess({ text: raw }) {
    const text = clean(raw, 28);
    if (!plain(text)) return;
    const last = this.guesses.at(-1);
    if (last && sameAnswer(last.text, text)) return; // sent twice: no reason to lose a try
    this.guesses.push({ text });
    if (right(this.read(this.card), text)) this.catch(); else this.missed();
  }

  /** n: how many answers there were on the phone that sent this. */
  accept({ n }) {
    if (!this.found && n > 0 && n === this.guesses.length) this.catch();
  }
}
