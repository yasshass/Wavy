import { t, has, getLang, setLang, isolate } from './i18n.js';
import { createDial, svg } from './dial.js';
import { h, said, art, headOf, hostArt, plus } from './ui.js';
import { turnScreens } from './turns.js';
import { wallScreens } from './serr.js';
import { penScreens } from './pen.js';
import { exceptScreens } from './except.js';
import { buzzScreens } from './buzz.js';
import { dareScreens } from './dares.js';
import { nightScreens } from './dhib.js';
import { soireeScreens } from './soiree.js';
import { qrcode } from './vendor/qrcode.mjs';

// ---------- small helpers ----------

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return this[`_${k}`] ?? null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { this[`_${k}`] = v; } },
  drop(k) { try { localStorage.removeItem(k); } catch { /* private mode */ } delete this[`_${k}`]; },
};

const $app = document.getElementById('app');
const $toast = document.getElementById('toast');
let toastTimer;
function toast(text) {
  $toast.textContent = text;
  $toast.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $toast.classList.remove('on'), 3200);
}

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- who am I ----------

let sid = store.get('sid');
if (!sid) {
  sid = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
  store.set('sid', sid);
}

const codeInUrl = () => (/^\/([a-z]{4})$/i.exec(location.pathname)?.[1] ?? '').toUpperCase();

/** The last table of this phone, with a sealed copy that lets the server rebuild it. */
const keep = {
  read() { try { return JSON.parse(store.get('table')) ?? {}; } catch { return {}; } },
  write(more) { store.set('table', JSON.stringify({ ...this.read(), ...more, at: Date.now() })); },
  drop() { store.drop('table'); },
};
const RECENT_MS = 6 * 3600_000;

let S = null; // latest state from the server
let screen = null; // { key, update }
let drafts = {}; // things typed or dragged but not sent, for this step only
let deadline = null;
let homeError = '';
let live = null; // the open dialog that needs news from the table: { d, fn }
let gathering = false; // the server restarted and is collecting the phones' copies
let restored = ''; // code of the table whose copy was already handed over on this connection
// A phone that scanned the TV brings its table there, now or once it has one.
let tvWanted = (/^\/tv\/([a-z]{4})$/i.exec(location.pathname)?.[1] ?? '').toUpperCase();
/** Code of the table to go back to without asking: true until the server answers. */
const seat = () => codeInUrl() || (tvWanted && Date.now() - keep.read().at < RECENT_MS ? keep.read().code : '');
let asking = Boolean(seat());

// ---------- connection ----------

let ws = null;
let outbox = []; // sent as soon as the socket opens (create / join only)
let retry = 0;
let retryTimer;
let lastHeard = 0;
let fresh = false; // true until the first state after (re)connecting

function connect() {
  clearTimeout(retryTimer);
  if (ws && ws.readyState <= 1) return;
  const sock = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
  ws = sock;
  sock.onopen = () => {
    retry = 0;
    fresh = true;
    restored = '';
    lastHeard = Date.now();
    const pending = outbox;
    outbox = [];
    if (pending.length) pending.forEach(send);
    else if (S || seat()) send({ t: 'resume', code: S?.code ?? seat(), sid });
    showLink();
  };
  sock.onmessage = (ev) => { lastHeard = Date.now(); receive(JSON.parse(ev.data)); };
  sock.onclose = () => {
    if (ws !== sock) return;
    ws = null;
    showLink();
    if (needed()) retryTimer = setTimeout(connect, Math.min(5000, 400 * 2 ** retry++));
  };
}

const needed = () => Boolean(S || outbox.length || asking || gathering);
const isUp = () => ws?.readyState === 1;

function send(m) {
  if (isUp()) ws.send(JSON.stringify(m));
}

function enter(m) {
  outbox = [{ ...m, sid }];
  if (isUp()) { const [x] = outbox; outbox = []; send(x); } else connect();
  showLink();
}

function showLink() {
  const bad = needed() && !isUp();
  document.body.classList.toggle('offline', bad || gathering);
  const bar = document.querySelector('.linkbar');
  if (bar) bar.textContent = bad ? t(S ? 'offline' : 'waking') : gathering ? t('gathering') : '';
}

setInterval(() => {
  if (!isUp()) return;
  if (S && Date.now() - lastHeard > 32_000) { ws.close(); return; }
  if (Date.now() - lastHeard > 12_000) send({ t: 'ping' });
}, 4000);
// Free hosts sleep when they see no web traffic, so a long game says hello now and then.
setInterval(() => { if (S) fetch('/healthz', { cache: 'no-store' }).catch(() => {}); }, 5 * 60_000);

document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  keepAwake();
  if (!needed()) return;
  if (!isUp()) { retry = 0; connect(); return; }
  // The phone may have slept with a dead socket: ask, and reconnect if nobody answers.
  const asked = Date.now();
  send({ t: 'ping' });
  setTimeout(() => { if (lastHeard < asked && ws) { ws.close(); ws.onclose?.(); } }, 2500);
});
addEventListener('online', () => { if (needed() && !isUp()) { retry = 0; connect(); } });

let lock = null;
async function keepAwake() {
  if (!S || S.phase === 'lobby' || (lock && !lock.released)) return;
  try { lock = await navigator.wakeLock.request('screen'); } catch { /* not supported */ }
}

/** A state can cross one of our locks on the way, or a lock can be lost with the
 *  connection: what this phone locked stays locked, and is sent again after a reconnect. */
function keepLocks() {
  for (const c of S.cards ?? []) {
    if (drafts.locks?.[c.id] === undefined) continue;
    if (fresh && !c.locked) send({ t: 'guess', id: c.id, value: drafts.locks[c.id], lock: true });
    Object.assign(c, { value: drafts.locks[c.id], locked: true });
  }
  fresh = false;
}

