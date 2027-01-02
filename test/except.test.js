import test from 'node:test';
import assert from 'node:assert/strict';
import { Table, MAX_PLAYERS } from '../table.js';
import { GAMES } from '../games/index.js';
import { gives } from '../games/match.js';
import { plain } from '../public/plain.js';
import { createSeal, MAX_SAVE } from '../save.js';
import { THINGS } from '../words/aki.js';
import { TOPICS } from '../words/ashra.js';
import { SYSTEMS, QUESTIONS } from '../words/sistam.js';

const KEYS = ['aki', 'ashra', 'sistam'];
const sid = (n) => `secret-of-player-${n}`;
let clock = 0;

/** A table that plays one of these games, before the first hunt. */
function begin(game, n, settings = {}, { own = [], tv = false } = {}) {
  const room = new Table('TEST', { now: () => clock });
  const ids = [];
  for (let i = 0; i < n; i++) ids.push(room.join(sid(i), `P${i}`).player.id);
  if (tv) room.addTv('tv');
  room.choose(game);
  room.configure(settings);
  for (const [i, a] of own) room.addOwn(ids[i], a);
  room.start();
  assert.equal(room.phase, 'back');
  return { room, ids };
}
const play = (room, id, what) => room.act(id, { t: 'play', ...what });
const go = (room) => play(room, room.game.seeker, { do: 'go' });
const say = (room, id, text) => play(room, id, { do: 'say', text });
const helpers = (room) => room.game.helpers();
const timeUp = (room) => { clock = room.deadline + 1300; return room.tick(); };
const scoreOf = (room, id) => room.players.get(id).score;
const WORDS = ['كبير', 'أزرق', 'قديم', 'يلمع', 'غالي', 'يحكي', 'طويل', 'مقلوب', 'سخون', 'ثقيل', 'فرحان', 'مشقوق'];
/** The secret is anywhere in what this phone, or this TV, has received. */
function knows(view, room) {
  const text = JSON.stringify(view);
  const { game } = room;
  if (game.constructor.key === 'ashra') return 'secret' in view;
  const { w } = game.read(game.card);
  return 'secret' in view || text.includes(JSON.stringify(w.ar)) || text.includes(JSON.stringify(w.lt));
}

test('the cards of these games are complete in both scripts, and never twice the same', () => {
  const check = (w) => {
    assert.ok(w.ar && w.lt, JSON.stringify(w));
    assert.ok(!/[a-z]/i.test(w.ar), `Latin letters in ${w.ar}`);
    assert.ok(!/[\u0600-\u06ff]/.test(w.lt), `Arabic letters in ${w.lt}`);
    assert.ok(!/[ڨ…]/.test(w.ar), `a letter the fonts lack: ${w.ar}`);
  };
  for (const list of [THINGS, TOPICS, SYSTEMS]) {
    list.forEach((c) => check(c.w));
    for (const k of ['ar', 'lt']) assert.equal(new Set(list.map((c) => c.w[k])).size, list.length);
  }
  SYSTEMS.forEach((c) => check(c.ex));
  QUESTIONS.forEach(check);
  assert.ok(THINGS.length >= 110 && TOPICS.length >= 110 && SYSTEMS.length >= 90 && QUESTIONS.length >= 40);
  assert.ok(SYSTEMS.filter((c) => c.crowd).length < 12);
  // The same spelling never means two things.
  const names = THINGS.flatMap((c) => [...new Set(c.also.map(plain))]);
  assert.deepEqual(names.filter((x, i) => names.indexOf(x) !== i), []);
  // The first in line is the shown one, and it is right in both scripts.
  for (const c of THINGS) assert.ok(c.also.includes(c.w.ar) && c.also.includes(c.w.lt));
});

