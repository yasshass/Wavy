import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { WebSocket } from 'ws';
import { createGameServer } from '../server.js';
import { createSeal } from '../save.js';

const { http, wss, tables } = createGameServer({ tickMs: 100, gatherMs: 300, seal: createSeal('test key') });
http.listen(0);
await once(http, 'listening');
const { port } = http.address();
const base = `http://127.0.0.1:${port}`;
test.after(() => { for (const c of wss.clients) c.terminate(); http.close(); });

class Phone {
  constructor(n, at = port) { this.at = at; this.sid = `sid-number-000000${n}`; this.name = `P${n}`; this.log = []; this.waiting = []; }
  async open() {
    this.ws = new WebSocket(`ws://127.0.0.1:${this.at}/ws`);
    this.ws.on('message', (d) => {
      const m = JSON.parse(d);
      if (m.t === 'state') this.state = m;
      this.log.push(m);
      this.waiting = this.waiting.filter((w) => !w(m));
    });
    await once(this.ws, 'open');
    return this;
  }
  send(m) { this.ws.send(JSON.stringify({ sid: this.sid, name: this.name, ...m })); }
  until(ok) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`timeout: ${ok}`)), 6000);
      const check = (m) => ok(m) && (clearTimeout(timer), resolve(m), true);
      if (!this.log.some(check)) this.waiting.push(check);
    });
  }
}

test('serves the page on / and on a table link, and nothing outside public', async () => {
  for (const path of ['/', '/BCDF', '/tv/BCDF']) {
    const res = await fetch(base + path);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(!html.includes('{{ORIGIN}}') && html.includes(base));
  }
  assert.equal(await (await fetch(`${base}/healthz`)).text(), 'ok');
  for (const path of ['/server.js', '/%2e%2e/server.js', '/package.json', '/table.js', '/games/mouja.js']) {
    assert.equal((await fetch(base + path)).status, 404, path);
  }
});

test('three phones play, one drops and resumes', async () => {
  const [a, b, c] = await Promise.all([1, 2, 3].map((n) => new Phone(n).open()));
  a.send({ t: 'create' });
  const { code } = await a.until((m) => m.t === 'state');
  b.send({ t: 'join', code: code.toLowerCase() });
  c.send({ t: 'join', code });
  await a.until((m) => m.players?.length === 3);

  b.send({ t: 'start' }); // not the host: ignored
  a.send({ t: 'start' });
  await Promise.all([a, b, c].map((p) => p.until((m) => m.phase === 'clue')));

  b.ws.terminate();
  await a.until((m) => m.phase === 'clue' && m.players.some((p) => !p.connected));
  const again = await new Phone(2).open();
  again.send({ t: 'resume', code });
  await again.until((m) => m.phase === 'clue' && m.mine);

  for (const p of [a, again, c]) p.send({ t: 'clue', text: 'قهوة', step: p.state.step });
  await a.until((m) => m.phase === 'guess');
  for (const p of [a, again, c]) {
    await p.until((m) => m.phase === 'guess');
    for (const card of p.state.cards) p.send({ t: 'guess', id: card.id, value: 50, lock: true });
  }
  const { step } = await a.until((m) => m.phase === 'reveal');
  a.send({ t: 'next', step });
  a.send({ t: 'next', step }); // a double tap must not skip an answer
  await c.until((m) => m.reveal?.index === 1);
  a.send({ t: 'ping' });
  await a.until((m) => m.t === 'pong');
  assert.equal(a.state.reveal.index, 1);
});

test('unknown tables, strangers and kicked players get a clear answer', async () => {
  const [a, b] = await Promise.all([7, 8].map((n) => new Phone(n).open()));
  b.send({ t: 'join', code: 'ZZZZ' });
  await b.until((m) => m.code === 'gone');
  a.send({ t: 'create' });
  const { code } = await a.until((m) => m.t === 'state');
  b.send({ t: 'resume', code });
  await b.until((m) => m.code === 'who');
  b.send({ t: 'join', code });
  await a.until((m) => m.players?.length === 2);
  a.send({ t: 'kick', id: b.state?.you ?? 'p2' });
  await b.until((m) => m.t === 'left' && m.reason === 'kicked');
  b.ws.send('not json'); b.ws.send('null'); b.ws.send('[]');
  b.send({ t: 'ping' });
  await b.until((m) => m.t === 'pong');
});

