// The phone screens of كلمة السرّ: the wall, the map of the captains, the votes.
// What each phone may know was already decided by the server: see games/serr.js.
import { t, isolate, getLang } from './i18n.js';
import { h, said, art, headOf, word } from './ui.js';
import { near, plain } from './plain.js';

const STOP = -1;
const LONGEST = 20; // letters in the captain's word

/** How wide a word is, for letters one pixel high. Each shutter then finds its own size of letters. */
const ruler = document.createElement('canvas').getContext('2d');
const widthOf = (text) => {
  ruler.font = '100px Lalezar';
  return Math.max(...text.split(' ').map((x) => ruler.measureText(x).width)) / 100;
};

export function wallScreens(app) {
  const { state, drafts, send, player, amHost, hostFoot, nextStep, clock } = app;
  const play = (what) => send({ t: 'play', step: state().step, n: state().n, ...what });
  const teamName = (i) => window.ART.teams[i][getLang()];
  const sign = (k) => art(window.ART.sign(k));
  const captain = (side = state().side) => player(state().captains[side]);
  const myTeam = () => state().teams.findIndex((x) => x.ids.includes(state().you));
  const wordAt = (w) => word(state().wall[w].w);

  // ---------- pieces ----------

  /** The wall. It keeps its shutters while people vote, so that no tap gets lost. */
  function wall(onpick) {
    const s = state();
    const cells = s.wall.map((c, w) => {
      const text = said('span.w', word(c.w));
      text.style.setProperty('--em', widthOf(word(c.w)));
      const behind = h('span.behind');
      const who = h('span.votes');
      const el = h(onpick ? 'button.cell' : 'div.cell', onpick ? { type: 'button', onclick: () => onpick(w) } : {}, behind, text, who);
      return { el, behind, who, shown: null };
    });
    // The same place on every phone and on the TV, whatever the script.
    const el = h(`div.wall.w${cells.length}`, { dir: 'rtl' }, cells.map((c) => c.el));
    const update = () => {
      const now = state();
      cells.forEach((c, w) => {
        const { k, on } = now.wall[w];
        const known = k ?? now.map?.[w] ?? null;
        const votes = Object.keys(now.votes ?? {}).filter((id) => now.votes[id] === w);
        const mine = now.votes?.[now.you] === w;
        c.el.className = `cell${known === null ? '' : ` k-${known}`}${on ? ' on' : ''}${mine ? ' mine' : ''}${now.last?.w === w ? ' last' : ''}`;
        if (onpick) { c.el.disabled = on; c.el.setAttribute('aria-pressed', String(mine)); }
        // The colour, for those who cannot see it.
        if (known === null) c.el.removeAttribute('aria-label');
        else c.el.setAttribute('aria-label', `${wordAt(w)}: ${typeof known === 'number' ? teamName(known) : t(`is_${known}`)}`);
        if (c.shown !== known) { c.behind.replaceChildren(known === null ? '' : sign(known)); c.shown = known; }
        c.who.replaceChildren(...votes.map((id) => headOf(player(id))));
      });
    };
    update();
    return { el, update };
  }

  /** Both teams, and how many people each still has to find. */
  function strip() {
    const el = h('p.left2');
    const update = () => {
      const s = state();
      el.replaceChildren(...s.teams.map((_, i) => h(`span.t${i}${i === s.side && s.phase !== 'over' ? '.now' : ''}`, sign(i), h('b', teamName(i)), h('bdi.num', String(s.todo[i])))));
    };
    update();
    return { el, update };
  }

  /** What was behind the last shutter. */
  function news() {
    const el = h('p.news', { role: 'status' });
    const update = () => {
      const { last, side } = state();
      // Once the next captain has spoken, the last shutter is an old story.
      el.hidden = !last || (last.side !== side && state().phase === 'open');
      if (el.hidden) return;
      const w = wordAt(last.w);
      el.className = `news ${last.k === last.side ? 'good' : last.k === 'pot' ? 'horn' : ''}`;
      el.textContent = last.k === last.side ? t('rightOne', { w })
        : last.k === 'cat' ? t('catOne', { w })
          : last.k === 'pot' ? t('potOne') : t('otherOne', { w, team: teamName(last.k) });
    };
    update();
    return { el, update };
  }

  const hintLine = () => {
    const { hint } = state();
    return h(`p.hintline.t${hint.side}`, said('strong', hint.text), h('bdi.num', String(hint.count)));
  };

  /** The words of both captains since the beginning of the round. */
  function earlier() {
    const { hints, phase } = state();
    const old = phase === 'open' ? hints.slice(0, -1) : hints;
    if (!old.length) return null;
    return h('section.earlier', h('p.label', t('hintsSaid')),
      h('ul', old.map((x) => h(`li.t${x.side}`, said('span', x.text), h('bdi.num', `${x.got}/${x.count}`)))));
  }

  const together = (el, ...parts) => ({ el, update: () => parts.forEach((x) => x?.update?.()) });

  const skip = (names) => (amHost()
    ? h('button.plain', { type: 'button', onclick: () => send({ t: 'skip', step: state().step }) }, names ? t('skip', { names }) : t('skipTurn'))
    : null);

  // ---------- the captain looks for a word ----------

  function hint() {
    const s = state();
    const [top, bricks, fresh] = [strip(), wall(), news()];
    const mine = s.captains[s.side] === s.you;
    if (mine) {
      return together(h('main.play.serr', title(), top.el, clock(), fresh.el, bricks.el, hintForm(), earlier()), top, bricks, fresh);
    }
    const who = captain();
    return together(h('main.play.serr',
      s.role === 'captain' ? title() : h('div.asks', headOf(who), h('p', t('waitWord', { name: who.name }))),
      top.el, clock(), fresh.el, bricks.el,
      h('div.dock', h('p.tip', t(s.role === 'captain' ? 'pokerTip' : s.role === 'crowd' ? 'onlyWatch' : myTeam() === s.side ? 'studyWall' : 'rivalWall')),
        who.connected && !s.seconds ? null : skip(who.name)),
      earlier()), top, bricks, fresh);
  }

  /** "You are the captain": the map is under it. */
  const title = () => {
    const s = state();
    const side = s.captains.indexOf(s.you);
    return h('div.asks', art(window.ART.sign('cap')),
      h('p', h('b', t('youCaptain')), ' ', t(s.phase === 'hint' && s.side === side ? 'findWord' : 'mapIs', { team: teamName(side) })));
  };

  function hintForm() {
    const d = drafts();
    const s = state();
    const most = Math.min(9, s.todo[s.side]);
    const input = h('input', {
      id: 'hint', name: 'hint', maxlength: String(LONGEST), autocomplete: 'off', dir: 'auto', enterkeyhint: 'done', placeholder: t('hintEx'),
      oninput: () => { d.hint = input.value; check(); },
    });
    input.value = d.hint ?? '';
    const numbers = Array.from({ length: most }, (_, i) => h('button', {
      type: 'button', onclick: () => { d.count = i + 1; check(); },
    }, String(i + 1)));
    const problem = h('p.error', { role: 'alert' });
    const ok = h('button.main', { type: 'submit' }, t('sendHint'));
    /** The server refuses the same words, but says nothing. */
    function check() {
      const text = input.value.trim();
      const twin = s.wall.findIndex((c) => !c.on && Object.values(c.w).some((x) => plain(text) && near(text, x)));
      problem.textContent = /\s/.test(text) ? t('hintOne') : twin >= 0 ? t('hintOnWall', { w: wordAt(twin) }) : '';
      numbers.forEach((b, i) => b.setAttribute('aria-pressed', String(d.count === i + 1)));
      ok.disabled = Boolean(problem.textContent) || !plain(text) || !d.count;
    }
    check();
    return h('form.hintform', {
      onsubmit: (e) => { e.preventDefault(); if (!ok.disabled) play({ do: 'hint', text: input.value.trim(), count: d.count }); },
    },
    h('div', h('label', { for: 'hint' }, t('hintWord')), input), problem,
    h('fieldset', h('legend', t('hintCount')), h('div.numbers', numbers)), ok);
  }

  // ---------- the team opens shutters ----------

  function open() {
    const s = state();
    const opening = s.role === 'guesser' && myTeam() === s.side;
    const vote = (w) => play({ do: 'vote', w });
    const [top, fresh, bricks] = [strip(), news(), wall(opening ? vote : null)];
    const line = hintLine();
    if (!opening) {
      const dock = h('div.dock');
      const update = () => {
        const now = state();
        const canBack = now.captains[now.side] === now.you && !now.hint.got && !Object.keys(now.votes).length;
        dock.replaceChildren(...[
          h('p.tip', t(now.role === 'captain' ? 'pokerTip' : now.role === 'crowd' ? 'onlyWatch' : 'rivalOpens')),
          canBack ? h('button.second', { type: 'button', onclick: () => play({ do: 'unhint' }) }, t('takeBack')) : null,
          skip(),
        ].filter(Boolean));
      };
      update();
      return together(h('main.play.serr', s.role === 'captain' ? title() : null, line, top.el, clock(), fresh.el, bricks.el, dock, earlier()), top, fresh, bricks, { update });
    }
    const pull = h('button.main', { type: 'button', onclick: () => play({ do: 'open', w: state().votes[state().you] }) });
    const stop = h('button.second', { type: 'button', onclick: () => vote(STOP) });
    const go = skip();
    const update = () => {
      const now = state();
      const count = (w) => Object.values(now.votes).filter((x) => x === w).length;
      const my = now.votes[now.you];
      const enough = my !== undefined && count(my) >= now.need;
      pull.disabled = !enough;
      pull.textContent = my === undefined ? t('pickOne')
        : enough ? (my === STOP ? t('stopNow') : t('openIt', { w: wordAt(my) }))
          : t('votesAre', { n: count(my), total: now.need });
      stop.hidden = !now.hint.got;
      stop.setAttribute('aria-pressed', String(my === STOP));
      stop.replaceChildren(t('stopHere'), h('span.votes', Object.keys(now.votes).filter((id) => now.votes[id] === STOP).map((id) => headOf(player(id)))));
    };
    update();
    return together(h('main.play.serr.act', line, top.el, clock(), fresh.el, bricks.el, h('div.dock.stick.pull', pull, stop), go, earlier()), top, fresh, bricks, { update });
  }

  // ---------- the round is over: all the shutters open ----------

  function over() {
    const s = state();
    const { winner, why } = s.result;
    const [top, bricks] = [strip(), wall()];
    const foot = h('div.dock.stick');
    const update = () => hostFoot(foot, t('toScores'), nextStep);
    update();
    return together(h('main.play.serr',
      h(`div.verdict${winner === null ? '' : `.t${winner}`}`, winner === null ? null : sign(winner), h('h1', winner === null ? t('overGone') : t('overWin', { team: teamName(winner) }))),
      winner === null ? null : h('p.tip', why === 'pot' ? t('overPot', { team: teamName(1 - winner) }) : t('overAll')),
      top.el, bricks.el, foot, earlier()), top, bricks, { update });
  }

  return {
    screens: { hint, open, over },
    /** What makes another screen; votes and shutters only refresh the one that is there. */
    key() {
      const s = state();
      if (!['hint', 'open', 'over'].includes(s.phase)) return '';
      // While a captain is typing, nothing that happens around may take the keyboard away.
      if (s.phase === 'hint' && s.captains[s.side] === s.you) return s.captains.join();
      return JSON.stringify([s.host, s.role, s.captains, captain().connected]);
    },
    ground() {
      const s = state();
      if (s.phase === 'over') return 'sky';
      if (s.role === 'captain') return 'ink';
      return myTeam() === s.side ? 'sun' : 'sky';
    },
  };
}
