// The TV during the games of dares: heads down and heads up, a sealed letter whose price is a point,
// roses that grow on heads, and the night of the thief, who has an accomplice: this very screen.
// It never knows who the thief is, nor which question is the real one. Written for Chrome 38 (2014).
(function () {
  'use strict';

  var ART = window.ART;
  var INK = '#0b1b33';
  var EDGE = 'stroke="' + INK + '" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';

  var texts = {
    ini: ['عينك في عيني', '3inek fi 3ini'],
    ghamza: ['غمزة', '8amza'],
    nokta: ['سرّ بنقطة', 'Serr b no9ta'],
    helwa: ['حلوة وحارّة', '7elwa w 7arra'],
    d_round: ['طرح {a} من {b}', 'Tar7 {a} men {b}'],
    d_turn: ['دور {a} من {b}', 'Dour {a} men {b}'],
    d_down: ['روسكم لوطة!', 'Rouskom louta!'],
    d_pick: ['وفي التلفون، في السرّ: لشكون باش تغزرو؟', 'W fettalifoun, fesserr: l chkoun bech to8zrou?'],
    d_guards: ['العسّاسة:', 'El 3assasa:'],
    d_keep: ['حتّى للصفر، حدّ ما يهزّ راسو!', '7atta lessfer, 7add ma yhezz rasou!'],
    d_up: ['هزّو روسكم!', 'Hezzou rouskom!'],
    d_freeze: ['العين ما ترمش!', 'El 3in ma tormoch!'],
    d_met: ['العين في العين!', 'El 3in fel 3in!'],
    d_pair: ['{a} و{b}', '{a} w {b}'],
    d_nomet: ['حتّى عينين ما تقابلو!', '7atta 3inin ma t9ablou!'],
    d_still: ['مازالو {a} في الدايرة', 'Mazelou {a} feddayra'],
    d_last: ['آخر راس واقف: {a}!', 'E5er ras we9ef: {a}!'],
    d_last2: ['آخر زوز روس: {a}!', 'E5er zouz rous: {a}!'],
    d_last0: ['طاحو الكل! الدايرة فرغت.', 'Ta7ou elkoll! Eddayra far8et.'],
    d_long: ['طالت العركة! اللي مازال واقف، ربح.', 'Talet el 3arka! Elli mazel we9ef, rba7.'],
    d_asleep: ['تلفونات راقدة: {a}', 'Talifounet ra9da: {a}'],
    d_cards: ['شوفو كارطتكم، وغطّيوها بيدكم', 'Choufou cartetkom, w 8attiwha b yeddkom'],
    d_one: ['واحد فيكم سارق. وأنا ما نقول شي.', 'Wa7ed fikom sare9. W ena ma n9oul chay.'],
    d_full: ['مازالو {a} جيوبهم معبّية', 'Mazelou {a} jyoubhom m3abbya'],
    d_robbed: ['سرقو {a}!', 'Sar9ou {a}!'],
    d_wrong: ['تهمة غالطة من عند {a}. موش {b}!', 'Tohma 8alta men 3and {a}. Mouch {b}!'],
    d_noise: ['حسّ كبير من عند {a}!', '7ess kbir men 3and {a}!'],
    d_miaw: ['مياو؟', 'Miaw?'],
    d_star: ['نجمة طايحة! شوفو فيسع!', 'Nejma tay7a! Choufou fisa3!'],
    d_dark: ['طاح الضوّ!', 'Ta7 edhdhaw!'],
    d_nothing: ['والو! ما صار شي.', 'Walou! Ma sar chay.'],
    d_eyes: ['نغزر فيكم... نغزر فيكم...', 'No8zor fikom... no8zor fikom...'],
    d_was: ['السارق: {a}!', 'Essare9: {a}!'],
    d_by: ['عين {a} ما تغلطش', '3in {a} ma te8letch'],
    d_all: ['سرقة نظيفة، وحتّى حدّ ما شاف شي!', 'Ser9a ndhifa, w 7atta 7add ma chef chay!'],
    d_time: ['وفى الوقت، والسارق كان بيناتكم.', 'Wfa el wa9t, wessare9 ken binetkom.'],
    d_zero: ['حتّى جيب ما فرغ. سارق محترم!', '7atta jib ma fra8. Sare9 mo7taram!'],
    d_left: ['السارق روّح لدارو!', 'Essare9 rawwa7 l darou!'],
    d_whisper: ['كل واحد عندو سؤال في السرّ', 'Kol wa7ed 3andou so2el fesserr'],
    d_whisper2: ['والجواب: واحد فيكم!', 'Wel jaweb: wa7ed fikom!'],
    d_says: ['من عند {a}، الجواب:', 'Men 3and {a}, el jaweb:'],
    d_which: ['شنوّة كان السؤال؟', 'Chnowwa ken esso2el?'],
    d_covered: ['السؤال مغطّي', 'Esso2el m8atti'],
    d_price: ['تحبّ تعرفو؟ في التلفون، بنقطة!', 'T7ebb ta3rfou? Fettalifoun, b no9ta!'],
    d_know: ['يعرفو، وفمّهم مسكّر:', 'Ya3rfou, w fommhom msakker:'],
    d_nobody: ['حتّى حدّ ما لقاه!', '7atta 7add ma l9ah!'],
    d_face: ['{a} و{b}، وجه في وجه', '{a} w {b}, wejh fi wejh'],
    d_sweet: ['الحلوة', 'El 7elwa'],
    d_hot: ['الحارّة', 'El 7arra'],
    d_guess: ['جواب {a}: اعتراف ولّا إنكار؟', 'Jaweb {a}: e3tiraf walla enkar?'],
    d_yes: ['اعتراف!', 'E3tiraf!'],
    d_no: ['إنكار!', 'Enkar!'],
    d_rose: ['وردة على راس {a}', 'Warda 3la ras {a}'],
    d_flew: ['الحارّة طارت مع الريح. الوردة تقعد.', 'El 7arra taret m3a erri7. El warda to93od.'],
    d_wow: ['ما كنتوش تستنّاوها، هاذي!', 'Ma kontouch testannewha, hethi!']
  };

  var says = {
    d_heads: [
      ['ما تغشّوش! السجّادة أحلى من وجه جاركم.', 'Ma t8echchouch! Essajjeda a7la men wejh jarkom.'],
      ['الراس لوطة، والقلب يضرب. عادي.', 'Erras louta, wel 9alb yodhrob. 3adi.'],
      ['الاتّفاق بيناتكم؟ نحبّو، أما ما نصدّقوش.', 'El ettifa9 binetkom? N7ebbouh, ama ma nsadd9ouch.']
    ],
    d_cards: [
      ['أنا مع القانون. أكيد. مية في المية.', 'Ena m3a el 9anoun. Akid. Mya fel mya.'],
      ['سارق؟ في العايلة هاذي؟ موش ممكن!', 'Sare9? Fel 3ayla hethi? Mouch momken!'],
      ['اللي ضحك توّا، موش بالضرورة هو.', 'Elli dh7ak tawa, mouch bedhdharoura houwa.']
    ],
    d_look: [
      ['اغزرولي أنا! ما ثمّة حتّى سارق هوني.', 'O8zrouli ena! Ma famma 7atta sare9 houni.'],
      ['السارق؟ أي سارق؟ أنا ما ريت شي.', 'Essare9? Ay sare9? Ena ma rit chay.'],
      ['شوفو الشلاكة متاعي الجديدة!', 'Choufou echchleka mte3i ejjdida!'],
      ['شوفو حواجبي كيفاش يشطحو!', 'Choufou 7wejbi kifech yecht7ou!'],
      ['تلفون شكون يصوني؟', 'Talifoun chkoun ysouni?'],
      ['خبر عاجل: الكسكسي تحرق! لا لا، مازال.', '5bar 3ajel: el kosksi t7ra9! La la, mazel.'],
      ['شكون خلّى الباب محلول؟', 'Chkoun 5alla el beb ma7loul?'],
      ['نحكيلكم على جدّي؟ كان يا ما كان...', 'Na7kilkom 3la jaddi? Ken ya ma ken...'],
      ['العين اليمين متاعي تعبت. موش غمزة!', 'El 3in el ymin mte3i te3bet. Mouch 8amza!']
    ],
    d_whisper: [
      ['الجواب بالعالي، والسؤال في السرّ. كيف الجارات.', 'El jaweb bel 3ali, wesso2el fesserr. Kif ejjarat.'],
      ['خمّمو بالقلب. واختارو بلا خوف: السؤال مغطّي.', '5ammemou bel 9alb. W 5tarou bla 5ouf: esso2el m8atti.'],
      ['الفضول بنقطة. أرخص حاجة في السوق.', 'El fodhoul b no9ta. Ar5as 7aja fessou9.']
    ],
    d_face: [
      ['كلمة حلوة ما تكلّف شي، وتدفّي نهار كامل.', 'Kelma 7elwa ma tkallef chay, w tdaffi nhar kemel.'],
      ['الحارّة على العادات برك. الوجوه الكل مزيانة.', 'El 7arra 3al 3adet bark. El wjouh elkoll mezyana.'],
      ['اغزر في عينيه، موش في التلفون.', 'O8zor fi 3inih, mouch fettalifoun.']
    ]
  };

  window.daresOnTv = function (tv) {
    var h = tv.h, drawn = tv.drawn, said = tv.said, t = tv.t, head = tv.head, person = tv.person, later = tv.later, drum = tv.drum;

    function s() { return tv.state(); }
    function word(pair) { return pair[tv.lang() ? 'lt' : 'ar']; }
    function empty(el) { while (el.firstChild) el.removeChild(el.firstChild); }
    function drop(el) { if (el.parentNode) el.parentNode.removeChild(el); }
    function stage(el) { document.getElementById('stage').appendChild(el); return el; }
    function side(text) { return /^[^A-Za-z]*[\u0590-\u06ff]/.test(text) ? 'rtl' : 'ltr'; }
    function chip(turn) {
      return h('span.chip.at', { left: 1040, top: 28 }, t(turn ? 'd_turn' : 'd_round', turn ? { a: s().index, b: s().total } : { a: s().round, b: s().rounds }));
    }
    function sized(box, w, tall) {
      box.firstChild.style.width = w + 'px';
      box.firstChild.style.height = (tall || w) + 'px';
      return box;
    }
    function big(id, left, top, size, what, cls) {
      var n = person(id).head;
      return sized(drawn('div.at' + (cls || ''), { left: left, top: top, width: size, height: size }, what === undefined ? ART.head(n) : ART.dressed(n, what)), size);
    }
    function sign(name, left, top, size, cls) {
      return sized(drawn('div.at' + (cls || ''), { left: left, top: top, width: size, height: size }, ART.sign(name)), size);
    }
    function playing() { return s().players.filter(function (p) { return p.playing && !p.left; }); }
    function known(ids) { return ids.filter(function (id) { return person(id).name !== '?'; }); }

    /** Something redrawn only when what it shows has changed. */
    function lively(el, what, draw) {
      var before;
      return { el: el, update: function () {
        var now = JSON.stringify(what());
        if (now === before) return;
        var first = before === undefined;
        before = now;
        empty(el);
        tv.add(el, draw(first));
      } };
    }
    /** Everybody's points, on the lower edge. extra: a dress for the head of p, or undefined. */
    function totals(dress) {
      return lively(h('div.at.mid.totals', { left: 0, top: 622, width: 1280, height: 98 }), function () {
        return s().players.map(function (p) { return [p.id, p.score, p.left, dress && dress(p)]; });
      }, function () {
        var all = s().players.filter(function (p) { return !p.left; }).sort(function (a, b) { return b.score - a.score; });
        var room = Math.floor(1240 / all.length), size = Math.min(68, room - 54);
        return all.map(function (p) {
          var what = dress && dress(p);
          var face = head(p, size);
          if (what) { face = drawn('span', null, ART.dressed(p.head, what)).firstChild; face.style.width = face.style.height = size + 'px'; }
          return h('span', { width: Math.min(room, 190) }, face, h('b', { fontSize: Math.round(Math.max(24, size * 0.56)) }, p.score));
        });
      });
    }
    function gains(top) {
      var all = known(Object.keys(s().deltas)).filter(function (id) { return s().deltas[id] > 0; }).sort(function (a, b) { return s().deltas[b] - s().deltas[a]; });
      var one = Math.min(84, Math.floor(600 / all.length));
      return h('div.at.mid.gainers', { left: 40, top: top, width: 1200, height: one + 24 }, all.map(function (id) {
        return h('span.gainer', { height: one + 22, paddingTop: 8 }, head(person(id), one), h('b', { fontSize: one * 0.62 }, h('bdi', { dir: 'ltr' }, '+' + s().deltas[id])));
      }));
    }
    function title(key, vars, box) { return h('h1.big.at.mid', box || { left: 140, top: 30, width: 880 }, t(key, vars)); }

    // ---------- eyes in eyes ----------

    function alive() { return s().alive.map(person).filter(function (p) { return p.name !== '?'; }); }
    function guards() { return playing().filter(function (p) { return s().alive.indexOf(p.id) < 0; }); }
    function marks(list) { return list.map(function (p) { return { id: p.id, name: p.name, head: p.head, connected: p.connected, mark: p.done }; }); }

    function heads(again) {
      var name = title('d_down', null, { left: 140, top: 60, width: 1000 });
      var ring = tv.crowd({ left: 60, top: 280, width: 1160 }, 140, 6, true);
      var watch = lively(h('div.at.mid.watchers', { left: 420, top: 604, width: 820, height: 90 }), function () { return guards().map(function (p) { return [p.id, p.done]; }); }, function () {
        var all = guards();
        return all.length ? [h('b.big', null, t('d_guards')), all.map(function (p) { var el = head(p, all.length > 7 ? 46 : 62); el.style.opacity = p.done ? 1 : 0.5; return el; })] : [];
      });
      tv.show('night', function () { ring.update(marks(alive())); watch.update(); }, [
        chip(), name, h('p.at.mid', { left: 140, top: 196, width: 1000, fontSize: 34 }, h('strong', null, t('d_pick'))),
        h('div.bowed', null, ring.el), watch.el, tv.host(40, 540, 140, tv.quip('d_heads'), { left: 200, top: 566, width: 400 }), tv.clock()
      ]);
      tv.fit(name, 120, 60, 140);
      if (!again) drum('dum');
    }

    function counting() {
      var n = h('div.big.at.mid.three', { left: 340, top: 130, width: 600, height: 460 });
      var last;
      var tick = function () {
        var now = Math.max(1, Math.min(3, Math.ceil((tv.left() || 0) / 1000)));
        if (now !== last) { last = now; empty(n); n.appendChild(h('span.pop', null, now)); drum('dum'); }
        later(40, tick);
      };
      tv.show('blue', null, [n, h('p.big.at.mid', { left: 100, top: 600, width: 1080, fontSize: 52 }, t('d_keep'))]);
      tick();
    }

    /** Two giant eyes that look for somebody. */
    function eyes(left, top, width, cls) {
      return sized(drawn('div.at' + (cls || ''), { left: left, top: top, width: width, height: width * 0.5 }, '<svg viewBox="0 0 400 200"><circle cx="100" cy="100" r="92" fill="#fff" ' + EDGE + '/><circle cx="300" cy="100" r="92" fill="#fff" ' + EDGE
        + '/><g class="pupils"><circle cx="112" cy="106" r="40" fill="' + INK + '"/><circle cx="288" cy="106" r="40" fill="' + INK + '"/><circle cx="98" cy="90" r="12" fill="#fff"/><circle cx="274" cy="90" r="12" fill="#fff"/></g></svg>'), width, width * 0.5);
    }
    function looking(again) {
      var name = title('d_up', null, { left: 40, top: 60, width: 1200 });
      tv.show('orange', null, [name, eyes(290, 260, 700, '.scan'), h('p.big.at.mid', { left: 100, top: 626, width: 1080, fontSize: 48 }, t('d_freeze'))]);
      tv.fit(name, 170, 70, 200);
      if (!again) { drum('buzz'); later(500, function () { drum('dum'); }); later(1200, function () { drum('tak'); }); later(1900, function () { drum('dum'); }); }
    }

    function zap(again) {
      var x = s();
      var ids = x.players.map(function (p) { return p.id; }).filter(function (id) { return id in x.picks || x.asleep.indexOf(id) >= 0; });
      var ring = sized(drawn('div.at', { left: 40, top: 50, width: 600, height: 600 }, ART.gaze(ids.map(function (id) {
        return { head: person(id).head, to: x.picks[id] ? ids.indexOf(x.picks[id]) : -1, asleep: x.asleep.indexOf(id) >= 0 };
      }))), 600);
      var won = x.over && x.alive.length <= 2;
      var name = title(x.pairs.length ? 'd_met' : 'd_nomet', null, { left: 690, top: 100, width: 560 });
      var left = known(x.alive).map(person);
      tv.show('blue', null, [ring, chip(), name,
        x.pairs.length > 0 && h('div.at.mid.pairs', { left: 690, top: 246, width: 560, height: 180 }, x.pairs.map(function (p) {
          var all = h('p.big' + (x.pairs.length > 3 ? '.small' : ''), null, t('d_pair', { a: said(person(p[0]).name), b: said(person(p[1]).name) }));
          all.style.fontSize = (x.pairs.length > 3 ? 25 : x.pairs.length > 1 ? 36 : 52) + 'px';
          return all;
        })),
        x.asleep.length > 0 && h('p.at.mid', { left: 690, top: 640, width: 560, fontSize: 22 }, t('d_asleep', { a: tv.names(known(x.asleep).map(person)) })),
        h('div.box.at.mid.standing', { left: 710, top: 446, width: 520, height: left.length ? 170 : 78 }, h('p.big', { fontSize: x.over ? 34 : 38 },
          t(!x.over ? 'd_still' : !won ? 'd_long' : left.length === 0 ? 'd_last0' : left.length === 1 ? 'd_last' : 'd_last2', { a: x.over ? tv.names(left) : left.length })),
        left.length > 0 && h('div.row', null, left.map(function (p) { return head(p, Math.min(72, Math.floor(470 / Math.max(1, left.length)) - 6)); })))
      ]);
      tv.fit(name, 84, 40, 120);
      if (!again) { drum(x.pairs.length ? 'buzz' : 'yes'); if (won && left.length) later(900, function () { drum('yes'); }); }
    }

    // ---------- the wink ----------

    function cards(again) {
      var name = title('d_cards');
      var all = tv.crowd({ left: 60, top: 230, width: 1160 }, 130, 6, true);
      tv.show('plum', function () { all.update(tv.marked()); }, [name, chip(), h('p.big.at.mid.gold', { left: 140, top: 146, width: 1000, fontSize: 40 }, t('d_one')), all.el,
        tv.host(70, 520, 170, tv.quip('d_cards'), { left: 270, top: 570, width: 860 }), tv.clock()]);
      tv.fit(name, 68, 38, 90);
      if (!again) drum('door');
    }

    var CAT = '<svg viewBox="360 240 140 116"><path d="M374 350q-4-50 24-58l-2-22 16 12h18l16-12 0 26q18 14 14 54Z" fill="' + INK + '"/><path d="M460 348q40 4 34-40" fill="none" stroke="' + INK + '" stroke-width="11" stroke-linecap="round"/><circle cx="410" cy="300" r="6" fill="#ffc21a"/><circle cx="432" cy="300" r="6" fill="#ffc21a"/></svg>';
    var TOWN = '<svg viewBox="0 0 1280 632" width="1280" height="632"><circle cx="200" cy="128" r="80" fill="#ffc21a"/><circle cx="236" cy="104" r="70" fill="#16264a"/><path d="M440 80h.1M576 160h.1M830 190h.1M990 150h.1M1190 180h.1M360 210h.1M80 300h.1M700 60h.1" stroke="#fff" stroke-width="10" stroke-linecap="round"/>'
      + '<path d="M0 632V440H200V360H440V470H700V400Q790 280 880 400V470H1070V380H1280V632Z" fill="#fff" ' + EDGE + '/><g fill="#1463b8" ' + EDGE + '><path d="M66 580V530Q100 484 134 530V580ZM280 530V466Q320 412 360 466V530ZM1138 530V466Q1178 414 1218 466V530ZM748 632V540Q790 462 832 540V632ZM500 580V540Q530 500 560 540V580ZM950 580V540Q980 500 1010 540V580Z"/></g></svg>';

    /** The TV helps the thief: from time to time it does anything at all to be looked at. */
    var TRICKS = [
      function (room) { // Si Bambalouni has something to say
        var x = 120 + Math.floor(Math.random() * 640);
        tv.add(room, tv.host(x, 330, 260, tv.quip('d_look', {}, Math.floor(Math.random() * 90)), { left: Math.min(x + 250, 860), top: 300, width: 390 }));
        room.className += ' rise';
        drum(Math.random() < 0.5 ? 'tak' : 'horn');
        return 4600;
      },
      function (room) { // a cat goes for a walk on the roofs
        var back = Math.random() < 0.5;
        var cat = sized(drawn('div.at.walk' + (back ? '.back' : ''), { left: 0, top: 330, width: 190, height: 158 }, CAT), 190, 158);
        room.appendChild(cat);
        room.appendChild(h('p.says.big.at.pop', { left: back ? 170 : 820, top: 230, fontSize: 60 }, t('d_miaw')));
        drum('cat');
        later(1700, function () { drum('cat'); });
        return 4300;
      },
      function (room) { // a falling star, always where nobody should look
        var left = Math.random() < 0.5;
        room.appendChild(drawn('div.at.star' + (left ? '.left' : ''), { left: 0, top: 0, width: 240, height: 90 }, '<svg viewBox="0 0 240 90" width="240" height="90"><path d="M4 86L176 30" stroke="#ffc21a" stroke-width="12" stroke-linecap="round" stroke-dasharray="40 16"/><path d="M200 2l9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3Z" fill="#fff" ' + EDGE + '/></svg>'));
        room.appendChild(h('p.big.at.mid.pop', { left: 240, top: 210, width: 800, fontSize: 68 }, t('d_star')));
        drum('found');
        return 3200;
      },
      function (room) { // the lights go out
        tv.add(room, h('div.at.dark', { left: 0, top: 0, width: 1280, height: 632 }, eyes(540, 330, 200, '.scan'), h('p.big.at.mid', { left: 140, top: 160, width: 1000, fontSize: 96 }, t('d_dark'))));
        drum('puff');
        return 2600;
      },
      function (room) { // something rolls by
        var what = ['brik', 'pot', 'coin', 'pocket'][Math.floor(Math.random() * 4)];
        room.appendChild(sign(what, 0, 380, 250, '.rolling'));
        [0, 350, 700, 1050, 1400].forEach(function (at) { later(at, function () { drum(at % 700 ? 'tak' : 'dum'); }); });
        return 3000;
      },
      function (room) { // a countdown to nothing
        var n = h('div.big.at.mid.gold', { left: 340, top: 60, width: 600, fontSize: 330, lineHeight: 380 });
        room.appendChild(n);
        [3, 2, 1].forEach(function (x, i) { later(i * 900, function () { empty(n); n.appendChild(h('span.pop', null, x)); drum('tak'); }); });
        later(2700, function () { empty(n); drum('horn'); room.appendChild(h('p.big.at.mid.pop', { left: 100, top: 210, width: 1080, fontSize: 90 }, t('d_nothing'))); });
        return 4700;
      },
      function (room) { // somebody is watching
        room.appendChild(eyes(290, 200, 700, '.scan'));
        room.appendChild(h('p.big.at.mid', { left: 140, top: 90, width: 1000, fontSize: 70 }, t('d_eyes')));
        room.className += ' rise';
        [0, 600, 1200, 1800].forEach(function (at) { later(at, function () { drum('dum'); }); });
        return 4200;
      }
    ];
    var trick = -1;

    function heist(again) {
      var sky = h('div.at', { left: 0, top: 0, width: 1280, height: 632 });
      var loud = h('div.at', { left: 0, top: 0, width: 1280, height: 632 });
      var seen = s().news.length ? s().news[s().news.length - 1].n : 0;
      var bar = lively(h('div.at.mid.pocketbar', { left: 0, top: 632, width: 1280, height: 88 }), function () { return [s().left, s().robbed, s().out, s().gang]; }, function () {
        var size = s().gang.length > 8 ? 48 : 62;
        return [h('b.big', null, t('d_full', { a: s().left })), known(s().gang).map(function (id) {
          var gone = s().robbed.indexOf(id) >= 0 || s().out.indexOf(id) >= 0;
          return h('span' + (gone ? '.mute' : ''), { width: size + 12 }, head(person(id), size));
        })];
      });
      /** What has just happened, in the middle of the screen, one thing after the other. */
      var queue = [], speaking = false;
      var speak = function () {
        var x = queue.shift();
        if (!x || person(x.id).name === '?') { speaking = false; return x && speak(); }
        speaking = true;
        var noise = x.kind === 'noise';
        var line = h('p.big', { fontSize: 56 }, t({ robbed: 'd_robbed', wrong: 'd_wrong', noise: 'd_noise' }[x.kind], { a: said(person(x.id).name), b: said(x.who ? person(x.who).name : '') }));
        var box = h('div.box.at.alert' + (noise ? '.shaking' : '.pop'), { left: 160, top: 190, width: 960, height: 210 }, big(x.id, 24, 22, 160), h('div.words', null, line));
        loud.appendChild(box);
        tv.fit(line, 60, 32, 150);
        if (noise) { drum(['horn', 'cat', 'buzz', 'over'][x.n % 4]); later(500, function () { drum(['cat', 'horn', 'puff', 'buzz'][x.n % 4]); }); } else { drum('dum'); later(250, function () { drum(x.kind === 'robbed' ? 'puff' : 'horn'); }); }
        later(noise ? 2200 : 3800, function () { drop(box); speak(); });
      };
      var help = function () {
        later(6000 + Math.random() * 8000, function () {
          var n;
          do n = Math.floor(Math.random() * TRICKS.length); while (n === trick);
          trick = n;
          var room = h('div.at.trick', { left: 0, top: 0, width: 1280, height: 632 });
          sky.appendChild(room);
          var long = TRICKS[n](room);
          later(long, function () { drop(room); help(); });
        });
      };
      tv.show('town', function () {
        bar.update();
        s().news.forEach(function (x) { if (x.n > seen) { seen = x.n; queue.push(x); } });
        if (queue.length && !speaking) speak();
      }, [drawn('div.at', { left: 0, top: 0, width: 1280, height: 632 }, TOWN), sized(drawn('div.at.idlecat', { left: 505, top: 366, width: 130, height: 108 }, CAT), 130, 108), chip(), sky, loud, bar.el, tv.clock()]);
      if (!again) { drum('door'); later(700, function () { drum('cat'); }); }
      help();
    }

    function busted(again) {
      var x = s();
      var name = title('d_was', { a: said(person(x.thief).name) }, { left: 470, top: 110, width: 760 });
      var line = h('p.at.mid', { left: 470, top: 290, width: 760, fontSize: 36 }, h('strong', null,
        t(x.why === 'caught' ? 'd_by' : x.why === 'left' ? 'd_left' : !x.robbed.length ? 'd_zero' : x.why === 'all' ? 'd_all' : 'd_time', x.by ? { a: said(person(x.by).name) } : {})));
      var all = totals();
      tv.show(x.by ? 'leaf' : 'pink', all.update, [big(x.thief, 70, 70, 370, 'mask', again ? '' : '.pop'), chip(), name, line,
        x.by && big(x.by, 1080, 370, 110, undefined, '.wobble'), gains(490), all.el]);
      tv.fit(name, 96, 44, 160);
      if (!again) { drum('dum'); later(300, function () { drum(x.by ? 'yes' : 'horn'); }); }
    }

    // ---------- a secret for a point ----------

    function whisper(again) {
      var name = title('d_whisper');
      var all = tv.crowd({ left: 60, top: 236, width: 1160 }, 130, 6, true);
      tv.show('night', function () { all.update(tv.marked()); }, [name, chip(), h('p.big.at.mid.gold', { left: 140, top: 146, width: 880, fontSize: 44 }, t('d_whisper2')), all.el,
        sign('letter', 1090, 540, 150, '.shiver'), tv.host(60, 530, 160, tv.quip('d_whisper'), { left: 250, top: 570, width: 800 }), tv.clock()]);
      tv.fit(name, 70, 38, 92);
      if (!again) drum('tak');
    }

    /** Whose name it is, on one side of the screen. */
    function answer() {
      var name = h('h1.big.at.mid', { left: 20, top: 470, width: 470 }, said(person(s().who).name));
      var from = h('div.at.mid.asker', { left: 20, top: 110, width: 560 }, head(person(s().by), 62), h('strong', null, t('d_says', { a: said(person(s().by).name) })));
      return {
        parts: [
          from,
          big(s().who, 110, 186, 290, undefined, '.wobble'), name],
        fit: function () { tv.fit(name, 84, 36, 100); tv.fit(from, 30, 18, 80); }
      };
    }

    function named(again) {
      var a = answer();
      var ask = h('h1.big.at.mid', { left: 620, top: 98, width: 620 }, t('d_which'));
      var list = s().options.map(function (w, i) {
        return h('div.box.at.optionbox', { left: 620, top: 190 + i * 134, width: 620, height: 118 }, h('b.big.at.n' + i, { left: 14, top: 22, width: 64, height: 64 }, i + 1), h('p', { dir: side(word(w)) }, said(word(w))));
      });
      var all = tv.crowd({ left: 160, top: 606, width: 960 }, 78, 12, false);
      tv.show('sky', function () { all.update(tv.marked().filter(function (p) { return p.id !== s().by; })); }, [a.parts, chip(), ask, list, all.el, tv.clock()]);
      a.fit();
      tv.fit(ask, 60, 34, 80);
      list.forEach(function (b) { tv.fit(b.lastChild, 40, 22, 108); });
      if (!again) { drum('dum'); later(300, function () { drum('found'); }); }
    }

    function sell(again) {
      var a = answer();
      var all = totals();
      var count = s().bought.length;
      var know = lively(h('div.at.mid.knowing', { left: 750, top: 456, width: 510, height: 150 }), function () { return [s().right, s().bought]; }, function () {
        var ids = known(s().right.concat(s().bought));
        if (!ids.length) return h('p.big', { fontSize: 44 }, t('d_nobody'));
        var size = Math.min(84, Math.floor(500 / ids.length) - 10);
        return [h('p', { fontSize: 26 }, h('strong', null, t('d_know'))), ids.map(function (id) { return big(id, 0, 0, size, 'zip', '.inrow'); })];
      });
      /** A coin leaves the pocket of the curious one. */
      var fly = function (id) {
        var coin = stage(sign('coin', 590, 500, 90, '.coin'));
        var from = stage(h('div.box.at.payer.pop', { left: 500, top: 494, width: 240, height: 116 }, big(id, 14, 8, 92), h('b.big', null, h('bdi', { dir: 'ltr' }, '-1'))));
        drum('found');
        later(1500, function () { drop(coin); drop(from); });
      };
      tv.show('orange', function () {
        know.update();
        all.update();
        while (count < s().bought.length) { fly(s().bought[count]); count++; }
      }, [a.parts, chip(), sign('letter', 820, 90, 210, '.shiver'),
        h('h1.big.at.mid', { left: 620, top: 308, width: 620, fontSize: 66 }, t('d_covered')), h('p.at.mid', { left: 620, top: 394, width: 620, fontSize: 30 }, h('strong', null, t('d_price'))), know.el, all.el]);
      a.fit();
      if (!again) drum(s().right.length ? 'yes' : 'cat');
    }

    // ---------- a sweet one and a spicy one ----------

    function roses(p) { return s().roses[p.id] || 0; }

    function face(again) {
      var x = s();
      var name = title('d_face', { a: said(person(x.speaker).name), b: said(person(x.target).name) }, { left: 140, top: 36, width: 880 });
      var step = function (n, left, key, what, cls) { return h('div.box.at.mid.dish2' + cls, { left: left, top: 230, width: 230, height: 216 }, sign(what, 58, 12, 106, '.shiver'), h('b.big', null, t(key)), h('span.chip.at.gold', { left: 82, top: -34 }, n)); };
      var first = tv.lang() ? 405 : 645, second = tv.lang() ? 645 : 405;
      tv.show('pink', null, [name, chip(true), big(x.speaker, tv.lang() ? 60 : 900, 180, 320, undefined, '.wobble'), big(x.target, tv.lang() ? 900 : 60, 180, 320, x.roses[x.target] || 0),
        step(1, first, 'd_sweet', 'rose', '.sweet2'), step(2, second, 'd_hot', 'hot', '.hot2'),
        tv.host(80, 540, 160, tv.quip('d_face'), { left: 270, top: 580, width: 860 }), tv.clock()]);
      tv.fit(name, 66, 34, 150);
      if (!again) drum('dum');
    }

    function admit(again) {
      var x = s();
      var text = word(x.hot) + ' ...';
      var hot = h('p.big', { dir: side(text) }, said(text));
      var name = h('h1.big.at.mid', { left: 380, top: 400, width: 840 }, t('d_guess', { a: said(person(x.target).name) }));
      var all = tv.crowd({ left: 380, top: 560, width: 840 }, 90, 12, false);
      tv.show('sky', function () { all.update(tv.marked().filter(function (p) { return p.id !== s().speaker && p.id !== s().target; })); }, [
        chip(true), big(x.target, 40, 290, 310, x.roses[x.target] || 0, '.wobble'),
        h('div.box.at.answerbox.hot2', { left: 200, top: 124, width: 1020, height: 210 }, hot), sign('hot', 90, 96, 170, '.shiver'), name, all.el, tv.clock()]);
      tv.fit(hot, 84, 36, 180);
      tv.fit(name, 62, 32, 130);
      if (!again) { drum('tak'); later(260, function () { drum('dum'); }); }
    }

    function rose(again) {
      var x = s();
      var all = totals(roses);
      var name = title('d_rose', { a: said(person(x.target).name) }, { left: 500, top: x.both ? 300 : 210, width: 720 });
      tv.show('pink', all.update, [chip(true), big(x.target, 90, 110, 370, x.roses[x.target] || 1, again ? '' : '.pop'), name,
        x.both && h('div.big.at.mid.stamp2' + (x.answer ? '' : '.no2') + (again ? '' : '.pop'), { left: 560, top: 110, width: 600, height: 160, fontSize: 104, lineHeight: 146 }, t(x.answer ? 'd_yes' : 'd_no')),
        h('p.at.mid', { left: 500, top: 410, width: 720, fontSize: 32 }, h('strong', null, x.surprise ? t('d_wow') : x.flew ? t('d_flew') : '')), gains(486), all.el]);
      tv.fit(name, 62, 32, 90);
      if (!again) { drum(x.both ? 'horn' : 'found'); later(700, function () { drum('yes'); }); }
    }

    return {
      screens: {
        heads: heads, count: counting, look: looking, zap: zap,
        cards: cards, heist: heist, busted: busted,
        whisper: whisper, named: named, sell: sell,
        face: face, admit: admit, rose: rose
      }
    };
  };
  window.daresOnTv.texts = texts;
  window.daresOnTv.says = says;
}());