class Tv extends Phone {
  constructor(n) { super(n); this.id = `tv-number-000000${n}`; }
  async open() { await super.open(); this.ws.send(JSON.stringify({ t: 'tv', id: this.id })); return this; }
}
const last = (p, t) => p.log.filter((m) => m.t === t).at(-1);

test('a TV gets its own page, also on the short address', async () => {
  const ua = 'Mozilla/5.0 (SMART-TV; LINUX; Tizen 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Version/5.0 TV Safari/537.36';
  const res = await fetch(`${base}/`, { headers: { 'user-agent': ua }, redirect: 'manual' });
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), '/tv');
  const phone = 'Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Mobile Safari/537.36';
  assert.equal((await fetch(`${base}/`, { headers: { 'user-agent': phone }, redirect: 'manual' })).status, 200);
  for (const path of ['/tv', '/tv/test']) assert.match(await (await fetch(base + path)).text(), /tv[-a-z]*\.js/);
});

test('a phone links a TV by its code; the TV can be sent away and comes back by itself', async () => {
  const [tv, a] = [await new Tv(1).open(), await new Phone(11).open()];
  const wait = await tv.until((m) => m.t === 'wait');
  assert.ok(wait.qr.url.endsWith(`/tv/${wait.code}`) && wait.qr.d.startsWith('M'));
  a.send({ t: 'create' });
  const { code } = await a.until((m) => m.t === 'state');
  a.send({ t: 'link', code: 'ZZZZ' });
  await a.until((m) => m.t === 'note' && m.code === 'notv');
  a.send({ t: 'link', code: wait.code.toLowerCase() });
  await a.until((m) => m.t === 'state' && m.tv);
  const seen = await tv.until((m) => m.t === 'table');
  assert.equal(seen.code, code);
  assert.ok(seen.qr.url.endsWith(`/${code}`));

  tv.ws.terminate();
  await a.until(() => a.state.tv === false);
  const back = await new Tv(1).open();
  await back.until((m) => m.t === 'table' && m.code === code);
  await a.until(() => a.state.tv === true);
  // A TV only watches: it cannot start, leave or kick.
  back.ws.send(JSON.stringify({ t: 'kick', id: a.state.you }));

  a.send({ t: 'unlink' });
  await back.until((m) => m.t === 'wait');
  await a.until(() => a.state.tv === false);
  assert.equal(a.state.players.length, 1);
});

test('after a restart the phones bring the table back, the newest copy wins', async () => {
  const phones = await Promise.all([21, 22, 23].map((n) => new Phone(n).open()));
  const [a, b, c] = phones;
  const tv = await new Tv(2).open();
  a.send({ t: 'create' });
  const { code } = await a.until((m) => m.t === 'state');
  const older = (await a.until((m) => m.t === 'save')).save;
  b.send({ t: 'join', code }); c.send({ t: 'join', code });
  a.send({ t: 'link', code: (await tv.until((m) => m.t === 'wait')).code });
  await a.until((m) => m.players?.length === 3 && m.tv);
  a.send({ t: 'start' });
  await Promise.all(phones.map((p) => p.until((m) => m.phase === 'clue')));
  b.send({ t: 'clue', text: 'كفتاجي', step: b.state.step });
  await a.until((m) => m.players?.some((p) => p.done));
  const { save } = await new Promise((r) => { setTimeout(() => r(last(b, 'save')), 250); });
  assert.ok(!Buffer.from(save, 'base64url').toString('latin1').includes('sid-number'), 'unreadable on the phone');
  const { target } = a.state.mine;

  tables.delete(code); // the server forgot everything
  for (const p of [...phones, tv]) p.ws.terminate();
  const [a2, b2, c2, x] = await Promise.all([21, 22, 23, 24].map((n) => new Phone(n).open()));
  const tv2 = await new Tv(2).open();
  await tv2.until((m) => m.t === 'wait');
  a2.send({ t: 'resume', code });
  await a2.until((m) => m.code === 'gone');
  x.send({ t: 'restore', code, save });
  await x.until((m) => m.code === 'who');
  x.send({ t: 'restore', code, save: `${save.slice(0, -4)}AAAA` });
  await x.until((m) => m.code === 'gone');
  a2.send({ t: 'restore', code, save: older }); // slept through the start of the game
  b2.send({ t: 'restore', code, save });
  c2.send({ t: 'restore', code, save });
  await Promise.all([a2, b2, c2].map((p) => p.until((m) => m.phase === 'clue' && m.players.every((q) => q.connected))));
  assert.equal(a2.state.mine.target, target);
  assert.equal(b2.state.mine.clue, 'كفتاجي');
  await tv2.until((m) => m.t === 'table' && m.phase === 'clue');
  // Late, but the table is there again.
  a2.ws.terminate();
  const a3 = await new Phone(21).open();
  a3.send({ t: 'restore', code, save: older });
  await a3.until((m) => m.phase === 'clue');
});

