// The TV during the games of the pen: grandmother's book, the shutters with somebody behind each,
// the lie meter, and the plates that grow. It only knows what everybody in the room may see: who
// wrote what comes with its unveiling. Written for Chrome 38 (2014), like tv.js.
(function () {
  'use strict';

  var ART = window.ART;
  var INK = '#0b1b33';

  var texts = {
    jadda: ['قاموس جدّتي', '9amous jaddti'],
    nas: ['كيما الناس الكل', 'Kima ennes elkoll'],
    chkoun: ['شكون قالها؟', 'Chkoun 9alha?'],
    kethba: ['زوز كذبات وصحيحة', 'Zouz kethbet w s7i7a'],
    p_ask: ['شنوّة معناها «{a}»؟', 'Chnowwa ma3neha «{a}»?'],
    p_three: ['3 حاجات على روحك: زوز كذب ووحدة صحيحة', '3 7ajet 3la rou7ek: zouz kthob w wa7da s7i7a'],
    p_likeAll: ['موش اللي تحبّوه إنتوما. اللي باش يكتبوه الناس الكل!', 'Mouch elli t7ebbouh entouma. Elli bech yektbouh ennes elkoll!'],
    p_secret: ['الجواب بالحقّ، وفي السرّ', 'El jaweb bel 7a99, w fesserr'],
    p_hide: ['الصحيحة تتخبّى في وسط الكذب', 'Ess7i7a tet5abba fi west el kethb'],
    p_invent: ['كل واحد يخترع معنى يظهر صحيح', 'Kol wa7ed ye5tra3 ma3na yadhher s7i7'],
    p_teller: ['دور {a} من {b}', 'Dour {a} men {b}'],
    p_think: ['صوّتو. البقية يخمّمو بصوت عالي.', 'Sawwtou. El be9ya y5ammemou b sout 3ali.'],
    p_whose: ['شكون ورا كل شبّاك؟', 'Chkoun wra kol chobbek?'],
    p_about: ['3 حاجات على {a}', '3 7ajet 3la {a}'],
    p_meter: ['مقياس الكذب', 'Me9yes el kethb'],
    p_askAway: ['اسألو اللي تحبّو. وحدة برك صحيحة!', 'Es2lou elli t7ebbou. Wa7da bark s7i7a!'],
    p_truth: ['هاذي الصحيحة!', 'Hethi ess7i7a!'],
    p_lieOf: ['كذبة {a}', 'Kethbet {a}'],
    p_ours: ['كذبة سي بمبالوني', 'Kethbet Si Bambalouni'],
    p_believed: ['صدّقوها:', 'Sadd9ouha:'],
    p_found: ['لقاوها:', 'L9awha:'],
    p_nobody: ['حتّى حدّ ما لقاها. جدّتي زعلانة.', '7atta 7add ma l9aha. Jaddti za3lena.'],
    p_rest: ['وهاذم ما صدّقهم حدّ', 'W hethom ma sadda9hom 7add'],
    p_isTrue: ['صحيحة', 'S7i7a'],
    p_isLie: ['كذبة', 'Kethba'],
    p_fooled: ['{b} لـ{a}: كذب محترف!', '{b} l {a}: kthob mo7taref!'],
    p_noFool: ['حتّى حدّ ما غلط. الوجه موش حديد!', '7atta 7add ma 8let. El wejh mouch 7did!'],
    p_mystery: ['شويّة عرفو وشويّة لا: جواب بنين!', 'Chwaya 3arfou w chwaya la: jaweb bnin!'],
    p_open: ['كتاب مفتوح: الكل عرفو!', 'Kteb maftou7: el kol 3arfou!'],
    p_noClue: ['حتّى حدّ ما عرف. سرّ كبير!', '7atta 7add ma 3raf. Serr kbir!'],
    p_same: ['الناس الكل قالو نفس الحاجة!', 'Ennes elkoll 9alou nafs el 7aja!'],
    p_smell: ['{a} لكل واحد تبع الريحة', '{a} l kol wa7ed tba3 erri7a'],
    p_alone: ['ذوق خاصّ برشا. نحترموه.', 'Dhou9 5ass barcha. Ne7termouh.'],
    p_planets: ['كل واحد في كوكب! حتّى صحن ما تعبّى.', 'Kol wa7ed fi kawkeb! 7atta s7an ma t3abba.'],
    p_served: ['الصحون الكل عامرة. حتّى حدّ ما ياكل وحدو.', 'Ess7oun elkoll 3amrin. 7atta 7add ma yekel wa7dou.'],
    p_oneTable: ['طاولة وحدة برك! توّا نجيبو الكسكسي.', 'Tawla wa7da bark! Tawa njibou el kosksi.']
  };

  var says = {
    w_jadda: [
      ['جدّتي تعرف المعنى. وتضحك بالسكات.', 'Jaddti ta3ref el ma3na. W todh7ok bessket.'],
      ['الكذبة المليحة كيما الكسكسي: بالعقل، وبلا حريق.', 'El kethba el mli7a kima el kosksi: bel 3a9l, w bla 7ri9.'],
      ['اكتبو بثقة. حتّى القاموس مرّات يخترع.', 'Ektbou b thi9a. 7atta el 9amous marrat ye5tra3.']
    ],
    w_nas: [
      ['ذوقكم الخاصّ خلّيوه للدار. توّا ذوق الناس.', 'Dhou9kom el 5ass 5alliwh lel dar. Tawa dhou9 ennes.'],
      ['شنوّة باش يقول الجار؟ وجار الجار؟', 'Chnowwa bech y9oul ejjar? W jar ejjar?'],
      ['ما تبعدوش برشا. الصحن قدّامكم.', 'Ma teb3douch barcha. Ess7an 9oddemkom.']
    ],
    w_chkoun: [
      ['احكيو بالحقّ. سي بمبالوني ما يقول لحدّ.', 'E7kiw bel 7a99. Si Bambalouni ma y9oul l 7add.'],
      ['الشبابيك مسكّرة والجيران نايمين. خوذو راحتكم.', 'Echchbebek msakkra wejjiran neymin. 5oudhou ra7etkom.']
    ],
    w_kethba: [
      ['أحسن كذبة هي اللي تنجّم تكون صحيحة.', 'A7sen kethba hiya elli tnajjem tkoun s7i7a.'],
      ['أغرب حاجة صارتلكم؟ هاذي بلاصتها.', 'A8reb 7aja saretelkom? Hethi blasetha.']
    ],
    v_chkoun: [
      ['ثمّة شكون يغزر للسقف. علامة كبيرة.', 'Famma chkoun yo8zer lessa9f. 3lema kbira.'],
      ['الشبابيك مسكّرة، أما الضحكة تتسمع.', 'Echchbebek msakkra, ama edhdho7ka tetsma3.']
    ],
    v_kethba: [
      ['المقياس هذا من السوق. ما نضمنوهش!', 'El me9yes hetha messou9. Ma nedhmnouhch!'],
      ['اسألو: وقتاش؟ وين؟ ومع شكون؟', 'Es2lou: wa9tech? Win? W m3a chkoun?'],
      ['المقياس يطلع ويهبط. كيما سوم الطماطم.', 'El me9yes yatla3 w yahbet. Kima soum ettmatem.']
    ]
  };

  var COLORS = ['#ffc21a', '#cfeefb', '#ff7a2f', '#ffb3cf'];
  var GROUND = { jadda: 'leaf', nas: 'blue', chkoun: 'orange', kethba: 'pink' };

  window.penOnTv = function (tv) {
    var h = tv.h, drawn = tv.drawn, said = tv.said, t = tv.t, head = tv.head, person = tv.person, later = tv.later, drum = tv.drum;

    function s() { return tv.state(); }
    function word(pair) { return pair[tv.lang() ? 'lt' : 'ar']; }
    /** Counted from the side where people start to read. */
    function x(left, width) { return tv.lang() ? left : 1280 - left - width; }
    function plus(n) { return h('bdi', { dir: 'ltr' }, '+' + n); }
    function people(ids) { return ids.map(person); }

    /** The question of the round, whatever the game. */
    function question() {
      if (!s().ask) return t('p_three');
      return s().pick === 'jadda' ? t('p_ask', { a: said(word(s().ask)) }) : said(word(s().ask));
    }
    function chip() {
      return s().rounds > 0 && h('span.chip.at', { left: 1060, top: 30 }, t(s().pick === 'kethba' ? 'p_teller' : 'round', { a: s().round, b: s().rounds }));
    }
    function title(top, tall, from) {
      var el = h('h1.big.at.mid', { left: 130, top: top, width: 900 }, question());
      return { el: el, fit: function () { tv.fit(el, from, 28, tall); } };
    }
    function waiting(props) { return h('p.at.mid.late', props, t('waitHost', { a: said(person(s().host).name) })); }
    /** Everything that was kept for the end of the story. */
    function finish() {
      var all = document.querySelectorAll('#stage .late');
      for (var i = 0; i < all.length; i++) all[i].className += ' on';
    }
    /** What happens, and when: all of it at once when the room has already seen it. */
    function story(again, steps) {
      steps.forEach(function (step) {
        if (again) step[1](true); else later(step[0], function () { step[1](false); });
      });
    }
    /** Heads next to each other, as big as the place allows. */
    function heads(ids, props, most, named, lines) {
      var size = Math.min(most, Math.floor(props.width / Math.max(1, Math.ceil(ids.length / (lines || 1)))) - (named ? 22 : 8));
      return h('div.at.heads', props, people(ids).map(function (p) {
        return h('span', { width: size + (named ? 16 : 4) }, head(p, size), named && size > 50 && tv.label('small', p.name));
      }));
    }
    function voters() {
      var teller = s().laid.teller;
      return tv.marked().filter(function (p) { return p.id !== teller; });
    }

    // ---------- everybody writes ----------

    function write() {
      var pick = s().pick;
      var crowd = tv.crowd({ left: 60, top: 316, width: 1160 }, 104, 6, true);
      var ask = h('h1.big', null, question());
      tv.show(GROUND[pick], function () { crowd.update(tv.marked()); }, [
        h('div.asking.at.mid', { left: 130, top: 34, width: 900, height: 240 }, h('div', null, ask,
          h('p', { fontSize: 30, marginTop: 14 }, t({ jadda: 'p_invent', nas: 'p_likeAll', chkoun: 'p_secret', kethba: 'p_hide' }[pick])))),
        chip(),
        drawn('div.at', { left: 1088, top: 116, width: 130, height: 134 }, ART.game(pick)),
        crowd.el,
        tv.host(90, 564, 130, tv.quip('w_' + pick), { left: 250, top: 592, width: 940 }),
        tv.clock()
      ]);
      tv.fit(ask, 72, 28, 166);
    }

    // ---------- grandmother's book ----------

    function book() {
      return drawn('div.at', { left: 50, top: 112, width: 1180, height: 510 }, '<svg viewBox="0 0 1180 510" width="1180" height="510"><path d="M6 40L590 12 1174 40V504Q880 450 590 506 300 450 6 504Z" fill="#d0186a" stroke="' + INK
        + '" stroke-width="7" stroke-linejoin="round"/><path d="M36 26Q310 -20 590 26 870 -20 1144 26V476Q870 428 590 480 310 428 36 476Z" fill="#fff" stroke="' + INK
        + '" stroke-width="7" stroke-linejoin="round"/><path d="M590 26V480" stroke="' + INK + '" stroke-width="7"/></svg>');
    }

    function number(w, size) {
      return h('b.no', { width: size, height: size, lineHeight: size - 8, borderRadius: size / 2, fontSize: Math.round(size * 0.66), background: 0 }, w + 1);
    }
    function colored(el, w) { el.style.background = COLORS[w % 4]; return el; }

    function meanings(again) {
      var list = s().laid.texts;
      var rows = Math.ceil(list.length / 2);
      var tall = Math.min(136, Math.floor(424 / rows));
      var size = Math.min(66, tall - 6);
      var top = 142 + (424 - tall * rows) / 2;
      var crowd = tv.crowd({ left: x(40, 640), top: 636, width: 640 }, 64, 12, false);
      var ask = title(30, 74, 60);
      var think = h('p.big.at', { left: x(720, 520), top: 646, width: 520 }, t('p_think'));
      var entries = list.map(function (text, w) {
        var line = h('p.big', { width: 496 - size }, said(text));
        return { line: line, el: h('div.entry.late', { left: x(w % 2 ? 654 : 100, 522), top: top + Math.floor(w / 2) * tall, height: tall }, colored(number(w, size), w), line) };
      });
      tv.show('deep', function () { crowd.update(voters()); }, [
        ask.el, chip(), book(), entries.map(function (e) { return e.el; }),
        crowd.el, think,
        tv.clock()
      ]);
      ask.fit();
      tv.fit(think, 36, 24, 46);
      entries.forEach(function (e) { tv.fit(e.line, 40, 17, tall - 6); });
      story(again, entries.map(function (e, w) {
        return [350 + w * 330, function (quiet) { e.el.className += ' on'; if (!quiet) drum('tak'); }];
      }));
    }

    /** Who believed it, and only then whose lie it was, or that it was no lie. */
    function meaning(again) {
      var u = s().unveil;
      var line = h('p.big', { width: 850 }, said(u.text));
      var rest = u.rest || [];
      var cols = rest.length > 6 ? 3 : 2;
      var each = Math.min(38, Math.floor(130 / Math.ceil(rest.length / cols || 1)));
      var who = u.truth ? t('p_truth') : u.by.length ? t('p_lieOf', { a: tv.names(people(u.by)) }) : t('p_ours');
      var verdict = h('p.big', { fontSize: 62 }, who, !u.truth && u.by.length > 0 && u.votes.length > 0 && h('span.gain', null, plus(u.votes.length)));
      var band = h('div.band.at.late' + (u.truth ? '.right' : ''), { left: 0, top: u.truth && rest.length ? 402 : 454, width: 1280, height: u.truth && rest.length ? 104 : 128 },
        !u.truth && u.by.length > 0 && heads(u.by, { left: x(50, 180), top: 18, width: 180 }, 92),
        !u.truth && !u.by.length && drawn('div.at', { left: x(80, 90), top: 12, width: 90, height: 100 }, ART.host()), verdict);
      tv.show('deep', null, [
        h('p.at.mid', { left: 130, top: 34, width: 900, fontSize: 34 }, question()), chip(),
        h('div.box.at.entry', { left: 140, top: 104, width: 1000, height: 160 }, colored(number(u.w, 92), u.w), line),
        u.votes.length ? [
          h('p.big.at', { left: x(140, 250), top: 308, width: 250, fontSize: 38 }, t(u.truth ? 'p_found' : 'p_believed'), u.truth && h('span.gain', null, plus(2))),
          heads(u.votes, { left: x(390, 750), top: 280, width: 750 }, 88, true)
        ] : h('p.big.at.mid', { left: 140, top: 306, width: 1000, fontSize: 42 }, t('p_nobody')),
        band,
        rest.length > 0 && h('div.at.late', { left: 60, top: 514, width: 1160 }, h('p', { fontSize: 22 }, t('p_rest')), rest.map(function (r, i) {
          var side = i % cols, wide = 1160 / cols;
          return h('p.lost', { left: (tv.lang() ? side : cols - 1 - side) * wide, top: 34 + Math.floor(i / cols) * each, width: wide - 14, height: each, fontSize: Math.round(each * 0.66), lineHeight: each },
            people(r.by.slice(0, 3)).map(function (p) { return head(p, each - 4); }), tv.label('span', r.text));
        })),
        waiting({ left: 340, top: 684, width: 600, fontSize: 20 })
      ]);
      tv.fit(line, 60, 26, 140);
      tv.fit(verdict, 62, 26, 92);
      var landing = document.querySelectorAll('#stage .heads span');
      story(again, [[600, function (quiet) {
        for (var i = 0; i < landing.length; i++) if (!quiet) landing[i].className = 'pop';
        if (!quiet && u.votes.length) drum('dum');
      }], [2100, function (quiet) { finish(); if (!quiet) drum(u.truth ? 'yes' : 'found'); }]]);
    }

    // ---------- behind the shutters ----------

    function shutters(props, inside) {
      return h('div.win', props, h('div.air'), inside, h('div.sh.one'), h('div.sh.two'));
    }

    function wall() {
      var list = s().laid.texts;
      var cols = list.length < 5 ? 2 : list.length < 10 ? 3 : 4;
      var rows = Math.ceil(list.length / cols);
      var wide = Math.floor(1216 / cols), tall = Math.min(230, Math.floor(464 / rows));
      var hole = Math.round(Math.min(tall - 18, 190) * 0.78);
      var top = 134 + (464 - tall * rows) / 2;
      var crowd = tv.crowd({ left: x(560, 680), top: 628, width: 680 }, 70, 12, false);
      var ask = title(26, 88, 56);
      var signs = [];
      var cells = list.map(function (text, w) {
        var row = Math.floor(w / cols);
        var inRow = Math.min(cols, list.length - row * cols);
        var sign = h('p.big', null, said(text));
        signs.push(sign);
        return h('div.cell', { left: x(32 + (cols - inRow) * wide / 2 + (w % cols) * wide, wide), top: top + row * tall, width: wide, height: tall },
          shutters({ left: tv.lang() ? 4 : wide - hole - 4, top: 6, width: hole, height: tall - 18 }),
          h('div.box.board', { left: tv.lang() ? hole + 22 : 8, top: 12, width: wide - hole - 30, height: tall - 34 }, sign));
      });
      tv.show('orange', function () { crowd.update(tv.marked()); }, [
        ask.el, chip(), cells, crowd.el,
        tv.host(x(24, 96), 610, 96, tv.quip('v_chkoun'), { left: x(134, 410), top: 616, width: 410, fontSize: 21 }),
        tv.clock()
      ]);
      ask.fit();
      signs.forEach(function (el) { tv.fit(el, 38, 17, tall - 52); });
    }

    /** First what everybody guessed, then the shutters open and somebody looks out. */
    function neighbour(again) {
      var u = s().unveil;
      var right = u.guesses.filter(function (g) { return g.ok; }).length;
      var line = h('p.big', null, said(u.text));
      var perLine = Math.min(4, u.by.length);
      var size = Math.min(210, Math.floor(280 / perLine) - 6);
      var out = h('div.peek', { left: 0, width: 288 }, people(u.by).map(function (p) { return head(p, size); }));
      var win = shutters({ left: x(110, 300), top: 128, width: 300, height: 372 }, out);
      var name = h('p.big.at.mid.late', { left: x(70, 380), top: 512, width: 380 }, u.by.length < 5 && tv.names(people(u.by)), u.mystery > 0 && h('span.gain', null, plus(u.mystery)));
      var tall = u.guesses.length > 8 ? 80 : 96;
      var wide = u.guesses.length > 6 ? 200 : 266;
      var small = Math.min(tall - 30, (wide - 100) / 2);
      var arrow = '<svg viewBox="0 0 24 24" width="24" height="24"><path d="' + (tv.lang() ? 'M4 3L21 12 4 21Z' : 'M20 3L3 12 20 21Z') + '" fill="#5a6779"/></svg>';
      var pairs = u.guesses.map(function (g) {
        return h('div.guess' + (g.ok ? '.good' : ''), { width: wide - 12, height: tall - 12, lineHeight: tall - 20 },
          head(person(g.id), small), drawn('i', null, arrow), g.pick ? head(person(g.pick), small) : h('i', null, tv.lang() ? '?' : '\u061f'), g.ok && h('b', null, plus(1)));
      });
      tv.show('orange', null, [
        h('p.at.mid', { left: 130, top: 40, width: 900, fontSize: 34 }, question()), chip(), win, name,
        h('div.box.board.at', { left: x(450, 780), top: 128, width: 780, height: 168 }, line),
        h('div.at.guesses', { left: x(440, 800), top: 316, width: 800 }, pairs),
        tv.host(x(60, 110), 588, 110),
        h('p.big.at.late', { left: x(190, 700), top: 612, width: 700, fontSize: 40 }, t(u.mystery ? 'p_mystery' : right ? 'p_open' : u.guesses.length ? 'p_noClue' : 'p_same')),
        waiting({ left: x(900, 340), top: 632, width: 340, fontSize: 21 })
      ]);
      tv.fit(line, 60, 26, 140);
      tv.fit(name, 56, 20, 70);
      story(again, [[1500, function (quiet) {
        win.className += quiet ? ' still open' : ' open';
        out.style.transform = 'translateY(' + -Math.round(size * 1.05 * Math.ceil(u.by.length / perLine) + 16) + 'px)';
        if (!quiet) drum('door');
      }], [2200, function (quiet) {
        finish();
        pairs.forEach(function (el, i) { el.className += u.guesses[i].ok ? ' on' : ' off'; });
        if (!quiet) drum(right ? 'yes' : 'cat');
      }]]);
    }

    // ---------- the lie meter ----------

    /** It dances for everybody in the same way: it knows nothing, like its maker. */
    function meter(left, top) {
      var bows = '';
      ['#2f7d45', '#8fc046', '#ffc21a', '#ff7a2f', '#d8232a'].forEach(function (color, i) {
        var at = function (k, r) {
          var a = Math.PI * (1 - k / 5);
          return (160 + r * Math.cos(a)).toFixed(1) + ' ' + (156 - r * Math.sin(a)).toFixed(1);
        };
        bows += '<path fill="' + color + '" d="M' + at(i, 84) + 'L' + at(i, 146) + 'A146 146 0 0 1 ' + at(i + 1, 146) + 'L' + at(i + 1, 84) + 'A84 84 0 0 0 ' + at(i, 84) + 'Z"/>';
      });
      var needle = h('i.needle');
      return {
        el: h('div.at.meter', { left: left, top: top }, drawn('div', null, '<svg viewBox="0 0 320 170" width="320" height="170"><path d="M4 166V156A156 156 0 0 1 316 156V166Z" fill="#fff" stroke="' + INK + '" stroke-width="7" stroke-linejoin="round"/>'
          + bows + '<circle cx="160" cy="154" r="15" fill="' + INK + '"/></svg>'), needle, h('p.big', null, t('p_meter'))),
        point: function (lie) {
          needle.style.webkitAnimation = needle.style.animation = 'none';
          needle.style.transform = 'rotate(' + (lie ? 74 : -74) + 'deg)';
        }
      };
    }

    function claims(list, votes) {
      return list.map(function (text, w) {
        var line = h('p.big', { width: votes ? 420 : 640 }, said(text));
        return {
          line: line, el: h('div.box.at.entry.claim', { left: x(456, 780), top: 116 + w * 156, width: 780, height: 140 }, colored(number(w, 78), w), line,
            votes && heads(votes[w], tv.lang() ? { right: 12, top: 10, width: 230 } : { left: 12, top: 10, width: 230 }, votes[w].length > 4 ? 31 : 64, false, votes[w].length > 4 ? 2 : 1)),
          stamp: function (lie) { return h('b.stamp' + (lie ? '.lie' : ''), null, t(lie ? 'p_isLie' : 'p_isTrue')); }
        };
      });
    }

    function face(id, gauge) {
      var p = person(id);
      var name = h('h1.big.at.mid', { left: x(40, 390), top: 100, width: 390 }, said(p.name));
      return { el: [name, h('div.at', { left: x(130, 210), top: 168 }, head(p, 210)), gauge.el], fit: function () { tv.fit(name, 54, 26, 62); } };
    }

    function telling() {
      var l = s().laid;
      var gauge = meter(x(75, 320), 392);
      var who = face(l.teller, gauge);
      var boxes = claims(l.texts);
      var crowd = tv.crowd({ left: x(560, 680), top: 636, width: 680 }, 66, 12, false);
      tv.show('pink', function () { crowd.update(voters()); }, [
        who.el, chip(), boxes.map(function (b) { return b.el; }), crowd.el,
        h('p.big.at.mid', { left: 130, top: 34, width: 900, fontSize: 40 }, t('p_askAway')),
        tv.host(x(24, 90), 616, 90, tv.quip('v_kethba'), { left: x(126, 420), top: 620, width: 420, fontSize: 21 }),
        tv.clock()
      ]);
      who.fit();
      boxes.forEach(function (b) { tv.fit(b.line, 44, 22, 122); });
    }

    /** The lies fall first; the truth is what is left standing. */
    function told(again) {
      var u = s().unveil;
      var gauge = meter(x(75, 320), 392);
      var who = face(u.teller, gauge);
      var boxes = claims(u.texts, u.votes);
      var fooled = 0;
      u.votes.forEach(function (ids, w) { if (w !== u.truth) fooled += ids.length; });
      tv.show('pink', null, [
        who.el, chip(), boxes.map(function (b) { return b.el; }),
        h('p.big.at.mid', { left: 130, top: 34, width: 900, fontSize: 40 }, t('p_about', { a: said(person(u.teller).name) })),
        h('p.big.at.mid.late', { left: 40, top: 602, width: 1200, fontSize: 48 }, fooled ? t('p_fooled', { a: said(person(u.teller).name), b: plus(fooled) }) : t('p_noFool')),
        waiting({ left: 340, top: 668, width: 600, fontSize: 22 })
      ]);
      who.fit();
      boxes.forEach(function (b) { tv.fit(b.line, 40, 20, 122); });
      var order = [0, 1, 2].filter(function (w) { return w !== u.truth; }).concat(u.truth);
      story(again, order.map(function (w, i) {
        return [i < 2 ? 700 + i * 900 : 2700, function (quiet) {
          var lie = w !== u.truth;
          boxes[w].el.className += (lie ? ' fallen' : ' right') + (quiet ? ' still' : '');
          tv.add(boxes[w].el, boxes[w].stamp(lie));
          gauge.point(lie);
          if (!quiet) drum(lie ? 'horn' : 'yes');
        }];
      }).concat([[3500, finish]]));
    }

    // ---------- the plates ----------

    var AREA = { left: 20, top: 112, width: 1240, height: 476 };
    var FLAT = 1.62; // how wide a plate is, for its height

    /** Where the plates stand: in lines or in columns, whatever makes them bigger. */
    function spread(sizes) {
      var best = null;
      [false, true].forEach(function (columns) {
        for (var k = 300; k > 20; k -= 3) {
          if (best && best.k >= k) return;
          var lines = [], now = null, deep = 0;
          var along = columns ? AREA.height : AREA.width, across = columns ? AREA.width : AREA.height;
          var fits = true;
          sizes.forEach(function (n) {
            var w = k * Math.sqrt((n + 1.2) * FLAT), tall = w / FLAT;
            var a = (columns ? tall : w) + 12, b = (columns ? w : tall) + 12;
            if (a > along) fits = false;
            if (!now || now.long + a > along) { now = { long: 0, deep: b, all: [] }; lines.push(now); deep += b; }
            now.all.push({ w: w, h: tall, a: a });
            now.long += a;
          });
          if (!fits || deep > across) continue;
          best = { k: k, lines: lines, deep: deep, columns: columns, along: along, across: across };
          return;
        }
      });
      var out = [], over = (best.across - best.deep) / (best.lines.length + 1), at = over;
      best.lines.forEach(function (l) {
        var space = (best.along - l.long) / (l.all.length + 1), run = space;
        l.all.forEach(function (p) {
          var u = run + (p.a - (best.columns ? p.h : p.w)) / 2, v = at + (l.deep - (best.columns ? p.w : p.h)) / 2;
          var left = best.columns ? v : u, top = best.columns ? u : v;
          out.push({ w: p.w, h: p.h, x: AREA.left + (tv.lang() ? left : AREA.width - left - p.w), y: AREA.top + top });
          run += p.a + space;
        });
        at += l.deep + over;
      });
      return out;
    }

    function setTable(layer, quiet) {
      var plates = s().plates;
      layer.innerHTML = '';
      return spread(plates.map(function (p) { return p.by.length; })).map(function (spot, i) {
        var p = plates[i], n = p.by.length;
        var lines = n > 5 ? 2 : 1;
        var size = Math.min(spot.h * (lines > 1 ? 0.21 : 0.28), spot.w * 0.64 / Math.ceil(n / lines) - 8);
        var tag = h('p.big', null, said(p.text));
        var row = h('div.eaters', null, people(p.by).map(function (one) { return h('span' + (quiet ? '.on' : ''), { width: size + 4, height: size + 4 }, head(one, size)); }));
        var also = p.also.length > 0 && h('small', { fontSize: Math.max(15, Math.round(spot.h * 0.07)) }, said(p.also.join(' \u00b7 ')));
        var el = h('div.dishes' + (quiet ? '.still.full' : ''), { left: spot.x, top: spot.y, width: spot.w, height: spot.h },
          h('div.food', null, tag, also, row), p.points > 0 && h('b.worth', null, plus(p.points)));
        el.querySelector('.food').style.background = p.points > 1 ? COLORS[2] : p.points ? COLORS[0] : COLORS[3];
        layer.appendChild(el);
        tv.fit(tag, Math.min(72, Math.round(spot.h * 0.25)), 15, spot.h * (n > 5 ? 0.24 : 0.3));
        return { el: el, eaters: row.children, landed: 0, n: n, text: p.text };
      });
    }

    function plates(again) {
      var layer = h('div');
      var last = '';
      var falling = 0; // which table the heads are falling on: the host may set another one
      var ask = title(24, 76, 58);
      var talk = h('div.late');
      var draw = function (quiet) {
        var list = s().plates;
        var mine = ++falling;
        last = JSON.stringify(list);
        var set = setTable(layer, quiet);
        var best = list[0].points > 1 ? list[0].points : 0;
        var alone = list.some(function (p) { return p.by.length < 2; });
        talk.innerHTML = '';
        tv.add(talk, [
          tv.host(x(30, 100), 598, 100, t(!best ? 'p_planets' : list.length < 2 ? 'p_oneTable' : alone ? 'p_alone' : 'p_served'), { left: x(146, 510), top: 604, width: 510, fontSize: 24 }),
          best > 0 && h('p.big.at.mid', { left: x(670, 580), top: 600, width: 580, fontSize: 46 }, t('p_smell', { a: plus(best) })),
          h('p.at.mid', { left: x(670, 580), top: 662, width: 580, fontSize: 22 }, t('waitHost', { a: said(person(s().host).name) }))
        ]);
        if (quiet) return;
        // One for each plate, then the seconds, then the thirds: nobody knows who wins before the end.
        var turn = [], r, order = set.slice().sort(function (a, b) { return a.text < b.text ? -1 : 1; });
        for (r = 0; r < list[0].by.length; r++) order.forEach(function (p) { if (r < p.n) turn.push(p); });
        turn.forEach(function (p, i) {
          later(500 + i * 420, function () {
            if (mine !== falling) return;
            p.eaters[p.landed].className = 'on';
            p.landed++;
            p.el.style.transform = 'scale(' + (0.5 + 0.5 * p.landed / p.n) + ')';
            p.el.style.opacity = 1;
            later(300, function () { drum(p.landed > 1 ? 'tak' : 'dum'); });
          });
        });
        later(700 + turn.length * 420, function () {
          if (mine !== falling) return;
          set.forEach(function (p) { p.el.className += ' full'; });
          finish();
          drum(best ? 'yes' : 'cat');
        });
      };
      tv.show('blue', null, [ask.el, chip(), layer, talk]);
      ask.fit();
      draw(again);
      if (again) finish();
      tv.onUpdate(function () {
        if (JSON.stringify(s().plates) === last) return;
        draw(true);
        if (talk.className.indexOf('on') < 0) finish();
      });
    }

    return {
      screens: {
        write: write,
        vote: function (again) { ({ jadda: meanings, chkoun: wall, kethba: telling })[s().pick](again); },
        unveil: function (again) { ({ jadda: meaning, chkoun: neighbour, kethba: told })[s().pick](again); },
        plates: plates
      }
    };
  };
  window.penOnTv.texts = texts;
  window.penOnTv.says = says;
}());
