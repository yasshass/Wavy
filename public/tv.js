// The TV. It only watches: it receives what everybody in the room may see, and draws it.
// TV browsers are never updated, so this file is written for Chrome 38 (2014):
// no const, no arrows, no template strings, no fetch, no Object.assign.
(function () {
  'use strict';

  var ART = window.ART;
  var INK = '#0b1b33';
  var stage = document.getElementById('stage');
  var T = {
    site: ['يزي بلا لعب!', 'Yezzi bla l3eb!'],
    waitTitle: ['التلفزة حاضرة. ناقصكم كان التلفون!', 'Ettalvza 7adhra. Ne9eskom ken ettalifoun!'],
    waitScan: ['سكانيو بتلفون واحد منكم', 'Scaniw b talifoun wa7ed menkom'],
    waitCode: ['ولّا اكتبو الكود هذا في التلفون', 'Walla ektbou el code hetha fettalifoun'],
    soundOff: ['اضغط OK باش نسمعو الجوّ', 'Enzel OK bech nesm3ou el jaww'],
    soundOn: ['الصوت محلول', 'Essout ma7loul'],
    test: ['جرّبو التلفزة', 'Jarrbou ettalvza'],
    lobby: ['هيّا، شكون مازال؟', 'Hayya, chkoun mazel?'],
    scan: ['سكاني وادخل', 'Scani w od5ol'],
    code: ['كود الطاولة', 'Code ettawla'],
    mouja: ['عالموجة', '3al Mouja'],
    clue: ['كل واحد يكتب جوابو في السرّ', 'Kol wa7ed yekteb jwebou fesserr'],
    own: ['كل واحد يحطّ المؤشّر على راحتو', 'Kol wa7ed y7ott el curseur 3la ra7tou'],
    answerOf: ['جواب {a}', 'Jaweb {a}'],
    of: ['{a} من {b}', '{a} men {b}'],
    round: ['طرح {a} من {b}', 'Tar7 {a} men {b}'],
    race: ['شكون باش يوصل سخون للكسكسي؟', 'Chkoun bech youssel s5oun lel kosksi?'],
    waitHost: ['نستنّاو في {a} باش نكمّلو', 'Nestannew fi {a} bech nkammlou'],
    win: ['مبروك {a}!', 'Mabrouk {a}!'],
    and: [' و', ' w '],
    prize: ['الكسكسي للرابح، والماعن على البقية.', 'El kosksi lerrabe7, wel me3en 3al be9ya.'],
    lost: ['طاحت الكونكسيون، نعاودو نربطو', 'Ta7et el connexion, n3awdou norbtou'],
    bull: ['{a} في عين العظمة!', '{a} fi 3in el 3adhma!'],
    near: ['أقرب مؤشّر: {a}', 'A9reb curseur: {a}'],
    none: ['حتّى حدّ! البلاصة هربت عليكم.', '7atta 7add! El blasa harbet 3likom.'],
    nobody: ['حتّى حدّ ما حطّ المؤشّر', '7atta 7add ma 7att el curseur'],
    author: ['{a} ياخو المعدّل: {b}', '{a} ye5ou el mo3addel: {b}']
  };
  // What Si Bambalouni says. He laughs at the situation, never at the person.
  var SAYS = {
    lobby: [
      ['مرحبا بيكم! الشلايك قدّام الباب، والضحك لداخل.', 'Mar7ba bikom! Echchlayek 9oddem el beb, wedhdho7k lde5el.'],
      ['ما ثمّة حتّى خاسر هوني. ثمّة كان ناس تربح بالشويّة.', 'Ma famma 7atta 5aser houni. Famma ken nes terba7 bechchwaya.'],
      ['اللي يدخل الأوّل، ياخو أحسن بلاصة في الكنبة.', 'Elli yod5ol el louwel, ye5ou a7sen blasa fel kanaba.']
    ],
    clue: [
      ['التلفونات في السرّ! اللي يغزر في تلفون جارو، يغسل الماعن.', 'Ettalifounet fesserr! Elli yo8zer fi talifoun jarou, ya8sel el me3en.'],
      ['كلمة وحدة تكفي. موش لازم كتاب.', 'Kelma wa7da tekfi. Mouch lezem kteb.'],
      ['خمّمو بالعقل، الكسكسي ما يهربش.', '5ammemou bel 3a9l, el kosksi ma yohrobch.'],
      ['أنا نعرف البلايص الكل، وما نقول شي. حتّى بالمقروض.', 'Ena na3ref el blayes elkoll, w ma n9oul chay. 7atta bel ma9roudh.']
    ],
    own: [
      ['خوذو راحتكم. أنا ما نحسبش الوقت. ساعات برك.', '5oudhou ra7etkom. Ena ma na7sebch el wa9t. Se3at bark.'],
      ['اللي كمّل، يمشي يطيّب التاي.', 'Elli kammel, yemchi ytayyeb ettay.']
    ],
    together: [
      ['تعاركو عليه، أما بالضحك!', 'T3arkou 3lih, ama bedhdho7k!'],
      ['اللي متأكّد، يقنع جارو. واللي موش متأكّد، يعمل روحو متأكّد.', 'Elli met2akked, y9anna3 jarou. Welli mouch met2akked, ya3mel rou7ou met2akked.'],
      ['على اليمين؟ على اليسار؟ الكنبة تقسمت على زوز.', '3al ymin? 3al ysar? El kanaba t9asmet 3la zouz.'],
      ['مول الجواب ما يقول شي. أما غزرولو في وجهو.', 'Moul el jaweb ma y9oul chay. Ama 8ozroulou fi wejhou.']
    ],
    far: [
      ['يا {a}، المؤشّر في بنزرت والجواب في تطاوين!', 'Ya {a}, el curseur fi Benzart wel jaweb fi Tataouine!'],
      ['يا {a}، المؤشّر متاعك ركب في كار أخرى!', 'Ya {a}, el curseur mte3ek rkeb fi kar o5ra!'],
      ['المؤشّر متاع {a} خرج يشري الخبز ومازال ما رجعش.', 'El curseur mta3 {a} 5raj yechri el 5obz w mazel ma rja3ch.']
    ],
    close: [
      ['قريبين برشا! تقولش قريتو نفس الكتاب.', '9ribin barcha! T9oulech 9ritou nafs el kteb.'],
      ['يا سلام! جيبو التاي، هاذي تستاهل.', 'Ya salem! Jibou ettay, hethi testehel.']
    ],
    mixed: [
      ['كل واحد في حومة. نتلاقاو في القهوة.', 'Kol wa7ed fi 7ouma. Netle9aw fel 9ahwa.'],
      ['الجواب واضح. بعد ما شفناه.', 'El jaweb wadhe7. Ba3d ma chofneh.']
    ]
  };

  // The other games have their own files, with their own words.
  [window.turnsOnTv, window.wallOnTv, window.penOnTv, window.exceptOnTv, window.buzzOnTv, window.daresOnTv, window.nightOnTv, window.eveningOnTv].forEach(function (more) {
    for (var k in more.texts) T[k] = more.texts[k];
    for (k in more.says) SAYS[k] = more.says[k];
  });

  var state = null; // what the server sent last: { t: 'wait' } or { t: 'table' }
  var view = null; // { key, update }
  var lang = 0;
  var timers = []; // everything the current screen still has to do
  var deadline = null;

  // ---------- drawing helpers ----------

  function add(el, kid) {
    if (kid === null || kid === undefined || kid === false) return;
    if (kid instanceof Array) { for (var i = 0; i < kid.length; i++) add(el, kid[i]); return; }
    el.appendChild(typeof kid === 'object' ? kid : document.createTextNode(String(kid)));
  }

  /** h('div.box', { left: 10, dir: 'auto' }, kids): numbers are pixels, other keys attributes. */
  function h(spec, props) {
    var parts = spec.split('.');
    var el = document.createElement(parts[0]);
    var k;
    el.className = parts.slice(1).join(' ');
    for (k in props || {}) {
      if (typeof props[k] === 'number') el.style[k] = props[k] + 'px';
      else if (k.slice(0, 2) === 'on') el[k] = props[k];
      else el.setAttribute(k, props[k]);
    }
    add(el, Array.prototype.slice.call(arguments, 2));
    return el;
  }

  /** Only for drawings made in this file or in art.js, never for words sent by players. */
  function drawn(spec, props, svg) {
    var el = h(spec, props);
    el.innerHTML = svg;
    return el;
  }

  // The fonts lack a few letters: words that use them take the TV's own font.
  var RARE = /[\u0671-\u067d\u067f-\u0685\u0687-\u06a3\u06a5-\u06d3]/;
  function said(text) {
    return h('bdi' + (RARE.test(text) ? '.native' : ''), null, text);
  }
  /** A box with one name: when the name is too long, its end is cut and not its start. */
  function label(spec, name) {
    return h(spec, { dir: /^[^A-Za-z]*[\u0590-\u06ff]/.test(name) ? 'rtl' : 'ltr' }, said(name));
  }

  /** A sentence with the players' names in their place, whatever the script. */
  function fill(pair, vars) {
    return pair[lang].split(/(\{\w\})/).map(function (bit) {
      var m = /^\{(\w)\}$/.exec(bit);
      if (!m) return bit;
      var v = vars[m[1]];
      return typeof v === 'number' ? h('bdi', null, v) : v;
    });
  }
  function t(key, vars) { return fill(T[key], vars || {}); }

  function names(people) {
    var out = [];
    people.forEach(function (p, i) {
      if (i) out.push(T.and[lang]);
      out.push(said(p.name));
    });
    return out;
  }

  function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function pick(list, seed) { return list[Math.abs(seed) % list.length]; }

  /** Makes the text smaller until it fits its box. */
  function fit(el, from, to, maxHeight) {
    for (var size = from; size >= to; size -= 3) {
      el.style.fontSize = size + 'px';
      if (el.scrollHeight <= maxHeight + 4 && el.scrollWidth <= el.clientWidth + 2) return;
    }
  }

  function scale() {
    var w = window.innerWidth, high = window.innerHeight;
    var s = Math.min(w / 1280, high / 720);
    stage.style.transform = 'translate(' + (w - 1280 * s) / 2 + 'px,' + (high - 720 * s) / 2 + 'px) scale(' + s + ')';
  }

  // ---------- sound: a small darbouka ----------

  var audio = null;
  var Audio = window.AudioContext || window.webkitAudioContext;
  function sounding() { return Boolean(audio) && audio.state !== 'suspended'; }

  function toggleSound() {
    if (!Audio) return;
    if (!audio) audio = new Audio();
    if (audio.resume) audio.resume();
    drum('dum');
    setTimeout(function () { drum('tak'); refreshSound(); }, 180);
  }
  // ---------- the voice of the narrator: a recording for each thing he says ----------

  var lines = {}; // name -> its sound, or null when this browser cannot play it
  var told = null, talking = null;
  function fetchLine(key, then) {
    if (lines[key] !== undefined || !audio) { if (then) then(); return; }
    var ask = new XMLHttpRequest();
    var end = function (sound) { lines[key] = sound; if (then) then(); };
    ask.open('GET', '/voice/' + key + '.mp3');
    ask.responseType = 'arraybuffer';
    ask.onload = function () {
      if (ask.status !== 200) { end(null); return; }
      audio.decodeAudioData(ask.response, end, function () { end(null); });
    };
    ask.onerror = function () { if (then) then(); };
    ask.send();
  }
  /** The phones have to know that they can keep quiet: only once this browser has managed to read one. */
  function tellVoice() {
    if (!sounding() || !ws || ws.readyState !== 1 || told === ws) return;
    fetchLine('fall', function () {
      if (!lines.fall || !ws || ws.readyState !== 1 || told === ws) return;
      told = ws;
      ws.send('{"t":"voice"}');
    });
  }
  /** True when he is going to be heard: his drum is in the recording. */
  function say(key) {
    if (talking) { try { talking.stop(0); } catch (e) { /* already over */ } talking = null; }
    if (!sounding() || lines[key] === null || !lines.fall) return false;
    var moment = view && view.key;
    fetchLine(key, function () {
      if (!lines[key] || !view || view.key !== moment) return;
      talking = audio.createBufferSource();
      talking.buffer = lines[key];
      talking.connect(audio.destination);
      talking.start(0);
    });
    return true;
  }

  function refreshSound() {
    tellVoice();
    var b = document.getElementById('sound');
    if (b) b.textContent = T[sounding() ? 'soundOn' : 'soundOff'][lang];
  }

  function tone(from, to, length, volume, kind, when) {
    var at = audio.currentTime + (when || 0);
    var o = audio.createOscillator();
    var g = audio.createGain();
    o.type = kind || 'sine';
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, at + length);
    g.gain.setValueAtTime(volume, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + length);
    o.connect(g);
    g.connect(audio.destination);
    o.start(at);
    o.stop(at + length);
  }

  function drum(what) {
    if (!sounding()) return;
    try {
      if (what === 'dum') tone(170, 55, 0.35, 0.8);
      if (what === 'tak') { tone(900, 420, 0.07, 0.35, 'triangle'); tone(2300, 1500, 0.04, 0.12, 'square'); }
      if (what === 'door') tone(70, 130, 0.9, 0.16, 'sawtooth');
      if (what === 'found') { tone(784, 784, 0.12, 0.25, 'triangle'); tone(1175, 1175, 0.22, 0.25, 'triangle', 0.1); }
      if (what === 'cat') { tone(620, 980, 0.16, 0.2, 'triangle'); tone(980, 480, 0.42, 0.2, 'triangle', 0.16); }
      if (what === 'howl') { tone(260, 560, 0.5, 0.2, 'triangle'); tone(560, 540, 0.6, 0.2, 'triangle', 0.5); tone(540, 230, 0.9, 0.2, 'triangle', 1.1); }
      if (what === 'hoot') [0, 0.45].forEach(function (at) { tone(420, 340, 0.3, 0.25, 'sine', at); });
      if (what === 'horn') { tone(311, 294, 0.28, 0.3, 'sawtooth'); tone(311, 233, 0.6, 0.3, 'sawtooth', 0.34); }
      if (what === 'buzz') { tone(740, 740, 0.1, 0.3, 'square'); tone(1109, 1109, 0.4, 0.3, 'square', 0.1); }
      if (what === 'key') tone(1900, 1300, 0.02, 0.07, 'square');
      if (what === 'puff') tone(520, 90, 0.3, 0.18, 'triangle');
      if (what === 'over') [0, 0.25, 0.5].forEach(function (at) { tone(660, 330, 0.22, 0.45, 'triangle', at); });
      if (what === 'yes') [523, 659, 784, 1047].forEach(function (f, i) { tone(f, f, 0.28, 0.25, 'triangle', i * 0.09); });
      if (what === 'win') [392, 523, 659, 523, 659, 784, 1047].forEach(function (f, i) { tone(f, f, 0.34, 0.28, 'triangle', i * 0.14); });
    } catch (e) { /* no sound is fine */ }
  }

  // ---------- pieces ----------

  function person(id) {
    for (var i = 0; i < state.players.length; i++) if (state.players[i].id === id) return state.players[i];
    return { id: id, name: '?', head: 0 };
  }
  function here() { return state.players.filter(function (p) { return !p.left; }); }
  function playing() { return here().filter(function (p) { return p.playing; }); }

  function head(p, size) {
    var el = drawn('span', null, ART.head(p.head)).firstChild;
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    return el;
  }

  /** Heads side by side on one or two lines, which can be refreshed in place. */
  function crowd(props, size, perLine, withNames) {
    var ul = h('ul.crowd', props);
    var seen = {};
    return {
      el: ul,
      update: function (people) {
        var lines = Math.ceil(people.length / perLine);
        var s = lines > 1 ? Math.round(size * 0.78) : size;
        // Without names everybody stays on one line, however many they are.
        if (!withNames) s = Math.min(size, Math.floor(props.width / people.length) - 20);
        var tick = Math.max(22, Math.min(40, Math.round(s * 0.36)));
        ul.innerHTML = '';
        people.forEach(function (p) {
          var li = h('li', { width: s + (withNames ? 28 : 6) }, head(p, s),
            withNames && label('span.name', p.name),
            drawn('span.tick', { width: tick, height: tick, borderRadius: tick / 2 }, '<svg viewBox="0 0 32 32"><path d="M7 17l6 6 12-14" fill="none" stroke="#2f7d45" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>'));
          if (!seen[p.id]) { li.className = 'pop'; seen[p.id] = 1; }
          if (p.mark === true) li.className += ' done';
          if (p.mark === false) li.className += ' busy';
          if (!p.connected) li.className += ' off';
          ul.appendChild(li);
        });
      }
    };
  }

  function marked(people) {
    return people.map(function (p) {
      return { id: p.id, name: p.name, head: p.head, connected: p.connected, mark: p.done };
    });
  }

  function qr(code, props) {
    return drawn('div.box.qr.at', props, '<svg viewBox="0 0 ' + code.size + ' ' + code.size + '" shape-rendering="crispEdges"><path fill="' + INK + '" d="' + code.d + '"/></svg>');
  }

  function host(left, top, size, line, bubble) {
    var out = [drawn('div.at', { left: left, top: top, width: size, height: Math.round(size * 1.1) }, ART.host())];
    if (line) out.push(h('p.says.at', bubble, line));
    return out;
  }

  function quip(kind, vars, more) { return fill(pick(SAYS[kind], state.step + state.code.charCodeAt(0) + (more || 0)), vars || {}); }

  function clock() {
    if (deadline === null) return null;
    var bar = h('i');
    var secs = h('div.secs');
    var box = h('div.clockbox', null, h('div.clock', null, bar), secs);
    var full = Math.max(1, deadline - Date.now());
    var draw = function () {
      if (deadline === null) return;
      var left = Math.max(0, deadline - Date.now());
      bar.style.width = (1280 * left / full) + 'px';
      secs.textContent = Math.ceil(left / 1000);
      box.className = left < 10000 ? 'clockbox hurry' : 'clockbox';
      later(200, draw);
    };
    draw();
    return box;
  }

  // ---------- the door ----------

  var CX = 200, CY = 200, R = 166;
  var K = 820 / 400; // from the drawing to the stage
  function spot(value, r) {
    var a = Math.PI * (1 - value / 100);
    return [CX + r * Math.cos(a), CY - r * Math.sin(a)];
  }
  function xy(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
  function wedge(a, b, r0, r1, color) {
    return '<path fill="' + color + '" d="M' + xy(spot(a, r0)) + 'L' + xy(spot(a, r1)) + 'A' + r1 + ' ' + r1 + ' 0 0 1 ' + xy(spot(b, r1))
      + 'L' + xy(spot(b, r0)) + (r0 ? 'A' + r0 + ' ' + r0 + ' 0 0 0 ' + xy(spot(a, r0)) : '') + 'Z"/>';
  }
  function leaf(side) {
    var x = function (n) { return CX + side * n; };
    var dots = '';
    var dot = function (px, py, r) { dots += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + r + '"/>'; };
    var i, a, r;
    for (i = 0; i <= 15; i++) {
      a = (i + 0.35) / 15.7 * Math.PI / 2;
      dot(x(150 * Math.cos(a)), CY - 150 * Math.sin(a), 3.2);
    }
    for (i = 1; i <= 10; i++) { dot(x(9), CY - 18 - i * 11, 2.8); dot(x(18 + i * 11), CY - 9, 2.8); }
    for (i = 0; i < 16; i++) {
      a = Math.PI * i / 8;
      r = i % 2 ? 20 : 32;
      dot(x(70) + r * Math.cos(a), CY - 70 - r * Math.sin(a), 3.2);
    }
    dot(x(70), CY - 70, 7);
    return '<g class="leaf"><path fill="#1463b8" stroke="#0c4687" stroke-width="3" d="M' + CX + ' ' + CY + 'H' + x(R + 1)
      + 'A' + (R + 1) + ' ' + (R + 1) + ' 0 0 ' + (side < 0 ? 1 : 0) + ' ' + CX + ' ' + (CY - R - 1) + 'Z"/><g fill="' + INK + '">' + dots + '</g></g>';
  }

  function door(target) {
    var i, arch = '', zone = '';
    for (i = 0; i < 17; i++) arch += wedge(i * 100 / 17, (i + 1) * 100 / 17, R, 193, i % 2 ? '#fff' : INK);
    if (target !== undefined) {
      [[-12.5, -7.5, 2, '#ffc21a'], [-7.5, -2.5, 3, '#ff7a2f'], [-2.5, 2.5, 4, '#d0186a'], [2.5, 7.5, 3, '#ff7a2f'], [7.5, 12.5, 2, '#ffc21a']].forEach(function (z) {
        var a = Math.max(0, target + z[0]), b = Math.min(100, target + z[1]);
        if (b <= a) return;
        zone += wedge(a, b, 0, R, z[3]);
        if (b - a < 3) return;
        var c = spot((a + b) / 2, 153);
        zone += '<text x="' + c[0].toFixed(1) + '" y="' + (c[1] + 6).toFixed(1) + '" text-anchor="middle" font-family="Lalezar" font-size="17" fill="'
          + (z[2] === 4 ? '#fff' : INK) + '" transform="rotate(' + ((a + b) * 0.9 - 90).toFixed(1) + ' ' + xy(c) + ')">' + z[2] + '</text>';
      });
    }
    var box = drawn('div.door', null, '<svg viewBox="0 0 400 214"><defs><clipPath id="hole"><path d="M34 200A166 166 0 0 1 366 200Z"/></clipPath></defs>'
      + arch + '<path d="M7 200A193 193 0 0 1 393 200" fill="none" stroke="' + INK + '" stroke-width="4"/>'
      + '<g clip-path="url(#hole)"><rect width="400" height="200" fill="#cfeefb"/>' + zone + '<g class="lines"></g>' + leaf(-1) + leaf(1) + '</g>'
      + '<path d="M0 200H400V214H0Z" fill="' + INK + '"/><circle cx="200" cy="200" r="13" fill="' + INK + '"/></svg>');
    var leaves = box.querySelectorAll('.leaf');
    var turn = function (deg) {
      leaves[0].setAttribute('transform', 'rotate(' + -deg + ' 200 200)');
      leaves[1].setAttribute('transform', 'rotate(' + deg + ' 200 200)');
    };
    return {
      el: box,
      lines: box.querySelector('.lines'),
      open: function (ms) {
        if (!ms) { turn(95); return; }
        var from = Date.now();
        (function step() {
          var k = Math.min(1, (Date.now() - from) / ms);
          turn(95 * (1 - Math.pow(1 - k, 3)));
          if (k < 1) later(16, step);
        }());
      }
    };
  }

  /** The two ends of the scale: left and right never swap, whatever the script. */
  function ends(scale) {
    var pair = scale[lang ? 'lt' : 'ar'];
    return [h('div.end', { left: 18, dir: 'auto' }, pair[0]), h('div.end', { left: 1046, dir: 'auto' }, pair[1])];
  }

  function question(card) {
    var p = person(card.id);
    var clue = h('p.big.at.mid', { left: 230, top: 58, width: 820, dir: 'auto' }, '«', said(card.clue), '»');
    return {
      parts: [
        h('div.at.mid', { left: 230, top: 14, width: 820, fontSize: 28 }, h('strong', null, t('answerOf', { a: said(p.name) }))),
        clue,
        h('div.at', { left: 1160, top: 22 }, head(p, 92)),
        h('div.at.mid', { left: 1116, top: 122, width: 160 }, h('span.chip', null, t('of', { a: card.index + 1, b: card.total })))
      ],
      fit: function () { fit(clue, 58, 28, 76); }
    };
  }

  // ---------- screens ----------

  var SCREENS = {};

  SCREENS.wait = function () {
    var sound = h('button.soundbtn', { id: 'sound', type: 'button', onclick: toggleSound });
    show('sun', null, [
      h('h1.big.at.mid', { left: 40, top: 26, width: 1200, fontSize: 92 }, t('site')),
      host(50, 190, 380),
      h('p.at.mid', { left: 440, top: 150, width: 800, fontSize: 34 }, h('strong', null, t('waitTitle'))),
      qr(state.qr, { left: 860, top: 236 }),
      h('p.big.at.mid', { left: 470, top: 262, width: 350, fontSize: 36 }, t('waitScan')),
      h('p.at.mid', { left: 470, top: 356, width: 350, fontSize: 25 }, t('waitCode')),
      h('p.code.at.mid', { left: 470, top: 440, width: 350, fontSize: 98 }, state.code),
      h('div.at', { left: 860, top: 576 }, Audio && sound),
      h('a.at', { left: 1060, top: 660, href: '/tv/test' }, t('test'))
    ]);
    refreshSound();
    try { sound.focus(); } catch (e) { /* not focusable */ }
  };

  SCREENS.lobby = function () {
    var people = crowd({ left: 430, top: 236, width: 810 }, 116, 6, true);
    var evening = state.mode === 'soiree' && evenings.menuLine();
    show('blue', function () { people.update(here()); if (evening) evening.update(); }, [
      qr(state.qr, { left: 60, top: 40 }),
      h('p.big.at.mid', { left: 60, top: 362, width: 310, fontSize: 36 }, t('scan')),
      h('p.at.mid', { left: 60, top: 408, width: 310, fontSize: 22 }, t('code')),
      h('p.code.at.mid', { left: 40, top: 440, width: 350, fontSize: 92 }, state.code),
      h('p.at.mid', { left: 20, top: 536, width: 390, fontSize: 21, dir: 'ltr' }, state.qr.url.replace(/^https?:\/\//, '').replace(/\/[^\/]*$/, '')),
      h('h1.big.at', { left: 430, top: 36, width: 810, fontSize: 80 }, t('lobby')),
      evening ? evening.el : [
        drawn('div.at', { left: lang ? 430 : 1176, top: 152, width: 64, height: 66 }, ART.game(state.pick)),
        h('div.at', { left: lang ? 510 : 430, top: 160, width: 730 }, h('span.chip.gold', null, t(state.pick)))
      ],
      people.el,
      host(440, 520, 170, quip(evening ? 'menu' : 'lobby'), { left: 640, top: 566, width: 590 })
    ]);
  };

  function busy(kind, title) {
    return function () {
      var people = crowd({ left: 60, top: 190, width: 1160 }, 130, 6, true);
      var heading = h('h1.big.at.mid', { left: 130, top: 44, width: 900 }, t(title));
      show(kind === 'clue' ? 'sky' : 'orange', function () { people.update(marked(playing())); }, [
        heading,
        h('span.chip.at', { left: 1060, top: 30 }, t('round', { a: state.round, b: state.rounds })),
        people.el,
        host(90, 510, 180, quip(kind), { left: 310, top: 560, width: 860 }),
        clock()
      ]);
      fit(heading, 68, 40, 90);
    };
  }
  SCREENS.clue = busy('clue', 'clue');

  SCREENS.guess = function () {
    if (!state.together) return busy('own', 'own')();
    var q = question(state.now);
    var people = crowd({ left: 240, top: 600, width: 800 }, 96, 12, false);
    show('pink', function () {
      people.update(marked(playing().filter(function (p) { return p.id !== state.now.id; })));
    }, [
      q.parts, door().el, ends(state.now.scale), people.el,
      host(24, 210, 150, quip('together'), { left: 18, top: 376, width: 206, fontSize: 18 }),
      clock()
    ]);
    q.fit();
  };

  /** The door opens, then the heads drop one by one, the furthest first. */
  SCREENS.reveal = function (again) {
    var r = state.reveal;
    var q = question(r);
    var d = door(r.target);
    var layer = h('div.at', { left: 230, top: 138 });
    var verdict = h('p.big.at.mid.late', { left: 240, top: 594, width: 800, fontSize: 50 });
    var bonus = h('p.at.mid.late', { left: 240, top: 662, width: 800, fontSize: 25 });
    var joke = h('p.says.at.late', { left: 18, top: 180, width: 206, fontSize: 19 });
    var next = h('p.at.mid.late', { left: 1046, top: 610, width: 216, fontSize: 19 }, t('waitHost', { a: said(person(state.host).name) }));

    var best = r.guesses.filter(function (g) { return g.points === 4; });
    var far = r.guesses[r.guesses.length - 1];
    if (!r.guesses.length) add(verdict, t('nobody'));
    else if (best.length) add(verdict, t('bull', { a: names(best.map(function (g) { return person(g.id); })) }));
    else if (r.guesses[0].points) add(verdict, t('near', { a: said(person(r.guesses[0].id).name) }));
    else add(verdict, t('none'));
    if (r.guesses.length) add(bonus, t('author', { a: said(person(r.id).name), b: r.authorPoints }));
    if (far && Math.abs(far.value - r.target) > 40) {
      add(joke, fill(pick(SAYS.far, state.step), { a: said(person(far.id).name) }));
    } else {
      add(joke, fill(pick(SAYS[r.authorPoints >= 3 ? 'close' : 'mixed'], state.step), {}));
    }

    show('pink', null, [q.parts, d.el, ends(r.scale), layer, verdict, bonus, next,
      r.guesses.length ? [drawn('div.at.late', { left: 24, top: 340, width: 140, height: 154 }, ART.host()), joke] : null]);
    q.fit();
    fit(verdict, 50, 26, 60);

    // Each head sits on its own line, or beside it when the table agrees too well: no name
    // and no points may hide behind somebody else.
    var size = r.guesses.length > 6 ? 62 : 78;
    var named = r.guesses.length < 6;
    var boxes = function (x, y, name) { // the head, its points, its name: left, top, right, bottom
      var a = size / 2;
      var w = Math.min(a + 30, 8 + name.length * 5.5);
      var all = [[x - a, y - a, x + a, y + a], [x + a - 24, y - a - 16, x + a + 18, y - a + 26]];
      if (named) all.push([x - w, y + a - 2, x + w, y + a + 22]);
      return all;
    };
    var worth = function (value) {
      var d = Math.abs(value - r.target);
      return d <= 2.5 ? 4 : d <= 7.5 ? 3 : d <= 12.5 ? 2 : 0;
    };
    var taken = [];
    var hidden = function (mine) {
      var area = 0;
      mine.forEach(function (m) {
        taken.forEach(function (o) {
          var w = Math.min(m[2], o[2]) - Math.max(m[0], o[0]);
          var tall = Math.min(m[3], o[3]) - Math.max(m[1], o[1]);
          if (w > 0 && tall > 0) area += w * tall;
        });
      });
      return area;
    };
    var pins = r.guesses.slice().sort(function (a, b) { return a.value - b.value; }).map(function (g) { return { g: g }; });
    pins.forEach(function (pin) {
      var name = person(pin.g.id).name;
      var least = Infinity;
      [0, -0.55, 0.55, -1.1, 1.1, -1.7, 1.7, -2.3, 2.3].forEach(function (side) {
        for (var far = 146; far >= 44; far -= 6) {
          var p = spot(pin.g.value, far);
          var x = p[0] * K + side * size;
          var y = Math.min(p[1] * K, CY * K - size / 2 - (named ? 24 : 0));
          var out = Math.sqrt(Math.pow(x - CX * K, 2) + Math.pow(y - CY * K, 2)) > 148 * K;
          if (side && out) continue; // still behind the door
          // Beside its line, but never on a colour that is not worth its points.
          var under = 100 - Math.atan2(CY * K - y, x - CX * K) / Math.PI * 100;
          var cost = hidden(boxes(x, y, name)) + Math.abs(side) * 220 + (146 - far)
            + (side && worth(under) !== pin.g.points ? 900 : 0);
          if (cost < least) { least = cost; pin.x = x; pin.y = y; }
        }
      });
      taken = taken.concat(boxes(pin.x, pin.y, name));
    });
    pins.sort(function (a, b) { return Math.abs(b.g.value - r.target) - Math.abs(a.g.value - r.target); });

    var drop = function (pin, quiet) {
      var p = person(pin.g.id);
      var x = Math.round(pin.x - size / 2), y = Math.round(pin.y - size / 2);
      var el = h('div.faller', { width: size, height: size }, head(p, size), h('span.pts.p' + pin.g.points, null, pin.g.points),
        named && label('span.who', p.name));
      el.style.transform = 'translate(' + x + 'px,-190px)';
      layer.appendChild(el);
      var land = function () {
        var to = spot(pin.g.value, 160);
        var line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        line.setAttribute('d', 'M200 200L' + xy(to));
        line.setAttribute('stroke', INK);
        line.setAttribute('stroke-width', '4');
        d.lines.appendChild(line);
        el.className = 'faller landed';
        if (!quiet) drum(pin.g.points === 4 ? 'yes' : pin.g.points ? 'tak' : 'dum');
      };
      if (quiet) { el.style.transition = 'none'; el.style.transform = 'translate(' + x + 'px,' + y + 'px)'; land(); return; }
      el.getBoundingClientRect(); // start from up there
      el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      later(420, land);
    };
    var finish = function () {
      var all = stage.querySelectorAll('.late');
      for (var i = 0; i < all.length; i++) all[i].className += ' on';
    };

    if (again) { d.open(0); pins.forEach(function (p) { drop(p, true); }); finish(); return; }
    later(r.show.door - 900, function () { drum('door'); d.open(850); });
    pins.forEach(function (p, i) { later(r.show.door + i * r.show.head, function () { drop(p); }); });
    later(r.show.total - 300, finish);
  };

  /** Who is in the race: the teams when there are teams, or else everybody. */
  function racers() {
    var all = state.teams
      ? state.teams.map(function (x, i) {
        return { name: turns.teamName(i), score: x.score, delta: x.delta, color: ART.teams[i].color, heads: x.ids.map(function (id) { return person(id).head; }), team: true };
      }).filter(function (x) { return x.heads.length; })
      : here().map(function (p) {
        return { name: p.name, score: p.score, delta: state.deltas[p.id] || 0, color: ART.heads[p.head].color, heads: [p.head] };
      });
    return all.sort(function (a, b) { return b.score - a.score; });
  }

  /** The passengers of a louage, side by side at the windows. */
  function seats(heads) {
    if (heads.length === 1) return '<g transform="translate(20 -14) scale(.46)">' + ART.heads[heads[0]].art + '</g>';
    var step = Math.min(26, 62 / Math.max(1, heads.length - 1));
    return heads.map(function (n, i) { return '<g transform="translate(' + (4 + i * step).toFixed(1) + ' -2) scale(.3)">' + ART.heads[n].art + '</g>'; }).join('');
  }

  SCREENS.scores = function (again) {
    race(again, racers(), {
      title: t('race'), done: state.round, of: state.rounds, chip: t('round', { a: state.round, b: state.rounds }), line: state.teams && turns.nextPass()
    });
  };

  /** Louages racing to the couscous. They can only arrive when all is done. */
  function race(again, people, what) {
    var tall = Math.min(112, Math.floor(520 / people.length));
    var top = 100 + (520 - tall * people.length) / 2;
    var most = Math.max.apply(null, people.map(function (p) { return p.score; }).concat(1));
    var before = Math.max.apply(null, people.map(function (p) { return p.score - p.delta; }).concat(1));
    var size = Math.min(1, tall / 72);
    var road = 1280 - 190 - 130 * size;
    var vans = [];
    var lanes = people.map(function (p, i) {
      var van = drawn('div.van', null, '<svg viewBox="0 0 110 60" width="' + 124 * size + '" height="' + 68 * size + '"><path d="M4 48V22Q4 14 14 14H78L102 32V48Z" fill="' + p.color
        + '" stroke="#fff" stroke-width="3"/><path d="M80 20l14 12H80z" fill="#cfeefb"/>' + seats(p.heads)
        + '<g fill="' + INK + '" stroke="#fff" stroke-width="3"><circle cx="26" cy="50" r="9"/><circle cx="82" cy="50" r="9"/></g></svg>');
      van.firstChild.style.top = -37 * size + 'px';
      var now = Math.max(0, p.score) / most * what.done / what.of;
      var then = Math.max(0, p.score - p.delta) / before * (what.done - 1) / what.of;
      var tag = h('span.tag', { fontSize: Math.round(26 * size), lineHeight: Math.round(40 * size) }, said(p.name), ' ', h('b', { fontSize: Math.round(34 * size) }, p.score),
        p.delta ? h('bdi', { dir: 'ltr' }, (p.delta > 0 ? '+' : '') + p.delta) : null);
      tag.style.top = -20 * size + 'px';
      // The name follows the van, or leads it when there is no room behind.
      tag.style[now > 0.45 ? 'right' : 'left'] = (now > 0.45 ? 14 : 134 * size) + 'px';
      van.appendChild(tag);
      van.style.transform = 'translate(' + (30 + road * (again ? now : then)) + 'px,0)';
      vans.push([van, 30 + road * now]);
      return h('div.lane' + (i % 2 ? '.odd' : ''), { top: top + i * tall, height: tall }, h('i'), van);
    });
    var line = h('p.at.mid', { left: 300, top: 648, width: 680 }, h('strong', null, what.line || t('waitHost', { a: said(person(state.host).name) })));
    show('orange', null, [
      h('h1.big.at.mid', { left: 60, top: 14, width: 1160, fontSize: 60 }, what.title), lanes,
      drawn('div.at', { left: 1120, top: 285, width: 150, height: 150 }, ART.head(2)),
      h('span.chip.at', { left: 40, top: 642 }, what.chip),
      line
    ]);
    fit(line, 28, 19, 50);
    if (!again) {
      later(500, function () {
        drum('dum');
        vans.forEach(function (v) { v[0].style.transform = 'translate(' + v[1] + 'px,0)'; });
      });
    }
  }

  SCREENS.final = function (again) {
    var star = turns.stars();
    podium(again, racers(), star && h('p.at.mid', { left: 560, top: 566, width: 530, fontSize: 28 }, star));
  };

  /** The ranking, on one side of the stage. */
  function standings(people) {
    var tall = Math.min(78, Math.floor(560 / people.length));
    return h('ol.rank.box', { left: 40, top: (720 - tall * people.length - 26) / 2, width: 480, padding: 8 }, people.map(function (p, n) {
      var place = 1 + people.filter(function (q) { return q.score > p.score; }).length;
      var li = h('li', { height: tall, lineHeight: tall, fontSize: Math.min(28, tall * 0.42) },
        h('b', { right: 14, fontSize: Math.min(36, tall * 0.6) }, place), badge(p, Math.min(60, tall - 8)),
        h('span', { right: 130, width: 230 }, said(p.name)), h('b', { left: 18, fontSize: Math.min(40, tall * 0.65) }, p.score));
      if (n === people.length - 1) li.style.border = '0';
      return li;
    }));
  }

  /** The winner, big, with their heads raining; more: what else there is to say. */
  function podium(again, people, more) {
    var best = people.filter(function (p) { return p.score === people[0].score; });
    var title = h('h1.big.at.mid', { left: 560, top: 380, width: 690, fontSize: 84 }, t('win', { a: names(best) }));
    var heads = [];
    best.forEach(function (p) { heads = heads.concat(p.heads); });
    var bits = [], i;
    for (i = 0; i < 9; i++) {
      var bit = h('span.bit', { left: 580 + i * 72 }, head({ head: heads[i % heads.length] }, 52));
      bit.style.webkitAnimationDelay = bit.style.animationDelay = (i * 0.77 % 5) + 's';
      bits.push(bit);
    }
    show('sun', null, [
      bits,
      standings(people),
      h('div.at.mid', { left: 560, top: 110, width: 690 }, heads.slice(0, 6).map(function (n) {
        var el = head({ head: n }, heads.length > 4 ? 112 : heads.length > 2 ? 160 : 250);
        el.style.display = 'inline-block';
        return el;
      })),
      title,
      h('p.at.mid', { left: 560, top: 510, width: 690, fontSize: 30 }, h('strong', null, t('prize'))),
      more,
      host(1090, 545, 150)
    ]);
    fit(title, 84, 24, 120);
    if (!again) drum('win');
  }

  /** Next to a name in the ranking: a head, or the colour of a team. */
  function badge(p, size) {
    var el = p.team ? h('i.flag') : head({ head: p.heads[0] }, size);
    el.style.width = el.style.height = size + 'px';
    el.style.right = '56px';
    el.style.top = '4px';
    if (p.team) el.style.background = p.color;
    return el;
  }

  var tools = {
    h: h, add: add, drawn: drawn, said: said, t: t, head: head, person: person, names: names, later: later, drum: drum, say: say, fetchLine: fetchLine,
    show: show, onUpdate: function (update) { view.update = update; }, host: host, label: label, quip: quip, clock: clock, fit: fit,
    here: here, crowd: crowd, marked: function () { return marked(playing()); }, race: race, standings: standings, podium: podium,
    state: function () { return state; },
    lang: function () { return lang; },
    left: function () { return deadline === null ? null : deadline - Date.now(); }
  };
  var turns = window.turnsOnTv(tools);
  var evenings = window.eveningOnTv(tools);
  [turns.screens, window.wallOnTv(tools).screens, window.penOnTv(tools).screens, window.exceptOnTv(tools).screens, window.buzzOnTv(tools).screens, window.daresOnTv(tools).screens, window.nightOnTv(tools).screens, evenings.screens].forEach(function (more) {
    for (var name in more) SCREENS[name] = more[name];
  });

  // ---------- putting it on the stage ----------

  function show(color, update, parts) {
    stage.className = color;
    stage.innerHTML = '';
    add(stage, parts);
    view.update = update;
    if (update) update();
  }

  /** What makes it another screen; anything else only refreshes the heads. */
  function keyOf(s) {
    if (s.t === 'wait') return 'wait ' + s.code;
    var parts = [s.code, s.phase, s.step, s.lang, s.pick, s.mode];
    if (/^(reveal|unveil|plates|scores|tally)$/.test(s.phase)) parts.push(s.host);
    // The host can change the menu while the dish is on its way.
    if (s.phase === 'dish') parts.push(s.host, JSON.stringify(s.evening.now), s.evening.enough);
    return parts.join(' ');
  }

  function render() {
    var key = keyOf(state);
    if (view && view.key === key) { if (view.update) view.update(); return; }
    // The same moment drawn again (new host, other script): no need to play it twice.
    var moment = state.t === 'wait' ? '' : [state.code, state.phase, state.step].join(' ');
    var again = Boolean(view) && view.moment === moment;
    timers.forEach(clearTimeout);
    timers = [];
    lang = state.lang === 'lt' ? 1 : 0;
    stage.setAttribute('dir', lang ? 'ltr' : 'rtl');
    document.documentElement.lang = lang ? 'aeb-Latn' : 'aeb';
    view = { key: key, moment: moment };
    SCREENS[state.t === 'wait' ? 'wait' : state.phase](again);
  }

  // ---------- connection ----------

  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };
  var id = store.get('tv');
  if (!id) {
    id = '';
    var random = new Uint8Array(16);
    (window.crypto || window.msCrypto).getRandomValues(random);
    for (var i = 0; i < 16; i++) id += (256 + random[i]).toString(16).slice(1);
    store.set('tv', id);
  }

  var ws = null, retry = 0, heard = 0;
  function lost(on) {
    var el = document.getElementById('lost');
    if (on && !el && state) stage.appendChild(h('div', { id: 'lost' }, T.lost[lang]));
    if (!on && el) el.parentNode.removeChild(el);
  }

  function connect() {
    var sock = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
    ws = sock;
    heard = Date.now();
    sock.onopen = function () {
      retry = 0;
      sock.send(JSON.stringify({ t: 'tv', id: id }));
      tellVoice();
    };
    sock.onmessage = function (ev) {
      heard = Date.now();
      var m = JSON.parse(ev.data);
      if (m.t !== 'wait' && m.t !== 'table') return;
      lost(false);
      state = m;
      deadline = typeof m.remaining === 'number' ? Date.now() + m.remaining : null;
      render();
    };
    sock.onclose = function () {
      if (ws !== sock) return;
      ws = null;
      lost(true);
      setTimeout(connect, Math.min(5000, 400 * Math.pow(2, retry++)));
    };
  }

  setInterval(function () {
    if (!ws || ws.readyState !== 1) return;
    if (Date.now() - heard > 32000) ws.close();
    else if (Date.now() - heard > 12000) ws.send('{"t":"ping"}');
  }, 4000);

  // OK on the remote is a key press: browsers only allow sound after one.
  document.addEventListener('keydown', function (e) {
    if ((e.keyCode === 13 || e.keyCode === 32) && !sounding() && document.activeElement.tagName !== 'A') { toggleSound(); e.preventDefault(); }
  });
  document.addEventListener('click', function () { if (!sounding()) toggleSound(); });
  window.addEventListener('resize', scale);
  scale();
  connect();
}());
