// Can this TV play? Written for the same old browsers as tv.js.
(function () {
  'use strict';
  var stage = document.getElementById('stage');
  var checks = [];

  function el(spec, style, text) {
    var parts = spec.split('.');
    var e = document.createElement(parts[0]);
    e.className = parts.slice(1).join(' ');
    for (var k in style || {}) e.style[k] = style[k];
    if (text) e.textContent = text;
    return e;
  }

  function scale() {
    var s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    stage.style.transform = 'translate(' + (window.innerWidth - 1280 * s) / 2 + 'px,' + (window.innerHeight - 720 * s) / 2 + 'px) scale(' + s + ')';
  }

  stage.innerHTML = '';
  // A frame at the very edge: if a side is missing, the TV crops the picture.
  stage.appendChild(el('div.at', { left: '0', top: '0', width: '1280px', height: '720px', border: '10px solid #d0186a' }));
  stage.appendChild(el('h1.big.at.mid', { left: '40px', top: '26px', width: '1200px', fontSize: '64px' }, 'التلفزة هاذي تنجّم تلعب؟'));
  var version = /(Chrome|Chromium|Version|Firefox)\/[\d.]+/.exec(navigator.userAgent);
  stage.appendChild(el('p.at.mid', { left: '40px', top: '112px', width: '1200px', fontSize: '22px', direction: 'ltr' },
    (version ? version[0] : '?') + ' · ' + window.innerWidth + ' x ' + window.innerHeight));
  var list = el('div.at', { left: '430px', top: '170px', width: '790px' });
  stage.appendChild(list);
  var verdict = el('p.big.at.mid', { left: '40px', top: '580px', width: '1200px', fontSize: '50px' });
  stage.appendChild(verdict);
  var back = el('a.at', { left: '60px', top: '670px' }, 'ارجع للّعب');
  back.href = '/tv';
  stage.appendChild(back);
  var mover = el('div.at', { left: '60px', top: '200px', width: '300px', height: '330px' });
  mover.innerHTML = window.ART ? window.ART.host() : '';
  stage.appendChild(mover);

  function row(ar, lt, needed) {
    var line = el('div', { height: '62px', borderBottom: '3px solid #0b1b33', position: 'relative', fontSize: '26px', lineHeight: '58px' });
    line.appendChild(el('strong.at', { right: '0', width: '340px' }, ar));
    line.appendChild(el('span.at', { left: '150px', width: '290px', direction: 'ltr', textAlign: 'left', fontSize: '21px' }, lt));
    var mark = el('b.big.at', { left: '0', width: '140px', textAlign: 'center', fontSize: '30px', lineHeight: '58px' }, '...');
    line.appendChild(mark);
    list.appendChild(line);
    var check = { done: false, ok: false, needed: needed };
    checks.push(check);
    return function (ok, note) {
      if (check.done) return;
      check.done = true;
      check.ok = ok;
      mark.textContent = note || (ok ? 'باهي' : 'لا');
      mark.style.color = ok ? '#24663a' : '#b0122b';
      if (note) mark.style.direction = 'ltr';
      sum();
    };
  }

  function sum() {
    var bad = 0, i;
    for (i = 0; i < checks.length; i++) {
      if (checks[i].needed && !checks[i].done) return;
      if (checks[i].needed && !checks[i].ok) bad++;
    }
    verdict.textContent = bad ? 'التلفزة هاذي صعيبة عليها. العبو بالتلفونات برك.' : 'التلفزة حاضرة للسهرة!';
    verdict.style.color = bad ? '#b0122b' : '#24663a';
  }

  var link = row('الكونكسيون', 'Connexion', true);
  var draw = row('التصاور', 'Tsawer', true);
  var font = row('الحروف', 'El 7rouf', false);
  var move = row('الحركة', 'El 7araka', false);
  var sound = row('الصوت: اضغط OK', 'Essout: enzel OK', false);

  try {
    var ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
    ws.onopen = function () { ws.send('{"t":"ping"}'); };
    ws.onmessage = function () { link(true); ws.close(); };
    ws.onerror = function () { link(false); };
    setTimeout(function () { link(false); }, 8000);
  } catch (e) { link(false); }

  try { draw(mover.querySelector('svg').getBBox().width > 100); } catch (e) { draw(false); }

  // The same word in the game's font and in the TV's own: they must differ in width.
  var word = el('span.at', { left: '-3000px', fontSize: '80px', whiteSpace: 'nowrap', fontFamily: 'monospace' }, 'يزي بلا لعب');
  stage.appendChild(word);
  var plain = word.offsetWidth;
  word.style.fontFamily = 'Lalezar, monospace';
  var tries = 0;
  (function look() {
    if (word.offsetWidth !== plain) font(true);
    else if (++tries > 25) font(false);
    else setTimeout(look, 200);
  }());

  var frames = 0, from = null;
  requestAnimationFrame(function step(now) {
    if (from === null) from = now;
    frames++;
    mover.style.transform = 'translate(0,' + Math.round(Math.sin((now - from) / 260) * 24) + 'px)';
    if (now - from > 3000) move(frames > 45, Math.round(frames / 3) + ' / s');
    requestAnimationFrame(step);
  });

  function beep() {
    var Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return sound(false);
    try {
      var a = new Audio();
      if (a.resume) a.resume();
      var o = a.createOscillator();
      o.frequency.value = 520;
      o.connect(a.destination);
      o.start();
      o.stop(a.currentTime + 0.4);
      setTimeout(function () { sound(a.currentTime > 0); }, 600);
    } catch (e) { sound(false); }
  }
  document.addEventListener('keydown', function (e) { if (e.keyCode === 13 && document.activeElement.tagName !== 'A') beep(); });
  document.addEventListener('click', beep);
  window.addEventListener('resize', scale);
  scale();
}());