function receive(m) {
  if (m.t === 'save') { keep.write({ code: m.code, save: m.save }); return; }
  if (m.t === 'note') {
    if (m.code === 'gathering') { gathering = true; showLink(); } else toast(t(`n_${m.code}`));
    return;
  }
  if (m.t === 'state') {
    asking = gathering = false;
    homeError = '';
    if (S?.step !== m.step || S?.code !== m.code) drafts = {};
    S = m;
    keepLocks();
    deadline = m.remaining === null ? null : Date.now() + m.remaining;
    if (keep.read().code !== m.code) keep.write({ code: m.code, save: null });
    if (codeInUrl() !== m.code) history.replaceState(null, '', `/${m.code}`);
    if (tvWanted) { send({ t: 'link', code: tvWanted }); tvWanted = ''; }
    keepAwake();
    live?.fn();
  } else if (m.t === 'error') {
    const old = keep.read();
    const code = S?.code ?? (seat() || old.code);
    // The server restarted and forgot the table, but this phone has a copy of it.
    if (m.code === 'gone' && old.save && old.code === code && restored !== code) {
      restored = code;
      send({ t: 'restore', code, sid, save: old.save });
      return;
    }
    if ((m.code === 'gone' || m.code === 'who') && old.code === code) keep.drop();
    asking = gathering = false;
    S = null;
    if (m.code === 'gone' && !tvWanted) history.replaceState(null, '', '/');
    homeError = m.code === 'who' ? '' : m.code;
  } else if (m.t === 'left') {
    asking = gathering = false;
    S = null;
    history.replaceState(null, '', '/');
    homeError = m.reason === 'you' ? '' : m.reason;
    if (m.reason !== 'elsewhere') keep.drop();
    lock?.release?.();
    lock = null;
  } else return;
  render();
  showLink();
}

// ---------- shared pieces ----------

const player = (id) => S.players.find((p) => p.id === id) ?? { id, name: '?', head: 0 };
const me = () => player(S.you);
const amHost = () => S.host === S.you;

function langButton() {
  return h('button.lang', {
    type: 'button',
    lang: getLang() === 'ar' ? 'aeb-Latn' : 'aeb',
    'aria-label': t('otherScriptLabel'),
    onclick: () => { setLang(getLang() === 'ar' ? 'lt' : 'ar'); render(true); },
  }, t('otherScript'));
}

function topbar() {
  if (!S) return h('header.top', h('span'), langButton());
  return h('header.top.in',
    h('button.code', { type: 'button', onclick: inviteDialog, 'aria-label': `${t('code')} ${S.code}` }, h('bdi', S.code)),
    S.round ? h('span.round', t({ kethba: 'tellNo', mokh: 'askNo', chanchina: 'riddleNo', helwa: 'tellNo' }[S.pick] ?? 'round', S.pick === 'helwa' && S.total ? { n: S.index, total: S.total } : { n: S.round, total: S.rounds })) : h('span'),
    h('span.top-end', langButton(), h('button.exit', { type: 'button', 'aria-label': t('leave'), onclick: leaveDialog }, '×')));
}

/** left/right always match the dial, whatever the script. */
function ends(scale) {
  const [a, b] = scale[getLang()];
  return h('div.ends', { dir: 'ltr' }, h('span', { dir: 'auto' }, a), h('span', { dir: 'auto' }, b));
}

/** Runs now, and again with every news from the table while this dialog is open. */
function watch(d, fn) { live = { d, fn }; fn(); }

function dialog(...kids) {
  const d = h('dialog', { onclose: () => { d.remove(); if (live?.d === d) live = null; }, onclick: (e) => { if (e.target === d) d.close(); } }, h('div.sheet', kids));
  document.body.append(d);
  d.showModal();
  return d;
}

function howDialog() {
  const game = S?.pick ?? 'mouja';
  const d = dialog(h('h2', S ? t(game) : t('how')),
    h('ol', [1, 2, 3, 4, 5].filter((n) => has(`${game}How${n}`)).map((n) => h('li', t(`${game}How${n}`)))),
    game === 'dhib' ? h('p.hint', t('dbCredit', { name: 'silma-tts-derja (Wala Eddine Ghazouani, CC BY-NC 4.0)' })) : null,
    h('button.main', { type: 'button', onclick: () => d.close() }, t('gotIt')));
}

/** How the host can stop: the game, or the whole soirée. */
function waysOut() {
  if (!S.evening) return [['stopGame']];
  const between = ['chef', 'dish', 'tally', 'end'].includes(S.phase);
  return [...(between ? [] : [['stopCount', 'count'], ['stopVoid', 'void']]), [S.phase === 'end' ? 'toLobby' : 'closeKitchen', 'all']];
}

function leaveDialog() {
  const d = dialog(h('h2', t('leaveAsk')),
    h('button.main', { type: 'button', onclick: () => d.close() }, t('stay')),
    amHost() && S.phase !== 'lobby'
      ? waysOut().map(([label, how]) => h('button.second', { type: 'button', onclick: () => { d.close(); send({ t: 'stop', step: S.step, how }); } }, t(label)))
      : null,
    h('button.plain', {
      type: 'button',
      onclick: () => {
        d.close();
        send({ t: 'leave' });
        if (!isUp()) receive({ t: 'left', reason: 'you' });
      },
    }, t('leave')));
}

const link = () => `${location.origin}/${S.code}`;

function invite() {
  const qr = qrcode(0, 'M');
  qr.addData(link());
  qr.make();
  const n = qr.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  const text = `${t('shareText', { code: S.code })} ${link()}`.replace(/[\u2068\u2069]/g, '');

  return h('div.invite',
    svg('svg', { viewBox: `-3 -3 ${n + 6} ${n + 6}`, class: 'qr', role: 'img', 'aria-label': link(), 'shape-rendering': 'crispEdges' },
      svg('path', { d })),
    h('div.invite-text',
      h('p.bigcode', h('bdi', S.code)),
      h('p', t('scan'))),
    h('a.main.wa', { href: `https://wa.me/?text=${encodeURIComponent(text)}`, target: '_blank', rel: 'noopener' }, t('whatsapp')),
    h('button.second', { type: 'button', onclick: copyLink }, t('copy')));
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(link());
  } catch {
    // Clipboard needs https; on a plain Wi-Fi address fall back to a selection.
    const box = h('textarea', { readonly: true });
    box.value = link();
    (document.querySelector('dialog[open]') ?? document.body).append(box);
    box.select();
    document.execCommand('copy');
    box.remove();
  }
  toast(t('copied'));
}

