import test from 'node:test';
import assert from 'node:assert/strict';
import { Table, MAX_PLAYERS } from '../table.js';
import { GAMES } from '../games/index.js';
import { createSeal, MAX_SAVE } from '../save.js';
import { SECRETS } from '../words/nokta.js';
import { STARTS } from '../words/helwa.js';

const KEYS = ['ini', 'ghamza', 'nokta', 'helwa'];
const sid = (n) => `secret-of-player-${n}`;
let clock = 0;

function begin(game, n, settings = {}, { own = [], tv = false } = {}) {
  const room = new Table('TEST', { now: () => clock });
  const ids = [];
  for (let i = 0; i < n; i++) ids.push(room.join(sid(i), `P${i}`).player.id);
  if (tv) room.addTv('tv');
  room.choose(game);
  room.configure(settings);
  for (const [i, a, b] of own) room.addOwn(ids[i], a, b);
  room.start();
  assert.notEqual(room.phase, 'lobby');
  return { room, ids };
}
const play = (room, id, what) => room.act(id, { t: 'play', ...what });
/** Lets the time go by as the server does: the alarm to the ms, and a look every second. */
function wait(room, ms) {
  const end = clock + ms;
  let tick = (Math.floor(clock / 1000) + 1) * 1000;
  while (clock < end) {
    const to = Math.min(end, tick, room.alarm === null ? Infinity : Math.max(clock, room.alarm));
    clock = to;
    if (room.alarm !== null && room.alarm <= clock) room.ring();
    if (clock >= tick) { room.tick(); tick += 1000; }
  }
}
const scoreOf = (room, id) => room.players.get(id).score;
const scores = (room, ids) => ids.map((id) => scoreOf(room, id));
const text = (x) => JSON.stringify(x);
const has = (view, w) => text(view).includes(text(w.ar)) || text(view).includes(text(w.lt));

test('the cards are complete in both scripts and never twice the same', () => {
  const check = (w, most) => {
    assert.ok(w.ar && w.lt, text(w));
    assert.ok(!/[a-z]/i.test(w.ar), `Latin letters in ${w.ar}`);
    assert.ok(!/[\u0400-\u06ff]/.test(w.lt), `other letters in ${w.lt}`);
    assert.ok(!/[ڨ…]/.test(w.ar), `a letter the fonts lack: ${w.ar}`);
    assert.ok(w.ar.length <= most && w.lt.length <= most + 8, `too long: ${w.lt}`);
  };
  for (const { w } of SECRETS) {
    check(w, 50);
    assert.ok(w.ar.startsWith('شكون فينا ') && w.ar.endsWith('؟') && w.lt.startsWith('Chkoun fina ') && w.lt.endsWith('?'), w.lt);
  }
  for (const { w, hot } of STARTS) for (const x of [w, hot]) {
    check(x, 42);
    assert.ok(!/[.؟?!]$/.test(x.ar + x.lt), `somebody has to finish this sentence: ${x.lt}`);
  }
  for (const list of [SECRETS.map((c) => c.w), STARTS.flatMap((c) => [c.w, c.hot])]) {
    for (const s of ['ar', 'lt']) assert.equal(new Set(list.map((w) => w[s])).size, list.length);
  }
  const family = (cards) => cards.filter((c) => !c.friends).length;
  assert.ok(family(SECRETS) >= 72, 'a round of twelve, twice, without seeing a question again');
  assert.ok(family(STARTS) >= 36);
});

test('all four are small games that fit in a break, and can be played by a big table', () => {
  for (const key of KEYS) {
    const G = GAMES[key];
    assert.ok(G.light, key);
    for (const n of [G.minPlayers, 6, MAX_PLAYERS]) {
      assert.ok(G.minutes({ ...G.defaults(), ...G.lengths[0] }, n) >= 1, `${key} ${n}`);
      const { room } = begin(key, n);
      assert.equal(room.present().every((p) => p.playing), true);
    }
  }
});

// ---------- سرّ بنقطة ----------

