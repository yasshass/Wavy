import test from 'node:test';
import assert from 'node:assert/strict';
import { Table, MAX_PLAYERS } from '../table.js';
import { GAMES } from '../games/index.js';
import { sameAnswer, sameIdea } from '../games/match.js';
import { createSeal, MAX_SAVE } from '../save.js';
import { OLD } from '../words/jadda.js';
import { ASKED } from '../words/nas.js';
import { PERSONAL } from '../words/chkoun.js';
import { IDEAS } from '../words/kethba.js';

const sid = (n) => `secret-of-player-${n}`;
let clock = 0;

/** A table that plays one of these games, at its first question. */
function begin(game, n, settings = {}, { own = [] } = {}) {
  const room = new Table('TEST', { now: () => clock });
  const ids = [];
  for (let i = 0; i < n; i++) ids.push(room.join(sid(i), `P${i}`).player.id);
  room.choose(game);
  room.configure(settings);
  for (const [i, a, b] of own) room.addOwn(ids[i], a, b);
  room.start();
  assert.equal(room.phase, 'write');
  return { room, ids };
}
const play = (room, id, what) => room.act(id, { t: 'play', ...what });
const write = (room, id, text) => play(room, id, { do: 'write', text });
const timeUp = (room) => { clock = room.deadline + 1300; room.tick(); };
const scoreOf = (room, id) => room.players.get(id).score;
/** Everything one phone, or the TV, has received. */
const seen = (view) => JSON.stringify(view);

test('the cards of the pen are complete in both scripts, and never twice the same', () => {
  const check = (w) => {
    assert.ok(w.ar && w.lt, JSON.stringify(w));
    assert.ok(!/[a-z]/i.test(w.ar), `Latin letters in ${w.ar}`);
    assert.ok(!/[\u0600-\u06ff]/.test(w.lt), `Arabic letters in ${w.lt}`);
    assert.ok(!/[ڨ…]/.test(w.ar), `a letter the fonts lack: ${w.ar}`);
  };
  for (const list of [OLD, ASKED, PERSONAL, IDEAS]) {
    list.forEach((c) => check(c.w));
    for (const k of ['ar', 'lt']) assert.equal(new Set(list.map((c) => c.w[k])).size, list.length);
  }
  OLD.forEach((c) => check(c.means));
  assert.ok(OLD.every((c) => Math.max(c.means.ar.length, c.means.lt.length) <= GAMES.jadda.max));
  assert.ok(OLD.length >= 70 && ASKED.length >= 75 && PERSONAL.length >= 60 && IDEAS.length >= 40);
  for (const list of [ASKED, PERSONAL, IDEAS]) assert.ok(list.filter((c) => c.friends).length >= 10 && list.filter((c) => !c.friends).length >= 30);
});

test('the same answer is recognised across spellings and scripts, and different ones stay apart', () => {
  for (const [a, b] of [
    ['مقرونة', 'المقرونة'], ['مقرونة', 'ma9rouna'], ['makrouna', 'ma9rouna'], ['ياغرت', 'Yaghourt'], ['خبز', '5obz'], ['خبز', 'khobz'],
    ['تاي', 'ettay'], ['قهوة', '9ahwa'], ['شكشوكة', 'Chakchouka'], ['بيتزا', 'pizza'], ['تلفون', 'ettalifoun'], ['كسكسي', 'kosksi'],
    ['حوت', '7out'], ['هريسة', 'Hrissa'], ['سردينة', 'سردين'], ['زيتون بالشكلاطة', 'zitoun bel chocolata'],
  ]) assert.ok(sameAnswer(a, b) && sameAnswer(b, a), `${a} = ${b}`);
  for (const [a, b] of [
    ['خبز', 'خضرة'], ['تاي', 'توت'], ['بيت', 'بات'], ['كسكسي', 'كسكاس كبير'], ['قهوة', 'قاوون'], ['حليب', 'حلو'], ['bit', 'bab'],
    ['لبن', 'لوبانة'], ['ماء', 'موز'], ['دجاج', 'دقلة'], ['5obz', '5adhra'], ['!!', '??'], ['🍕', '🍔'], ['كلب', 'قلب'], ['صيف', 'سيف'], ['نار', 'نور'], ['kelb', '9lam'],
  ]) assert.ok(!sameAnswer(a, b), `${a} is not ${b}`);
  assert.ok(sameIdea('بير يتلمّ فيه الماء', 'بير يتلمّ فيه ماء المطر'));
  assert.ok(sameIdea('bir yetlamm fih el me', 'بير يتلمّ فيه الماء'));
  assert.ok(!sameIdea('راجل ياكل وهو واقف', 'سقيفة بالعرصات في وسط الدار'));
  assert.ok(!sameIdea('صوت الباب', 'باب صغير في وسط الباب الكبير'), 'a sound is not a middle');
  assert.ok(sameIdea('beb s8ir fi west el beb el kbir', 'باب صغير في وسط الباب الكبير'));
  // No word of the list is so close to another that a lie could be taken for the truth of its neighbour.
  for (const c of OLD) assert.ok(!sameIdea(c.w.ar, c.means.ar), c.w.ar);
});