function inviteDialog() {
  const d = dialog(h('h2', t('invite')), invite(), h('button.plain', { type: 'button', onclick: () => d.close() }, t('close')));
}

function clock() {
  return deadline === null ? null : h('div.clock', h('i'), h('bdi.num'));
}
function runClock() {
  const el = document.querySelector('.clock');
  if (!el || deadline === null) return;
  const left = Math.max(0, deadline - Date.now());
  el.dataset.full ??= ['turn', 'hunt', 'ask'].includes(S?.phase) ? S.seconds * 1000 : left;
  el.firstChild.style.transform = `scaleX(${Math.min(1, left / Math.max(1, el.dataset.full))})`;
  el.lastChild.textContent = Math.ceil(left / 1000);
  el.classList.toggle('hurry', left < 10_000);
}
setInterval(runClock, 250);

/** Who has finished and who is still thinking; the host can go on without them. */
function waitList({ skip = () => true, but = null } = {}) {
  const box = h('section.waitlist');
  const update = () => {
    const playing = S.players.filter((p) => p.playing && !p.left && p.id !== but);
    const late = playing.filter((p) => !p.done);
    box.replaceChildren(
      h('ul', playing.map((p) => h(`li${p.done ? '.done' : ''}${p.connected ? '' : '.off'}`, headOf(p), said('span', p.name)))),
      amHost() && late.length && skip()
        ? h('button.second', { type: 'button', onclick: () => send({ t: 'skip', step: S.step }) },
          late.length > 2 ? t('skipMany', { n: late.length }) : t('skip', { names: late.map((p) => isolate(p.name)).join(t('and')) }))
        : '');
  };
  update();
  return { el: box, update };
}

function hostButton(label, onclick) {
  return amHost()
    ? h('button.main', { type: 'button', onclick }, label)
    : h('p.note', t('waitHost', { name: player(S.host).name }));
}
/** The host's button stays in view; the others only read whom they wait for. */
function hostFoot(foot, label, onclick) {
  foot.classList.toggle('stick', amHost());
  foot.replaceChildren(hostButton(label, onclick));
}
const nextStep = () => send({ t: 'next', step: S.step });

// ---------- screens ----------

function home() {
  const code = codeInUrl();
  const old = keep.read();
  const name = h('input', {
    id: 'name', name: 'name', maxlength: '16', autocomplete: 'nickname', dir: 'auto', enterkeyhint: 'go',
    placeholder: t('namePlaceholder'), oninput: () => { drafts.name = name.value; },
  });
  name.value = drafts.name ?? store.get('name') ?? '';
  const codeBox = codeInput('code', (v) => { drafts.code = v; });
  codeBox.value = drafts.code ?? '';
  const error = h('p.error', { role: 'alert' });
  if (homeError) error.textContent = t(`e_${homeError}`);

  const go = (kind, target) => {
    const who = name.value.trim();
    if (!who) { error.textContent = t('e_name'); name.focus(); return; }
    if (kind === 'join' && !/^[A-Z]{4}$/.test(target)) { error.textContent = t('e_code'); codeBox.focus(); return; }
    error.textContent = '';
    store.set('name', who);
    enter(kind === 'create' ? { t: 'create', name: who, lang: getLang() } : { t: 'join', code: target, name: who });
  };

  const withCode = h('div.row', { hidden: !drafts.withCode },
    codeBox, h('button.second', { type: 'button', onclick: () => go('join', codeBox.value) }, t('join')));
  const askCode = h('button.second', {
    type: 'button', hidden: Boolean(drafts.withCode),
    onclick: () => { drafts.withCode = true; withCode.hidden = false; askCode.hidden = true; codeBox.focus(); },
  }, t('haveCode'));

  return h('main.home',
    hostArt('hello'),
    h('h1.logo', t('title')),
    h('p.tagline', t('tagline')),
    h('form.enter', {
      onsubmit: (e) => {
        e.preventDefault();
        if (code) go('join', code); else if (drafts.withCode && codeBox.value) go('join', codeBox.value); else go('create');
      },
    },
    code ? h('h2', t('joining', { code })) : null,
    tvWanted ? h('p.banner', t('tvWaits')) : null,
    h('label', { for: 'name' }, t('name')), name, error,
    code
      ? h('button.main', { type: 'submit' }, t('join'))
      : [
        h('button.main', { type: 'button', onclick: () => go('create') }, t('open')),
        askCode, withCode,
        old.code ? h('button.second', { type: 'button', onclick: () => enter({ t: 'resume', code: old.code }) }, t('goBack', { code: old.code })) : null,
      ],
    h('button.plain', { type: 'button', onclick: howDialog }, t('how'))),
    code ? null : h('p.small', t('tvNote')),
    h('a.istv', { href: '/tv' }, t('isTv')));
}

function codeInput(id, onchange) {
  const box = h('input.codebox', {
    id, name: id, maxlength: '4', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false',
    dir: 'ltr', placeholder: 'BCDF', enterkeyhint: 'go', 'aria-label': t(id),
    oninput: () => { box.value = box.value.toUpperCase().replace(/[^A-Z]/g, ''); onchange(box.value); },
  });
  return box;
}

// ---------- the lobby ----------

function headDialog() {
  const grid = h('div.heads');
  const refresh = () => {
    if (S?.phase !== 'lobby') { d.close(); return; }
    grid.replaceChildren(...window.ART.heads.map((a, i) => {
      const owner = S.players.find((p) => p.head === i && !p.left);
      return h('button', {
        type: 'button', disabled: Boolean(owner) && owner.id !== S.you, 'aria-pressed': String(owner?.id === S.you),
        onclick: () => { send({ t: 'head', head: i }); d.close(); },
      }, headOf({ head: i }), h('span', getLang() === 'ar' ? a.ar : a.lt));
    }));
  };
  const d = dialog(h('h2', t('headTitle')), grid, h('button.plain', { type: 'button', onclick: () => d.close() }, t('close')));
  watch(d, refresh);
}

