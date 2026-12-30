import test from 'node:test';
import assert from 'node:assert/strict';
import { Table } from '../table.js';
import { GAMES } from '../games/index.js';
import { createSeal, MAX_SAVE } from '../save.js';
import { share, chefShare, average } from '../soiree/points.js';
import { isRisk } from '../soiree/cards.js';

const sid = (n) => `secret-of-player-${n}`;

/** A table that composes a soirée. dishes: what to put on the menu instead of the suggestion. */
function table(n, dishes) {
  let clock = 0;
  const room = new Table('TEST', { now: () => clock });
  const ids = [];
  for (let i = 0; i < n; i++) ids.push(room.join(sid(i), `P${i}`).player.id);
  room.setMode('soiree');
  if (dishes) room.cook({ do: 'load', dishes });
  return { room, ids, wait: (ms) => { clock += ms; room.tick(); } };
}
const pool = (more) => ({ kind: 'pool', games: ['mouja'], turns: 3, ...more });
const full = (more) => ({ kind: 'full', game: 'mouja', ...more });
const bites = (more) => ({ kind: 'bites', turns: 3, ...more });
const start = (...args) => { const t = table(...args); t.room.start(); return t; };
const rows = (room) => room.view(room.hostId).menu.rows;

/** Ends the game being played with these points, as if it had been played. */
function finish(room, points = {}) {
  for (const p of room.present()) Object.assign(p, { playing: true, score: points[p.id] ?? 0 });
  room.enter('final');
  room.next();
}
/** The chef takes a card, by default the first, and the first value of the hand. */
function choose(room, card = 0, value) {
  const chef = room.evening.chef;
  const { hand } = room.view(chef).choice;
  room.act(chef, { t: 'play', do: 'choose', card, value: value ?? hand?.[0].value });
  return chef;
}

test('the best takes the whole value, the others lose what they are behind', () => {
  const p = share({ a: 12, b: 9, c: 0 }, {}, 100, 1.3);
  assert.deepEqual([p.a, Math.round(p.b), p.c], [100, 68, 0]);
  assert.deepEqual(share({ a: 0, b: 0 }, {}, 100, 1.3), { a: 0, b: 0 }, 'nothing for nobody');
  assert.equal(share({ a: 2, b: -2 }, {}, 100, 1).b, 0, 'points can be negative in a game, never in the evening');
  const team = share({ a: 6, b: 6, c: 3 }, { a: 4, b: 1 }, 100, 1);
  assert.deepEqual([team.a, team.b, team.c], [120, 105, 50], 'the best of a team adds a fifth');
});

test('the card of the chef and the higher stakes change only the points of the chef', () => {
  assert.equal(chefShare(90, 60, 100, { stakes: true }), 120);
  assert.equal(chefShare(30, 60, 100, { stakes: true }), 0);
  assert.equal(chefShare(30, 60, 100, { card: 'da3wa' }), 60);
  assert.equal(chefShare(90, 60, 100, { card: 'da3wa' }), 90);
  assert.equal(chefShare(30, 60, 100, { card: 'marqa' }), 50);
  assert.equal(chefShare(80, 60, 100, { card: 'kar', risky: true }), 120, 'a risk that pays');
  assert.equal(chefShare(40, 60, 100, { card: 'kar', risky: true }), 40);
  assert.equal(chefShare(40, 60, 100, { card: 'ma3en', risky: true }), 20);
  assert.equal(chefShare(10, 60, 100, { card: 'ma3en', risky: true }), 0);
  assert.equal(chefShare(100, 20, 100, { stakes: true, card: 'cap', risky: true }), 200, 'never more than twice the value');
  assert.equal(average({}), 0);
});

test('the suggested menu takes the time asked, suits the players, and is fair to every chef', () => {
  for (const n of [3, 4, 5, 6, 8, 10, 12]) for (const minutes of [45, 90, 120]) {
    const { room } = table(n);
    room.cook({ do: 'preset', minutes });
    const { menu } = room.view(room.hostId);
    assert.ok(Math.abs(menu.minutes - minutes) <= 15, `${n} players, ${minutes} min: ${menu.minutes}`);
    assert.equal(menu.turns % n, 0, `${n} players, ${menu.turns} turns`);
    assert.ok(menu.rows.length >= 1 && menu.rows.every((r) => !r.short || r.kind === 'pool'), 'every full game can be played');
    assert.ok(menu.rows.filter((r) => r.last).length <= 1);
    assert.equal(new Set(menu.rows.map((r) => r.id)).size, menu.rows.length);
  }
});

