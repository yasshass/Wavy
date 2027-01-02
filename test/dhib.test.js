import test from 'node:test';
import assert from 'node:assert/strict';
import { Table, MAX_PLAYERS } from '../table.js';
import { Dhib, ROLES, castFor } from '../games/dhib.js';
import { createSeal, MAX_SAVE } from '../save.js';

const sid = (n) => `secret-of-player-${n}`;
let clock = 0;
const text = (x) => JSON.stringify(x);

function begin(n, settings = {}, { tv = false } = {}) {
  const room = new Table('TEST', { now: () => clock });
  const ids = [];
  for (let i = 0; i < n; i++) ids.push(room.join(sid(i), `P${i}`).player.id);
  if (tv) room.addTv('tv');
  room.choose('dhib');
  room.configure(settings);
  room.start();
  assert.equal(room.phase, 'deal');
  return { room, ids, g: room.game };
}
const play = (room, id, what) => room.act(id, { t: 'play', ...what });
function wait(room, ms) {
  const end = clock + ms;
  let tick = (Math.floor(clock / 1000) + 1) * 1000;
  while (clock < end) {
    clock = Math.min(end, tick, room.alarm === null ? Infinity : Math.max(clock, room.alarm));
    if (room.alarm !== null && room.alarm <= clock) room.ring();
    if (clock >= tick) { room.tick(); tick += 1000; }
  }
}
/** A round whose cards are known: one for each player, then the three under the carpet. */
function rigged(cards, settings, opts) {
  const x = begin(cards.length - 3, settings, opts);
  const { g, ids } = x;
  g.cast = [...cards];
  g.dealt = Object.fromEntries(ids.map((id, i) => [id, cards[i]]));
  g.cards = { ...g.dealt };
  g.rug = cards.slice(-3);
  g.calls = Dhib.night(g.cast);
  return x;
}
const awake = (room, ids) => { for (const id of ids) play(room, id, { do: 'seen' }); };
/** Sleeps until this character is called. */
function until(room, call) {
  for (let i = 0; i < 400 && !(room.phase === 'night' && room.game.call === call); i++) wait(room, 200);
  assert.equal(room.game.call, call);
}
const morning = (room) => { for (let i = 0; i < 900 && room.phase !== 'day'; i++) wait(room, 200); assert.equal(room.phase, 'day'); };
function vote(room, votes) {
  if (room.phase === 'day') room.skip();
  assert.equal(room.phase, 'judge');
  for (const [id, who] of Object.entries(votes)) play(room, id, { do: 'vote', id: who });
  if (room.phase === 'judge') room.skip();
  assert.equal(room.phase, 'dawn');
  return room.game.end;
}
const score = (room, ids) => ids.map((id) => room.players.get(id).score);

test('the characters: three more than players, two or three wolves, and always somebody ordinary', () => {
  for (let n = 3; n <= MAX_PLAYERS; n++) {
    const cast = castFor(n);
    const many = (k) => cast.filter((x) => x === k).length;
    assert.equal(cast.length, n + 3);
    assert.equal(many('wolf'), n >= 9 ? 3 : 2);
    assert.ok(many('plain') >= 1, `${n}`);
    assert.ok([0, 2].includes(many('twin')));
    assert.ok(cast.every((k) => ROLES[k]));
  }
  assert.deepEqual(castFor(3).sort(), ['blend', 'plain', 'seer', 'snatch', 'wolf', 'wolf']);
  assert.deepEqual(castFor(5, ['clown']).sort(), ['clown', 'plain', 'plain', 'plain', 'plain', 'plain', 'wolf', 'wolf']);
  // The host chooses who may come.
  const { g } = begin(6, { cast: ['seer', 'nope', 'twin'] });
  assert.deepEqual([...new Set(g.cast)].sort(), ['plain', 'seer', 'twin', 'wolf']);
});