/** A box that opens on a tap, so that the lobby stays short. Its title says what is inside. */
function drawer(id, title, ...kids) {
  const sum = h('span.sum');
  const el = h('details.card', { ontoggle: () => { (drafts.open ??= {})[id] = el.open; } },
    h('summary', h('b', title), sum), h('div.inside', kids));
  el.open = Boolean(drafts.open?.[id]);
  return { el, say: (text) => { sum.textContent = text; } };
}

function choice(name, options, onpick, { many = false, wrap = many } = {}) {
  const boxes = options.map(([v, label]) => {
    const input = h('input', {
      type: many ? 'checkbox' : 'radio', name, value: String(v),
      onchange: () => onpick(many ? boxes.filter((b) => b.input.checked).map((b) => b.v) : v),
    });
    return { v, input, el: h('label', input, h('span', label)) };
  });
  const el = h('fieldset', h('legend', t(name)), h(`div.choices${wrap ? '.many' : ''}`, boxes.map((b) => b.el)));
  return {
    el,
    boxes,
    set(value, enabled) {
      el.disabled = !enabled;
      for (const b of boxes) b.input.checked = many ? value.includes(b.v) : b.v === value;
    },
  };
}

const configure = (patch) => send({ t: 'settings', ...patch });

/** Who may change the settings, on top of each box of settings. */
function whoseSettings(el) {
  el.textContent = amHost() ? '' : t('settingsOf', { name: player(S.host).name });
}

const PEN_GAMES = ['jadda', 'nas', 'chkoun', 'kethba'];
const BUZZ_GAMES = ['mokh', 'chanchina'];
const DARE_GAMES = ['ini', 'ghamza', 'nokta', 'helwa'];
/** The games where each player has a turn against the clock. */
const clockGame = (key) => !['mouja', 'serr', 'dhib', ...PEN_GAMES, ...BUZZ_GAMES, ...DARE_GAMES].includes(key);

/** How the options of a game are called. */
const optionName = (game, k) => {
  if (k === 'rounds') return clockGame(game) ? 'turnsEach' : 'rounds';
  if (k === 'turns') return 'turnsEach';
  return k === 'seconds' && game === 'serr' ? 'sideSeconds' : k;
};
const optionLabel = (k, v) => (typeof v === 'boolean' ? t(`${k}_${v}`) : typeof v === 'string' ? t(v) : k === 'seconds' && !v ? t('off') : String(v));
/** The first game does not say what can be chosen: here it is. */
const MOUJA_OPTIONS = {
  rounds: { from: [1, 2, 3, 4, 5] }, timer: { from: ['off', 'slow', 'fast'] }, pace: { from: ['own', 'together'] },
  themes: { from: ['food', 'people', 'world', 'show', 'life', 'odd'], many: true },
};

/** One row for each thing that can be chosen in a game; read() gives the settings as they are. */
function settingsRows(game, read, write) {
  const options = S.games.find((g) => g.key === game).options ?? MOUJA_OPTIONS;
  return Object.entries(options).map(([k, o]) => {
    const row = choice(optionName(game, k), o.from.map((v) => [v, optionLabel(k, v)]), (v) => {
      // At least one of them: the last one cannot be taken away.
      if (o.many && !v.length) row.set(read()[k], true); else write({ [k]: v });
    }, { many: o.many });
    return { ...row, value: (settings) => settings[k] };
  });
}

function settingsBox() {
  const whose = h('p.hint');
  const paceIs = S.pick === 'mouja' ? h('p.hint') : null;
  const rows = settingsRows(S.pick, () => S.settings, configure);
  const box = drawer('settings', t('settings'), whose, rows.map((row) => row.el), paceIs);
  if (paceIs) rows[2].el.after(paceIs);
  return {
    el: box.el,
    update() {
      const s = S.settings;
      box.say((clockGame(S.pick) ? [s.words ? t('wordsIs', { n: s.words }) : t('turnsIs', { n: s.rounds }), t('secondsIs', { n: s.seconds })]
        : [s.rounds && t('roundsIs', { n: s.rounds }), s.questions && t('questionsIs', { n: s.questions }), s.turns && t('turnsIs', { n: s.turns }), (s.heist ?? s.talk) && t('heistIs', { n: s.heist ?? s.talk }), s.words ? t('wordsIs', { n: s.words }) : s.timer && t(s.timer), s.level === 'friends' && t('friends')]).filter(Boolean).join(' · '));
      whoseSettings(whose);
      if (paceIs) paceIs.textContent = t(`${s.pace}Is`);
      for (const row of rows) row.set(row.value(s), amHost());
    },
  };
}

/** What a card of their own is made of, for each game: the fields and how long they can be. */
const OWN = {
  mouja: { title: 'ownScales', add: 'add', fields: { endA: 28, endB: 28 }, line: true },
  serr: { title: 'ownWords', add: 'addCard', fields: { ownShutter: 14 } },
  fisa3: { title: 'ownWords', add: 'addCard', fields: { ownWord: 28 } },
  mamnou3: { title: 'ownWords', add: 'addCard', fields: { ownSecret: 28, ownNo: 100 }, tall: true },
  wraya: { title: 'ownCards', add: 'addCard', fields: { ownWho: 28, ownDoes: 28 } },
  mathal: { title: 'ownProverbs', add: 'addCard', fields: { ownProverb: 60 }, sub: 'ownMathalSub' },
  aki: { title: 'ownThings', add: 'addCard', fields: { ownThing: 28 }, sub: 'ownThingSub' },
  ashra: { title: 'ownTopics', add: 'addCard', fields: { ownTopic: 40 } },
  sistam: { title: 'ownSystems', add: 'addCard', fields: { ownSystem: 50 }, sub: 'ownSystemSub' },
  mokh: { title: 'ownThings', add: 'addCard', fields: { ownAnswer: 28, ownClue1: 60, ownClue2: 60, ownClue3: 60 }, tall: true, sub: 'ownMokhSub' },
  chanchina: { title: 'ownRiddles', add: 'addCard', fields: { ownRiddle: 90, ownReply: 28 }, tall: true, sub: 'ownMokhSub' },
  nokta: { title: 'ownAsks', add: 'addCard', fields: { ownNokta: 60 }, sub: 'ownNoktaSub' },
  helwa: { title: 'ownStarts', add: 'addCard', fields: { ownSweet: 40, ownHot: 40 }, tall: true, sub: 'ownStartsSub' },
  jadda: { title: 'ownWords', add: 'addCard', fields: { ownOld: 24, ownMeans: 60 }, tall: true, sub: 'ownJaddaSub' },
  nas: { title: 'ownAsks', add: 'addCard', fields: { ownAsk: 60 } },
  chkoun: { title: 'ownAsks', add: 'addCard', fields: { ownSoul: 60 } },
  kethba: { title: 'ownIdeas', add: 'addCard', fields: { ownIdea: 40 }, sub: 'ownIdeaSub' },
};