test('jadda: the true meaning hides among the lies, and nobody is told who wrote what', () => {
  const { room, ids } = begin('jadda', 4, { rounds: 1 });
  const word = OLD[room.game.card];
  assert.deepEqual(room.view(ids[0]).ask, word.w);
  const secret = (view) => [word.means.ar, word.means.lt].some((x) => seen(view).toLowerCase().includes(x.toLowerCase()));
  assert.ok(ids.every((id) => !secret(room.view(id))) && !secret(room.tvView()), 'the truth stays on the server');
  // Writing the truth is refused, only that phone is told.
  write(room, ids[0], word.means.ar);
  assert.equal(room.view(ids[0]).sheet.hit, true);
  assert.equal(room.isDone(ids[0]), false);
  assert.ok(!('sheet' in room.tvView()));
  write(room, ids[0], 'نوع متاع قفطان أزرق');
  write(room, ids[1], 'صوت الباب كي يتسكّر');
  write(room, ids[2], '   ');
  assert.equal(room.isDone(ids[2]), false, 'an empty sheet is no sheet');
  write(room, ids[2], 'واحد يرقد في القهوة');
  assert.ok(!seen(room.view(ids[3])).includes('قفطان'), 'nor does anybody read the lies before the others');
  write(room, ids[3], 'حلوى متاع العيد الصغير');
  assert.equal(room.phase, 'vote');
  const v = room.view(ids[0]);
  assert.equal(v.laid.texts.length, 5);
  assert.ok(!seen(v.laid).includes('truth') && !seen(room.tvView().laid).includes('p1'));
  assert.equal(v.laid.texts[v.ballot.own], 'نوع متاع قفطان أزرق');
  assert.ok(!('ballot' in room.tvView()));
});

test('jadda: one point for each person fooled, two for the truth, and the truth comes last', () => {
  const { room, ids } = begin('jadda', 4, { rounds: 2 });
  ['نوع متاع قفطان', 'صوت الباب', 'واحد يرقد برشا', 'حلوى متاع العيد'].forEach((x, i) => write(room, ids[i], x));
  const { items } = room.game;
  const [truth, w0, w1] = [items.findIndex((x) => x.truth), ...[0, 1].map((i) => items.findIndex((x) => x.by.includes(ids[i])))];
  play(room, ids[0], { do: 'vote', w: w0 });
  for (const bad of [-1, 99, 1.5, 'length', null]) play(room, ids[0], { do: 'vote', w: bad });
  assert.equal(room.isDone(ids[0]), false, 'nobody votes for themselves');
  play(room, ids[0], { do: 'vote', w: truth });
  play(room, ids[1], { do: 'vote', w: w0 });
  play(room, ids[2], { do: 'vote', w: truth });
  play(room, ids[2], { do: 'vote', w: w1 }); // changed their mind
  play(room, ids[3], { do: 'vote', w: w0 });
  assert.equal(room.phase, 'unveil');
  const told = [];
  while (room.phase === 'unveil') { told.push(room.tvView().unveil); room.next(); }
  assert.deepEqual(told.map((x) => x.w), [w1, w0, truth]);
  assert.deepEqual(told[1].votes, [ids[1], ids[3]]);
  assert.ok(!told[0].rest && told[2].rest.length === 2, 'the lies nobody believed come with the truth');
  assert.equal(room.phase, 'scores');
  assert.deepEqual(ids.map((id) => scoreOf(room, id)), [4, 1, 0, 0]);
  room.next();
  assert.equal(room.phase, 'write');
  assert.equal(room.view(ids[0]).sheet.text, '');
});