/** Everybody names the next one, and the names come out in a known order. */
function whispered(n, settings = {}, extra) {
  const { room, ids } = begin('nokta', n, { timer: 'off', ...settings }, extra);
  assert.equal(room.phase, 'whisper');
  ids.forEach((id, i) => play(room, id, { do: 'name', id: ids[(i + 1) % n] }));
  assert.equal(room.phase, 'named');
  return { room, ids };
}

test('nokta: everybody gets a question of their own, and only their phone shows it', () => {
  const { room, ids } = begin('nokta', 5, { timer: 'off' }, { tv: true });
  const secrets = ids.map((id) => room.view(id).secret);
  assert.equal(new Set(secrets.map((s) => s.ar)).size, 5);
  ids.forEach((id, i) => secrets.forEach((s, j) => assert.equal(has(room.view(id), s), i === j)));
  for (const s of secrets) assert.ok(!has(room.tvView(), s));
  assert.deepEqual(scores(room, ids), [3, 3, 3, 3, 3], 'something in the pocket to begin with');
  // Another question, once.
  play(room, ids[0], { do: 'swap' });
  const other = room.view(ids[0]).secret;
  assert.notDeepEqual(other, secrets[0]);
  play(room, ids[0], { do: 'swap' });
  assert.deepEqual(room.view(ids[0]).secret, other);
  // Not oneself, nor somebody who is not there.
  play(room, ids[0], { do: 'name', id: ids[0] });
  play(room, ids[0], { do: 'name', id: 'p99' });
  assert.equal(room.view(ids[0]).named, null);
});

test('nokta: whom somebody named stays unknown until it is their turn', () => {
  const { room, ids } = begin('nokta', 4, { timer: 'off' });
  play(room, ids[0], { do: 'name', id: ids[2] });
  assert.equal(room.view(ids[0]).named, ids[2]);
  assert.ok(!text(room.view(ids[1])).includes('"named":"p'));
  assert.ok(!('picks' in room.view(ids[1])) && !('picks' in room.tvView()));
  play(room, ids[0], { do: 'name', id: ids[1] });
  assert.equal(room.game.picks[ids[0]], ids[1], 'one can change one’s mind');
});

test('nokta: three questions, one real; the right guess pays both sides', () => {
  const { room, ids } = whispered(4, {}, { tv: true });
  const { by, who, truth, options } = room.game.item;
  assert.equal(new Set(options.map(String)).size, 3);
  const others = ids.filter((id) => id !== by);
  assert.equal(room.view(by).truth, truth);
  for (const id of others) {
    assert.ok(!('truth' in room.view(id)), 'nobody else may know');
    assert.equal(room.view(id).options.length, 3);
  }
  assert.ok(!('truth' in room.tvView()));
  assert.ok(others.includes(who), 'the one who was named guesses too');
  play(room, by, { do: 'guess', w: truth });
  assert.deepEqual(room.game.votes, {}, 'the one who knows does not guess');
  play(room, others[0], { do: 'guess', w: truth });
  play(room, others[1], { do: 'guess', w: truth });
  assert.equal(room.phase, 'named');
  play(room, others[2], { do: 'guess', w: (truth + 1) % 3 });
  assert.equal(room.phase, 'sell');
  assert.equal(scoreOf(room, others[0]), 5);
  assert.equal(scoreOf(room, others[1]), 5);
  assert.equal(scoreOf(room, others[2]), 3);
  assert.equal(scoreOf(room, by), 5, 'one for each person who understood');
});

