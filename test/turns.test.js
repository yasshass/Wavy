import test from 'node:test';
import assert from 'node:assert/strict';
import { Table, MAX_PLAYERS } from '../table.js';
import { GAMES } from '../games/index.js';
import { createSeal, MAX_SAVE } from '../save.js';
import { WORDS, DARES } from '../words/fisa3.js';
import { FORBIDDEN } from '../words/mamnou3.js';
import { WHO, DOES } from '../words/wraya.js';
import { PROVERBS } from '../words/mathal.js';

const sid = (n) => `secret-of-player-${n}`;
let clock = 0;

function table(game, n, settings = {}, { tv = false } = {}) {
  const room = new Table('TEST', { now: () => clock });
  const ids = [];
  for (let i = 0; i < n; i++) ids.push(room.join(sid(i), `P${i}`).player.id);
  if (tv) room.addTv('tv-number-0000001');
  room.choose(game);
  room.configure(settings);
  return { room, ids };
}
const play = (room, id, what) => room.act(id, { t: 'play', n: room.view(id).turn?.n, ...what });
const actor = (room) => room.game.actor;
const mates = (room) => room.present().map((p) => p.id).filter((id) => room.game.role(id) === 'mate');
const rivals = (room) => room.present().map((p) => p.id).filter((id) => room.game.role(id) === 'rival');
const go = (room) => play(room, actor(room), { do: 'go' });
const timeUp = (room) => { clock = room.deadline + 1300; room.tick(); };
const scoreOf = (room, id) => room.players.get(id).score;

/** From the lobby to the first turn. */
function begin(game, n, settings, opts) {
  const t = table(game, n, settings, opts);
  t.room.start();
  if (t.room.phase === 'teams') t.room.next();
  assert.equal(t.room.phase, 'ready');
  return t;
}

test('the cards are complete in both scripts, and never twice the same', () => {
  const check = (w) => {
    assert.ok(w.ar && w.lt, JSON.stringify(w));
    assert.ok(!/[a-z]/i.test(w.ar), `Latin letters in ${w.ar}`);
    assert.ok(!/[\u0600-\u06ff]/.test(w.lt), `Arabic letters in ${w.lt}`);
    assert.ok(!/[ڨ…]/.test(w.ar), `a letter the fonts lack: ${w.ar}`);
  };
  const unique = (list) => assert.equal(new Set(list).size, list.length);
  assert.ok(WORDS.length >= 170 && FORBIDDEN.length >= 80 && WHO.length >= 70 && DOES.length >= 50 && PROVERBS.length >= 50);
  WORDS.forEach((c) => check(c.w));
  DARES.forEach(check);
  for (const c of FORBIDDEN) {
    [c.w, ...c.no].forEach(check);
    assert.equal(c.no.length, 4, c.w.ar);
    assert.ok(c.no.every((x) => x.ar !== c.w.ar && x.lt !== c.w.lt), c.w.ar);
  }
  WHO.forEach(check);
  for (const d of DOES) for (const f of [0, 1]) check({ ar: d.ar[f], lt: d.lt[f] });
  PROVERBS.forEach((p) => p.words.forEach(check));
  for (const k of ['ar', 'lt']) {
    unique(WORDS.map((c) => c.w[k]));
    unique(FORBIDDEN.map((c) => c.w[k]));
    unique(WHO.map((c) => c[k]));
    unique(PROVERBS.map((p) => p.words.map((w) => w[k]).join(' ')));
  }
});