test('one turns their back, and only their phone does not know the secret, with a TV and without', () => {
  for (const tv of [false, true]) {
    for (const game of KEYS) {
      const { room, ids } = begin(game, 4, {}, { tv });
      const { seeker } = room.game;
      assert.ok(room.isDone(ids.find((id) => id !== seeker)) && !room.isDone(seeker), 'everybody waits for the seeker');
      assert.ok(ids.every((id) => !('secret' in room.view(id))) && !('secret' in room.tvView()), 'nothing is shown before the seeker is ready');
      play(room, ids.find((id) => id !== seeker), { do: 'go' });
      assert.equal(room.phase, 'back', 'nobody else can start it');
      go(room);
      assert.equal(room.phase, 'hunt');
      assert.ok(!knows(room.view(seeker), room), `${game}: the seeker's phone never receives it`);
      assert.ok(ids.filter((id) => id !== seeker).every((id) => 'secret' in room.view(id)));
      assert.ok('secret' in room.tvView());
      assert.ok(!('choices' in room.tvView()) && !('asks' in room.tvView()));
      assert.equal(room.view(seeker).role, 'seeker');
      // Whoever arrives in the middle watches, without the secret: they could be sitting next to the seeker.
      const late = room.join(sid(50), 'Late').player.id;
      assert.equal(room.view(late).role, 'late');
      assert.ok(!knows(room.view(late), room));
      play(room, seeker, { do: 'give' });
      assert.equal(room.phase, 'caught');
      assert.ok([...ids, late].every((id) => 'secret' in room.view(id)), 'then everybody reads it');
    }
  }
});

test('aki: the others describe theirs, without the word itself nor the word of somebody else', () => {
  const { room } = begin('aki', 5, { seconds: 90 });
  go(room);
  const { game } = room;
  game.card = THINGS.findIndex((c) => c.w.ar === 'تلفون');
  const [a, b, c, d] = helpers(room);
  assert.equal(room.view(a).may, 1);
  say(room, a, 'تلفوني قديم');
  assert.equal(room.view(a).refused.why, 'tells');
  say(room, a, 'portable jdid');
  assert.equal(room.view(a).refused.why, 'tells', 'another name of it says as much');
  assert.equal(game.hints.length, 0);
  say(room, a, 'مشقوق');
  assert.equal(room.view(a).refused, null);
  assert.ok(room.isDone(a));
  say(room, a, 'أسود');
  assert.equal(game.hints.length, 1, 'one word each');
  say(room, b, 'المشقوق');
  assert.equal(room.view(b).refused.why, 'said');
  assert.equal(room.view(c).refused, null, 'only that phone is told');
  assert.ok(!('refused' in room.view(game.seeker)));
  say(room, b, 'ديما فارغ');
  say(room, c, 'يسخن أكثر منّي ومن الناس الكل في الصيف');
  assert.ok(game.hints[2].text.length <= GAMES.aki.max);
  assert.deepEqual(room.view(game.seeker).hints, room.tvView().hints);
  // A first mistake: one more word each, and the secret is still out of sight.
  const { seeker } = game;
  play(room, a, { do: 'guess', text: 'تلفون' });
  assert.equal(room.phase, 'hunt', 'only the seeker guesses');
  play(room, seeker, { do: 'guess', text: 'كرهبة' });
  play(room, seeker, { do: 'guess', text: 'الكرهبة' });
  assert.equal(room.phase, 'hunt', 'the same answer twice costs one try');
  assert.equal(room.view(a).may, 2);
  assert.ok(!room.isDone(a) && !knows(room.view(seeker), room));
  say(room, a, 'أسود');
  assert.equal(game.hints.length, 4);
  play(room, seeker, { do: 'guess', text: 'talifoun' });
  assert.equal(room.phase, 'caught');
  const v = room.view(seeker);
  assert.deepEqual([v.found, v.secret.ar], [true, 'تلفون']);
  assert.deepEqual(v.gains, { [seeker]: 2, [a]: 1, [b]: 1, [c]: 1 }, 'found with the second try; whoever said nothing gets nothing');
  play(room, a, { do: 'crown', id: b });
  play(room, seeker, { do: 'crown', id: seeker });
  assert.equal(game.crown, null, 'only the seeker gives the crown, and not to themselves');
  play(room, seeker, { do: 'crown', id: d });
  play(room, seeker, { do: 'crown', id: b });
  assert.equal(room.view(a).gains[b], 2, 'one crown, for the last one chosen');
  assert.equal(scoreOf(room, b), 0, 'nothing is counted before going on');
  play(room, seeker, { do: 'go' });
  assert.deepEqual([seeker, a, b, c, d].map((id) => scoreOf(room, id)), [2, 1, 2, 1, 0]);
  assert.equal(room.phase, 'back');
  assert.notEqual(room.game.seeker, seeker);
  assert.deepEqual([room.game.hints, room.game.guesses, room.game.crown], [[], [], null]);
});