test('everybody gets one card, three stay under the carpet, and nobody can read another one', () => {
  for (const tv of [false, true]) {
    const { room, ids, g } = begin(7, {}, { tv });
    assert.deepEqual([...Object.values(g.dealt), ...g.rug].sort(), [...g.cast].sort());
    const check = () => {
      for (const id of ids) {
        const v = room.view(id);
        assert.equal(v.card, g.dealt[id]);
        for (const k of ['dealt', 'now', 'rug', 'notes', 'votes', 'hits', 'end']) assert.ok(!(k in v), `${room.phase}: ${k}`);
        assert.ok(v.mine.every((x) => x.by === id));
      }
      const t = room.tvView();
      for (const k of ['card', 'mine', 'job', 'dealt', 'now', 'rug', 'notes', 'votes', 'acted', 'threw']) assert.ok(!(k in t), `tv, ${room.phase}: ${k}`);
      assert.ok(!text([t, ...ids.map((id) => room.view(id))]).includes('secret-of-player'));
    };
    check();
    awake(room, ids);
    while (room.phase === 'night') {
      check();
      // The room must not see who is busy, nor who was faster.
      const before = text(room.tvView().players.map((p) => p.done));
      for (const id of ids) { play(room, id, { do: 'pick', id: ids.find((x) => x !== id) }); play(room, id, { do: 'pillow', id: ids.find((x) => x !== id) }); play(room, id, { do: 'rug', i: 0 }); }
      assert.equal(text(room.tvView().players.map((p) => p.done)), before);
      check();
      wait(room, 1000);
    }
    check();
    room.skip();
    play(room, ids[0], { do: 'vote', id: ids[1] });
    check();
  }
});

test('the narrator calls everybody in the same order and rhythm, even those who are under the carpet', () => {
  const run = (cards, tv) => {
    const { room, ids } = rigged(cards, {}, { tv });
    awake(room, ids);
    const from = clock, out = [];
    while (room.phase === 'night') { out.push([room.game.call, room.step, Math.round((clock - from) / 1000)]); const { step } = room; while (room.step === step) wait(room, 100); }
    return out;
  };
  const cards = ['plain', 'plain', 'plain', 'wolf', 'seer', 'blend', 'snatch', 'wolf', 'owl'];
  const a = run(cards, false);
  assert.deepEqual(a.map((x) => x[0]), ['fall', 'wolf', 'seer', 'snatch', 'blend', 'owl']);
  assert.deepEqual(run([...cards].reverse(), false), a);
  assert.deepEqual(run(cards, true), a, 'a TV changes nothing');
});

test('wolves see each other, the cousin sees them, twins find each other', () => {
  const { room, ids: [w1, w2, c, t1, t2, p] } = rigged(['wolf', 'wolf', 'cousin', 'twin', 'twin', 'plain', 'seer', 'blend', 'plain']);
  awake(room, [w1, w2, c, t1, t2, p]);
  const mine = (id) => room.view(id).mine;
  until(room, 'wolf');
  assert.deepEqual([mine(w1), mine(w2)], [[{ by: w1, k: 'pack', ids: [w2] }], [{ by: w2, k: 'pack', ids: [w1] }]]);
  assert.deepEqual([room.view(w1).job, room.view(p).job], ['info', null]);
  play(room, w1, { do: 'rug', i: 1 });
  assert.equal(mine(w1).length, 1, 'only a wolf alone looks under the carpet');
  assert.deepEqual(mine(c), []);
  until(room, 'cousin');
  assert.deepEqual(mine(c)[0].ids, [w1, w2]);
  assert.ok(!text(room.view(w1)).includes('wolves'), 'the wolves do not know their cousin');
  until(room, 'twin');
  assert.deepEqual([mine(t1)[0].ids, mine(t2)[0].ids], [[t2], [t1]]);
});

test('a wolf alone looks at one card under the carpet', () => {
  const { room, ids: [w, a, b] } = rigged(['wolf', 'seer', 'plain', 'wolf', 'blend', 'snatch']);
  awake(room, [w, a, b]);
  until(room, 'wolf');
  assert.equal(room.view(w).job, 'act');
  play(room, w, { do: 'rug', i: 1 });
  play(room, w, { do: 'rug', i: 2 });
  assert.deepEqual(room.view(w).mine, [{ by: w, k: 'rug', i: [1], roles: ['blend'] }]);
});

test('the fortune teller sees one player, or two cards under the carpet', () => {
  const cards = ['seer', 'wolf', 'snatch', 'blend', 'plain', 'wolf'];
  const one = rigged(cards);
  awake(one.room, one.ids);
  until(one.room, 'seer');
  const [s, w, o] = one.ids;
  play(one.room, s, { do: 'pick', id: s });
  play(one.room, s, { do: 'pick', id: w });
  play(one.room, s, { do: 'pick', id: o });
  play(one.room, s, { do: 'rug', i: 0 });
  assert.deepEqual(one.room.view(s).mine, [{ by: s, k: 'seen', id: w, role: 'wolf' }]);
  const two = rigged(cards);
  awake(two.room, two.ids);
  until(two.room, 'seer');
  const [s2, w2] = two.ids;
  play(two.room, s2, { do: 'rug', i: 1 });
  play(two.room, s2, { do: 'rug', i: 1 });
  play(two.room, s2, { do: 'pick', id: w2 });
  play(two.room, s2, { do: 'rug', i: 2 });
  play(two.room, s2, { do: 'rug', i: 0 });
  assert.deepEqual(two.room.view(s2).mine, [{ by: s2, k: 'rug', i: [1, 2], roles: ['plain', 'wolf'] }]);
});