test('jadda: two people with the same idea share it, and the truth takes the script of the lies', () => {
  const { room, ids } = begin('jadda', 3, { rounds: 1 });
  write(room, ids[0], 'noua3 mta3 9aftan azre9');
  write(room, ids[1], 'Noua3 mta3 9aftan azre9.');
  write(room, ids[2], 'sout el beb ki yetsakker');
  const { items } = room.game;
  assert.equal(items.length, 4, 'two lies, the truth, and one of ours');
  assert.ok(items.every((x) => !/[\u0600-\u06ff]/.test(x.text)), 'an Arabic truth among Latin lies would give itself away');
  assert.ok(items.every((x) => x.text[0] === x.text[0].toUpperCase() && !x.text.endsWith('.')));
  const both = items.findIndex((x) => x.by.length === 2);
  play(room, ids[2], { do: 'vote', w: both });
  play(room, ids[0], { do: 'vote', w: both });
  assert.equal(room.isDone(ids[0]), false);
  room.skip();
  room.next(); room.next();
  assert.equal(room.phase, 'final');
  assert.deepEqual(ids.map((id) => scoreOf(room, id)), [1, 1, 0]);
});

test('jadda: whoever brought the word knows it, so they do not vote', () => {
  let room, ids;
  // Mixed with one of ours: again, until it is the first.
  do ({ room, ids } = begin('jadda', 3, { rounds: 1 }, { own: [[1, 'الطقطوقة', 'صوت يعملو الكرسي القديم']] })); while (typeof room.game.card === 'number');
  ['حلوى متاع العيد', 'واحد يرقد برشا', 'نوع متاع قفطان'].forEach((x, i) => write(room, ids[i], x));
  assert.equal(room.view(ids[1]).ballot.knows, true);
  assert.equal(room.isDone(ids[1]), true);
  play(room, ids[1], { do: 'vote', w: room.game.items.findIndex((x) => x.truth) });
  assert.deepEqual(room.game.votes, {});
  assert.equal(room.ownOf('jadda').length, 0, 'played once');
});

test('nas: the same answers share a plate, the biggest feeds its guests', () => {
  const { room, ids } = begin('nas', 6, { rounds: 2 });
  ['مقرونة', 'ma9rouna', 'المقرونة', 'ياغرت', 'Yaghourt', 'زيتون بالشكلاطة'].forEach((x, i) => {
    write(room, ids[i], x);
    if (i < 5) assert.ok(!seen(room.view(ids[5])).includes(x), 'nobody reads the others first');
  });
  assert.equal(room.phase, 'plates');
  let { plates } = room.tvView();
  assert.deepEqual(plates.map((p) => [p.by.length, p.points]), [[3, 3], [2, 1], [1, 0]]);
  // Only the host moves the plates.
  play(room, ids[3], { do: 'join', a: 0, b: 1 });
  assert.equal(room.game.items.length, 3);
  for (const bad of [{ a: 0, b: 0 }, { a: 0, b: 9 }, { a: 'length', b: 1 }]) play(room, ids[0], { do: 'join', ...bad });
  assert.equal(room.game.items.length, 3);
  play(room, ids[0], { do: 'join', a: 1, b: 2 });
  ({ plates } = room.tvView());
  assert.deepEqual(plates.map((p) => p.points), [3, 3], 'two plates of the same size feed everybody');
  play(room, ids[0], { do: 'apart', a: 1 });
  assert.equal(room.game.items.length, 4, 'each spelling on its own again');
  room.next();
  assert.equal(room.phase, 'scores');
  assert.deepEqual(ids.map((id) => scoreOf(room, id)), [3, 3, 3, 0, 0, 0]);
});

test('nas: when everybody is alone, nobody scores and nothing breaks', () => {
  const { room, ids } = begin('nas', 3, { rounds: 2 });
  ['موز', 'تفّاح', 'برتقال'].forEach((x, i) => write(room, ids[i], x));
  assert.deepEqual(room.tvView().plates.map((p) => p.points), [0, 0, 0]);
  room.next();
  assert.deepEqual(ids.map((id) => scoreOf(room, id)), [0, 0, 0]);
});