test('nokta: whoever was wrong can pay to know, and the screen says nothing', () => {
  const { room, ids } = whispered(4, {}, { tv: true });
  const { by, who, truth } = room.game.item;
  const real = room.game.read(room.game.item.options[truth]).w;
  const others = ids.filter((id) => id !== by && id !== who);
  for (const id of ids) if (id !== by) play(room, id, { do: 'guess', w: (truth + 1) % 3 });
  assert.equal(room.phase, 'sell');
  for (const id of ids) assert.equal(has(room.view(id), real), id === by);
  assert.ok(!has(room.tvView(), real));
  play(room, others[0], { do: 'pay' });
  assert.ok(has(room.view(others[0]), real));
  assert.ok(!has(room.view(others[1]), real) && !has(room.tvView(), real));
  assert.equal(scoreOf(room, others[0]), 2);
  assert.equal(scoreOf(room, who), 4, 'the point goes to the one who was named');
  play(room, others[0], { do: 'pay' });
  assert.equal(scoreOf(room, others[0]), 2, 'one pays once');
  play(room, who, { do: 'pay' });
  assert.equal(scoreOf(room, who), 3);
  assert.equal(scoreOf(room, by), 4, 'and theirs goes to the one who named them');
  assert.ok(has(room.view(who), real));
  play(room, by, { do: 'pay' });
  assert.equal(scoreOf(room, by), 4);
  // Whoever has nothing cannot pay.
  room.score(others[1], 0);
  play(room, others[1], { do: 'pay' });
  assert.equal(scoreOf(room, others[1]), 0);
  assert.ok(!has(room.view(others[1]), real));
  assert.deepEqual(room.tvView().bought, [others[0], who]);
});

test('nokta: what nobody understood or bought is never told', () => {
  const { room, ids } = whispered(3, { rounds: 1 });
  let covered = 0;
  while (room.phase !== 'final') {
    const { by, truth } = room.game.item;
    const wrong = room.game.at !== 1;
    for (const id of ids) if (id !== by) play(room, id, { do: 'guess', w: wrong ? (truth + 1) % 3 : truth });
    if (wrong) covered++;
    room.next();
  }
  assert.equal(covered, 2);
  assert.equal(room.view(ids[0]).buried, 2);
});

test('nokta: a question from a player is never given back to them, and they keep quiet', () => {
  for (let k = 0; k < 30; k++) {
    const { room, ids } = whispered(3, {}, { own: [[0, 'شكون فينا يعوم أحسن مالحوت؟']] });
    const holder = ids.find((id) => room.game.asked[id]?.by);
    if (!holder) continue;
    assert.notEqual(holder, ids[0]);
    while (room.game.item.by !== holder) {
      for (const id of ids) play(room, id, { do: 'guess', w: 0 });
      room.next();
    }
    assert.equal(room.view(ids[0]).role, 'author');
    const before = scoreOf(room, ids[0]);
    play(room, ids[0], { do: 'guess', w: room.game.item.truth });
    assert.deepEqual(room.game.votes, {});
    const last = ids.find((id) => id !== holder && id !== ids[0]);
    play(room, last, { do: 'guess', w: (room.game.item.truth + 1) % 3 });
    assert.equal(room.phase, 'sell');
    assert.equal(scoreOf(room, ids[0]), before + 1);
    return;
  }
  assert.fail('their question should come out early');
});

test('nokta: people come and go', () => {
  const { room, ids } = begin('nokta', 5, { timer: 'off' });
  play(room, ids[0], { do: 'name', id: ids[1] });
  play(room, ids[2], { do: 'name', id: ids[3] });
  room.remove(ids[1]);
  assert.equal(room.view(ids[0]).named, null, 'the one they named has left: they choose again');
  const late = room.join(sid(9), 'Late').player.id;
  assert.ok(room.view(late).secret, 'whoever arrives gets a question at once');
  assert.equal(scoreOf(room, late), 3);
  const here = [ids[0], ids[2], ids[3], ids[4], late];
  here.forEach((id, i) => play(room, id, { do: 'name', id: here[(i + 1) % 5] }));
  assert.equal(room.phase, 'named');
  const total = room.game.items.length;
  assert.equal(total, 5);
  const last = room.game.items.at(-1);
  if (last.by !== room.hostId) room.remove(last.by); else room.remove(last.who);
  let seen = 0;
  while (room.phase === 'named' || room.phase === 'sell') {
    if (room.phase === 'named') { seen++; for (const p of room.present()) play(room, p.id, { do: 'guess', w: 0 }); }
    assert.equal(room.phase, 'sell');
    room.next();
  }
  assert.ok(seen < 5, 'names of people who left are skipped');
  assert.equal(room.phase, 'final');
});

