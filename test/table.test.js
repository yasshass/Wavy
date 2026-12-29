import test from 'node:test';
import assert from 'node:assert/strict';
import { Table, MAX_PLAYERS, HOST_TIMEOUT_MS } from '../table.js';
import { pointsFor } from '../games/mouja.js';
import { SCALES, THEMES } from '../scales.js';

const sid = (n) => `secret-of-player-${n}`;

function table(n, opts) {
  const room = new Table('TEST', opts);
  const ids = [];
  for (let i = 0; i < n; i++) ids.push(room.join(sid(i), `P${i}`).player.id);
  return { room, ids };
}

const clue = (room, id, text) => room.act(id, { t: 'clue', text });
const guess = (room, id, author, value, lock) => room.act(id, { t: 'guess', id: author, value, lock });

function writeAll(room, ids) {
  for (const id of ids) clue(room, id, `clue ${id}`);
}

test('points follow the 2-3-4-3-2 zone', () => {
  assert.deepEqual([50, 52.5, 53, 57.5, 58, 62.5, 63, 0].map((v) => pointsFor(50, v)),
    [4, 4, 3, 3, 2, 2, 0, 0]);
});

test('every theme can deal a hand to a full table', () => {
  for (const s of SCALES) assert.ok(THEMES.includes(s.theme));
  for (const k of THEMES) assert.ok(SCALES.filter((s) => s.theme === k).length > MAX_PLAYERS, k);
});

test('scales are complete and unique in both scripts', () => {
  assert.ok(SCALES.length >= 200);
  for (const s of SCALES) for (const k of ['ar', 'lt']) {
    assert.equal(s[k].length, 2);
    assert.ok(s[k].every((x) => x && x.length <= 28), s[k].join('|'));
  }
  for (const k of ['ar', 'lt']) {
    // Turning a scale around does not make a new one.
    assert.equal(new Set(SCALES.map((s) => [...s[k]].sort().join('|'))).size, SCALES.length);
  }
  for (const s of SCALES) {
    assert.ok(!/[a-z]/i.test(s.ar.join('')), `Latin letters in ${s.ar}`);
    assert.ok(!/[\u0600-\u06ff]/.test(s.lt.join('')), `Arabic letters in ${s.lt}`);
    assert.ok(!s.ar.join('').includes('ڨ'), `the fonts have no ڨ: ${s.ar}`);
  }
});

test('needs three connected players to start', () => {
  const { room } = table(2);
  room.start();
  assert.equal(room.phase, 'lobby');
  room.join(sid(2), 'P2');
  room.start();
  assert.equal(room.phase, 'clue');
});

test('names are cleaned and made unique, and the table has a limit', () => {
  const { room } = table(1);
  assert.equal(room.join(sid(50), ' \u202e  ').error, 'name');
  assert.equal(room.join(sid(51), ' p0 ').player.name, 'p0 2');
  for (let i = 2; i < MAX_PLAYERS; i++) assert.ok(room.join(sid(i), 'x').player);
  assert.equal(room.join(sid(99), 'late').error, 'full');
  assert.equal(new Set([...room.players.values()].map((p) => p.head)).size, MAX_PLAYERS);
});

test('a full round: everyone guesses everyone else, both sides score', () => {
  const { room, ids } = table(3);
  room.configure({ rounds: 1 });
  room.start();
  writeAll(room, ids);
  assert.equal(room.phase, 'guess');
  for (const e of room.game.entries) e.target = 50;
  const [a, b, c] = ids;
  // For a's answer: b hits the centre (4), c misses (0) -> a earns the average, 2.
  guess(room, b, a, 50, true);
  guess(room, c, a, 90, true);
  // For b's answer: 4 and 3 -> average 3.5, rounded to 4.
  guess(room, a, b, 50, true);
  guess(room, c, b, 55, true);
  // For c's answer: both miss.
  guess(room, a, c, 0, true);
  assert.equal(room.phase, 'guess');
  guess(room, b, c, 100, true);
  assert.equal(room.phase, 'reveal');
  room.next(); room.next();
  assert.equal(room.phase, 'reveal');
  room.next();
  assert.equal(room.phase, 'final');
  assert.deepEqual(ids.map((id) => room.players.get(id).score), [2 + 4, 4 + 4, 0 + 3]);
});

