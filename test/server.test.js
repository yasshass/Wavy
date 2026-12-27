import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { WebSocket } from 'ws';
import { createGameServer } from '../server.js';

const { http, wss } = createGameServer();
http.listen(0);
await once(http, 'listening');
const { port } = http.address();
const base = `http://127.0.0.1:${port}`;
test.after(() => { for (const c of wss.clients) c.terminate(); http.close(); });

class Phone {
  constructor(n) { this.sid = `sid-number-000000${n}`; this.name = `P${n}`; this.log = []; this.waiting = []; }
  async open() {
    this.ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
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
      const timer = setTimeout(() => reject(new Error(`timeout: ${ok}`)), 3000);
      const check = (m) => ok(m) && (clearTimeout(timer), resolve(m), true);
      if (!this.log.some(check)) this.waiting.push(check);
    });
  }
}

test('serves the page on / and on a table link, and nothing outside public', async () => {
  for (const path of ['/', '/BCDF']) {
    const res = await fetch(base + path);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(!html.includes('{{ORIGIN}}') && html.includes(base));
  }
  assert.equal(await (await fetch(`${base}/healthz`)).text(), 'ok');
  for (const path of ['/server.js', '/%2e%2e/server.js', '/package.json', '/game.js']) {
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
