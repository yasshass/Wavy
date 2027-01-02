// The phone screens of ليلة الذيب. In the night every phone shows the same screen and everybody taps:
// whoever looks around learns nothing. What each phone may know was decided by games/dhib.js.
import { t, isolate, getLang, has } from './i18n.js';
import { h, said, art, headOf, held, plus, lively } from './ui.js';
import { beat, fetchLines, hush, speak, warmUp } from './voice.js';

const PHASES = ['deal', 'night', 'day', 'judge', 'dawn'];
const DOOR_MS = 2600; // before we see who is outside: the TV takes as long
const ALWAYS = ['fall', 'day', 'judge', 'caught', 'free', 'wrong', 'peace', 'clown']; // what the narrator can say in any game
const TEAM = { wolf: 'pack', cousin: 'pack', clown: 'clown' };

export function nightScreens(app) {
  const { state, drafts, left, send, player, amHost, hostFoot, nextStep, clock, waitList, lateScreen, refresh, store } = app;
  const play = (what) => send({ t: 'play', step: state().step, ...what });
  const nameOf = (id) => player(id).name;
  const names = (ids) => ids.map((id) => isolate(nameOf(id))).join(t('and'));
  const roles = (list) => list.map((k) => isolate(t(k))).join(t('and'));
  const tap = () => navigator.vibrate?.(15);
  const sign = (key, cls) => art(window.ART.sign(key, cls));
  const others = () => state().seats.filter((id) => id !== state().you && !player(id).left);

  setInterval(() => {
    if (!PHASES.includes(state()?.phase)) return;
    // What was chosen is sent just before the time runs out.
    if (left() !== null && left() <= 0 && !drafts().rushed) { drafts().rushed = true; drafts().flush?.(); }
  }, 100);

  // ---------- the narrator ----------

  const voiceOn = () => store.get('voice') !== 'off';
  /** One thing speaks for the whole room: the TV if it can, or else the phone of the host. */
  const myVoice = () => amHost() && !state().voice;

  /** What he says now: written on every phone, and aloud once. */
  function narrator(key) {
    const d = drafts();
    if (!d.told) {
      d.told = true;
      if (myVoice() && voiceOn()) speak(key); else if (amHost() && !state().tv) beat();
    }
    return h('div.narrator', art(window.ART.drummer()), h('p', t(`say_${key}`)));
  }

  function voiceSwitch() {
    return lively('p.voice', () => [myVoice(), voiceOn()], () => {
      if (!myVoice()) return null;
      return h('button.plain', {
        type: 'button', 'aria-pressed': String(voiceOn()),
        onclick: () => { store.set('voice', voiceOn() ? 'off' : 'on'); if (!voiceOn()) hush(); refresh(); },
      }, t(voiceOn() ? 'dbVoiceOn' : 'dbVoiceOff'));
    });
  }

  // ---------- pieces ----------

  /** One button for each person, with a line under the name. */
  function faces(ids, pressed, onpick, under) {
    const all = ids.map((id) => {
      const more = under ? h('i') : null;
      return { id, more, el: h('button', { type: 'button', onclick: () => { tap(); onpick(id); update(); } }, headOf(player(id)), said('small', nameOf(id)), more) };
    });
    const update = () => all.forEach((f) => {
      f.el.setAttribute('aria-pressed', String(pressed(f.id)));
      if (f.more) f.more.textContent = under(f.id) ?? '';
    });
    update();
    return { el: h(`div.faces.wide${ids.length > 8 ? '.many' : ids.length === 4 ? '.few.four' : ids.length < 6 ? '.few' : ''}`, all.map((f) => f.el)), update };
  }

  /** The characters of tonight, with how many there are of each. */
  function castList() {
    const { cast } = state();
    const kinds = [...new Set(cast)];
    return h('section.cast', h('p.label', t('dbCast')), h('ul', kinds.map((k) => {
      const n = cast.filter((x) => x === k).length;
      return h(`li.${TEAM[k] ?? 'town'}`, sign(k), h('small', t(k)), n > 1 ? h('b.num', { dir: 'ltr' }, `×${n}`) : null);
    })));
  }

  /** What this player learnt in the night. */
  function noteText(x) {
    if (x.k === 'pack') return t('n_pack', { names: names(x.ids) });
    if (x.k === 'wolves') return x.ids.length ? t('n_wolves', { names: names(x.ids) }) : t('n_nowolves');
    if (x.k === 'twin') return x.ids.length ? t('n_twin', { names: names(x.ids) }) : t('n_notwin');
    if (x.k === 'rug') return t('n_rug', { roles: roles(x.roles) });
    if (x.k === 'seen') return t('n_seen', { name: nameOf(x.id), role: t(x.role) });
    if (x.k === 'got') return t('n_got', { name: nameOf(x.id), role: t(x.role) });
    if (x.k === 'mixed') return t('n_mixed', { a: nameOf(x.ids[0]), b: nameOf(x.ids[1]) });
    return x.k === 'now' ? t('n_now', { role: t(x.role) }) : t('n_walked');
  }

  function myCard(small, onseen) {
    const s = state();
    const inside = small
      ? h('div.inner', sign(s.card), h('div', h('strong', t(s.card)), s.mine.length ? s.mine.map((x) => said('p', noteText(x))) : h('p', t('n_none'))))
      : h('div.inner', sign(s.card), h('div', h('strong', t(s.card)), h('p', t(`${s.card}Is`))));
    const cover = h('div.outer', small ? null : sign('letter'), h('b', t('gzMyCard')), h('span', t('gzHold')));
    return held(`button.peek${small ? '.small' : ''}`, `${t('gzMyCard')}: ${t('gzHold')}`, cover, inside, onseen);
  }

  // ---------- before the night ----------

  function deal() {
    const s = state();
    if (s.role === 'late') return lateScreen();
    const ok = h('button.main', { type: 'button', disabled: !drafts().looked, onclick: () => {
      tap();
      warmUp(); // on every phone: the host can change in the middle of a night
      drafts().sent = true;
      play({ do: 'seen' });
      refresh();
    } }, t('gzSeen'));
    const wait = waitList({ skip: () => drafts().sent });
    const voice = voiceSwitch();
    if (myVoice() && voiceOn() && !drafts().fetched) { drafts().fetched = true; fetchLines(new Set([...ALWAYS, ...s.cast].filter((k) => has(`say_${k}`)))); }
    return {
      el: h('main.play.dhib', clock(), h('p.tip.big', t(s.again ? 'dbAgain' : 'gzCover')),
        myCard(false, () => { drafts().looked = true; ok.disabled = false; }),
        castList(), voice.el, h('div.dock', wait.el), h('div.dock.stick', drafts().sent ? h('p.note', t('do_dhib')) : ok)),
      update: () => { wait.update(); voice.update(); },
    };
  }

  // ---------- the night ----------

  function night() {
    const s = state();
    if (s.role === 'late') return lateScreen();
    const acting = s.job === 'act';
    const first = () => state().mine.find((x) => x.k === 'rug');
    const pressed = (id) => state().threw.includes(id) || state().mine.some((x) => acting && (x.id === id || x.ids?.includes(id)));
    const list = faces(others(), pressed, (id) => play({ do: acting ? 'pick' : 'pillow', id }));
    const rugs = [0, 1, 2].map((i) => h('button', { type: 'button', 'aria-label': `${t('dbRug')} ${i + 1}`, onclick: () => { tap(); if (acting) play({ do: 'rug', i }); else { drafts().rug = i; paint(); } } }, sign('rug')));
    const paint = () => rugs.forEach((b, i) => b.setAttribute('aria-pressed', String(acting ? state().mine.some((x) => x.i === i || x.i?.includes?.(i)) : drafts().rug === i)));
    paint();
    /** The same place, size and colour for everybody, whether they work or sleep. */
    const task = lively('div.task', () => [state().mine, state().threw, state().acted], () => {
      const now = state();
      const mine = now.card === now.call ? now.mine.map((x) => said('p', noteText(x))) : [];
      if (now.job === 'act') {
        if (now.acted) return mine;
        return [...mine, h('p', t(now.call === 'seer' && first() ? 'job_seer2' : `job_${now.call}`))];
      }
      const last = now.threw.at(-1);
      const dream = now.threw.length > 1 ? h('p', t('dbThrew2')) : last ? said('p', t('dbThrew', { name: nameOf(last) })) : h('p', t('dbSleep'));
      return [...mine, dream];
    });
    return {
      el: h('main.play.dhib.night', clock(), narrator(s.call), list.el,
        h('div.rugs', h('p.label', t('dbRug')), h('div', rugs)), task.el),
      update: () => { list.update(); paint(); task.update(); },
    };
  }

  // ---------- the day ----------

  function claiming() {
    const s = state();
    const say = (role) => { tap(); drafts().claiming = false; play(role ? { do: 'claim', role } : { do: 'unclaim' }); refresh(); };
    return {
      el: h('main.play.dhib', clock(), h('div', h('h1.ask.near', t('dbClaim')), h('p.tip', t('dbClaimTip'))),
        h('div.rolepick', [...new Set(s.cast)].map((k) => h('button', { type: 'button', 'aria-pressed': String(s.claims[s.you] === k), onclick: () => say(k) }, sign(k), h('small', t(k))))),
        h('div.dock.stick', h('button.second', { type: 'button', onclick: () => say(null) }, t('dbSilent')))),
    };
  }

  function day() {
    const s = state();
    if (s.role === 'late') return lateScreen();
    if (drafts().claiming) return claiming();
    const crowd = lively(`ul.claims${s.seats.length > 8 ? '.many' : ''}`, () => [state().claims, state().seats], () => state().seats.map((id) => {
      const role = state().claims[id];
      return h(`li${id === state().you ? '.me' : ''}${role ? '.says' : ''}`, headOf(player(id)), said('small', nameOf(id)), role ? h('b', t(role)) : h('b', '...'));
    }));
    const count = lively('p.tip', () => [state().hurry, state().need], () => h('span', t('dbHurryN', { n: state().hurry, need: state().need })));
    const hurry = h('button.main', { type: 'button', onclick: () => { tap(); play({ do: 'hurry' }); } }, t('dbHurry'));
    const voice = voiceSwitch();
    const update = () => { crowd.update(); count.update(); voice.update(); hurry.setAttribute('aria-pressed', String(state().wants)); };
    update();
    return {
      el: h('main.play.dhib', clock(), narrator('day'), crowd.el, myCard(true), h('p.tip', t('mate_dhib')), castList(), voice.el, count.el,
        h('div.dock.stick.two', h('button.second', { type: 'button', onclick: () => { drafts().claiming = true; refresh(); } }, t('dbClaim')), hurry)),
      update,
    };
  }

  // ---------- the vote ----------

  function judge() {
    const s = state();
    if (s.role === 'late') return lateScreen();
    const d = drafts();
    if (s.vote && !d.editing) {
      const wait = waitList();
      const nobody = s.vote === 'none';
      return {
        el: h('main.play.dhib', clock(), h('div.stage.idle', nobody ? sign('plain', 'huge') : headOf(player(s.vote), 'huge'), said('h1.ask', nobody ? t('dbVotedNone') : t('dbVoted', { name: nameOf(s.vote) }))),
          h('div.dock', wait.el, h('button.plain', { type: 'button', onclick: () => { d.editing = true; d.who = s.vote; refresh(); } }, t('nkEdit')))),
        update: wait.update,
      };
    }
    const ok = h('button.main', { type: 'button', onclick: () => go() });
    const none = h('button.second.peace', { type: 'button', onclick: () => { tap(); d.who = 'none'; check(); } }, t('dbNobody'));
    const go = () => {
      if (!d.who) return;
      d.editing = false;
      tap();
      play({ do: 'vote', id: d.who });
      if (state().vote === d.who) refresh();
    };
    d.flush = go;
    const list = faces(others(), (id) => d.who === id, (id) => { d.who = id; check(); }, (id) => (state().claims[id] ? t(state().claims[id]) : ''));
    const check = () => {
      list.update();
      none.setAttribute('aria-pressed', String(d.who === 'none'));
      ok.disabled = !d.who;
      ok.textContent = !d.who ? t('dbPick') : d.who === 'none' ? t('dbVoteNone') : t('dbVote', { name: nameOf(d.who) });
    };
    check();
    narrator('judge'); // aloud
    return {
      el: h('main.play.dhib', clock(), h('div', h('h1.ask.near', t('dbWho')), h('p.tip', t('dbWhoTip'))), list.el, none, h('div.dock.stick', ok)),
      update: list.update,
    };
  }

  // ---------- the morning after ----------

  function storyText(x) {
    const name = nameOf(x.by);
    if (x.k === 'pack') return t('st_pack', { names: names([x.by, ...x.ids]) });
    if (x.k === 'rug') return t('st_rug', { name, roles: roles(x.roles) });
    if (x.k === 'seen') return t('st_seen', { name, other: nameOf(x.id), role: t(x.role) });
    if (x.k === 'got') return t('st_got', { name, other: nameOf(x.id), role: t(x.role) });
    if (x.k === 'mixed') return t('st_mixed', { name, a: nameOf(x.ids[0]), b: nameOf(x.ids[1]) });
    return x.k === 'walked' ? t('st_walked', { name, role: t(x.role) }) : null;
  }

  function dawn() {
    const s = state();
    const d = drafts();
    if (!d.open) {
      d.timer ??= setTimeout(() => { d.open = true; refresh(); }, DOOR_MS);
      return { el: h('main.play.dhib', h('div.stage.idle', art(window.ART.drummer('huge')), h('h1.ask', t('dbDoor')))) };
    }
    const { why, out, shot, winners, fled } = s.end;
    const gone = [...out, ...shot];
    const line = narrator(why);
    /** Small heads: those who voted for this one. */
    const voters = (id) => s.seats.filter((x) => s.votes[x] === id).map((x) => headOf(player(x)));
    const card = (id) => h(`li${winners.includes(id) ? '.glad' : ''}${gone.includes(id) || id === fled ? '.out' : ''}${id === s.you ? '.me' : ''}`,
      headOf(player(id)), h('div', said('b', nameOf(id)), s.dealt[id] === s.now[id] ? null : h('small', t('dbWas', { role: t(s.dealt[id]) })), voters(id).length ? h('span.voters', t('dbVoters'), voters(id)) : null),
      h('span.now', sign(s.now[id]), h('small', t(s.now[id]))), s.deltas[id] ? plus(s.deltas[id]) : h('bdi.num', ''));
    // Every pair of wolves once, then the rest in the order of the night.
    const story = s.notes.filter((x, i) => x.k !== 'pack' || s.notes.findIndex((y) => y.k === 'pack') === i).map(storyText).filter(Boolean);
    const [most, n] = Object.entries(s.hits).sort((a, b) => b[1] - a[1])[0] ?? [];
    const foot = h('div.dock.stick');
    const update = () => hostFoot(foot, t(s.round >= s.rounds ? 'buzzEnd' : 'dbNext'), nextStep);
    update();
    return {
      el: h('main.play.dhib', line,
        h('div.stage.outside', gone.length ? h('div.whose', gone.map((id) => h('span', headOf(player(id), 'big'), sign(s.now[id])))) : null,
          said('p.tip.big', out.length ? t('dbOut', { names: names(out) }) : fled ? nameOf(fled) : t('dbNoOut')),
          shot.length ? said('p.tip', t('dbShot', { names: names(shot) })) : null),
        h('section.morning', h('p.label', t('dbCards')), h('ul', [...s.seats, ...(fled ? [fled] : [])].sort((a, b) => (s.deltas[b] ?? 0) - (s.deltas[a] ?? 0)).map(card)),
          h('p.under', h('span', t('dbRug')), s.rug.map((k) => h('span', sign(k), h('small', t(k)))))),
        h('section.story', h('p.label', t('dbStory')), h('ul', story.map((x) => said('li', x)), n > 1 ? said('li', t('dbPillows', { name: nameOf(most), n })) : null)),
        foot),
      update,
    };
  }

  return {
    screens: { deal, night, day, judge, dawn },
    ground() {
      const s = state();
      if (s.phase === 'dawn') return !drafts().open ? 'ink' : { free: 'plum', clown: 'pink', wrong: 'orange' }[s.end.why] ?? 'leaf';
      return { deal: 'plum', night: 'ink', day: 'sky', judge: 'orange' }[s.phase];
    },
    key() {
      const s = state();
      if (!PHASES.includes(s.phase)) return '';
      const d = drafts();
      const parts = {
        deal: [d.sent, s.again], night: [s.job], day: [d.claiming, d.claiming && s.claims[s.you], s.seats, s.mine],
        judge: [s.vote, d.editing, s.seats], dawn: [d.open],
      }[s.phase];
      return JSON.stringify([s.role, getLang(), parts]);
    },
  };
}
