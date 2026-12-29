// The phone screens of a soirée: the menu the host composes, then between two games the chef
// who chooses, the dish that is served, and the ranking. See soiree/evening.js on the server.
import { t, has, isolate } from './i18n.js';
import { h, said, art, headOf } from './ui.js';

const PHASES = ['chef', 'dish', 'tally', 'end'];
const sign = (key) => art(window.ART.sign(key));
const gameArt = (key) => art(window.ART.game(key));

/** Minutes, on one line. */
const lasting = (n) => (n < 60 ? t('min', { n }) : n % 60 ? t('hm', { h: Math.floor(n / 60), m: n % 60 }) : t('hours', { h: n / 60 })).replace(/ /g, '\u00a0');

export function soireeScreens(app) {
  const { state, drafts, send, player, amHost, dialog, watch, hostFoot, nextStep, ranking, rain, choice, settingsRows, how, store } = app;
  const cook = (m) => send({ t: 'menu', ...m });
  const play = (what) => send({ t: 'play', step: state().step, ...what });
  const row = (id) => state().menu?.rows.find((r) => r.id === id);
  const kindOf = (r) => (r.last ? 'sweet' : { pool: 'plate', bites: 'bites' }[r.kind] ?? 'bowl');
  const nameOf = (r) => (r.kind === 'full' ? t(r.game) : t(r.kind === 'pool' ? 'plate' : 'bites'));

  // ---------- the menu ----------

  function dishes(onpick) {
    const { menu } = state();
    const total = Math.max(1, menu.points);
    return menu.rows.map((r) => {
      const share = h('i.share');
      share.style.width = `${100 * r.value / total}%`;
      const about = [
        r.last ? t('sweet') : r.kind === 'full' ? t('bowl') : null,
        r.kind === 'full' ? t(`size_${r.size}`) : t(r.kind === 'pool' ? 'turnsIs' : 'bitesAre', { n: r.turns }),
        lasting(r.minutes),
      ].filter(Boolean).join(' · ');
      const can = onpick && (r.edit || r.move || r.drop);
      return h(`${can ? 'button' : 'div'}.dish.${kindOf(r)}${r.state ? `.${r.state}` : ''}`, can ? { type: 'button', onclick: () => onpick(r.id) } : {},
        h(`span.pics${r.kind === 'full' ? '' : `.many${r.games.length > 9 ? '.more' : ''}`}`, r.kind === 'full' ? gameArt(r.game) : r.games.map(gameArt)),
        h('span.what', h('b', nameOf(r)), h('small', about), r.short ? h('small.lack', t('lacks', { n: r.short })) : null),
        h('span.worth', h('b.num', String(r.value)), h('small', t('points'))), share);
    });
  }

  const adders = () => h('div.adders.three', [['full', 'addBowl'], ['pool', 'addPlate'], ['bites', 'addBites']].map(([kind, label]) => h('button.second.small', {
    type: 'button', onclick: () => cook({ do: 'add', kind }),
  }, t(label))));

  function fairness() {
    const { turns, people } = state().menu;
    return turns ? h(`p.fair${turns % people ? '.not' : ''}`, t(turns % people ? 'unfair' : 'fair', { n: turns, p: people })) : null;
  }

  /** In the lobby. Everybody reads it, the host composes. */
  function menuBox() {
    const time = h('span.sum');
    const preset = choice('preset', [45, 90, 120].map((n) => [n, lasting(n)]), (minutes) => cook({ do: 'preset', minutes }));
    const list = h('div.dishes');
    const fair = h('div');
    const add = adders();
    const mine = h('div.adders');
    return {
      el: h('section.card.menucard', h('header', sign('toque'), h('h2', t('menu')), time), preset.el, list, fair, add, mine),
      update() {
        const { menu } = state();
        const host = amHost();
        time.textContent = t('cooking', { time: lasting(menu.minutes) });
        preset.el.hidden = !host;
        preset.set(menu.auto, true);
        list.replaceChildren(...dishes(host ? (id) => dishDialog(id) : null));
        fair.replaceChildren(fairness() ?? '');
        add.hidden = !host || menu.full;
        const saved = host && store.get('menu');
        mine.replaceChildren(
          saved ? h('button.plain', { type: 'button', onclick: () => { try { cook({ do: 'load', dishes: JSON.parse(saved) }); } catch { store.drop('menu'); } } }, t('myMenu')) : '',
          host && !menu.auto && menu.rows.length ? h('button.plain', { type: 'button', onclick: keepMenu }, t('keepMenu')) : '');
      },
    };
  }

  function keepMenu() {
    const plain = state().menu.rows.map(({ kind, game, size, settings, value, own, last, games, turns, cards, stakes, each, level }) => ({
      pool: { kind, games, turns, size, cards, stakes, last },
      bites: { kind, games, turns, each, level, last },
      full: { kind, game, size, settings: size === 'mine' ? settings : null, value: own ? value : null, last },
    }[kind]));
    store.set('menu', JSON.stringify(plain));
    app.toast(t('kept'));
    app.refresh();
  }

  /** Between two games, the host can still change what has not been served. */
  function menuDialog() {
    const list = h('div.dishes');
    const fair = h('div');
    const add = adders();
    const time = h('p.hint');
    const d = dialog(h('h2', t('menu')), time, list, fair, add, h('button.main', { type: 'button', onclick: () => d.close() }, t('gotIt')));
    watch(d, () => {
      const { menu } = state() ?? {};
      if (!menu || !amHost()) { d.close(); return; }
      time.textContent = t('stillCooking', { time: lasting(menu.minutes) });
      list.replaceChildren(...dishes((id) => { d.close(); dishDialog(id, menuDialog); }));
      fair.replaceChildren(fairness() ?? '');
      add.hidden = menu.full;
    });
  }

  function stepper(label, onstep) {
    const n = h('b.num');
    const [less, more] = [-1, 1].map((by) => h('button', { type: 'button', 'aria-label': `${label}: ${t(by < 0 ? 'less' : 'more')}`, onclick: () => onstep(by) }, by < 0 ? '−' : '+'));
    return { el: h('div.stepper', h('b', label), less, n, more), set(value) { n.textContent = value; } };
  }

  function toggle(key, onflip) {
    const input = h('input', { type: 'checkbox', role: 'switch', onchange: () => onflip(input.checked) });
    return { el: h('label.switch', input, h('i', { 'aria-hidden': 'true' }), h('span', h('b', t(key)), h('small', t(`${key}Sub`)))), set(on) { input.checked = on; } };
  }

  /** One dish, with everything the host can choose about it. */
  function dishDialog(id, back) {
    const set = (what) => cook({ do: 'set', id, ...what });
    const body = h('div.inside');
    const title = h('h2');
    const about = h('p.hint');
    const d = dialog(title, about, body, h('button.main', { type: 'button', onclick: () => { d.close(); back?.(); } }, t('bnina')));
    let built = '';
    let parts = [];

    const build = (r) => {
      const list = (some) => some.map((g) => [g.key, t(g.key)]);
      const games = list(state().games);
      const last = [toggle('isLast', (on) => set({ last: on })), (x) => x.last];
      const sizes = (list) => [choice('size', list.map((k) => [k, t(`size_${k}`)]), (size) => set(size === 'mine' ? { settings: {} } : { size })), (x) => x.size];
      if (r.kind === 'pool') {
        const pool = choice('poolGames', games, (v) => { if (v.length) set({ games: v }); else pool.set(row(id).games, true); }, { many: true });
        parts = [
          [pool, (x) => x.games],
          [stepper(t('howManyTurns'), (by) => set({ turns: row(id).turns + by })), (x) => x.turns],
          sizes(['short', 'normal']),
          [toggle('cards', (cards) => set({ cards })), (x) => x.cards],
          [toggle('stakes', (stakes) => set({ stakes })), (x) => x.stakes],
          last,
        ];
      } else if (r.kind === 'bites') {
        const some = choice('biteGames', list(state().games.filter((g) => g.light)), (v) => { if (v.length) set({ games: v }); else some.set(row(id).games, true); }, { many: true });
        parts = [
          [some, (x) => x.games],
          [stepper(t('howManyBites'), (by) => set({ turns: row(id).turns + by })), (x) => x.turns],
          [choice('each', [10, 20, 30, 50].map((n) => [n, String(n)]), (each) => set({ each })), (x) => x.each],
          [choice('level', ['family', 'friends'].map((k) => [k, t(k)]), (level) => set({ level })), (x) => x.level],
          last,
        ];
      } else {
        parts = [
          [choice('pickGame', games, (game) => set({ game }), { wrap: true }), (x) => x.game],
          sizes(['short', 'normal', 'long', 'mine']),
          ...(r.size === 'mine' ? settingsRows(r.game, () => row(id)?.settings ?? {}, (settings) => set({ settings })).map((x) => [x, (y) => x.value(y.settings)]) : []),
          [stepper(t('worth'), (by) => set({ value: Math.max(50, Math.min(500, Math.round(row(id).value / 50 + by) * 50)) })), (x) => x.value],
          last,
        ];
      }
      const move = h('div.adders', [-1, 1].map((by) => h('button.second.small', { type: 'button', onclick: () => cook({ do: 'move', id, by }) }, t(by < 0 ? 'up' : 'down'))));
      const drop = h('button.plain', { type: 'button', onclick: () => cook({ do: 'drop', id }) }, t('dropDish'));
      parts.push([{ el: move, set(on) { move.hidden = !on; } }, (x) => x.move], [{ el: drop, set(on) { drop.hidden = !on; } }, (x) => x.drop]);
      body.replaceChildren(...parts.map(([part]) => part.el));
    };
    watch(d, () => {
      const r = row(id);
      if (!r || !amHost() || !(r.edit || r.move || r.drop)) { d.close(); if (state()?.menu) back?.(); return; }
      const now = `${r.kind} ${r.game} ${r.size === 'mine'}`;
      if (now !== built) { build(r); built = now; }
      title.textContent = nameOf(r);
      about.textContent = `${t(`${kindOf(r)}Sub`)} · ${lasting(r.minutes)} · ${t('worthIs', { n: r.value })}`;
      for (const [part, value] of parts) part.set(value(r), r.edit);
    });
  }

  // ---------- the cards of the chef ----------

  /** A head with the hat of the chef, lower on the heads that are flat. */
  function chefHead(p) {
    const hat = sign('toque');
    hat.style.marginTop = `${100 * window.ART.brow(p.head)}px`;
    return h('span.chefhead', hat, headOf(p, 'huge'));
  }
  /** The words of a card. It speaks to the chef on their own phone, and about the chef on the others. */
  function cardText(card, chefId, end = '') {
    const about = `they_${card}${end}`;
    return t(chefId !== state().you && has(about) ? about : `c_${card}${end}`);
  }
  const effect = (c, chefId = state().you) => (c.card ? h(`span.effect${c.risk ? '.risk' : ''}`, h('b', cardText(c.card, chefId)), h('small', cardText(c.card, chefId, 'Is')), ' ', c.risk ? h('small', t('payoff')) : null) : null);
  const evening = () => state().evening;
  const standing = (gains) => ranking((p) => evening().points[p.id] ?? 0, (p) => gains?.[p.id]);
  const nth = () => {
    const { no, of, now } = evening();
    return h('p.by', t('gameNo', { n: Math.min(no + 1, of), of }), now?.bite ? ` · ${t('biteNo', { n: now.bite.n, of: now.bite.of })}` : null);
  };

  function chef() {
    const { chef: id, stakes } = evening();
    const mine = state().choice;
    const p = player(id);
    if (!mine) {
      const foot = h('div.dock');
      const update = () => foot.replaceChildren(amHost()
        ? h('div.adders', h('button.second.small', { type: 'button', onclick: () => send({ t: 'skip', step: state().step }) }, t('skip', { names: isolate(p.name) })), kitchen()) : '');
      update();
      return {
        el: h('main.play', h('div.idle.chefwait', nth(), chefHead(p), said('h1.ask', t('chefIs', { name: p.name })), h('p.tip', t('chefWait'))),
          evening().no ? standing() : null, foot),
        update,
      };
    }

    const d = drafts();
    const ok = h('button.main', { type: 'button', onclick: () => play({ do: 'choose', card: d.card, value: d.value }) });
    const cards = mine.cards.map((c, i) => h('button.chefcard', {
      type: 'button', onclick: () => { d.card = i; refresh(); },
    }, h('span.which', gameArt(c.game), h('b', t(c.game)), c.value ? h('b.num.printed', String(c.value)) : h('small', lasting(c.minutes))), effect(c)));
    const hand = (mine.hand ?? []).map((v) => h('button.value', { type: 'button', onclick: () => { d.value = v.value; refresh(); } },
      h('b.num', String(v.worth)), h('small', t(`v${v.value}`))));
    const refresh = () => {
      cards.forEach((el, i) => el.setAttribute('aria-pressed', String(d.card === i)));
      hand.forEach((el, i) => el.setAttribute('aria-pressed', String(d.value === mine.hand[i].value)));
      ok.disabled = d.card === undefined || (mine.hand !== null && d.value === undefined);
      ok.textContent = t(!ok.disabled ? 'dare' : mine.hand ? 'pickBoth' : 'pickCard');
    };
    // Only one value left: nothing to think about.
    if (mine.hand?.length === 1) d.value = mine.hand[0].value;
    refresh();
    return {
      el: h('main.play.choose', h('div', h('h1.ask', t('chefYou')), h('p.tip', t('hide'))),
        h('div.chefcards', cards),
        stakes ? h('p.banner', t('bigNow')) : null,
        mine.hand ? [h('p.label', t('hand')), h('div.values', hand)] : null,
        h('div.dock.stick', ok)),
    };
  }

  const kitchen = () => h('button.second.small', { type: 'button', onclick: menuDialog }, t('menu'));

  // ---------- the dish is served ----------

  function dish() {
    const e = evening();
    const { now } = e;
    const p = now.chef ? player(now.chef) : null;
    const foot = h('div.dock.stick');
    const el = h('main.play', h('div.stage.idle.served', nth(),
      h('div.platter', gameArt(now.game), sign('cloche')),
      h('h1.ask', t(now.game)), h('p.tip', t(`${now.game}Sub`)),
      h('p.onTable', now.last ? h('b', t('sweet')) : null, h('b', t('onTable', { n: now.value })), h('span', lasting(now.minutes))),
      p ? h('div.fromchef', headOf(p), h('span', said('b', t('fromChef', { name: p.name })), now.stakes ? h('small', t('stakesSub')) : null), effect(now, now.chef)) : null,
      h('button.plain', { type: 'button', onclick: how }, t('how'))), foot);
    if (!drafts().lifted) setTimeout(() => el.classList.add('lifted'), 500); else el.classList.add('lifted');
    drafts().lifted = true;
    const update = () => {
      const { enough } = evening();
      hostFoot(foot, t('letsEat'), nextStep);
      if (!enough) foot.replaceChildren(h('p.note', t('needMore', { n: now.min })));
      if (amHost()) foot.prepend(h('div.adders', h('button.second.small', { type: 'button', onclick: () => play({ do: 'refuse' }) }, t(p ? 'chefAgain' : 'skipDish')), kitchen()));
    };
    update();
    return { el, update };
  }

  // ---------- the ranking of the evening ----------

  function noteLine({ chef: chefId, card, stakes, base, points }) {
    const what = isolate([card && cardText(card, chefId), stakes && t('bigGame')].filter(Boolean).join(' + '));
    const n = points - base;
    return h('p.banner', t(n ? 'cardGave' : 'cardNone', { card: what, n: `${n > 0 ? '+' : '\u2212'}${Math.abs(n)}` }));
  }

  function tally() {
    const e = evening();
    const foot = h('div.dock.stick');
    const update = () => {
      hostFoot(foot, t(evening().more ? 'nextDish' : 'toEnd'), nextStep);
      if (amHost()) foot.prepend(kitchen());
    };
    update();
    return {
      el: h('main.play', h('h1.ask', t('tally')), h('p.by.mid', t('worthIs', { n: e.now.bite?.total ?? e.now.value }), ' · ', t(e.now.bite ? 'bites' : e.now.game)), standing(e.gains), e.note ? noteLine(e.note) : null, foot),
      update,
    };
  }

  function end() {
    const e = evening();
    const people = state().players.filter((p) => !p.left);
    const best = Math.max(...people.map((p) => e.points[p.id] ?? 0));
    const winners = people.filter((p) => (e.points[p.id] ?? 0) === best);
    const foot = h('div.dock.stick');
    const update = () => hostFoot(foot, t('otherEvening'), nextStep);
    update();
    return {
      el: h('main.play.final', rain(winners),
        h('div.winner', h('div', winners.map((p) => headOf(p, winners.length > 2 ? 'big' : 'huge'))),
          said('h1', t('win', { name: winners.map((p) => isolate(p.name)).join(t('and')) })), h('p.tip', t('prize'))),
        standing(),
        h('p.label', t('wonGames')),
        h('ul.log.card.won', e.log.map((x) => h('li', gameArt(x.game), h('span', t(x.game)), h('span.pals', x.best.slice(0, 4).map((id) => headOf(player(id)))), h('b.num', String(x.value))))),
        foot),
      update,
    };
  }

  return {
    menuBox,
    screens: { chef, dish, tally, end },
    /** What comes after a game: another one, the ranking, or the next small game at once. */
    after() {
      const now = state().evening?.now;
      return !now ? 'again' : now.bite && now.bite.n < now.bite.of ? 'nextBite' : 'toTally';
    },
    /** The chef's card, where it matters during a game. */
    cardOf(id, ...cards) {
      const now = state().evening?.now;
      return now && now.chef === id && cards.includes(now.card) ? h('p.banner', `${cardText(now.card, id)} ${cardText(now.card, id, 'Is')}`) : null;
    },
    key() {
      const s = state();
      if (!PHASES.includes(s.phase)) return '';
      return JSON.stringify([s.evening, s.choice, s.players.map((p) => [p.name, p.head, p.left])]);
    },
  };
}
