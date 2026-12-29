// Did two people write the same thing? People spell derja as they like, in two scripts, so this
// listens to the sounds more than it reads the letters. What it misses, the host joins by hand.
import { near, plain } from '../public/plain.js';

const PAIRS = [[/ch|sh/g, 'x'], [/kh/g, '5'], [/gh/g, '8'], [/th|dh/g, 'd'], [/ph/g, 'f'], [/ou|oo/g, 'o'], [/ç/g, 's']];
/** One letter for the sounds that people write in several ways; h is too faint to count. */
const SOUNDS = Object.fromEntries(Object.entries({
  b: 'بپbp', t: 'تطt', d: 'ثذدضظd', j: 'جj', 7: 'ح7', 5: 'خ5', r: 'رr', z: 'زz', s: 'سصs', x: 'شx', 3: 'ع3', 8: 'غ8',
  f: 'فڤfv', k: 'قڨكkcqg9', l: 'لl', m: 'مm', n: 'نn', a: 'اىةae', o: 'وouw', i: 'يiy',
}).flatMap(([to, from]) => [...from].map((c) => [c, to])));
/** Little words that say nothing by themselves. */
const SMALL = new Set('و في من على اللي متاع مع الى يا w fi men 3la elli mta3 m3a el l la le les de du des un une bel fel mel wel lel ya'.split(' '));

/** The words of a sentence as they sound, without articles nor little words. */
function heard(text) {
  return String(text ?? '').normalize('NFC').toLowerCase()
    .replace(/[\u064b-\u065f\u0640\u0670]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/['’]/g, ' ')
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w && !SMALL.has(w))
    .map((w) => {
      const bare = w.normalize('NFKD').replace(/\p{M}/gu, '').replace(/^[وبلفك]?ال(?=.{2})/, '').replace(/^لل(?=.{2})/, '');
      const latin = PAIRS.reduce((x, [from, to]) => x.replace(from, to), bare);
      // In Latin letters the article often melts into the word, and "in" or "with" too: ettay, feddar.
      return [...latin.replace(/^[fblmw]?[ei](.)\1/, '$1')].map((c) => SOUNDS[c] ?? (/\p{N}/u.test(c) ? c : '')).join('').replace(/(.)\1+/g, '$1').replace('tz', 'z');
    })
    .filter(Boolean);
}
const bones = (sound) => sound.replace(/[aoi]/g, '').replace(/(.)\1+/g, '$1');

const arabic = (text) => /[\u0600-\u06ff]/.test(text);

/** The same short answer, whatever the spelling and the script. */
export function sameAnswer(a, b) {
  if (!plain(a) || !plain(b)) return a.trim() === b.trim(); // only signs or pictures
  if (near(a, b)) return true;
  const [x, y] = [a, b].map((text) => heard(text).join(''));
  if (!x || !y) return false;
  // Arabic letters are chosen with care: a dog is not a heart. In Latin ones 9, k and q are the same.
  const careful = arabic(a) && arabic(b);
  if (!careful && x.replace(/a/g, '') === y.replace(/a/g, '')) return true;
  // The other vowels are often left out or heard differently: with enough consonants they do not matter.
  return bones(x) === bones(y) && bones(x).length >= (arabic(a) === arabic(b) ? 4 : 3);
}

/** The same word. A short one has too few consonants to be known by them alone: صوت is not وسط. */
function sameWord(x, y, careful) {
  if (x === y) return true;
  if (bones(x) !== bones(y) || bones(x).length < 2) return false;
  if (bones(x).length > 2) return true;
  if (careful) return x.replace(/a/g, '') === y.replace(/a/g, '');
  return /^[aoi]/.test(x) === /^[aoi]/.test(y);
}

/** Does this text give the name away: is one of the words of the name in it? */
export function gives(text, name) {
  const words = heard(text);
  return sameAnswer(text, name)
    || heard(name).some((n) => n.length > 1 && words.some((w) => (arabic(text) === arabic(name) ? near(w, n) : w === n) || (bones(n).length > 2 && bones(w) === bones(n))));
}

/** Nearly the same sentence: most of the words that count are in both. */
export function sameIdea(a, b) {
  const [x, y] = [a, b].map((text) => [...new Set(heard(text))]);
  const [some, rest] = [Math.min(x.length, y.length), [...y]];
  let common = 0;
  for (const w of x) {
    const i = rest.findIndex((o) => sameWord(w, o, arabic(a) === arabic(b)));
    if (i >= 0) { rest.splice(i, 1); common++; }
  }
  if (!common) return false;
  return common / (x.length + y.length - common) >= 0.6 || (common > 1 && common / some >= 0.75);
}