test('the host picks the game, and each game keeps its settings', () => {
  const { room, ids } = table('fisa3', 4, { words: 12, seconds: 30, passes: ['mime', 'nonsense'], teams: 9 });
  assert.deepEqual(room.settings.fisa3, { words: 12, passes: ['mime'], seconds: 30, teams: 2 });
  room.choose('nothing'); room.choose('constructor'); room.choose(undefined);
  assert.equal(room.pick, 'fisa3');
  room.choose('wraya');
  room.configure({ seconds: 30 });
  assert.equal(room.settings.wraya.seconds, 180, 'not a choice of this game');
  const v = room.view(ids[0]);
  assert.deepEqual(v.games.map((g) => g.key), ['mouja', 'serr', 'dhib', 'fisa3', 'mamnou3', 'wraya', 'mathal', 'aki', 'ashra', 'sistam', 'mokh', 'chanchina', 'ini', 'ghamza', 'nokta', 'helwa', 'jadda', 'nas', 'chkoun', 'kethba']);
  assert.ok(v.minutes > 0);
  room.choose('mamnou3');
  assert.ok(room.view(ids[0]).games.find((g) => g.key === room.pick).options.seconds.from.includes(60));
});

test('team games need four people', () => {
  for (const G of Object.values(GAMES)) {
    const { room } = table(G.key, G.minPlayers - 1);
    room.start();
    assert.equal(room.phase, 'lobby', G.key);
  }
});

test('teams are even, can be changed, and must have two people each', () => {
  const { room, ids } = table('fisa3', 7, { teams: 3 });
  room.start();
  const sizes = () => room.view(ids[0]).teams.map((t) => t.ids.length).sort().join();
  assert.equal(sizes(), '2,2,3');
  const [small] = room.game.teams.filter((t) => t.ids.length === 2);
  const other = room.game.teams.findIndex((t) => t !== small);
  play(room, small.ids[0], { do: 'side', side: other });
  assert.equal(room.view(ids[0]).even, false);
  room.next();
  assert.equal(room.phase, 'teams', 'somebody is alone');
  for (const side of ['length', -1, 9, null, undefined, 0.5]) play(room, ids[1], { do: 'side', side });
  assert.equal(room.game.teams.reduce((n, t) => n + t.ids.length, 0), 7);
  play(room, ids[1], { do: 'mix' });
  assert.equal(room.view(ids[0]).even, false, 'only the host mixes');
  play(room, ids[0], { do: 'mix' });
  assert.equal(sizes(), '2,2,3');
  const late = room.join(sid(8), 'late').player.id;
  assert.ok(room.game.teamOf(late) >= 0, 'a newcomer gets a team at once');
  room.next();
  assert.equal(room.phase, 'ready');
});

test('four people make two teams, whatever was chosen', () => {
  const { room } = table('mamnou3', 4, { teams: 4 });
  room.start();
  assert.deepEqual(room.game.teams.map((t) => t.ids.length), [2, 2]);
});

test('fisa3: the word is for the player who performs, never for the TV or the others', () => {
  const { room, ids } = begin('fisa3', 5, {}, { tv: true });
  go(room);
  const me = actor(room);
  const word = room.view(me).card.w.ar;
  assert.ok(WORDS.some((c) => c.w.ar === word));
  for (const id of ids) if (id !== me) assert.ok(!JSON.stringify(room.view(id)).includes(word));
  assert.ok(!JSON.stringify(room.tvView()).includes(word));
  assert.ok(!JSON.stringify(room.tvView()).includes('secret-of'));
  // Passed, and at the end of the turn not found: still a secret.
  play(room, me, { do: 'pass' });
  timeUp(room);
  assert.equal(room.phase, 'recap');
  for (const id of ids) assert.equal(JSON.stringify(room.view(id)).includes(word), id === me, 'only the performer sees what got away');
  assert.ok(!JSON.stringify(room.tvView()).includes(word));
});

test('fisa3: found words count for the team, once, for the word that was on screen', () => {
  const { room } = begin('fisa3', 4, { words: 12 });
  go(room);
  const me = actor(room);
  const [mate] = mates(room);
  const { n } = room.view(me).turn;
  play(room, mate, { do: 'found', by: mate });
  play(room, me, { do: 'found', by: rivals(room)[0] });
  play(room, me, { do: 'found', by: me });
  play(room, me, { do: 'found' });
  assert.equal(room.view(me).turn.points, 0, 'only the performer says it, and only for a team mate');
  room.act(me, { t: 'play', do: 'found', by: mate, n });
  room.act(me, { t: 'play', do: 'found', by: mate, n });
  assert.equal(room.view(me).turn.points, 1, 'a double tap counts once');
  assert.equal(room.view(me).turn.last.by, mate);
  assert.equal(room.tvView().toGo, 11);
  timeUp(room);
  const side = room.game.side;
  assert.equal(room.view(mate).teams[side].score, 1);
  play(room, me, { do: 'go' });
  assert.equal(room.phase, 'ready');
  assert.deepEqual([scoreOf(room, me), scoreOf(room, mate)], [1, 1]);
  assert.notEqual(room.game.side, side, 'the other team plays');
});