test('a phone never receives someone else\'s zone before the reveal', () => {
  const { room, ids } = table(4);
  room.start();
  for (const id of ids) {
    const json = JSON.stringify(room.view(id));
    assert.equal(json.match(/"target"/g).length, 1);
    assert.equal(room.view(id).mine.target, room.game.entryOf(id).target);
    assert.ok(!json.includes('secret-of'));
  }
  writeAll(room, ids);
  for (const id of ids) {
    const v = room.view(id);
    assert.ok(!JSON.stringify(v).includes('target'));
    assert.equal(v.cards.length, 3);
    assert.ok(v.cards.every((c) => c.id !== id));
  }
});

test('nobody can guess their own answer or send a broken value', () => {
  const { room, ids } = table(3);
  room.start();
  writeAll(room, ids);
  guess(room, ids[0], ids[0], 50, true);
  guess(room, ids[0], ids[1], NaN, true);
  guess(room, ids[0], ids[1], '50', true);
  assert.ok(room.game.entries.every((e) => e.guesses.size === 0));
  guess(room, ids[0], ids[1], 400, true);
  assert.equal(room.game.entryOf(ids[1]).guesses.get(ids[0]).value, 100);
});

test('the scale can be swapped once', () => {
  const { room, ids } = table(3);
  room.start();
  const first = room.game.entryOf(ids[0]).scale;
  room.act(ids[0], { t: 'swap' });
  const second = room.game.entryOf(ids[0]).scale;
  assert.notEqual(first, second);
  room.act(ids[0], { t: 'swap' });
  assert.equal(room.game.entryOf(ids[0]).scale, second);
});

test('the timer closes a phase and keeps unlocked cursors', () => {
  let now = 0;
  const { room, ids } = table(3, { now: () => now });
  room.configure({ timer: 'fast' });
  room.start();
  clue(room, ids[0], 'only me');
  now = 60_500; room.tick();
  assert.equal(room.phase, 'clue', 'grace period');
  now = 62_000; room.tick();
  assert.equal(room.phase, 'guess');
  assert.equal(room.game.entries.length, 1);
  guess(room, ids[1], ids[0], room.game.entries[0].target, false);
  now += 22_000; room.tick();
  assert.equal(room.phase, 'reveal');
  const { guesses, authorPoints } = room.view(ids[2]).reveal;
  assert.equal(guesses.length, 1);
  assert.equal(authorPoints, 4, 'absent guessers do not lower the average');
});

test('a round where nobody writes goes straight to the scores', () => {
  const { room } = table(3);
  room.start();
  room.skip();
  assert.equal(room.phase, 'scores');
});

test('coming back keeps the seat and the score', () => {
  const { room, ids } = table(3);
  room.start();
  room.players.get(ids[1]).score = 7;
  room.setConnected(ids[1], false);
  const { player } = room.join(sid(1), 'other name');
  assert.equal(player.id, ids[1]);
  assert.equal(player.name, 'P1');
  assert.equal(player.score, 7);
  assert.ok(player.connected);
});

test('leaving does not block the others; latecomers wait for the next round', () => {
  const { room, ids } = table(4);
  room.start();
  const late = room.join(sid(9), 'late').player;
  assert.equal(room.view(late.id).mine, undefined);
  writeAll(room, ids.slice(0, 3));
  assert.equal(room.phase, 'clue');
  room.remove(ids[3]);
  assert.equal(room.phase, 'guess');
  assert.equal(room.view(late.id).cards, undefined);
  room.skip(); room.next(); room.next(); room.next();
  room.next();
  assert.equal(room.phase, 'clue');
  assert.ok(room.view(late.id).mine);
});

test('someone who left mid-round is still named in the reveal', () => {
  const { room, ids } = table(4);
  room.start();
  writeAll(room, ids);
  room.remove(ids[0]);
  room.skip();
  while (room.game.entries[room.game.at].author !== ids[0]) room.next();
  assert.ok(room.view(ids[1]).players.some((p) => p.id === ids[0] && p.left));
});