test('chkoun: everybody guesses all the answers first, then they open one by one', () => {
  const { room, ids } = begin('chkoun', 4, { rounds: 1 });
  ['القفز بالبراشوت', 'السباحة', 'الفطاير', 'النوم'].forEach((x, i) => write(room, ids[i], x));
  assert.equal(room.phase, 'vote');
  const at = (i) => room.game.items.findIndex((x) => x.by.includes(ids[i]));
  for (const view of [room.view(ids[1]), room.tvView()]) assert.ok(!('unveil' in view) && !seen(view.laid.texts).includes('p1'));
  assert.deepEqual([...room.view(ids[0]).laid.people].sort(), [...ids].sort());
  play(room, ids[0], { do: 'vote', picks: { [at(0)]: ids[1], [at(1)]: ids[0], [at(2)]: ids[2], [at(3)]: 'nobody' }, lock: true });
  assert.deepEqual(room.view(ids[0]).ballot.picks, { [at(2)]: ids[2] }, 'not oneself, not somebody who is not there');
  play(room, ids[1], { do: 'vote', picks: { [at(2)]: ids[2], [at(0)]: ids[0] }, lock: false });
  assert.equal(room.isDone(ids[1]), false);
  play(room, ids[1], { do: 'vote', picks: { [at(2)]: ids[2], [at(0)]: ids[0], [at(3)]: ids[2] }, lock: true });
  play(room, ids[2], { do: 'vote', picks: { [at(0)]: ids[3] }, lock: true });
  assert.equal(room.phase, 'vote');
  play(room, ids[3], { do: 'vote', picks: { [at(2)]: ids[2] }, lock: true });
  assert.equal(room.phase, 'unveil');
  let n = 0;
  while (room.phase === 'unveil') { n++; assert.equal(room.tvView().unveil.by.length, 1); room.next(); }
  assert.equal(n, 4, 'one shutter at a time');
  // P0 found one, and was found by some but not all: 1 + 2. Everybody found P2: no mystery there.
  assert.deepEqual(ids.map((id) => scoreOf(room, id)), [3, 2, 0, 1]);
});

test('chkoun: the same answer twice is one shutter, and either of the two is right', () => {
  const { room, ids } = begin('chkoun', 4, { rounds: 1 });
  ['السباحة', 'essbe7a', 'الفطاير', 'السباحة'].forEach((x, i) => write(room, ids[i], x));
  const { items } = room.game;
  const w = items.findIndex((x) => x.by.includes(ids[0]) && x.by.includes(ids[3]));
  assert.ok(w >= 0);
  play(room, ids[2], { do: 'vote', picks: { [w]: ids[3] }, lock: true });
  assert.equal(room.game.guesses(w).find((g) => g.id === ids[2]).ok, true);
});

test('kethba: only the teller knows, and each has a turn', () => {
  const { room, ids } = begin('kethba', 4);
  assert.equal(room.view(ids[0]).sheet.ideas.length, 3);
  const three = (i) => [`حقيقة رقم ${i}`, `كذبة أولى ${i}`, `كذبة ثانية ${i}`];
  play(room, ids[0], { do: 'write', texts: ['حاجة', 'حاجة', 'حاجة أخرى'] });
  play(room, ids[0], { do: 'write', texts: ['حاجة', '', 'حاجة أخرى'] });
  play(room, ids[0], { do: 'write', texts: 'حاجة' });
  assert.equal(room.isDone(ids[0]), false, 'three different things');
  ids.forEach((id, i) => play(room, id, { do: 'write', texts: three(i) }));
  assert.equal(room.phase, 'vote');
  const told = [];
  while (room.phase === 'vote') {
    const { teller, texts } = room.tvView().laid;
    told.push(teller);
    const truth = texts.findIndex((x) => x.startsWith('حقيقة'));
    assert.equal(room.view(teller).ballot.truth, truth);
    const others = ids.filter((id) => id !== teller);
    assert.ok(others.every((id) => !('truth' in room.view(id).ballot)) && !seen(room.tvView()).includes('truth'));
    play(room, teller, { do: 'vote', w: truth });
    assert.deepEqual(room.game.votes, {});
    others.forEach((id, k) => play(room, id, { do: 'vote', w: k ? truth : (truth + 1) % 3 })); // the first of them is fooled
    assert.equal(room.phase, 'unveil');
    assert.equal(room.tvView().unveil.votes[truth].length, 2);
    room.next();
  }
  assert.deepEqual([...told].sort(), [...ids].sort());
  assert.equal(room.phase, 'final');
  assert.equal(ids.reduce((sum, id) => sum + scoreOf(room, id), 0), 4 * (2 * 2 + 1));
});

test('kethba: whoever went home is not waited for, whoever arrives can vote', () => {
  const { room, ids } = begin('kethba', 4);
  ids.forEach((id, i) => play(room, id, { do: 'write', texts: [`أ${i}`, `ب${i}`, `ت${i}`] }));
  const next = room.game.items[1].by;
  const late = room.join(sid(9), 'P9').player.id;
  assert.equal(room.players.get(late).playing, false);
  room.remove(next);
  room.skip(); // the first teller is over
  room.next();
  assert.notEqual(room.game.now.by, next);
  assert.equal(room.players.get(late).playing, true);
  play(room, late, { do: 'vote', w: room.game.now.truth });
  assert.equal(room.game.votes[late], room.game.now.truth);
});

