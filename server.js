import { createServer } from 'node:http';
import { createHash, randomInt } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { Room } from './game.js';

const PUBLIC = fileURLToPath(new URL('./public', import.meta.url));
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json',
};
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ'; // no vowels, so codes never spell a word
const MAX_ROOMS = 500;
const EMPTY_ROOM_MS = 30 * 60_000;

/** Loads every public file once; nothing outside this map can be served. */
function loadFiles() {
  const files = new Map();
  for (const entry of readdirSync(PUBLIC, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const full = join(entry.parentPath ?? entry.path, entry.name);
    const body = readFileSync(full);
    files.set(full.slice(PUBLIC.length).replaceAll('\\', '/'), {
      body,
      type: TYPES[extname(full)] ?? 'application/octet-stream',
      etag: `"${createHash('sha1').update(body).digest('base64url')}"`,
    });
  }
  return files;
}

function originOf(req) {
  const fixed = process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL;
  if (fixed) return fixed.replace(/\/$/, '');
  const host = /^[\w.:[\]-]+$/.test(req.headers.host ?? '') ? req.headers.host : 'localhost';
  const proto = req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
  return `${proto}://${host}`;
}

export function createGameServer({ tickMs = 1000 } = {}) {
  const files = loadFiles();
  const index = files.get('/index.html').body.toString();
  const rooms = new Map();

  const http = createServer((req, res) => {
    const path = new URL(req.url, 'http://x').pathname;
    if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();
    if (path === '/healthz') return res.writeHead(200, { 'Cache-Control': 'no-store' }).end('ok');

    const headers = {
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy':
        "default-src 'self'; connect-src 'self' ws: wss:; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'",
      'Cache-Control': 'no-cache',
    };
    if (path === '/' || path === '/index.html' || /^\/[a-z]{4}$/i.test(path)) {
      res.writeHead(200, { ...headers, 'Content-Type': TYPES['.html'] });
      return res.end(index.replaceAll('{{ORIGIN}}', originOf(req)));
    }
    const file = files.get(path);
    if (!file) return res.writeHead(404, { 'Content-Type': 'text/plain' }).end('404');
    if (path.startsWith('/fonts/')) headers['Cache-Control'] = 'public, max-age=31536000, immutable';
    if (req.headers['if-none-match'] === file.etag) return res.writeHead(304, headers).end();
    res.writeHead(200, { ...headers, 'Content-Type': file.type, ETag: file.etag });
    res.end(file.body);
  });

  const wss = new WebSocketServer({ server: http, path: '/ws', maxPayload: 4096 });

  const send = (ws, msg) => { if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(msg)); };
  const broadcast = (room) => {
    for (const [id, ws] of room.sockets) send(ws, room.view(id));
  };

  function newRoom() {
    if (rooms.size >= MAX_ROOMS) return null;
    let code;
    do code = Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join('');
    while (rooms.has(code));
    const room = new Room(code);
    room.sockets = new Map();
    rooms.set(code, room);
    return room;
  }

  function detach(ws, { leave = false } = {}) {
    const { room, id } = ws;
    if (!room) return;
    ws.room = null;
    if (room.sockets.get(id) !== ws) return; // a newer connection took over
    room.sockets.delete(id);
    if (leave) room.remove(id);
    else room.setConnected(id, false);
    room.touched = Date.now();
    broadcast(room);
  }

  function attach(ws, room, player) {
    if (ws.room) detach(ws);
    const old = room.sockets.get(player.id);
    if (old && old !== ws) {
      old.room = null;
      send(old, { t: 'left', reason: 'elsewhere' });
      old.close();
    }
    ws.room = room;
    ws.id = player.id;
    room.sockets.set(player.id, ws);
    room.touched = Date.now();
    broadcast(room);
  }

  function handle(ws, m) {
    if (m.t === 'ping') return send(ws, { t: 'pong' });

    if (m.t === 'create' || m.t === 'join' || m.t === 'resume') {
      if (typeof m.sid !== 'string' || m.sid.length < 16 || m.sid.length > 64) {
        return send(ws, { t: 'error', code: 'bad' });
      }
      const room = m.t === 'create'
        ? (String(m.name ?? '').trim() ? newRoom() : null)
        : rooms.get(String(m.code ?? '').toUpperCase());
      if (!room) return send(ws, { t: 'error', code: m.t === 'create' ? 'busy' : 'gone' });
      const known = room.bySid(m.sid);
      if (m.t === 'resume' && (!known || known.left)) return send(ws, { t: 'error', code: 'who' });
      const { player, error } = room.join(m.sid, m.name);
      if (error) {
        if (m.t === 'create') rooms.delete(room.code);
        return send(ws, { t: 'error', code: error });
      }
      return attach(ws, room, player);
    }

    const { room, id } = ws;
    if (!room) return;
    room.touched = Date.now();
    const isHost = room.hostId === id;

    switch (m.t) {
      case 'leave':
        send(ws, { t: 'left', reason: 'you' });
        return detach(ws, { leave: true });
      case 'guess': {
        const step = room.step;
        room.setGuess(id, m.id, m.value, m.lock);
        // A moving cursor concerns nobody else; only locks are worth a broadcast.
        if (!m.lock && step === room.step) return;
        break;
      }
      case 'clue': if (m.step === room.step) room.setClue(id, m.text); break;
      case 'swap': room.swap(id); break;
      case 'settings': if (isHost) room.configure(m); break;
      case 'start': if (isHost) room.start(); break;
      case 'next': if (isHost && m.step === room.step) room.next(); break;
      case 'skip': if (isHost && m.step === room.step) room.closePhase(); break;
      case 'kick': {
        if (!isHost || m.id === id) return;
        const target = room.sockets.get(m.id);
        if (target) {
          send(target, { t: 'left', reason: 'kicked' });
          return detach(target, { leave: true });
        }
        room.remove(m.id);
        break;
      }
      default: return;
    }
    broadcast(room);
  }

  wss.on('connection', (ws) => {
    ws.alive = true;
    ws.budget = 40;
    ws.on('pong', () => { ws.alive = true; });
    ws.on('error', () => {});
    ws.on('close', () => detach(ws));
    ws.on('message', (data) => {
      ws.alive = true;
      if (--ws.budget < 0) return;
      let m;
      try { m = JSON.parse(data); } catch { return; }
      if (m && typeof m === 'object') handle(ws, m);
    });
  });

  let ticks = 0;
  const timer = setInterval(() => {
    ticks++;
    for (const ws of wss.clients) ws.budget = Math.min(40, ws.budget + 15);
    for (const room of rooms.values()) {
      if (room.tick()) broadcast(room);
      if (!room.sockets.size && Date.now() - room.touched > EMPTY_ROOM_MS) rooms.delete(room.code);
    }
    if (ticks % 25 === 0) {
      for (const ws of wss.clients) {
        if (!ws.alive) { ws.terminate(); continue; }
        ws.alive = false;
        ws.ping();
      }
    }
  }, tickMs);

  http.on('close', () => clearInterval(timer));
  return { http, wss, rooms };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  createGameServer().http.listen(port, '0.0.0.0', () => {
    console.log(`3al Mouja: http://localhost:${port}`);
    for (const list of Object.values(networkInterfaces())) {
      for (const a of list) {
        if (a.family === 'IPv4' && !a.internal) console.log(`Same Wi-Fi:  http://${a.address}:${port}`);
      }
    }
  });
}
