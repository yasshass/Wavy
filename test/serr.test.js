import test from 'node:test';
import assert from 'node:assert/strict';
import { Table } from '../table.js';
import { Serr, CAT, POT } from '../games/serr.js';
import { near, plain } from '../public/plain.js';
import { WORDS } from '../words/serr.js';

/** Always the same game, whatever the day. */
function dice(seed) {
  let x = seed;
  return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; };
}

function open(count, settings = {}, seed = 7) {
  let time = 1_000_000;
  const table = new Table('ABCD', { rng: dice(seed), now: () => time });
  for (let i = 1; i <= count; i++) table.join(`s${i}`, `P${i}`);
  table.choose('serr');
  table.configure(settings);
  const play = (id, m) => table.act(id, { t: 'play', step: table.step, n: table.game.n, ...m });
  return { table, play, wait: (s) => { time += s * 1000; table.tick(); } };
}

/** Sits everybody down and begins the first round. */
function begin(count, settings, seed) {
  const x = open(count, settings, seed);
  x.table.start();
  x.table.next();
  const { table, play } = x;
  const g = table.game;
  return {
    ...x,
    g,
    captain: () => g.captains[g.side],
    team: () => g.guessers(g.side),
    closed: (k) => g.cells.findIndex((c) => c.k === k && !c.on),
    say: (count_ = 1, text = 'زززز') => play(g.captains[g.side], { do: 'hint', text, count: count_ }),
    /** The whole team agrees on a shutter and opens it. */
    pull(w) {
      const people = g.guessers(g.side);
      for (const id of people) play(id, { do: 'vote', w });
      play(people[0], { do: 'open', w });
    },
  };
}

test('the words of the wall are short, written in both scripts and never twice', () => {
  for (const script of ['ar', 'lt']) assert.equal(new Set(WORDS.map((x) => plain(x.w[script]))).size, WORDS.length);
  for (const { w } of WORDS) {
    assert.ok(/^[\u0600-\u06ff]+$/.test(w.ar) && [...w.ar].length <= 9, w.ar);
    assert.ok(/^[a-z0-9é]+$/i.test(w.lt) && w.lt.length <= 10, w.lt);
  }
  assert.ok(WORDS.length >= 500);
});

test('every wall mixes the themes, and no word comes back before the others have been out', () => {
  for (const words of [16, 20, 25]) {
    const { g } = begin(4, { words, rounds: 4 }, words);
    const seen = new Set();
    for (let round = 0; round < 12; round++) {
      const wall = g.pickCards(words);
      const count = {};
      for (const card of wall) {
        const { t } = g.read(card);
        count[t] = (count[t] ?? 0) + 1;
        assert.ok(!seen.has(card), `${g.read(card).w.lt} again`);
        seen.add(card);
      }
      assert.ok(Math.max(...Object.values(count)) <= Math.ceil(words / 10));
    }
    // Even when nearly everything has been seen, a wall is always complete.
    for (let i = 0; i < 60; i++) assert.equal(new Set(g.pickCards(words).map((c) => plain(g.read(c).w.ar))).size, words);
  }
});

test('the wall: one word more for the team that starts, the pots asked for, cats for the rest', () => {
  for (const [words, many] of [[16, 6], [20, 7], [25, 9]]) {
    for (const pots of [0, 1, 3]) {
      const { g } = begin(4, { words, pots }, words + pots + 1);
      const count = (k) => g.cells.filter((c) => c.k === k).length;
      assert.deepEqual([g.cells.length, count(g.side), count(1 - g.side), count(POT)], [words, many, many - 1, pots]);
      assert.equal(count(CAT), words - 2 * many + 1 - pots);
      assert.equal(new Set(g.cells.map((c) => plain(g.read(c.card).w.ar))).size, words);
    }
  }
});

test('only the two captains ever receive the map', () => {
  const { table, g, say, closed, pull } = begin(8);
  const secret = (view) => view.map !== undefined || view.wall.some((c) => c.k !== null && !c.on);
  const check = () => {
    for (const p of table.present()) assert.equal(secret(table.view(p.id)), g.captains.includes(p.id), p.id);
    assert.equal(secret(table.tvView()), false);
    assert.ok(!JSON.stringify(table.tvView()).includes('"map"'));
  };
  check();
  say(2);
  check();
  pull(closed(g.side));
  assert.equal(table.phase, 'open');
  assert.equal(table.tvView().wall.filter((c) => c.k !== null).length, 1);
  check();
});