test('fisa3: the same words in each pass, and every word is found once per pass', () => {
  const { room, ids } = begin('fisa3', 6, { words: 12, passes: ['say', 'mime'] });
  const seen = [[], []];
  let turns = 0;
  while (room.phase !== 'final' && turns++ < 60) {
    if (room.phase === 'scores') { room.next(); continue; }
    go(room);
    const me = actor(room);
    for (let i = 0; i < 4 && room.phase === 'turn'; i++) {
      const { card } = room.view(me);
      if (i === 1 && !card.last) { play(room, me, { do: 'pass' }); continue; }
      seen[room.game.round - 1].push(card.w.ar);
      play(room, me, { do: 'found', by: mates(room)[0] });
    }
    if (room.phase === 'turn') timeUp(room);
    assert.equal(room.phase, 'recap');
    room.next();
  }
  assert.equal(room.phase, 'final');
  for (const list of seen) assert.equal(new Set(list).size, 12);
  assert.deepEqual([...seen[0]].sort(), [...seen[1]].sort());
  assert.equal(seen[0].length + seen[1].length, 24);
  const { teams, stars } = room.view(ids[0]);
  assert.equal(teams.reduce((n, t) => n + t.score, 0), 24);
  assert.equal(Object.values(stars).reduce((a, b) => a + b, 0), 48, 'one for who told it, one for who found it');
});

test('fisa3: the turn is corrected before it counts', () => {
  const { room } = begin('fisa3', 4, { words: 12, passes: ['say'] });
  go(room);
  const me = actor(room);
  const [mate] = mates(room);
  play(room, me, { do: 'found', by: mate });
  play(room, me, { do: 'pass' });
  timeUp(room);
  const { recap, missed } = room.view(me);
  assert.equal(recap.log.length, 1);
  assert.equal(missed.length, 2, 'the one that was passed and the one on screen');
  play(room, rivals(room)[1], { do: 'fix', i: missed[0].i, by: mate });
  assert.equal(room.view(me).recap.points, 1, 'not anybody can correct');
  play(room, me, { do: 'fix', i: missed[0].i, by: mate });
  assert.equal(room.view(me).recap.points, 2);
  play(room, me, { do: 'fix', i: recap.log[0].i });
  assert.equal(room.view(me).recap.points, 1);
  for (const i of ['length', -1, 99, null]) play(room, me, { do: 'fix', i });
  play(room, me, { do: 'go' });
  assert.equal(room.game.deck.length, 11, 'one word left the box');
  assert.equal(new Set(room.game.deck.map(String)).size, 11);
});

test('fisa3: the last word closes the pass, and passing it changes nothing', () => {
  const { room } = begin('fisa3', 4, { words: 12, passes: ['say'] });
  go(room);
  const me = actor(room);
  for (let i = 0; i < 11; i++) play(room, me, { do: 'found', by: mates(room)[0] });
  assert.equal(room.view(me).card.last, true);
  play(room, me, { do: 'pass' });
  assert.equal(room.phase, 'turn');
  play(room, me, { do: 'found', by: mates(room)[0] });
  assert.equal(room.phase, 'recap');
  room.next();
  assert.equal(room.phase, 'final');
});

test('fisa3: 60 words are found even when the table has seen nearly everything', () => {
  const { room } = table('fisa3', 4, { words: 60 });
  for (let i = 0; i < WORDS.length - 5; i++) room.usedBy('fisa3').add(i);
  room.start();
  assert.equal(new Set(room.game.words).size, 60);
});