test('nokta: the clock closes both phases', () => {
  const { room, ids } = begin('nokta', 4, { timer: 'fast' });
  play(room, ids[0], { do: 'name', id: ids[1] });
  wait(room, 28_000);
  assert.equal(room.phase, 'named');
  assert.equal(room.game.items.length, 1, 'only the names that were given');
  wait(room, 18_000);
  assert.equal(room.phase, 'sell');
  // Nobody named anybody: the round is over.
  const empty = begin('nokta', 3, { timer: 'fast' }).room;
  wait(empty, 28_000);
  assert.equal(empty.phase, 'final');
});

// ---------- حلوة وحارّة ----------

test('helwa: everybody speaks once and hears once in each round, never twice the same pair', () => {
  for (const n of [4, 5, 8, 12]) {
    const { room, ids } = begin('helwa', n, { turns: 2, timer: 'off' });
    const pairs = [];
    let heard = null;
    while (room.phase !== 'final') {
      const { speaker, target } = room.game;
      assert.notEqual(speaker, target);
      if (heard && pairs.length % n) assert.equal(speaker, heard, 'whoever heard speaks next');
      heard = target;
      pairs.push(`${speaker}>${target}`);
      const v = room.view(speaker);
      assert.equal(v.index, pairs.length);
      assert.equal(v.total, 2 * n);
      play(room, speaker, { do: 'said', both: false });
      assert.equal(room.phase, 'rose');
      room.next();
    }
    assert.equal(pairs.length, 2 * n);
    assert.equal(new Set(pairs).size, 2 * n, 'never twice the same pair');
    for (const id of ids) assert.equal(room.game.roses[id], 2, 'as many roses for everybody');
  }
});

test('helwa: only the speaker sees what to say, before it is said', () => {
  const { room, ids } = begin('helwa', 4, { timer: 'off' }, { tv: true });
  const { speaker, target } = room.game;
  const card = room.game.read(room.game.card);
  for (const id of ids) assert.equal(has(room.view(id), card.w) || has(room.view(id), card.hot), id === speaker);
  assert.ok(!has(room.tvView(), card.hot) && !has(room.tvView(), card.w));
  play(room, target, { do: 'swap' });
  assert.deepEqual(room.game.read(room.game.card), card);
  play(room, speaker, { do: 'swap' });
  assert.notDeepEqual(room.game.read(room.game.card), card);
  assert.equal(room.view(speaker).swap, false);
  play(room, target, { do: 'said', both: true });
  assert.equal(room.phase, 'face', 'only the speaker says it was said');
});

test('helwa: they own up or deny, and the others bet on it', () => {
  const { room, ids } = begin('helwa', 5, { timer: 'off' }, { tv: true });
  const { speaker, target } = room.game;
  const others = ids.filter((id) => id !== speaker && id !== target);
  play(room, speaker, { do: 'said', both: true });
  assert.equal(room.phase, 'admit');
  play(room, speaker, { do: 'answer', yes: true });
  assert.deepEqual(room.game.guesses, {});
  play(room, target, { do: 'answer', yes: false });
  for (const id of [...others, speaker]) assert.equal(room.view(id).mine, null, 'nobody sees the answer yet');
  assert.ok(!('answer' in room.tvView()) && !('guesses' in room.tvView()));
  play(room, others[0], { do: 'answer', yes: false });
  play(room, others[1], { do: 'answer', yes: true });
  assert.equal(room.phase, 'admit');
  play(room, others[2], { do: 'answer', yes: true });
  assert.equal(room.phase, 'rose');
  assert.equal(scoreOf(room, speaker), 2, 'one sweet, one spicy');
  assert.equal(scoreOf(room, others[0]), 1);
  assert.equal(scoreOf(room, others[1]), 0);
  assert.equal(scoreOf(room, target), 2, 'most of them were surprised');
  const v = room.tvView();
  assert.equal(v.answer, false);
  assert.equal(v.surprise, true);
  assert.equal(v.roses[target], 1);
});