test('a TV changes nothing in the order of the game', () => {
  const run = (tv) => {
    const x = begin(6);
    if (tv) x.table.addTv('tv');
    const seen = [];
    for (let i = 0; i < 40 && x.table.phase !== 'over'; i++) {
      if (x.table.phase === 'hint') x.say(2); else x.pull(x.closed(x.g.side));
      seen.push(x.table.phase, x.g.side);
    }
    return seen;
  };
  assert.deepEqual(run(true), run(false));
});

test('the captain gives one word, which is not on the wall, for as many shutters as are left', () => {
  const { table, g, play, captain, say } = begin(4);
  const id = captain();
  const onWall = g.read(g.cells[3].card).w;
  const no = [
    ['زوز كلمات', 1], ['', 1], ['!!', 1], [onWall.ar, 1], [onWall.lt.toUpperCase(), 1], [`ال${onWall.ar}`, 1],
    ['زززز', 0], ['زززز', 8], ['زززز', 1.5], ['زززز', '2'], ['زززز', undefined],
  ];
  for (const [text, count] of no) play(id, { do: 'hint', text, count });
  play(g.captains[1 - g.side], { do: 'hint', text: 'زززز', count: 1 });
  play(g.guessers(g.side)[0], { do: 'hint', text: 'زززز', count: 1 });
  assert.equal(table.phase, 'hint');
  say(7);
  assert.equal(table.phase, 'open');
  assert.deepEqual(table.tvView().hint, { side: g.side, text: 'زززز', count: 7, got: 0 });
});

test('words that are nearly the same are recognised, and different ones are not', () => {
  for (const [a, b] of [['حوت', 'الحوت'], ['حوت', 'حوتة'], ['أحمر', 'احمر'], ['Kés', 'kes'], ['مركب', 'مركبات'], ['7out', 'El7out'], ['سكّر', 'سكر']]) assert.ok(near(a, b), `${a} ${b}`);
  for (const [a, b] of [['نار', 'دينار'], ['كار', 'كارطة'], ['بحر', 'حوت'], ['يد', 'يدّين'], ['قمر', 'شمس']]) assert.ok(!near(a, b), `${a} ${b}`);
});

test('a captain can take the word back until somebody moves', () => {
  const { table, g, play, captain, say, team } = begin(6);
  say(2);
  play(captain(), { do: 'unhint' });
  assert.equal(table.phase, 'hint');
  assert.equal(g.hints.length, 0);
  say(2, 'خخخخ');
  play(team()[0], { do: 'vote', w: 0 });
  play(captain(), { do: 'unhint' });
  assert.equal(table.phase, 'open');
  assert.deepEqual(g.hints.map((x) => x.text), ['خخخخ']);
});

test('a shutter opens when more than half of the team agrees, and one of them pulls it', () => {
  const { table, g, play, say, team, closed } = begin(8); // 3 guessers in each team
  say(2);
  const [a, b, c] = team();
  const w = closed(g.side);
  play(a, { do: 'open', w });
  play(a, { do: 'vote', w });
  play(a, { do: 'open', w });
  assert.equal(g.cells[w].on, false);
  play(b, { do: 'vote', w });
  play(c, { do: 'open', w }); // did not vote for it
  assert.equal(g.cells[w].on, false);
  assert.deepEqual(table.tvView().votes, { [a]: w, [b]: w });
  assert.equal(table.view(a).need, 2);
  play(b, { do: 'open', w });
  assert.equal(g.cells[w].on, true);
  assert.deepEqual(g.stars, { [a]: 1, [b]: 1, [g.captains[g.side]]: 1 });
  assert.deepEqual(g.votes, {});
});

test('a vote can be moved or taken away, and never comes from somebody else', () => {
  const { g, play, say, team, closed } = begin(6);
  say(1);
  const [a] = team();
  const w = closed(g.side);
  play(a, { do: 'vote', w });
  play(a, { do: 'vote', w: closed(CAT) });
  assert.deepEqual(g.votes, { [a]: closed(CAT) });
  play(a, { do: 'vote', w: closed(CAT) });
  assert.deepEqual(g.votes, {});
  for (const id of [g.captains[0], g.captains[1], g.guessers(1 - g.side)[0]]) play(id, { do: 'vote', w });
  for (const bad of [-2, 99, 1.5, '1', null]) play(a, { do: 'vote', w: bad });
  assert.deepEqual(g.votes, {});
});