/** The games of the soirée, or the only one of the table. */
const served = () => (S.mode === 'soiree' ? S.games.map((g) => g.key).filter((k) => S.menu.rows.some((r) => r.game === k || r.games?.includes(k))) : [S.pick]);
/** Some games have no cards at all. */
const ownGame = () => (S.mode === 'soiree' ? drafts.ownGame ?? served().find((k) => OWN[k]) ?? 'mouja' : S.pick);

function ownBox() {
  const game = ownGame();
  const kind = OWN[game];
  const inputs = Object.entries(kind.fields).map(([id, max]) => {
    const input = h('input', {
      id, name: id, maxlength: String(max), autocomplete: 'off', dir: 'auto', placeholder: t(`${id}Ex`),
      oninput: () => { drafts[id] = input.value; check(); },
    });
    input.value = drafts[id] ?? '';
    return input;
  });
  const which = S.mode === 'soiree'
    ? choice('ownFor', S.games.filter((g) => OWN[g.key]).map((g) => [g.key, t(g.key)]), (key) => { drafts.ownGame = key; render(); }, { wrap: true }) : null;
  const theirs = () => S.myOwn.filter((o) => o.game === game);
  const ok = h('button.second', { type: 'submit' }, t(kind.add));
  const check = () => { ok.disabled = inputs.some((x) => !x.value.trim()) || theirs().length >= 8; };
  const mine = h('ul.mine');
  const box = drawer('own', t(which ? 'ownAll' : kind.title), which?.el, h('p.hint', t(kind.sub ?? 'ownSub')), mine,
    h(`form.pair${inputs.length > 1 && !kind.tall ? '' : '.single'}`, {
      onsubmit: (e) => {
        e.preventDefault();
        if (ok.disabled) return;
        send({ t: 'own', game, a: inputs[0].value, b: inputs.length > 2 ? inputs.slice(1).map((x) => x.value) : inputs[1]?.value });
        for (const x of inputs) x.value = drafts[x.id] = '';
        check();
        inputs[0].focus();
        toast(t('added'));
      },
    }, inputs.map((x) => h('div', h('label', { for: x.id }, t(x.id)), x)), ok));
  return {
    el: box.el,
    update() {
      const games = served();
      const count = games.reduce((n, k) => n + (S.own[k] ?? 0), 0);
      box.say(count ? String(count) : '');
      if (which) {
        which.set(game, true);
        // A game taken off the menu stays here for whoever is writing a card for it.
        for (const b of which.boxes) b.el.hidden = b.v !== game && !games.includes(b.v);
      }
      mine.replaceChildren(...theirs().map((o) => h(o.b ? 'li.two' : 'li', said('span', o.a), o.b ? h('i', { 'aria-hidden': 'true' }) : null, o.b ? said('span', o.b) : null,
        h('button.kick', { type: 'button', 'aria-label': t('drop'), onclick: () => send({ t: 'unown', n: o.n }) }, '×'))));
      check();
    },
  };
}

/** One game, or a whole soirée. */
function modeBox() {
  const mode = choice('mode', ['game', 'soiree'].map((k) => [k, t(`mode_${k}`)]), (v) => send({ t: 'mode', mode: v }));
  mode.el.classList.add('mode');
  return { el: mode.el, update() { mode.set(S.mode, amHost()); } };
}

const gameArt = (key) => art(window.ART.game(key));
const TEAM_GAMES = ['serr', 'fisa3', 'mamnou3'];
const about = (g) => `${t('from', { n: g.min })} · ${t(TEAM_GAMES.includes(g.key) ? 'inTeams' : 'alone')}`;

/** The menu: one line for each game, the long ones and then the short ones. */
function gamesDialog() {
  const line = (g) => h('button', {
    type: 'button', 'aria-pressed': String(g.key === S.pick),
    onclick: () => { d.close(); send({ t: 'pick', game: g.key }); },
  }, gameArt(g.key), h('span', h('b', t(g.key)), h('span', t(`${g.key}Sub`)), h('small', about(g))));
  const d = dialog(h('h2', t('pickGame')),
    h('div.menu', S.games.filter((g) => !g.light).map(line)),
    h('h3', t('smallGames')), h('div.menu', S.games.filter((g) => g.light).map(line)),
    h('button.plain', { type: 'button', onclick: () => d.close() }, t('close')));
}

function gameBox() {
  const title = h('header', gameArt(S.pick), h('h2', t(S.pick)), h('button.plain', { type: 'button', onclick: howDialog }, t('how')));
  const time = h('p.soon');
  const change = h('button.second', { type: 'button', onclick: gamesDialog }, t('changeGame'));
  return {
    el: h('section.card.game', title, h('p', t(`${S.pick}Sub`)), time, change),
    update() {
      time.textContent = `${about(S.games.find((g) => g.key === S.pick))} · ${t('minutes', { n: S.minutes })}`;
      change.hidden = !amHost();
    },
  };
}

