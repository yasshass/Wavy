// The phone screens of the two games of the big button. With a TV the phone is the button, nothing
// else; without one, the question comes out above it. The answer only ever reaches the phone of
// whoever pressed, until everybody may read it: see games/buzz.js.
import { t, getLang } from './i18n.js';
import { h, said, art, headOf, plus, word, lively } from './ui.js';

const PHASES = ['hands', 'ask', 'say', 'check', 'told'];

export function buzzScreens(app) {
  const { state, drafts, left, send, player, amHost, hostFoot, nextStep, clock, lateScreen, refresh } = app;
  const play = (what) => send({ t: 'play', step: state().step, ...what });
  const nameOf = (id) => player(id).name;
  let reading = false; // with a TV: this player prefers to read on the phone

  /** How much of the question has gone by, in ms: the server says it once, the phone counts on. */
  const gone = () => {
    const s = state();
    return s.phase === 'ask' && left() !== null ? Math.max(s.gone, Math.min(s.seconds * 1000, s.seconds * 1000 - left())) : s.gone;
  };

  // Letters, ice and seconds do not wait for the server.
  setInterval(() => { if (PHASES.includes(state()?.phase)) drafts().tick?.(); }, 70);

  // ---------- the question ----------

  const title = () => t(state().pick === 'mokh' ? `k_${state().kind}` : 'riddle');

  function cone() {
    const el = art(window.ART.cone());
    const number = el.querySelector('text');
    const draw = () => {
      const s = state();
      number.textContent = s.worth;
      window.ART.melt(el, s.phase === 'ask' ? 1 - gone() / (s.seconds * 1000) : s.worth / 100);
    };
    draw();
    return { el, draw };
  }

  function clues() {
    return lively('ol.clues', () => state().clues, () => state().clues.map((c, i, all) => said(`li${i === all.length - 1 ? '.new' : ''}`, word(c))));
  }

  /** The riddle writes itself. Each word has its place from the start, so that no line ever jumps. */
  function riddle() {
    const text = word(state().riddle);
    let at = 0;
    const words = text.split(/(\s+)/).map((x) => {
      const from = at;
      at += x.length;
      if (!x.trim()) return { el: document.createTextNode(' ') };
      const seen = h('b');
      return { x, from, seen, el: h('span', h('i', { 'aria-hidden': 'true' }, x), seen) };
    });
    let last = -1;
    const draw = () => {
      const s = state();
      const n = s.phase === 'ask' ? Math.ceil(text.length * Math.min(1, gone() / s.writing)) : text.length;
      if (n === last) return;
      last = n;
      for (const w of words) if (w.seen) w.seen.textContent = w.x.slice(0, Math.max(0, n - w.from));
    };
    draw();
    const el = said('p.riddle', text); // for its font
    el.replaceChildren(...words.map((w) => w.el));
    return { el, draw };
  }

  /** Who is already silent, and whose question it is. */
  const others = () => lively('p.hush', () => [state().by, state().out], () => {
    const { by, out, you } = state();
    const mute = out.filter((id) => id !== you);
    return [
      by && by !== you ? h('span', headOf(player(by)), said('span', t('askFrom', { name: nameOf(by) }))) : null,
      mute.length ? h('span', mute.map((id) => headOf(player(id))), h('span', t('areMute'))) : null,
    ];
  });

  // ---------- the button ----------

  function button() {
    const { role, phase } = state();
    const mute = role === 'out' || role === 'author';
    // What it is worth right now is written on it: on a phone, the ice cream is too small to read.
    const worth = lively('small.num', () => state().worth, () => (state().pick === 'mokh' && !mute && phase === 'ask' ? plus(state().worth) : null));
    const b = h('button.buzz', { type: 'button', disabled: mute || phase === 'hands' }, h('span', t(mute ? 'shh' : phase === 'hands' ? 'getSet' : 'buzz')), worth.el);
    const press = (e) => {
      e.preventDefault();
      if (b.disabled || drafts().pressed || state().phase !== 'ask') return;
      const { step } = state();
      drafts().pressed = true;
      b.classList.add('down');
      navigator.vibrate?.(30);
      play({ do: 'buzz' });
      // Lost on the way? It can be pressed again.
      setTimeout(() => { if (state()?.step === step) { drafts().pressed = false; b.classList.remove('down'); } }, 1500);
    };
    b.addEventListener('pointerdown', press);
    b.addEventListener('click', press); // a keyboard
    return { b, worth };
  }

  /** The page never scrolls during a race: on a short phone, the button gives its room to the clues. */
  function yields(b) {
    let high = 0;
    return () => {
      const page = document.querySelector('#app');
      if (high !== innerHeight) { high = innerHeight; b.style.cssText = ''; }
      const over = page.offsetHeight - parseFloat(getComputedStyle(page).minHeight);
      if (!(over > 1) || b.offsetHeight <= 100) return;
      const size = Math.max(100, b.offsetHeight - over);
      b.style.width = b.style.height = `${size}px`;
      b.style.fontSize = `${Math.round(size * 0.27)}px`;
    };
  }

  /** Before the question and during it: the button never moves under the finger. */
  function ask() {
    const s = state();
    if (s.role === 'late') return lateScreen();
    const mokh = s.pick === 'mokh';
    const waits = s.phase === 'hands';
    const mute = s.role === 'out' || s.role === 'author';
    const bare = s.tv && !reading;
    const { b, worth } = button();
    const foot = h('div.dock.stick.press', b,
      mute ? h('p.tip', t(s.role === 'out' ? 'mutedTip' : 'yoursTip')) : null,
      s.tv ? h('button.plain.slim', { type: 'button', onclick: () => { reading = !reading; refresh(); } }, t(reading ? 'readTv' : 'readPhone')) : null);
    if (bare) {
      return { el: h('main.play.ask0.bare', waits ? null : clock(), h('p.look', t('eyesTv')), foot), update: worth.update };
    }
    const parts = [worth];
    let shown = null;
    if (!waits) {
      shown = mokh ? clues() : riddle();
      if (shown.update) parts.push(shown);
    }
    const ice = mokh && !waits ? cone() : null;
    const value = mokh || waits ? null : lively('p.worth3', () => state().worth, () => t(`worth_${state().worth}`));
    const hint = mokh || waits ? null : lively('p.firstletter', () => state().hint, () => (state().hint ? [h('span', t('startsWith')), ' ', said('b', word(state().hint))] : null));
    parts.push(...[value, hint].filter(Boolean));
    const about = others();
    parts.push(about);
    const makeRoom = yields(b);
    drafts().tick = () => { ice?.draw(); shown?.draw?.(); makeRoom(); };
    return {
      el: h('main.play.ask0', waits ? null : clock(),
        h('header.asked', h('h1.ask', title()), ice?.el, value?.el),
        waits ? h('p.tip.big', t(mokh ? 'mokhReady' : 'riddleReady')) : null,
        shown?.el, hint?.el, about.el, foot),
      update: () => parts.forEach((p) => p.update()),
    };
  }

  // ---------- somebody stopped everybody ----------

  /** The seconds that everybody counts out loud. */
  function countdown() {
    const n = h('b.count.num');
    const draw = () => {
      const now = String(Math.max(0, Math.min(5, Math.ceil((left() ?? 0) / 1000))));
      if (n.textContent === now) return;
      n.textContent = now;
      n.classList.remove('beat');
      n.getBoundingClientRect(); // so that it beats again
      n.classList.add('beat');
    };
    draw();
    drafts().tick = draw;
    return n;
  }

  const photo = () => {
    const { photo: p } = state();
    return p ? h('p.photo', headOf(player(p.id)), said('span', t('photo', { name: nameOf(p.id), s: (p.ms / 1000).toFixed(2) }))) : null;
  };

  function say() {
    const s = state();
    if (s.role === 'buzzer') {
      if (!drafts().buzzed) { drafts().buzzed = true; navigator.vibrate?.([60, 60, 60]); }
      return {
        el: h('main.play.stopped', h('div.stage.idle', h('h1.ask', t('sayLoud')), countdown(), photo()),
          h('div.dock.stick', h('button.main', { type: 'button', onclick: () => play({ do: 'said' }) }, t('saidIt')))),
      };
    }
    return {
      el: h('main.play.stopped', h('div.stage.idle', headOf(player(s.buzzer), 'huge'), said('h1.ask', t('firstIs', { name: nameOf(s.buzzer) })), countdown(), h('p.tip', t('allStare')), photo())),
    };
  }

  function check() {
    const s = state();
    if (s.role === 'buzzer') {
      return {
        el: h('main.play.stopped', clock(), h('div.wordcard.secret', h('p', t('rightIs')), said('strong', word(s.answer))),
          h('div.stage.idle', h('h1.ask', t('wasIt')), h('p.tip', t('honest'))),
          h('div.dock.stick', h('button.main', { type: 'button', onclick: () => play({ do: 'judge', ok: true }) }, t('wasRight')),
            h('button.second', { type: 'button', onclick: () => play({ do: 'judge', ok: false }) }, t('wasWrong')))),
      };
    }
    return {
      el: h('main.play.stopped', h('div.stage.idle', headOf(player(s.buzzer), 'huge'), said('h1.ask', t('onlyThey', { name: nameOf(s.buzzer) })), h('p.tip', t('faceTells')))),
    };
  }

  // ---------- the answer ----------

  function told() {
    const s = state();
    const mokh = s.pick === 'mokh';
    const { winner, role } = s;
    const heading = lively('div.whose', () => [state().refused], () => {
      const no = state().refused;
      return winner
        ? [headOf(player(winner)), said('h1.ask.near', t(no ? 'refused' : 'bravo', { name: nameOf(winner) }))]
        : h('h1.ask.near', t('nobodyKnew'));
    });
    const gains = lively('ul.gains', () => state().gains, () => Object.entries(state().gains).map(([id, n]) => h(`li${id === s.you ? '.me' : ''}`, headOf(player(id)), plus(n),
      id === s.by ? h('small', t('thanks')) : null)));
    const no = lively('div.objection', () => [state().against, state().needs], () => {
      const { against, needs } = state();
      const mine = against.includes(s.you);
      if (!winner) return null;
      return [
        against.length ? h('p.hint', t('saidNo', { n: against.length, total: needs })) : null,
        winner !== s.you && role !== 'late'
          ? h('button.plain.slim', { type: 'button', 'aria-pressed': String(mine), onclick: () => play({ do: 'no' }) }, t(mine ? 'backToYes' : 'objection')) : null,
      ];
    });
    // Everybody, best first, with the points of this question already counted.
    const table = lively('ul.tally0', () => [state().gains, state().players.map((p) => [p.id, p.score, p.left])], () => {
      const { gains: g, players } = state();
      return players.filter((p) => !p.left).map((p) => ({ p, n: p.score + (g[p.id] ?? 0) })).sort((a, b) => b.n - a.n)
        .map(({ p, n }) => h(`li${p.id === s.you ? '.me' : ''}`, headOf(p), h('b.num', String(n))));
    });
    const foot = h('div.dock.stick');
    const last = s.round >= s.rounds;
    const go = t(last ? 'buzzEnd' : mokh ? 'nextAsk' : 'nextRiddle');
    const update = () => {
      [heading, gains, no, table].forEach((x) => x.update());
      foot.replaceChildren();
      if (winner === s.you && !amHost()) foot.replaceChildren(h('button.main', { type: 'button', onclick: () => play({ do: 'go' }) }, go));
      else hostFoot(foot, go, nextStep);
    };
    update();
    return {
      el: h('main.play.told0', heading.el,
        h('div.wordcard.secret', mokh ? h('p', title()) : said('p', word(s.riddle)), said('strong', word(s.answer))),
        gains.el, no.el,
        mokh ? h('ol.clues.old', s.clues.map((c) => said('li', word(c)))) : null,
        table.el, foot),
      update,
    };
  }

  return {
    screens: { hands: ask, ask, say, check, told },
    ground() {
      const s = state();
      if (s.phase === 'told') return !s.winner ? 'orange' : s.refused ? 'pink' : 'leaf';
      if (s.phase === 'say') return 'pink';
      if (s.phase === 'check') return s.role === 'buzzer' ? 'white' : 'ink';
      return s.pick === 'chanchina' ? 'ink' : 'sun';
    },
    /** What makes these screens change; the rest is refreshed in place, never under a finger. */
    key() {
      const s = state();
      if (!PHASES.includes(s.phase)) return '';
      const parts = s.phase === 'hands' || s.phase === 'ask' ? [s.role, s.tv, reading, s.kind]
        : s.phase === 'told' ? [s.refused, s.winner, s.host, s.players.map((p) => p.left)] : [s.role, s.buzzer];
      return JSON.stringify([s.pick, getLang(), parts]);
    },
  };
}
