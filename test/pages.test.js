import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { HEADS } from '../table.js';
import { THEMES } from '../scales.js';
import { STRINGS } from '../public/i18n.js';
import { GAMES } from '../games/index.js';

const read = (name) => readFileSync(new URL(`../public/${name}`, import.meta.url), 'utf8');

test('every text of the phones exists in both scripts, with the same blanks to fill', () => {
  const blanks = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
  for (const [key, pair] of Object.entries(STRINGS)) {
    assert.equal(pair.length, 2, key);
    assert.ok(pair[0] && pair[1], key);
    assert.equal(blanks(pair[0]), blanks(pair[1]), key);
  }
  for (const theme of THEMES) assert.ok(STRINGS[theme], theme);
});

test('every text the phone app asks for exists', () => {
  const app = read('app.js') + read('turns.js');
  const asked = [...app.matchAll(/\bt\('(\w+)'/g)].map((m) => m[1]);
  assert.ok(asked.length > 90);
  for (const key of asked) assert.ok(STRINGS[key], key);
});

test('every game has its name, its rules, its choices and its drawing', () => {
  const window = {};
  new Function('window', read('art.js'))(window);
  assert.equal(window.ART.teams.length, 4);
  for (const G of Object.values(GAMES)) {
    for (const key of [G.key, `${G.key}Sub`, `${G.key}How1`, `${G.key}How4`]) assert.ok(STRINGS[key], key);
    assert.ok(window.ART.game(G.key).includes('<path') || window.ART.game(G.key).includes('<rect'), G.key);
    for (const o of Object.values(G.options ?? {})) {
      for (const v of o.from) if (typeof v !== 'number') assert.ok(STRINGS[typeof v === 'boolean' ? `minus_${v}` : v], String(v));
    }
    if (!G.options) continue;
    for (const key of G.key === 'fisa3' ? ['do_say', 'do_one', 'do_mime', 'pass_say', 'pass_one', 'pass_mime'] : [`do_${G.key}`]) assert.ok(STRINGS[key], key);
    assert.ok(STRINGS[`mate_${G.key}`]);
    if (G.inTeams) assert.ok(STRINGS[`rival_${G.key}`]);
  }
});

test('the TV has its words for the timed games in both scripts', () => {
  const window = {};
  new Function('window', read('tv-turns.js'))(window);
  const { texts, says } = window.turnsOnTv;
  for (const [key, pair] of [...Object.entries(texts), ...Object.entries(says).flatMap(([k, list]) => list.map((x) => [k, x]))]) {
    assert.ok(pair.length === 2 && /[\u0600-\u06ff]/.test(pair[0]) && !/[\u0600-\u06ff]/.test(pair[1]), key);
    assert.equal(pair[0].includes('{a}'), pair[1].includes('{a}'), key);
  }
  for (const G of Object.values(GAMES)) if (G.options) assert.ok(texts[G.key], G.key);
  for (const key of [...GAMES.fisa3.options.passes.from, 'mamnou3', 'wraya', 'mathal'].filter((k) => k !== 'mime')) assert.ok(says[key], key);
});

test('there is a head for every seat', () => {
  const window = {};
  new Function('window', read('art.js'))(window);
  assert.equal(window.ART.heads.length, HEADS);
});

// TV browsers stay at the version they were sold with; Chrome 38 stops at the first new word.
test('the TV files only use what a 2014 browser understands', () => {
  for (const name of ['tv.js', 'tv-turns.js', 'tv-test.js', 'art.js', 'old.js']) {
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