test('the suggestion follows the people who arrive, until the host touches the menu', () => {
  const { room, ids } = table(4);
  assert.equal(room.view(ids[0]).menu.turns % 4, 0);
  room.join(sid(4), 'P4');
  assert.equal(room.view(ids[0]).menu.turns % 5, 0);
  const [first] = rows(room);
  room.cook({ do: 'drop', id: first.id });
  const before = JSON.stringify(room.menu.dishes);
  room.join(sid(5), 'P5');
  assert.equal(JSON.stringify(room.menu.dishes), before);
  assert.equal(room.view(ids[0]).menu.auto, null);
});

test('the host composes: adds, moves, sizes, values, and the last dish stays last', () => {
  const { room, ids } = table(6, [full({ game: 'mouja' }), pool()]);
  room.cook({ do: 'add', kind: 'full' });
  let [a, b, c] = rows(room);
  room.cook({ do: 'set', id: a.id, last: true });
  assert.deepEqual(rows(room).map((r) => r.id), [b.id, c.id, a.id]);
  room.cook({ do: 'add', kind: 'pool' });
  assert.equal(rows(room).at(-1).id, a.id, 'a new dish comes before the last one');
  room.cook({ do: 'move', id: c.id, by: -1 });
  assert.deepEqual(rows(room).slice(0, 2).map((r) => r.id), [c.id, b.id]);
  room.cook({ do: 'move', id: c.id, by: -1 });
  room.cook({ do: 'move', id: a.id, by: -1 });
  assert.equal(rows(room)[0].id, c.id);
  assert.equal(rows(room).at(-1).id, a.id);

  room.cook({ do: 'set', id: c.id, game: 'fisa3', size: 'short' });
  const row = () => rows(room).find((r) => r.id === c.id);
  assert.deepEqual([row().game, row().settings.words], ['fisa3', 12]);
  room.cook({ do: 'set', id: c.id, settings: { words: 40, seconds: 1 } });
  assert.deepEqual([row().size, row().settings.words, row().settings.seconds], ['mine', 40, 45]);
  assert.equal(room.settings.fisa3.words, 20, 'the settings of a single game are left alone');
  const auto = row().value;
  room.cook({ do: 'set', id: c.id, value: 137 });
  assert.deepEqual([row().value, row().own], [140, true]);
  room.cook({ do: 'set', id: c.id, value: 99999 });
  assert.equal(row().value, 500);
  room.cook({ do: 'set', id: c.id, value: null });
  assert.equal(row().value, auto);
  room.cook({ do: 'set', id: c.id, size: 'long' });
  assert.equal(row().settings.words, 40);
  room.cook({ do: 'set', id: c.id, game: 'serr' });
  assert.ok(row().settings.pots >= 0 && row().own === false);

  room.cook({ do: 'set', id: b.id, games: [], turns: -4 });
  const p = () => rows(room).find((r) => r.id === b.id);
  assert.deepEqual([p().games, p().turns], [['mouja'], 1], 'at least one game and one turn');
  room.cook({ do: 'set', id: b.id, games: ['serr', 'nope'], stakes: true, cards: false, turns: 6 });
  assert.deepEqual([p().games, p().turns, p().stakes, p().cards], [['serr'], 6, true, false]);
  for (const m of [{ do: 'set', id: 99, last: true }, { do: 'drop' }, { do: 'set', id: b.id, games: 'x', turns: 'x', size: {} }, { do: 'add', kind: 7 }, {}]) room.cook(m);
  while (rows(room).length < 12) room.cook({ do: 'add', kind: 'full' });
  room.cook({ do: 'add', kind: 'full' });
  assert.equal(rows(room).length, 12);
  assert.equal(room.view(ids[0]).menu.full, true);
});

