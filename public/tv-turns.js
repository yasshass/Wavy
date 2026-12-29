// The TV during the games against the clock: a small theatre, and a couscoussier that tells
// the time by boiling. Like tv.js, it only knows what everybody in the room may see, and it is
// written for Chrome 38 (2014).
(function () {
  'use strict';

  var ART = window.ART;
  var INK = '#0b1b33';

  var texts = {
    fisa3: ['فيسع فيسع', 'Fisa3 fisa3'],
    mamnou3: ['ما تقولهاش!', 'Ma t9oulhech!'],
    wraya: ['شكون ورايا؟', 'Chkoun wraya?'],
    mathal: ['مثل بلا كلام', 'Mthal bla klem'],
    teamsTitle: ['شكون مع شكون؟', 'Chkoun m3a chkoun?'],
    teamsHow: ['فريقك ما عجبكش؟ بدّلو من تلفونك.', 'Fri9ek ma 3ajbekch? Baddlou men talifounek.'],
    turnOf: ['الدور على {a}', 'Eddour 3la {a}'],
    button: ['كي تحضرو، الزرّ في تلفون {a}', 'Ki ta7dhrou, ezzorr fi talifoun {a}'],
    say: ['جولة الحكاية', 'Jawlet el 7keya'],
    one: ['جولة الكلمة الوحدة', 'Jawlet el kelma el wa7da'],
    mime: ['جولة بلا صوت', 'Jawla bla sout'],
    back: ['ضهرك للتلفزة يا {a}!', 'Dhahrek lettalvza ya {a}!'],
    found: ['«{a}» خرجت!', '«{a}» 5arjet!'],
    slip: ['هربت كلمة!', 'Harbet kelma!'],
    slipNear: ['كلمة ممنوعة', 'Kelma mamnou3a'],
    toGo: ['باقي {a}', 'Be9i {a}'],
    over: ['وفى الوقت!', 'Wfa el wa9t!'],
    pts0: ['حتّى نقطة، أما ضحكنا', '7atta no9ta, ama dh7akna'],
    pts1: ['نقطة', 'No9ta'],
    pts2: ['نقطتين', 'No9tin'],
    ptsFew: ['{a} نقاط', '{a} n9at'],
    ptsMany: ['{a} نقطة', '{a} no9ta'],
    ptsLess: ['ناقص {a}', 'Ne9es {a}'],
    zero: ['مازلنا في الصفر', 'Mazelna fessfer'],
    nothing: ['حتّى كلمة! الكسكاس هو اللي غلب.', '7atta kelma! El keskes houa elli 8leb.'],
    nextPass: ['نفس الكلمات يرجعو: {a}!', 'Nafs el klem yarj3ou: {a}!'],
    star: ['نجوم القعدة: {a}', 'Njoum el 9a3da: {a}']
  };

  // What Si Bambalouni says, on top of what he already says in tv.js.
  var says = {
    teams: [
      ['الفرق بالقرعة. الشكاوي عند الكسكاس.', 'El for9 bel 9or3a. Echchkewi 3and el keskes.'],
      ['نفس الفريق، نفس الكنبة. هيّا تحرّكو!', 'Nafs el fri9, nafs el kanaba. Hayya t7arrkou!']
    ],
    say: [
      ['الكلمة عند {a}. أنا ما شفت شي.', 'El kelma 3and {a}. Ena ma cheft chay.'],
      ['حتّى الجيران بداو يخمّنو.', '7atta ejjiran bdew y5ammnou.'],
      ['التفسير بالكلام، والتأكيد باليدّين.', 'Ettafsir bel klem, wetta2kid bel yeddin.']
    ],
    one: [
      ['كلمة وحدة، موش قصيدة!', 'Kelma wa7da, mouch 9asida!'],
      ['كلمة وحدة. الباقي نخلّيوه للقهوة.', 'Kelma wa7da. El be9i n5alliwah lel 9ahwa.']
    ],
    mamnou3: [
      ['الزمّارة حاضرة، والوذنين حاضرين.', 'Ezzommara 7adhra, wel wednin 7adhrin.'],
      ['اللسان يسبق العقل. اسألوني أنا.', 'Ellsen yosbo9 el 3a9l. Es2elouni ena.']
    ],
    wraya: [
      ['إيه ولّا لا برك! موش محاضرة.', 'Ih walla la bark! Mouch mou7adhra.'],
      ['اللي يدور للتلفزة، يغسل الماعن ليلتين.', 'Elli ydour lettalvza, ya8sel el me3en liltin.'],
      ['ما تجاوبوش بعينيكم. تفهم كل شي!', 'Ma tjawbouch b 3inikom. Tfham kol chay!']
    ],
    mathal: [
      ['جدّتي تعرفو من أوّل كلمة.', 'Jaddti ta3rfou men awwel kelma.'],
      ['المثل قديم، والتمثيل جديد.', 'El mthal 9dim, wettamthil jdid.'],
      ['قولو أيّ حاجة. ساعات تخرج.', '9oulou ayy 7aja. Se3at to5rej.']
    ]
  };

  var K = 1280 / 956; // from the drawing of the theatre to the stage
  var BAR = 632; // where the white bar with the scores begins

  window.turnsOnTv = function (tv) {
    var h = tv.h, drawn = tv.drawn, said = tv.said, t = tv.t, head = tv.head, person = tv.person, later = tv.later, drum = tv.drum;
    var SCREENS = {};

    function word(w) { return w[tv.lang() ? 'lt' : 'ar']; }
    function s() { return tv.state(); }
    function actor() { return person(s().actor); }
    function teamName(i) { return ART.teams[i][tv.lang() ? 'lt' : 'ar']; }
    /** Inline styles in the page are forbidden, so colours are set one by one. */
    function dyed(el, i) { el.style.background = ART.teams[i].color; el.style.color = ART.teams[i].ink; return el; }

    function points(n) {
      var a = Math.abs(n);
      if (n < 0) return t('ptsLess', { a: a });
      return t(a > 10 ? 'ptsMany' : a > 2 ? 'ptsFew' : 'pts' + a, { a: n });
    }

    // ---------- the theatre ----------

    function svg(body, width, height) {
      return '<svg viewBox="0 0 ' + width + ' ' + height + '" width="' + Math.round(width * K) + '" height="' + Math.round(height * K) + '">' + body + '</svg>';
    }
    function backstage() {
      return drawn('div.at', { left: 0, top: 0 }, svg('<path d="M478 0L240 528H716Z" fill="#6b2355"/><ellipse cx="478" cy="440" rx="265" ry="32" fill="#ffe08a"/>'
        + '<path d="M0 0H170Q150 260 60 420 40 470 0 480ZM956 0H786Q806 260 896 420 916 470 956 480Z" fill="#d0186a" stroke="' + INK + '" stroke-width="6"/>'
        + '<path d="M50 0Q50 240 20 400M110 0Q100 240 40 410M906 0Q906 240 936 400M846 0Q856 240 916 410" fill="none" stroke="#8d0b45" stroke-width="7"/>', 956, 528));
    }
    function pelmet() {
      return drawn('div.at', { left: 0, top: -6 }, svg('<path d="M0 0H956V44Q900 78 844 44 788 78 732 44 676 78 620 44 564 78 508 44 452 78 396 44 340 78 284 44 228 78 172 44 116 78 60 44 30 66 0 44Z" fill="#ffc21a" stroke="'
        + INK + '" stroke-width="6"/>', 956, 82));
    }
    function drape(side) {
      var folds = '', i;
      for (i = 1; i < 7; i++) folds += 'M' + i * 70 + ' 0V480';
      return drawn('div.drape.' + side, null, svg('<path d="M0 0H480V480H0Z" fill="#d0186a" stroke="' + INK + '" stroke-width="6"/><path d="' + folds + '" fill="none" stroke="#8d0b45" stroke-width="7"/>', 480, 480));
    }
    /** Both halves of the curtain. They open by themselves when the turn begins. */
    function curtain(opens) {
      var both = [drape('one'), drape('two')];
      if (opens) {
        later(250, function () { drum('dum'); both[0].className += ' open'; both[1].className += ' open'; });
      }
      return both;
    }

    /** The white bar at the bottom: the teams, or the player who is on stage. */
    function bar() {
      var box = h('div.scorebar');
      return {
        el: box,
        update: function () {
          box.innerHTML = '';
          if (!s().teams) {
            tv.add(box, h('p.mid.program', null, t(s().pick), ' · ', t('round', { a: s().round, b: s().rounds })));
            return;
          }
          s().teams.forEach(function (x, i) {
            if (!x.ids.length && !x.score) return;
            box.appendChild(dyed(h('span.teamchip' + (i === s().side ? '.on' : ''), null, teamName(i), ' ', h('b', null, h('bdi', { dir: 'ltr' }, x.score))), i));
          });
        }
      };
    }

    /** The couscoussier. It boils faster and faster, and spills over when the time is up. */
    function pot(left, top, width) {
      var k = width / 236;
      var el = drawn('div.pot.at', { left: left, top: top, width: width, height: Math.round(width * 1.127) },
        '<svg viewBox="0 -40 240 270" width="' + width + '" height="' + Math.round(width * 1.127) + '"><g class="steam"><path d="M60 20q-26-18 0-40M120 12q-28-20 0-44M180 20q-26-18 0-40" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/></g>'
        + '<g class="lid"><path d="M44 62Q120-6 196 62Z" fill="#ffe08a" stroke="' + INK + '" stroke-width="7"/><path d="M36 60H204L190 110H50Z" fill="#b9c8d8" stroke="' + INK + '" stroke-width="7"/></g>'
        + '<path d="M46 110H194Q226 210 120 218 14 210 46 110Z" fill="#8ea4ba" stroke="' + INK + '" stroke-width="7"/><circle cx="120" cy="162" r="43" fill="#fff" stroke="' + INK + '" stroke-width="7"/></svg>');
      var secs = h('div.potsecs', { left: Math.round(74 * k), top: Math.round(163 * k), width: Math.round(88 * k), lineHeight: Math.round(82 * k), fontSize: Math.round(56 * k) });
      el.appendChild(secs);
      var before = null;
      (function draw() {
        var left_ = tv.left();
        if (left_ === null) return;
        var n = Math.min(s().seconds, Math.ceil(left_ / 1000));
        if (n !== before) {
          secs.textContent = n;
          if (before !== null && n <= 5 && n > 0) drum('tak');
          el.className = 'pot at' + (n <= 0 ? ' spill' : n <= 10 ? ' boil' : '');
          before = n;
        }
        if (left_ > 0) later(100, draw);
        else timeUp();
      }());
      return el;
    }

    function timeUp() {
      if (document.getElementById('over')) return;
      drum('over');
      document.getElementById('stage').appendChild(h('div.big', { id: 'over' }, t('over')));
    }

    /** Shows what has just happened, once: a word that was found, or one that slipped out. */
    function watcher(box) {
      var seen = s().turn.n;
      return function () {
        var turn = s().turn;
        if (turn.n === seen) return;
        seen = turn.n;
        var last = turn.last;
        if (last && last.kind === 'ok') {
          drum('found');
          var note = h('div.foundit.box.pop', null, last.by && head(person(last.by), 64), h('span', null, t('found', { a: said(word(last.text)) })));
          box.innerHTML = '';
          box.appendChild(note);
          later(5000, function () { if (note.parentNode) note.parentNode.removeChild(note); });
        }
        if (last && last.kind === 'buzz') horn(last);
      };
    }

    function horn(last) {
      drum('horn');
      var old = document.getElementById('horn');
      if (old) old.parentNode.removeChild(old);
      var line = h('p.big.mid', { fontSize: 120 }, last.slip ? said(word(last.slip)) : t('slipNear'));
      var el = h('div', { id: 'horn' }, h('p.big.mid', { fontSize: 56 }, t('slip')), line);
      document.getElementById('stage').appendChild(el);
      tv.fit(line, 120, 50, 170);
      later(2600, function () { if (el.parentNode) el.parentNode.removeChild(el); });
    }

    function onStage(top, size, left) {
      var p = actor();
      var el = head(p, size);
      el.style.webkitTransform = el.style.transform = 'rotate(-9deg)';
      return [h('div.at', { left: left, top: top }, el), h('div.at.mid', { left: left - 70, top: top + size + 8, width: size + 140 }, tv.label('span.stagename', p.name))];
    }

    // ---------- screens ----------

    SCREENS.teams = function () {
      var box = h('div');
      tv.show('blue', function () {
        var all = s().teams;
        var wide = Math.min(420, Math.floor((1200 - 20 * (all.length - 1)) / all.length));
        var left = (1280 - wide * all.length - 20 * (all.length - 1)) / 2;
        var most = Math.max.apply(null, all.map(function (x) { return x.ids.length; }).concat(3));
        var tall = Math.min(84, Math.floor(350 / most));
        box.innerHTML = '';
        all.forEach(function (x, i) {
          box.appendChild(h('div.teambox.box', { left: left + i * (wide + 20), top: 140, width: wide, height: 82 + tall * most },
            dyed(h('div.big.mid.teamhead', null, teamName(i)), i),
            x.ids.map(function (id) {
              var p = person(id);
              var name = tv.label('span.palname', p.name);
              var leads = s().captains && s().captains[i] === id;
              name.style.maxWidth = wide - tall - (leads ? 44 + tall : 44) + 'px';
              return h('div.pal', { height: tall, lineHeight: tall - 2, fontSize: Math.min(28, tall * 0.42) }, head(p, tall - 12), name, leads && drawn('span.leads', { width: tall - 18, height: tall - 18 }, ART.sign('cap')));
            })));
        });
      }, [
        h('h1.big.at.mid', { left: 60, top: 30, width: 1160, fontSize: 74 }, t('teamsTitle')),
        box,
        tv.host(60, 590, 120, tv.quip('teams'), { left: 200, top: 600, width: 480 }),
        h('p.at.mid', { left: 720, top: 616, width: 520, fontSize: 27 }, h('strong', null, t(s().captains ? 'mapHow' : 'teamsHow')))
      ]);
    };

    SCREENS.ready = function (again) {
      var v = s();
      var p = actor();
      var scores = bar();
      var title = h('h1.big.at.mid', { left: 140, top: 112, width: 1000, fontSize: 76 }, t(v.pick === 'wraya' ? 'back' : 'turnOf', { a: said(p.name) }));
      tv.show('show', scores.update, [
        backstage(), curtain(false), title,
        v.pass && h('div.at.mid', { left: 240, top: 222, width: 800 }, h('span.chip.gold', null, t(v.pass))),
        h('div.at', { left: 520, top: 296 }, head(p, 220)),
        h('p.at.mid.shade', { left: 290, top: 548, width: 700 }, t('button', { a: said(p.name) })),
        tv.host(960, 400, 170, v.dare ? word(v.dare) : tv.quip(v.pass || v.pick, { a: said(p.name) }), { left: 890, top: 214, width: 340 }),
        pelmet(), scores.el
      ]);
      tv.fit(title, 76, 40, 100);
      if (!again) drum('tak');
    };

    /** One performs, one word after the other: the word itself never gets here. */
    function telling(again) {
      var v = s();
      var scores = bar();
      var news = h('div.at', { left: 236, top: 176, width: 300 });
      var watch = watcher(news);
      var toGo = h('span.chip.at', { left: 40, top: 655 });
      tv.show('show', function () {
        scores.update();
        watch();
        if (s().toGo === undefined) toGo.style.display = 'none';
        else { toGo.innerHTML = ''; tv.add(toGo, t('toGo', { a: s().toGo })); }
      }, [
        backstage(),
        h('p.big.at.mid.gold', { left: 290, top: 112, width: 700, fontSize: 50 }, t(v.pass || v.pick)),
        pot(472, 204, 336), onStage(330, 170, 250), news,
        tv.host(930, 414, 175, v.dare ? word(v.dare) : tv.quip(v.pass || v.pick, { a: said(actor().name) }), { left: 850, top: 218, width: 330 }),
        !again && curtain(true), pelmet(), scores.el, toGo
      ]);
    }

    /** The card is shown to everybody, behind the back of the one who has to find it. */
    function behind() {
      var p = actor();
      var halves = h('div');
      var score = h('span.chip.at', { left: 40, top: 640 });
      var n = 0, got = '';
      tv.show('sun', function () {
        var v = s();
        if (!v.card) return;
        var now = v.card.got.join();
        if (n && (v.turn.n !== n ? v.turn.last && v.turn.last.kind === 'ok' : now !== got)) drum('found');
        if (v.turn.n !== n || now !== got) {
          halves.innerHTML = '';
          v.card.halves.forEach(function (x, i) {
            var line = h('div.half.box.big' + (v.card.got[i] ? '.got' : '') + (v.turn.n !== n ? '.pop' : ''), { top: i ? 330 : 122, height: 190 }, h('div', { height: 176, fontSize: 120 }, said(word(x))));
            halves.appendChild(line);
            tv.fit(line.firstChild, i ? 104 : 126, 50, 176);
          });
          n = v.turn.n;
          got = now;
        }
        score.innerHTML = '';
        tv.add(score, v.turn.points ? points(v.turn.points) : t('zero'));
      }, [
        tv.clock(),
        h('h1.big.at.mid', { left: 140, top: 26, width: 1000, fontSize: 60 }, t('back', { a: said(p.name) })),
        halves,
        h('div.at', { left: 575, top: 536 }, head(p, 130)),
        drawn('div.at', { left: 490, top: 588 }, '<svg viewBox="0 80 300 100" width="300" height="140"><path d="M20 180V104Q22 84 44 84H256Q278 84 280 104V180Z" fill="#1463b8" stroke="' + INK
          + '" stroke-width="7"/><path d="M66 100V180M108 100V180M150 100V180M192 100V180M234 100V180" stroke="#0c4687" stroke-width="6"/></svg>'),
        score,
        tv.host(1110, 560, 140, tv.quip('wraya'), { left: 800, top: 572, width: 310 })
      ]);
      later(Math.max(0, tv.left()), timeUp);
    }

    /** A proverb: empty boxes that light up, word after word. */
    function boxes(again) {
      var row = h('div.words.at', { left: 236, top: 122, width: 808 });
      var scores = bar();
      var before = null;
      tv.show('show', function () {
        var v = s();
        scores.update();
        if (!v.card || (before && before.join() === v.card.lit.join())) return;
        var many = v.card.words.length;
        var size = many > 8 ? 42 : many > 6 ? 50 : many > 4 ? 58 : many > 3 ? 68 : 72;
        row.innerHTML = '';
        v.card.words.forEach(function (w, i) {
          var fresh = before && v.card.lit[i] && !before[i];
          if (fresh) drum('found');
          row.appendChild(h('span.word' + (w ? '.lit' : '') + (fresh ? '.pop' : ''), { height: size * 1.9, lineHeight: size * 1.7, fontSize: size, minWidth: size * 2.6 }, w && said(word(w).replace(/[\u060c,]$/, ''))));
        });
        before = v.card.lit;
      }, [
        backstage(), row, pot(548, 432, 176), onStage(436, 130, 330),
        tv.host(1060, 452, 145, tv.quip('mathal'), { left: 760, top: 470, width: 296 }),
        !again && curtain(true), pelmet(), scores.el
      ]);
    }

    SCREENS.turn = function (again) {
      var pick = s().pick;
      if (pick === 'wraya') behind(); else if (pick === 'mathal') boxes(again); else telling(again);
    };

    SCREENS.recap = function (again) {
      var p = actor();
      var list = h('div');
      var title = h('div.big.at.mid', { left: 190, top: 110, width: 900, fontSize: 62 });
      var scores = bar();
      tv.show('show', function () {
        var r = s().recap;
        title.innerHTML = '';
        tv.add(title, [said(p.name), ': ', points(r.points)]);
        tv.fit(title, 62, 34, 78);
        scores.update();
        list.innerHTML = '';
        if (!r.log.length) {
          list.appendChild(h('div.box.at.mid.big', { left: 290, top: 300, width: 700, padding: 30, fontSize: 48 }, t('nothing')));
          return;
        }
        var cols = r.log.length > 6 ? 2 : 1;
        var rows = Math.ceil(r.log.length / cols);
        var tall = Math.min(64, Math.floor(396 / rows));
        var wide = cols < 2 ? 760 : r.log[0].halves ? 1160 : 1000;
        list.appendChild(h('div.box.at.told', { left: (1280 - wide) / 2, top: 212, width: wide, height: rows * tall + 10 }, r.log.map(function (e, i) {
          var ok = e.kind === 'ok';
          var li = h('div.toldline' + (ok ? '.ok' : '') + (i % rows ? '' : '.first'), { top: (i % rows) * tall, width: (wide - 10) / cols, height: tall, lineHeight: tall - 3, fontSize: Math.min(cols < 2 ? 30 : r.log[0].halves ? 24 : 27, tall * 0.52) },
            e.halves
              ? e.halves.map(function (x, k) { return h('span.halfline' + (e.got[k] ? '.ok' : ''), null, said(word(x)), ' '); })
              : [said(word(e.text)), e.slip && h('span.slip', null, said(word(e.slip)))],
            e.by && ok && h('span.finder', { top: 3 }, head(person(e.by), tall - 10)));
          li.style[tv.lang() ? 'left' : 'right'] = Math.floor(i / rows) * (wide - 10) / cols + 'px';
          return li;
        })));
      }, [
        backstage(), curtain(false), title, list, h('div.at', { left: 70, top: 92 }, head(p, 108)), pelmet(), scores.el
      ]);
      if (!again && s().recap.points > 0) drum('yes');
    };

    /** Under the race of the teams: what comes next. */
    function nextPass() {
      var passes = s().settings.passes;
      return passes && passes[s().round] ? t('nextPass', { a: t(passes[s().round]) }) : null;
    }

    /** The ones who told and found the most, whatever the team. */
    function stars() {
      var all = s().stars || {};
      var most = 0, id;
      for (id in all) most = Math.max(most, all[id]);
      var best = s().players.filter(function (p) { return !p.left && most > 0 && all[p.id] === most; }).slice(0, 3);
      return best.length ? t('star', { a: tv.names(best) }) : null;
    }

    return { screens: SCREENS, teamName: teamName, nextPass: nextPass, stars: stars };
  };
  window.turnsOnTv.texts = texts;
  window.turnsOnTv.says = says;
}());