test('two phones that open at the same moment open one shutter', () => {
  const { g, play, say, team, closed } = begin(6);
  say(2);
  const { n } = g;
  const people = team();
  const w = closed(g.side);
  for (const id of people) play(id, { do: 'vote', w });
  play(people[0], { do: 'open', w, n });
  play(people[1], { do: 'open', w, n });
  assert.equal(g.cells.filter((c) => c.on).length, 1);
});

test('a cat or a neighbour ends the turn, and a right one goes on up to the number and one more', () => {
  const x = begin(4, { words: 25 });
  const { table, g, say, pull, closed } = x;
  const { side } = g;
  say(1);
  pull(closed(side));
  assert.equal(table.phase, 'open');
  pull(closed(side));
  assert.equal(table.phase, 'hint');
  assert.equal(g.side, 1 - side);
  say(3);
  pull(closed(CAT));
  assert.deepEqual([table.phase, g.side], ['hint', side]);
  say(3);
  pull(closed(1 - side));
  assert.deepEqual([table.phase, g.side], ['hint', 1 - side]);
  assert.equal(g.todo(1 - side), 7);
  assert.equal(g.stars[g.captains[side]], 2);
});

test('the team can stop, but only after it has opened something', () => {
  const { table, g, say, pull, closed, team } = begin(6);
  const { side } = g;
  say(3);
  pull(-1);
  assert.equal(table.phase, 'open');
  pull(closed(side));
  assert.equal(team().length, 2);
  pull(-1);
  assert.deepEqual([table.phase, g.side], ['hint', 1 - side]);
});

test('the first team to find all its people wins the round', () => {
  const { table, g, say, pull, closed } = begin(4, { words: 16 });
  const { side } = g;
  say(6);
  for (let i = 0; i < 6; i++) pull(closed(side));
  assert.equal(table.phase, 'over');
  assert.deepEqual(g.result, { winner: side, why: 'all' });
  assert.deepEqual([g.teams[side].score, g.teams[1 - side].score], [7, 0]);
  assert.ok(table.tvView().wall.every((c) => c.k !== null));
});

test('opening the last one of the others makes them win', () => {
  const { table, g, say, pull, closed } = begin(4, { words: 16 });
  const { side } = g;
  for (let i = 0; i < 5; i++) {
    say(1);
    pull(closed(1 - side));
    if (table.phase === 'hint') { say(1); pull(closed(CAT)); }
  }
  assert.equal(table.phase, 'over');
  assert.deepEqual(g.result, { winner: 1 - side, why: 'all' });
});

test('the pot gives the round to the others; what was found still counts', () => {
  const { table, g, say, pull, closed } = begin(6);
  const { side } = g;
  say(4);
  pull(closed(side));
  pull(closed(side));
  pull(closed(POT));
  assert.equal(table.phase, 'over');
  assert.deepEqual(g.result, { winner: 1 - side, why: 'pot' });
  assert.deepEqual([g.teams[side].score, g.teams[1 - side].score], [2, 8]);
  for (const id of g.teams[side].ids) assert.equal(table.players.get(id).score, 2);
});

test('rounds: the other team starts, everybody gets the map in turn, then the end', () => {
  const { table, g, say, pull, closed } = begin(8, { rounds: 4, words: 16 });
  const led = [];
  const first = [];
  for (let round = 1; round <= 4; round++) {
    led.push(...g.captains);
    first.push(g.side);
    say(1);
    pull(closed(POT));
    table.next();
    assert.equal(table.phase, round < 4 ? 'scores' : 'final');
    table.next();
    if (round < 4) { assert.equal(table.phase, 'teams'); table.next(); }
  }
  assert.equal(new Set(led).size, 8);
  assert.deepEqual(first, [first[0], 1 - first[0], first[0], 1 - first[0]]);
  assert.equal(table.phase, 'lobby');
});