test('a menu kept on a phone comes back, and nothing in it is trusted', () => {
  const { room } = table(6);
  room.cook({ do: 'load', dishes: [
    { kind: 'full', game: 'fisa3', size: 'mine', settings: { words: 30, seconds: 9999, evil: 1 }, value: 1e9, id: 77 },
    { kind: 'pool', games: ['mouja', '__proto__'], turns: 1e9, last: true }, null, 'x', { kind: 'full', game: 'constructor' }] });
  const [a, b, c] = rows(room);
  assert.equal(rows(room).length, 3);
  assert.deepEqual([a.game, a.settings.words, a.settings.seconds, a.settings.evil, a.value], ['fisa3', 30, 45, undefined, 500]);
  assert.deepEqual([b.game, c.kind, c.last, c.games, c.turns], ['mouja', 'pool', true, ['mouja'], 24]);
  const before = JSON.stringify(room.menu.dishes);
  for (const dishes of [[], null, 'x', {}]) room.cook({ do: 'load', dishes });
  assert.equal(JSON.stringify(room.menu.dishes), before);
});

test('a whole soirée: chefs, values once each, points that add up, and the end', () => {
  const { room, ids } = start(4, [full({ value: 100 }), pool({ turns: 8 }), full({ value: 300, last: true })]);
  assert.equal(room.phase, 'dish');
  assert.deepEqual(room.view(ids[0]).evening.now.game, 'mouja');
  room.next();
  assert.equal(room.phase, 'clue');
  finish(room, { [ids[0]]: 10, [ids[1]]: 10 });
  assert.equal(room.phase, 'tally');
  assert.deepEqual([room.evening.points[ids[0]], room.evening.points[ids[2]]], [100, 0]);

  const chosen = {};
  for (let i = 0; i < 8; i++) {
    room.next();
    assert.equal(room.phase, 'chef');
    const { chef } = room.evening;
    if (i === 4) assert.equal(room.evening.points[chef], Math.min(...ids.map((id) => room.evening.points[id])), 'the last in the ranking goes first');
    const { cards, hand } = room.view(chef).choice;
    assert.equal(cards.length, 3);
    assert.ok(cards.some((c) => c.risk) && cards.some((c) => !c.risk));
    assert.equal(new Set(cards.map((c) => c.card)).size, 3);
    assert.deepEqual(hand.map((x) => x.value), chosen[chef] ? [chosen[chef][0] === 100 ? 20 : 100] : [100, 20]);
    choose(room);
    (chosen[chef] ??= []).push(room.evening.now.value);
    assert.equal(room.phase, 'dish');
    room.next();
    finish(room, { [chef]: 5 });
  }
  assert.deepEqual(ids.map((id) => chosen[id].length), [2, 2, 2, 2]);
  room.next();
  assert.deepEqual([room.phase, room.evening.now.last, room.evening.now.value], ['dish', true, 300]);
  room.next();
  finish(room, { [ids[3]]: 1 });
  assert.equal(room.view(ids[0]).evening.more, false);
  room.next();
  assert.equal(room.phase, 'end');
  assert.equal(room.view(ids[0]).evening.log.length, 10);
  assert.deepEqual(room.evening.log.at(-1).best, [ids[3]]);
  room.next();
  assert.deepEqual([room.phase, room.mode, room.evening], ['lobby', 'soiree', null]);
});

test('whoever chooses only once finds the values on the cards, and the last dish is worth more', () => {
  const { room } = start(6, [pool({ turns: 6, last: true, games: ['mouja', 'serr', 'fisa3', 'mathal'] })]);
  const { chef } = room.evening;
  const { cards, hand } = room.view(chef).choice;
  assert.equal(hand, null);
  assert.deepEqual(cards.map((c) => c.value).sort((a, b) => a - b), [30, 75, 150]);
  assert.equal(new Set(cards.map((c) => c.game)).size, 3);
  choose(room, 1);
  assert.equal(room.evening.now.value, cards[1].value);
});

test('only the chef sees the cards, and only the chef chooses', () => {
  const { room, ids } = start(4, [pool({ turns: 8 })]);
  const { chef } = room.evening;
  const other = ids.find((id) => id !== chef);
  for (const v of [room.view(other), room.tvView()]) {
    assert.equal(v.choice, undefined);
    assert.ok(!JSON.stringify(v.evening).includes('"cards"'));
  }
  room.act(other, { t: 'play', do: 'choose', card: 0, value: 100 });
  for (const m of [{ card: 9, value: 100 }, { card: 0, value: 50 }, { card: 0 }, { card: '0', value: 100 }, { card: -1, value: 20 }]) room.act(chef, { t: 'play', do: 'choose', ...m });
  assert.equal(room.phase, 'chef');
  choose(room, 2, 20);
  assert.deepEqual([room.phase, room.evening.now.chef, room.evening.now.value], ['dish', chef, 20]);
});

