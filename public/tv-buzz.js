// The TV during the games of the big button: the thing that talks about itself next to its ice cream,
// or the riddle that writes itself in the night, and the face of whoever stopped everybody. The answer
// comes here last: only the phone of whoever pressed has it before. Written for Chrome 38 (2014), like tv.js.
(function () {
  'use strict';

  var ART = window.ART;
  var INK = '#0b1b33';
  var EDGE = 'stroke="' + INK + '" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"';

  var texts = {
    mokh: ['سخّن مخّك', 'Sa55en mo55ek'],
    chanchina: ['تشنشينة', 'Chanchina'],
    z_no: ['سؤال {a} من {b}', 'Sou2el {a} men {b}'],
    z_riddleNo: ['لغز {a} من {b}', 'Lo8z {a} men {b}'],
    z_place: ['شنيّة البلاصة؟', 'Chneya el blasa?'],
    z_land: ['شنيّة البلاد؟', 'Chneya el bled?'],
    z_food: ['شنيّة الماكلة؟', 'Chneya el mekla?'],
    z_thing: ['شنيّة هالحاجة؟', 'Chneya hal 7aja?'],
    z_animal: ['شنوّة هالحيوان؟', 'Chnowwa hal 7ayawen?'],
    z_when: ['أنا وقتاش؟', 'Ena wa9tech?'],
    z_who: ['شكون أنا؟', 'Chkoun ena?'],
    z_own: ['شكون ولّا شنوّة؟', 'Chkoun walla chnowwa?'],
    z_riddle: ['شنوّة هي؟', 'Chnowwa hiya?'],
    z_finger: ['صوابعكم فوق الزرّ!', 'Swab3kom fou9 ezzerr!'],
    z_press: ['تعرفها؟ انزل في التلفون!', 'Ta3refha? Enzel fettalifoun!'],
    z_from: ['السؤال من عند {a}', 'Esso2el men 3and {a}'],
    z_starts: ['أوّل حرف:', 'Awwel 7arf:'],
    z_3: ['3 نقاط', '3 n9at'],
    z_2: ['نقطتين', 'No9tin'],
    z_1: ['نقطة', 'No9ta'],
    z_first: ['{a} قبل الكل!', '{a} 9bal el kol!'],
    z_stare: ['5 ثواني، والكل يغزر!', '5 thweni, wel kol yo8zor!'],
    z_photo: ['قبل {a} بـ{b} ثانية', '9bal {a} b {b} thanya'],
    z_only: ['الجواب في تلفون {a} برك', 'El jaweb fi talifoun {a} bark'],
    z_bravo: ['برافو {a}!', 'Bravo {a}!'],
    z_nobody: ['حتّى حدّ ما لقاها!', '7atta 7add ma l9aha!'],
    z_refused: ['البقية قالو لا يا {a}!', 'El be9ya 9alou la ya {a}!'],
    z_no2: ['قالو لا: {a}، ولازم {b}', '9alou la: {a}, w lezem {b}']
  };

  var says = {
    z_riddle: [
      ['جدّتي تعرفها. وجدّتي ما تقولش.', 'Jaddti ta3refha. W jaddti ma t9oulech.'],
      ['الجواب مخبّي تحت المكبّة. ما تشمّوش!', 'El jaweb m5abbi ta7t el mkebba. Ma tchemmouch!'],
      ['اللي يهمس الجواب، ياكل بلا هريسة.', 'Elli yehmes el jaweb, yekel bla harissa.'],
      ['ما تستنّاوش النقطة. النقطة ما تعطي شي.', 'Ma testannewch enno9ta. Enno9ta ma ta3ti chay.']
    ],
    z_check: [
      ['الوجه يقول كل شي. اغزرو مليح!', 'El wejh y9oul kol chay. O8zrou mli7!'],
      ['ضحكة صغيرة؟ ولّا وجيعة كرش؟', 'Dho7ka s8ira? Walla wji3et kerch?'],
      ['الصدق في الوذنين: كان حمارو، اغلطو.', 'Essed9 fel wednin: ken 7marou, 8oltou.']
    ],
    z_none: [
      ['حتّى أنا ما كنتش نعرف. أنا بمبالوني.', '7atta ena ma kontech na3ref. Ena bambalouni.'],
      ['السؤال ربح. نصفّقولو؟', 'Esso2el rba7. Nsaff9oulou?'],
      ['ما يقلقش، غدوة تقولو: كنّا نعرفوها!', 'Ma y9alla9ch, 8odwa t9oulou: konna na3rfouha!']
    ]
  };

  window.buzzOnTv = function (tv) {
    var h = tv.h, drawn = tv.drawn, said = tv.said, t = tv.t, head = tv.head, person = tv.person, later = tv.later, drum = tv.drum;

    function s() { return tv.state(); }
    function mokh() { return s().pick === 'mokh'; }
    function word(pair) { return pair[tv.lang() ? 'lt' : 'ar']; }
    function empty(el) { while (el.firstChild) el.removeChild(el.firstChild); }
    function side(text) { return /^[^A-Za-z]*[\u0590-\u06ff]/.test(text) ? 'rtl' : 'ltr'; }
    /** How much of the question has gone by, in ms: the server says it once, the TV counts on. */
    function gone() {
      var total = s().seconds * 1000;
      return s().phase === 'ask' && tv.left() !== null ? Math.max(s().gone, Math.min(total, total - tv.left())) : s().gone;
    }
    function chip() { return h('span.chip.at', { left: 1030, top: 28 }, t(mokh() ? 'z_no' : 'z_riddleNo', { a: s().round, b: s().rounds })); }
    function from() { return s().by && h('p.at.mid', { left: 340, top: 668, width: 600, fontSize: 26 }, t('z_from', { a: said(person(s().by).name) })); }

    /** Everybody at the bottom of the screen: those who were wrong are silent, and so is the author. */
    function people(left, top, width, size) {
      var line = h('div.at.heads.quiets', { left: left, top: top, width: width });
      var before;
      return { el: line, update: function () {
        var all = s().players.filter(function (p) { return p.playing && !p.left; });
        var now = JSON.stringify(all.map(function (p) { return [p.id, p.head, p.connected]; }).concat(s().out));
        if (now === before) return;
        before = now;
        empty(line);
        var one = Math.min(size, Math.floor(width / Math.max(1, all.length)) - 14);
        tv.add(line, all.map(function (p) {
          var mute = s().out.indexOf(p.id) >= 0;
          return h('span' + (mute ? '.mute' : p.id === s().by ? '.wrote' : ''), { width: one + 14 }, head(p, one),
            mute && drawn('i.at.tape', { left: 7 + one * 0.24, top: one * 0.56, width: one * 0.52, height: one * 0.2 }, ''));
        }));
      } };
    }

    // ---------- drawings ----------

    /** The big button of the phones, with an eye on everybody. */
    function button(left, top, width) {
      return drawn('div.at.wobble', { left: left, top: top, width: width, height: width * 0.72 }, '<svg viewBox="0 0 400 288" width="' + width + '" height="' + width * 0.72 + '">'
        + '<path d="M20 214Q20 276 200 276T380 214V190H20Z" fill="#fff" ' + EDGE + '/><ellipse cx="200" cy="192" rx="180" ry="56" fill="#fff" ' + EDGE + '/>'
        + '<path d="M50 180Q50 40 200 40T350 180Q350 222 200 222T50 180Z" fill="#d8232a" ' + EDGE + '/><path d="M92 128Q106 82 156 70" fill="none" stroke="#ff8f94" stroke-width="16" stroke-linecap="round"/>'
        + '<circle cx="170" cy="138" r="26" fill="#fff" ' + EDGE + '/><circle cx="238" cy="132" r="32" fill="#fff" ' + EDGE + '/><circle cx="176" cy="146" r="11" fill="' + INK + '"/><circle cx="232" cy="144" r="13" fill="' + INK + '"/>'
        + '<path d="M178 190q26 14 50-2" fill="none" ' + EDGE + '/></svg>');
    }

    var STRAW = '<path d="M20 226Q34 92 128 34 140 6 152 34 246 92 260 226Z" fill="#e8a55c" ' + EDGE + '/><path d="M66 118H214M40 168H240" stroke="#d0186a" stroke-width="16"/><path d="M52 144H228M30 196H250" stroke="#fff" stroke-width="9"/>'
      + '<path d="M20 226Q34 92 128 34 140 6 152 34 246 92 260 226Z" fill="none" ' + EDGE + '/>';
    /** The woven cover that grandmothers put on the couscous. Here, on the answer. */
    function cover(left, top, width, cls) {
      return drawn('div.at.mkebba' + (cls || ''), { left: left, top: top, width: width, height: width * 0.86 }, '<svg viewBox="0 0 280 240" width="' + width + '" height="' + width * 0.86 + '">' + STRAW + '</svg>');
    }
    function plate(left, top, width) {
      return drawn('div.at', { left: left, top: top, width: width, height: width * 0.2 }, '<svg viewBox="0 0 400 80" width="' + width + '" height="' + width * 0.2 + '"><path d="M6 14H394Q372 74 200 74T6 14Z" fill="#fff" ' + EDGE + '/><path d="M44 34Q120 56 200 56T356 34" fill="none" stroke="#1463b8" stroke-width="8"/></svg>');
    }

    /** One candle for each point: they go out one after the other. */
    function candle(left, top) {
      return drawn('div.at.candle', { left: left, top: top, width: 74, height: 190 }, '<svg viewBox="0 0 74 190" width="74" height="190">'
        + '<path d="M37 70V54" ' + EDGE + '/><path class="flame" d="M37 4Q62 34 52 50 37 66 22 50 12 34 37 4Z" fill="#ffc21a" stroke="#ff7a2f" stroke-width="7"/>'
        + '<path class="smoke" d="M37 46q-12-12 0-22t0-22" fill="none" stroke="#9fb4cc" stroke-width="6" stroke-linecap="round"/>'
        + '<path d="M12 74H62V176H12Z" fill="#fff" ' + EDGE + '/><path d="M12 92q8 26 16 0v-18H12Z" fill="#cfeefb"/><path d="M4 176H70" ' + EDGE + '/></svg>');
    }

    var NIGHT = '<svg viewBox="0 0 1280 720" width="1280" height="720"><path d="M62 26a46 46 0 1 0 50 62 37 37 0 1 1-50-62Z" fill="#ffc21a"/>'
      + '<path d="M250 60h.1M420 30h.1M640 44h.1M900 26h.1M60 260h.1M1230 250h.1M1180 150h.1M34 420h.1M1240 420h.1" stroke="#fff" stroke-width="9" stroke-linecap="round"/>'
      + '<path d="M0 720V610Q320 566 640 596T1280 580V720Z" fill="#0b1b33"/></svg>';
    function night() { return drawn('div.at', { left: 0, top: 0, width: 1280, height: 720 }, NIGHT); }

    // ---------- fingers ready ----------

    function hands(again) {
      var title = h('h1.big.at.mid', { left: 140, top: 104, width: 1000 }, t(mokh() ? 'z_' + s().kind : 'z_riddle'));
      var all = people(140, 596, 1000, 84);
      tv.show(mokh() ? 'night' : 'deep', all.update, [
        !mokh() && night(), chip(), title,
        mokh() ? button(450, 290, 380) : [plate(420, 500, 440), cover(500, 290, 280, '.shiver')],
        h('p.big.at.mid.gold', { left: 40, top: 36, width: 960, fontSize: 44 }, t('z_finger')), all.el
      ]);
      tv.fit(title, 150, 60, 176);
      if (!again) { drum('tak'); later(1100, function () { drum('tak'); }); later(2200, function () { drum('dum'); }); }
    }

    // ---------- the question comes out ----------

    function talking(again) {
      var ice = drawn('div.at', { left: 84, top: 76, width: 336, height: 504 }, ART.cone());
      var svg = ice.firstChild;
      svg.style.width = '336px';
      svg.style.height = '504px';
      var number = svg.querySelector('text');
      var list = h('div.at', { left: 470, top: 128, width: 770, height: 480 });
      var all = people(470, 618, 770, 76);
      var count = 0;
      var worth;
      var quiet = again || s().gone > 500;
      var draw = function () {
        s().clues.slice(count).forEach(function (c) {
          if (list.lastChild) list.lastChild.className = 'box tellbox';
          var line = h('p', { dir: side(word(c)) }, said(word(c)));
          var box = h('div.box.tellbox.lit' + (quiet ? '' : '.pop'), { height: 108 }, line);
          list.appendChild(box);
          tv.fit(line, 36, 22, 96);
          if (!quiet) drum('tak');
          count++;
        });
        if (worth !== s().worth) { worth = s().worth; number.textContent = worth; }
        all.update();
        quiet = false;
      };
      tv.show('night', draw, [
        h('h1.big.at.mid.gold', { left: 470, top: 24, width: 540, fontSize: 66 }, t('z_' + s().kind)), chip(), ice, list, all.el,
        h('p.big.at.mid', { left: 30, top: 612, width: 420 }, t('z_press')), from()
      ]);
      tv.fit(document.querySelector('#stage h1'), 66, 36, 84);
      var press = document.querySelectorAll('#stage p.big');
      tv.fit(press[press.length - 1], 36, 22, 52);
      var melt = function () { ART.melt(svg, 1 - gone() / (s().seconds * 1000)); later(120, melt); };
      melt();
      if (!again) drum('dum');
    }

    /** The riddle writes itself. Each word has its place from the start, so that no line ever jumps. */
    function writing(text) {
      var at = 0;
      var words = [];
      var el = h('p.big.at.mid.typed', { left: 130, top: 104, width: 1020, dir: side(text) });
      text.split(/(\s+)/).forEach(function (x) {
        if (/\S/.test(x)) {
          var seen = h('b');
          words.push({ from: at, x: x, seen: seen });
          el.appendChild(h('span.tw', null, h('i', null, said(x)), seen));
        } else el.appendChild(document.createTextNode(' '));
        at += x.length;
      });
      var last = -1;
      return { el: el, to: function (part, quiet) {
        var n = Math.ceil(text.length * Math.min(1, part));
        if (n === last) return;
        words.forEach(function (w) {
          var now = w.x.slice(0, Math.max(0, n - w.from));
          if (w.seen.textContent === now) return;
          if (!w.seen.textContent && !quiet) drum('key');
          empty(w.seen);
          w.seen.appendChild(said(now));
        });
        last = n;
      } };
    }

    function riddling(again) {
      var line = writing(word(s().riddle));
      var all = people(130, 640, 1020, 62);
      var candles = [0, 1, 2].map(function (i) { return candle(960 + i * 86, 372); });
      var value = h('p.big.at.mid', { left: 940, top: 572, width: 290, fontSize: 42 });
      var spot = h('div.at', { left: 440, top: 380, width: 470, height: 220 });
      var worth, hinted;
      var quiet = again || s().gone > 500;
      var draw = function () {
        if (worth !== s().worth) {
          worth = s().worth;
          candles.forEach(function (c, i) { c.className = 'at candle' + (i < worth ? '' : ' out'); });
          empty(value);
          tv.add(value, t('z_' + worth));
          if (!quiet) drum('puff');
        }
        var hint = s().hint ? word(s().hint) : '';
        if (hint !== hinted) {
          hinted = hint;
          empty(spot);
          tv.add(spot, hint
            ? h('div.box.mid.letter' + (quiet ? '' : '.pop'), null, h('span', null, t('z_starts')), ' ', h('b.big', null, said(hint)))
            : h('p.says.at', { left: 0, top: 40, width: 440 }, tv.quip('z_riddle')));
          if (hint && !quiet) drum('found');
        }
        all.update();
        quiet = false;
      };
      tv.show('deep', draw, [night(), line.el, plate(76, 570, 350), cover(126, 382, 250, '.shiver'), chip(), candles, value, spot, all.el, from()]);
      tv.fit(line.el, 96, 44, 236);
      line.el.style.top = 92 + Math.max(0, (240 - line.el.offsetHeight) / 2) + 'px';
      var type = function (first) { line.to(gone() / s().writing, first === true); later(60, type); };
      type(true);
      if (!again) drum('dum');
    }

    // ---------- somebody stopped everybody ----------

    function big(id, left, top, size, cls) {
      var box = drawn('div.at' + (cls || ''), { left: left, top: top, width: size, height: size }, ART.head(person(id).head));
      box.firstChild.style.width = box.firstChild.style.height = size + 'px';
      return box;
    }

    function rays() {
      var d = '';
      for (var i = 0; i < 12; i++) {
        var a = Math.PI * 2 * i / 12, b = a + Math.PI / 12;
        d += 'M340 380L' + (340 + 1400 * Math.cos(a)).toFixed(0) + ' ' + (380 + 1400 * Math.sin(a)).toFixed(0) + 'L' + (340 + 1400 * Math.cos(b)).toFixed(0) + ' ' + (380 + 1400 * Math.sin(b)).toFixed(0) + 'Z';
      }
      return drawn('div.at', { left: 0, top: 0, width: 1280, height: 720 }, '<svg viewBox="0 0 1280 720" width="1280" height="720"><path d="' + d + '" fill="#9c0f4e"/></svg>');
    }

    function say(again) {
      var p = person(s().buzzer);
      var title = h('h1.big.at.mid', { left: 640, top: 60, width: 610 }, t('z_first', { a: said(p.name) }));
      var n = h('div.big.at.mid.fives', { left: 780, top: 250, width: 330, height: 300 });
      var near = s().photo && person(s().photo.id);
      var line = near && h('p.at.mid.photoline', { left: 640, top: 630, width: 610, fontSize: 30 }, head(near, 58), t('z_photo', { a: said(near.name), b: h('bdi', null, (s().photo.ms / 1000).toFixed(2)) }));
      tv.show('pink', null, [rays(), big(s().buzzer, 60, 70, 570, again ? '' : '.pop'), title, n,
        h('p.at.mid', { left: 640, top: 566, width: 610, fontSize: 36 }, h('strong', null, t('z_stare'))), line]);
      tv.fit(title, 104, 40, 170);
      var shown;
      var tick = function () {
        var now = Math.max(0, Math.min(5, Math.ceil((tv.left() || 0) / 1000)));
        if (now !== shown) {
          if (shown !== undefined) drum('tak');
          shown = now;
          empty(n);
          n.appendChild(h('span.pop', null, now));
        }
        later(80, tick);
      };
      tick();
      if (!again) drum('buzz');
    }

    function check(again) {
      var p = person(s().buzzer);
      var title = h('h1.big.at.mid', { left: 90, top: 48, width: 1100 }, t('z_only', { a: said(p.name) }));
      tv.show('deep', null, [title, big(s().buzzer, 430, 170, 420),
        tv.host(96, 476, 170, tv.quip('z_check'), { left: 60, top: 330, width: 340 }),
        h('div.big.at.mid.gold.wobble', { left: 900, top: 190, width: 300, fontSize: 330, lineHeight: 380 }, tv.lang() ? '?' : '؟')]);
      tv.fit(title, 78, 36, 100);
      var beat = 0;
      var roll = function () { drum(beat++ % 3 ? 'tak' : 'dum'); if (beat < 40) later(260, roll); };
      if (!again) roll();
    }

    // ---------- the answer ----------

    function told(again) {
      var win = s().winner;
      var no = s().refused;
      var title = h('h1.big.at.mid', { left: 300, top: 34, width: 700 }, t(!win ? 'z_nobody' : no ? 'z_refused' : 'z_bravo', win ? { a: said(person(win).name) } : {}));
      var answer = h('p.big', { dir: side(word(s().answer)) }, said(word(s().answer)));
      var box = h('div.box.at.answerbox' + (again ? '' : mokh() ? '.pop' : '.under'), { left: 330, top: 166, width: 640, height: 200 }, answer);
      var first = mokh() ? s().clues[0] : s().riddle;
      var reminder = h('p.at.mid', win ? { left: 220, top: 384, width: 860 } : { left: 300, top: 384, width: 700 }, said(word(first)));
      var lid = !mokh() && cover(465, 76, 350, again ? '.gone' : '');
      var gains = h('div.at.mid.gainers', { left: 40, top: 440, width: 1200, height: 124 });
      var against = h('p.at.mid', { left: 340, top: 566, width: 600, height: 50 });
      var totals = h('div.at.mid.totals', { left: 0, top: 622, width: 1280, height: 98 });
      var before;
      var draw = function () {
        if (s().refused !== no) { told(true); drum(s().refused ? 'horn' : 'found'); return; }
        var all = s().players.filter(function (p) { return !p.left; }).map(function (p) { return { p: p, n: p.score + (s().gains[p.id] || 0) }; })
          .sort(function (a, b) { return b.n - a.n; });
        var now = JSON.stringify([s().gains, s().against, all.map(function (x) { return [x.p.id, x.n]; })]);
        if (now === before) return;
        before = now;
        empty(gains);
        tv.add(gains, Object.keys(s().gains).map(function (id) {
          return h('span.gainer', { height: 124 }, head(person(id), 92), h('b', { fontSize: 60 }, h('bdi', { dir: 'ltr' }, '+' + s().gains[id])));
        }));
        empty(against);
        if (s().against.length) tv.add(against, h('span.chip.gold', null, t('z_no2', { a: s().against.length, b: s().needs })));
        empty(totals);
        var room = Math.floor(1240 / all.length);
        var size = Math.min(68, room - 54);
        tv.add(totals, all.map(function (x) {
          return h('span', { width: Math.min(room, 190) }, head(x.p, size), h('b', { fontSize: Math.round(Math.max(24, size * 0.56)) }, x.n));
        }));
      };
      tv.show(!win ? 'orange' : no ? 'pink' : 'leaf', draw, [
        win && big(win, 50, 150, 230, no ? '' : '.hop'), title, chip(), box, lid, reminder, gains, against, totals,
        !win && tv.host(70, 300, 190, tv.quip('z_none'), { left: 40, top: 142, width: 270 })
      ]);
      tv.fit(title, 84, 34, 108);
      tv.fit(answer, 124, 44, 176);
      tv.fit(reminder, 30, 20, 50);
      if (lid && !again) {
        drum('dum');
        later(900, function () { lid.className += ' gone'; box.className = 'box at answerbox pop'; drum(win ? 'yes' : 'cat'); });
      } else if (!again) drum(win ? 'yes' : 'cat');
    }

    return {
      screens: {
        hands: hands,
        ask: function (again) { (mokh() ? talking : riddling)(again); },
        say: say,
        check: check,
        told: told
      }
    };
  };
  window.buzzOnTv.texts = texts;
  window.buzzOnTv.says = says;
}());