test('aki: the words of these tests give no card away', () => {
  for (const word of WORDS) for (const c of THINGS) for (const name of c.also) assert.ok(!gives(word, name), `${word} gives ${name}`);
});

test('aki: the right thing is recognised in any spelling, another thing is not', () => {
  const tries = (thing, text) => {
    const { room } = begin('aki', 3);
    go(room);
    room.game.card = THINGS.findIndex((c) => c.w.ar === thing);
    play(room, room.game.seeker, { do: 'guess', text });
    return room.game.found;
  };
  for (const [thing, text] of [['تلفون', 'التلفون'], ['تلفون', 'portable'], ['فريجيدار', 'frigo'], ['فريجيدار', 'الثلاجة'], ['صبّاط', 'sabbat'], ['هديّة', 'kadou'], ['هديّة', 'hdia'], ['باب الدار', 'باب'], ['خشم', 'nif'], ['كرهبة', 'karhba']]) assert.ok(tries(thing, text), `${text} is ${thing}`);
  for (const [thing, text] of [['باب الدار', 'بلاصة'], ['جيب', 'جوع'], ['سحابة', 'صباح'], ['تلفون', 'تلفزة'], ['ساك', 'ساقين'], ['شعر', 'خشم']]) assert.ok(!tries(thing, text), `${text} is not ${thing}`);
  assert.ok(gives('داري كبيرة', 'دار') && !gives('كبيرة برشا', 'دار') && !gives('fere8', 'Fer'));
});

test('aki: the others can accept an answer that the server refused', () => {
  for (const [misses, points] of [[1, 3], [2, 2]]) {
    const { room } = begin('aki', 4);
    go(room);
    const { seeker } = room.game;
    const [a, b] = helpers(room);
    say(room, a, 'كبير');
    play(room, a, { do: 'accept', n: 0 });
    assert.equal(room.phase, 'hunt', 'there is nothing to accept yet');
    for (let i = 0; i < misses; i++) play(room, seeker, { do: 'guess', text: `بلابلا${'خ'.repeat(i * 4)}` });
    play(room, seeker, { do: 'accept', n: misses });
    play(room, b, { do: 'accept', n: misses - 1 });
    assert.equal(room.game.found, false, 'not by the seeker, nor for an older answer');
    play(room, b, { do: 'accept', n: misses });
    assert.equal(room.phase, 'caught');
    assert.deepEqual(room.game.gains(), { [seeker]: points, [a]: 1 });
  }
});