function tvBox() {
  const code = codeInput('tvCode', (v) => { drafts.tvCode = v; });
  code.value = drafts.tvCode ?? '';
  const off = h('form.tvoff', {
    onsubmit: (e) => {
      e.preventDefault();
      if (code.value.length === 4) { send({ t: 'link', code: code.value }); code.value = drafts.tvCode = ''; } else code.focus();
    },
  },
  h('p', t('tv1')), h('p.address', { dir: 'ltr' }, `${location.host}/tv`),
  h('p', t('tv2')), h('div.row', code, h('button.second', { type: 'submit' }, t('tvLink'))));
  const script = choice('tvScript', [['ar', 'عربي'], ['lt', '3arbi']], (v) => configure({ lang: v }));
  const on = h('div.tvon', script.el, h('button.plain', { type: 'button', onclick: () => send({ t: 'unlink' }) }, t('tvUnlink')));
  const box = drawer('tv', t('tv'), off, on);
  return {
    el: box.el,
    update() {
      box.say(t(S.tv ? 'tvOn' : 'tvOff'));
      box.el.classList.toggle('lit', S.tv);
      off.hidden = S.tv;
      on.hidden = !S.tv;
      script.set(S.lang, amHost());
    },
  };
}

function lobby() {
  const list = h('ul.people');
  const count = h('span.sum');
  const boxes = [modeBox(), ...(S.mode === 'soiree' ? [evenings.menuBox()] : [gameBox(), settingsBox()]), ...(OWN[ownGame()] ? [ownBox()] : []), tvBox()];
  const foot = h('footer.dock.stick');

  const update = () => {
    count.textContent = `${S.players.length}/12`;
    list.replaceChildren(...S.players.map((p) => {
      const mine = p.id === S.you;
      return h(`li${p.connected ? '' : '.off'}`,
        mine
          ? h('button.myhead', { type: 'button', 'aria-label': t('changeHead'), onclick: headDialog }, headOf(p), h('small', t('changeHead')))
          : headOf(p),
        said('span.name', p.name),
        amHost() && !mine
          ? h('button.kick', { type: 'button', 'aria-label': t('kick', { name: p.name }), onclick: () => send({ t: 'kick', id: p.id }) }, '×')
          : null);
    }));
    boxes.forEach((b) => b.update());
    foot.replaceChildren(S.players.filter((p) => p.connected).length < S.least ? h('p.note', t('needMore', { n: S.least }))
      : S.menu && !S.menu.rows.length ? h('p.note', t('emptyMenu'))
        : hostButton(t(S.menu ? 'letsCook' : 'start'), () => send({ t: 'start' })));
  };
  update();
  return {
    el: h('main.lobby', h('h1', t('invite')),
      h('section.card', invite()),
      h('section.card', h('header', h('h2', t('players')), count), list),
      boxes.map((b) => b.el), foot),
    update,
  };
}

// ---------- playing ----------

const lateScreen = () => ({ el: h('main.play', h('div.late', hostArt(), h('p', t('late')))) });

function writeClue() {
  if (!S.mine) return lateScreen();
  const { scale, target, clue } = S.mine;
  const dial = createDial({ zone: target, open: true });

  if (clue && !drafts.editing) {
    const wait = waitList();
    return {
      el: h('main.play', clock(),
        h('div.stage', said('p.clue', clue), dial.el, ends(scale)),
        h('div.dock', h('p.note', t('waitTip')), wait.el,
          h('button.plain', { type: 'button', onclick: () => { drafts.editing = true; drafts.clue = clue; render(); } }, t('edit')))),
      update: wait.update,
    };
  }

  // The chef may have to do it with one word.
  const one = evenings.cardOf(S.you, 'kelma');
  const fits = () => Boolean(input.value.trim()) && !(one && /\s/.test(input.value.trim()));
  const input = h('input', {
    id: 'clue', name: 'clue', maxlength: '60', autocomplete: 'off', dir: 'auto', enterkeyhint: 'send',
    placeholder: t('cluePlaceholder'), 'aria-label': t('answer'),
    oninput: () => { drafts.clue = input.value; ok.disabled = !fits(); },
  });
  input.value = drafts.clue ?? '';
  const ok = h('button.main', { type: 'submit', disabled: !fits() }, t('send'));
  return {
    el: h('main.play', clock(),
      h('div.stage', h('h1.ask', t('clueTitle')), dial.el, ends(scale)),
      h('form.dock', {
        onsubmit: (e) => {
          e.preventDefault();
          if (!fits()) return;
          drafts.editing = false;
          input.blur();
          send({ t: 'clue', text: input.value, step: S.step });
          if (S.mine.clue) render(); // same text sent again: nothing will come back changed
        },
      },
      one, input, one ? null : h('p.hint', t('clueHint')), ok,
      S.mine.canSwap && !clue
        ? h('button.plain', { type: 'button', onclick: () => { drafts.clue = ''; send({ t: 'swap' }); } }, t('swap'))
        : null)),
  };
}

/** The dial where this player places their head on somebody's answer. */
function guessDial(card, onmove) {
  drafts.values ??= {};
  return createDial({
    value: drafts.values[card.id] ?? card.value ?? 50,
    head: me().head,
    label: t('cursor'),
    ends: card.scale[getLang()],
    onChange: (v) => {
      drafts.values[card.id] = v;
      if (drafts.locks && card.id in drafts.locks) drafts.locks[card.id] = v;
      send({ t: 'guess', id: card.id, value: v, lock: false });
      onmove();
    },
  });
}

function lockIn(card) {
  const value = drafts.values[card.id] ?? card.value;
  (drafts.locks ??= {})[card.id] = value;
  Object.assign(card, { value, locked: true });
  send({ t: 'guess', id: card.id, value, lock: true });
  navigator.vibrate?.(15);
}

const placed = (card) => (drafts.values?.[card.id] ?? card.value) !== null;
const whose = (card) => [said('p.by', t('guessOf', { name: player(card.id).name })), said('p.clue', card.clue)];