test('the questions for friends only come out when the host asks for them', () => {
  for (const [key, list] of [['nas', ASKED], ['chkoun', PERSONAL], ['kethba', IDEAS]]) {
    const { room } = begin(key, 4);
    const shy = (game) => [...game.deck].some((n) => list[n].friends);
    assert.ok(!shy(room.game), key);
    assert.ok(shy(begin(key, 4, { level: 'friends' }).room.game), key);
  }
});

test('the time runs out for those who have not written, and a table asleep goes on', () => {
  for (const key of ['jadda', 'nas', 'chkoun', 'kethba']) {
    const { room, ids } = begin(key, 4, { rounds: 2, timer: 'fast' });
    assert.ok(room.deadline > clock);
    write(room, ids[0], 'حاجة وحدة برك');
    play(room, ids[0], { do: 'write', texts: ['أ', 'ب', 'ت'] });
    timeUp(room);
    let guard = 0;
    while (room.phase !== 'final' && guard++ < 60) { if (room.deadline) timeUp(room); else room.next(); }
    assert.equal(room.phase, 'final', key);
  }
});

test('the chef who drew "one word" writes one word', () => {
  const { room, ids } = begin('jadda', 3);
  room.holds = (card, id) => card === 'kelma' && id === ids[0];
  write(room, ids[0], 'كلمتين هوني');
  assert.equal(room.isDone(ids[0]), false);
  write(room, ids[0], 'قفطان');
  assert.equal(room.isDone(ids[0]), true);
});

/** Random phones: they write, vote, change their mind, sleep. */
function anyMove(room, ids) {
  const any = (n) => Math.floor(Math.random() * n);
  const id = ids[any(ids.length)];
  const words = ['مقرونة', 'ma9rouna', 'كسكسي', 'تاي', 'قهوة سخونة برشا', 'l7am', 'دجاج بالبطاطا', '9attous', 'حوت'];
  if (room.phase === 'write') {
    if (Math.random() < 0.04) return room.skip();
    return play(room, id, { do: 'write', text: `${words[any(words.length)]}${Math.random() < 0.4 ? ` ${any(9)}` : ''}`, texts: ['أ', 'ب', 'ت'].map((x) => `${x} ${words[any(words.length)]}`) });
  }
  if (room.phase === 'vote') {
    if (Math.random() < 0.04) return room.skip();
    const picks = Object.fromEntries(Array.from({ length: 12 }, (_, w) => [w, ids[any(ids.length)]]));
    return play(room, id, { do: 'vote', w: any(room.game.items.length), picks, lock: Math.random() < 0.7 });
  }
  if (room.phase === 'plates' && Math.random() < 0.6) return play(room, room.hostId, { do: any(2) ? 'join' : 'apart', a: any(5), b: any(5) });
  return room.next();
}

test('full tables of every game of the pen reach the end, with 3 to 12 people who do anything', () => {
  for (const key of ['jadda', 'nas', 'chkoun', 'kethba']) for (const n of [GAMES[key].minPlayers, 7, MAX_PLAYERS]) {
    const { room, ids } = begin(key, n, { rounds: 2 });
    let steps = 0;
    while (room.phase !== 'final' && steps++ < 5000) {
      anyMove(room, ids);
      if (steps === 40) room.remove(ids.at(-1));
      if (steps === 60) room.join(sid(n - 1), 'back');
      if (steps % 9 === 0) for (const id of ids) seen(room.view(id));
    }
    assert.equal(room.phase, 'final', `${key} with ${n}`);
    room.next();
    assert.equal(room.phase, 'lobby');
  }
});

test('a restart in the middle loses nothing, and the copy stays small', () => {
  const seal = createSeal('a key for the tests');
  let biggest = 0;
  for (const key of ['jadda', 'nas', 'chkoun', 'kethba']) {
    let { room, ids } = begin(key, 12, { rounds: 2 });
    let steps = 0;
    while (room.phase !== 'final' && steps++ < 5000) {
      anyMove(room, ids);
      if (steps % 25) continue;
      const copy = seal.seal(room.save());
      biggest = Math.max(biggest, copy.length);
      const again = Table.load(seal.open(copy), { now: () => clock });
      for (const id of ids) {
        const [a, b] = [room.view(id), again.view(id)].map(({ remaining, players, ...v }) => v);
        assert.deepEqual(b, a, `${key} ${room.phase}`);
      }
      room = again;
      for (const id of ids) room.setConnected(id, true);
    }
    assert.equal(room.phase, 'final');
  }
  assert.ok(biggest < MAX_SAVE / 4, `${biggest} characters`);
});