test('their own cards come out first, once, and stay when the game had no room for them', () => {
  const { room, ids } = table('fisa3', 4, { words: 12 });
  room.addOwn(ids[1], 'باب الثلّاجة');
  room.addOwn(ids[1], 'باب الثلّاجة');
  room.addOwn(ids[1], '   ');
  assert.equal(room.view(ids[1]).myOwn.length, 1);
  assert.equal(room.view(ids[2]).own[room.pick] ?? 0, 1);
  assert.equal(room.view(ids[2]).myOwn.length, 0);
  room.choose('wraya');
  assert.equal(room.view(ids[1]).own[room.pick] ?? 0, 0, 'each game has its own cards');
  room.addOwn(ids[0], 'جمل', '');
  assert.equal(room.view(ids[0]).own[room.pick] ?? 0, 0, 'both halves are needed');
  room.addOwn(ids[0], 'عمّي', 'يشوي في الحوت');
  room.choose('mamnou3');
  room.addOwn(ids[0], 'بيتنا', ' حيط، باب,  سقف ,,');
  assert.equal(room.view(ids[0]).myOwn.find((o) => o.game === 'mamnou3').b, 'حيط، باب، سقف');
  room.choose('mathal');
  room.addOwn(ids[0], 'وحدة');
  assert.equal(room.view(ids[0]).own[room.pick] ?? 0, 0, 'one word is no proverb');
  room.choose('fisa3');
  room.start();
  assert.ok(room.game.words.some((w) => w.w?.ar === 'باب الثلّاجة'));
  assert.equal(room.ownOf('fisa3').length, 0);
  assert.equal(room.own.length, 2, 'the cards of the other games are still there');
});

test('mamnou3: the other team sees the forbidden words and blows the horn', () => {
  const { room } = begin('mamnou3', 5, { minus: true });
  go(room);
  const me = actor(room);
  const [mate] = mates(room);
  const [rival] = rivals(room);
  const { card } = room.view(me);
  assert.equal(card.no.length, 4);
  assert.deepEqual(room.view(rival).card, card);
  assert.equal(room.view(mate).card, null);
  assert.equal(room.tvView().card, null);
  assert.ok(!JSON.stringify(room.view(mate)).includes(card.w.ar));
  play(room, mate, { do: 'buzz', w: 1 });
  play(room, me, { do: 'buzz', w: 1 });
  assert.equal(room.view(me).turn.last, null, 'only the other team has a horn');
  play(room, rival, { do: 'buzz', w: 2 });
  const { last } = room.view(mate).turn;
  assert.deepEqual([last.kind, last.by, last.slip.ar], ['buzz', rival, card.no[1].ar]);
  assert.equal(room.view(me).turn.points, -1);
  play(room, me, { do: 'found', by: mate });
  play(room, me, { do: 'found', by: mate });
  play(room, me, { do: 'pass' });
  assert.equal(room.view(me).turn.points, 1);
  play(room, rival, { do: 'buzz', w: 'length' });
  assert.equal(room.view(mate).turn.last.slip, null);
  timeUp(room);
  const buzzed = room.view(me).recap.log.filter((e) => e.kind === 'buzz');
  play(room, me, { do: 'fix', i: buzzed[0].i, by: mate });
  assert.equal(room.view(me).recap.points, 2, 'the horn was wrong');
  play(room, me, { do: 'fix', i: buzzed[0].i });
  assert.equal(room.view(me).recap.points, 0);
});

test('mamnou3: every team plays the same number of turns', () => {
  const { room } = begin('mamnou3', 7, { rounds: 2, teams: 3 });
  const turns = [0, 0, 0];
  const people = {};
  while (room.phase !== 'final') {
    if (room.phase === 'ready') {
      turns[room.game.side]++;
      people[actor(room)] = (people[actor(room)] ?? 0) + 1;
      go(room); timeUp(room);
    }
    room.next();
  }
  assert.deepEqual(turns, [6, 6, 6]);
  assert.equal(Object.keys(people).length, 7, 'everybody had a turn');
});