test('the host role moves on when the host leaves or stays offline', () => {
  let now = 0;
  const { room, ids } = table(4, { now: () => now });
  room.setConnected(ids[0], false);
  now = HOST_TIMEOUT_MS - 1; assert.equal(room.tick(), false);
  now = HOST_TIMEOUT_MS + 1; assert.equal(room.tick(), true);
  assert.equal(room.hostId, ids[1]);
  room.remove(ids[1]);
  assert.equal(room.hostId, ids[2], 'skips the offline player');
});

test('with one player left the table returns to the lobby', () => {
  const { room, ids } = table(3);
  room.start();
  room.remove(ids[0]); room.remove(ids[1]);
  assert.equal(room.phase, 'lobby');
  assert.equal(room.players.size, 1);
});

test('playing together, everybody argues about the same answer, one at a time', () => {
  const { room, ids } = table(4);
  room.configure({ pace: 'together' });
  room.addTv('tv-number-one-000');
  room.configure({ rounds: 1 });
  room.start();
  writeAll(room, ids);
  for (let i = 0; i < 4; i++) {
    assert.equal(room.phase, 'guess');
    const { author } = room.game.entries[i];
    const others = ids.filter((id) => id !== author);
    assert.equal(room.view(author).yours.target, room.game.entries[i].target);
    assert.equal(room.view(author).cards, undefined);
    assert.ok(others.every((id) => room.view(id).cards.length === 1 && room.view(id).cards[0].id === author));
    // Another answer cannot be guessed in advance.
    guess(room, others[0], others[1], 50, true);
    assert.equal(room.game.entryOf(others[1]).guesses.has(others[0]), i > room.game.entries.findIndex((e) => e.author === others[1]));
    for (const id of others) guess(room, id, author, 50, true);
    assert.equal(room.phase, 'reveal');
    assert.equal(room.tvView().reveal.id, author);
    room.next();
  }
  assert.equal(room.phase, 'final');
});

test('everybody places all the answers before the first reveal, with or without a TV', () => {
  for (const tv of [false, true]) {
    const { room, ids } = table(4);
    if (tv) room.addTv('tv-number-one-000');
    room.start();
    writeAll(room, ids);
    const authors = room.game.entries.map((e) => e.author);
    for (const id of ids) assert.deepEqual(room.view(id).cards.map((c) => c.id), authors.filter((a) => a !== id));
    const turns = ids.flatMap((id) => authors.filter((a) => a !== id).map((a) => [id, a]));
    for (const [id, author] of turns) {
      assert.equal(room.phase, 'guess', 'nothing is revealed while somebody is still guessing');
      guess(room, id, author, 50, true);
    }
    const shown = [];
    while (room.phase === 'reveal') { shown.push(room.tvView().reveal.id); room.next(); }
    assert.deepEqual(shown, authors, 'then one after the other, without going back to guessing');
    assert.equal(room.phase, 'scores');
  }
});

test('one answer at a time only when the host asks for it', () => {
  const play = (patch, tv) => {
    const { room, ids } = table(3);
    room.configure(patch);
    if (tv) room.addTv('tv-number-one-000');
    room.start();
    writeAll(room, ids);
    return room.game.together;
  };
  assert.equal(play({}, true), false);
  assert.equal(play({ pace: 'auto' }, true), false, 'a choice that no longer exists');
  assert.equal(play({ pace: 'together' }, false), true);
  assert.equal(play({ pace: 'together' }, true), true);
});

test('a table saved before the pace became a choice goes on with the usual one', () => {
  const { room } = table(3);
  room.configure({ rounds: 5, timer: 'fast', themes: ['food'] });
  const data = JSON.parse(JSON.stringify(room.save()));
  data.settings.mouja.pace = 'auto';
  assert.deepEqual(Table.load(data).settings.mouja, { rounds: 5, timer: 'fast', pace: 'own', themes: ['food'] });
});

test('the TV never receives a zone, a cursor or a secret id before the reveal', () => {
  for (const pace of ['own', 'together']) {
    const { room, ids } = table(4);
    room.configure({ pace });
    room.addTv('tv-number-one-000');
    room.addOwn(ids[1], 'mine', 'alone');
    const seen = [JSON.stringify(room.tvView())];
    room.start();
    seen.push(JSON.stringify(room.tvView()));
    writeAll(room, ids);
    room.act(ids[0], { t: 'guess', id: room.game.entries.find((e) => e.author !== ids[0]).author, value: 12.3, lock: true });
    seen.push(JSON.stringify(room.tvView()));
    assert.ok(!seen.slice(0, 2).join().includes('alone'), 'a new scale stays a surprise');
    for (const json of seen) {
      for (const secret of ['target', '12.3', 'secret-of', 'tv-number', '"sid"']) {
        assert.ok(!json.includes(secret), `${pace}: ${secret}`);
      }
    }
  }
});