test('cards move in the order of the night, and the owl sees what became of hers', () => {
  const { room, ids, g } = rigged(['wolf', 'snatch', 'blend', 'walk', 'owl', 'plain', 'wolf', 'clown']);
  const [w, s, m, z, o] = ids;
  awake(room, ids);
  until(room, 'snatch');
  play(room, s, { do: 'pick', id: w });
  play(room, s, { do: 'pick', id: o });
  assert.deepEqual(room.view(s).mine, [{ by: s, k: 'got', id: w, role: 'wolf' }]);
  assert.equal(room.view(s).card, 'snatch', 'the phone still says who they were');
  until(room, 'blend');
  play(room, m, { do: 'pick', id: m });
  play(room, m, { do: 'pick', id: o });
  play(room, m, { do: 'pick', id: o }); // changed their mind
  play(room, m, { do: 'pick', id: s });
  play(room, m, { do: 'pick', id: o });
  play(room, m, { do: 'pick', id: z });
  assert.deepEqual(room.view(m).mine, [{ by: m, k: 'mixed', ids: [s, o] }]);
  until(room, 'walk');
  play(room, z, { do: 'rug', i: 2 });
  assert.deepEqual(JSON.parse(text(room.view(z).mine)), [{ by: z, k: 'walked', i: 2 }], 'they slept through it');
  until(room, 'owl');
  assert.deepEqual(room.view(o).mine, [{ by: o, k: 'now', role: 'wolf' }]);
  assert.deepEqual(ids.map((id) => g.cards[id]), ['snatch', 'owl', 'blend', 'clown', 'wolf']);
  assert.deepEqual(g.rug, ['plain', 'wolf', 'walk']);
  assert.deepEqual([...Object.values(g.cards), ...g.rug].sort(), [...g.cast].sort());
});

test('whoever walks in their sleep takes a card even when their phone does nothing', () => {
  const { room, ids, g } = rigged(['walk', 'wolf', 'plain', 'wolf', 'seer', 'blend']);
  awake(room, ids);
  morning(room);
  assert.notEqual(g.cards[ids[0]], 'walk');
  assert.equal(g.rug.filter((x) => x === 'walk').length, 1);
});

test('the others throw pillows in their dreams, two in each call, and never at themselves', () => {
  const { room, ids, g } = rigged(['plain', 'wolf', 'seer', 'wolf', 'blend', 'snatch']);
  const [p, w, s] = ids;
  awake(room, ids);
  until(room, 'seer');
  for (const id of [p, w, w, s, 'nobody', null]) play(room, p, { do: 'pillow', id });
  play(room, s, { do: 'pillow', id: w });
  assert.deepEqual([g.hits, room.view(p).threw, room.view(s).threw], [{ [w]: 2 }, [w, w], []]);
  until(room, 'snatch');
  assert.deepEqual(room.view(p).threw, []);
});

test('in the day everybody can say who they are, true or not, and most can ask for the vote', () => {
  const { room, ids } = rigged(['plain', 'wolf', 'seer', 'blend', 'owl', 'wolf', 'plain', 'snatch'], { talk: 5 }, { tv: true });
  awake(room, ids);
  morning(room);
  assert.equal(Math.round((room.deadline - clock) / 60_000), 5);
  play(room, ids[1], { do: 'claim', role: 'seer' });
  play(room, ids[2], { do: 'claim', role: 'seer' });
  play(room, ids[0], { do: 'claim', role: 'clown' }); // is not in this game
  play(room, ids[0], { do: 'claim', role: '__proto__' });
  assert.deepEqual(room.tvView().claims, { [ids[1]]: 'seer', [ids[2]]: 'seer' });
  play(room, ids[2], { do: 'unclaim' });
  assert.deepEqual(room.tvView().claims, { [ids[1]]: 'seer' });
  play(room, ids[0], { do: 'hurry' });
  play(room, ids[0], { do: 'hurry' });
  play(room, ids[0], { do: 'hurry' });
  play(room, ids[1], { do: 'hurry' });
  assert.deepEqual([room.phase, room.tvView().hurry, room.tvView().need, room.view(ids[1]).wants], ['day', 2, 3, true]);
  play(room, ids[3], { do: 'hurry' });
  assert.equal(room.phase, 'judge');
});