test('wraya: everybody sees the card except the one it is about', () => {
  for (const tv of [true, false]) {
    const { room } = begin('wraya', 4, {}, { tv });
    const before = clock;
    go(room);
    const me = actor(room);
    const [a, b] = mates(room);
    const { halves } = room.view(a).card;
    assert.equal(halves.length, 2);
    assert.equal(room.view(me).card === null, tv, 'without a TV the phone goes on the forehead');
    if (tv) assert.ok(!JSON.stringify(room.view(me)).includes(halves[0].ar));
    assert.deepEqual(room.tvView().card.halves, halves);
    assert.equal((room.deadline - before) / 1000, tv ? 180 : 184, 'time to put the phone on the forehead');
    play(room, me, { do: 'found', half: 0 });
    assert.equal(room.view(me).turn.points, 0, 'the player does not judge');
    play(room, a, { do: 'found', half: 0 });
    play(room, b, { do: 'found', half: 0 });
    for (const half of [2, '1', null, 'length']) play(room, b, { do: 'found', half });
    assert.equal(room.view(me).turn.points, 1);
    play(room, b, { do: 'found', half: 1 });
    assert.equal(room.view(me).turn.points, 2);
    assert.notDeepEqual(room.view(a).card.halves, halves, 'next card');
    play(room, a, { do: 'found', half: 1 });
    play(room, a, { do: 'pass' });
    timeUp(room);
    const { log, points } = room.view(me).recap;
    assert.equal(points, 3, 'half a card is worth half');
    assert.deepEqual(log.map((e) => e.kind), ['ok', 'pass', 'time']);
    play(room, me, { do: 'fix', i: 2, half: 0 });
    play(room, me, { do: 'fix', i: 0, half: 0 });
    play(room, me, { do: 'fix', i: 1, half: 5 });
    assert.equal(room.view(me).recap.points, 3);
    play(room, me, { do: 'go' });
    assert.equal(scoreOf(room, me), 3);
  }
});

test('wraya: "he" and "she" agree with the verb, and nobody gets the card they wrote', () => {
  const { room, ids } = table('wraya', 3);
  for (let i = 0; i < 6; i++) room.addOwn(ids[0], `شيء ${i}`, `يعمل ${i}`);
  room.start();
  for (let turn = 0; turn < 3; turn++) {
    go(room);
    const me = actor(room);
    for (let i = 0; i < 12; i++) {
      const [who, does] = room.view(mates(room)[0]).card.halves;
      if (me === ids[0]) assert.ok(!who.ar.startsWith('شيء'));
      const w = WHO.find((x) => x.ar === who.ar);
      if (w) assert.ok(DOES.some((d) => d.ar[w.f ? 1 : 0] === does.ar && d.lt[w.f ? 1 : 0] === does.lt));
      play(room, mates(room)[0], { do: 'pass' });
    }
    timeUp(room);
    room.next();
  }
  assert.equal(room.phase, 'final');
});

test('wraya: no action comes back before all of them have been out, also after a restart', () => {
  const { room } = begin('wraya', 4, { rounds: 3 });
  const seen = [];
  for (let k = 0; seen.length < DOES.length; k++) {
    if (room.phase === 'ready') go(room); else play(room, mates(room)[0], { do: 'pass' });
    seen.push(room.game.does);
    if (k % 9 === 8) {
      timeUp(room);
      while (room.phase !== 'ready') room.next();
    }
  }
  assert.equal(new Set(seen).size, DOES.length);

  const other = begin('wraya', 4).room;
  go(other);
  const again = Table.load(structuredClone(other.save()), { now: () => clock });
  assert.equal(again.game.todo.length, DOES.length - 1);
  assert.deepEqual(again.game.todo, other.game.todo);
  // A table that was saved before this rule existed.
  const old = structuredClone(other.save());
  const without = (x) => { if (x && typeof x === 'object') { delete x.todo; Object.values(x).forEach(without); } };
  without(old);
  const older = Table.load(old, { now: () => clock });
  older.game.deal();
  assert.ok(DOES[older.game.does]);
});

