// The phone screens of the games where everybody knows except one: turn your back, search, and
// the secret comes out. The phone of the seeker never has the secret before that: see games/except.js.
import { t, isolate, getLang } from './i18n.js';
import { h, said, headOf, plus, word } from './ui.js';

const PHASES = ['back', 'hunt', 'caught'];

export function exceptScreens(app) {
  const { state, drafts, left, send, player, amHost, clock, lateScreen, cardOf, refresh } = app;
  const play = (what) => send({ t: 'play', step: state().step, ...what });
  const nameOf = (id) => player(id).name;
  const mine = () => state().role === 'seeker';
  const helpers = () => state().players.filter((p) => p.playing && !p.left && p.id !== state().seeker);

  // What was typed or picked goes just before the time runs out: nobody loses it for a tap.
  setInterval(() => {
    if (state()?.phase !== 'hunt' || left() === null || left() > 0 || drafts().rushed) return;
    drafts().rushed = true;
    drafts().flush?.();
  }, 150);

  // ---------- pieces ----------

  /** A place whose content follows the news, and only changes when it has to. */
  function lively(spec, what, draw) {
    const el = h(spec);
    let last;
    const update = () => {
      const now = JSON.stringify([what(), getLang()]);
      if (now === last) return;
      last = now;
      el.replaceChildren(...[draw()].flat().filter(Boolean));
      el.hidden = !el.childNodes.length;
    };
    update();
    return { el, update };
  }

  /** What the others have said so far, and who is still thinking. */
  function hints({ waiting = false } = {}) {
    return lively('ul.hints', () => [state().hints, waiting && helpers().map((p) => [p.id, p.done, p.head])], () => {
      const all = state().hints.map((x) => h(`li${x.ask ? '.asked' : ''}`, headOf(player(x.by)),
        h('span', x.ask ? h('small', word(x.ask)) : null, said('b', x.text))));
      return [...all, ...(waiting ? helpers().filter((p) => !p.done).map((p) => h('li.wait', { 'aria-label': nameOf(p.id) }, headOf(p))) : [])];
    });
  }

  const box = (id, more) => h('input', { id, name: id, autocomplete: 'off', dir: 'auto', enterkeyhint: 'send', ...more });
  const triesLeft = () => h('p.hint', t(state().tries ? 'lastTry' : 'twoTries'));

  /** Giving up takes two taps. */
  function giveUp() {
    const b = h('button.plain.slim', {
      type: 'button',
      onclick: () => { if (b.dataset.sure) play({ do: 'give' }); else { b.dataset.sure = 1; b.textContent = t('giveSure'); } },
    }, t('giveUp'));
    return b;
  }

  // ---------- turn your back ----------

  function back() {
    const s = state();
    const p = player(s.seeker);
    const card = cardOf(s.seeker, 'kar', 'barred');
    if (mine()) {
      return {
        el: h('main.play', h('div.stage.idle', headOf(p, 'huge'), h('h1.ask', t('youSeek')), card, h('p.tip', t(`do_${s.pick}`)), h('p.tip.turn', t(s.tv ? 'do_wraya_tv' : 'backNoTv'))),
          h('div.dock.stick', h('button.main', { type: 'button', onclick: () => play({ do: 'go' }) }, t('go')))),
      };
    }
    return {
      el: h('main.play', h('div.stage.idle', headOf(p, 'huge'), said('h1.ask', t('seekerIs', { name: p.name })), card, h('p.tip', t(`mate_${s.pick}`)), h('p.tip.turn', t('dontTell', { name: p.name }))),
        h('div.dock', s.toGo ? h('p.tally', t('toGo', { n: s.toGo })) : null,
          amHost() ? h('button.plain', { type: 'button', onclick: () => send({ t: 'skip', step: s.step }) }, t('skip', { names: p.name })) : null)),
    };
  }

  // ---------- the hunt ----------

  function hunt() {
    const s = state();
    if (s.role === 'late') return lateScreen();
    const screen = { aki: [searchThing, describe], ashra: [searchNumber, describe], sistam: [searchRule, follow] }[s.pick][mine() ? 0 : 1]();
    return { el: h('main.play.hunt', clock(), screen.el), update: () => screen.updates?.forEach((x) => x.update()) };
  }

  /** Said on both sides of the table: what went wrong. */
  const missed = () => {
    const last = state().guesses.at(-1);
    if (!last) return null;
    if (last.number) return h('p.news.horn', { role: 'status' }, t(last.more ? 'moreThan' : 'lessThan', { n: last.number }));
    return h('p.news.horn', { role: 'status' }, last.text ? t('notIt', { w: last.text }) : t('notRule'));
  };

  function searchThing() {
    const d = drafts();
    const list = hints();
    const none = lively('p.tip', () => state().hints.length > 0, () => (state().hints.length ? null : t('stillThinking')));
    const input = box('guess', { maxlength: '28', 'aria-label': t('whatThing'), placeholder: t('whatThing'), oninput: () => { d.guess = input.value; ok.disabled = !input.value.trim(); } });
    input.value = d.guess ?? '';
    const ok = h('button.main', { type: 'submit', disabled: !input.value.trim() }, t('itIs'));
    const go = () => {
      if (!input.value.trim()) return;
      play({ do: 'guess', text: input.value });
      d.guess = '';
      input.value = '';
      ok.disabled = true;
    };
    d.flush = go;
    return {
      el: [h('p.by', t(state().tv ? 'backToTv' : 'akiSeek')), missed(), h('div.found', none.el, list.el),
        h('form.dock.stick', { onsubmit: (e) => { e.preventDefault(); go(); } }, input, triesLeft(), ok, giveUp())],
      updates: [list, none],
    };
  }

  function searchNumber() {
    const d = drafts();
    const s = state();
    const list = hints();
    const none = lively('p.tip', () => state().hints.length > 0, () => (state().hints.length ? null : t('stillThinking')));
    const gone = (n) => s.guesses.some((g) => g.number === n || (g.more ? n < g.number : n > g.number));
    const buttons = Array.from({ length: 10 }, (_, i) => h('button', { type: 'button', disabled: gone(i + 1), onclick: () => { d.number = i + 1; paint(); } }, String(i + 1)));
    const go = () => { if (d.number && !gone(d.number)) play({ do: 'guess', number: d.number }); d.number = undefined; };
    const ok = h('button.main', { type: 'button', onclick: go });
    const paint = () => {
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(d.number === i + 1)));
      ok.disabled = !d.number;
      ok.textContent = d.number ? t('itIsN', { n: d.number }) : t('whatNumber');
    };
    paint();
    d.flush = go;
    return {
      el: [h('p.by', t(s.tv ? 'backToTv' : 'ashraSeek')), missed(), h('div.found', none.el, list.el),
        h('div.dock.stick', h('div.numbers.ten', buttons), triesLeft(), ok, giveUp())],
      updates: [list, none],
    };
  }

  /** What the last thing sent was refused for. */
  const refusal = () => lively('p.error', () => state().refused, () => {
    const { why, text } = state().refused ?? {};
    return why ? t(`no_${why}`, { w: text }) : null;
  });

  /** For the others: the thing to describe, or the number to find something for. */
  function describe() {
    const s = state();
    const d = drafts();
    const number = s.pick === 'ashra';
    const given = s.hints.filter((x) => x.by === s.you).length;
    const can = given < s.may;
    if (given !== (d.given ?? 0)) d.hint = ''; // it has arrived
    d.given = given;
    const list = hints({ waiting: true });
    const no = refusal();
    // An answer that was nearly right: the others can say so.
    const news = lively('div.verdictbox', () => state().guesses, () => [
      missed(),
      !number && state().guesses.length ? h('button.plain.slim', { type: 'button', onclick: () => play({ do: 'accept', n: state().guesses.length }) }, t('acceptIt')) : null,
    ]);
    const head = number
      ? h('div.wordcard.secret', h('p', t('numberIs')), h('strong.num', String(s.secret), h('small', '/10')))
      : h('div.wordcard.secret', h('p', t('thingIs')), said('strong', word(s.secret)));
    const quiet = said('p.tip', t('dontTell', { name: nameOf(s.seeker) }));
    if (!can) {
      return { el: [head, quiet, news.el, h('p.note', t('kept')), list.el], updates: [news, list] };
    }
    const input = box('hint', {
      maxlength: String(s.max), placeholder: t(`${s.pick}Ex`), 'aria-label': t(`${s.pick}Say`),
      oninput: () => { d.hint = input.value; ok.disabled = !input.value.trim(); },
    });
    input.value = d.hint ?? '';
    const ok = h('button.main', { type: 'submit', disabled: !input.value.trim() }, t(`${s.pick}Say`));
    const go = () => {
      if (!input.value.trim()) return;
      play({ do: 'say', text: input.value });
    };
    return {
      el: [head, news.el,
        number ? h('div.topic', h('p.tip', t('ashraTip', { n: s.secret })), said('h1.ask.near', word(s.ask))) : h('p.tip', t('akiTip')),
        h('form.dock', { onsubmit: (e) => { e.preventDefault(); go(); } }, no.el, input, ok,
          number && s.canSwap ? h('button.plain.slim', { type: 'button', onclick: () => { d.hint = ''; play({ do: 'swap' }); } }, t('swapAsk')) : null),
        list.el, quiet],
      updates: [no, news, list],
    };
  }

  // ---------- the rule ----------

  const slipNews = () => lively('div.verdictbox', () => state().slip, () => {
    const { slip } = state();
    return slip ? h('p.news.horn', { role: 'status' }, headOf(player(slip.by)), said('span', t('slipOf', { name: nameOf(slip.by) }))) : null;
  });

  function searchRule() {
    const s = state();
    const d = drafts();
    if (s.judging) {
      return {
        el: [h('div.stage.idle', headOf(player(s.you), 'huge'), h('h1.ask', t('sayIt')), h('p.tip', t('sayTip'))),
          h('div.dock.stick', h('button.second', { type: 'button', onclick: () => play({ do: 'lower' }) }, t('lower')))],
      };
    }
    const people = helpers();
    d.q ??= 0;
    const who = people[d.q % people.length];
    const slips = slipNews();
    const ask = h('div.suggest', h('p', who ? headOf(who) : null, said('span', t('askWho', { name: who?.name ?? '' }))),
      h('strong', word(s.asks[d.q % s.asks.length])),
      h('button.second.small', { type: 'button', onclick: () => { d.q++; refresh(); } }, t('otherAsk')));
    if (!s.choices) {
      return {
        el: [h('p.by', t(s.tv ? 'backToTv' : 'sistamSeek')), ask, h('p.hint', t('askAny')), slips.el,
          h('div.dock.stick', h('button.main', { type: 'button', onclick: () => play({ do: 'raise' }) }, t('raise')),
            h('button.plain.slim', { type: 'button', onclick: () => play({ do: 'show' }) }, t('showFour')))],
        updates: [slips],
      };
    }
    const go = () => { if (d.w !== undefined) play({ do: 'pick', w: d.w }); };
    d.flush = go;
    const buttons = s.choices.map((x, w) => h(`button.n${w}`, { type: 'button', onclick: () => { d.w = w; paint(); } }, h('b', String(w + 1)), said('span', word(x))));
    const ok = h('button.main', { type: 'button', onclick: go }, t('itIs'));
    const paint = () => { buttons.forEach((b, w) => b.setAttribute('aria-pressed', String(d.w === w))); ok.disabled = d.w === undefined; };
    paint();
    return { el: [h('p.tip', t('pickFour')), h('div.picks', buttons), ask, slips.el, h('div.dock.stick', ok, giveUp())], updates: [slips] };
  }

  /** The others answer out loud, and tap on whoever forgets the rule. */
  function follow() {
    const s = state();
    const rule = h('div.wordcard.secret.rule', h('p', t('ruleIs')), said('strong', word(s.secret)),
      s.secret.ex ? h('p.example', t('ruleEx'), ' ', said('b', word(s.secret.ex))) : null);
    if (s.judging) {
      return {
        el: [rule, h('div.stage.idle', headOf(player(s.seeker), 'huge'), h('h1.ask', t('judgeAsk')), h('p.tip', t('judgeTip'))),
          h('div.dock.stick', h('button.main', { type: 'button', onclick: () => play({ do: 'judge', ok: true }) }, t('itIs')),
            h('button.second', { type: 'button', onclick: () => play({ do: 'judge', ok: false }) }, t('judgeNo')))],
      };
    }
    const slips = slipNews();
    const faces = helpers().map((p) => ({
      id: p.id, n: h('b.num'), el: h('button', { type: 'button', onclick: () => { navigator.vibrate?.(15); play({ do: 'slip', id: p.id }); } }, headOf(p), said('small', p.name)),
    }));
    for (const f of faces) f.el.append(f.n);
    const count = { update: () => { for (const f of faces) { f.n.textContent = state().slips[f.id] ?? ''; f.n.hidden = !state().slips[f.id]; } } };
    count.update();
    return {
      el: [rule, h('p.tip', t(s.choosing ? 'choosing' : 'followTip')), slips.el,
        h('div.dock', h('p.label', t('whoSlipped')), h('div.faces.slips', faces.map((f) => f.el))), said('p.tip', t('dontTell', { name: nameOf(s.seeker) }))],
      updates: [slips, count],
    };
  }

  // ---------- the secret is out ----------

  function caught() {
    const s = state();
    const name = nameOf(s.seeker);
    const total = Object.entries(s.gains).filter(([, n]) => n);
    const close = !s.found && s.pick === 'ashra' && (s.gains[s.seeker] ?? 0) > 0;
    const secret = s.pick === 'ashra' ? h('strong.num', String(s.secret), h('small', '/10')) : said('strong', word(s.secret));
    const tried = s.guesses.filter((g) => g.text || g.number || g.w).map((g) => isolate(g.text ?? g.number ?? word(g.w)));
    const list = s.hints ? hints() : null;
    const canGo = mine() || amHost();
    const crown = mine()
      ? h('div.crowning', h('p.label', t('crownAsk')), h('div.faces.slips', helpers().map((p) => h('button', {
        type: 'button', 'aria-pressed': String(s.crown === p.id), onclick: () => { navigator.vibrate?.(15); play({ do: 'crown', id: p.id }); },
      }, headOf(p), said('small', p.name)))))
      : h('p.tip', s.crown ? t('crownTo', { name: nameOf(s.crown) }) : t('crownWait', { name }));
    return {
      el: h('main.play.caught',
        h('div.whose', headOf(player(s.seeker)), said('h1.ask.near', t(s.found ? 'bravo' : close ? 'soClose' : 'escaped', { name }))),
        h('div.wordcard.secret', h('p', t('secretWas')), secret),
        !s.found && tried.length ? said('p.tip', t('tried', { w: tried.join(t('and')) })) : null,
        s.pick === 'aki' && !s.found && s.guesses.length && s.role === 'helper'
          ? h('button.plain.slim', { type: 'button', onclick: () => play({ do: 'accept', n: s.guesses.length }) }, t('acceptIt')) : null,
        total.length ? h('ul.gains', total.sort((a, b) => b[1] - a[1]).map(([id, n]) => h(`li${id === s.you ? '.me' : ''}`, headOf(player(id)), plus(n)))) : null,
        crown, list?.el,
        h('div.dock.stick', canGo
          ? h(`button.${s.crown || !helpers().length ? 'main' : 'second'}`, { type: 'button', onclick: () => play({ do: 'go' }) }, t(s.crown ? 'next' : 'noCrown'))
          : h('p.note', t('waitHost', { name: player(s.seeker).left ? nameOf(s.host) : name })))),
    };
  }

  return {
    screens: { back, hunt, caught },
    ground() {
      const s = state();
      if (s.phase === 'caught') return s.found ? 'leaf' : 'pink';
      return s.phase === 'back' ? 'sun' : s.judging ? 'ink' : mine() ? 'white' : 'sky';
    },
    /** What makes these screens change; the rest is refreshed in place, never under a finger. */
    key() {
      const s = state();
      if (!PHASES.includes(s.phase)) return '';
      const d = drafts();
      const mates = helpers().map((p) => [p.id, p.name, p.head]);
      const parts = s.phase === 'back' ? [s.seeker, s.host, s.toGo]
        : s.phase === 'caught' ? [s.found, s.crown, s.gains, s.hints, s.host, mates]
          : [s.role, s.judging, s.choosing, s.role === 'seeker' ? [s.tries, d.q] : [s.ask, s.canSwap, s.hints?.filter((x) => x.by === s.you).length, s.hints && s.hints.filter((x) => x.by === s.you).length < s.may],
            s.pick === 'sistam' && mates];
      return JSON.stringify([s.pick, s.tv, getLang(), parts]);
    },
  };
}