test('helwa: the spicy one can be taken back, and nobody is told by whom', () => {
  for (const who of ['speaker', 'target']) {
    const { room, ids } = begin('helwa', 4, { timer: 'off' });
    const { speaker, target } = room.game;
    const other = ids.find((id) => id !== speaker && id !== target);
    play(room, speaker, { do: 'said', both: true });
    play(room, other, { do: 'answer', yes: true });
    play(room, other, { do: 'drop' });
    assert.equal(room.phase, 'admit', 'not by the others');
    play(room, room.game[who], { do: 'drop' });
    assert.equal(room.phase, 'rose');
    assert.deepEqual([scoreOf(room, speaker), scoreOf(room, target), scoreOf(room, other)], [1, 0, 0]);
    const v = room.view(other);
    assert.equal(v.flew, true);
    assert.ok(!('hot' in v) && !('answer' in v));
    assert.equal(v.roses[target], 1, 'the rose stays');
  }
});

test('helwa: the clock, and silence, which is a sign of agreement', () => {
  const { room } = begin('helwa', 3, { timer: 'fast' });
  const { speaker } = room.game;
  play(room, speaker, { do: 'said', both: true });
  wait(room, 18_000);
  assert.equal(room.phase, 'rose');
  assert.equal(room.game.answer, true);
  const asleep = begin('helwa', 3, { timer: 'fast' }).room;
  wait(asleep, 48_000);
  assert.equal(asleep.phase, 'rose');
  assert.equal(asleep.game.said, 'sweet');
});

test('helwa: people come and go in the middle of a round', () => {
  const { room, ids } = begin('helwa', 5, { turns: 1, timer: 'off' });
  const late = room.join(sid(9), 'Late').player.id;
  const { target } = room.game;
  room.remove(target);
  assert.equal(room.phase, 'face', 'the next one speaks');
  const spoke = [];
  while (room.phase !== 'final') {
    const { speaker, target: to } = room.game;
    assert.ok(room.game.here(speaker) && room.game.here(to));
    spoke.push(speaker);
    play(room, speaker, { do: 'said', both: false });
    room.next();
    assert.ok(spoke.length < 12);
  }
  assert.ok(spoke.includes(late));
  assert.equal(new Set(spoke).size, spoke.length, 'nobody speaks twice');
  assert.ok(!spoke.includes(target) && ids.length);
});

// ---------- عينك في عيني ----------

const look = (room, map) => { for (const [a, b] of Object.entries(map)) play(room, a, { do: 'look', id: b }); };
/** Through the count and the look, to what happened. */
const lift = (room) => { assert.equal(room.phase, 'count'); wait(room, 3000); assert.equal(room.phase, 'look'); wait(room, 3000); assert.equal(room.phase, 'zap'); };

test('ini: two people who look at each other are out, and the guards bet on it', () => {
  const { room, ids: [a, b, c, d, e] } = begin('ini', 5, { rounds: 1 }, { tv: true });
  assert.equal(room.phase, 'heads');
  play(room, a, { do: 'look', id: a });
  play(room, a, { do: 'look', id: 'p77' });
  assert.equal(room.view(a).mine, null);
  look(room, { [a]: b, [b]: a, [c]: a, [d]: c });
  for (const who of [b, c, d, e]) assert.ok(!text(room.view(who)).includes('"picks"') && room.view(who).mine !== undefined);
  assert.ok(!('picks' in room.tvView()));
  look(room, { [e]: d });
  lift(room);
  assert.deepEqual(room.tvView().pairs, [[a, b]]);
  assert.deepEqual(room.game.alive, [c, d, e]);
  assert.deepEqual(scores(room, [a, b, c, d, e]), [0, 0, 1, 1, 1]);
  assert.equal(room.game.over, false);
  wait(room, 9000);
  assert.equal(room.phase, 'heads', 'it goes on by itself');
  assert.equal(room.view(a).role, 'guard');
  look(room, { [c]: a }); // no longer in the circle
  assert.equal(room.view(c).mine, null);
  look(room, { [c]: d, [d]: c, [e]: c, [a]: d, [b]: e });
  lift(room);
  assert.deepEqual(room.game.alive, [e]);
  assert.deepEqual(room.game.lucky, [a]);
  assert.deepEqual(scores(room, [a, b, c, d, e]), [2, 0, 1, 1, 5], 'a good bet, and the last one');
  room.next();
  assert.equal(room.phase, 'final');
});

