import test from 'node:test';
import assert from 'node:assert/strict';
import { Table, MAX_PLAYERS } from '../table.js';
import { GAMES } from '../games/index.js';
import { createSeal, MAX_SAVE } from '../save.js';
import { QUESTIONS } from '../words/mokh.js';
import { RIDDLES } from '../words/chanchina.js';

const KEYS = ['mokh', 'chanchina'];
const sid = (n) => `secret-of-player-${n}`;
let clock = 0;

/** A table that plays one of these games, before the first question. */
function begin(game, n, settings = {}, { own = [], tv = false } = {}) {
  const room = new Table('TEST', { now: () => clock });
  const ids = [];
  for (let i = 0; i < n; i++) ids.push(room.join(sid(i), `P${i}`).player.id);
  if (tv) room.addTv('tv');
  room.choose(game);
  room.configure(settings);
  for (const [i, a, b] of own) room.addOwn(ids[i], a, b);
  room.start();
  assert.equal(room.phase, 'hands');
  return { room, ids };
}
const play = (room, id, what) => room.act(id, { t: 'play', ...what });
/** Lets the time go by, waking the game when it asked for it, as the server does. */
function wait(room, ms) {
  const end = clock + ms;
  while (room.alarm !== null && room.alarm <= end) { clock = Math.max(clock, room.alarm); assert.ok(room.ring()); }
  clock = end;
}
/** To the first word of the question. */
const toAsk = (room) => { wait(room, 3500); assert.equal(room.phase, 'ask'); };
/** Presses, says it, and says whether it was right. */
function answer(room, id, ok, lag = 0) {
  play(room, id, { do: 'buzz', lag });
  wait(room, 200);
  assert.equal(room.phase, 'say');
  assert.equal(room.game.buzzer, id);
  play(room, id, { do: 'said' });
  assert.equal(room.phase, 'check');
  play(room, id, { do: 'judge', ok });
}
const scoreOf = (room, id) => room.players.get(id).score;
const knows = (view, room) => {
  const { w } = room.game.read(room.game.card);
  return 'answer' in view || JSON.stringify(view).includes(JSON.stringify(w.ar)) || JSON.stringify(view).includes(JSON.stringify(w.lt));
};

test('the questions are complete in both scripts, never twice the same, and do not say their answer', () => {
  const check = (w) => {
    assert.ok(w.ar && w.lt, JSON.stringify(w));
    assert.ok(!/[a-z]/i.test(w.ar), `Latin letters in ${w.ar}`);
    assert.ok(!/[\u0400-\u06ff]/.test(w.lt), `other letters in ${w.lt}`);
    assert.ok(!/[ڨ…]/.test(w.ar), `a letter the fonts lack: ${w.ar}`);
  };
  const bare = (text) => text.replace(/[\u064b-\u0652]/g, '').replace(/^ال/, '');
  const tells = (text, w) => bare(text.ar).split(/[\s،.؟!:«»]+/).map(bare).some((x) => x.length > 2 && bare(w.ar).split(' ').map(bare).includes(x));
  for (const { kind, w, clues } of QUESTIONS) {
    [w, ...clues].forEach(check);
    assert.equal(clues.length, 4, w.ar);
    assert.ok(['place', 'land', 'food', 'thing', 'animal', 'when', 'who'].includes(kind), kind);
    for (const x of clues) {
      assert.ok(!tells(x, w), `${x.ar} says ${w.ar}`);
      assert.ok(x.ar.length <= 60 && x.lt.length <= 72, x.lt);
    }
  }
  for (const { q, w } of RIDDLES) {
    [q, w].forEach(check);
    assert.ok(!tells(q, w), `${q.ar} says ${w.ar}`);
    assert.ok(q.ar.length <= 72 && q.lt.length <= 80, q.lt);
    assert.ok(!/^(ال|el )/i.test(w.ar) && !/^el /i.test(w.lt), 'an answer without its article');
  }
  for (const list of [QUESTIONS.map((c) => c.w), RIDDLES.map((c) => c.w), RIDDLES.map((c) => c.q), QUESTIONS.flatMap((c) => c.clues)]) {
    for (const k of ['ar', 'lt']) assert.deepEqual(list.map((w) => w[k]).filter((x, i, all) => all.indexOf(x) !== i), []);
  }
  assert.ok(QUESTIONS.length >= 100 && RIDDLES.length >= 80);
});