test('mathal: the words light up for everybody, the finder and the performer score', () => {
  const { room } = begin('mathal', 3, {}, { tv: true });
  go(room);
  const me = actor(room);
  const [a, b] = mates(room);
  const { words, canSwap } = room.view(me).card;
  assert.ok(words.every(Boolean) && canSwap);
  const hidden = room.view(a).card.words;
  assert.equal(hidden.length, words.length);
  assert.ok(hidden.some((w) => !w));
  assert.equal(room.view(a).card.canSwap, undefined);
  const w = hidden.indexOf(null);
  for (const bad of ['length', -1, 99, null]) play(room, me, { do: 'word', w: bad });
  play(room, a, { do: 'word', w });
  assert.equal(room.view(b).card.words[w], null, 'only the performer lights a word');
  play(room, me, { do: 'word', w });
  assert.deepEqual(room.view(b).card.words[w], words[w]);
  assert.deepEqual(room.tvView().card.words[w], words[w]);
  play(room, me, { do: 'pass' });
  assert.notDeepEqual(room.view(me).card.words, words, 'one proverb can be swapped');
  const second = room.view(me).card.words;
  play(room, me, { do: 'pass' });
  assert.deepEqual(room.view(me).card.words, second, 'but only one');
  play(room, me, { do: 'found', by: a });
  assert.equal(room.phase, 'recap');
  play(room, me, { do: 'fix', i: 0, by: b });
  play(room, me, { do: 'go' });
  assert.deepEqual([me, a, b].map((id) => scoreOf(room, id)), [1, 0, 1]);
});

test('mathal: whoever wrote a proverb performs it', () => {
  const { room, ids } = table('mathal', 4);
  room.addOwn(ids[2], 'اللي يجي بكري ياكل سخون');
  room.start();
  for (let i = 0; i < 4; i++) {
    go(room);
    const line = room.view(actor(room)).card.words.map((w) => w.ar).join(' ');
    assert.equal(line === 'اللي يجي بكري ياكل سخون', actor(room) === ids[2]);
    timeUp(room); room.next();
  }
  assert.equal(room.own.length, 0);
});

test('a turn does not wait for somebody who left, nor for somebody asleep', () => {
  const { room, ids } = begin('wraya', 5);
  const first = actor(room);
  room.remove(first);
  assert.equal(room.phase, 'ready');
  assert.notEqual(actor(room), first);
  go(room);
  const second = actor(room);
  room.remove(second);
  assert.equal(room.phase, 'recap');
  assert.ok(room.view(room.hostId).players.some((p) => p.id === second), 'the recap still names them');
  room.next();
  const third = actor(room);
  room.skip();
  assert.equal(room.phase, 'ready');
  assert.notEqual(actor(room), third, 'the host goes on without them');
  assert.equal(ids.length, 5);
});

test('latecomers play from the next turn, in the smallest team', () => {
  const { room } = begin('mamnou3', 5);
  const small = room.game.teams.findIndex((t) => t.ids.length === 2);
  go(room);
  const late = room.join(sid(20), 'late').player.id;
  assert.equal(room.view(late).role, 'crowd');
  assert.equal(room.view(late).card, null);
  play(room, late, { do: 'buzz', w: 0 });
  assert.equal(room.game.log.length, 0);
  timeUp(room); room.next();
  assert.equal(room.game.teamOf(late), small);
});

test('when a team empties, the others share or take in the last one', () => {
  const { room, ids } = begin('mamnou3', 6, { teams: 3 });
  const gone = room.game.teams[(room.game.side + 1) % 3].ids[0];
  room.remove(gone);
  go(room); timeUp(room); room.next();
  assert.equal(room.phase, 'ready');
  const sizes = room.view(room.hostId).teams.map((t) => t.ids.length).sort();
  assert.deepEqual(sizes, [0, 2, 3], 'the one who was alone found a team');
  for (const id of ids.filter((x) => x !== gone && x !== room.hostId).slice(0, 2)) room.remove(id);
  while (room.phase !== 'final') { if (room.phase === 'ready') { go(room); timeUp(room); } room.next(); }
  assert.equal(room.phase, 'final', 'three people are not two teams');
});