test('scales written by the players come out first and only once', () => {
  const { room, ids } = table(4, { rng: () => 0.999 });
  for (const [a, b] of [['a1', 'b1'], ['a1', 'b1'], ['x', 'x'], ['', 'y'], ['a2', 'b2']]) room.addOwn(ids[0], a, b);
  assert.equal(room.own.length, 2);
  assert.deepEqual(room.view(ids[0]).myOwn.map((o) => o.a), ['a1', 'a2']);
  assert.deepEqual(room.view(ids[1]).myOwn, [], 'a surprise for the others');
  room.dropOwn(ids[1], room.own[0].n);
  assert.equal(room.own.length, 2, 'only the author can take one back');
  room.start();
  const dealt = room.game.entries.map((e) => e.scale.lt[0]);
  assert.ok(dealt.includes('a1') && dealt.includes('a2'));
  assert.equal(room.own.length, 0);
});

test('only the chosen themes are dealt, and nothing twice until all were seen', () => {
  const { room, ids } = table(4);
  room.configure({ themes: ['nope'] });
  assert.deepEqual(room.settings.mouja.themes, THEMES, 'never without any theme');
  room.configure({ themes: ['food'], rounds: 5 });
  const seen = [];
  room.start();
  for (;;) {
    seen.push(...room.game.entries.map((e) => e.n));
    writeAll(room, ids);
    room.skip();
    while (room.phase === 'reveal') room.next();
    if (room.phase === 'final') break;
    room.next();
  }
  assert.equal(seen.length, 20);
  assert.equal(new Set(seen).size, 20);
  assert.ok(seen.every((n) => SCALES[n].theme === 'food'));
});

test('a head belongs to one player and can only change in the lobby', () => {
  const { room, ids } = table(3);
  const [a, b] = ids.map((id) => room.players.get(id));
  const mine = a.head;
  room.setHead(a.id, b.head);
  assert.equal(a.head, mine);
  const free = [...Array(12).keys()].find((i) => ![...room.players.values()].some((p) => p.head === i));
  room.setHead(a.id, free);
  assert.equal(a.head, free);
  room.start();
  room.setHead(a.id, mine);
  assert.equal(a.head, free);
});

test('a saved table goes on exactly where it was, in every phase', () => {
  let now = 1000;
  const { room, ids } = table(4, { now: () => now });
  room.configure({ rounds: 2, timer: 'slow', pace: 'together' });
  room.addTv('tv-number-one-000');
  room.addOwn(ids[2], 'left end', 'right end');
  const visible = (r) => ids.map((id) => r.view(id)).concat(r.tvView());
  const check = () => {
    const again = Table.load(JSON.parse(JSON.stringify(room.save())), { now: () => now });
    for (const id of ids) again.setConnected(id, true);
    again.tvs.set('tv-number-one-000', true);
    assert.deepEqual(visible(again), visible(room), room.phase);
    return again;
  };
  check();
  room.start(); check();
  writeAll(room, ids);
  const seen = new Set();
  while (room.phase !== 'final') {
    seen.add(room.phase);
    check();
    if (room.phase === 'guess') {
      const { author } = room.game.entries[room.game.at];
      for (const id of ids) guess(room, id, author, 40, true);
    } else if (room.phase === 'clue') writeAll(room, ids);
    else room.next();
  }
  assert.deepEqual([...seen].sort(), ['clue', 'guess', 'reveal', 'scores']);
  const again = check();
  again.next();
  assert.equal(again.phase, 'lobby');
  assert.ok(Table.accepts(room.save(), now));
  assert.ok(!Table.accepts(room.save(), now + 8 * 24 * 3600_000), 'too old');
  assert.ok(!Table.accepts({ ...room.save(), v: 0 }, now), 'made by another version');
});