test('mokh: the clues come one by one while the value melts, to the millisecond', () => {
  const { room, ids } = begin('mokh', 3);
  assert.ok(!('clues' in room.view(ids[0])) && room.view(ids[0]).kind);
  toAsk(room);
  const seen = [];
  const values = [];
  const from = clock;
  while (room.phase === 'ask') {
    const v = room.view(ids[0]);
    if (seen.at(-1)?.n !== v.clues.length) seen.push({ n: v.clues.length, at: clock - from });
    if (values.at(-1) !== v.worth) values.push(v.worth);
    const { clues } = room.game.read(room.game.card);
    for (const later of clues.slice(v.clues.length)) assert.ok(!JSON.stringify([v, room.tvView()]).includes(later.ar), 'a clue before its time');
    clock = room.alarm;
    assert.ok(room.ring());
  }
  assert.deepEqual(seen, [{ n: 1, at: 0 }, { n: 2, at: 9000 }, { n: 3, at: 18000 }, { n: 4, at: 27000 }]);
  assert.deepEqual(values, [100, 90, 80, 70, 60, 50, 40, 30, 20, 10]);
  assert.equal(clock - from, 40_500 + 300);
  // Nobody found it: everybody reads the answer, and nobody scores.
  assert.equal(room.phase, 'told');
  assert.ok(knows(room.view(ids[1]), room) && knows(room.tvView(), room));
  assert.deepEqual(room.view(ids[0]).gains, {});
});

test('chanchina: three points while it is written, two after, one with the first letter', () => {
  const { room, ids } = begin('chanchina', 3, { timer: 'fast' });
  toAsk(room);
  const { q, w } = room.game.read(room.game.card);
  const v = room.view(ids[0]);
  assert.deepEqual([v.worth, v.hint, v.riddle], [3, null, q]);
  assert.equal(v.writing, Math.max(q.ar.length, q.lt.length) * 100);
  wait(room, v.writing - 1);
  assert.equal(room.view(ids[0]).worth, 3);
  wait(room, 1);
  assert.deepEqual([room.view(ids[0]).worth, room.view(ids[0]).hint], [2, null]);
  wait(room, 8000);
  const late = room.view(ids[0]);
  assert.equal(late.worth, 1);
  assert.ok(w.ar.startsWith(late.hint.ar) && w.lt.toUpperCase().startsWith(late.hint.lt.toUpperCase()));
  answer(room, ids[1], true);
  assert.deepEqual(room.view(ids[0]).gains, { [ids[1]]: 1 });
});

test('whoever presses first stops everybody, and only their phone gets the answer', () => {
  for (const game of KEYS) {
    const { room, ids } = begin(game, 4, {}, { tv: true });
    const all = () => [...ids.map((id) => room.view(id)), room.tvView()];
    assert.ok(all().every((v) => !knows(v, room)));
    toAsk(room);
    wait(room, 9500);
    const { worth } = room.view(ids[0]);
    play(room, ids[2], { do: 'buzz' });
    assert.equal(room.phase, 'ask', 'a slower connection has a moment to speak');
    wait(room, 200);
    assert.equal(room.phase, 'say');
    assert.deepEqual([room.game.buzzer, room.view(ids[0]).worth], [ids[2], worth]);
    assert.ok(all().every((v) => !knows(v, room)));
    play(room, ids[1], { do: 'said' });
    assert.equal(room.phase, 'say', 'only the one who pressed');
    play(room, ids[2], { do: 'said' });
    assert.deepEqual(all().map((v) => knows(v, room)), [false, false, true, false, false]);
    play(room, ids[1], { do: 'judge', ok: true });
    assert.equal(room.phase, 'check');
    play(room, ids[2], { do: 'judge', ok: true });
    assert.equal(room.phase, 'told');
    assert.ok(all().every((v) => knows(v, room)));
    assert.deepEqual(room.view(ids[0]).gains, { [ids[2]]: worth });
    assert.equal(scoreOf(room, ids[2]), 0, 'not before the others agree');
    play(room, ids[1], { do: 'go' });
    assert.equal(room.phase, 'told', 'neither the winner nor the host');
    play(room, ids[2], { do: 'go' });
    assert.equal(room.phase, 'hands');
    assert.equal(scoreOf(room, ids[2]), worth);
  }
});