test('the vote: a wolf outside, and the neighbourhood wins', () => {
  const { room, ids } = rigged(['wolf', 'plain', 'seer', 'cousin', 'plain', 'wolf', 'blend']);
  const [w, a, b, c] = ids;
  awake(room, ids);
  morning(room);
  const end = vote(room, { [w]: a, [a]: w, [b]: w, [c]: a });
  assert.deepEqual(end.out, [w, a], 'as many votes: both spend the night outside');
  assert.deepEqual([end.why, end.winners], ['caught', [a, b]]);
  assert.deepEqual(score(room, ids), [0, 3, 3, 0]);
  const v = room.view(w);
  assert.ok(v.dealt && v.now && v.votes && v.rug.length === 3);
});

test('the wolves win when nobody finds them, and whoever was right still gets a point', () => {
  const { room, ids } = rigged(['wolf', 'plain', 'seer', 'cousin', 'plain', 'wolf', 'blend']);
  const [w, a, b, c] = ids;
  awake(room, ids);
  morning(room);
  const end = vote(room, { [w]: a, [a]: w, [b]: 'none', [c]: a });
  assert.deepEqual([end.why, end.out, end.winners], ['free', [a], [w, c]]);
  assert.deepEqual(score(room, ids), [3, 1, 0, 3]);
  // One vote each puts nobody outside.
  const two = rigged(['wolf', 'plain', 'seer', 'blend', 'plain', 'wolf']);
  awake(two.room, two.ids);
  morning(two.room);
  const [x, y, z] = two.ids;
  assert.deepEqual(vote(two.room, { [x]: y, [y]: z, [z]: x }).out, []);
  assert.equal(two.g.end.why, 'free');
});

test('no wolf at the table: peace for those who see it, and the cousin laughs when they do not', () => {
  const cards = ['plain', 'seer', 'cousin', 'owl', 'wolf', 'wolf', 'blend'];
  const a = rigged(cards);
  awake(a.room, a.ids);
  morning(a.room);
  const [p, s, c, o] = a.ids;
  assert.equal(vote(a.room, { [p]: 'none', [s]: 'none', [c]: p, [o]: p }).why, 'peace', 'as many votes for peace as for somebody');
  assert.deepEqual(score(a.room, a.ids), [3, 3, 0, 2]);
  const b = rigged(cards);
  awake(b.room, b.ids);
  morning(b.room);
  const [p2, s2, c2, o2] = b.ids;
  const end = vote(b.room, { [p2]: s2, [s2]: 'none', [c2]: p2, [o2]: s2 });
  assert.deepEqual([end.why, end.out, end.winners], ['wrong', [s2], [c2]]);
  assert.deepEqual(score(b.room, b.ids), [0, 1, 3, 0]);
});

test('the clown wants to be outside, and the hunter does not go alone', () => {
  const a = rigged(['clown', 'wolf', 'plain', 'plain', 'wolf', 'blend', 'seer']);
  awake(a.room, a.ids);
  morning(a.room);
  const [c, w, p, q] = a.ids;
  const end = vote(a.room, { [c]: p, [w]: c, [p]: c, [q]: w });
  assert.deepEqual([end.why, end.winners], ['clown', [c]]);
  assert.deepEqual(score(a.room, a.ids), [4, 0, 0, 1]);
  const b = rigged(['hunter', 'wolf', 'plain', 'plain', 'wolf', 'blend', 'seer']);
  awake(b.room, b.ids);
  morning(b.room);
  const [h, w2, p2, q2] = b.ids;
  const over = vote(b.room, { [h]: w2, [w2]: h, [p2]: h, [q2]: 'none' });
  assert.deepEqual([over.out, over.shot, over.why], [[h], [w2], 'caught']);
  assert.deepEqual(over.winners, [h, p2, q2]);
});

test('what counts is the card at the end of the night, not the first one', () => {
  const { room, ids } = rigged(['wolf', 'snatch', 'plain', 'wolf', 'blend', 'seer']);
  const [w, s, p] = ids;
  awake(room, ids);
  until(room, 'snatch');
  play(room, s, { do: 'pick', id: w });
  morning(room);
  const end = vote(room, { [w]: s, [s]: p, [p]: s });
  assert.deepEqual([end.why, end.winners], ['caught', [w, p]]);
});