test('a chef who is asleep or leaves gives the spoon to somebody else', () => {
  const { room, ids } = start(4, [pool({ turns: 8 })]);
  const first = room.evening.chef;
  room.skip();
  const second = room.evening.chef;
  assert.notEqual(second, first);
  room.remove(second);
  assert.equal(room.phase, 'chef');
  assert.ok(![first, second].includes(room.evening.chef));
  room.skip();
  room.skip();
  assert.ok(room.players.get(room.evening.chef) && !room.players.get(room.evening.chef).left, 'when all have passed, it starts again');
  room.setConnected(first, false);
  for (const id of ids) if (id !== first && id !== second) room.setConnected(id, false);
  room.skip();
  assert.equal(room.phase, 'chef');
});

test('a game that needs more people waits for them, or goes away', () => {
  const { room, ids } = start(4, [full({ game: 'serr' }), full(), pool({ games: ['serr'], turns: 4 })]);
  room.remove(ids[3]);
  assert.equal(room.view(ids[0]).evening.enough, false);
  room.next();
  assert.equal(room.phase, 'dish');
  room.act(ids[1], { t: 'play', do: 'refuse' });
  assert.equal(room.evening.now.game, 'serr', 'only the host may refuse a dish');
  room.act(ids[0], { t: 'play', do: 'refuse' });
  assert.equal(room.evening.now.game, 'mouja');
  room.next();
  finish(room);
  room.next();
  const { cards } = room.view(room.evening.chef).choice;
  assert.ok(cards.every((c) => GAMES[c.game].minPlayers <= 3), 'the pool offers what three can play');
  // The chef who is refused gets the value back.
  const chef = choose(room);
  const { value } = room.evening.now;
  room.act(ids[0], { t: 'play', do: 'refuse' });
  assert.equal(room.phase, 'chef');
  assert.equal(room.evening.turns[chef], 0);
  assert.ok(!room.evening.played[chef].includes(value));
});

test('the menu can change during the evening, except what has been served', () => {
  const { room } = start(4, [full(), full({ game: 'mathal' }), pool({ turns: 4 }), full({ last: true })]);
  const [a, b, c, d] = rows(room);
  assert.deepEqual(rows(room).map((r) => r.state), ['now', '', '', '']);
  room.cook({ do: 'set', id: a.id, game: 'wraya', value: 70 });
  assert.deepEqual([room.evening.now.game, room.evening.now.value, room.pick], ['wraya', 70, 'wraya']);
  room.cook({ do: 'drop', id: a.id });
  assert.deepEqual([room.phase, room.evening.now.game], ['dish', 'mathal']);
  room.next();
  room.cook({ do: 'drop', id: c.id });
  assert.equal(room.menu.dishes.length, 3, 'not in the middle of a game');
  finish(room);
  for (const m of [{ do: 'drop', id: b.id }, { do: 'set', id: b.id, game: 'mouja' }, { do: 'move', id: c.id, by: -1 }]) room.cook(m);
  assert.deepEqual(rows(room).map((r) => r.id), [b.id, c.id, d.id]);
  assert.deepEqual(rows(room).map((r) => r.state), ['done', '', '']);
  room.next();
  choose(room);
  room.next();
  finish(room);
  room.next();
  choose(room);
  room.cook({ do: 'set', id: c.id, turns: 1 });
  assert.equal(rows(room)[1].turns, 2, 'the turn being served stays');
  room.cook({ do: 'drop', id: c.id });
  assert.equal(rows(room).length, 3);
  room.next();
  finish(room);
  room.next();
  assert.equal(room.evening.now.last, true);
  room.next();
  finish(room);
  room.cook({ do: 'add', kind: 'full' });
  assert.equal(room.view(room.hostId).evening.more, true, 'one more for the road');
  room.next();
  assert.equal(room.phase, 'dish');
});

