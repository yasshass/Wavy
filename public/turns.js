// The phone screens of the games against the clock: teams, ready, turn, recap.
// What each phone may know was already decided by the server: see games/turns.js.
import { t, isolate, getLang } from './i18n.js';
import { h, said, art, headOf, hostArt, plus, word } from './ui.js';

const PHASES = ['teams', 'ready', 'turn', 'recap', 'scores', 'final'];
// Two taps in a row are for the same card, never for the one that has just arrived.
const BLINK_MS = 450;

export function turnScreens(app) {
  const { state, drafts, left, send, player, amHost, dialog, hostButton, hostFoot, nextStep, rain, cardOf } = app;
  const play = (what) => send({ t: 'play', step: state().step, n: state().turn?.n, ...what });
  const mine = () => state().you === state().actor;
  const nameOf = (id) => player(id).name;

  // ---------- time is up: a buzz, and a sound when no TV makes one ----------

  let audio = null;
  addEventListener('pointerdown', () => {
    if (!PHASES.includes(state()?.phase) || !state().seconds) return;
    try { audio ??= new AudioContext(); audio.resume(); } catch { /* no sound is fine */ }
  });
  function note(from, to, at, length) {
    if (audio?.state !== 'running') return;
    const [o, g] = [audio.createOscillator(), audio.createGain()];
    const now = audio.currentTime + at;
    o.type = 'triangle';
    o.frequency.setValueAtTime(from, now);
    o.frequency.exponentialRampToValueAtTime(to, now + length);
    g.gain.setValueAtTime(0.5, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + length);
    o.connect(g).connect(audio.destination);
    o.start(now);
    o.stop(now + length);
  }
  setInterval(() => {
    const s = state();
    if (s?.phase !== 'turn' || left() === null) return;
    const lead = left() - s.seconds * 1000;
    const count = document.querySelector('.forehead');
    if (count) {
      count.classList.toggle('early', lead > 0);
      count.querySelector('.count').textContent = Math.max(1, Math.ceil(lead / 1000));
    }
    if (left() > 0 || drafts().rung) return;
    drafts().rung = true;
    document.querySelector('main')?.classList.add('over');
    navigator.vibrate?.([250, 90, 250, 90, 400]);
    if (!s.tv) [0, 0.22, 0.44].forEach((at) => note(660, 330, at, 0.2));
  }, 100);

  // ---------- pieces ----------

  const teamName = (i) => { const x = window.ART.teams[i]; return getLang() === 'ar' ? x.ar : x.lt; };
  const points = (n) => {
    const a = Math.abs(n);
    const key = a > 10 ? 'ptsMany' : a > 2 ? 'ptsFew' : `pts${a}`;
    return n < 0 ? t('ptsLess', { n: a }) : t(key, { n });
  };

  function pot() {
    return h('div.pot', h('div.clock.big', h('i'), h('bdi.num')), h('b.enough', t('timeUp')));
  }

  /** What this player does now, in one sentence. */
  function task() {
    const { pick, role, pass, tv } = state();
    const kind = pick === 'fisa3' && role === 'actor' ? `do_${pass}`
      : pick === 'wraya' && role === 'actor' && tv ? 'do_wraya_tv'
        : role === 'actor' ? `do_${pick}`
          : role === 'rival' ? `rival_${pick}`
            : role === 'crowd' ? 'late' : `mate_${pick}`;
    return t(kind);
  }

  /** What has just happened to the last card. */
  function news() {
    const { last } = state().turn;
    if (!last) return null;
    if (last.kind === 'buzz') {
      return h('p.news.horn', { role: 'status' }, last.slip ? t('slipped', { w: word(last.slip) }) : t('slippedNear'));
    }
    if (last.kind !== 'ok') return state().role === 'actor' ? null : h('p.news', { role: 'status' }, t('passed'));
    const what = last.halves ? last.halves.map(word).join(' ') : word(last.text);
    return h('p.news.good', { role: 'status' }, last.by ? headOf(player(last.by)) : null, h('span', t('foundIt', { w: what })));
  }

  const tally = () => {
    const { turn, toGo } = state();
    return h('p.tally', turn.points ? points(turn.points) : t('noPoints'), toGo === undefined ? null : ` · ${t('toGo', { n: toGo })}`);
  };

  /** Ignores taps that were meant for the card before. */
  const careful = (what) => () => { if (Date.now() - drafts().since > BLINK_MS) { navigator.vibrate?.(15); play(what()); } };

  const guessers = () => {
    const { teams, side, actor, players } = state();
    return teams ? teams[side].ids.filter((id) => id !== actor).map(player) : players.filter((p) => p.playing && !p.left && p.id !== actor);
  };
  const mates = (onpick) => {
    const people = guessers();
    return h(`div.mates${people.length > 3 ? '.pairs' : ''}`, people.map((p) => h('button', { type: 'button', onclick: () => onpick(p.id) }, headOf(p), said('span', p.name))));
  };

  // ---------- teams ----------

  function teams() {
    const s = state();
    const my = s.teams.findIndex((x) => x.ids.includes(s.you));
    const foot = h('div.dock.stick');
    if (!s.even) foot.append(h('p.note', t('uneven')));
    // Only one game has captains, and only there can teams be settled for good.
    const canMove = s.canMove !== false;
    // A card can put the teams in the hands of the chef, or the chef at the head of a team.
    const boss = s.arranger === s.you;
    if (s.arranger) foot.append(h('p.note', boss ? t('arrangeYou') : t('arrangeThey', { name: nameOf(s.arranger) })));
    if (s.forced) foot.append(h('p.note', t('forced', { name: nameOf(s.forced) })));
    if (s.captains && my >= 0 && s.captains[my] !== s.you && s.captains[my] !== s.forced) {
      foot.append(h('button.second', { type: 'button', onclick: () => play({ do: 'captain' }) }, t('beCaptain')));
    }
    if (amHost()) {
      if (canMove && !s.arranger) foot.append(h('button.second', { type: 'button', onclick: () => play({ do: 'mix' }) }, t('mix')));
      if (s.even) foot.append(hostButton(t('start'), nextStep));
    } else if (s.even) foot.append(hostButton('', null));
    return {
      el: h('main.play', h('h1.ask', t('teamsTitle')),
        h('div.teams', s.teams.map((x, i) => h(`section.team.t${i}`,
          h('header', h('h2', teamName(i)), i === my || !canMove || s.arranger ? null : h('button', { type: 'button', onclick: () => play({ do: 'side', side: i }) }, t('joinSide'))),
          h('ul', x.ids.map((id) => {
            const who = [headOf(player(id)), said('span', nameOf(id)), s.captains?.[i] === id ? h('b.cap', art(window.ART.sign('cap')), t('captain')) : null];
            return h(`li${id === s.you ? '.me' : ''}`, boss
              ? h('button.moves', { type: 'button', onclick: () => play({ do: 'put', id, side: (i + 1) % s.teams.length }) }, who) : who);
          }))))),
        foot),
    };
  }

  // ---------- before a turn ----------

  function ready() {
    const s = state();
    const p = player(s.actor);
    const skip = amHost() && !mine()
      ? h('button.plain', { type: 'button', onclick: () => send({ t: 'skip', step: s.step }) }, t('skip', { names: p.name }))
      : null;
    const pass = s.pass ? h('p.by', t(`pass_${s.pass}`)) : null;
    const card = () => cardOf(s.actor, 'kar', 'barred');
    const side = s.teams ? h(`p.side.t${s.side}`, teamName(s.side)) : null;
    if (mine()) {
      return {
        el: h('main.play', h('div.stage.idle', headOf(p, 'huge'), h('h1.ask', t('yourTurn')), side, pass, card(), h('p.tip', task())),
          h('div.dock.stick', h('button.main', { type: 'button', onclick: () => play({ do: 'go' }) }, t('go')))),
      };
    }
    return {
      el: h('main.play', h('div.stage.idle', headOf(p, 'huge'), said('h1.ask', t('turnOf', { name: p.name })), side, pass, card(), h('p.tip', task())),
        h('div.dock', board(), skip)),
    };
  }

  /** The score of the teams, on one line. */
  function board() {
    const { teams: all } = state();
    return all ? h('p.board', all.map((x, i) => h(`span.t${i}`, teamName(i), ' ', h('b', String(x.score))))) : null;
  }

  // ---------- the turn ----------

  function turn() {
    const s = state();
    const d = drafts();
    if (d.n !== s.turn.n) Object.assign(d, { n: s.turn.n, since: Date.now() });
    const last = s.turn.last?.kind === 'buzz' ? s.turn.n : 0;
    if (last && d.horn !== last) { navigator.vibrate?.([80, 60, 80]); d.horn = last; }
    const screen = { fisa3: tell, mamnou3: tell, wraya, mathal }[s.pick];
    const el = s.role === 'crowd' ? watch() : screen(s);
    if (d.rung) el.classList.add('over');
    return { el };
  }

  /** Those who only listen, watch or shout. */
  function watch() {
    const p = player(state().actor);
    return h('main.play', pot(),
      h('div.stage.idle', headOf(p, 'huge'), said('h1.ask', t('turnOf', { name: p.name })), h('p.tip', task())),
      h('div.dock', tally(), news()));
  }

  function tell(s) {
    if (s.role === 'actor') {
      const no = s.card.no && h('ul.no', s.card.no.map((x) => said('li', word(x))));
      return h('main.play.act', pot(),
        h('div.wordcard', said('strong', word(s.card.w)), no),
        h('p.label', t('whoFound')),
        mates((by) => careful(() => ({ do: 'found', by }))()),
        h('div.dock.stick', news(), s.card.last
          ? h('p.note', t('lastWord'))
          : h('button.second', { type: 'button', onclick: careful(() => ({ do: 'pass' })) }, t('pass'))));
    }
    if (s.role === 'rival' && s.card) {
      const horn = (label, w, cls = '') => h(`button${cls}`, { type: 'button', onclick: careful(() => ({ do: 'buzz', w })) }, label);
      return h('main.play.act', pot(),
        h('p.label', t('slipAsk')),
        h('div.horns', horn(said('span', word(s.card.w)), 0, '.top'), s.card.no.map((x, i) => horn(said('span', word(x)), i + 1)), horn(t('near'), -1, '.near')),
        h('div.dock', tally(), news()));
    }
    return watch();
  }

  /** The two halves of a card, "who" and "what they are doing". */
  function wraya(s) {
    if (s.role === 'actor') {
      if (!s.card) {
        return h('main.play', pot(), h('div.stage.idle', hostArt(), h('h1.ask', t('backToTv')), h('p.tip', t('askThem'))), h('div.dock', tally()));
      }
      return h('main.play.forehead.early', { 'aria-hidden': 'true' },
        h('div.lead', h('h1', t('toForehead')), h('b.count')),
        h('div.big', s.card.halves.map((x, i) => said(`p${s.card.got[i] ? '.got' : ''}`, word(x)))),
        h('b.enough', t('timeUp')));
    }
    return h('main.play.act', pot(),
      h('p.label', t('gotIt2')),
      h('div.halves', s.card.halves.map((x, i) => h(`button${s.card.got[i] ? '.got' : ''}`, {
        type: 'button', disabled: s.card.got[i], onclick: careful(() => ({ do: 'found', half: i })),
      }, said('span', word(x))))),
      h('p.tip', t('mate_wraya')),
      h('div.dock.stick', tally(), h('button.second', { type: 'button', onclick: careful(() => ({ do: 'pass' })) }, t('pass'))));
  }

  const bare = (text) => text.replace(/[،,]$/, '');

  function mathal(s) {
    const { words, lit, canSwap } = s.card;
    if (s.role !== 'actor') {
      const p = player(s.actor);
      return h('main.play.act', pot(),
        h('div.stage.idle', headOf(p), h('p.tip', t('turnOf', { name: p.name })),
          h('div.boxes', words.map((w) => h(`span${w ? '.lit' : ''}`, w ? said('b', bare(word(w))) : '')))),
        h('p.tip', t('mate_mathal')));
    }
    const all = lit.every(Boolean);
    return h('main.play.act', pot(),
      h('p.label', t('tapWords')),
      h('div.boxes', words.map((w, i) => h(`button${lit[i] ? '.lit' : ''}`, { type: 'button', 'aria-pressed': String(lit[i]), onclick: () => play({ do: 'word', w: i }) }, said('b', bare(word(w)))))),
      h(`p.label${all ? '.now' : ''}`, t(all ? 'allLit' : 'whoFinished')),
      mates((by) => careful(() => ({ do: 'found', by }))()),
      canSwap ? h('div.dock.stick', h('button.second', { type: 'button', onclick: careful(() => ({ do: 'pass' })) }, t('swapProverb'))) : null);
  }

  // ---------- after a turn: read it out, correct it ----------

  function askFinder(i) {
    const d = dialog(h('h2', t('whoFound')), mates((by) => { d.close(); play({ do: 'fix', i, by }); }),
      h('button.plain', { type: 'button', onclick: () => d.close() }, t('close')));
  }

  function line(e, canFix) {
    if (e.halves) {
      return h('li.two', e.halves.map((x, half) => h(`button${e.got[half] ? '.yes' : ''}`, {
        type: 'button', disabled: !canFix, 'aria-pressed': String(e.got[half]), onclick: () => play({ do: 'fix', i: e.i, half }),
      }, h('i.mark', { 'aria-hidden': 'true' }), said('span', word(x)))));
    }
    const ok = e.kind === 'ok';
    const why = ok ? (e.by ? headOf(player(e.by)) : null)
      : h('small', e.kind === 'buzz' && e.slip ? t('slippedShort', { w: word(e.slip) }) : t(e.kind === 'buzz' ? 'slippedNear' : 'notFound'));
    return h('li', h(`button${ok ? '.yes' : ''}`, {
      type: 'button', disabled: !canFix, 'aria-pressed': String(ok),
      onclick: () => (ok ? play({ do: 'fix', i: e.i }) : askFinder(e.i)),
    }, h('i.mark', { 'aria-hidden': 'true' }), said('span', word(e.text)), why));
  }

  function recap() {
    const s = state();
    const canFix = mine() || amHost();
    const { log, points: n } = s.recap;
    const foot = h('div.dock.stick', canFix
      ? h('button.main', { type: 'button', onclick: () => play({ do: 'go' }) }, t('next'))
      : h('p.note', t('waitHost', { name: nameOf(player(s.actor).left ? s.host : s.actor) })));
    return {
      el: h('main.play', h('div.sumup', headOf(player(s.actor), 'big'), h('h1', points(n))),
        log.length ? h('ul.log.card', log.map((e) => line(e, canFix))) : h('p.tip', t('nobodyFound')),
        s.missed?.length ? [h('p.label', t('missed')), h('ul.log.card', s.missed.map((e) => line(e, true)))] : null,
        canFix && (log.length || s.missed?.length) ? h('p.hint', t('recapTip')) : null,
        board(), foot),
    };
  }

  // ---------- the score of the teams ----------

  function teamRanking() {
    const { teams: all, you } = state();
    const top = Math.max(1, ...all.map((x) => x.score));
    return h('ol.ranking.card.byteam', all.map((x, i) => ({ ...x, i })).sort((a, b) => b.score - a.score).map((x) => {
      const bar = h(`i.bar.t${x.i}`);
      bar.style.transform = `scaleX(${Math.max(0, x.score) / top})`;
      return h(`li${x.ids.includes(you) ? '.me' : ''}`,
        h('b.num', String(1 + all.filter((y) => y.score > x.score).length)),
        h('span.track', h('span.line', h('span.who', teamName(x.i)), plus(x.delta)), bar, h('span.pals', x.ids.map((id) => headOf(player(id))))),
        h('b.total.num', String(x.score)));
    }));
  }

  /** The ones who told and found the most: worth a cheer, whatever the team. */
  function stars() {
    const all = Object.entries(state().stars ?? {}).filter(([id]) => !player(id).left && player(id).name !== '?');
    const most = Math.max(0, ...all.map(([, n]) => n));
    const best = all.filter(([, n]) => n === most && n > 0).slice(0, 3).map(([id]) => player(id));
    if (!best.length) return null;
    return h('p.stars', best.map((p) => headOf(p)), h('span', t('star', { name: best.map((p) => isolate(p.name)).join(t('and')) })));
  }

  const teamScreens = {
    scores() {
      const s = state();
      const foot = h('div.dock.stick');
      const update = () => hostFoot(foot, t('nextRound'), nextStep);
      update();
      const next = s.settings.passes?.[s.round];
      return {
        el: h('main.play', h('h1.ask', t('teamRanking')), teamRanking(), next ? h('p.tip', t('nextPass', { pass: t(`pass_${next}`) })) : null, foot),
        update,
      };
    },
    final() {
      const s = state();
      const best = Math.max(...s.teams.map((x) => x.score));
      const winners = s.teams.map((x, i) => ({ ...x, i })).filter((x) => x.score === best && x.ids.length);
      const people = winners.flatMap((x) => x.ids).map(player);
      const foot = h('div.dock.stick');
      const update = () => hostFoot(foot, t(s.evening ? 'toTally' : 'again'), nextStep);
      update();
      return {
        el: h('main.play.final', rain(people),
          h('div.winner', h('div', people.map((p) => headOf(p, 'big'))),
            h('h1', t('win', { name: winners.map((x) => isolate(teamName(x.i))).join(t('and')) })),
            h('p.tip', t('prize'))),
          teamRanking(), stars(), foot),
        update,
      };
    },
  };

  return {
    screens: { teams, ready, turn, recap },
    teamScreens,
    stars,
    /** What makes these screens change; the rest of the state does not matter to them. */
    key() {
      const s = state();
      if (!['teams', 'ready', 'turn', 'recap'].includes(s.phase)) return '';
      return JSON.stringify([s.host, s.teams, s.even, s.arranger, s.captains, s.role, s.actor, s.turn, s.card, s.recap, s.missed, s.players.map((p) => [p.name, p.head, p.playing, p.left])]);
    },
    ground() {
      const s = state();
      return s.role === 'actor' ? 'white' : s.role === 'rival' && s.card ? 'orange' : 'sky';
    },
  };
}