test('ini: with an even table, the last two win together', () => {
  const { room, ids: [a, b, c, d] } = begin('ini', 4, { rounds: 1 });
  look(room, { [a]: b, [b]: a, [c]: a, [d]: a });
  lift(room);
  assert.equal(room.game.over, true);
  assert.deepEqual(scores(room, [a, b, c, d]), [0, 0, 4, 4]);
});

test('ini: a phone chooses for whoever forgot, and one that is off is asleep', () => {
  const { room, ids: [a, b, c, d] } = begin('ini', 4, { rounds: 1 });
  look(room, { [a]: b, [b]: c });
  room.setConnected(d, false);
  wait(room, 14_000 + 8000 + 300);
  assert.equal(room.phase, 'count');
  assert.ok(room.game.picks[c]);
  assert.equal(room.view(c).chose, true);
  lift(room);
  assert.deepEqual(room.game.asleep, [d]);
  assert.ok(!room.game.alive.includes(d));
});

test('ini: a round never lasts for ever', () => {
  const { room, ids } = begin('ini', 7, { rounds: 3 });
  let counts = 0;
  while (room.phase !== 'scores') {
    assert.equal(room.phase, 'heads');
    ids.forEach((id, i) => play(room, id, { do: 'look', id: ids[(i + 1) % 7] })); // round the table: nobody is caught
    lift(room);
    counts++;
    wait(room, 9000);
  }
  assert.equal(counts, 6);
  assert.deepEqual(scores(room, ids), Array(7).fill(6));
  room.next();
  assert.equal(room.round ?? room.game.round, 2);
  assert.equal(room.game.alive.length, 7);
});

test('ini: people come and go', () => {
  const { room, ids: [a, b, c, d] } = begin('ini', 4, { rounds: 3 });
  const late = room.join(sid(9), 'Late').player.id;
  assert.equal(room.view(late).role, 'guard', 'on guard until the next round');
  look(room, { [a]: b, [b]: c, [c]: d });
  room.remove(b);
  assert.equal(room.view(a).mine, null, 'they choose again');
  assert.equal(room.phase, 'heads');
  room.remove(c);
  assert.equal(room.phase, 'scores', 'two are left: they win');
  assert.deepEqual(scores(room, [a, d]), [3, 3]);
  room.next();
  assert.ok(room.game.alive.includes(late));
});

// ---------- غمزة ----------

function heist(n, settings = {}, extra) {
  const { room, ids } = begin('ghamza', n, settings, extra);
  assert.equal(room.phase, 'cards');
  for (const id of ids) play(room, id, { do: 'seen' });
  assert.equal(room.phase, 'heist');
  const { thief } = room.game;
  return { room, ids, thief, honest: ids.filter((id) => id !== thief) };
}

test('ghamza: only the thief knows who the thief is', () => {
  const { room, ids, thief, honest } = heist(6, {}, { tv: true });
  for (const id of ids) assert.equal(room.view(id).role, id === thief ? 'thief' : 'honest');
  const bare = (id) => { const { you, role, ...v } = room.view(id); return text(v); };
  for (const id of honest) assert.equal(bare(id), bare(honest[0]), 'nothing in their messages tells them apart');
  assert.equal(bare(thief), bare(honest[0]), 'but one word on their own phone');
  for (const v of [room.tvView(), room.view(honest[0])]) assert.ok(!('thief' in v) && !text(v).includes('hushed"'));
  assert.ok(room.tvView().players.every((p) => p.done === false), 'nobody looks busier than anybody else');
});