test('fewer or more turns in the middle of the evening never leave a chef without a value', () => {
  const { room } = start(4, [pool({ turns: 8 })]);
  const [{ id }] = rows(room);
  room.cook({ do: 'set', id, turns: 1 });
  assert.ok(choose(room, 0));
  assert.equal(room.phase, 'dish');
  room.cook({ do: 'set', id, turns: 24 });
  for (let i = 0; i < 24; i++) {
    room.next();
    finish(room);
    room.next();
    if (i < 23) { const { hand, cards } = room.view(room.evening.chef).choice; assert.ok(hand?.length || cards.every((c) => c.value)); choose(room); }
  }
  assert.equal(room.phase, 'end');
  const turns = Object.values(room.evening.turns);
  assert.deepEqual([Math.min(...turns), Math.max(...turns)], [6, 6]);
});

test('latecomers and those who come back start beside the last player', () => {
  const { room, ids } = start(4, [full({ value: 100 }), pool({ turns: 8 })]);
  room.next();
  room.remove(ids[3]);
  finish(room, { [ids[0]]: 10, [ids[1]]: 9, [ids[2]]: 8 });
  const last = room.evening.points[ids[2]];
  assert.ok(last > 0);
  room.join(sid(3));
  const { id } = room.join(sid(9), 'late').player;
  assert.deepEqual([room.evening.points[ids[3]], room.evening.points[id]], [last, last]);
  room.next();
  choose(room);
  room.next();
  // Somebody who arrives during a game and only watches it.
  const { id: guest } = room.join(sid(10), 'guest').player;
  for (const p of room.present()) Object.assign(p, { playing: p.id !== guest, score: 5 });
  room.enter('final');
  room.next();
  assert.equal(room.evening.points[guest], Math.min(...room.present().map((p) => room.evening.points[p.id])));
  assert.equal(room.evening.gains[guest], undefined);
});

test('the host stops a game with or without its points, or the whole evening', () => {
  const { room, ids } = start(4, [full({ value: 100 }), full({ value: 100 }), full()]);
  room.stop('count');
  assert.equal(room.phase, 'dish', 'there is no game to stop yet');
  room.next();
  for (const p of room.present()) p.score = p.id === ids[0] ? 5 : 0;
  room.stop('void');
  assert.deepEqual([room.phase, room.evening.points[ids[0]], room.evening.at], ['dish', 0, 1]);
  room.next();
  for (const p of room.present()) p.score = p.id === ids[0] ? 5 : 0;
  room.stop('count');
  assert.deepEqual([room.phase, room.evening.points[ids[0]]], ['tally', 100]);
  room.stop('all');
  assert.equal(room.phase, 'end');
  room.stop('all');
  assert.equal(room.phase, 'lobby');
  room.start();
  room.stop('all');
  assert.equal(room.phase, 'lobby', 'nothing was served: no ranking');
});

test('when nearly everybody has left, the ranking stays on the table', () => {
  const { room, ids } = start(3, [full({ value: 100 }), full()]);
  room.next();
  finish(room, { [ids[0]]: 5 });
  room.next();
  room.next();
  room.remove(ids[1]);
  assert.equal(room.phase, 'clue');
  room.remove(ids[2]);
  assert.equal(room.phase, 'end');
  assert.equal(room.view(ids[0]).evening.points[ids[0]], 100);
  room.remove(ids[0]);
  assert.equal(room.present().length, 0);
});

test('the cards of the chef change their own turn, and nobody else\'s', () => {
  const begin = (game, card, n = 4) => {
    const t = start(n, [pool({ games: [game], turns: n })]);
    t.room.evening.cards[0].card = card;
    t.chef = choose(t.room);
    t.room.next();
    return t;
  };
  const turnOf = (room, id) => {
    if (room.phase === 'teams') room.next();
    while (room.game.actor !== id) room.skip();
    room.act(id, { t: 'play', do: 'go' });
    return room.view(id).seconds;
  };
  for (const [card, change] of [['barred', (s) => s + 30], ['kar', (s) => Math.round(s / 2)]]) {
    for (const game of ['wraya', 'mathal', 'mamnou3']) {
      const { room, chef } = begin(game, card);
      const { seconds } = room.game.settings;
      assert.equal(turnOf(room, chef), change(seconds), `${game} ${card}`);
      assert.equal(room.view(chef).evening.now.card, card);
    }
  }
  const { room, ids, chef } = begin('mathal', 'kar');
  const other = ids.find((id) => id !== chef);
  assert.equal(turnOf(room, other), room.game.settings.seconds);

  // One word only for the chef's answer.
  const one = begin('mouja', 'kelma');
  one.room.act(one.chef, { t: 'clue', text: 'two words' });
  assert.equal(one.room.view(one.chef).mine.clue, '');
  one.room.act(one.chef, { t: 'clue', text: 'word' });
  assert.equal(one.room.view(one.chef).mine.clue, 'word');
  const free = one.ids.find((id) => id !== one.chef);
  one.room.act(free, { t: 'clue', text: 'two words' });
  assert.equal(one.room.view(free).mine.clue, 'two words');
});