test('people leave: a new deal at night, and in the day a wolf who runs away has lost', () => {
  const { room, ids, g } = rigged(['wolf', 'plain', 'seer', 'blend', 'plain', 'wolf', 'owl', 'snatch']);
  awake(room, ids);
  until(room, 'seer');
  room.remove(ids[4]);
  assert.deepEqual([room.phase, g.round, g.again, g.seats.length, g.cast.length], ['deal', 1, true, 4, 7]);
  awake(room, ids);
  morning(room);
  const wolf = ids.slice(0, 4).find((id) => g.cards[id] === 'wolf');
  for (const id of ids.slice(0, 4)) g.cards[id] = id === (wolf ?? ids[1]) ? 'wolf' : 'plain';
  const gone = wolf ?? ids[1];
  play(room, ids.find((x) => x !== gone), { do: 'claim', role: 'plain' });
  room.remove(gone);
  assert.deepEqual([room.phase, g.end.why, g.end.fled, g.end.winners.length], ['dawn', 'fled', gone, 3]);
  assert.ok(room.view(ids.find((x) => x !== gone)).players.some((p) => p.id === gone), 'we still want to know who it was');
  // Too few people left for another night.
  const small = begin(3);
  small.room.remove(small.ids[0]);
  assert.equal(small.room.phase, 'final');
});

test('whoever arrives in the middle of a night plays the next one', () => {
  const { room, ids, g } = begin(4, { rounds: 2 });
  awake(room, ids);
  const late = room.join(sid(9), 'Late').player.id;
  assert.equal(room.view(late).role, 'late');
  assert.ok(!('card' in room.view(late)));
  play(room, late, { do: 'pillow', id: ids[0] });
  morning(room);
  vote(room, {});
  assert.equal(room.view(late).role, 'late');
  room.next();
  assert.deepEqual([room.phase, g.round, g.seats.length, room.view(late).role], ['deal', 2, 5, 'in']);
});

test('sleepy people do not stop the night, and clumsy ones cannot break it', () => {
  let x = 7;
  const rng = () => { x = (x * 16807) % 2147483647; return x / 2147483647; };
  const one = (list) => list[Math.floor(rng() * list.length)];
  for (let k = 0; k < 30; k++) {
    const n = 3 + (k % 10);
    const { room, ids, g } = begin(n, { timer: 'fast', rounds: 2, talk: 2 }, { tv: k % 2 === 0 });
    for (let i = 0; i < 2500 && room.phase !== 'final'; i++) {
      if (k % 5) play(room, one(ids), one([{ do: 'seen' }, { do: 'pick', id: one(ids) }, { do: 'rug', i: one([0, 1, 2, 3, -1, '1']) }, { do: 'pillow', id: one(ids) }, { do: 'claim', role: one(g.cast) }, { do: 'hurry' }, { do: 'vote', id: one([...ids, 'none']) }, {}, { do: 'vote', id: {} }]));
      if (['deal', 'night', 'day', 'judge'].includes(room.phase)) assert.deepEqual([...Object.values(g.cards), ...g.rug].sort(), [...g.cast].sort());
      if (room.phase === 'dawn') room.next();
      if (k === 7 && i === 60) room.remove(ids[2]);
      wait(room, 400);
    }
    assert.equal(room.phase, 'final', `${n} players`);
    room.next();
    assert.equal(room.phase, 'lobby');
  }
});

test('the night goes on from the phones after the server restarts', () => {
  const seal = createSeal('a-key-for-the-test');
  const { room, ids } = rigged(['seer', 'wolf', 'snatch', 'walk', 'owl', 'cousin', 'plain', 'plain', 'clown', 'hunter', 'blend', 'wolf', 'plain', 'wolf', 'plain']);
  const back = () => {
    const save = seal.seal(room.save());
    assert.ok(save.length < MAX_SAVE);
    const again = Table.load(seal.open(save), { now: () => clock });
    for (let i = 0; i < ids.length; i++) again.join(sid(i), 'x');
    return again;
  };
  const same = () => {
    const other = back();
    for (const id of ids) {
      const { remaining: r1, ...a } = room.view(id);
      const { remaining: r2, ...b } = other.view(id);
      assert.deepEqual(b, a);
    }
    return other;
  };
  same();
  awake(room, ids);
  until(room, 'seer');
  play(room, ids[0], { do: 'pick', id: ids[1] });
  const other = same();
  assert.ok(other.deadline - clock >= 15_000, 'time to come back');
  morning(other);
  morning(room);
  same();
  vote(room, { [ids[0]]: ids[1], [ids[1]]: ids[0], [ids[2]]: ids[1] });
  same();
});