test('ghamza: a robbery is announced a little later, and not to everybody at once', () => {
  const { room, thief, honest: [a, b] } = heist(6);
  play(room, a, { do: 'robbed' });
  assert.equal(room.view(a).mine, 'hushed');
  assert.deepEqual(room.view(b).robbed, []);
  assert.equal(room.view(b).left, 5);
  assert.ok(!text(room.view(thief)).includes('hushed'));
  wait(room, 2900);
  assert.deepEqual(room.view(b).robbed, []);
  wait(room, 5200);
  assert.deepEqual(room.view(b).robbed, [a]);
  assert.equal(room.view(b).left, 4);
  assert.equal(room.view(a).mine, 'robbed');
  // A slip of the finger can be taken back in time.
  play(room, b, { do: 'robbed' });
  play(room, b, { do: 'undo' });
  wait(room, 9000);
  assert.deepEqual(room.view(b).robbed, [a]);
  // The thief's own buttons do nothing.
  play(room, thief, { do: 'robbed' });
  play(room, thief, { do: 'accuse', id: b });
  wait(room, 9000);
  assert.deepEqual([room.game.robbed, room.game.out, room.phase], [[a], [], 'heist']);
});

test('ghamza: a right accusation ends the round, a wrong one puts you out', () => {
  const { room, thief, honest: [a, b, c, d, e] } = heist(6, {}, { tv: true });
  play(room, a, { do: 'robbed' });
  wait(room, 8100);
  play(room, a, { do: 'accuse', id: thief });
  assert.equal(room.phase, 'heist', 'too late for those who were robbed');
  play(room, b, { do: 'accuse', id: c });
  assert.equal(room.view(b).mine, 'out');
  assert.equal(room.tvView().news.at(-1).kind, 'wrong');
  play(room, b, { do: 'accuse', id: thief });
  assert.equal(room.phase, 'heist', 'one mistake is enough');
  play(room, d, { do: 'robbed' }); // not announced yet, but it happened
  play(room, c, { do: 'accuse', id: thief });
  assert.equal(room.phase, 'busted');
  const v = room.tvView();
  assert.deepEqual([v.thief, v.by, v.why], [thief, c, 'caught']);
  assert.deepEqual(scores(room, [thief, a, b, c, d, e]), [2, 0, 0, 3, 0, 1]);
});

test('ghamza: one pocket left, or no time left, and the thief goes free', () => {
  const { room, thief, honest: [a, b, c] } = heist(4, { rounds: 1 });
  for (const id of [a, b]) play(room, id, { do: 'robbed' });
  assert.equal(room.phase, 'heist');
  wait(room, 8100);
  assert.equal(room.phase, 'busted');
  assert.equal(room.game.why, 'all');
  assert.deepEqual(scores(room, [thief, a, b, c]), [4, 0, 0, 1]);
  room.next();
  assert.equal(room.phase, 'final');
  const slow = heist(5, { heist: 2 });
  play(slow.room, slow.honest[0], { do: 'robbed' });
  wait(slow.room, 122_000);
  assert.equal(slow.room.phase, 'busted');
  assert.equal(slow.room.game.why, 'time');
  assert.deepEqual(scores(slow.room, [slow.thief, ...slow.honest]), [3, 0, 1, 1, 1]);
});

test('ghamza: those who were robbed can make a noise, now and then', () => {
  const { room, honest: [a, b] } = heist(6, {}, { tv: true });
  play(room, b, { do: 'noise' });
  assert.deepEqual(room.game.news, []);
  play(room, a, { do: 'robbed' });
  wait(room, 8100);
  play(room, a, { do: 'noise' });
  play(room, a, { do: 'noise' });
  assert.equal(room.tvView().news.filter((x) => x.kind === 'noise').length, 1);
  wait(room, 6100);
  play(room, a, { do: 'noise' });
  assert.equal(room.tvView().news.filter((x) => x.kind === 'noise').length, 2);
});

test('ghamza: the thief changes, but nobody can count on it', () => {
  const times = {};
  let again = 0;
  for (let k = 0; k < 200; k++) {
    const { room } = begin('ghamza', 5, { rounds: 3 });
    const first = room.game.thief;
    times[first] = (times[first] ?? 0) + 1;
    room.skip(); room.skip();
    room.next();
    if (room.game.thief === first) again++;
  }
  assert.equal(Object.keys(times).length, 5);
  assert.ok(again > 0 && again < 40, `${again}`);
});