test('a chef can be made captain, or make the teams', () => {
  const start4 = (game, card) => {
    const t = start(6, [pool({ games: [game], turns: 6 })]);
    t.room.evening.cards[0].card = card;
    t.chef = choose(t.room);
    t.room.next();
    t.side = () => t.room.game.teamOf(t.chef);
    t.play = (id, m) => t.room.act(id, { t: 'play', ...m });
    return t;
  };
  const a = start4('serr', 'cap');
  assert.equal(a.room.game.captains[a.side()], a.chef);
  const mate = a.room.game.teams[a.side()].ids.find((id) => id !== a.chef);
  a.play(mate, { do: 'captain' });
  assert.equal(a.room.game.captains[a.side()], a.chef, 'no way out');
  a.play(a.chef, { do: 'side', side: 1 - a.side() });
  assert.equal(a.room.game.captains[a.side()], a.chef);
  assert.ok(a.room.game.captains.every(Boolean) && new Set(a.room.game.captains).size === 2);

  for (const game of ['serr', 'fisa3', 'mamnou3']) {
    const b = start4(game, 'for9a');
    const g = b.room.game;
    assert.equal(b.room.view(b.chef).arranger, b.chef);
    const other = b.ids.find((id) => id !== b.chef);
    const from = g.teamOf(other);
    b.play(other, { do: 'side', side: 1 - from });
    b.play(other, { do: 'put', id: b.chef, side: 1 - b.side() });
    b.play(b.room.hostId === b.chef ? other : b.room.hostId, { do: 'mix' });
    assert.equal(g.teamOf(other), from, `${game}: only the chef moves people`);
    b.play(b.chef, { do: 'put', id: other, side: 1 - from });
    assert.equal(g.teamOf(other), 1 - from);
    b.play(b.chef, { do: 'put', id: 'nobody', side: 0 });
    b.play(b.chef, { do: 'put', id: other, side: 9 });
    assert.equal(g.teams.flatMap((t) => t.ids).length, 6);
    if (game === 'serr') assert.ok(g.captains.every((id, i) => g.teams[i].ids.includes(id)));
    b.room.remove(b.chef);
    assert.equal(b.room.view(other).arranger, null, 'without the chef, everybody can move again');
  }
});

test('risks and presents are both on the table, and each card fits its game', () => {
  for (let i = 0; i < 40; i++) {
    const { room } = start(6, [pool({ games: Object.keys(GAMES), turns: 12 })]);
    const { cards } = room.evening;
    assert.ok(cards.some((c) => isRisk(c.card)) && cards.some((c) => !isRisk(c.card)));
    for (const { game, card } of cards) assert.ok(['da3wa', 'marqa', 'ma3en', ...GAMES[game].twists].includes(card), `${game} ${card}`);
  }
  const { room } = start(6, [pool({ games: ['mouja', 'serr'], turns: 12, cards: false })]);
  assert.deepEqual(room.evening.cards.map((c) => c.card), [null, null]);
});

test('an evening goes on after a restart, in any phase, and the copy stays small', () => {
  const seal = createSeal('k');
  const { room, ids } = start(12, [full({ value: 100 }), pool({ turns: 24, games: Object.keys(GAMES), stakes: true }), full({ last: true })]);
  const again = () => {
    const text = seal.seal(room.save());
    assert.ok(text.length < MAX_SAVE);
    const back = Table.load(seal.open(text), { now: () => 0 });
    for (const id of ids) back.setConnected(id, true);
    for (const id of ids) assert.deepEqual({ ...back.view(id), remaining: 0 }, { ...room.view(id), remaining: 0 }, room.phase);
    return back;
  };
  again();
  room.next();
  assert.equal(again().rules('mouja').rounds, room.game.settings.rounds);
  finish(room, { [ids[0]]: 5 });
  again();
  room.next();
  again();
  choose(room);
  const back = again();
  back.next();
  assert.ok(back.game);
  finish(back, { [ids[1]]: 5 });
  back.stop('all');
  assert.equal(back.phase, 'end');
  assert.equal(back.view(ids[0]).evening.log.length, 2);
  // A table from before there were soirées.
  const old = new Table('OLDY');
  for (let i = 0; i < 3; i++) old.join(sid(i), `P${i}`);
  const { mode, menu, evening, ...save } = old.save();
  assert.equal(Table.load(save).view('p1').mode, 'game');
});