test('a slow connection does not cost the buzzer, and cannot be made up to win it', () => {
  const { room, ids } = begin('mokh', 4);
  toAsk(room);
  wait(room, 4000);
  // P1 pressed first, but the message took 180 ms; that of P2 took 20.
  play(room, ids[2], { do: 'buzz', lag: 20 });
  wait(room, 100);
  play(room, ids[1], { do: 'buzz', lag: 180 });
  wait(room, 100);
  assert.equal(room.phase, 'say');
  assert.equal(room.game.buzzer, ids[1]);
  assert.deepEqual(room.view(ids[0]).photo, { id: ids[2], ms: 60 });
  play(room, ids[1], { do: 'judge', ok: false });
  assert.equal(room.phase, 'say');
  play(room, ids[1], { do: 'said' });
  play(room, ids[1], { do: 'judge', ok: false });
  // Nobody is forgiven more than a quarter of a second, nor less than nothing.
  wait(room, 3000);
  play(room, ids[2], { do: 'buzz', lag: 0 });
  wait(room, 150);
  play(room, ids[3], { do: 'buzz', lag: 1e9 });
  play(room, ids[0], { do: 'buzz', lag: -1e9 });
  play(room, ids[0], { do: 'buzz', lag: 'x' });
  wait(room, 50);
  assert.equal(room.game.buzzer, ids[3]);
  assert.deepEqual(room.game.photo, { id: ids[2], ms: 100 });
});

test('a wrong answer costs silence, and the question goes on where it stopped', () => {
  const { room, ids } = begin('mokh', 3);
  toAsk(room);
  wait(room, 10_000);
  answer(room, ids[0], false);
  assert.equal(room.phase, 'ask');
  let v = room.view(ids[0]);
  assert.deepEqual([v.role, v.clues.length, v.worth, v.pause], ['out', 2, 80, 1200]);
  assert.ok(ids.every((id) => !knows(room.view(id), room)));
  play(room, ids[0], { do: 'buzz' });
  wait(room, 200);
  assert.equal(room.phase, 'ask', 'one try each');
  wait(room, 1000); // the breath
  assert.equal(room.game.elapsed(), 10_000);
  wait(room, 7999);
  assert.equal(room.view(ids[1]).clues.length, 2);
  wait(room, 1);
  assert.equal(room.view(ids[1]).clues.length, 3);
  // The time to answer runs out: that is a no too.
  play(room, ids[1], { do: 'buzz' });
  wait(room, 200 + 5000 + 300);
  assert.equal(room.phase, 'check');
  wait(room, 20_300);
  assert.equal(room.phase, 'ask');
  assert.deepEqual(room.game.out, [ids[0], ids[1]]);
  // The last one is wrong too: nobody is left, no reason to wait.
  answer(room, ids[2], false);
  assert.equal(room.phase, 'told');
  assert.deepEqual(room.game.gains(), {});
  room.next();
  assert.deepEqual([room.phase, room.game.out], ['hands', []]);
});

test('at the very end of a question, the others still get some time', () => {
  for (const game of KEYS) {
    const { room, ids } = begin(game, 3);
    toAsk(room);
    wait(room, room.game.total() - 50);
    const { worth } = room.view(ids[0]);
    answer(room, ids[0], false);
    const v = room.view(ids[1]);
    assert.ok(v.remaining >= 5000, `${v.remaining}`);
    assert.equal(v.worth, worth);
    wait(room, v.remaining - 100);
    answer(room, ids[1], true);
    assert.deepEqual(room.game.gains(), { [ids[1]]: worth });
  }
});

test('more than half of the others can refuse an answer', () => {
  const { room, ids } = begin('chanchina', 5);
  toAsk(room);
  answer(room, ids[0], true);
  play(room, ids[0], { do: 'no' });
  play(room, ids[1], { do: 'no' });
  play(room, ids[2], { do: 'no' });
  let v = room.view(ids[3]);
  assert.deepEqual([v.against, v.needs, v.refused, v.gains], [[ids[1], ids[2]], 3, false, { [ids[0]]: 3 }]);
  play(room, ids[3], { do: 'no' });
  v = room.view(ids[3]);
  assert.deepEqual([v.refused, v.gains], [true, {}]);
  play(room, ids[2], { do: 'no' }); // changed their mind
  assert.equal(room.view(ids[3]).refused, false);
  play(room, ids[2], { do: 'no' });
  room.next();
  assert.equal(scoreOf(room, ids[0]), 0);
});