/** One answer for the whole table: everybody argues about it. */
function guessTogether() {
  if (S.yours) {
    const { scale, target, clue } = S.yours;
    const wait = waitList({ but: S.you });
    return {
      el: h('main.play.poker', clock(),
        h('div.stage', h('p.by', t('poker')), said('p.clue', clue), createDial({ zone: target, open: true }).el, ends(scale)),
        h('div.dock', h('p.tip', t('pokerTip')), wait.el)),
      update: wait.update,
    };
  }
  if (!S.cards?.length) return lateScreen();
  const [card] = S.cards;
  const wait = waitList({ skip: () => S.cards[0].locked, but: card.id });
  const ok = h('button.main', { type: 'button', onclick: () => { lockIn(S.cards[0]); update(); } });
  const tip = h('p.tip');
  const update = () => {
    const { locked } = S.cards[0];
    ok.parentNode?.toggleAttribute('hidden', locked);
    ok.disabled = !placed(S.cards[0]);
    ok.textContent = t(ok.disabled ? 'drag' : 'lock');
    tip.textContent = t(locked ? 'locked' : 'togetherTip');
    wait.update();
  };
  const dial = guessDial(card, update);
  update();
  return {
    el: h('main.play', clock(),
      h('div.stage', whose(card), dial.el, ends(card.scale)),
      h('div.dock', tip, wait.el), h('div.dock.stick', ok)),
    update,
  };
}

/** Each player goes through all the answers alone. */
function guess() {
  if (S.together) return guessTogether();
  if (!S.cards) return lateScreen();
  const at = drafts.at;
  if (at === undefined || !S.cards[at]) {
    const open = S.cards.findIndex((c) => !c.locked);
    if (open >= 0) { drafts.at = open; return guess(); }
    const wait = waitList();
    return {
      el: h('main.play', clock(), h('div.stage.idle', hostArt(), h('h1.ask', t('waiting')), h('p.tip', t('waitTip'))),
        h('div.dock', wait.el,
          S.cards.length ? h('button.plain', { type: 'button', onclick: () => { drafts.at = 0; render(); } }, t('review')) : null)),
      update: wait.update,
    };
  }

  const card = S.cards[at];
  const ok = h('button.main', {
    type: 'button',
    onclick: () => {
      lockIn(S.cards[at]);
      const later = S.cards.findIndex((c, i) => i > at && !c.locked);
      const any = S.cards.findIndex((c) => !c.locked);
      drafts.at = later >= 0 ? later : any >= 0 ? any : undefined;
      render();
    },
  });
  const check = () => { ok.disabled = !placed(card); ok.textContent = t(ok.disabled ? 'drag' : 'lock'); };
  check();
  return {
    el: h('main.play.own', clock(),
      h('nav.steps', S.cards.map((c, i) => h(`button${i === at ? '.now' : ''}${c.locked ? '.locked' : ''}`, {
        type: 'button', 'aria-label': t('guessOf', { name: player(c.id).name }), 'aria-current': i === at ? 'step' : null,
        onclick: () => { drafts.at = i; render(); },
      }, headOf(player(c.id))))),
      h('div.stage', whose(card), guessDial(card, check).el, ends(card.scale)),
      h('p.tip', t('ownTip')), h('div.dock.stick', ok)),
  };
}

function reveal() {
  const r = S.reveal;
  // The TV opens the door in front of everybody: the phone must not say it before.
  if (S.tv && !drafts.seen) {
    const { step } = S;
    drafts.wait ??= setTimeout(() => {
      if (S?.step !== step) return;
      drafts.seen = true;
      render();
    }, r.show.total);
    return { el: h('main.play', h('div.late.up', hostArt(), h('h1', t('lookUp')), h('p', t('lookUpTip')))) };
  }

  const author = player(r.id);
  const dial = createDial({ zone: r.target });
  dial.setPins(r.guesses.map((g) => ({ value: g.value, head: player(g.id).head })));
  const row = (p, note, points, extra = '') => h(`li${extra}${p.id === S.you ? '.me' : ''}`, headOf(p), said('span.who', p.name), h('small', note), plus(points));
  const results = h('ul.results',
    r.guesses.length
      ? [row(author, t('average'), r.authorPoints, '.author'), r.guesses.map((g) => row(player(g.id), t(`p${g.points}`), g.points, `.g${g.points}`))]
      : h('li', h('span.who', t('nobody'))));
  const foot = h('div.dock.stick');
  const el = h('main.play.reveal', h('div.stage', whose(r), dial.el, ends(r.scale)), results, foot);

  const last = r.index === r.total - 1;
  const update = () => {
    if (el.classList.contains('shown')) hostFoot(foot, t(last ? 'toScores' : 'next'), nextStep);
  };
  const show = () => { el.classList.add('shown'); update(); };
  if (drafts.seen || calm()) { dial.open(); show(); } else {
    setTimeout(dial.open, 1100);
    setTimeout(show, 2100);
  }
  drafts.seen = true; // switching script must not replay the door
  update();
  return { el, update };
}

/** score and delta: what is counted, the game or the whole evening. */
function ranking(score = (p) => p.score, delta = (p) => S.deltas[p.id] ?? 0) {
  const people = S.players.filter((p) => !p.left).sort((a, b) => score(b) - score(a));
  const top = Math.max(1, ...people.map(score));
  return h('ol.ranking.card', people.map((p) => {
    const bar = h('i.bar');
    bar.style.background = window.ART.heads[p.head].color;
    bar.style.transform = `scaleX(${score(p) / top})`;
    const more = delta(p);
    return h(`li${p.id === S.you ? '.me' : ''}`,
      h('b.num', String(1 + people.filter((q) => score(q) > score(p)).length)),
      headOf(p),
      h('span.track', h('span.line', said('span.who', p.name), more === undefined ? null : plus(more)), bar),
      h('b.total.num', String(score(p))));
  }));
}

function scores() {
  const foot = h('div.dock.stick');
  const update = () => hostFoot(foot, t('nextRound'), nextStep);
  update();
  return { el: h('main.play', h('h1.ask', t('ranking')), ranking(), foot), update };
}

/** The winners' heads, falling from the sky. */
function rain(winners) {
  return h('div.rain', { 'aria-hidden': 'true' }, Array.from({ length: 16 }, (_, i) => {
    const s = headOf(winners[i % winners.length] ?? me());
    s.style.left = `${(i * 37) % 100}%`;
    s.style.animationDelay = `${(i % 7) * 0.3}s`;
    s.style.width = `${26 + (i % 4) * 7}px`;
    return s;
  }));
}

