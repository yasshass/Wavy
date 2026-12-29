// The TV during a soirée, between two games: who is the chef, what is served, who leads the
// evening. The chef's cards are on their phone only: the server does not send them here.
// Written for Chrome 38 (2014), like tv.js.
(function () {
  'use strict';

  var ART = window.ART;

  var texts = {
    menu: ['منيو السهرة', 'Menu essahra'],
    min: ['{a} دق', '{a} min'],
    hm: ['{a}س {b}دق', '{a}h {b}min'],
    gameNo: ['لعبة {a} من {b}', 'Lo3ba {a} men {b}'],
    chefIs: ['الشاف توّا', 'Echef tawa'],
    chefWait: ['اللعبة والقيمة في يدّ الشاف', 'Ello3ba wel 9ima fi yedd echef'],
    chefPicked: ['اختيار الشاف: {a}', 'E5tiyar echef: {a}'],
    bites: ['بريكات', 'Brikat'],
    biteNo: ['بريكة {a} من {b}', 'Brika {a} men {b}'],
    onTable: ['{a} نقطة على الطاولة', '{a} no9ta 3attawla'],
    sweet: ['التحلية', 'Etta7liya'],
    bigGame: ['الشاف يلعبها كبيرة: دوبل ولّا بلاش', 'Echef yel3abha kbira: double walla blech'],
    waitStart: ['{a}: كي تحبّو تبداو، من التلفون', '{a}: ki t7ebbou tebdew, mettalifoun'],
    needMore: ['لازمكم {a} على الأقلّ. عيّطو للجيران!', 'Lezemkom {a} 3al a9all. 3ayytou lel jiran!'],
    payoff: ['وفوق المعدّل، النقاط ×1.5', 'W fou9 el mo3addel, enn9at ×1.5'],
    raceAll: ['السهرة طويلة، والكسكسي يستنّى', 'Essahra twila, wel kosksi yestanna'],
    raceEnd: ['وصلت الكيران الكل!', 'Weslou el kiran elkoll!'],
    changed: ['{a} · {b} للشاف', '{a} · {b} lel chef'],
    same: ['{a} · ما بدّلت شي للشاف', '{a} · ma baddlet chay lel chef'],
    theBigGame: ['اللعبة الكبيرة', 'Ello3ba el kbira'],
    c_da3wa: ['دعوة ميمتي', 'Da3wet mimti'],
    c_da3waIs: ['نقاط الشاف ما تطيحش تحت المعدّل', 'No9at echef ma tti7ech ta7t el mo3addel'],
    c_marqa: ['زيد المرقة', 'Zid el mar9a'],
    c_marqaIs: ['20% من القيمة زايدة', '20% mel 9ima zeyda'],
    c_barred: ['برّاد تاي آخر', 'Barred tay e5er'],
    c_barredIs: ['30 ثانية زايدة في دور الشاف', '30 thenya zeyda fi dour echef'],
    c_for9a: ['الفرق على ذوق الشاف', 'El for9 3la dhou9 echef'],
    c_for9aIs: ['الاعتراضات عند الجيران', 'El e3tiradhat 3and ejjiran'],
    c_kar: ['الكار ماشية!', 'El kar mechya!'],
    c_karIs: ['نصف الوقت برك في دور الشاف', 'Nosf el wa9t bark fi dour echef'],
    c_kelma: ['بلا فلسفة', 'Bla falsafa'],
    c_kelmaIs: ['جواب الشاف كلمة وحدة برك', 'Jaweb echef kelma wa7da bark'],
    c_cap: ['الشاف هو القبطان', 'Echef houwa el 9obtan'],
    c_capIs: ['في الطرح الأوّل، ما ثمّاش هروب', 'Fettar7 el louwel, ma famech hroub'],
    c_ma3en: ['الماعن على الشاف', 'El me3en 3al chef'],
    c_ma3enIs: ['تحت المعدّل، 20% من القيمة تطير', 'Ta7t el mo3addel, 20% mel 9ima ttir']
  };

  var says = {
    menu: [
      ['المنيو حاضر. ناقص كان الجوع.', 'El menu 7adher. Ne9es ken ejjou3.'],
      ['الكوجينة سخنت. شكون مازال ما غسلش يديه؟', 'El koujina s5net. Chkoun mazel ma 8selch yeddih?'],
      ['الليلة ناكلو بالتلفونات. الفرشيطة ما تنفعش.', 'Ellila neklou bettalifounet. El forchita ma tenfa3ch.']
    ],
    chef: [
      ['غطّي التلفون، هريسة تغزر!', '8atti ettalifoun, Harissa to8zer!'],
      ['الشاف يخمّم. حدّ ما يحرّك المغرفة.', 'Echef y5ammem. 7add ma y7arrek el me8rfa.'],
      ['الرشوة بالمقروض مقبولة. بالبقلاوة زادا.', 'Erraswa bel ma9roudh ma9boula. Bel ba9lawa zeda.'],
      ['3 كوارط، وقلب واحد. وكرش واحدة.', '3 kwaret, w 9alb wa7ed. W kerch wa7da.']
    ],
    chefLast: [
      ['{a}: آخر النقاط، أوّل القلوب. والدور وصل!', '{a}: e5er enn9at, awwel el 9loub. Weddour wsel!'],
      ['{a}: الترتيب يدور كيما الطاجين. توّا نقلبوه!', '{a}: ettartib ydour kima ettajin. Tawa na9elbouh!']
    ],
    high: [['ميّة كاملة! شدّوا رواحكم، الكار طلعت.', 'Mya kemla! Cheddou rwa7kom, el kar tal3et.'], ['100؟ الشاف حطّ البرّاد والكيسان الكل على الطاولة!', '100? Echef 7att el barred wel kisen elkoll 3attawla!']],
    middle: [['50: لا سخون لا بارد. كيما التاي بعد الحكايات.', '50: la s5oun la bered. Kima ettay ba3d el 7keyet.']],
    low: [['عشرين؟ بالعقل عليك، ما تفجعناش.', '3echrin? Bel 3a9l 3lik, ma tefja3nech.'], ['20 نقطة: ذوق برك، والباقي للغدوة.', '20 no9ta: dhou9 bark, wel be9i lel 8odwa.']],
    bowl: [['قصعة كاملة! كل واحد بمغرفتو.', '9as3a kemla! Kol wa7ed b me8reftou.'], ['سخونة من الكوجينة. حلّو عينيكم وتلفوناتكم.', 'S5ouna mel koujina. 7ellou 3inikom w talifounetkom.']],
    bites: [
      ['بريكة صغيرة وسخونة. شدّوها بالورقة!', 'Brika s8ira w s5ouna. Cheddouha bel war9a!'],
      ['زوز دقايق وتتاكل. وردّو بالكم من العظمة.', 'Zouz d9aye9 w tettekel. W roddou belkom mel 3adhma.'],
      ['اللي قال «وحدة برك»، ما كمّلهاش عند ميمتي.', 'Elli 9al «wa7da bark», ma kammelhech 3and mimti.']
    ],
    sweet: [['التحلية! اللي قال شبعت، يفيق توّا.', 'Etta7liya! Elli 9al chba3t, yfi9 tawa.'], ['آخر ماكلة. ومن بعدها، الماعن.', 'E5er mekla. W men ba3dha, el me3en.']]
  };

  window.eveningOnTv = function (tv) {
    var h = tv.h, drawn = tv.drawn, said = tv.said, t = tv.t, head = tv.head, person = tv.person, later = tv.later;
    var SCREENS = {};

    function s() { return tv.state(); }
    function e() { return tv.state().evening; }
    function sign(key, left, top, size) { return drawn('div.at', { left: left, top: top, width: size, height: size * 126 / 124 }, ART.sign(key)); }
    function lasting(n) { return n < 60 ? t('min', { a: n }) : t('hm', { a: Math.floor(n / 60), b: n % 60 }); }
    function pointsOf(id) { return e().points[id] || 0; }

    /** Everybody, by the points of the evening. */
    function table() {
      var gains = e().gains || {};
      return tv.here().map(function (p) {
        return { id: p.id, name: p.name, score: pointsOf(p.id), delta: gains[p.id] || 0, color: ART.heads[p.head].color, heads: [p.head] };
      }).sort(function (a, b) { return b.score - a.score; });
    }

    /** In the lobby: how long the evening is, and one small plate for each dish. */
    function menuLine() {
      var box = h('div.at', { left: 430, top: 152, width: 810, height: 70 });
      return {
        el: box,
        update: function () {
          var menu = s().menu, rows = menu.rows;
          var size = Math.min(58, Math.floor(450 / Math.max(1, rows.length)) - 6);
          box.innerHTML = '';
          tv.add(box, [
            h('span.chip.gold', null, t('menu'), ' ', h('bdi', null, lasting(menu.minutes))),
            rows.map(function (r) {
              var kind = r.last ? '.sweet' : { pool: '', bites: '.bites', full: '.bowl' }[r.kind];
              return drawn('i.mini' + (size < 50 ? '.tight' : '') + kind, { width: size, height: size },
                r.kind === 'full' ? ART.game(r.game) : ART.sign(r.kind === 'pool' ? 'toque' : 'brik'));
            })
          ]);
        }
      };
    }

    /** A head with the hat of the chef. */
    function chefHead(p, left, top, size) {
      return h('div.at', { left: left, top: top }, sign('toque', size * 0.15, size * ART.brow(p.head), size * 0.7), h('div.at', { left: 0, top: size * 0.52 }, head(p, size)));
    }

    SCREENS.chef = function (again) {
      var p = person(e().chef);
      var rank = e().no > 0;
      var people = table();
      var last = rank && people.length > 2 && people[people.length - 1].id === p.id;
      var left = rank ? 560 : 290;
      var name = h('h1.big.at.mid', { left: left, top: 400, width: 700 }, said(p.name));
      tv.show('pink', null, [
        rank && tv.standings(people),
        h('span.chip.at', { left: 40, top: rank ? 8 : 26 }, t('gameNo', { a: Math.min(e().no + 1, e().of), b: e().of })),
        h('p.big.at.mid', { left: left, top: 24, width: 700, fontSize: 44 }, t('chefIs')),
        chefHead(p, left + 245, 84, 210), name,
        h('p.at.mid', { left: left, top: 504, width: 700, fontSize: 28 }, t('chefWait')),
        tv.host(left + 10, 560, 130, tv.quip(last ? 'chefLast' : 'chef', { a: said(p.name) }), { left: left + 160, top: 580, width: 530 })
      ]);
      tv.fit(name, 84, 36, 100);
      if (!again) tv.drum('found');
    };

    /** What the card of the chef does, in front of everybody. */
    function effect(now) {
      return [
        now.card && h('div.effect' + (now.risk ? '.risk' : ''), null, h('p.big', { fontSize: 32 }, t('c_' + now.card)), h('p', null, t('c_' + now.card + 'Is')), now.risk && h('p', null, t('payoff'))),
        now.stakes && h('p.effect.risk', null, t('bigGame'))
      ];
    }

    /** The lid is lifted, and there is the next game. */
    SCREENS.dish = function (again) {
      var now = e().now;
      var chef = now.chef ? person(now.chef) : null;
      var x = chef ? 480 : 240;
      var plate = h('div.platter.at', { left: x + 250, top: 70 },
        h('i.dishplate'), drawn('div.meal', null, ART.game(now.game)), drawn('div.lid', null, ART.sign('cloche')));
      var name = h('h1.big.at.mid', { left: x, top: 380, width: 800 }, t(now.game));
      var kind = now.last ? 'sweet' : now.bite ? 'bites' : !chef ? 'bowl' : now.value > 60 ? 'high' : now.value > 30 ? 'middle' : 'low';
      tv.show(now.last ? 'pink' : 'blue', null, [
        h('span.chip.at', { left: x + 40, top: 30 }, t('gameNo', { a: e().no + 1, b: e().of })),
        plate, name,
        h('p.at.mid', { left: x, top: 478, width: 800 },
          now.last && h('span.chip.sweet', null, t('sweet')), now.bite && h('span.chip', null, t('biteNo', { a: now.bite.n, b: now.bite.of })),
          h('span.chip.gold', null, t('onTable', { a: now.value })), h('span.chip', null, lasting(now.minutes))),
        chef && h('div.box.at.mid', { left: 40, top: 116, width: 420, padding: 18, height: 492 }, h('div.at', { left: 143, top: 6 }, chefHead(chef, 0, 0, 124)),
          h('p.chefname', null, t('chefPicked', { a: said(chef.name) })), effect(now)),
        tv.host(x + 60, 560, 130, tv.quip(kind), { left: x + 210, top: 576, width: 540 }),
        h('p.at.mid', { left: chef ? 40 : 1010, top: chef ? 620 : 40, width: chef ? 420 : 240, fontSize: 22 },
          e().enough ? t('waitStart', { a: said(person(s().host).name) }) : t('needMore', { a: now.min }))
      ]);
      tv.fit(name, 88, 40, 96);
      if (again) { plate.className += ' still lifted'; return; }
      tv.drum('dum');
      later(900, function () { plate.className += ' lifted'; tv.drum('found'); });
    };

    SCREENS.tally = function (again) {
      var note = e().note;
      var line = null;
      if (note) {
        var n = note.points - note.base;
        line = t(n ? 'changed' : 'same', {
          a: h('span', null, note.card && t('c_' + note.card), note.card && note.stakes && ' + ', note.stakes && t('theBigGame')),
          b: h('bdi', { dir: 'ltr' }, (n > 0 ? '+' : '\u2212') + Math.abs(n))
        });
      }
      tv.race(again, table(), {
        title: t(e().more ? 'raceAll' : 'raceEnd'), done: e().no, of: Math.max(e().no, e().of), chip: t('gameNo', { a: e().no, b: Math.max(e().no, e().of) }), line: line
      });
    };

    SCREENS.end = function (again) {
      var log = e().log.slice(-10);
      var size = Math.min(58, Math.floor(520 / log.length) - 8);
      tv.podium(again, table(), h('div.at.mid', { left: 560, top: 566, width: 530 }, log.map(function (x) {
        return h('span.won', { width: size }, drawn('i', { width: size, height: size }, ART.game(x.game)), x.best.length > 0 && head(person(x.best[0]), size));
      })));
    };

    return { screens: SCREENS, menuLine: menuLine };
  };
  window.eveningOnTv.texts = texts;
  window.eveningOnTv.says = says;
}());