test('the author of a question keeps quiet, and is thanked when somebody finds it', () => {
  const clues = ['نرقد في الصالة', 'نفيق كي يجي الضيف', 'بلاستيك فوقي من 1990'];
  const cards = { mokh: ['الفوتاي متاع جدّتي', clues], chanchina: ['يطلع يجري ويهبط يجري', 'خويا الصغير'] };
  for (const game of KEYS) {
    const { room, ids } = begin(game, 3, {}, { own: [[1, ...cards[game]]] });
    let guard = 0;
    while (room.game.author() === null && guard++ < 8) { wait(room, 3500); room.skip(); room.next(); }
    assert.equal(room.game.author(), ids[1], 'their cards come out first');
    toAsk(room);
    const v = room.view(ids[1]);
    assert.deepEqual([v.role, v.by, room.view(ids[0]).by], ['author', ids[1], ids[1]]);
    if (game === 'mokh') {
      wait(room, 18_000);
      assert.deepEqual(room.view(ids[0]).clues.map((x) => x.ar), clues);
      assert.equal(room.view(ids[0]).kind, 'own');
      assert.equal(room.game.total(), 31_500);
    }
    play(room, ids[1], { do: 'buzz' });
    wait(room, 200);
    assert.equal(room.phase, 'ask');
    const { worth } = room.view(ids[0]);
    answer(room, ids[0], false);
    answer(room, ids[2], true);
    assert.deepEqual(room.game.gains(), { [ids[2]]: worth, [ids[1]]: GAMES[game].thanks });
    room.next();
    assert.equal(scoreOf(room, ids[1]), GAMES[game].thanks);
    assert.equal(room.own.length, 0, 'played once');
  }
});

test('a card of their own must be complete', () => {
  const { own } = GAMES.mokh;
  assert.equal(own('خالي', ['1', '2']), null);
  assert.equal(own('خالي', 'واحد'), null);
  assert.equal(own('', ['1', '2', '3']), null);
  assert.equal(own('خالي', ['خالي', '2', '3']), null);
  assert.equal(own('خالي', undefined), null);
  assert.deepEqual(GAMES.mokh.fromOwn(GAMES.mokh.own(' خالي ', ['a / b', 'c', 'd', 'e'])).clues.map((x) => x.ar), ['a b', 'c', 'd']);
  assert.equal(GAMES.chanchina.own('شكون؟', ''), null);
  assert.equal(GAMES.chanchina.own('الباب', 'باب'), null);
});

test('people come and go: nobody waits for whoever left', () => {
  for (const game of KEYS) {
    const { room, ids } = begin(game, 5);
    toAsk(room);
    // Whoever pressed leaves before it is known, then whoever is answering.
    play(room, ids[1], { do: 'buzz' });
    room.remove(ids[1]);
    wait(room, 200);
    assert.equal(room.phase, 'ask');
    play(room, ids[2], { do: 'buzz' });
    wait(room, 200);
    room.remove(ids[2]);
    assert.equal(room.phase, 'ask');
    answer(room, ids[3], false);
    // Somebody arrives in the middle and can answer at once.
    const late = room.join(sid(9), 'Late').player.id;
    assert.equal(room.view(late).role, 'player');
    answer(room, ids[0], false);
    wait(room, 1500);
    answer(room, late, true);
    assert.equal(room.phase, 'told');
    // The winner goes home: their name stays, the host goes on.
    room.remove(late);
    assert.ok(room.view(ids[0]).players.some((p) => p.id === late));
    room.next();
    assert.equal(room.phase, 'hands');
    // Leaving and coming back is not a second try.
    toAsk(room);
    answer(room, ids[4], false);
    room.remove(ids[4]);
    room.join(sid(4), 'P4');
    assert.equal(room.view(ids[4]).role, 'out');
    room.remove(ids[3]);
    room.remove(ids[4]);
    assert.equal(room.phase, 'lobby', 'one person is not a table');
  }
});

