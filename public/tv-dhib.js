// The TV during ليلة الذيب: the medina at night, and the narrator who calls the characters one after
// the other, aloud when the sound is on. It knows who may be in the game, and never who
// is who: that only comes in the morning. Written for Chrome 38 (2014).
(function () {
  'use strict';

  var ART = window.ART;
  var INK = '#0b1b33';
  var DOOR_MS = 2600; // as on the phones

  // The characters and the narrator say the same here and on the phones: npm test checks it.
  var texts = {
    dhib: ['ليلة الذيب', 'Lilet edhib'],
    who_wolf: ['الذيب', 'Edhib'],
    who_cousin: ['ولد عمّ الذيب', 'Weld 3amm edhib'],
    who_twin: ['التوأم', 'Ettaw2am'],
    who_seer: ['الدقّازة', 'Edda99eza'],
    who_snatch: ['الخطّاف', 'El 5attaf'],
    who_blend: ['الخلّاط', 'El 5allat'],
    who_walk: ['النعسان', 'Enna3sen'],
    who_owl: ['البومة', 'El bouma'],
    who_hunter: ['الصيّاد', 'Essayyed'],
    who_clown: ['المهرّج', 'El mharrej'],
    who_plain: ['ناس ملاح', 'Nes mle7'],
    say_fall: ['طاح الليل على الحومة. وجوهكم في تلفوناتكم، وحدّ ما يحكي!', 'Ta7 ellil 3al 7ouma. Wjouhkom fi talifounetkom, w 7add ma ya7ki!'],
    say_wolf: ['يا ذيوبة، فيقو! شوفو شكون معاكم.', 'Ya dhyouba, fi9ou! Choufou chkoun m3akom.'],
    say_cousin: ['يا ولد عمّ الذيب، فيق! هاذم قرايبك.', 'Ya weld 3amm edhib, fi9! Hedhom 9raybek.'],
    say_twin: ['يا توأم، فيقو! وين الآخر؟', 'Ya taw2am, fi9ou! Win lo5er?'],
    say_seer: ['يا دقّازة، فيقي! شوفي آش مخبّين.', 'Ya da99eza, fi9i! Choufi ech m5abbin.'],
    say_snatch: ['يا خطّاف، فيق! اخطف كارطة، وشوفها.', 'Ya 5attaf, fi9! E5tef carta, w choufha.'],
    say_blend: ['يا خلّاط، فيق! خلّطلنا كارطات زوز.', 'Ya 5allat, fi9! 5allatelna cartet zouz.'],
    say_walk: ['يا نعسان، قوم وإنتي راقد! خوذ كارطة من تحت الزربية.', 'Ya na3sen, 9oum w enti ra9ed! 5oudh carta men ta7t ezzarbiya.'],
    say_owl: ['يا بومة، الليل باش يوفى. شوفي كارطتك.', 'Ya bouma, ellil bech youfa. Choufi cartetek.'],
    say_day: ['صباح الخير يا حومة! البارح، ثمّة ذيب يدور بيناتكم. ولّا لا؟', 'Sbe7 el 5ir ya 7ouma! El bere7, famma dhib ydour binetkom. Walla la?'],
    say_judge: ['وفى الحديث! شكون يبات البرّا الليلة؟', 'Wfa el 7dith! Chkoun ybet el barra ellila?'],
    say_caught: ['الذيب بات البرّا! الحومة ترقد مرتاحة.', 'Edhib bet el barra! El 7ouma tor9ed merte7a.'],
    say_free: ['الذيب فلت، ومازال يضحك!', 'Edhib flet, w mazel yodh7ek!'],
    say_wrong: ['ما ثمّة حتّى ذيب! وثمّة بريء بات البرّا.', 'Ma famma 7atta dhib! W famma bari2 bet el barra.'],
    say_peace: ['ما ثمّة حتّى ذيب، وفهمتوها. يعطيكم الصحّة!', 'Ma famma 7atta dhib, w fhemtouha. Ya3tikom essa77a!'],
    say_clown: ['هاذاكا اللي كان يستنّى فيه المهرّج!', 'Hedhaka elli ken yestanna fih el mharrej!'],
    say_fled: ['الذيب هرب لدارو! الحومة ربحت.', 'Edhib hrab l darou! El 7ouma rab7et.'],
    l_look: ['كل واحد يشوف كارطتو في السرّ', 'Kol wa7ed ychouf cartetou fesserr'],
    l_again: ['واحد خرج من الحومة: نعاودو نفرّقو', 'Wa7ed 5raj mel 7ouma: n3awdou nfar9ou'],
    l_cast: ['الأدوار متاع هالليلة، و3 منهم تحت الزربية', 'El adwar mta3 hallila, w 3 menhom ta7t ezzarbiya'],
    l_claim: ['قول شكون إنتي، من تلفونك. الكذب مسموح!', '9oul chkoun enti, men talifounek. El kedhb masmou7!'],
    l_hurry: ['حاضرين للتصويت: {a} من {b}', '7adhrin littaswit: {a} men {b}'],
    l_vote: ['صوّتو في تلفوناتكم', 'Sawwtou fi talifounetkom'],
    l_door: ['الباب يتحلّ...', 'El beb yet7all...'],
    l_out: ['بات البرّا: {a}', 'Bet el barra: {a}'],
    l_noout: ['حتّى حدّ ما بات البرّا', '7atta 7add ma bet el barra'],
    l_shot: ['والصيّاد جرّ معاه: {a}', 'Wessayyed jarr m3ah: {a}'],
    l_rug: ['تحت الزربية', 'Ta7t ezzarbiya']
  };

  var says = {
    l_deal: [
      ['3 كارطات تحت الزربية. ما تنحّيوهاش، فيها الغبرة.', '3 kartet ta7t ezzarbiya. Ma tna77iwhech, fiha el 8abra.'],
      ['ثمّة ذيب في الحومة. ولّا زوز. ولّا أنا نخرّف.', 'Famma dhib fel 7ouma. Walla zouz. Walla ena n5arref.'],
      ['اللي كارطتو مكشوفة، يغسل الماعن.', 'Elli cartetou makchoufa, ya8sel el me3en.']
    ],
    l_judge: [
      ['البرّا باردة، أما النجوم مزيانة.', 'El barra berda, ama ennjoum mezyana.'],
      ['اللي يبات البرّا، ياخو معاه مخدّة.', 'Elli ybet el barra, ye5ou m3ah m5adda.'],
      ['ما تخافش: غدوة الكل يتغدّاو مع بعضهم.', 'Ma t5afch: 8odwa elkoll yet8addaw m3a b3adhhom.']
    ]
  };

  var line = 'stroke="' + INK + '" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
  // Where eyes can open in the dark: the windows of the town.
  var WINDOWS = [[96, 470], [250, 392], [420, 486], [668, 420], [846, 478], [1010, 380], [1174, 470]];
  function town(day) {
    var sky = day ? '#cfeefb' : '#101d3d', wall = day ? '#fff' : '#24365f', door = day ? '#1463b8' : '#16264a', i, out;
    var stars = [[120, 90], [300, 60], [470, 150], [640, 70], [760, 190], [930, 50], [60, 240], [1220, 250], [560, 260], [380, 250], [1130, 60]];
    out = '<svg viewBox="0 0 1280 720" width="1280" height="720"><path d="M0 0H1280V720H0Z" fill="' + sky + '"/>';
    if (!day) for (i = 0; i < stars.length; i++) out += '<circle cx="' + stars[i][0] + '" cy="' + stars[i][1] + '" r="' + (i % 3 + 2) + '" fill="#fff"/>';
    out += '<circle cx="1120" cy="130" r="70" fill="#ffc21a"' + (day ? ' ' + line : '') + '/>';
    if (!day) out += '<circle cx="1098" cy="112" r="13" fill="#e9a90c"/><circle cx="1142" cy="150" r="18" fill="#e9a90c"/>';
    out += '<path d="M0 450H170V360H330V460H370Q370 380 440 380T510 460H590V390H750V450H930V340H1090V450H1280V720H0Z" fill="' + wall + '" ' + line + '/>';
    WINDOWS.forEach(function (w) { out += '<path d="M' + (w[0] - 30) + ' ' + (w[1] + 62) + 'V' + (w[1] + 20) + 'Q' + (w[0] - 30) + ' ' + (w[1] - 14) + ' ' + w[0] + ' ' + (w[1] - 14) + 'T' + (w[0] + 30) + ' ' + (w[1] + 20) + 'V' + (w[1] + 62) + 'Z" fill="' + door + '" ' + line + '/>'; });
    return out + '</svg>';
  }

  window.nightOnTv = function (tv) {
    var h = tv.h, drawn = tv.drawn, said = tv.said, t = tv.t, head = tv.head, person = tv.person, later = tv.later, drum = tv.drum;

    function s() { return tv.state(); }
    function empty(el) { while (el.firstChild) el.removeChild(el.firstChild); }
    function sized(box, w) { box.firstChild.style.width = box.firstChild.style.height = w + 'px'; return box; }
    function sign(name, size) { return sized(drawn('span', null, ART.sign(name)), size); }
    function chip() { return h('span.chip.at', { left: 1040, top: 26 }, t('d_round', { a: s().round, b: s().rounds })); }
    function kinds() { return s().cast.filter(function (k, i, all) { return all.indexOf(k) === i; }); }
    function many(k) { return s().cast.filter(function (x) { return x === k; }).length; }
    function drummer(left, top, size) { return sized(drawn('div.at.drummer', { left: left, top: top, width: size, height: size }, ART.drummer()), size); }

    /** Something redrawn only when what it shows has changed. */
    function lively(el, what, draw) {
      var before;
      return { el: el, update: function () {
        var now = JSON.stringify(what());
        if (now === before) return;
        before = now;
        empty(el);
        tv.add(el, draw());
      } };
    }

    /** The narrator and what he says, aloud if this TV can. */
    function speech(key, box, again) {
      var words = h('p.big', null, t('say_' + key));
      var bubble = h('div.narrator.at', box, words);
      var aloud = !again && tv.say(key);
      return { el: bubble, aloud: aloud, fit: function () {
        tv.fit(words, box.size || 58, 26, box.height - 30);
        words.style.marginTop = Math.max(0, Math.round((box.height - 36 - words.offsetHeight) / 2)) + 'px';
      } };
    }

    /** The characters of tonight, on one line. now: the one who is called. */
    function cast(top, now) {
      var all = kinds(), room = Math.floor(1220 / all.length), size = Math.min(76, room - 36);
      return h('div.at.mid.cast', { left: 20, top: top, width: 1240 }, all.map(function (k) {
        var n = many(k), name = h('b', null, t('who_' + k));
        return h('span' + (now === undefined ? '' : k === now ? '.now' : '.dim'), { width: Math.min(room - 8, 128) }, sign(k, size), name, n > 1 && h('i', null, h('bdi', { dir: 'ltr' }, '×' + n)));
      }));
    }

    /** Long names get smaller letters. */
    function fitNames() {
      var all = document.querySelectorAll('.cast b'), i;
      for (i = 0; i < all.length; i++) tv.fit(all[i], 22, 11, 34);
    }

    function deal(again) {
      var people = tv.crowd({ left: 60, top: 150, width: 1160 }, 112, 6, true);
      var title = h('h1.big.at.mid', { left: 130, top: 34, width: 890 }, t(s().again ? 'l_again' : 'l_look'));
      tv.show('plum', function () { people.update(tv.marked()); }, [chip(), title, people.el, drummer(30, 426, 150),
        h('p.says.at', { left: 200, top: 462, width: 620 }, tv.quip('l_deal')), h('p.at.mid', { left: 40, top: 562, width: 1200, fontSize: 25 }, h('strong', null, t('l_cast'))), cast(596), tv.clock()]);
      tv.fit(title, 62, 32, 90);
      fitNames();
      if (!again) { drum('dum'); later(220, function () { drum('tak'); }); }
      // So that the narrator never starts late.
      ['fall', 'day', 'judge', 'caught', 'free', 'wrong', 'peace', 'clown'].concat(kinds()).forEach(function (k) { if (texts['say_' + k]) tv.fetchLine(k); });
    }

    /** Somebody is awake behind a window. Nobody can tell who: the TV does not know either. */
    function eyes(sky) {
      later(500 + Math.random() * 1400, function () {
        var w = WINDOWS[Math.floor(Math.random() * WINDOWS.length)];
        var el = h('div.at.eyes', { left: w[0] - 22, top: w[1] + 12, width: 44, height: 20 }, h('i'), h('i'));
        sky.appendChild(el);
        later(1300, function () { if (el.parentNode) el.parentNode.removeChild(el); eyes(sky); });
      });
    }

    function night(again) {
      var x = s(), key = x.call;
      var words = speech(key, { left: 330, top: 96, width: 660, height: 230, size: 66 }, again);
      var sky = h('div.at', { left: 0, top: 0, width: 1280, height: 720 });
      tv.show('nightfall', null, [drawn('div.at', { left: 0, top: 0 }, town(false)), sky, chip(), drummer(60, 92, 250), words.el, h('div.at.street2', { left: 0, top: 574, width: 1280, height: 146 }), cast(588, key === 'fall' ? null : key), tv.clock()]);
      words.fit();
      fitNames();
      eyes(sky);
      if (!again && !words.aloud) { drum('dum'); later(260, function () { drum('dum'); }); later(520, function () { drum('tak'); }); if (key === 'wolf') later(900, function () { drum('howl'); }); if (key === 'owl') later(900, function () { drum('hoot'); }); }
    }

    /** Everybody, and who they say they are. */
    function claims(top, width) {
      var x = s(), n = x.seats.length, per = n > 8 ? 6 : n > 6 ? 4 : n, lines = Math.ceil(n / per), room = Math.floor(width / per), size = lines > 1 ? 66 : 118;
      return lively(h('div.at.mid.claims', { left: Math.round((1280 - width) / 2), top: top, width: width }), function () {
        return [s().claims, s().seats, s().phase === 'judge' && s().players.map(function (p) { return p.done; })];
      }, function () {
        return s().seats.map(function (id) {
          var p = person(id), role = s().claims[id];
          return h('span' + (role ? '.says' : '') + (s().phase === 'judge' ? p.done ? '.done' : '.busy' : ''), { width: Math.min(room - 14, 190) }, head(p, size), tv.label('small', p.name),
            h('b', { fontSize: lines > 1 ? 22 : 28 }, role ? t('who_' + role) : '...'));
        });
      });
    }

    function day(again) {
      var words = speech('day', { left: 262, top: 76, width: 760, height: 118, size: 46 }, again);
      var all = claims(214, 1220);
      var hurry = lively(h('p.at.mid', { left: 40, top: 540, width: 1200, fontSize: 25 }), function () { return [s().hurry, s().need]; }, function () {
        return h('strong', null, s().hurry ? t('l_hurry', { a: s().hurry, b: s().need }) : t('l_claim'));
      });
      tv.show('morning', function () { all.update(); hurry.update(); }, [chip(), drummer(112, 62, 140), words.el, all.el, hurry.el, h('div.at.street2.light', { left: 0, top: 582, width: 1280, height: 138 }), cast(592), tv.clock()]);
      words.fit();
      fitNames();
      if (!again && !words.aloud) { drum('dum'); later(300, function () { drum('found'); }); }
    }

    function judge(again) {
      var words = speech('judge', { left: 262, top: 70, width: 760, height: 118, size: 50 }, again);
      var all = claims(210, 1220);
      tv.show('orange', all.update, [chip(), drummer(112, 56, 140), words.el, all.el, h('p.big.at.mid', { left: 40, top: 560, width: 1200, fontSize: 46 }, t('l_vote')), h('p.at.mid', { left: 140, top: 634, width: 1000, fontSize: 26 }, tv.quip('l_judge')), tv.clock()]);
      words.fit();
      if (!again && !words.aloud) [0, 260, 520].forEach(function (ms) { later(ms, function () { drum('dum'); }); });
    }

    // ---------- the morning after ----------

    function known(ids) { return ids.filter(function (id) { return person(id).name !== '?'; }); }

    function result(still) {
      var x = s(), e = x.end, out = known(e.out), shot = known(e.shot), gone = out.concat(shot).concat(e.fled ? known([e.fled]) : []);
      var words = speech(e.why, { left: 210, top: 24, width: 800, height: 112, size: 48 }, still);
      var size = Math.min(150, Math.floor(700 / Math.max(1, gone.length)));
      var outside = h('div.at.mid.outside', { left: 40, top: 150, width: 1200, height: size + 24 }, gone.map(function (id, i) {
        var card = h('i.card', null, sign(x.now[id], Math.round(size * 0.42)));
        if (!still) { card.className = 'card shut'; later(700 + i * 500, function () { card.className = 'card'; drum(x.now[id] === 'wolf' ? 'howl' : 'tak'); }); }
        return h('span', { width: size + 70 }, head(person(id), size), card);
      }));
      var names = h('p.big.at.mid', { left: 60, top: gone.length ? 166 + size : 190, width: 1160, height: 92 },
        out.length ? t('l_out', { a: tv.names(out.map(person)) }) : e.fled ? said(person(e.fled).name) : t('l_noout'), shot.length > 0 && [' ', t('l_shot', { a: tv.names(shot.map(person)) })]);
      // Everybody's card, the best ones first.
      var all = known(x.seats.concat(e.fled ? [e.fled] : [])).sort(function (a, b) { return (x.deltas[b] || 0) - (x.deltas[a] || 0); });
      var room = Math.floor(1230 / all.length), face = Math.min(78, room - 24);
      var row = h('div.at.mid.ends', { left: 20, top: 410, width: 1240 }, all.map(function (id) {
        return h('span' + (e.winners.indexOf(id) >= 0 ? '.won' : ''), { width: Math.min(room - 8, 150) }, head(person(id), face), tv.label('small', person(id).name), sign(x.now[id], Math.round(face * 0.72)),
          h('b', null, x.deltas[id] ? h('bdi', { dir: 'ltr' }, '+' + x.deltas[id]) : '\u00a0'));
      }));
      var rug = h('div.at.mid.rug', { left: 20, top: 648, width: 1240 }, h('strong', null, t('l_rug')), x.rug.map(function (k) { return h('span', null, sign(k, 44), h('small', null, t('who_' + k))); }));
      tv.show({ free: 'plum', clown: 'pink', wrong: 'orange' }[e.why] || 'leaf', null, [chip(), drummer(50, 10, 140), words.el, outside, names, row, rug]);
      words.fit();
      tv.fit(names, 46, 24, 92);
      if (!still) { drum('door'); later(words.aloud ? 5600 : 1500, function () { drum(e.why === 'free' ? 'horn' : e.why === 'wrong' ? 'over' : 'yes'); }); }
    }

    function dawn(again) {
      if (again) { result(true); return; }
      tv.show('night', null, [drawn('div.at', { left: 0, top: 0 }, town(false)), drummer(520, 190, 240), h('h1.big.at.mid', { left: 40, top: 452, width: 1200, fontSize: 92 }, t('l_door'))]);
      [0, 500, 900, 1250, 1550, 1800, 2000, 2180, 2340].forEach(function (ms) { later(ms, function () { drum('tak'); }); });
      later(DOOR_MS, function () { result(false); });
    }

    return { screens: { deal: deal, night: night, day: day, judge: judge, dawn: dawn } };
  };
  window.nightOnTv.texts = texts;
  window.nightOnTv.says = says;
}());