test('ashra: each has something to find for the number, and the seeker looks for the number', () => {
  const { room } = begin('ashra', 5);
  go(room);
  const { game } = room;
  const { seeker } = game;
  assert.ok(game.number >= 1 && game.number <= 10);
  const [a, b, c, d] = helpers(room);
  const asks = helpers(room).map((id) => room.view(id).ask);
  assert.equal(new Set(asks.map((x) => x.ar)).size, 4, 'not twice the same question');
  assert.ok(!('ask' in room.view(seeker)));
  const before = room.view(a).ask;
  assert.equal(room.view(a).canSwap, true);
  play(room, a, { do: 'swap' });
  const now = room.view(a).ask;
  assert.notDeepEqual(now, before);
  play(room, a, { do: 'swap' });
  assert.deepEqual(room.view(a).ask, now, 'once');
  for (const text of ['7', 'نعطيها ٧', '7/10', 'هي 7 برك']) {
    say(room, a, text);
    assert.equal(room.view(a).refused.why, 'number', text);
  }
  say(room, a, '7arra barcha');
  assert.equal(game.hints.length, 1, 'digits are letters too');
  assert.deepEqual(game.hints[0], { by: a, text: '7arra barcha', ask: now });
  assert.ok(!('ask' in room.view(a)), 'nothing more to answer');
  say(room, b, 'كسكسي');
  game.number = 6;
  play(room, seeker, { do: 'guess', number: 11 });
  play(room, seeker, { do: 'guess', number: '6' });
  assert.equal(game.tries, 0);
  play(room, seeker, { do: 'guess', number: 3 });
  assert.deepEqual(room.view(seeker).guesses, [{ number: 3, more: true }]);
  play(room, seeker, { do: 'guess', number: 3 });
  assert.equal(game.tries, 1, 'the same number twice costs one try');
  assert.ok('ask' in room.view(a) && 'ask' in room.view(c), 'one more question each');
  play(room, seeker, { do: 'guess', number: 7 });
  assert.equal(room.phase, 'caught');
  assert.equal(room.view(seeker).secret, 6);
  assert.deepEqual(room.game.gains(), { [seeker]: 1 }, 'so close');
  assert.equal(scoreOf(room, d), 0);
  // The number of the hunt before does not come back at once.
  for (let i = 0; i < 30; i++) {
    const last = game.before;
    play(room, game.seeker, { do: 'go' });
    if (room.phase === 'scores' || room.phase === 'final') break;
    if (room.phase === 'hunt') { assert.notEqual(game.number, last); play(room, game.seeker, { do: 'give' }); }
  }
});

test('sistam: the seeker says the rule out loud, and never gets a list to choose from', () => {
  const { room } = begin('sistam', 5, { seconds: 180 }, { tv: true });
  go(room);
  const { game } = room;
  const { seeker } = game;
  const [a, b, c, d] = helpers(room);
  assert.ok(room.view(a).secret.ar && room.view(a).secret.ex.ar);
  assert.equal(room.view(seeker).asks.length, 12);
  play(room, b, { do: 'slip', id: a });
  play(room, c, { do: 'slip', id: a });
  assert.deepEqual(game.slips, { [a]: 1 }, 'two people saw the same mistake');
  clock += 5000;
  play(room, c, { do: 'slip', id: a });
  play(room, seeker, { do: 'slip', id: b });
  play(room, b, { do: 'slip', id: seeker });
  assert.deepEqual(room.view(seeker).slips, { [a]: 2 });
  // The clock stops while they say it.
  const left = room.deadline - clock;
  play(room, a, { do: 'judge', ok: true });
  assert.equal(room.phase, 'hunt', 'there is nothing to judge yet');
  play(room, seeker, { do: 'raise' });
  assert.equal(room.deadline, null);
  assert.ok(room.view(a).judging && room.tvView().judging);
  clock += 60_000;
  assert.equal(room.tick(), false);
  play(room, seeker, { do: 'lower' });
  assert.equal(room.deadline - clock, left, 'and goes on from there');
  for (const more of [2, 1]) {
    play(room, seeker, { do: 'raise' });
    play(room, seeker, { do: 'judge', ok: true });
    assert.equal(room.phase, 'hunt', 'nobody judges themselves');
    play(room, b, { do: 'judge', ok: false });
    assert.deepEqual([room.phase, room.view(seeker).more, room.view(seeker).judging, room.deadline - clock], ['hunt', more, false, left]);
    assert.ok(!knows(room.view(seeker), room) && !('choices' in room.view(seeker)), 'still no help');
  }
  for (const m of [{ do: 'show' }, { do: 'pick', w: 0 }, { do: 'guess', text: 'x' }]) play(room, seeker, m);
  assert.deepEqual([room.phase, game.tries], ['hunt', 2]);
  play(room, seeker, { do: 'raise' });
  play(room, b, { do: 'judge', ok: true });
  assert.equal(room.phase, 'caught');
  assert.deepEqual(game.gains(), { [seeker]: 1, [b]: 1, [c]: 1, [d]: 1 }, 'not for the one who broke the rule');
});