test('a TV that can read aloud says so, and the phones keep quiet as long as it is there', async () => {
  const [tv, a] = [await new Tv(7).open(), await new Phone(71).open()];
  a.send({ t: 'create' });
  await a.until((m) => m.t === 'state');
  a.send({ t: 'voice' }); // a phone is not a TV
  a.send({ t: 'link', code: (await tv.until((m) => m.t === 'wait')).code });
  await a.until((m) => m.tv === true);
  assert.equal(a.state.voice, false);
  tv.ws.send(JSON.stringify({ t: 'voice' }));
  await a.until((m) => m.voice === true);
  tv.ws.terminate();
  await a.until(() => a.state.voice === false);
  a.ws.terminate();
});

test('in the games of the big button, everything comes to the phones on time', async () => {
  // This server never looks at its tables by itself: only their alarms can wake it.
  const own = createGameServer({ tickMs: 3600_000, gatherMs: 300, seal: createSeal('test key') });
  own.http.listen(0);
  await once(own.http, 'listening');
  test.after(() => { for (const c of own.wss.clients) c.terminate(); own.http.close(); });
  const [a, b, c] = await Promise.all([1, 2, 3].map((n) => new Phone(n, own.http.address().port).open()));
  a.send({ t: 'create' });
  const { code } = await a.until((m) => m.t === 'state');
  for (const p of [b, c]) p.send({ t: 'join', code });
  await a.until((m) => m.players?.length === 3);
  a.send({ t: 'pick', game: 'chanchina' });
  await a.until((m) => m.pick === 'chanchina');
  a.send({ t: 'start' });
  await a.until((m) => m.phase === 'hands');
  const ready = Date.now();
  await Promise.all([a, b, c].map((p) => p.until((m) => m.phase === 'ask')));
  assert.ok(Math.abs(Date.now() - ready - 3500) < 250, `fingers ready for ${Date.now() - ready} ms`);
  const { step } = a.state;
  const pressed = Date.now();
  b.send({ t: 'play', step, do: 'buzz' });
  // Not at the same instant: the server allows for the way of each phone, so that would be a real tie.
  await new Promise((r) => setTimeout(r, 60));
  c.send({ t: 'play', step, do: 'buzz' });
  await Promise.all([a, b, c].map((p) => p.until((m) => m.phase === 'say')));
  assert.ok(Date.now() - pressed < 500, `stopped after ${Date.now() - pressed} ms`);
  assert.deepEqual([a.state.buzzer, a.state.photo?.id], [b.state.you, c.state.you]);
  b.send({ t: 'play', step: b.state.step, do: 'said' });
  await Promise.all([a, b].map((p) => p.until((m) => m.phase === 'check')));
  assert.ok(b.state.answer?.ar && !('answer' in a.state));
});