test('ghamza: people come and go', () => {
  const { room, thief, honest } = heist(5);
  const late = room.join(sid(9), 'Late').player.id;
  assert.equal(room.view(late).role, 'late');
  play(room, late, { do: 'accuse', id: thief });
  assert.equal(room.phase, 'heist');
  room.remove(thief);
  assert.equal(room.phase, 'busted');
  assert.equal(room.game.why, 'left');
  assert.equal(room.view(honest[0]).thief, thief);
  assert.ok(room.view(honest[0]).players.some((p) => p.id === thief), 'their name is still needed');
  assert.deepEqual(scores(room, honest), [1, 1, 1, 1]);
  room.next();
  assert.ok(room.game.gang.includes(late));
});

// ---------- all of them ----------

/** Somebody clumsy plays any of them to the end. */
function finish(room) {
  const { rng } = room;
  const one = (list) => list[Math.floor(rng() * list.length)];
  for (let k = 0; room.phase !== 'final' && room.phase !== 'lobby'; k++) {
    assert.ok(k < 3000, `stuck in ${room.phase}`);
    const ids = room.present().map((p) => p.id);
    const id = one(ids);
    const what = one([{ do: 'name', id: one(ids) }, { do: 'guess', w: one([0, 1, 2]) }, { do: 'pay' }, { do: 'swap' }, { do: 'said', both: rng() < 0.8 },
      { do: 'answer', yes: rng() < 0.5 }, { do: 'drop' }, { do: 'look', id: one(ids) }, { do: 'seen' }, { do: 'robbed' }, { do: 'accuse', id: one(ids) }, { do: 'noise' }, { do: 'undo' }, { do: 'go' }]);
    play(room, id, what);
    for (const p of room.players.values()) assert.ok(p.score >= 0, `${room.pick}: ${p.score}`);
    if (room.phase !== 'final' && rng() < 0.1) room.next();
    wait(room, 700);
  }
}

test('all four can be played to the end by clumsy people who come and go', () => {
  for (const key of KEYS) {
    for (let k = 0; k < 12; k++) {
      const { room, ids } = begin(key, 4 + (k % 4), { timer: 'fast', rounds: 1, turns: 1, heist: 2 }, { tv: k % 2 === 0 });
      if (k > 5) { wait(room, 2000); room.remove(ids[k % 4]); room.join(sid(20 + k), 'Late'); }
      finish(room);
      assert.equal(room.phase, 'final', key);
      room.next();
      assert.equal(room.phase, 'lobby');
    }
  }
});

test('bad messages change nothing', () => {
  for (const key of KEYS) {
    const { room, ids } = begin(key, 4);
    const before = text(room.game.save());
    for (const m of [{}, { do: 'name' }, { do: 'name', id: {} }, { do: 'guess', w: 'x' }, { do: 'look', id: null }, { do: '__proto__' }, { do: 'accuse', id: 'constructor' }, { do: 'answer', yes: 1 }, { do: 'pay', n: -5 }]) play(room, ids[1], m);
    play(room, 'p99', { do: 'seen' });
    assert.equal(text(room.game.save()), before, key);
  }
});

test('all four go on from the phones after the server restarts', async () => {
  const seal = createSeal('a-key-for-the-test');
  for (const key of KEYS) {
    const { room, ids } = begin(key, MAX_PLAYERS, {}, { own: key === 'nokta' || key === 'helwa' ? [[0, 'شكون فينا؟', 'كي']] : [] });
    const back = () => {
      const save = seal.seal(room.save());
      assert.ok(save.length < MAX_SAVE);
      const again = Table.load(seal.open(save), { now: () => clock });
      for (let i = 0; i < ids.length; i++) again.join(sid(i), 'x');
      return again;
    };
    const { remaining: r1, ...v1 } = room.view(ids[3]);
    const { remaining: r2, ...v2 } = back().view(ids[3]);
    assert.deepEqual(v2, v1, key);
    finish(back());
  }
  // The robberies that nobody knows about yet are still announced.
  const { room, honest } = heist(5);
  play(room, honest[0], { do: 'robbed' });
  const again = Table.load(structuredClone(room.save()), { now: () => clock });
  wait(again, 12_000);
  assert.deepEqual(again.game.robbed, [honest[0]]);
});
