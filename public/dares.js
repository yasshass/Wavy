// The phone screens of the four games of dares: the game is in the room, the phone keeps the secrets.
// What each phone may know was already decided by the server: see games/dare.js and its games.
import { t, isolate, getLang } from './i18n.js';
import { h, said, art, headOf, plus, word, lively } from './ui.js';

const PHASES = {
  ini: ['heads', 'count', 'look', 'zap'],
  ghamza: ['cards', 'heist', 'busted'],
  nokta: ['whisper', 'named', 'sell'],
  helwa: ['face', 'admit', 'rose'],
};
const ALL = Object.values(PHASES).flat();

export function dareScreens(app) {
  const { state, drafts, left, send, player, amHost, hostFoot, nextStep, clock, waitList, lateScreen, refresh, toast } = app;
  const play = (what) => send({ t: 'play', step: state().step, ...what });
  const nameOf = (id) => player(id).name;
  const names = (ids) => ids.map((id) => isolate(nameOf(id))).join(t('and'));
  const tap = () => navigator.vibrate?.(15);
  const others = () => state().players.filter((p) => p.playing && !p.left && p.id !== state().you);
  const sign = (key, cls) => art(window.ART.sign(key, cls));
  const dressed = (id, what, cls) => art(window.ART.dressed(player(id).head, what, cls));

  setInterval(() => {
    if (!ALL.includes(state()?.phase)) return;
    drafts().tick?.();
    // What was chosen is sent just before the time runs out: nobody loses it for a tap.
    if (left() !== null && left() <= 0 && !drafts().rushed) { drafts().rushed = true; drafts().flush?.(); }
  }, 100);

  /** One button for each person; chosen() is the one that stays pressed. */
  function faces(ids, chosen, onpick) {
    const all = ids.map((id) => ({
      id, el: h('button', { type: 'button', onclick: () => { tap(); onpick(id); update(); } }, headOf(player(id)), said('small', nameOf(id))),
    }));
    const update = () => all.forEach((f) => f.el.setAttribute('aria-pressed', String(f.id === chosen())));
    update();
    return { el: h(`div.faces.wide${ids.length > 8 ? '.many' : ids.length === 4 ? '.few.four' : ids.length < 6 ? '.few' : ''}`, all.map((f) => f.el)), update };
  }

  const gainsOf = (gains) => {
    const all = Object.entries(gains).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    return all.length ? h('ul.gains', all.map(([id, n]) => h(`li${id === state().you ? '.me' : ''}`, headOf(player(id)), plus(n)))) : null;
  };
  /** Everybody, best first. */
  const totals = () => lively('ul.tally0', () => state().players.map((p) => [p.id, p.score, p.left]), () => state().players.filter((p) => !p.left)
    .sort((a, b) => b.score - a.score).map((p) => h(`li${p.id === state().you ? '.me' : ''}`, headOf(p), h('b.num', String(p.score)))));

  /** Whoever just had their moment can go on, and so can the host. */
  function goFoot(foot, id, label) {
    if (id === state().you && !amHost()) {
      foot.classList.add('stick');
      foot.replaceChildren(h('button.main', { type: 'button', onclick: () => play({ do: 'go' }) }, label));
    } else hostFoot(foot, label, nextStep);
  }

  // ---------- عينك في عيني ----------

  function bowed() {
    const s = state();
    if (s.role === 'late') return lateScreen();
    const inside = s.role === 'in';
    const list = faces(s.alive.filter((id) => id !== s.you), () => drafts().look ?? state().mine, (id) => { drafts().look = id; play({ do: 'look', id }); });
    const tip = lively('p.tip', () => drafts().look ?? state().mine, () => {
      const id = drafts().look ?? state().mine;
      return id ? said('span', t(inside ? 'iniPicked' : 'iniBetOn', { name: nameOf(id) })) : h('span', t(inside ? 'iniDeal' : 'iniBet'));
    });
    const update = () => { list.update(); tip.update(); };
    drafts().tick = update;
    return {
      el: h('main.play.dare', clock(),
        h('div', h('h1.ask.near', t(inside ? 'iniDown' : 'iniGuard')), h('p.tip', inside ? t('iniPick') : t('iniLeft', { n: s.alive.length }))),
        list.el, h('div.dock', tip.el)),
      update,
    };
  }

  function counting() {
    const s = state();
    if (s.role === 'late') return lateScreen();
    const n = h('b.count.num');
    const draw = () => {
      const now = String(Math.max(1, Math.min(3, Math.ceil((left() ?? 0) / 1000))));
      if (n.textContent === now) return;
      n.textContent = now;
      n.classList.remove('beat');
      n.getBoundingClientRect(); // so that it beats again
      n.classList.add('beat');
      navigator.vibrate?.(40);
    };
    draw();
    drafts().tick = draw;
    return {
      el: h('main.play.dare', h('div.stage.idle', h('h1.ask', t('iniKeep')), n,
        s.mine ? said('p.tip', t(s.role === 'in' ? 'iniPicked' : 'iniBetOn', { name: nameOf(s.mine) })) : null,
        s.chose ? h('p.tip', t('iniPhone')) : null)),
    };
  }

  function looking() {
    const s = state();
    if (s.role === 'late') return lateScreen();
    if (!drafts().buzzed) { drafts().buzzed = true; navigator.vibrate?.([200, 80, 200]); }
    const inside = s.role === 'in' && s.mine;
    return {
      el: h('main.play.dare', h('div.stage.idle', h('h1.ask.loud', t(inside ? 'iniUp' : 'iniWatch')),
        inside ? headOf(player(s.mine), 'huge') : h('div.whose', s.alive.map((id) => headOf(player(id)))),
        inside ? said('p.tip', t('iniLook', { name: nameOf(s.mine) })) : null)),
    };
  }

  /** The circle: who looked at whom. */
  function circle() {
    const s = state();
    const ids = s.players.map((p) => p.id).filter((id) => id in s.picks || s.asleep.includes(id));
    return art(window.ART.gaze(ids.map((id) => ({ head: player(id).head, to: s.picks[id] ? ids.indexOf(s.picks[id]) : -1, asleep: s.asleep.includes(id) }))));
  }

  function zap() {
    const s = state();
    const won = s.over && s.alive.length <= 2;
    const met = s.pairs.find((p) => p.includes(s.you));
    const met0 = s.pairs[0];
    const foot = h('div.dock.stick');
    const last = s.round >= s.rounds;
    const update = () => {
      foot.replaceChildren(amHost() ? h('button.second', { type: 'button', onclick: nextStep }, t(!s.over ? 'iniMore' : last ? 'buzzEnd' : 'toScores')) : '');
    };
    update();
    const me = met ? t('iniOut') : s.lucky.includes(s.you) ? t('iniLucky') : s.alive.includes(s.you) && !won ? t('iniSafe') : null;
    return {
      el: h('main.play.dare', clock(), circle(),
        h('div.happened', s.pairs.length === 1 ? said('h1.ask.near', t('iniMet', { a: nameOf(met0[0]), b: nameOf(met0[1]) }))
          : s.pairs.length ? h('ul.met', s.pairs.map((pair) => h('li', pair.map((id) => headOf(player(id)))))) : h('h1.ask.near', t('iniNone')),
          s.asleep.length ? said('p.tip', t('iniAsleep', { names: names(s.asleep) })) : null,
          s.over ? said('p.tip.big', won ? t(`iniLast${{ 0: '0', 1: '', 2: '2' }[s.alive.length]}`, { names: names(s.alive) }) : t('iniLong')) : h('p.tip', t('iniLeft', { n: s.alive.length })),
          me ? h('p.tip.mine2', me, ' ', s.lucky.includes(s.you) ? plus(2) : !met && s.alive.includes(s.you) ? plus(won ? 4 : 1) : null) : null),
        foot),
      update,
    };
  }

  // ---------- غمزة ----------

  /** The card shows itself only while a finger stays on it: a neighbour never gets the time to read it. */
  function secretCard(small, onseen) {
    const thief = state().role === 'thief';
    const inside = h('div.inner', art(window.ART.dressed(player(state().you).head, thief ? 'mask' : 0)),
      h('div', h('strong', t(thief ? 'gzThief' : 'gzHonest')), h('p', t(thief ? 'gzThiefTip' : 'gzHonestTip'))));
    const cover = h('div.outer', small ? null : sign('letter'), h('b', t('gzMyCard')), h('span', t('gzHold')));
    const el = h(`button.peek${small ? '.small' : ''}`, { type: 'button', 'aria-label': `${t('gzMyCard')}: ${t('gzHold')}` }, cover);
    const show = (on) => (e) => {
      if (on) { e.preventDefault(); onseen?.(); }
      el.classList.toggle('open', on);
      el.replaceChildren(on ? inside : cover);
    };
    el.addEventListener('pointerdown', show(true));
    for (const x of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) el.addEventListener(x, show(false));
    el.addEventListener('contextmenu', (e) => e.preventDefault()); // a long press opens no menu
    el.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') show(true)(e); });
    el.addEventListener('keyup', show(false));
    return el;
  }

  function cards() {
    const s = state();
    if (s.role === 'late') return lateScreen();
    const ok = h('button.main', { type: 'button', disabled: !drafts().looked, onclick: () => { tap(); drafts().sent = true; play({ do: 'seen' }); refresh(); } }, t('gzSeen'));
    const wait = waitList({ skip: () => drafts().sent });
    const card = secretCard(false, () => { drafts().looked = true; ok.disabled = false; });
    return {
      el: h('main.play.dare', clock(), h('p.tip.big', t('gzCover')), card,
        h('div.dock', wait.el), h('div.dock.stick', drafts().sent ? h('p.note', t('waitTip')) : ok)),
      update: wait.update,
    };
  }

  const newsText = (x) => (x.kind === 'robbed' ? t('gzNewsRobbed', { name: nameOf(x.id) })
    : x.kind === 'wrong' ? t('gzNewsWrong', { name: nameOf(x.id), who: nameOf(x.who) }) : t('gzNewsNoise', { name: nameOf(x.id) }));

  /** A silly noise, to look elsewhere. */
  let audio = null;
  function noise() {
    try {
      audio ??= new AudioContext();
      audio.resume();
      const kinds = [[[311, 294, 0.28], [311, 233, 0.6]], [[620, 980, 0.16], [980, 480, 0.42]], [[180, 900, 0.3], [900, 140, 0.5]], [[740, 740, 0.12], [1109, 1109, 0.12], [740, 740, 0.12], [1109, 1109, 0.3]]];
      let at = audio.currentTime;
      for (const [from, to, length] of kinds[Math.floor(Math.random() * kinds.length)]) {
        const o = audio.createOscillator();
        const g = audio.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(from, at);
        o.frequency.exponentialRampToValueAtTime(to, at + length);
        g.gain.setValueAtTime(0.5, at);
        g.gain.exponentialRampToValueAtTime(0.001, at + length);
        o.connect(g).connect(audio.destination);
        o.start(at);
        o.stop(at + length);
        at += length;
      }
    } catch { /* no sound is fine */ }
  }

  function heist() {
    const s = state();
    if (s.role === 'late') return lateScreen();
    const thief = s.role === 'thief';
    const crowd = lively(`ul.pockets${state().gang.length > 8 ? '.many2' : ''}`, () => [state().robbed, state().out, state().gang], () => {
      const { gang, robbed, out } = state();
      return gang.map((id) => h(`li${robbed.includes(id) ? '.robbed' : out.includes(id) ? '.gone' : ''}`, headOf(player(id)), said('small', nameOf(id))));
    });
    const rest = lively('p.label', () => state().left, () => h('span', t('gzLeft', { n: state().left })));
    const news = lively('p.newsline', () => state().news.at(-1)?.n, () => {
      const last = state().news.at(-1);
      return last ? said('span', newsText(last)) : null;
    });
    // A new robbery or a new mistake is felt in every pocket, and heard by nobody.
    const parts = [crowd, rest, news, { update() {
      const last = state().news.at(-1);
      if (last && drafts().n !== last.n) { if (drafts().n !== undefined && last.kind !== 'noise') navigator.vibrate?.(60); }
      drafts().n = last?.n ?? 0;
    } }];
    const page = (...kids) => ({ el: h('main.play.dare', clock(), news.el, rest.el, crowd.el, ...kids), update: () => parts.forEach((p) => p.update()) });
    parts.at(-1).update();

    if (s.mine === 'hushed') {
      return page(h('div.stage.idle', h('h1.ask', t('gzHush')), h('p.tip', t('gzHushTip'))),
        h('div.dock.stick', h('button.second', { type: 'button', onclick: () => play({ do: 'undo' }) }, t('gzUndo'))));
    }
    if (s.mine !== 'in') {
      const robbed = s.mine === 'robbed';
      return page(h('div.stage.idle', h('h1.ask', t(robbed ? 'gzEmpty' : 'gzOut')), h('p.tip', t(robbed ? 'gzEmptyTip' : 'gzOutTip'))),
        h('div.dock.stick', h('button.main', {
          type: 'button',
          onclick: (e) => {
            const b = e.currentTarget;
            if (b.disabled) return;
            tap();
            play({ do: 'noise' });
            if (!state().tv) noise(); // otherwise the big screen does it
            b.disabled = true;
            setTimeout(() => { b.disabled = false; }, 6000);
          },
        }, t('gzNoise'))));
    }
    if (drafts().accusing) {
      // Those who were robbed, or who accused somebody, are surely not the thief.
      if ([...s.robbed, ...s.out].includes(drafts().who)) drafts().who = undefined;
      const list = faces(s.gang.filter((id) => id !== s.you && !s.robbed.includes(id) && !s.out.includes(id) && !s.players.find((p) => p.id === id)?.left), () => drafts().who, (id) => { drafts().who = id; check(); });
      const ok = h('button.main', { type: 'button', onclick: () => {
        const id = drafts().who;
        Object.assign(drafts(), { accusing: false, who: undefined });
        if (thief) toast(t('gzBluff')); else play({ do: 'accuse', id });
        refresh();
      } });
      const check = () => { ok.disabled = !drafts().who; ok.textContent = ok.disabled ? t('gzAccuseWho') : t('gzSure', { name: nameOf(drafts().who) }); };
      check();
      return {
        el: h('main.play.dare', clock(), h('div', h('h1.ask.near', t('gzAccuseWho')), h('p.tip', t('gzRisk'))), list.el,
          h('div.dock.stick', ok, h('button.plain', { type: 'button', onclick: () => { drafts().accusing = false; refresh(); } }, t('gzBack')))),
      };
    }
    // The thief has the very same buttons: pressing them is a good way to look honest.
    return page(h('p.tip.push', t('gzIn')), secretCard(true),
      h('div.dock.stick', h('button.main', { type: 'button', onclick: () => { tap(); if (thief) toast(t('gzBluff')); else play({ do: 'robbed' }); } }, t('gzRobbed')),
        h('button.second', { type: 'button', onclick: () => { drafts().accusing = true; refresh(); } }, t('gzAccuse'))));
  }

  function busted() {
    const s = state();
    const all = totals();
    const foot = h('div.dock.stick');
    const last = s.round >= s.rounds;
    const update = () => { all.update(); hostFoot(foot, t(last ? 'buzzEnd' : 'gzNext'), nextStep); };
    update();
    const line = s.why === 'caught' ? t('gzBy', { name: nameOf(s.by) }) : s.why === 'left' ? t('gzGone') : !s.robbed.length ? t('gzNone') : t(s.why === 'all' ? 'gzFree' : 'gzTime');
    return {
      el: h('main.play.dare', h('div.stage.idle', dressed(s.thief, 'mask', 'huge'), said('h1.ask', t('gzWas', { name: nameOf(s.thief) })), said('p.tip', line)),
        gainsOf(s.deltas), all.el, foot),
      update,
    };
  }

  // ---------- سرّ بنقطة ----------

  function whisper() {
    const s = state();
    if (s.role === 'late' || !s.secret) return lateScreen();
    const d = drafts();
    const card = h('div.wordcard.secret', h('p', t('nkAsk')), said('strong.long', word(s.secret)));
    if (s.named && !d.editing) {
      d.flush = null;
      const wait = waitList();
      return {
        el: h('main.play.dare', clock(), card, h('div.stage.idle', headOf(player(s.named), 'huge'), said('h1.ask', t('nkOk', { name: nameOf(s.named) }))),
          h('div.dock', wait.el, h('button.plain', { type: 'button', onclick: () => { d.editing = true; d.who = s.named; refresh(); } }, t('nkEdit')))),
        update: wait.update,
      };
    }
    const ok = h('button.main', { type: 'button', onclick: () => go() });
    const check = () => { ok.disabled = !d.who; ok.textContent = d.who ? t('nkOk', { name: nameOf(d.who) }) : t('nkPick'); };
    const go = () => {
      if (!d.who) return;
      d.editing = false;
      tap();
      play({ do: 'name', id: d.who });
      if (state().named === d.who) refresh();
    };
    d.flush = go;
    const list = faces(others().map((p) => p.id), () => d.who, (id) => { d.who = id; check(); });
    check();
    return {
      el: h('main.play.dare', clock(), card, h('p.tip', t('nkTip')), list.el,
        h('div.dock.stick', ok, s.swap && !s.named ? h('button.plain.slim', { type: 'button', onclick: () => play({ do: 'swap' }) }, t('nkSwap')) : null)),
    };
  }

  const answered = () => {
    const s = state();
    return h('div.answered', h('p', headOf(player(s.by)), said('span', t('nkSays', { name: nameOf(s.by) }))), h('div', headOf(player(s.who), 'huge'), said('h1', nameOf(s.who))));
  };

  function named() {
    const s = state();
    if (s.role === 'late') return lateScreen();
    const wait = waitList({ but: s.by, skip: () => s.role !== 'player' || state().vote !== null });
    const knows = s.role !== 'player';
    const options = s.options.map((w, i) => h(`button.n${i}${knows && i === s.truth ? '.real' : ''}`, {
      type: 'button', disabled: knows, onclick: () => { tap(); drafts().w = i; play({ do: 'guess', w: i }); paint(); },
    }, h('b', String(i + 1)), said('span', word(w))));
    const paint = () => options.forEach((b, i) => b.setAttribute('aria-pressed', String(!knows && (drafts().w ?? state().vote) === i)));
    paint();
    const [title, tip] = s.role === 'by' ? ['nkPoker', 'nkHonest'] : s.role === 'author' ? ['nkYours', 'nkYoursTip'] : [s.who === s.you ? 'nkYou' : 'nkWhich'];
    return {
      el: h('main.play.dare', clock(), answered(),
        h('div', h('h1.ask.near', t(title)), tip ? h('p.tip', t(tip)) : null),
        h(`div.picks${knows ? '.known' : ''}`, options), h('div.dock', wait.el)),
      update: () => { paint(); wait.update(); },
    };
  }

  function sell() {
    const s = state();
    if (s.role === 'late') return lateScreen();
    const knows = Boolean(s.secret);
    const target = s.who === s.you ? s.by : s.who;
    const scoreNow = () => player(s.you).score;
    const pay = h('button.main', { type: 'button', onclick: () => { tap(); play({ do: 'pay' }); } }, t('nkPay'), sign('coin'));
    const purse = lively('p.tip', scoreNow, () => (scoreNow() > 0 ? said('span', t('nkPayTo', { name: nameOf(target), n: scoreNow() })) : h('span', t('nkBroke'))));
    const who = lively('div.knowers', () => [state().right, state().bought], () => {
      const { right, bought } = state();
      const row = (label, ids, what) => (ids.length ? h('div', h('p.label', t(label)), h(`ul${ids.length > 5 ? '.many2' : ''}`, ids.map((id) => h('li', dressed(id, what), said('small', nameOf(id)))))) : null);
      return [row('nkWho', right, 'zip'), row('nkPaid', bought, 'zip'), right.length || bought.length ? null : h('p.tip', t('nkNobody'))];
    });
    const all = totals();
    const foot = h('div.dock.stick');
    const label = t(s.index >= s.total ? (s.round >= s.rounds ? 'buzzEnd' : 'toScores') : 'nkNext');
    const update = () => {
      purse.update(); who.update(); all.update();
      pay.disabled = scoreNow() <= 0;
      goFoot(foot, s.by, label);
    };
    update();
    const how = s.right.includes(s.you) ? 'nkFound' : s.bought.includes(s.you) ? 'nkBought' : null;
    return {
      el: h('main.play.dare', answered(),
        knows
          ? h('div.wordcard.secret', how ? h('p', t(how), ' ', how === 'nkFound' ? plus(2) : null) : h('p', t('nkAsk')), said('strong.long', word(s.secret)), h('p', t('nkShh')))
          : h('div.wordcard.covered', sign('letter'), h('strong', t('nkCovered')), h('p', t('nkWrong')), pay, purse.el),
        who.el, all.el, foot),
      update,
    };
  }

  // ---------- حلوة وحارّة ----------

  const beginning = (w) => said(`strong.long${word(w).length > 34 ? '.longer' : ''}`, `${word(w)} ...`);

  function faceToFace() {
    const s = state();
    if (s.role === 'late') return lateScreen();
    if (s.role === 'speaker') {
      const card = (kind, w) => h(`div.wordcard.${kind}`, sign(kind === 'sweet' ? 'rose' : 'hot'), h('p', t(kind === 'sweet' ? 'hwSweet' : 'hwHot')), beginning(w));
      return {
        el: h('main.play.dare', clock(), h('div.whose', headOf(player(s.target)), said('h1.ask.near', t('hwFace', { name: nameOf(s.target) }))),
          card('sweet', s.sweet), card('hot', s.hot),
          h('div.dock.stick', h('button.main', { type: 'button', onclick: () => { tap(); play({ do: 'said', both: true }); } }, t('hwBoth')),
            h('div.sidebyside', h('button.second', { type: 'button', onclick: () => play({ do: 'said', both: false }) }, t('hwOnly')),
              s.swap ? h('button.second', { type: 'button', onclick: () => play({ do: 'swap' }) }, t('hwSwap')) : null))),
      };
    }
    const mine = s.role === 'target';
    // The host can go on without somebody whose phone fell asleep.
    const foot = h('div.dock');
    const update = () => {
      foot.replaceChildren(amHost() ? h('button.plain', { type: 'button', onclick: () => send({ t: 'skip', step: state().step }) }, t('skip', { names: isolate(nameOf(s.speaker)) })) : '');
    };
    update();
    return {
      el: h('main.play.dare', clock(), h('div.stage.idle',
        h('div.duel', headOf(player(s.speaker), 'huge'), dressed(s.target, s.roses[s.target] ?? 0, 'huge')),
        said('h1.ask', mine ? t('hwHear', { name: nameOf(s.speaker) }) : t('hwWatch', { a: nameOf(s.speaker), b: nameOf(s.target) })),
        h('p.tip', t(mine ? 'hwHearTip' : 'hwWatchTip'))), foot),
      update,
    };
  }

  function admit() {
    const s = state();
    if (s.role === 'late') return lateScreen();
    const target = s.role === 'target';
    const name = nameOf(s.target);
    const card = h('div.wordcard.hot', sign('hot'), h('p', said('bdi', nameOf(s.speaker)), ':'), beginning(s.hot));
    const drop = (label) => [h('button.plain', { type: 'button', onclick: () => play({ do: 'drop' }) }, t(label)), h('p.hint', t('hwHurtTip'))];
    if (s.role === 'speaker') {
      return { el: h('main.play.dare', clock(), card, h('div.stage.idle', headOf(player(s.target), 'huge'), said('h1.ask', t('hwSaid', { name }))), h('div.dock', drop('hwTake'))) };
    }
    const now = () => drafts().yes ?? state().mine;
    const wait = waitList({ but: s.speaker, skip: () => now() !== null });
    const button = (yes) => h(`button.${yes ? 'aye' : 'nay'}`, { type: 'button', onclick: () => { tap(); drafts().yes = yes; play({ do: 'answer', yes }); paint(); } }, t(target ? (yes ? 'hwYes' : 'hwNo') : yes ? 'hwConf' : 'hwDeny'));
    const both = [button(true), button(false)];
    const paint = () => both.forEach((b, i) => b.setAttribute('aria-pressed', String(now() === (i === 0))));
    paint();
    return {
      el: h('main.play.dare', clock(), card, h('div', said('h1.ask.near', target ? t('hwTrue') : t('hwGuess', { name })), h('div.twochoices', both)),
        h('div.dock', wait.el, target ? drop('hwHurt') : null)),
      update: () => { paint(); wait.update(); },
    };
  }

  function rose() {
    const s = state();
    const all = totals();
    const foot = h('div.dock.stick');
    const label = t(s.index >= s.total ? 'buzzEnd' : 'hwNext');
    const update = () => { all.update(); goFoot(foot, s.speaker, label); };
    update();
    const name = nameOf(s.target);
    return {
      el: h('main.play.dare', h('div.stage.idle', dressed(s.target, s.roses[s.target] ?? 1, 'huge'),
        s.both ? h(`h1.stamp.${s.answer ? 'aye' : 'nay'}`, t(s.answer ? 'hwConf' : 'hwDeny')) : null,
        said(s.both ? 'p.tip' : 'h1.ask', t('hwRose', { name })),
        s.surprise ? h('p.tip', t('hwSurprise')) : s.flew ? h('p.tip', t('hwFlew')) : null),
      gainsOf(s.deltas), all.el, foot),
      update,
    };
  }

  return {
    screens: { heads: bowed, count: counting, look: looking, zap, cards, heist, busted, whisper, named, sell, face: faceToFace, admit, rose },
    /** Under the final ranking. */
    last() {
      const s = state();
      return s.pick === 'nokta' && s.buried ? h('p.tip', t('nkBuried', { n: s.buried })) : null;
    },
    ground() {
      const s = state();
      if (s.phase === 'heads' || s.phase === 'count') return s.role === 'guard' ? 'sky' : 'ink';
      if (s.phase === 'look') return 'orange';
      if (s.phase === 'zap') return 'blue';
      if (s.phase === 'busted') return s.by ? 'leaf' : 'pink';
      if (s.pick === 'ghamza') return 'plum';
      if (s.phase === 'whisper') return 'ink';
      if (s.phase === 'named') return s.role === 'player' ? 'sky' : 'ink';
      if (s.phase === 'sell') return s.secret ? 'leaf' : 'orange';
      if (s.phase === 'rose') return 'pink';
      return s.phase === 'admit' ? 'white' : s.role === 'speaker' ? 'white' : 'pink';
    },
    /** What makes these screens change; the rest is refreshed in place, never under a finger. */
    key() {
      const s = state();
      if (!ALL.includes(s.phase)) return '';
      const d = drafts();
      const people = s.players.filter((p) => p.playing && !p.left).map((p) => p.id);
      const parts = {
        heads: [s.role, s.alive], count: [s.role, s.mine], look: [s.role, s.mine], zap: [s.over],
        cards: [s.role, d.sent], heist: [s.role, s.mine, d.accusing, d.accusing && [s.gang, s.robbed, s.out]], busted: [],
        whisper: [s.secret, s.named, s.swap, d.editing, people], named: [s.role], sell: [s.secret, s.bought?.includes(s.you)],
        face: [s.role, s.sweet, s.hot, s.swap, s.host], admit: [s.role], rose: [],
      }[s.phase];
      return JSON.stringify([s.pick, getLang(), parts]);
    },
  };
}
