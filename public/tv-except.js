// The TV during the games where everybody knows except one: the thing with its big eyes, the number
// on its balcony or the board of the secret rule, all behind the back of the seeker. The room reads
// the secret here, and only once the seeker has turned around. Written for Chrome 38 (2014), like tv.js.
(function () {
  'use strict';

  var ART = window.ART;
  var INK = '#0b1b33';
  var EDGE = 'stroke="' + INK + '" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"';

  var texts = {
    aki: ['أوصف عكي الحاجة', 'Awsef 3aki el 7aja'],
    ashra: ['من 1 لـ10', 'Men 1 l 10'],
    sistam: ['شنوّة السيستام؟', 'Chnowwa essistam?'],
    x_back: ['ضهرك للتلفزة يا {a}!', 'Dhahrek lettalvza ya {a}!'],
    x_soon: ['كي المفتّش يضغط «حاضر»، السرّ يطلع هوني', 'Ki el mofattech yenzel «7adher», esserr yatla3 houni'],
    x_doAki: ['حاجة عندكم الكل. كل واحد يوصف متاعو هو، بكلمة.', '7aja 3andkom elkoll. Kol wa7ed yousef mta3ou houwa, b kelma.'],
    x_doAshra: ['رقم من 1 (شويّة) لـ10 (برشا برشا). كل واحد يلوّج على جواب يستاهلو.', 'Ra9m men 1 (chwaya) l 10 (barcha barcha). Kol wa7ed ylawwej 3la jaweb yestehlou.'],
    x_doSistam: ['قاعدة سرّية. المفتّش يسأل، وإنتوما تتبعوها في كل جواب.', '9a3da serriya. El mofattech yes2el, w entouma tetb3ouha fi kol jaweb.'],
    x_left: ['مازالو {a} ما كتبوش', 'Mazelou {a} ma ktbouch'],
    x_all: ['الكل كتبو. توّا بالسكات!', 'El kol ktbou. Tawa bessket!'],
    x_two: ['{a}: محاولتين', '{a}: mo7awltin'],
    x_one: ['{a}: محاولة وحدة', '{a}: mo7awla wa7da'],
    x_no: ['«{a}»؟ لا!', '«{a}»? La!'],
    x_more: ['{a}؟ أكثر!', '{a}? Akther!'],
    x_less: ['{a}؟ أقلّ!', '{a}? A9all!'],
    x_notRule: ['لا، موش هاذي القاعدة!', 'La, mouch hethi el 9a3da!'],
    x_again: ['كل واحد ينجّم يزيد وحدة', 'Kol wa7ed ynajjem yzid wa7da'],
    x_slips: ['الغلطات', 'El 8altat'],
    x_slip: ['غلطة عند {a}!', '8alta 3and {a}!'],
    x_hush: ['سكوت! الكلمة عند {a}', 'Skout! El kelma 3and {a}'],
    x_judge: ['البقية يحكمو في تلفوناتهم: هي ولّا لا؟', 'El be9ya yo7kmou fi talifounethom: hiya walla la?'],
    x_follow: ['جاوبو بالصوت العالي، وديما بالقاعدة!', 'Jawbou bessout el 3ali, w dima bel 9a3da!'],
    x_go: ['كمّلو بنفس القاعدة!', 'Kammlou b nafs el 9a3da!'],
    x_lastSay: ['وفى الوقت! آخر فرصة عند {a}', 'Wfa el wa9t! E5er forsa 3and {a}'],
    x_three: ['{a}: 3 محاولات', '{a}: 3 mo7awlet'],
    x_ask: ['«شنوّة كليت اليوم؟»', '«Chnowwa klit lyoum?»'],
    x_bravo: ['برافو {a}!', 'Bravo {a}!'],
    x_close: ['قريب برشا يا {a}!', '9rib barcha ya {a}!'],
    x_escaped: ['فلتت من {a}!', 'Feltet men {a}!'],
    x_tried: ['المحاولات: {a}', 'El mo7awlet: {a}'],
    x_crown: ['شكون ياخو التاج؟ القرار عند {a}', 'Chkoun ye5ou ettej? El 9arar 3and {a}'],
    x_crowned: ['التاج لـ{a}!', 'Ettej l {a}!']
  };

  var says = {
    b_aki: [
      ['أوصفو متاعكم إنتوما، موش متاع الجار.', 'Awsfou mta3kom entouma, mouch mta3 ejjar.'],
      ['كلمة تكفي. الرواية خلّيوها للشتاء.', 'Kelma tekfi. Erriweya 5alliwha lel chte.'],
      ['اللي يضحك بالسكات يربح برشا وقت.', 'Elli yodh7ok bessket yerba7 barcha wa9t.']
    ],
    b_ashra: [
      ['7 عند جدّتي هي 3 عند خالتي. حساب صعيب!', '7 3and jaddti hiya 3 3and 5alti. 7seb s3ib!'],
      ['الذوق ما فيه نقاش. فيه رقم برك.', 'Edhdhou9 ma fih n9ach. Fih ra9m bark.'],
      ['ما توريوش بصوابعكم! حتّى تحت الطاولة.', 'Ma twarriwch b swab3kom! 7atta ta7t ettawla.']
    ],
    b_sistam: [
      ['اللي ينسى القاعدة، الزمّارة ما تنساهش.', 'Elli yensa el 9a3da, ezzommara ma tensehch.'],
      ['جاوبو عادي. عادي برشا. موش هكّا!', 'Jawbou 3adi. 3adi barcha. Mouch hakka!'],
      ['المفتّش يسأل، وإنتوما في عالم آخر.', 'El mofattech yes2el, w entouma fi 3alem e5er.']
    ]
  };

  window.exceptOnTv = function (tv) {
    var h = tv.h, drawn = tv.drawn, said = tv.said, t = tv.t, head = tv.head, person = tv.person, later = tv.later, drum = tv.drum;

    function s() { return tv.state(); }
    function word(pair) { return pair[tv.lang() ? 'lt' : 'ar']; }
    function plus(n) { return h('bdi', { dir: 'ltr' }, '+' + n); }
    function seeker() { return person(s().seeker); }
    /** The others, and those who went home after saying something. */
    function helpers() {
      var said = s().hints || [];
      return s().players.filter(function (p) {
        return p.id !== s().seeker && ((p.playing && !p.left) || said.some(function (x) { return x.by === p.id; }));
      });
    }
    function empty(el) { while (el.firstChild) el.removeChild(el.firstChild); }
    function chip() { return s().rounds > 1 && h('span.chip.at', { left: 1060, top: 30 }, t('round', { a: s().round, b: s().rounds })); }

    // ---------- drawings ----------

    /** The seeker, seen from behind: the top of a head over the back of a chair. */
    function chair(left, top, width) {
      var tall = Math.round(width * 0.9);
      return drawn('div.at', { left: left, top: top, width: width, height: tall }, '<svg viewBox="0 0 300 270" width="' + width + '" height="' + tall + '">'
        + '<g transform="translate(62 ' + (12 - ART.brow(seeker().head) * 175) + ') scale(1.46)">' + ART.behind(seeker().head) + '</g>'
        + '<path d="M14 270V130Q16 100 46 100H254Q284 100 286 130V270Z" fill="#1463b8" ' + EDGE + '/>'
        + '<path d="M62 126V270M106 126V270M150 126V270M194 126V270M238 126V270" stroke="#0c4687" stroke-width="7"/></svg>');
    }

    function eye(x, y, r, dx, dy) {
      return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" ' + EDGE + '/><circle cx="' + (x + dx) + '" cy="' + (y + dy) + '" r="' + r * 0.42 + '" fill="' + INK + '"/>';
    }

    /** Something that everybody has, whatever it is: its name, with eyes, a mouth and little legs. */
    function creature(left, top, width, tall, color) {
      var name = h('p.big.at.mid', { left: 24, top: 74, width: width - 48 }, h('span', null, said(word(s().secret))));
      var box = drawn('div.at.wobble', { left: left, top: top, width: width, height: tall }, '<svg viewBox="0 0 ' + width + ' ' + tall + '" width="' + width + '" height="' + tall + '">'
        + '<path d="M' + width * 0.34 + ' ' + (tall - 40) + 'v34h-26M' + width * 0.66 + ' ' + (tall - 40) + 'v34h26" fill="none" ' + EDGE + '/>'
        + '<rect x="6" y="44" width="' + (width - 12) + '" height="' + (tall - 80) + '" rx="40" fill="' + color + '" ' + EDGE + '/>'
        + eye(width * 0.38, 46, 32, 5, 12) + eye(width * 0.6, 42, 38, -8, 14)
        + '<path d="M' + (width / 2 - 38) + ' ' + (tall - 66) + 'q38 26 76 0" fill="none" ' + EDGE + '/></svg>');
      box.appendChild(name);
      return { el: box, fit: function () {
        var room = tall - 80 - 74;
        tv.fit(name, 120, 34, room);
        name.style.top = 78 + (room - name.offsetHeight) / 2 + 'px';
      } };
    }

    /** The number leans over its balcony, in front of a blue door. */
    function balcony(left, top) {
      return drawn('div.at', { left: left, top: top, width: 440, height: 390 }, '<svg viewBox="0 0 440 390" width="440" height="390">'
        + '<path d="M70 330V150Q70 14 220 14T370 150V330Z" fill="#1463b8" ' + EDGE + '/><path d="M220 14V330" stroke="#0c4687" stroke-width="6"/>'
        + '<g class="wobble2"><text x="220" y="292" text-anchor="middle" font-family="Lalezar" font-size="' + (s().secret > 9 ? 270 : 330) + '" fill="#ffc21a" stroke="' + INK + '" stroke-width="16" paint-order="stroke" stroke-linejoin="round">' + s().secret + '</text>'
        + eye(186, 62, 26, 5, 10) + eye(246, 56, 32, -6, 13) + '</g>'
        + '<path d="M22 318H418V366H22Z" fill="#fff" ' + EDGE + '/><path d="M22 250H418" ' + EDGE + '/><path d="M44 250V318M88 250V318M132 250V318M176 250V318M220 250V318M264 250V318M308 250V318M352 250V318M396 250V318" ' + EDGE + '/></svg>');
    }

    // ---------- turn your back ----------

    function back(again) {
      var p = seeker();
      var title = h('h1.big.at.mid', { left: 250, top: 38, width: 780 }, t('x_back', { a: said(p.name) }));
      var how = h('p.at.mid', { left: 470, top: 500, width: 760, fontSize: 30 }, h('strong', null, t({ aki: 'x_doAki', ashra: 'x_doAshra', sistam: 'x_doSistam' }[s().pick])));
      var turning = drawn('div.at.turning', { left: 110, top: 190, width: 250, height: 260 }, ART.head(p.head));
      turning.firstChild.style.width = '250px';
      turning.firstChild.style.height = '260px';
      tv.show('sun', null, [
        title, chip(), turning,
        drawn('div.at', { left: 396, top: 220, width: 190, height: 170 }, '<svg viewBox="0 0 190 170" width="190" height="170"><path d="M176 40Q96-8 40 62" fill="none" stroke="#d0186a" stroke-width="20" stroke-linecap="round"/><path d="M6 44L30 112 84 66Z" fill="#d0186a" ' + EDGE + '/></svg>'),
        h('div.box.at.mid', { left: 620, top: 186, width: 580, height: 290, padding: '20px' },
          h('p.big', { fontSize: 170, lineHeight: 176, color: '#d0186a' }, '؟'), h('p', { fontSize: 24 }, t('x_soon'))),
        how,
        tv.host(90, 540, 140, tv.quip('b_' + s().pick), { left: 270, top: 600, width: 640 })
      ]);
      tv.fit(title, 84, 34, 110);
      tv.fit(how, 30, 21, 90);
      if (!again) drum('dum');
    }

    // ---------- the hunt ----------

    /** The others on both sides, each with a place of their own: what they say appears next to them. */
    function sides(people) {
      var half = Math.ceil(people.length / 2);
      var tall = Math.min(180, Math.floor(536 / half));
      var size = Math.min(116, tall - 12);
      var shown = {};
      var rows = people.map(function (p, i) {
        var right = i % 2 === 0;
        var many = right ? half : people.length - half;
        var top = 98 + (536 - tall * many) / 2 + Math.floor(i / 2) * tall;
        var bubble = h('div.hintbox' + (right ? '.right' : ''), { height: tall });
        var face = head(p, size);
        var el = h('div.at.hintrow', { left: right ? 846 : 18, top: top, width: 416, height: tall },
          h('span.at', { left: right ? 416 - size : 0, top: (tall - size) / 2 - 4, width: size, height: size }, face), bubble);
        bubble.style[right ? 'right' : 'left'] = size + 10 + 'px';
        bubble.style.width = 416 - size - 14 + 'px';
        return { id: p.id, el: el, face: face, bubble: bubble };
      });
      return {
        el: rows.map(function (r) { return r.el; }),
        update: function (quiet) {
          rows.forEach(function (r) {
            var mine = s().hints.filter(function (x) { return x.by === r.id; });
            r.face.style.opacity = mine.length ? 1 : 0.45;
            if (shown[r.id] === mine.length) return;
            var grown = mine.length > (shown[r.id] || 0);
            shown[r.id] = mine.length;
            empty(r.bubble);
            if (!mine.length) return;
            var one = mine.length === 1;
            // With many people there is no room for the first topic next to the second one.
            var says = h('div.says' + (grown && !quiet ? '.pop' : ''), null, mine.map(function (x, i) {
              return h('p', null, x.ask && (tall > 120 || i === mine.length - 1) && h('small', null, word(x.ask)), h('b.big', null, said(x.text)));
            }));
            r.bubble.appendChild(says);
            tv.fit(says, one ? 46 : 34, 15, Math.min(160, tall - 8));
            if (grown && !quiet) drum('tak');
          });
        }
      };
    }

    /** Something went wrong, across the whole screen, for a moment. */
    function band(what, more, sound, low) {
      var old = document.getElementById('horn');
      if (old) old.parentNode.removeChild(old);
      var line = h('p.big.mid', null, what);
      var el = h('div' + (low ? '.low' : ''), { id: 'horn' }, line, more && h('p.mid', { fontSize: 32 }, more));
      document.getElementById('stage').appendChild(el);
      tv.fit(line, low ? 72 : 110, 34, low ? 96 : more ? 150 : 210);
      drum(sound);
      later(2600, function () { if (el.parentNode) el.parentNode.removeChild(el); });
    }

    function tries() { return t({ 1: 'x_one', 2: 'x_two' }[s().more] || 'x_three', { a: said(seeker().name) }); }

    function missed() {
      var last = s().guesses[s().guesses.length - 1];
      if (last.number) return t(last.more ? 'x_more' : 'x_less', { a: last.number });
      return last.text ? t('x_no', { a: said(last.text) }) : t('x_notRule');
    }

    function describing(again) {
      var people = helpers();
      var ids = JSON.stringify(people.map(function (p) { return p.id; }));
      var both = sides(people);
      var number = s().pick === 'ashra';
      var thing = !number && creature(440, 96, 400, 330, '#fff');
      var waits = h('span.chip.at', { top: 654 });
      var left = h('span.chip.gold.at', { top: 654 });
      waits.style[tv.lang() ? 'left' : 'right'] = left.style[tv.lang() ? 'right' : 'left'] = '24px';
      var heard = s().guesses.length;
      var quiet = true;
      var title = h('h1.big.at.mid', { left: 130, top: 22, width: 900 }, t('x_back', { a: said(seeker().name) }));
      tv.show(number ? 'sky' : 'sun', function () {
        if (JSON.stringify(helpers().map(function (p) { return p.id; })) !== ids) { describing(true); return; }
        both.update(quiet);
        var late = tv.marked().filter(function (p) { return p.id !== s().seeker && !p.mark; }).length;
        empty(waits);
        tv.add(waits, t(late ? 'x_left' : 'x_all', { a: late }));
        empty(left);
        tv.add(left, tries());
        if (s().guesses.length > heard) { heard = s().guesses.length; band(missed(), t('x_again'), 'cat'); }
        quiet = false;
      }, [title, both.el, number ? balcony(420, 88) : thing.el, chair(515, 486, 250), waits, left, tv.clock(s().seconds * 1000)]);
      if (thing) thing.fit();
      tv.fit(title, 46, 26, 60);
      if (!again) drum('dum');
    }

    // ---------- the rule ----------

    function board(top, tall) {
      var line = h('p.big', null, said(word(s().secret)));
      var ex = s().secret.ex && h('p.example', null, t('x_ask'), ' ', h('b', null, said(word(s().secret.ex))));
      return {
        el: h('div.box.at.ruleboard', { left: 60, top: top, width: 860, height: tall }, h('div', null, line, ex)),
        fit: function () { tv.fit(line, 72, 30, tall - (ex ? 116 : 30)); if (ex) tv.fit(ex, 28, 18, 84); }
      };
    }

    function ruling(again) {
      var people = helpers();
      var ids = JSON.stringify(people.map(function (p) { return p.id; }));
      var moment = function () { return [s().judging, s().last].join(); };
      var before = moment();
      var tried = s().tries;
      var heard = s().slip ? s().slip.n : 0;
      var total = function () { return people.reduce(function (n, p) { return n + (s().slips[p.id] || 0); }, 0); };
      var rule = board(118, 250);
      var count = h('div.flap', null, total());
      // They sit on both sides of the chair, on two lines when they are many.
      var half = Math.ceil(people.length / 2);
      var lines = half > 4 ? 2 : 1;
      var size = Math.min(lines > 1 ? 88 : 132, Math.floor(470 / Math.ceil(half / lines)) - 14);
      var badges = people.map(function (p) { return h('b.badge', null, ''); });
      var group = function (from, to, left) {
        return h('div.at.heads.slipping', { left: left, top: lines > 1 ? 424 : 430, width: 480 }, people.slice(from, to).map(function (p, i) {
          return h('span', { width: size + 12 }, badges[from + i], head(p, size), lines < 2 && tv.label('small', p.name));
        }));
      };
      var title = h('h1.big.at.mid', { left: 130, top: 22, width: 900 }, t('x_back', { a: said(seeker().name) }));
      var foot = h('p.at.mid', { left: 20, top: 654, width: 490 }, h('span.chip.gold', null, tries()));
      var tip = h('p.at.mid', { left: 780, top: 640, width: 470, fontSize: 28 }, h('strong', null, t(s().tries ? 'x_go' : 'x_follow')));
      var hush = s().judging && h('div.at.mid.hush', { left: 0, top: 402, width: 1280, height: 318 },
        h('p.big', null, t(s().last ? 'x_lastSay' : 'x_hush', { a: said(seeker().name) })), h('p', { fontSize: 32 }, t('x_judge')));
      tv.show(s().judging ? 'deep' : 'orange', function () {
        if (JSON.stringify(helpers().map(function (p) { return p.id; })) !== ids || moment() !== before) {
          var wrong = s().tries > tried;
          ruling(true);
          if (wrong) band(t('x_notRule'), t('x_go'), 'cat');
          return;
        }
        people.forEach(function (p, i) {
          var n = s().slips[p.id] || 0;
          badges[i].textContent = n || '';
          badges[i].style.opacity = n ? 1 : 0;
        });
        count.textContent = total();
        if (s().slip && s().slip.n > heard) {
          heard = s().slip.n;
          band([head(person(s().slip.by), 84), t('x_slip', { a: said(person(s().slip.by).name) })], null, 'horn', true);
          count.className = 'flap flip';
          later(500, function () { count.className = 'flap'; });
        }
      }, [
        title, rule.el,
        h('div.at.mid', { left: 960, top: 118, width: 270 }, h('p.big', { fontSize: 38 }, t('x_slips')), count),
        !s().judging && [group(0, half, 30), group(half, people.length, 770), chair(515, 440, 250), foot, tip],
        hush, tv.clock(s().seconds * 1000)
      ]);
      rule.fit();
      tv.fit(title, 46, 26, 60);
      tv.fit(tip, 28, 19, 72);
      if (hush) { tv.fit(hush.firstChild, 88, 40, 130); if (!again || before) drum('tak'); }
      if (!again) drum('dum');
    }

    // ---------- the secret is out ----------

    function caught(again) {
      var p = seeker();
      var found = s().found;
      var close = !found && s().pick === 'ashra' && s().gains[s().seeker] > (s().crown === s().seeker ? 1 : 0);
      var title = h('h1.big.at.mid', { left: 330, top: 36, width: 720 }, t(found ? 'x_bravo' : close ? 'x_close' : 'x_escaped', { a: said(p.name) }));
      var thing = s().pick === 'aki' && creature(420, 146, 540, 300, found ? '#ffc21a' : '#fff');
      var rule = s().pick === 'sistam' && board(164, 270);
      if (rule) rule.el.style.left = '300px';
      var tried = s().guesses.filter(function (g) { return g.text || g.number || g.w; }).map(function (g) { return said(String(g.text || g.number || word(g.w))); });
      var list = [];
      tried.forEach(function (x, i) { if (i) list.push(' · '); list.push(x); });
      var line = !found && list.length > 0 && h('p.at.mid', { left: 300, top: 456, width: 780, fontSize: 28 }, t('x_tried', { a: list }));
      var gains = h('div.at.mid.gainers', { left: 40, top: 526, width: 1200, height: 124 });
      var crown = h('p.big.at.mid', { left: 240, top: 652, width: 800, fontSize: 38 });
      var before, crowned;
      var draw = function () {
        if (s().found !== found) { caught(false); return; }
        var now = JSON.stringify([s().gains, s().crown]);
        if (now === before) return;
        var fresh = before !== undefined && s().crown && s().crown !== crowned;
        before = now;
        crowned = s().crown;
        var ids = Object.keys(s().gains).sort(function (a, b) { return s().gains[b] - s().gains[a]; });
        var size = Math.min(88, Math.floor(1180 / Math.max(1, ids.length)) - 62);
        empty(gains);
        tv.add(gains, ids.map(function (id) {
          return h('span.gainer', { height: 124 }, id === s().crown && drawn('i.tej' + (fresh ? '.pop' : ''), { width: Math.round(size * 0.66), height: Math.round(size * 0.66) }, ART.sign('tej')),
            head(person(id), size), h('b', { fontSize: Math.round(size * 0.56) }, plus(s().gains[id])));
        }));
        empty(crown);
        tv.add(crown, s().crown ? t('x_crowned', { a: said(person(s().crown).name) }) : t('x_crown', { a: said(p.name) }));
        tv.fit(crown, 38, 22, 56);
        if (fresh) drum('found');
      };
      tv.show(found ? 'leaf' : 'pink', draw, [
        drawn('div.at' + (found ? '.hop' : ''), { left: 50, top: 150, width: 230, height: 240 }, ART.head(p.head)),
        title, chip(), thing.el, rule && rule.el,
        s().pick === 'ashra' && h('p.big.at.mid', { left: 330, top: 134, width: 720, fontSize: 250, lineHeight: 320, color: '#ffc21a' }, s().secret, h('span', { fontSize: 100 }, '/10')),
        line, gains, crown
      ]);
      var face = document.querySelector('#stage .head');
      face.style.width = '230px';
      face.style.height = '240px';
      if (thing) thing.fit();
      if (rule) rule.fit();
      if (line) tv.fit(line, 28, 18, 44);
      tv.fit(title, 92, 36, 110);
      if (!again) drum(found ? 'yes' : 'cat');
    }

    return {
      screens: {
        back: back,
        hunt: function (again) { (s().pick === 'sistam' ? ruling : describing)(again); },
        caught: caught
      }
    };
  };
  window.exceptOnTv.texts = texts;
  window.exceptOnTv.says = says;
}());