test('new teams in every round: points belong to each player', () => {
  const { table, g, say, pull, closed } = begin(6, { mixed: true, words: 16 }, 11);
  const sum = {};
  for (let round = 1; round <= 2; round++) {
    say(1);
    pull(closed(POT));
    const won = g.teams[g.result.winner].ids;
    for (const p of table.present()) sum[p.id] = (sum[p.id] ?? 0) + (won.includes(p.id) ? 7 : 0);
    for (const p of table.present()) assert.equal(p.score, sum[p.id]);
    table.next();
    assert.equal(table.tvView().teams, undefined);
    if (round === 1) { table.next(); assert.equal(table.view('p1').canMove, true); table.next(); }
  }
  assert.equal(table.phase, 'final');
});

test('before the round: anybody can take the map, and teams move only when they may', () => {
  const { table, play } = open(6);
  table.start();
  const g = table.game;
  const [mate] = g.teams[0].ids.filter((id) => id !== g.captains[0]);
  play(mate, { do: 'captain' });
  assert.equal(g.captains[0], mate);
  play(mate, { do: 'side', side: 1 });
  assert.ok(g.teams[1].ids.includes(mate));
  assert.ok(g.teams[0].ids.includes(g.captains[0]));
  play('p2', { do: 'mix' });
  play('p1', { do: 'mix' });
  assert.deepEqual(g.teams.map((t) => t.ids.length), [3, 3]);
  table.next();
  table.game.finish(0, 'all');
  table.next();
  table.next();
  assert.equal(table.phase, 'teams');
  const before = JSON.stringify(g.teams);
  play('p1', { do: 'mix' });
  play('p1', { do: 'side', side: 1 - g.teamOf('p1') });
  assert.equal(JSON.stringify(g.teams), before);
});

test('a captain who leaves hands the map to somebody else, who cannot guess any more', () => {
  const { table, g, say } = begin(8);
  const old = g.captains[g.side];
  say(1);
  table.remove(old);
  const now = g.captains[g.side];
  assert.notEqual(now, old);
  assert.equal(table.phase, 'open');
  assert.ok(table.view(now).map);
  assert.ok(!g.guessers(g.side).includes(now));
  // The one who left comes back: they know the map, so they only watch.
  table.join(table.players.get(old).sid, '');
  table.skip();
  assert.equal(g.role(old), 'crowd');
  assert.equal(table.view(old).map, undefined);
});

test('a team with nobody left to guess ends the round, and the next one evens the teams out', () => {
  const { table, g } = begin(5, {}, 3);
  const small = g.teams.findIndex((t) => t.ids.length === 2);
  table.remove(g.guessers(small)[0]);
  assert.equal(table.phase, 'over');
  assert.deepEqual(g.result, { winner: null, why: 'gone' });
  table.next();
  table.next();
  assert.equal(table.phase, 'teams');
  assert.deepEqual(g.teams.map((t) => g.members(t).length), [2, 2]);
  table.remove(g.teams[0].ids[0]);
  assert.equal(table.view(table.hostId).even, false);
});

test('somebody who sits down in the middle joins the smaller team at the next turn', () => {
  const { table, g, say } = begin(5, {}, 3);
  const small = g.teams.findIndex((t) => t.ids.length === 2);
  const { player } = table.join('new', 'Late');
  assert.equal(g.role(player.id), 'crowd');
  say(1);
  table.skip();
  assert.equal(g.teamOf(player.id), small);
  assert.equal(g.role(player.id), 'guesser');
});

test('the clock: a captain or a team that takes too long loses the turn', () => {
  const { table, g, say, wait } = begin(4, { seconds: 60 });
  const { side } = g;
  wait(62);
  assert.deepEqual([table.phase, g.side], ['hint', 1 - side]);
  say(1);
  wait(50);
  assert.equal(table.phase, 'open');
  wait(12);
  assert.deepEqual([table.phase, g.side], ['hint', side]);
});

test('a captain whose phone is asleep is replaced when the host goes on', () => {
  const { table, g } = begin(6);
  const { side } = g;
  const old = g.captains[side];
  table.setConnected(old, false);
  table.skip();
  assert.deepEqual([table.phase, g.side], ['hint', side]);
  assert.notEqual(g.captains[side], old);
});