test('sistam: right at once, wrong three times, or a last word when the time is up', () => {
  const points = (wrong, then) => {
    const { room } = begin('sistam', 4);
    go(room);
    for (let i = 0; i <= wrong && room.phase === 'hunt'; i++) {
      play(room, room.game.seeker, { do: 'raise' });
      play(room, helpers(room)[0], { do: 'judge', ok: i === wrong && then });
    }
    assert.equal(room.phase, 'caught');
    return room.game.gains()[room.game.seeker] ?? 0;
  };
  assert.deepEqual([points(0, true), points(1, true), points(2, true), points(2, false)], [3, 2, 1, 0]);

  // Nobody runs out of time without a last word, and there is only one.
  for (const [ok, gain] of [[true, 3], [false, 0]]) {
    const { room } = begin('sistam', 4);
    go(room);
    const { seeker } = room.game;
    const { step } = room;
    assert.equal(timeUp(room), true);
    assert.ok(room.phase === 'hunt' && room.step > step && room.view(seeker).last && room.view(seeker).judging);
    assert.equal(room.deadline - clock, 25_000);
    play(room, seeker, { do: 'lower' });
    assert.equal(room.view(seeker).judging, true, 'there is no time left to ask');
    play(room, helpers(room)[1], { do: 'judge', ok });
    assert.deepEqual([room.phase, room.game.gains()[seeker] ?? 0], ['caught', gain]);
  }
  // Nothing to say, or nobody to judge.
  const quiet = begin('sistam', 4).room;
  go(quiet);
  timeUp(quiet);
  timeUp(quiet);
  assert.deepEqual([quiet.phase, quiet.game.found], ['caught', false]);
  const asleep = begin('sistam', 4).room;
  go(asleep);
  play(asleep, asleep.game.seeker, { do: 'raise' });
  asleep.skip();
  assert.deepEqual([asleep.game.stopped, asleep.game.tries, asleep.phase], [null, 1, 'hunt']);
  const tired = begin('sistam', 4).room;
  go(tired);
  play(tired, tired.game.seeker, { do: 'give' });
  assert.equal(tired.phase, 'caught');
});

test('ashra: every question can be measured, and a table saved with a longer list goes on', () => {
  for (const { w } of TOPICS) {
    assert.ok(/: قدّاش .+؟$/.test(w.ar) && /: 9addech .+\?$/.test(w.lt), w.lt);
    assert.ok(w.ar.length <= 50 && w.lt.length <= 54, w.lt);
  }
  const { room, ids } = begin('ashra', 4);
  go(room);
  const helper = helpers(room)[0];
  room.game.asks[helper] = TOPICS.length + 9;
  room.game.deck.push(TOPICS.length + 3);
  for (const id of ids) room.view(id);
  play(room, helper, { do: 'swap' });
  assert.ok(room.view(helper).ask.ar);
});

test('a system that needs neighbours stays away from a small table', () => {
  for (let i = 0; i < 40; i++) {
    const { room } = begin('sistam', 3);
    assert.ok(room.game.deck.every((n) => !SYSTEMS[n].crowd));
  }
  // Some went home in the middle of the game.
  const { room, ids } = begin('sistam', 5);
  room.game.deck.push(SYSTEMS.findIndex((c) => c.crowd));
  for (const id of ids.filter((x) => x !== room.game.seeker).slice(0, 2)) room.remove(id);
  go(room);
  assert.ok(!SYSTEMS[room.game.card].crowd);
});

