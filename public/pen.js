// The phone screens of the games of the pen: write, vote, unveil, and the plates of
// "like everybody". What each phone may know was already decided by the server: see games/pen.js.
import { t, isolate, getLang } from './i18n.js';
import { h, said, headOf, plus, word, hostArt } from './ui.js';

const PHASES = ['write', 'vote', 'unveil', 'plates'];
// Each game has its colours; a vote is always on a plain ground, with coloured numbers.
const GROUNDS = {
  jadda: { write: 'leaf', unveil: 'leaf' },
  nas: { write: 'sun', plates: 'white' },
  chkoun: { write: 'orange', vote: 'white', unveil: 'orange' },
  kethba: { write: 'pink', unveil: 'pink' },
};
const LONG = 40; // letters: beyond, the box to write in has two lines

export function penScreens(app) {
  const { state, drafts, left, send, player, amHost, hostFoot, nextStep, clock, waitList, lateScreen, cardOf, refresh, calm } = app;
  const play = (what) => send({ t: 'play', step: state().step, ...what });
  const nameOf = (id) => player(id).name;
  const names = (ids) => ids.map((id) => isolate(nameOf(id))).join(t('and'));

  // What was typed or picked is sent just before the time runs out: nobody loses it for a tap.
  setInterval(() => {
    if (!['write', 'vote'].includes(state()?.phase) || left() === null || left() > 0 || drafts().rushed) return;
    drafts().rushed = true;
    drafts().flush?.();
  }, 150);

  // ---------- write ----------

  function box(id, { max, value = '', placeholder, label, oninput }) {
    const long = max > LONG;
    const el = h(long ? 'textarea' : 'input', {
      id, name: id, maxlength: String(max), autocomplete: 'off', dir: 'auto', enterkeyhint: 'send', placeholder, 'aria-label': label, oninput,
      onkeydown: (e) => { if (long && e.key === 'Enter') { e.preventDefault(); el.form.requestSubmit(); } },
    });
    if (long) el.rows = 2;
    el.value = value;
    return el;
  }

  /** What was sent, and who is still writing. */
  function sent(...what) {
    const wait = waitList();
    return {
      el: h('main.play', clock(), h('div.stage', what),
        h('div.dock', h('p.note', t('waitTip')), wait.el,
          h('button.plain', { type: 'button', onclick: () => { drafts().editing = true; refresh(); } }, t('edit')))),
      update: wait.update,
    };
  }

  const question = () => {
    const { pick, ask } = state();
    return pick === 'jadda' ? t('jaddaAsk', { w: word(ask) }) : word(ask);
  };

  function write() {
    const s = state();
    if (!s.sheet) return lateScreen();
    if (s.pick === 'kethba') return writeThree();
    const d = drafts();
    const { text, hit, max } = s.sheet;
    if (text && !d.editing) {
      d.flush = null;
      return sent(said('p.by', question()), said('p.clue', text));
    }

    const one = cardOf(s.you, 'kelma');
    const fits = () => Boolean(input.value.trim()) && !(one && /\s/.test(input.value.trim()));
    const input = box('sheet', {
      max, value: d.text ?? text, placeholder: t(`${s.pick}Ex`), label: t('answer'),
      oninput: () => { d.text = input.value; ok.disabled = !fits(); },
    });
    const ok = h('button.main', { type: 'submit', disabled: !fits() }, t(s.pick === 'nas' ? 'nasSend' : 'send'));
    const told = h('p.error', { role: 'alert' }, hit ? t('hit') : '');
    const go = () => {
      if (!fits()) return;
      d.editing = false;
      play({ do: 'write', text: input.value });
      told.textContent = '';
      input.blur();
      if (state().sheet.text) refresh(); // the same text again: nothing will come back changed
    };
    d.flush = go;
    return {
      el: h('main.play', clock(),
        h('div.stage.asking', s.pick === 'nas' ? h('p.tip', t('nasSub')) : null, said('h1.ask', question()), s.pick === 'nas' ? null : h('p.tip', t(`${s.pick}Tip`))),
        h('form.dock', { onsubmit: (e) => { e.preventDefault(); go(); } }, one, told, input, ok)),
      // The truth, found again: say it again.
      update() { if (state().sheet?.hit && !told.textContent) told.textContent = t('hit'); },
    };
  }

  /** Three things about oneself: the first box is the true one. */
  function writeThree() {
    const s = state();
    const d = drafts();
    const { texts, ideas, max } = s.sheet;
    if (texts && !d.editing) {
      d.flush = null;
      return sent(h('ul.three', texts.map((x, i) => h(`li${i ? '' : '.true'}`, h('b', t(i ? 'lieNo' : 'isTrue', { n: i })), said('span', x)))));
    }
    d.three ??= [...(texts ?? ['', '', ''])];
    const bare = (x) => x.trim().toLowerCase();
    const full = () => d.three.every((x) => bare(x));
    const fits = () => full() && new Set(d.three.map(bare)).size === 3;
    const boxes = d.three.map((value, i) => box(`three${i}`, {
      max, value, placeholder: t(i ? 'lieEx' : 'trueEx'), label: t(i ? 'lieNo' : 'isTrue', { n: i }),
      oninput: (e) => { d.three[i] = e.target.value; check(); },
    }));
    const ok = h('button.main', { type: 'submit' }, t('send'));
    const told = h('p.error', { role: 'alert' });
    const check = () => { ok.disabled = !fits(); told.textContent = full() && !fits() ? t('threeOthers') : ''; };
    check();
    const go = () => {
      if (!fits()) return;
      d.editing = false;
      play({ do: 'write', texts: d.three });
      if (state().sheet.texts) refresh();
    };
    d.flush = go;
    return {
      el: h('main.play', clock(), h('div', h('h1.ask.near', t('kethbaAsk')), h('p.tip', t('kethbaTip'))),
        h('form.threeform', { onsubmit: (e) => { e.preventDefault(); go(); } },
          boxes.map((x, i) => h(`div${i ? '' : '.true'}`, h('label', { for: x.id }, t(i ? 'lieNo' : 'isTrue', { n: i })), x)),
          ideas.length ? h('div.ideas', h('p', t('ideasAre')), h('ul', ideas.map((x) => said('li', word(x))))) : null,
          told, h('div.dock.stick', ok))),
    };
  }

  // ---------- vote for one of the numbers ----------

  /** Big numbers when the TV shows the texts, otherwise the texts themselves. */
  function numbers(texts, { own = -1, onpick }) {
    const d = drafts();
    const tiles = state().tv && !d.read;
    const buttons = texts.map((text, w) => h(`button.n${w % 4}`, {
      type: 'button', disabled: w === own, 'aria-label': `${w + 1}: ${text}`, onclick: () => { d.w = w; paint(); onpick(); },
    }, tiles ? (w === own ? h('small', t('yours')) : h('b', String(w + 1)))
      : [h('b', String(w + 1)), h('span', said('span', text), w === own ? h('small', t('yours')) : null)]));
    const paint = () => buttons.forEach((b, w) => b.setAttribute('aria-pressed', String(d.w === w)));
    paint();
    return h(tiles ? `div.tiles${texts.length > 6 ? '.many3' : ''}` : 'div.picks', buttons);
  }

  function voteOne({ title, tip, texts, own }) {
    const d = drafts();
    const { vote } = state().ballot;
    if (vote !== null && !d.editing) {
      d.flush = null;
      const wait = waitList({ but: state().laid.teller });
      return {
        el: h('main.play', clock(),
          h('div.stage', h('p.by', t('votedFor', { n: vote + 1 })), said('p.clue', texts[vote])),
          h('div.dock', h('p.note', t('waitTip')), wait.el,
            h('button.plain', { type: 'button', onclick: () => { d.editing = true; d.w = vote; refresh(); } }, t('changeVote')))),
        update: wait.update,
      };
    }
    const go = () => {
      if (d.w === undefined) return;
      d.editing = false;
      play({ do: 'vote', w: d.w });
      navigator.vibrate?.(15);
      if (vote === d.w) refresh();
    };
    d.flush = go;
    const ok = h('button.main', { type: 'button', onclick: go });
    const check = () => { ok.disabled = d.w === undefined; ok.textContent = ok.disabled ? t('pickNo') : t('confirm', { n: d.w + 1 }); };
    check();
    const { tv } = state();
    return {
      el: h('main.play.voting', clock(), h('div', title, tip),
        numbers(texts, { own, onpick: check }),
        h('div.dock.stick', ok, tv ? h('button.plain.slim', { type: 'button', onclick: () => { d.read = !d.read; refresh(); } }, t(d.read ? 'readUp' : 'readHere')) : null)),
    };
  }

  function vote() {
    const s = state();
    if (!s.ballot) return lateScreen();
    if (s.pick === 'chkoun') return voteFaces();
    if (s.pick === 'jadda') {
      if (s.ballot.knows) {
        const wait = waitList({ but: s.you });
        return { el: h('main.play', clock(), h('div.stage.idle', hostArt(), h('h1.ask', t('youKnow')), said('p.tip', question())), h('div.dock', wait.el)), update: wait.update };
      }
      return voteOne({
        title: h('h1.ask.near', s.tv && !drafts().read ? t('whichTrue') : question()),
        tip: h('p.tip', t(s.tv && !drafts().read ? 'meaningsUp' : 'whichTrue')), texts: s.laid.texts, own: s.ballot.own,
      });
    }
    const { teller, texts } = s.laid;
    if (teller === s.you) {
      const wait = waitList({ but: s.you });
      return {
        el: h('main.play.poker', clock(), h('div.mid', h('p.by', t('youTell')), h('p.tip', t('pokerTip'))),
          h('ol.told', texts.map((x, w) => h(`li${w === s.ballot.truth ? '.true' : ''}`, h('b', String(w + 1)), h('span', said('span', x), w === s.ballot.truth ? h('small', t('onlyYou')) : null)))),
          h('div.dock', wait.el)),
        update: wait.update,
      };
    }
    return voteOne({
      title: h('div.whose', headOf(player(teller)), said('h1.ask.near', t('tellerSays', { name: nameOf(teller) }))),
      tip: h('p.tip', t('tellerTip')), texts,
    });
  }

  // ---------- a head for each answer ----------

  function voteFaces() {
    const s = state();
    const d = drafts();
    const { texts, people } = s.laid;
    const { own } = s.ballot;
    d.picks ??= { ...s.ballot.picks };
    if (s.ballot.lock && !d.editing) {
      d.flush = null;
      const wait = waitList();
      return {
        el: h('main.play', clock(), h('div.stage.idle', hostArt(), h('h1.ask', t('waiting')), h('p.tip', t('waitTip'))),
          h('div.dock', wait.el, h('button.plain', { type: 'button', onclick: () => { d.editing = true; refresh(); } }, t('changeFaces')))),
        update: wait.update,
      };
    }
    const free = texts.map((_, w) => w).filter((w) => w !== own);
    const holder = (id) => free.find((w) => d.picks[w] === id);
    const empty = () => free.filter((w) => !d.picks[w]);
    d.w ??= empty()[0] ?? free[0];

    const rows = texts.map((text, w) => h(`button${w === own ? '.own' : ''}`, {
      type: 'button', disabled: w === own, onclick: () => { d.w = w; paint(); },
    }, said('span', text), h('span.slot')));
    const faces = people.filter((id) => id !== s.you).map((id) => ({
      id, el: h('button', { type: 'button', 'aria-label': nameOf(id), onclick: () => choose(id) }, headOf(player(id)), said('small', nameOf(id))),
    }));
    const ok = h('button.main', { type: 'button', onclick: () => tell(true) });
    const tell = (lock) => {
      if (lock) { d.editing = false; navigator.vibrate?.(15); }
      play({ do: 'vote', picks: d.picks, lock });
      if (lock && s.ballot.lock) refresh();
    };
    /** A person lives behind one answer only: chosen again, they move. */
    function choose(id) {
      const before = holder(id);
      if (before !== undefined) delete d.picks[before];
      if (before !== d.w) d.picks[d.w] = id;
      const at = free.indexOf(d.w);
      if (d.picks[d.w]) d.w = [...free.slice(at), ...free.slice(0, at)].find((w) => !d.picks[w]) ?? d.w;
      tell(false);
      paint();
      rows[d.w].scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
    }
    function paint() {
      rows.forEach((el, w) => {
        el.setAttribute('aria-pressed', String(d.w === w));
        el.lastChild.replaceChildren(w === own ? headOf(player(s.you)) : d.picks[w] ? headOf(player(d.picks[w])) : '؟');
        if (w !== own) el.setAttribute('aria-label', `${texts[w]}: ${d.picks[w] ? nameOf(d.picks[w]) : '?'}`);
      });
      for (const f of faces) f.el.classList.toggle('used', holder(f.id) !== undefined);
      const n = empty().length;
      ok.disabled = n === free.length;
      ok.textContent = n && !ok.disabled ? t('lockLess', { n }) : t('lock');
    }
    paint();
    d.flush = null; // each head is sent as soon as it is placed
    return {
      el: h('main.play.facing', clock(), h('div', said('h1.ask.near', question()), h('p.tip', t('faceTip'))),
        h('div.wholist', rows), h('div.dock.stick', h('div.faces', faces.map((f) => f.el)), ok)),
    };
  }

  // ---------- one by one ----------

  /** The TV tells it first: the phone must not say it before. */
  function up(ms) {
    const d = drafts();
    const { step } = state();
    d.wait ??= setTimeout(() => {
      if (state()?.step !== step) return;
      d.seen = true;
      refresh();
    }, ms);
    return { el: h('main.play', h('div.late.up', hostArt(), h('h1', t('lookUp')), h('p', t('lookUpPen')))) };
  }

  const heads = (ids, cls = 'pals') => h(`span.${cls}`, ids.map((id) => headOf(player(id))));

  function unveil() {
    const s = state();
    const d = drafts();
    const u = s.unveil;
    if (s.tv && !d.seen) return up(u.show);
    const foot = h('div.dock.stick');
    const el = h('main.play.unveil', { jadda: meaning, chkoun: shutter, kethba: three }[s.pick](u), foot);
    const last = u.index === u.total - 1;
    const update = () => { if (el.classList.contains('shown')) hostFoot(foot, t(last ? 'toScores' : 'next'), nextStep); };
    const show = () => { el.classList.add('shown'); update(); };
    if (d.seen || calm()) show(); else setTimeout(show, 1500);
    d.seen = true; // switching script must not play it again
    return { el, update };
  }

  function meaning(u) {
    const who = u.truth ? t('truthIs') : u.by.length ? t('lieOf', { name: names(u.by) }) : t('lieOurs');
    return [
      h('div.stage', said('p.by', question()), said('p.clue', u.text),
        h('div.then', h(`div.verdict${u.truth ? '.true' : ''}`, u.by.length ? heads(u.by, 'who2') : null, said('h1', who), u.by.length && u.votes.length ? plus(u.votes.length) : null))),
      h('div.card.voters', u.votes.length
        ? [h('p', t(u.truth ? 'foundThem' : 'believed'), u.truth ? [' ', plus(2)] : null), h('ul', u.votes.map((id) => h('li', headOf(player(id)), said('span', nameOf(id)))))]
        : h('p', t('nobodyTrue'))),
      u.rest?.length ? h('div.then.rest', h('p.label', t('restLies')), h('ul', u.rest.map((x) => h('li', x.by.length ? heads(x.by) : null, said('span', x.text))))) : null,
    ];
  }

  function shutter(u) {
    const right = u.guesses.filter((g) => g.ok).length;
    return [
      h('div.stage', said('p.by', question()), said('p.clue', u.text),
        h('div.then', h('div.verdict.true', heads(u.by, 'who2'), said('h1', names(u.by)), u.mystery ? plus(u.mystery) : null))),
      u.guesses.length ? h('ul.card.guesses.then', u.guesses.map((g) => h(`li${g.ok ? '.ok' : ''}${g.id === state().you ? '.me' : ''}`,
        headOf(player(g.id)), said('span.who', nameOf(g.id)), h('small', g.pick ? t('thought') : t('noIdea')), g.pick ? headOf(player(g.pick)) : h('i'), g.ok ? plus(1) : h('bdi.num', '0')))) : null,
      h('p.tip.then', t(u.mystery ? 'mystery' : right ? 'openBook' : u.guesses.length ? 'noClue' : 'allSame')),
    ];
  }

  function three(u) {
    const fooled = u.votes.reduce((n, ids, w) => n + (w === u.truth ? 0 : ids.length), 0);
    return [
      h('div.whose', headOf(player(u.teller)), said('h1.ask.near', t('tellerSays', { name: nameOf(u.teller) }))),
      h('ol.told', u.texts.map((x, w) => h(`li${w === u.truth ? '.truth' : '.lie'}`, h('b', String(w + 1)), h('span', said('span', x), h('small.then', t(w === u.truth ? 'isTrue' : 'isLie'))), heads(u.votes[w])))),
      h('p.tip.then', fooled ? t('fooled', { n: plus(fooled).textContent, name: nameOf(u.teller) }) : t('noFool')),
    ];
  }

  // ---------- plates that grow ----------

  function plates() {
    const s = state();
    const d = drafts();
    if (s.tv && !d.seen) return up(s.show);
    d.seen = true;
    const mine = s.plates.find((x) => x.by.includes(s.you));
    const line = !mine ? null : t(mine.points > 1 ? 'knowPeople' : mine.points ? 'nearPeople' : 'lonely', { n: plus(mine.points).textContent });
    const host = amHost() && s.plates.length > 1;
    // The number of a plate changes when they are joined: it is known by the people around it.
    const id = (x) => x.by[0];
    if (!s.plates.some((x) => id(x) === d.plate)) d.plate = undefined;
    const tap = (w) => {
      const a = s.plates.findIndex((x) => id(x) === d.plate);
      if (a < 0) d.plate = id(s.plates[w]); else {
        d.plate = undefined;
        if (a !== w) { play({ do: 'join', a, b: w }); return; }
      }
      refresh();
    };
    const picked = s.plates.findIndex((x) => id(x) === d.plate);
    const can = amHost() && s.plates.some((x) => x.also.length);
    const foot = h('div.dock.stick');
    const update = () => {
      hostFoot(foot, t(s.round >= s.rounds ? 'toScores' : 'ranking2'), nextStep);
      if (host || can) {
        foot.prepend(picked >= 0 && s.plates[picked].also.length
          ? h('button.second.small', { type: 'button', onclick: () => { d.plate = undefined; play({ do: 'apart', a: picked }); } }, t('apart'))
          : h('p.hint', t(picked >= 0 ? 'joinNow' : 'joinTip')));
      }
    };
    update();
    return {
      el: h('main.play', said('h1.ask.near', question()),
        h('div.plates', s.plates.map((x, w) => h(`${host || can ? 'button' : 'div'}.plate2.${x.points > 1 ? 'big' : x.points ? 'mid' : 'one'}`, host || can
          ? { type: 'button', 'aria-pressed': String(w === picked), onclick: () => tap(w) } : {},
        said('b', x.text), x.also.length ? said('small', x.also.join(' · ')) : null, heads(x.by), x.points ? plus(x.points) : null))),
        line ? h('p.tip', line) : null, foot),
      update,
    };
  }

  return {
    screens: { write, vote, unveil, plates },
    ground() {
      const { pick, phase, tv, laid, you } = state();
      if (phase === 'vote' && pick !== 'chkoun') return laid.teller === you ? 'ink' : tv && !drafts().read ? 'white' : 'sun';
      return GROUNDS[pick][phase];
    },
    /** What makes these screens change; the rest is refreshed in place, never under a finger. */
    key() {
      const s = state();
      if (!PHASES.includes(s.phase)) return '';
      const d = drafts();
      const mine = s.phase === 'write' ? [s.sheet?.text, s.sheet?.texts, s.sheet?.hit, d.editing]
        : s.phase === 'vote' ? [Boolean(s.ballot), s.ballot?.vote, s.ballot?.lock, s.laid, d.editing, d.read]
          : [s.unveil, s.plates, d.seen, d.plate, s.host];
      return JSON.stringify([s.pick, s.tv, getLang(), mine]);
    },
  };
}
