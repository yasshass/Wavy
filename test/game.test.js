import test from 'node:test';
import assert from 'node:assert/strict';
import { Room, pointsFor, MAX_PLAYERS, HOST_TIMEOUT_MS } from '../game.js';
import { SCALES } from '../scales.js';

const sid = (n) => `secret-of-player-${n}`;

function table(n, opts) {
  const room = new Room('TEST', opts);
  const ids = [];
  for (let i = 0; i < n; i++) ids.push(room.join(sid(i), `P${i}`).player.id);
  return { room, ids };
}

function writeAll(room, ids) {
  for (const id of ids) room.setClue(id, `clue ${id}`);
}

test('points follow the 2-3-4-3-2 zone', () => {
  assert.deepEqual([50, 52.5, 53, 57.5, 58, 62.5, 63, 0].map((v) => pointsFor(50, v)),
    [4, 4, 3, 3, 2, 2, 0, 0]);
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
  assert.equal(new Set([...room.players.values()].map((p) => p.color)).size, MAX_PLAYERS);
});

test('a full round: everyone guesses everyone else, both sides score', () => {
  const { room, ids } = table(3);
  room.configure({ rounds: 1 });
  room.start();
  writeAll(room, ids);
  assert.equal(room.phase, 'guess');
  for (const e of room.entries) e.target = 50;
  const [a, b, c] = ids;
  // For a's answer: b hits the centre (4), c misses (0) -> a earns the average, 2.
  room.setGuess(b, a, 50, true);
  room.setGuess(c, a, 90, true);
  // For b's answer: 4 and 3 -> average 3.5, rounded to 4.
  room.setGuess(a, b, 50, true);
  room.setGuess(c, b, 55, true);
  // For c's answer: both miss.
  room.setGuess(a, c, 0, true);
  assert.equal(room.phase, 'guess');
  room.setGuess(b, c, 100, true);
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
    assert.equal(room.view(id).mine.target, room.entryOf(id).target);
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
  room.setGuess(ids[0], ids[0], 50, true);
  room.setGuess(ids[0], ids[1], NaN, true);
  room.setGuess(ids[0], ids[1], '50', true);
  assert.ok(room.entries.every((e) => e.guesses.size === 0));
  room.setGuess(ids[0], ids[1], 400, true);
  assert.equal(room.entryOf(ids[1]).guesses.get(ids[0]).value, 100);
});

test('the scale can be swapped once', () => {
  const { room, ids } = table(3);
  room.start();
  const first = room.entryOf(ids[0]).scale;
  room.swap(ids[0]);
  const second = room.entryOf(ids[0]).scale;
  assert.notEqual(first, second);
  room.swap(ids[0]);
  assert.equal(room.entryOf(ids[0]).scale, second);
});

test('the timer closes a phase and keeps unlocked cursors', () => {
  let now = 0;
  const { room, ids } = table(3, { now: () => now });
  room.configure({ timer: 'fast' });
  room.start();
  room.setClue(ids[0], 'only me');
  now = 60_500; room.tick();
  assert.equal(room.phase, 'clue', 'grace period');
  now = 62_000; room.tick();
  assert.equal(room.phase, 'guess');
  assert.equal(room.entries.length, 1);
  room.setGuess(ids[1], ids[0], room.entries[0].target, false);
  now += 22_000; room.tick();
  assert.equal(room.phase, 'reveal');
  const { guesses, authorPoints } = room.view(ids[2]).reveal;
  assert.equal(guesses.length, 1);
  assert.equal(authorPoints, 4, 'absent guessers do not lower the average');
});

test('a round where nobody writes goes straight to the scores', () => {
  const { room } = table(3);
  room.start();
  room.closePhase();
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
  room.closePhase(); room.next(); room.next(); room.next();
  room.next();
  assert.equal(room.phase, 'clue');
  assert.ok(room.view(late.id).mine);
});

test('someone who left mid-round is still named in the reveal', () => {
  const { room, ids } = table(4);
  room.start();
  writeAll(room, ids);
  room.remove(ids[0]);
  room.closePhase();
  while (room.entries[room.revealIndex].author !== ids[0]) room.next();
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
