import { createServer } from 'node:http';
import { createHash, randomInt } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { Table } from './table.js';
import { createSeal, MAX_SAVE } from './save.js';
import { qrcode } from './public/vendor/qrcode.mjs';

const PUBLIC = fileURLToPath(new URL('./public', import.meta.url));
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg' };
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ'; // no vowels, so codes never spell a word
const MAX_TABLES = 500;
const MAX_WAITING_TVS = 500;
const EMPTY_TABLE_MS = 30 * 60_000;
// After a restart the phones come back one by one, each with its copy of the table, and
// one that slept has an old copy. They retry every 5 seconds at most: wait a bit longer
// than that, so that the newest copy wins.
const GATHER_MS = 6000;
const TRIP_MS = 2500; // between two measures of a connection
const TV_BROWSER = /SMART-?TV|Web0S|WebOS\.TV|NetCast|HbbTV|BRAVIA|GoogleTV|Android ?TV|\bAFT[A-Z]|VIDAA|Viera|CrKey|Tizen[^)]*TV/i;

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

/** Old TV browsers cannot draw a QR code themselves: they get it as one SVG path. */
function qrPath(text) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const size = qr.getModuleCount();
  let d = '';
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return { size, d };
}

const goodId = (id) => typeof id === 'string' && id.length >= 16 && id.length <= 64;