test('everybody searches once in each round, then the ranking comes', () => {
  for (const game of KEYS) {
    const { room, ids } = begin(game, 4, { rounds: 2 });
    for (const round of [1, 2]) {
      const seen = [];
      while (room.phase === 'back') {
        seen.push(room.game.seeker);
        assert.equal(room.view(ids[0]).toGo, 4 - seen.length);
        go(room);
        timeUp(room);
        if (room.phase === 'hunt') timeUp(room);
        assert.equal(room.phase, 'caught');
        play(room, room.game.seeker, { do: 'crown', id: helpers(room)[0] });
        const other = ids.find((id) => id !== room.game.seeker && id !== room.hostId);
        play(room, other, { do: 'go' });
        assert.equal(room.phase, 'caught', 'only the seeker or the host goes on');
        play(room, room.hostId, { do: 'go' });
      }
      assert.deepEqual([...seen].sort(), [...ids].sort());
      assert.equal(room.phase, round === 1 ? 'scores' : 'final');
      assert.equal(Object.values(room.view(ids[0]).deltas).reduce((a, b) => a + b), 4, 'one crown for each hunt');
      room.next();
    }
    assert.equal(room.phase, 'lobby');
  }
});

test('people come and go: a seeker who leaves ends the hunt, whoever comes back waits for the next', () => {
  for (const game of KEYS) {
    const { room, ids } = begin(game, 5);
    go(room);
    const { seeker } = room.game;
    room.remove(seeker);
    assert.equal(room.phase, 'back');
    assert.notEqual(room.game.seeker, seeker);
    room.join(sid(ids.indexOf(seeker)), 'again');
    assert.equal(room.players.get(seeker).playing, false);
    room.skip(); // the next seeker is asleep
    assert.equal(room.phase, 'back');
    assert.equal(room.players.get(seeker).playing, true);
    const { seeker: third } = room.game;
    go(room);
    const [helper] = helpers(room);
    if (game !== 'sistam') say(room, helper, 'كبير'); else play(room, helpers(room)[1], { do: 'slip', id: helper });
    room.remove(helper);
    assert.equal(room.phase, 'hunt');
    assert.ok(room.view(third).players.some((p) => p.id === helper), 'their name still stands next to what they said');
    const newcomer = room.join(sid(60), 'New').player.id;
    play(room, third, { do: 'give' });
    room.remove(third);
    assert.equal(room.phase, 'caught');
    play(room, room.hostId, { do: 'go' });
    assert.ok(room.game.order.includes(newcomer) && room.players.get(newcomer).playing);
    let hunts = 0;
    let last = false;
    while (room.phase === 'back' && hunts++ < 20) { last ||= room.game.seeker === newcomer; room.skip(); }
    assert.ok(last && room.phase === 'final');
  }
});

test('the cards of the players come out first, for somebody else', () => {
  for (const [game, text] of [['aki', 'طاجين جدّتي'], ['sistam', 'كل جواب يبدا بضحكة']]) {
    for (let i = 0; i < 15; i++) {
      const { room, ids } = begin(game, 4, {}, { own: [[1, text]] });
      let author = null;
      while (room.phase === 'back') {
        go(room);
        if (room.game.secret().ar === text) author = room.game.seeker;
        if (game === 'aki' && author && room.phase === 'hunt') {
          say(room, helpers(room)[0], 'طاجين كبير');
          assert.equal(room.game.hints.length, 0, 'it gives the thing away');
          play(room, room.game.seeker, { do: 'guess', text: 'tajin jaddti' });
          assert.equal(room.game.found, true);
          break;
        }
        if (game === 'sistam' && author) {
          assert.ok(!knows(room.view(room.game.seeker), room));
          break;
        }
        play(room, room.game.seeker, { do: 'give' });
        play(room, room.hostId, { do: 'go' });
      }
      assert.ok(author && author !== ids[1]);
    }
  }
  const { room } = begin('ashra', 3, {}, { own: [[0, 'بلاصة في حومتنا']] });
  go(room);
  assert.ok(helpers(room).some((id) => room.view(id).ask.ar === 'بلاصة في حومتنا'));
});