function final() {
  const people = S.players.filter((p) => !p.left);
  const best = Math.max(...people.map((p) => p.score));
  const winners = people.filter((p) => p.score === best);
  const foot = h('div.dock.stick');
  const update = () => hostFoot(foot, t(evenings.after()), nextStep);
  update();
  return {
    el: h('main.play.final', rain(winners),
      h('div.winner', h('div', winners.map((p) => headOf(p, winners.length > 2 ? 'big' : 'huge'))),
        said('h1', t('win', { name: winners.map((p) => isolate(p.name)).join(t('and')) })),
        h('p.tip', t('prize'))),
      ranking(), turns.stars(), dares.last(), foot),
    update,
  };
}

const turns = turnScreens({
  state: () => S, drafts: () => drafts, left: () => (deadline === null ? null : deadline - Date.now()),
  send, player, amHost, dialog, hostButton, hostFoot, nextStep, ranking, rain, cardOf: (...x) => evenings.cardOf(...x),
});
const walls = wallScreens({ state: () => S, drafts: () => drafts, send, player, amHost, hostFoot, nextStep, clock });
const pens = penScreens({
  state: () => S, drafts: () => drafts, left: () => (deadline === null ? null : deadline - Date.now()),
  send, player, amHost, hostFoot, nextStep, clock, waitList, lateScreen, calm, cardOf: (...x) => evenings.cardOf(...x), refresh: () => render(),
});
const secrets = exceptScreens({
  state: () => S, drafts: () => drafts, left: () => (deadline === null ? null : deadline - Date.now()),
  send, player, amHost, clock, lateScreen, cardOf: (...x) => evenings.cardOf(...x), refresh: () => render(),
});
const buttons = buzzScreens({
  state: () => S, drafts: () => drafts, left: () => (deadline === null ? null : deadline - Date.now()),
  send, player, amHost, hostFoot, nextStep, clock, lateScreen, refresh: () => render(),
});
const dares = dareScreens({
  state: () => S, drafts: () => drafts, left: () => (deadline === null ? null : deadline - Date.now()),
  send, player, amHost, hostFoot, nextStep, clock, waitList, lateScreen, toast, refresh: () => render(),
});
const nights = nightScreens({
  state: () => S, drafts: () => drafts, left: () => (deadline === null ? null : deadline - Date.now()),
  send, player, amHost, hostFoot, nextStep, clock, waitList, lateScreen, store, refresh: () => render(),
});
const evenings = soireeScreens({
  state: () => S, drafts: () => drafts, send, player, amHost, dialog, watch, hostFoot, nextStep, ranking, rain,
  choice, settingsRows, how: howDialog, store, toast, refresh: () => render(),
});
const SCREENS = { lobby, clue: writeClue, guess, reveal, scores, final, ...turns.screens, ...walls.screens, ...pens.screens, ...secrets.screens, ...buttons.screens, ...dares.screens, ...nights.screens, ...evenings.screens };
const screenOf = () => (S.teams && turns.teamScreens[S.phase]) || SCREENS[S.phase];

/** What makes a screen a different screen; anything else only refreshes it in place. */
function screenKey() {
  if (!S) return `home ${codeInUrl()} ${homeError} ${asking} ${tvWanted}`;
  const parts = [S.phase, S.step, S.code];
  if (S.phase === 'clue') parts.push(JSON.stringify(S.mine), drafts.editing);
  if (S.phase === 'guess') parts.push(drafts.at, Boolean(S.cards), Boolean(S.yours));
  if (S.phase === 'reveal') parts.push(Boolean(drafts.seen));
  if (S.phase === 'lobby') parts.push(S.mode, S.mode === 'soiree' ? drafts.ownGame : S.pick);
  parts.push(turns.key(), walls.key(), pens.key(), secrets.key(), buttons.key(), dares.key(), nights.key(), evenings.key());
  return parts.join(' ');
}

/** Each moment has its own flat colour, up to the bar at the top of the phone. */
const GROUNDS = { home: 'sun', lobby: 'blue', clue: 'sky', guess: 'sky', reveal: 'pink', scores: 'orange', final: 'sun', teams: 'blue', ready: 'sun', recap: 'pink', chef: 'orange', dish: 'blue', tally: 'orange', end: 'sun' };
function paint() {
  const { body } = document;
  const { phase } = screen;
  body.dataset.phase = phase;
  body.dataset.ground = phase === 'turn' ? turns.ground() : walls.screens[phase] ? walls.ground() : pens.screens[phase] ? pens.ground() : secrets.screens[phase] ? secrets.ground() : buttons.screens[phase] ? buttons.ground() : dares.screens[phase] ? dares.ground() : nights.screens[phase] ? nights.ground() : phase === 'chef' && S.choice ? 'pink' : phase === 'guess' && S.yours ? 'ink' : phase === 'guess' && S.cards && !S.together ? 'white' : GROUNDS[phase];
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(body).backgroundColor;
}

function render(force = false) {
  document.documentElement.lang = getLang() === 'ar' ? 'aeb' : 'aeb-Latn';
  document.documentElement.dir = getLang() === 'ar' ? 'rtl' : 'ltr';
  document.title = t('title');

  if (!force && screen?.key === screenKey()) { screen.update?.(); return; }
  const moved = !screen || screen.phase !== (S?.phase ?? 'home') || S?.phase === 'guess' || S?.phase === 'reveal';
  const built = !S ? { el: asking ? h('main.play') : home() } : screenOf()();
  screen = { key: screenKey(), phase: S?.phase ?? 'home', update: built.update };
  $app.replaceChildren(topbar(), h('div.linkbar', { role: 'status' }), built.el);
  paint();
  runClock();
  if (moved) scrollTo(0, 0);
  showLink();
}

addEventListener('popstate', () => location.reload());
render();
if (asking) connect();
// Wake a sleeping server while the player is still typing a name.
else fetch('/healthz', { cache: 'no-store' }).catch(() => {});