test('the small games follow one another, and the ranking waits for the last of them', () => {
  const { room, ids } = start(5, [bites({ each: 50 }), full()]);
  const [row] = rows(room);
  assert.deepEqual([row.kind, row.value, row.last], ['bites', 150, false]);
  assert.ok(row.games.every((g) => GAMES[g].light) && row.minutes >= 5 && row.minutes <= 15, String(row.minutes));
  const seen = [];
  for (const n of [1, 2, 3]) {
    const v = room.view(ids[1]);
    assert.deepEqual([v.phase, v.evening.now.bite, v.evening.now.value, v.evening.no], ['dish', { n, of: 3, total: 150 }, 50, n - 1]);
    assert.equal(v.evening.now.chef, null);
    assert.equal(room.pick, v.evening.now.game);
    seen.push(v.evening.now.game);
    room.next();
    assert.ok(['write', 'hands', 'heads', 'cards', 'whisper', 'face'].includes(room.phase), room.phase);
    finish(room, { [ids[0]]: 4, [ids[n]]: 2 });
  }
  assert.equal(new Set(seen).size, 3, 'three different ones');
  assert.equal(room.phase, 'tally');
  const { evening } = room.view(ids[0]);
  assert.equal(evening.gains[ids[0]], 150, 'the winner of all three takes everything');
  assert.deepEqual(evening.gains, evening.points);
  assert.equal(room.evening.log.length, 3);
  room.next();
  assert.deepEqual([room.phase, room.evening.now.game], ['dish', 'mouja']);
  room.next();
  finish(room, { [ids[2]]: 5 });
  assert.equal(room.view(ids[0]).evening.gains[ids[0]] < 150, true, 'the next ranking starts from nothing again');
});

test('a small game can be skipped or stopped, and what was won before it stays', () => {
  const { room, ids } = start(4, [bites(), full()]);
  room.act(ids[0], { t: 'play', do: 'refuse' });
  assert.deepEqual([room.phase, room.evening.now.game === undefined, room.view(ids[0]).evening.now.bite.n], ['dish', false, 2]);
  room.next();
  finish(room, { [ids[2]]: 3 });
  assert.equal(room.phase, 'dish', 'no ranking yet');
  room.next();
  room.stop('skip');
  assert.equal(room.phase, 'tally', 'the last one was stopped: the ranking shows the others');
  assert.equal(room.view(ids[0]).evening.gains[ids[2]], 20);
  room.next();
  assert.equal(room.evening.now.game, 'mouja');

  const none = start(4, [bites({ turns: 2 }), full()]).room;
  none.act(none.hostId, { t: 'play', do: 'refuse' });
  none.act(none.hostId, { t: 'play', do: 'refuse' });
  assert.deepEqual([none.phase, none.evening.now.game], ['dish', 'mouja'], 'nobody won anything: no ranking to show');
});

test('the small games suit the people, the level and what the host picked', () => {
  const { room } = start(3, [bites({ games: ['chkoun', 'nas'], turns: 4, level: 'friends', each: 30 })]);
  for (let n = 1; n <= 4; n++) {
    assert.equal(room.evening.now.game, 'nas', 'three people are too few to guess who said it');
    room.next();
    assert.equal(room.game.settings.level, 'friends');
    finish(room, { [room.hostId]: 1 });
  }
  assert.equal(room.settings.nas.level, 'family', 'the settings of a single game are left alone');
  const { room: big } = start(12, [bites({ games: ['kethba', 'nas'] })]);
  assert.equal(big.evening.now.game, 'nas', 'twelve times three stories is no break');
  const { room: only } = start(12, [bites({ games: ['kethba'] })]);
  assert.equal(only.evening.now.game, 'kethba', 'unless the host wants nothing else');
});