test('the host can stop a game and choose another one', () => {
  const { room, ids } = begin('fisa3', 4);
  room.stop();
  assert.equal(room.phase, 'lobby');
  room.choose('mathal');
  room.start();
  assert.equal(room.phase, 'ready');
  assert.equal(room.view(ids[0]).pick, 'mathal');
});

test('full tables of every timed game reach the end, with 3 to 12 people and random taps', () => {
  for (const G of ['fisa3', 'mamnou3', 'wraya', 'mathal'].map((key) => GAMES[key])) {
    for (const n of [G.minPlayers, 7, MAX_PLAYERS]) {
      const { room, ids } = table(G.key, n, { words: 12, rounds: 2, teams: 4 });
      room.start();
      let steps = 0;
      while (room.phase !== 'final' && steps++ < 4000) {
        if (room.phase === 'ready') go(room);
        else if (room.phase === 'turn') {
          if (Math.random() < 0.15) { timeUp(room); continue; }
          const id = Math.random() < 0.5 ? actor(room) : ids[Math.floor(Math.random() * n)];
          const what = ['found', 'found', 'pass', 'buzz', 'word'][Math.floor(Math.random() * 5)];
          play(room, id, { do: what, by: mates(room)[Math.floor(Math.random() * n)], w: Math.floor(Math.random() * 7), half: Math.floor(Math.random() * 2) });
        } else room.next();
      }
      assert.equal(room.phase, 'final', `${G.key} with ${n}`);
      room.next();
      assert.equal(room.phase, 'lobby');
    }
  }
});

test('a restart in the middle of a turn loses nothing, and the copy stays small', () => {
  const seal = createSeal('k');
  for (const key of ['fisa3', 'mamnou3', 'wraya', 'mathal']) {
    const { room, ids } = table(key, 12, { words: 60 });
    for (const game of Object.keys(GAMES)) {
      room.choose(game);
      for (const [i, id] of ids.entries()) for (let k = 0; k < 9; k++) room.addOwn(id, `حاجة عجيبة ${i} رقم ${k} برشا`, `كلمة ${k}${i}، لازم ما نقولوها، ${i * 7919 + k * 104729}`);
    }
    assert.equal(room.own.length, 150);
    room.choose(key);
    room.start();
    if (room.phase === 'teams') room.next();
    go(room);
    play(room, actor(room), { do: 'found', by: mates(room)[0] });
    if (room.phase === 'recap') { room.next(); go(room); }
    const save = seal.seal(room.save());
    assert.ok(save.length < MAX_SAVE, `${key}: ${save.length}`);
    const back = Table.load(seal.open(save), { now: () => clock });
    for (const id of ids) back.setConnected(id, true);
    for (const id of ids) {
      const [a, b] = [room.view(id), back.view(id)];
      assert.ok(b.remaining >= 30_000);
      assert.deepEqual({ ...b, remaining: 0 }, { ...a, remaining: 0 });
    }
    timeUp(back);
    assert.equal(back.phase, 'recap');
  }

  // Against the clock, a restart gives no time back.
  const { room } = begin('mamnou3', 4, { seconds: 60 });
  go(room);
  clock = room.deadline - 12_000;
  const late = Table.load(structuredClone(room.save()), { now: () => clock });
  assert.equal(late.deadline - clock, 12_000);
});

test('tables saved before there were several games still open', () => {
  const { room, ids } = table('mouja', 3);
  room.addOwn(ids[0], 'بارد', 'سخون');
  const old = room.save();
  old.used = [1, 2, 3];
  for (const o of old.own) delete o.game;
  for (const k of ['fisa3', 'mamnou3', 'wraya', 'mathal']) delete old.settings[k];
  assert.ok(Table.accepts(old, clock));
  const back = Table.load(structuredClone(old), { now: () => clock });
  assert.deepEqual([...back.usedBy('mouja')], [1, 2, 3]);
  assert.equal(back.view(ids[0]).myOwn.length, 1);
  back.choose('fisa3');
  assert.equal(back.settings.fisa3.words, 20);
});