test('nothing a phone sends can break these games', () => {
  const junk = [null, undefined, NaN, -1, 1.5, 1e9, '', 'x', [], {}, true, '__proto__', 'constructor'];
  for (const game of KEYS) {
    const { room, ids } = begin(game, 4);
    for (const phase of ['back', 'hunt', 'caught']) {
      if (phase === 'hunt') go(room);
      if (phase === 'caught') play(room, room.game.seeker, { do: 'give' });
      assert.equal(room.phase, phase);
      for (const id of [...ids, 'nobody']) {
        for (const what of ['say', 'swap', 'accept', 'slip', 'judge', 'crown', 'raise', 'lower', 'pick', 'guess', 'toString']) {
          // Any word is a real answer from the seeker.
          if ((what === 'raise' || (what === 'guess' && game === 'aki')) && id === room.game.seeker) continue;
          for (const x of junk) play(room, id, { do: what, text: x, number: x, id: x, w: x, ok: x, n: x });
        }
      }
      assert.equal(room.phase, phase);
      assert.ok(Object.keys(room.game.gains()).length <= 1);
      room.view(ids[0]);
      room.tvView();
      room.save();
    }
  }
});

test('a restart brings a hunt back, whatever was going on, even with the clock stopped', () => {
  const seal = createSeal('k');
  for (const game of KEYS) {
    let { room, ids } = begin(game, MAX_PLAYERS, { rounds: 2 });
    const back = () => {
      const copy = seal.seal(room.save());
      assert.ok(copy.length < MAX_SAVE, `${game} ${copy.length}`);
      const views = ids.map((id) => ({ ...room.view(id), players: 0, remaining: 0, tv: 0 }));
      room = Table.load(seal.open(copy), { now: () => clock });
      assert.deepEqual(ids.map((id) => ({ ...room.view(id), players: 0, remaining: 0, tv: 0 })), views);
      ids.forEach((id, i) => room.join(sid(i)));
    };
    back();
    go(room);
    back();
    helpers(room).forEach((id, i) => (game === 'sistam' ? play(room, id, { do: 'slip', id: helpers(room)[(i + 1) % 11] }) : say(room, id, WORDS[i])));
    if (game !== 'sistam') assert.equal(room.game.hints.length, 11);
    back();
    if (game === 'sistam') {
      play(room, room.game.seeker, { do: 'raise' });
      back();
      assert.equal(room.deadline, null);
      play(room, helpers(room)[0], { do: 'judge', ok: false });
      back();
    } else if (game === 'aki') play(room, room.game.seeker, { do: 'guess', text: 'بلابلا' });
    else play(room, room.game.seeker, { do: 'guess', number: room.game.number === 1 ? 9 : 1 });
    assert.equal(room.game.tries, 1);
    back();
    play(room, room.game.seeker, { do: 'give' });
    play(room, room.game.seeker, { do: 'crown', id: helpers(room)[3] });
    back();
    play(room, room.game.seeker, { do: 'go' });
    assert.equal(room.phase, 'back');
    back();
  }
});

test('the chef gets more time or less in these games too', () => {
  for (const game of KEYS) {
    assert.deepEqual(GAMES[game].twists, ['barred', 'kar']);
    const { room, ids } = begin(game, 4, { seconds: 120 });
    room.evening = { holds: () => false, secondsFor: (id, s) => s + 30, advance() {} };
    const { seeker } = room.game;
    room.game.hunt();
    assert.equal(room.deadline - clock, 150_000);
    assert.equal(room.game.common().seconds, 150);
    assert.ok(ids.includes(seeker));
  }
});
