import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { HEADS } from '../table.js';
import { THEMES } from '../scales.js';
import { STRINGS } from '../public/i18n.js';
import { GAMES } from '../games/index.js';

const read = (name) => readFileSync(new URL(`../public/${name}`, import.meta.url), 'utf8');

test('every script of the pages can be read', () => {
  const folder = fileURLToPath(new URL('../public/', import.meta.url));
  for (const name of readdirSync(folder).filter((x) => x.endsWith('.js'))) execFileSync(process.execPath, ['--check', folder + name], { stdio: 'pipe' });
});

test('every text of the phones exists in both scripts, with the same blanks to fill', () => {
  const blanks = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
  for (const [key, pair] of Object.entries(STRINGS)) {
    assert.equal(pair.length, 2, key);
    assert.ok(pair[0] && pair[1], key);
    assert.equal(blanks(pair[0]), blanks(pair[1]), key);
  }
  for (const theme of THEMES) assert.ok(STRINGS[theme], theme);
  // The second of two texts with one name would silently take the place of the first.
  const names = [...read('i18n.js').matchAll(/^  (\w+): \[/gm)].map((m) => m[1]);
  assert.deepEqual(names.filter((x, i) => names.indexOf(x) !== i), []);
});

test('every text the phone app asks for exists', () => {
  const app = read('app.js') + read('turns.js') + read('serr.js') + read('pen.js') + read('except.js') + read('buzz.js') + read('dares.js') + read('dhib.js') + read('soiree.js');
  const asked = [...app.matchAll(/\bt\('(\w+)'/g)].map((m) => m[1]);
  assert.ok(asked.length > 90);
  for (const key of asked) assert.ok(STRINGS[key], key);
});

test('a card of the chef never says "you" to the others', () => {
  for (const card of ['da3wa', 'marqa', 'barred', 'for9a', 'kar', 'kelma', 'cap', 'ma3en']) {
    for (const key of [card, `${card}Is`]) {
      const [ar, lt] = STRINGS[`they_${key}`] ?? STRINGS[`c_${key}`];
      assert.ok(!/إنتي|عليك|ورك|ذوقك|جوابك|تخسر|^ما تطيحش/.test(ar), ar);
      assert.ok(!/\b(enti|3lik|dourek|dhou9ek|jwebek|te5ser)\b|^Ma tti7ech/i.test(lt), lt);
    }
  }
});

test('every game has its name, its rules, its choices and its drawing', () => {
  const window = {};
  new Function('window', read('art.js'))(window);
  assert.equal(window.ART.teams.length, 4);
  for (const G of Object.values(GAMES)) {
    for (const key of [G.key, `${G.key}Sub`, `${G.key}How1`, `${G.key}How4`]) assert.ok(STRINGS[key], key);
    assert.ok(window.ART.game(G.key).includes('<path') || window.ART.game(G.key).includes('<rect'), G.key);
    for (const [k, o] of Object.entries(G.options ?? {})) {
      for (const v of o.from) if (typeof v !== 'number') assert.ok(STRINGS[typeof v === 'boolean' ? `${k}_${v}` : v], String(v));
    }
    if (G.light) assert.ok(STRINGS[`${G.key}Ex`] ?? STRINGS.trueEx, G.key);
    if (!G.options || G.key === 'serr' || G.light) continue;
    for (const key of G.key === 'fisa3' ? ['do_say', 'do_one', 'do_mime', 'pass_say', 'pass_one', 'pass_mime'] : [`do_${G.key}`]) assert.ok(STRINGS[key], key);
    assert.ok(STRINGS[`mate_${G.key}`]);
    if (G.inTeams) assert.ok(STRINGS[`rival_${G.key}`]);
  }
});

test('the TV has its words for the other games in both scripts', () => {
  const window = {};
  new Function('window', read('tv-turns.js') + read('tv-serr.js') + read('tv-pen.js') + read('tv-except.js') + read('tv-buzz.js') + read('tv-dares.js') + read('tv-dhib.js') + read('tv-soiree.js'))(window);
  const parts = [window.turnsOnTv, window.wallOnTv, window.penOnTv, window.exceptOnTv, window.buzzOnTv, window.daresOnTv, window.nightOnTv, window.eveningOnTv];
  const texts = Object.assign({}, ...parts.map((x) => x.texts));
  const says = Object.assign({}, ...parts.map((x) => x.says));
  // One file must not take the words of the other.
  for (const [all, what] of [[texts, 'texts'], [says, 'says']]) {
    assert.equal(Object.keys(all).length, parts.reduce((n, x) => n + Object.keys(x[what]).length, 0), what);
  }
  for (const [key, pair] of [...Object.entries(texts), ...Object.entries(says).flatMap(([k, list]) => list.map((x) => [k, x]))]) {
    assert.ok(pair.length === 2 && /[\u0600-\u06ff]/.test(pair[0]) && !/[\u0600-\u06ff]/.test(pair[1]), key);
    assert.equal(pair[0].includes('{a}'), pair[1].includes('{a}'), key);
  }
  for (const G of Object.values(GAMES)) if (G.options) assert.ok(texts[G.key], G.key);
  // The narrator says the same on the phones and on the TV.
  for (const [key, pair] of Object.entries(texts)) if (/^(say|who)_/.test(key)) assert.deepEqual(pair, STRINGS[key.replace('who_', '')], key);
  for (const key of [...GAMES.fisa3.options.passes.from, 'mamnou3', 'wraya', 'mathal'].filter((k) => k !== 'mime')) assert.ok(says[key], key);
});

test('there is a head for every seat', () => {
  const window = {};
  new Function('window', read('art.js'))(window);
  assert.equal(window.ART.heads.length, HEADS);
});

// TV browsers stay at the version they were sold with; Chrome 38 stops at the first new word.
test('the TV files only use what a 2014 browser understands', () => {
  for (const name of ['tv.js', 'tv-turns.js', 'tv-serr.js', 'tv-pen.js', 'tv-except.js', 'tv-buzz.js', 'tv-dares.js', 'tv-dhib.js', 'tv-soiree.js', 'tv-test.js', 'art.js', 'old.js']) {
    const code = read(name).replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, '');
    for (const word of [/\b(const|let|class|async|await)\s/, /=>/, /`/, /\.\.\.\w/, /\bfetch\(/, /Object\.(assign|entries|values)/, /\.includes\(/, /\.(append|remove|replaceChildren)\(/]) {
      assert.ok(!word.test(code), `${name} uses ${word}`);
    }
  }
  const css = read('tv.css').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const word of ['var(', 'grid', 'gap:', 'clamp(', 'min(', 'inset', 'woff2', 'aspect-ratio', 'object-fit:var']) {
    assert.ok(!css.includes(word), `tv.css uses ${word}`);
  }
  for (const [, file] of css.matchAll(/url\((fonts\/[^)]+)\)/g)) {
    assert.ok(existsSync(new URL(`../public/${file}`, import.meta.url)), file);
  }
});