test('the wall survives a restart in the middle of a turn', () => {
  const { table, g, say, pull, closed, team, play } = begin(8, { seconds: 90 });
  say(3);
  pull(closed(g.side));
  play(team()[0], { do: 'vote', w: closed(g.side) });
  const back = Table.load(JSON.parse(JSON.stringify(table.save())), { rng: dice(5), now: table.now });
  for (const p of back.present()) back.setConnected(p.id, true);
  const a = table.view(g.captains[0]);
  const b = back.view(g.captains[0]);
  assert.deepEqual([b.wall, b.map, b.hint, b.votes, b.captains], [a.wall, a.map, a.hint, a.votes, a.captains]);
  assert.equal(back.game.hint, back.game.hints.at(-1));
  assert.ok(JSON.stringify(table.save()).length < 40_000);
});

test('their own words come out on the wall first, and only once', () => {
  const x = open(4);
  for (const w of ['بوطاغاز', 'Couffin', 'قهوة']) x.table.addOwn('p1', w);
  x.table.addOwn('p1', '؟!');
  assert.equal(x.table.ownOf('serr').length, 3);
  x.table.start();
  x.table.next();
  const words = x.table.tvView().wall.map((c) => c.w.ar);
  for (const w of ['بوطاغاز', 'Couffin', 'قهوة']) assert.equal(words.filter((y) => y === w).length, 1, w);
  assert.equal(x.table.ownOf('serr').length, 0);
});

test('any tap at any time leaves the game standing', () => {
  for (let seed = 1; seed <= 25; seed++) {
    const rng = dice(seed * 77);
    const { table, wait } = open(4 + (seed % 6), { words: [16, 20, 25][seed % 3], rounds: 2, pots: seed % 4, mixed: seed % 2 === 0, seconds: seed % 5 ? 0 : 60 }, seed);
    table.start();
    const any = (list) => list[Math.floor(rng() * list.length)];
    for (let i = 0; i < 900 && table.phase !== 'lobby'; i++) {
      const p = any(table.present());
      const g = table.game;
      const w = Math.floor(rng() * 28) - 2;
      if (rng() < 0.02 && table.present().length > 3) table.remove(p.id);
      else if (rng() < 0.03) table.join(`x${i}`, `X${i}`);
      else if (rng() < 0.03) wait(any([1, 70]));
      else if (rng() < 0.04) table.skip();
      else if (rng() < 0.12) table.next();
      else if (table.phase === 'hint') table.act(g.captains[g.side], { t: 'play', do: 'hint', text: 'ززز', count: 1 + Math.floor(rng() * 3) });
      else for (const id of table.phase === 'open' ? g.guessers(g.side) : []) {
        table.act(id, { t: 'play', do: 'vote', w });
        table.act(id, { t: 'play', do: 'open', w, n: g.n });
        if (table.phase !== 'open') break;
      }
      for (const q of table.present()) JSON.stringify(table.view(q.id));
      JSON.stringify(table.tvView());
      if (table.phase === 'hint' || table.phase === 'open') {
        for (const side of [0, 1]) assert.ok(g.here(g.captains[side]) && g.guessers(side).length, `seed ${seed} step ${i}`);
      }
    }
  }
});

test('full tables reach the end, whatever is behind the shutters', () => {
  for (const n of [4, 5, 7, 12]) {
    for (const mixed of [false, true]) {
      const { table, g, say, pull } = begin(n, { words: 25, rounds: 4, mixed }, n * 13);
      const rng = dice(n);
      let steps = 0;
      while (table.phase !== 'final' && steps++ < 600) {
        const shut = g.cells.map((c, w) => w).filter((w) => !g.cells[w].on);
        if (table.phase === 'hint') say(1);
        else if (table.phase === 'open') pull(shut[Math.floor(rng() * shut.length)]);
        else table.next();
      }
      assert.equal(table.phase, 'final', `${n} ${mixed}`);
      assert.ok(table.present().some((p) => p.score >= 10));
      table.next();
      assert.equal(table.phase, 'lobby');
    }
  }
});

test('the settings only take what is offered', () => {
  const s = Serr.defaults();
  Serr.configure(s, { words: 99, rounds: 3, pots: 0, seconds: 0, mixed: 'yes' });
  assert.deepEqual(s, { words: 20, rounds: 3, pots: 0, seconds: 0, mixed: false });
});