test('the host changes the small games on the way, and nothing sent by hand is trusted', () => {
  const { room, ids } = start(4, [bites({ games: ['nas'] }), full()]);
  const [{ id }] = rows(room);
  room.cook({ do: 'set', id, games: ['jadda'] });
  assert.deepEqual([room.evening.now.game, room.pick], ['jadda', 'jadda']);
  room.cook({ do: 'set', id, each: 50 });
  assert.equal(room.view(ids[0]).evening.now.value, 50);
  room.next();
  room.cook({ do: 'drop', id });
  assert.equal(room.menu.dishes.length, 2, 'not in the middle of a game');
  finish(room);
  room.cook({ do: 'set', id, turns: 0 });
  assert.equal(rows(room)[0].turns, 2, 'the one being announced stays');
  room.next();
  finish(room, { [ids[0]]: 1 });
  assert.equal(room.phase, 'tally');

  const { room: other } = table(4, [bites({ games: ['mouja', '__proto__'], turns: 1e9, each: 1e9, level: 'x', id: 5, evil: 1 }), bites({ games: ['nas'], turns: 2, each: 10, level: 'friends', last: true })]);
  const [a, b] = other.menu.dishes;
  assert.deepEqual(a, { id: a.id, kind: 'bites', games: ['mokh', 'chanchina', 'ini', 'ghamza', 'nokta', 'helwa', 'jadda', 'nas', 'chkoun', 'kethba'], turns: 4, each: 20, level: 'family', last: false });
  assert.deepEqual([b.games, b.turns, b.each, b.level, b.last], [['nas'], 2, 10, 'friends', true]);
  assert.equal(rows(other)[1].value, 30, 'the last dish is worth half as much again');
});

test('small games survive a restart, also in an evening that began before there were any', () => {
  const seal = createSeal('k');
  let { room, ids } = start(12, [bites({ turns: 4 }), full()]);
  const again = () => {
    const text = seal.seal(room.save());
    assert.ok(text.length < MAX_SAVE);
    const back = Table.load(seal.open(text), { now: () => 0 });
    for (const id of ids) back.setConnected(id, true);
    for (const id of ids) assert.deepEqual({ ...back.view(id), remaining: 0 }, { ...room.view(id), remaining: 0 }, room.phase);
    room = back;
  };
  for (let n = 0; n < 4; n++) {
    again();
    room.next();
    again();
    finish(room, { [ids[n]]: 3 });
  }
  again();
  assert.equal(room.phase, 'tally');
  ids.forEach((id, i) => assert.equal(room.evening.gains[id] >= 20, i < 4, `${i}: ${room.evening.gains[id]}`));

  const { room: old } = start(4, [full(), full()]);
  const save = JSON.parse(JSON.stringify(old.save()));
  delete save.evening.tray;
  for (const G of Object.values(GAMES)) if (G.light) delete save.settings[G.key];
  const back = Table.load(save, { now: () => 0 });
  for (const p of back.present()) back.setConnected(p.id, true);
  back.cook({ do: 'add', kind: 'bites' });
  for (let n = 0; n < 2; n++) {
    back.next();
    finish(back, { [back.hostId]: 1 });
    assert.equal(back.phase, 'tally');
    back.next();
  }
  assert.deepEqual([back.phase, back.view(back.hostId).evening.now.bite?.n], ['dish', 1]);
  back.next();
  assert.ok(['write', 'hands', 'heads', 'cards', 'whisper', 'face'].includes(back.phase), back.phase);
});

test('a single game is played as before', () => {
  const { room, ids } = table(4);
  room.setMode('game');
  room.start();
  assert.deepEqual([room.phase, room.evening, room.view(ids[0]).evening], ['clue', null, undefined]);
  room.setMode('soiree');
  room.cook({ do: 'preset', minutes: 45 });
  assert.equal(room.mode, 'game');
  finish(room);
  assert.equal(room.phase, 'lobby');
  const few = table(2);
  few.room.start();
  assert.equal(few.room.phase, 'lobby');
});

test('own cards can be written for any game of the evening', () => {
  const { room, ids } = table(4);
  room.addOwn(ids[0], 'بوطاغاز', '', 'serr');
  room.addOwn(ids[0], 'x', '', 'nope');
  room.addOwn(ids[1], 'hot', 'cold');
  assert.deepEqual(room.view(ids[0]).own, { serr: 1, mouja: 1 });
  assert.deepEqual(room.view(ids[0]).myOwn.map((o) => o.game), ['serr']);
});