test('everybody asleep: the question ends by itself, and the slow tick is enough without an alarm', () => {
  const { room, ids } = begin('mokh', 3, { timer: 'fast' });
  ids.forEach((id) => room.setConnected(id, false));
  for (let i = 0; i < 40 && room.phase !== 'told'; i++) { clock += 1000; room.tick(); }
  assert.equal(room.phase, 'told');
  assert.equal(room.alarm, null);
});

test('nothing a phone sends can break these games', () => {
  for (const game of KEYS) {
    const { room, ids } = begin(game, 3, { questions: 3 });
    const junk = [{}, { do: 'buzz' }, { do: 'said' }, { do: 'judge' }, { do: 'judge', ok: 'yes' }, { do: 'no' }, { do: 'go' }, { do: 'constructor' }, { do: 'buzz', lag: {} }, { do: 'buzz', lag: NaN }];
    for (let i = 0; i < 400 && room.phase !== 'final'; i++) {
      for (const id of [...ids, 'p99']) for (const m of junk) if ((i + m.do?.length) % 3) play(room, id, m);
      wait(room, 700);
    }
    assert.equal(room.phase, 'final');
    assert.ok(ids.every((id) => Number.isInteger(scoreOf(room, id))));
  }
});

test('full tables reach the end, with 2 to 12 people who do anything', () => {
  for (const game of KEYS) {
    for (let n = GAMES[game].minPlayers; n <= MAX_PLAYERS; n++) {
      const { room, ids } = begin(game, n, { questions: 16, timer: 'fast' });
      let guard = 0;
      while (room.phase !== 'final' && guard++ < 3000) {
        const id = ids[Math.floor(Math.random() * n)];
        if (room.phase === 'ask' && Math.random() < 0.3) play(room, id, { do: 'buzz', lag: Math.random() * 300 });
        if (room.phase === 'check') play(room, room.game.buzzer, { do: 'judge', ok: Math.random() < 0.5 });
        if (room.phase === 'told') { play(room, id, { do: 'no' }); room.next(); }
        wait(room, 1500);
      }
      assert.equal(room.phase, 'final');
      assert.equal(room.game.round, 16);
      room.next();
      assert.equal(room.phase, 'lobby');
    }
  }
});

test('a restart brings a question back where it stopped, whatever was going on', () => {
  const seal = createSeal('k');
  for (const game of KEYS) {
    let { room, ids } = begin(game, MAX_PLAYERS, { questions: 3 });
    const back = () => {
      const copy = seal.seal(room.save());
      assert.ok(copy.length < MAX_SAVE);
      const seen = () => ids.map((id) => ({ ...room.view(id), players: 0, remaining: 0, tv: 0, pause: 0 }));
      const views = seen();
      clock += 60_000; // the server was away
      room = Table.load(seal.open(copy), { now: () => clock });
      assert.deepEqual(seen(), views);
      ids.forEach((id, i) => room.join(sid(i)));
    };
    back();
    wait(room, 10_000);
    assert.equal(room.phase, 'ask');
    wait(room, 10_300);
    const { spent } = room.save().game;
    back();
    assert.equal(room.view(ids[0]).pause, 5000, 'time to find the button again');
    wait(room, 5000);
    assert.equal(room.game.elapsed(), spent);
    play(room, ids[4], { do: 'buzz' });
    wait(room, 200);
    back();
    play(room, ids[4], { do: 'said' });
    back();
    play(room, ids[4], { do: 'judge', ok: false });
    back();
    assert.deepEqual(room.game.out, [ids[4]]);
    answer(room, ids[5], true);
    play(room, ids[6], { do: 'no' });
    back();
    play(room, ids[5], { do: 'go' });
    assert.ok(scoreOf(room, ids[5]) > 0);
    back();
  }
});

test('they fit between two dishes of a soirée, and any card of the chef that fits them is an ordinary one', () => {
  for (const game of KEYS) {
    const G = GAMES[game];
    assert.ok(G.light);
    assert.deepEqual(G.twists, []);
    for (const l of G.lengths) assert.ok(G.options.questions.from.includes(l.questions));
    assert.ok(G.minutes({ questions: 3, timer: 'slow' }) <= 3 && G.minutes({ questions: 16, timer: 'slow' }) <= 15);
  }
});
