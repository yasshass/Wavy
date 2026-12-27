import { t, getLang, setLang, isolate } from './i18n.js';
import { createDial, starPath, svg } from './dial.js';
import { qrcode } from './vendor/qrcode.mjs';

// ---------- small helpers ----------

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return this[`_${k}`] ?? null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { this[`_${k}`] = v; } },
};

/** h('div.card', { onclick }, 'text', child…) — text is always inserted as text. */
function h(spec, ...rest) {
  const [tag, ...classes] = spec.split('.');
  const el = document.createElement(tag || 'div');
  if (classes.length) el.className = classes.join(' ');
  const first = rest[0];
  const hasProps = first && typeof first === 'object' && !(first instanceof Node) && !Array.isArray(first);
  if (hasProps) {
    for (const [k, v] of Object.entries(rest.shift())) {
      if (v === undefined || v === null || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k in el && k !== 'list' && typeof v !== 'string') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  el.append(...rest.flat(3).filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

/** Words the player typed. The fonts lack a few letters such as ڨ, and mixing fonts
 *  breaks the joins between letters, so those words use the phone's own font. */
const RARE = /[\u0671-\u067d\u067f-\u0685\u0687-\u06a3\u06a5-\u06d3]/;
function said(spec, text) {
  return h(`${spec}${RARE.test(text) ? '.native' : ''}`, { dir: 'auto' }, text);
}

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

let S = null; // latest state from the server
let screen = null; // { key, update }
let drafts = {}; // things typed or dragged but not sent, for this step only
let deadline = null;
let homeError = '';
let asking = Boolean(codeInUrl()); // true while we find out if this phone already has a seat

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
    lastHeard = Date.now();
    const pending = outbox;
    outbox = [];
    if (pending.length) pending.forEach(send);
    else if (codeInUrl()) send({ t: 'resume', code: codeInUrl(), sid });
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

const needed = () => Boolean(S || outbox.length || asking);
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
  document.body.classList.toggle('offline', bad);
  const bar = document.querySelector('.linkbar');
  if (bar) bar.textContent = bad ? t(S ? 'offline' : 'waking') : '';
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
  if (m.t === 'state') {
    asking = false;
    homeError = '';
    if (S?.step !== m.step || S?.code !== m.code) drafts = {};
    S = m;
    keepLocks();
    deadline = m.remaining === null ? null : Date.now() + m.remaining;
    if (codeInUrl() !== m.code) history.replaceState(null, '', `/${m.code}`);
    keepAwake();
  } else if (m.t === 'error') {
    asking = false;
    S = null;
    if (m.code === 'gone') history.replaceState(null, '', '/');
    homeError = m.code === 'who' ? '' : m.code;
  } else if (m.t === 'left') {
    S = null;
    history.replaceState(null, '', '/');
    homeError = m.reason === 'you' ? '' : m.reason;
    lock?.release?.();
    lock = null;
  } else return;
  render();
  showLink();
}

// ---------- shared pieces ----------

const player = (id) => S.players.find((p) => p.id === id) ?? { id, name: '?', color: 0 };
const me = () => player(S.you);
const amHost = () => S.host === S.you;
const letterOf = (name) => [...name][0]?.toUpperCase() ?? '?';

function avatar(p, extra = '') {
  const letter = svg('text', { x: 20, y: 20, class: `pin-letter${RARE.test(p.name) ? ' native' : ''}` });
  letter.textContent = letterOf(p.name);
  return svg('svg', { viewBox: '0 0 40 40', class: `avatar c${p.color} ${extra}`, 'aria-hidden': 'true' },
    svg('path', { class: 'pin-star', d: starPath(20, 20, 18) }), letter);
}

const plus = (n) => h('bdi.num', { dir: 'ltr' }, n > 0 ? `+${n}` : '0');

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
  return h('header.top',
    h('button.code', { type: 'button', onclick: inviteDialog, 'aria-label': `${t('code')} ${S.code}` }, h('bdi', S.code)),
    S.round ? h('span.round', t('round', { n: S.round, total: S.settings.rounds })) : h('span'),
    h('span.top-end', langButton(), h('button.exit', { type: 'button', onclick: leaveDialog }, t('leave'))));
}

/** left/right always match the dial, whatever the script. */
function ends(scale) {
  const [a, b] = scale[getLang()];
  return h('div.ends', { dir: 'ltr' }, h('span', { dir: 'auto' }, a), h('span', { dir: 'auto' }, b));
}

function dialog(...kids) {
  const d = h('dialog', { onclose: () => d.remove(), onclick: (e) => { if (e.target === d) d.close(); } }, h('div.sheet', kids));
  document.body.append(d);
  d.showModal();
  return d;
}

function howDialog() {
  const d = dialog(h('h2', t('how')),
    h('ol', ['how1', 'how2', 'how3', 'how4'].map((k) => h('li', t(k)))),
    h('button.main', { type: 'button', onclick: () => d.close() }, t('gotIt')));
}

function leaveDialog() {
  const d = dialog(h('h2', t('leaveAsk')),
    h('button.main', { type: 'button', onclick: () => d.close() }, t('stay')),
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

  return h('section.invite',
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
setInterval(() => {
  const el = document.querySelector('.clock');
  if (!el || deadline === null) return;
  const left = Math.max(0, deadline - Date.now());
  el.dataset.full ??= left;
  el.firstChild.style.transform = `scaleX(${left / Math.max(1, el.dataset.full)})`;
  el.lastChild.textContent = Math.ceil(left / 1000);
  el.classList.toggle('hurry', left < 10_000);
}, 250);

/** Who has finished and who is still thinking; the host can go on without them. */
function waitList() {
  const box = h('section.waitlist');
  const update = () => {
    const playing = S.players.filter((p) => p.playing && !p.left);
    const late = playing.filter((p) => !p.done);
    box.replaceChildren(
      h('ul', playing.map((p) => h(`li${p.done ? '.done' : ''}${p.connected ? '' : '.off'}`, avatar(p), said('span', p.name)))),
      amHost() && late.length
        ? h('button.second', { type: 'button', onclick: () => send({ t: 'skip', step: S.step }) },
          t('skip', { names: late.map((p) => isolate(p.name)).join(getLang() === 'ar' ? '، ' : ', ') }))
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
const nextStep = () => send({ t: 'next', step: S.step });

// ---------- screens ----------

function home() {
  const code = codeInUrl();
  const name = h('input', {
    id: 'name', name: 'name', maxlength: '16', autocomplete: 'nickname', dir: 'auto', enterkeyhint: 'go',
    value: drafts.name ?? store.get('name') ?? '',
    oninput: () => { drafts.name = name.value; },
  });
  name.value = drafts.name ?? store.get('name') ?? '';
  const codeBox = h('input', {
    id: 'code', name: 'code', maxlength: '4', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false',
    dir: 'ltr', placeholder: 'BCDF', enterkeyhint: 'go',
    oninput: () => { codeBox.value = codeBox.value.toUpperCase().replace(/[^A-Z]/g, ''); drafts.code = codeBox.value; },
  });
  codeBox.value = drafts.code ?? '';
  const error = h('p.error', { role: 'alert' });
  if (homeError) error.textContent = t(`e_${homeError}`);

  const go = (kind, target) => {
    const who = name.value.trim();
    if (!who) { error.textContent = t('e_name'); name.focus(); return; }
    if (kind === 'join' && !/^[A-Z]{4}$/.test(target)) { error.textContent = t('e_code'); codeBox.focus(); return; }
    error.textContent = '';
    store.set('name', who);
    enter(kind === 'create' ? { t: 'create', name: who } : { t: 'join', code: target, name: who });
  };

  const door = createDial({ zone: 33, value: 33 });
  if (calm()) door.open(); else setTimeout(door.open, 500);

  return h('main.home',
    h('div.poster',
      h('h1', t('title')),
      h('p.tagline', t('tagline')),
      h('div.house', door.el, bougainvillea())),
    h('form.enter', {
      onsubmit: (e) => {
        e.preventDefault();
        if (code) go('join', code); else if (codeBox.value) go('join', codeBox.value); else go('create');
      },
    },
    code ? h('h2', t('joining', { code })) : null,
    h('label', { for: 'name' }, t('name')), name, error,
    code
      ? h('button.main', { type: 'submit' }, t('join'))
      : [
        h('button.main', { type: 'button', onclick: () => go('create') }, t('open')),
        h('div.havecode',
          h('label', { for: 'code' }, t('haveCode')),
          h('div.row', codeBox, h('button.second', { type: 'button', onclick: () => go('join', codeBox.value) }, t('join')))),
      ],
    h('button.plain', { type: 'button', onclick: howDialog }, t('how'))));
}

/** A branch spilling over the corner of the arch. */
function bougainvillea() {
  const g = svg('svg', { viewBox: '0 0 200 150', class: 'branch', 'aria-hidden': 'true' });
  g.append(svg('path', { class: 'stem', d: 'M200 6C150 4 96 22 66 58S34 112 24 140M118 22c-8 26-6 44-18 66M156 10c6 24 2 38 6 56' }));
  const leaves = [[180, 22], [140, 34], [92, 24], [60, 44], [84, 66], [36, 78], [52, 104], [16, 118], [112, 70], [170, 52], [150, 74]];
  for (const [x, y] of leaves) g.append(svg('path', { class: 'leafy', d: `M${x} ${y}q9-12 20-6q-6 13-20 6z` }));
  const flowers = [[190, 14, 13], [166, 30, 15], [146, 14, 12], [126, 38, 15], [104, 26, 12], [108, 58, 13], [82, 44, 15], [62, 66, 13],
    [100, 88, 11], [44, 90, 14], [66, 92, 10], [30, 114, 12], [24, 138, 9], [158, 58, 12], [164, 80, 8], [186, 42, 10], [128, 62, 8]];
  flowers.forEach(([x, y, r], i) => {
    const petals = [0, 120, 240].map((a) => svg('ellipse', { cx: x, cy: y - r * 0.55, rx: r * 0.52, ry: r * 0.72, transform: `rotate(${a + i * 37} ${x} ${y})` }));
    g.append(svg('g', { class: `flower f${i % 3}` }, ...petals, svg('circle', { class: 'heart', cx: x, cy: y, r: r * 0.16 })));
  });
  return g;
}

function lobby() {
  const list = h('ul.people');
  const setup = h('section.setup');
  const foot = h('footer.dock.stick');

  const choice = (name, options, value, onpick) => h('fieldset', { disabled: !amHost() },
    h('legend', t(name)),
    h('div.choices', options.map(([v, label]) => h('label',
      h('input', { type: 'radio', name, value: String(v), checked: v === value, onchange: () => onpick(v) }),
      h('span', label)))));

  const update = () => {
    list.replaceChildren(...S.players.map((p) => h(`li${p.connected ? '' : '.off'}`,
      avatar(p),
      said('span.who', p.name),
      p.id === S.you ? h('small', t('you')) : null,
      amHost() && p.id !== S.you
        ? h('button.kick', { type: 'button', 'aria-label': t('kick', { name: p.name }), onclick: () => send({ t: 'kick', id: p.id }) }, '×')
        : null)));
    setup.replaceChildren(
      choice('rounds', [1, 2, 3, 4, 5].map((n) => [n, String(n)]), S.settings.rounds, (v) => send({ t: 'settings', rounds: v })),
      choice('timer', ['off', 'slow', 'fast'].map((k) => [k, t(k)]), S.settings.timer, (v) => send({ t: 'settings', timer: v })));
    const enough = S.players.filter((p) => p.connected).length >= 3;
    foot.replaceChildren(enough
      ? hostButton(t('start'), () => send({ t: 'start' }))
      : h('p.note', t('needMore')));
  };
  update();
  return {
    el: h('main.lobby', h('h1', t('invite')), invite(),
      h('h2', t('players')), list, setup, foot),
    update,
  };
}

function writeClue() {
  if (!S.mine) return { el: h('main.play', h('p.late', t('late'))) };
  const { scale, target, clue } = S.mine;
  const dial = createDial({ zone: target, open: true });

  if (clue && !drafts.editing) {
    const wait = waitList();
    return {
      el: h('main.play', clock(),
        h('div.stage', said('p.clue', clue), dial.el, ends(scale)),
        h('div.dock', h('p.note', t('waiting')), wait.el,
          h('button.plain', { type: 'button', onclick: () => { drafts.editing = true; drafts.clue = clue; render(); } }, t('edit')))),
      update: wait.update,
    };
  }

  const input = h('input', {
    id: 'clue', name: 'clue', maxlength: '60', autocomplete: 'off', dir: 'auto', enterkeyhint: 'send',
    placeholder: t('cluePlaceholder'), 'aria-label': t('answer'),
    oninput: () => { drafts.clue = input.value; ok.disabled = !input.value.trim(); },
  });
  input.value = drafts.clue ?? '';
  const ok = h('button.main', { type: 'submit', disabled: !input.value.trim() }, t('send'));
  return {
    el: h('main.play', clock(),
      h('div.stage', h('h1.ask', t('clueTitle')), dial.el, ends(scale)),
      h('form.dock', {
        onsubmit: (e) => {
          e.preventDefault();
          if (!input.value.trim()) return;
          drafts.editing = false;
          input.blur();
          send({ t: 'clue', text: input.value, step: S.step });
          if (S.mine.clue) render(); // same text sent again: nothing will come back changed
        },
      },
      input, h('p.hint', t('clueHint')), ok,
      S.mine.canSwap && !clue
        ? h('button.plain', { type: 'button', onclick: () => { drafts.clue = ''; send({ t: 'swap' }); } }, t('swap'))
        : null)),
  };
}

function guess() {
  if (!S.cards) return { el: h('main.play', h('p.late', t('late'))) };
  const at = drafts.at;
  if (at === undefined || !S.cards[at]) {
    const open = S.cards.findIndex((c) => !c.locked);
    if (open >= 0) { drafts.at = open; return guess(); }
    const wait = waitList();
    return {
      el: h('main.play', clock(), h('div.stage.idle', h('h1.ask', t('waiting'))),
        h('div.dock', wait.el,
          S.cards.length ? h('button.plain', { type: 'button', onclick: () => { drafts.at = 0; render(); } }, t('review')) : null)),
      update: wait.update,
    };
  }

  const card = S.cards[at];
  const who = player(card.id);
  drafts.values ??= {};
  const start = drafts.values[card.id] ?? card.value;
  const ok = h('button.main', {
    type: 'button', disabled: start === null,
    onclick: () => {
      const value = drafts.values[card.id] ?? card.value;
      (drafts.locks ??= {})[card.id] = value;
      Object.assign(S.cards[at], { value, locked: true });
      send({ t: 'guess', id: card.id, value, lock: true });
      navigator.vibrate?.(15);
      const later = S.cards.findIndex((c, i) => i > at && !c.locked);
      const any = S.cards.findIndex((c) => !c.locked);
      drafts.at = later >= 0 ? later : any >= 0 ? any : undefined;
      render();
    },
  }, t(start === null ? 'drag' : 'lock'));
  const dial = createDial({
    value: start ?? 50,
    label: t('cursor'),
    ends: card.scale[getLang()],
    onChange: (v) => {
      drafts.values[card.id] = v;
      if (drafts.locks && card.id in drafts.locks) drafts.locks[card.id] = v;
      ok.disabled = false;
      ok.textContent = t('lock');
      send({ t: 'guess', id: card.id, value: v, lock: false });
    },
  });

  return {
    el: h('main.play', clock(),
      h('nav.steps', S.cards.map((c, i) => h(`button${i === at ? '.now' : ''}${c.locked ? '.locked' : ''}`, {
        type: 'button', 'aria-label': t('guessOf', { name: player(c.id).name }), 'aria-current': i === at ? 'step' : null,
        onclick: () => { drafts.at = i; render(); },
      }, avatar(player(c.id))))),
      h('div.stage', said('p.by', t('guessOf', { name: who.name })), said('p.clue', card.clue), dial.el, ends(card.scale)),
      h('div.dock', ok)),
  };
}

function reveal() {
  const r = S.reveal;
  const author = player(r.id);
  const dial = createDial({ zone: r.target });
  dial.setPins(r.guesses.map((g) => ({ value: g.value, color: player(g.id).color, letter: letterOf(player(g.id).name) })));

  const row = (p, note, points, extra = '') => h(`li${extra}`, avatar(p), said('span.who', p.name), h('small', note), plus(points));
  const results = h('ul.results',
    r.guesses.length
      ? [row(author, t('average'), r.authorPoints, '.author'), r.guesses.map((g) => row(player(g.id), t(`p${g.points}`), g.points, `.g${g.points}`))]
      : h('li', h('span.who', t('nobody'))));
  const foot = h('div.dock.stick');
  const el = h('main.play.reveal',
    h('div.stage', said('p.by', t('guessOf', { name: author.name })), said('p.clue', r.clue), dial.el, ends(r.scale)),
    results, foot);

  const last = r.index === r.total - 1;
  const update = () => {
    foot.replaceChildren(el.classList.contains('shown') ? hostButton(t(last ? 'toScores' : 'next'), nextStep) : '');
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

function ranking() {
  const people = S.players.filter((p) => !p.left).sort((a, b) => b.score - a.score);
  const top = Math.max(1, ...people.map((p) => p.score));
  return h('ol.ranking', people.map((p) => {
    const bar = h('i', { class: `bar c${p.color}` });
    bar.style.transform = `scaleX(${p.score / top})`;
    return h(`li${p.id === S.you ? '.me' : ''}`,
      h('b.num', String(1 + people.filter((q) => q.score > p.score).length)),
      avatar(p),
      h('span.track', h('span.line', said('span.who', p.name), plus(S.deltas[p.id] ?? 0)), bar),
      h('b.total.num', String(p.score)));
  }));
}

function scores() {
  const foot = h('div.dock.stick');
  const update = () => foot.replaceChildren(hostButton(t('nextRound'), nextStep));
  update();
  return { el: h('main.play', h('h1.ask', t('ranking')), ranking(), foot), update };
}

function final() {
  const people = S.players.filter((p) => !p.left);
  const best = Math.max(...people.map((p) => p.score));
  const winners = people.filter((p) => p.score === best);
  const foot = h('div.dock.stick');
  const update = () => foot.replaceChildren(hostButton(t('again'), nextStep));
  update();
  const rain = h('div.rain', { 'aria-hidden': 'true' }, Array.from({ length: 22 }, (_, i) => {
    const s = svg('svg', { viewBox: '0 0 40 40', class: `c${i % 12}` }, svg('path', { class: 'pin-star', d: starPath(20, 20, 18) }));
    s.style.left = `${(i * 37) % 100}%`;
    s.style.animationDelay = `${(i % 7) * 0.28}s`;
    s.style.width = `${14 + (i % 4) * 5}px`;
    return s;
  }));
  return {
    el: h('main.play.final', rain,
      h('div.winner', winners.map((p) => avatar(p, 'huge')),
        said('h1', t('win', { name: winners.map((p) => isolate(p.name)).join(t('and')) }))),
      ranking(), foot),
    update,
  };
}

const SCREENS = { lobby, clue: writeClue, guess, reveal, scores, final };

/** What makes a screen a different screen; anything else only refreshes it in place. */
function screenKey() {
  if (!S) return `home ${codeInUrl()} ${homeError} ${asking}`;
  const parts = [S.phase, S.step, S.code];
  if (S.phase === 'clue') parts.push(JSON.stringify(S.mine), drafts.editing);
  if (S.phase === 'guess') parts.push(drafts.at, Boolean(S.cards));
  return parts.join(' ');
}

function render(force = false) {
  document.documentElement.lang = getLang() === 'ar' ? 'aeb' : 'aeb-Latn';
  document.documentElement.dir = getLang() === 'ar' ? 'rtl' : 'ltr';
  document.title = t('title');

  if (!force && screen?.key === screenKey()) { screen.update?.(); return; }
  const moved = !screen || screen.phase !== (S?.phase ?? 'home') || S?.phase === 'guess' || S?.phase === 'reveal';
  const built = !S ? { el: asking ? h('main.play') : home() } : SCREENS[S.phase]();
  screen = { key: screenKey(), phase: S?.phase ?? 'home', update: built.update };
  $app.replaceChildren(topbar(), h('div.linkbar', { role: 'status' }), built.el);
  document.body.dataset.phase = screen.phase;
  if (moved) scrollTo(0, 0);
  showLink();
}

addEventListener('popstate', () => location.reload());
render();
if (asking) connect();
// Wake a sleeping server while the player is still typing a name.
else fetch('/healthz', { cache: 'no-store' }).catch(() => {});