export function createGameServer({ tickMs = 1000, gatherMs = GATHER_MS, seal = createSeal() } = {}) {
  const files = loadFiles();
  const index = files.get('/index.html').body.toString();
  const tables = new Map();
  const waitingTvs = new Map(); // code shown on the TV -> its socket
  const gatherings = new Map(); // table code -> phones handing back their copy

  // ---------- pages ----------

  const http = createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    const path = url.pathname;
    if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();
    if (path === '/healthz') return res.writeHead(200, { 'Cache-Control': 'no-store' }).end('ok');

    const headers = {
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy':
        "default-src 'self'; connect-src 'self' ws: wss:; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'",
      'Cache-Control': 'no-cache',
    };
    // On a TV, the short address is enough.
    if (path === '/' && !url.search && TV_BROWSER.test(req.headers['user-agent'] ?? '')) {
      return res.writeHead(302, { ...headers, 'Cache-Control': 'no-store', Location: '/tv' }).end();
    }
    const page = { '/tv': '/tv.html', '/tv/': '/tv.html', '/tv/test': '/tv-test.html' }[path];
    if (!page && (path === '/' || path === '/index.html' || /^(\/tv)?\/[a-z]{4}$/i.test(path))) {
      res.writeHead(200, { ...headers, 'Content-Type': TYPES['.html'] });
      return res.end(index.replaceAll('{{ORIGIN}}', originOf(req)));
    }
    const file = files.get(page ?? path);
    if (!file) return res.writeHead(404, { 'Content-Type': 'text/plain' }).end('404');
    if (path.startsWith('/fonts/')) headers['Cache-Control'] = 'public, max-age=31536000, immutable';
    if (req.headers['if-none-match'] === file.etag) return res.writeHead(304, headers).end();
    // iPhones ask for a sound piece by piece, and play nothing when they get it whole.
    const piece = file.type.startsWith('audio/') && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
    if (piece) {
      const size = file.body.length;
      const [from, to] = [Number(piece[1]), Math.min(size - 1, piece[2] ? Number(piece[2]) : size - 1)];
      if (from > to) return res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
      res.writeHead(206, { ...headers, 'Content-Type': file.type, ETag: file.etag, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${from}-${to}/${size}`, 'Content-Length': to - from + 1 });
      return res.end(file.body.subarray(from, to + 1));
    }
    res.writeHead(200, { ...headers, 'Content-Type': file.type, ETag: file.etag });
    res.end(file.body);
  });

  // ---------- tables ----------

  const wss = new WebSocketServer({ server: http, path: '/ws', maxPayload: MAX_SAVE + 1000 });

  const send = (ws, msg) => { if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(msg)); };

  function showTv(ws) {
    const { table } = ws;
    const v = table.tvView();
    const url = `${ws.origin}/${table.code}`;
    if (ws.qr?.url !== url) ws.qr = { url, ...qrPath(url) };
    send(ws, table.phase === 'lobby' ? { ...v, qr: ws.qr } : v);
  }

  const broadcast = (table) => {
    table.unsaved = true;
    for (const [id, ws] of table.sockets) send(ws, table.view(id));
    for (const ws of table.screens.values()) showTv(ws);
    setAlarm(table);
  };

  /** Some games cannot wait for the next second. */
  function setAlarm(table) {
    clearTimeout(table.bell);
    const { alarm } = table;
    if (alarm === null) return;
    for (const ws of table.sockets.values()) timeTrip(ws);
    table.bell = setTimeout(() => { if (table.ring()) broadcast(table); else setAlarm(table); }, Math.max(0, alarm - Date.now()));
    table.bell.unref();
  }

  /** How long a message takes to come from each phone, so that a slow connection costs nobody the buzzer. */
  function timeTrip(ws) {
    if (Date.now() - ws.timed < TRIP_MS) return;
    ws.timed = Date.now();
    ws.ping(String(performance.now()));
  }
  function trip(ws, sentAt) {
    if (!(sentAt > 0)) return;
    ws.trips = [(performance.now() - sentAt) / 2, ...ws.trips].slice(0, 5);
  }
  const lagOf = (ws) => [...ws.trips].sort((a, b) => a - b)[Math.floor(ws.trips.length / 2)] ?? 0;

  /** Gives every phone a fresh sealed copy of the table. */
  function handOut(table) {
    table.unsaved = false;
    if (!table.sockets.size) return;
    const save = seal.seal(table.save());
    if (save.length > MAX_SAVE) return;
    for (const ws of table.sockets.values()) send(ws, { t: 'save', code: table.code, save });
  }

  function freeCode(...maps) {
    let code;
    do code = Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join('');
    while (maps.some((m) => m.has(code)));
    return code;
  }

  function open(table) {
    table.sockets = new Map(); // player id -> socket
    table.screens = new Map(); // TV id -> socket
    tables.set(table.code, table);
    return table;
  }

  function newTable() {
    if (tables.size >= MAX_TABLES) return null;
    return open(new Table(freeCode(tables, gatherings)));
  }

  function detach(ws, { leave = false } = {}) {
    const { table, id } = ws;
    if (!table) return;
    ws.table = null;
    if (table.sockets.get(id) !== ws) return; // a newer connection took over
    table.sockets.delete(id);
    if (leave) table.remove(id);
    else table.setConnected(id, false);
    table.touched = Date.now();
    broadcast(table);
  }

  function attach(ws, table, player) {
    if (ws.table) detach(ws);
    const old = table.sockets.get(player.id);
    if (old && old !== ws) {
      old.table = null;
      send(old, { t: 'left', reason: 'elsewhere' });
      old.close();
    }
    ws.table = table;
    ws.id = player.id;
    table.sockets.set(player.id, ws);
    table.touched = Date.now();
    broadcast(table);
  }

  // ---------- bringing a table back after a restart ----------

  function gather(ws, m) {
    const code = String(m.code ?? '').toUpperCase();
    const data = seal.open(m.save);
    if (!Table.accepts(data) || data.code !== code) return send(ws, { t: 'error', code: 'gone' });
    if (tables.has(code)) return resume(ws, m);
    if (!data.players.some((p) => p.sid === m.sid && !p.left)) return send(ws, { t: 'error', code: 'who' });
    if (tables.size + gatherings.size >= MAX_TABLES && !gatherings.has(code)) return send(ws, { t: 'error', code: 'busy' });

    let g = gatherings.get(code);
    if (!g) {
      g = { data, phones: new Map() };
      setTimeout(() => bringBack(code), gatherMs);
      gatherings.set(code, g);
    }
    if (data.at > g.data.at) g.data = data;
    g.phones.set(m.sid, ws);
    send(ws, { t: 'note', code: 'gathering' });
  }

  function bringBack(code) {
    const { data, phones } = gatherings.get(code);
    gatherings.delete(code);
    let table;
    try { table = open(Table.load(data)); } catch (e) {
      console.error('A saved table could not be opened:', e.message);
      for (const ws of phones.values()) send(ws, { t: 'error', code: 'gone' });
      return;
    }
    for (const [sid, ws] of phones) resume(ws, { sid, code });
    for (const ws of [...waitingTvs.values()]) if (table.tvs.has(ws.tv)) linkTv(ws, table);
  }

  function resume(ws, m) {
    const table = tables.get(String(m.code ?? '').toUpperCase());
    if (!table) return send(ws, { t: 'error', code: 'gone' });
    const known = table.bySid(m.sid);
    if (!known || known.left) return send(ws, { t: 'error', code: 'who' });
    attach(ws, table, table.join(m.sid).player);
  }

  // ---------- TVs ----------

  function welcomeTv(ws, m) {
    if (!goodId(m.id) || ws.table) return;
    ws.tv = m.id;
    for (const table of tables.values()) if (table.tvs.has(ws.tv)) return linkTv(ws, table);
    waitTv(ws);
  }

  /** Not at any table yet: the TV shows a code for a phone to scan. */
  function waitTv(ws) {
    if (!ws.pair) {
      if (waitingTvs.size >= MAX_WAITING_TVS) return ws.close();
      ws.pair = freeCode(waitingTvs);
      waitingTvs.set(ws.pair, ws);
    }
    const url = `${ws.origin}/tv/${ws.pair}`;
    send(ws, { t: 'wait', code: ws.pair, site: ws.origin.replace(/^https?:\/\//, ''), qr: { url, ...qrPath(url) } });
  }

  function linkTv(ws, table) {
    if (!table.addTv(ws.tv)) return false;
    waitingTvs.delete(ws.pair);
    ws.pair = null;
    const old = table.screens.get(ws.tv);
    if (old && old !== ws) { old.table = null; old.close(); }
    ws.table = table;
    table.screens.set(ws.tv, ws);
    if (ws.voice) table.voices.add(ws.tv); else table.voices.delete(ws.tv);
    broadcast(table);
    return true;
  }

  function dropTv(ws) {
    if (ws.pair) waitingTvs.delete(ws.pair);
    ws.pair = null;
    const { table } = ws;
    if (!table) return;
    ws.table = null;
    if (table.screens.get(ws.tv) !== ws) return;
    table.screens.delete(ws.tv);
    table.voices.delete(ws.tv);
    if (table.tvs.has(ws.tv)) table.tvs.set(ws.tv, false);
    broadcast(table);
  }

  // ---------- messages ----------

  function handle(ws, m) {
    if (m.t === 'ping') return send(ws, { t: 'pong' });
    if (m.t === 'tv') return welcomeTv(ws, m);
    // A TV only watches. It may say that it can read aloud, so that no phone does it at the same time.
    if (ws.tv) {
      if (m.t !== 'voice' || ws.voice) return;
      ws.voice = true;
      if (ws.table) { ws.table.voices.add(ws.tv); broadcast(ws.table); }
      return;
    }

    if (['create', 'join', 'resume', 'restore'].includes(m.t)) {
      if (!goodId(m.sid)) return send(ws, { t: 'error', code: 'bad' });
      if (m.t === 'resume') return resume(ws, m);
      if (m.t === 'restore') return gather(ws, m);
      const table = m.t === 'create'
        ? (String(m.name ?? '').trim() ? newTable() : null)
        : tables.get(String(m.code ?? '').toUpperCase());
      if (!table) return send(ws, { t: 'error', code: m.t === 'create' ? 'busy' : 'gone' });
      const { player, error } = table.join(m.sid, m.name);
      if (error) {
        if (m.t === 'create') tables.delete(table.code);
        return send(ws, { t: 'error', code: error });
      }
      if (m.t === 'create') table.configure({ lang: m.lang });
      return attach(ws, table, player);
    }

    const { table, id } = ws;
    if (!table) return;
    table.touched = Date.now();
    const isHost = table.hostId === id;

    switch (m.t) {
      case 'leave':
        send(ws, { t: 'left', reason: 'you' });
        return detach(ws, { leave: true });
      case 'guess': {
        const step = table.step;
        table.act(id, m);
        // A moving cursor concerns nobody else; only locks are worth a broadcast.
        if (!m.lock && step === table.step) return;
        break;
      }
      case 'clue': if (m.step === table.step) table.act(id, m); break;
      case 'play': if (m.step !== table.step) return; table.act(id, { ...m, lag: lagOf(ws) }); break;
      case 'swap': table.act(id, m); break;
      case 'head': table.setHead(id, m.head); break;
      case 'own': table.addOwn(id, m.a, m.b, m.game); break;
      case 'unown': table.dropOwn(id, m.n); break;
      case 'settings': if (isHost) table.configure(m); break;
      case 'pick': if (isHost) table.choose(m.game); break;
      case 'mode': if (isHost) table.setMode(m.mode); break;
      case 'menu': if (isHost) table.cook(m); break;
      case 'start': if (isHost) table.start(); break;
      case 'stop': if (isHost && m.step === table.step) table.stop(m.how); break;
      case 'next': if (isHost && m.step === table.step) table.next(); break;
      case 'skip': if (isHost && m.step === table.step) table.skip(); break;
      case 'link': {
        const tv = waitingTvs.get(String(m.code ?? '').toUpperCase());
        if (!tv) return send(ws, { t: 'note', code: 'notv' });
        if (!linkTv(tv, table)) return send(ws, { t: 'note', code: 'manytvs' });
        return send(ws, { t: 'note', code: 'tvon' });
      }
      case 'unlink': {
        const screens = [...table.screens.values()];
        table.tvs.clear();
        table.screens.clear();
        for (const tv of screens) { tv.table = null; waitTv(tv); }
        break;
      }
      case 'kick': {
        if (!isHost || m.id === id) return;
        const target = table.sockets.get(m.id);
        if (target) {
          send(target, { t: 'left', reason: 'kicked' });
          return detach(target, { leave: true });
        }
        table.remove(m.id);
        break;
      }
      default: return;
    }
    broadcast(table);
  }

  wss.on('connection', (ws, req) => {
    ws.origin = originOf(req);
    ws.alive = true;
    ws.budget = 40;
    ws.timed = 0;
    ws.trips = [];
    ws.on('pong', (data) => { ws.alive = true; trip(ws, Number(data)); });
    ws.on('error', () => {});
    ws.on('close', () => {
      if (ws.tv) dropTv(ws); else detach(ws);
      for (const g of gatherings.values()) for (const [sid, w] of g.phones) if (w === ws) g.phones.delete(sid);
    });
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
    for (const table of tables.values()) {
      if (table.tick()) broadcast(table);
      if (table.unsaved) handOut(table);
      if (!table.sockets.size && Date.now() - table.touched > EMPTY_TABLE_MS) {
        tables.delete(table.code);
        clearTimeout(table.bell);
        for (const tv of [...table.screens.values()]) { tv.table = null; waitTv(tv); }
      }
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
  /** Last copies for everybody, right before the server goes away. */
  const farewell = () => { for (const table of tables.values()) handOut(table); };
  return { http, wss, tables, farewell };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  const seal = createSeal();
  const game = createGameServer({ seal });
  if (!seal.lasting) console.log('No TABLE_KEY set: tables cannot survive a restart of this server.');
  game.http.listen(port, '0.0.0.0', () => {
    console.log(`Yezzi bla l3eb: http://localhost:${port}`);
    for (const list of Object.values(networkInterfaces())) {
      for (const a of list) {
        if (a.family === 'IPv4' && !a.internal) console.log(`Same Wi-Fi:  http://${a.address}:${port}`);
      }
    }
  });
  process.on('SIGTERM', () => {
    game.farewell();
    for (const ws of game.wss.clients) ws.close(1012);
    setTimeout(() => process.exit(0), 500);
  });
}
