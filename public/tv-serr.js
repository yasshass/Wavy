// The TV during كلمة السرّ: a wall of the medina, with a word on every shutter. Like tv.js, it
// only knows what everybody in the room may see, so it never gets the map of the captains.
// Written for Chrome 38 (2014).
(function () {
  'use strict';

  var ART = window.ART;
  var INK = '#0b1b33';

  var texts = {
    serr: ['كلمة السرّ', 'Kelmet esserr'],
    mapHow: ['الخريطة عند القبطان برك. تحبّو تبدّلوه؟ من تلفوناتكم.', 'El 5arita 3and el 9obtan bark. Tbaddlouh? Men talifounetkom.'],
    waitWord: ['نستنّاو في كلمة من {a}', 'Nestannew fi kelma men {a}'],
    left: ['باقيلهم {a}', 'Be9ilhom {a}'],
    overWin: ['{a} ربحو الطرح!', '{a} rab7ou ettar7!'],
    overGone: ['نقصو اللعّابة، نعاودو بطرح جديد', 'Na9sou ella33aba, n3awdou b tar7 jdid']
  };

  var says = {
    hint: [
      ['القباطنة عندهم الخريطة. وأنا عندي مقروضة.', 'El 9batna 3andhom el 5arita. W ena 3andi ma9roudha.'],
      ['كلمة وحدة ورقم! موش رواية.', 'Kelma wa7da w ra9m! Mouch riweya.'],
      ['اللي يغزر في تلفون القبطان، يغسل الماعن.', 'Elli yo8zer fi talifoun el 9obtan, ya8sel el me3en.']
    ],
    open: [
      ['صوّتو من تلفوناتكم. العياط ما يتحسبش.', 'Sawwtou men talifounetkom. El 3yat ma yet7asebch.'],
      ['ثبّتو! ورا شبّاك منهم ثمّة حاجة تغلي.', 'Thabbtou! Wra chobbek menhom famma 7aja ta8li.'],
      ['القبطان ما يقول شي. حتّى بالحاجبين.', 'El 9obtan ma y9oul chay. 7atta bel 7ajbin.']
    ],
    right: [
      ['«{a}» صحيحة! القبطان يستاهل كاس تاي.', '«{a}» s7i7a! El 9obtan yestehel kes tay.'],
      ['«{a}»: كان متخبّي وتلقى!', '«{a}»: ken met5abbi w tel9a!']
    ],
    cat: [
      ['ورا «{a}» قطّوس نايم. بالسياسة!', 'Wra «{a}» 9attous neyem. Bessiyasa!'],
      ['«{a}»؟ القطّوس يقول: سكّرو الشبّاك، ثمّة برد.', '«{a}»? El 9attous y9oul: sakkrou echchobbek, famma bard.']
    ],
    other: [
      ['«{a}»؟ الجيران يقولو لكم: يعيّشكم!', '«{a}»? Ejjiran y9oulou lkom: y3ayyechkom!'],
      ['«{a}» من الجيران. الكرم التونسي!', '«{a}» mel jiran. El karam ettounsi!']
    ],
    pot: [
      ['«{a}»! قلت لكم الكسكاس يغلي!', '«{a}»! 9otlkom el keskes ya8li!'],
      ['«{a}»! جيبو الشيفون، الكوجينة غرقت.', '«{a}»! Jibou echchiffoun, el koujina 8er9et.']
    ],
    all: [
      ['الجماعة الكل في الشبابيك. شكون يطيّب؟', 'Ejjme3a elkoll fechchbebek. Chkoun ytayyeb?'],
      ['مبروك! والخاسر يسكّر الشبابيك.', 'Mabrouk! Wel 5aser ysakker echchbebek.']
    ]
  };

  // The wall, on the stage.
  var LEFT = 262, TOP = 84, WIDE = 1004, TALL = 524;

  window.wallOnTv = function (tv) {
    var h = tv.h, drawn = tv.drawn, said = tv.said, t = tv.t, head = tv.head, person = tv.person, later = tv.later, drum = tv.drum;
    var SCREENS = {};
    var seen; // the last shutter the room has watched opening

    function s() { return tv.state(); }
    function word(w) { return w[tv.lang() ? 'lt' : 'ar']; }
    function teamName(i) { return ART.teams[i][tv.lang() ? 'lt' : 'ar']; }
    function sign(k, size) {
      var el = drawn('span', null, ART.sign(k)).firstChild;
      el.style.width = el.style.height = size + 'px';
      return el;
    }

    function medina() {
      var line = 'stroke="' + INK + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
      return drawn('div.at', { left: 0, top: 0 }, '<svg viewBox="0 0 1280 720" width="1280" height="720">'
        // a dome, an aerial and the washing, above the wall
        + '<path d="M300 62Q300 8 360 8T420 62Z" fill="#2f9d8a" ' + line + '/><path d="M360 8V-6" ' + line + '/>'
        + '<path d="M560 30H880" ' + line + ' stroke-width="4"/><path d="M590 30h44l4 30h-52z" fill="#d0186a" ' + line + '/><path d="M668 30v22q0 8 14 8h20V48H688V30z" fill="#fff" ' + line
        + '/><path d="M734 30v22q0 8 14 8h20V48H754V30z" fill="#fff" ' + line + '/><path d="M806 30h50v30H806z" fill="#ffc21a" ' + line + '/><path d="M560 62V24M880 62V24" ' + line + '/>'
        + '<path d="M1120 62V40" ' + line + '/><path d="M1086 6Q1080 52 1132 48Z" fill="#cdd8e4" ' + line + '/><path d="M1109 27l22-16" ' + line + '/>'
        + '<path d="M244 720V62H1290V720Z" fill="#fff4da" ' + line + '/><path d="M244 62H1290V74H244Z" fill="#1463b8" ' + line + '/>'
        + '</svg>');
    }

    // ---------- the wall ----------

    function wall() {
      var v = s();
      var many = v.wall.length;
      var cols = many === 16 ? 4 : 5, rows = many / cols;
      var pitch = WIDE / cols, floor = TALL / rows;
      var wide = Math.round(pitch - 20), tall = Math.round(floor - 15);
      var fresh = v.last && seen !== undefined && seen !== v.n ? v.last.w : -1;
      seen = v.n;
      var box = h('div.at', { left: LEFT, top: TOP, dir: 'ltr' });
      var cells = v.wall.map(function (c, w) {
        var plate = h('div.plate', { width: wide - 18 }, said(word(c.w)));
        var inside = h('div.inside');
        var votes = h('div.voters', { width: wide });
        var shutter = h('div.shutter', { width: wide, height: tall }, inside, h('i.sh.one'), h('i.sh.two'), plate);
        // The first word is at the top right, as on the phones, whatever the script.
        var el = h('div.at.cell', { left: Math.round((cols - 1 - w % cols) * pitch) + 10, top: Math.round(Math.floor(w / cols) * floor) + 6, width: wide, height: tall }, shutter, votes);
        box.appendChild(el);
        return { el: el, shutter: shutter, inside: inside, plate: plate, votes: votes, open: false, who: '' };
      });

      function closed(c) {
        c.plate.style.top = Math.round((tall - 66) / 2) + 'px';
        c.plate.style.height = '52px';
        c.plate.style.lineHeight = '44px';
        tv.fit(c.plate, rows > 4 ? 38 : 42, 18, 52);
      }

      /** Somebody of the team, a cat or the pot looks out. */
      function unshut(c, w, still, missed) {
        var k = s().wall[w].k;
        var room = tall - 44;
        c.open = true;
        c.shutter.className = 'shutter k-' + k + (still ? ' still' : '') + (missed ? ' missed' : '') + ' open';
        c.inside.innerHTML = '';
        if (typeof k === 'number') {
          var ids = s().teams[k].ids;
          c.inside.appendChild(ids.length ? head(person(ids[w % ids.length]), room) : sign(k, room));
          c.inside.appendChild(h('div.at', { left: 8, top: tall - 84 }, sign(k, 30)));
        } else c.inside.appendChild(sign(k, room));
        c.plate.style.top = tall - 43 + 'px';
        c.plate.style.height = '30px';
        c.plate.style.lineHeight = '26px';
        tv.fit(c.plate, 22, 12, 30);
      }

      function update() {
        var now = s();
        cells.forEach(function (c, w) {
          if (now.wall[w].on && !c.open && w !== fresh) {
            if (now.last && now.last.w === w && now.n !== seen) { seen = now.n; sound(now.last); unshut(c, w); }
            else unshut(c, w, true);
          }
          var ids = [], id;
          for (id in now.votes || {}) if (now.votes[id] === w) ids.push(id);
          if (c.who === ids.join()) return;
          if (ids.length > c.who.split(',').length - (c.who ? 0 : 1)) drum('tak');
          c.who = ids.join();
          c.votes.innerHTML = '';
          ids.forEach(function (x) { c.votes.appendChild(head(person(x), Math.min(42, Math.floor(wide / ids.length)))); });
        });
      }

      return {
        el: box,
        /** Once on the stage: letters can be measured, and the shutter just pulled can open. */
        ready: function (then) {
          cells.forEach(closed);
          update();
          if (fresh < 0) { if (then) then(0); return; }
          later(260, function () { sound(s().last); unshut(cells[fresh], fresh); fresh = -1; });
          if (then) then(1500);
        },
        update: update,
        /** At the end, everybody else looks out, one after the other. */
        openAll: function (still) {
          var i = 0;
          cells.forEach(function (c, w) {
            if (c.open || w === fresh) return;
            if (still) unshut(c, w, true, true);
            else later(70 * i++, function () { unshut(c, w, false, true); });
          });
        }
      };
    }

    function sound(last) {
      drum('door');
      later(180, function () { drum(last.k === last.side ? 'found' : last.k === 'cat' ? 'cat' : last.k === 'pot' ? 'over' : 'horn'); });
      if (last.k === 'pot') {
        var stage = document.getElementById('stage');
        stage.className += ' quake';
        later(700, function () { stage.className = stage.className.replace(' quake', ''); });
      }
    }

    /** What Si Bambalouni thinks of the last shutter, or of the wait. */
    function comment() {
      var v = s(), last = v.last;
      var old = !last || (v.phase === 'open' && last.side !== v.side) || (v.phase === 'open' && !v.hint.got);
      if (old) return tv.quip(v.phase === 'open' ? 'open' : 'hint', {}, v.n);
      return tv.quip(last.k === last.side ? 'right' : last.k === 'cat' ? 'cat' : last.k === 'pot' ? 'pot' : 'other', { a: said(word(v.wall[last.w].w)) }, v.n);
    }

    // ---------- around the wall ----------

    /** At the bottom: each team with the number of its people still behind the shutters. */
    function street(middle) {
      var sides = [h('div'), h('div')];
      var bar = h('div.street', null, sides[0], middle, sides[1]);
      return {
        el: bar,
        update: function () {
          var v = s();
          sides.forEach(function (box, i) {
            box.className = 'crew ' + (i ? 'two' : 'one') + (v.phase !== 'over' && v.side !== i ? ' off' : '');
            box.style.background = ART.teams[i].color;
            box.innerHTML = '';
            tv.add(box, [sign(i, 62), h('p.big', { fontSize: 38, lineHeight: 44 }, teamName(i)),
              h('p', { fontSize: 24, lineHeight: 32 }, v.phase === 'over' ? h('bdi', { dir: 'ltr' }, '+' + v.teams[i].delta) : t('left', { a: v.todo[i] }))]);
          });
        }
      };
    }

    function side(bubble) {
      var v = s();
      var p = person(v.captains[v.side]);
      return [
        h('div.at.mid', { left: 0, top: tv.left() === null ? 26 : 128, width: 244 }, h('span.chip', { fontSize: 22 }, t('round', { a: v.round, b: v.rounds }))),
        v.phase !== 'over' && [
          h('div.at', { left: 66, top: 206 }, head(p, 112)),
          h('div.at', { left: 82, top: 162 }, sign('cap', 78)),
          h('div.at.mid', { left: 6, top: 322, width: 232 }, tv.label('span.stagename', p.name))
        ],
        bubble,
        tv.host(64, 498, 104)
      ];
    }

    function screen(middle, onReady) {
      return function (again) {
        var v = s();
        var bricks = wall();
        var line = h('div.saying');
        var bar = street(line);
        var bubble = h('p.says.at', { left: 12, top: 372, width: 220, fontSize: 18 });
        var told = null;
        tv.show('medina', null, [medina(), bricks.el, tv.clock(), side(bubble), bar.el]);
        var refresh = function () {
          bar.update();
          var now = [s().phase, s().n].join();
          if (now === told) return;
          told = now;
          bubble.innerHTML = '';
          tv.add(bubble, comment());
          tv.fit(bubble, 19, 13, 118);
        };
        middle(line, v);
        tv.onUpdate(function () { bricks.update(); refresh(); });
        refresh();
        bricks.ready(onReady && function (wait) { onReady(bricks, line, v, again, wait, bubble); });
      };
    }

    SCREENS.hint = screen(function (line, v) {
      tv.add(line, h('p.big', null, t('waitWord', { a: said(person(v.captains[v.side]).name) })));
      tv.fit(line.firstChild, 44, 22, 100);
    });

    SCREENS.open = screen(function (line, v) {
      line.className = 'saying lit';
      var text = h('p.big.clue', null, said(v.hint.text));
      tv.add(line, [text, h('b.count', null, v.hint.count)]);
      tv.fit(text, 68, 26, 100);
      drum('dum');
    });

    SCREENS.over = screen(function () {}, function (bricks, line, v, again, wait, bubble) {
      var end = function () {
        var won = v.result.winner;
        line.className = 'saying lit';
        tv.add(line, h('p.big', null, won === null ? t('overGone') : t('overWin', { a: teamName(won) })));
        tv.fit(line.firstChild, 54, 24, 100);
        bricks.openAll(again);
        if (again || won === null) return;
        drum('win');
        if (v.result.why !== 'all') return;
        bubble.innerHTML = '';
        tv.add(bubble, tv.quip('all', {}));
        tv.fit(bubble, 19, 13, 118);
      };
      if (again || !wait) end(); else later(wait, end);
    });

    return { screens: SCREENS };
  };
  window.wallOnTv.texts = texts;
  window.wallOnTv.says = says;
}());
