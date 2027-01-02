// The characters. This file is read by phones and by very old TV browsers alike,
// so it is written in the JavaScript of 2009: no const, no arrows, no template strings.
(function () {
  'use strict';
  // The order matters: a player's head is its place in this list.
  var heads = [
    { key: 'brik', ar: 'بريكة', lt: 'Brika', color: '#b9770c',
      art: '<path d="M8 92Q22 18 60 14Q98 18 112 92Q60 108 8 92Z" fill="#f4ab33" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M22 84q6-10 12-2M84 80q8-8 12 4M70 28q8 0 10 8" fill="none" stroke="#b86a10" stroke-width="4" stroke-linecap="round"/><path d="M26 54q-6-20 14-20 18-6 22 12 6 16-12 20-20 4-24-12z" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="43" cy="50" r="11" fill="#ffc21a" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="46" cy="52" r="4.5" fill="#0b1b33"/><circle cx="80" cy="52" r="10" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="77" cy="53" r="4.5" fill="#0b1b33"/><path d="M46 76H78Q76 88 62 88Q48 88 46 76Z" fill="#7a0f2b" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>' },
    { key: 'harissa', ar: 'هريسة', lt: 'Harissa', color: '#c01d25',
      art: '<path d="M60 4q14 6 6 18h-12q-6-8 6-18z" fill="#2f7d45" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M24 26V98Q60 114 96 98V26Z" fill="#d8232a" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="60" cy="26" rx="36" ry="9" fill="#dfe6ee" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M24 78Q60 92 96 78V94Q60 110 24 94Z" fill="#ffc21a" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="46" cy="54" r="10" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="49" cy="55" r="4.5" fill="#0b1b33"/><circle cx="76" cy="54" r="10" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="73" cy="55" r="4.5" fill="#0b1b33"/><path d="M32 38l18 7M90 38l-18 7" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" stroke-width="6"/><path d="M52 70Q61 79 70 70" fill="none" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>' },
    { key: 'kess', ar: 'كسكاس', lt: 'Keskes', color: '#4d647c',
      art: '<path d="M24 40Q60 4 96 40Z" fill="#ffe08a" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M38 14q-7-6 0-12M60 8q-7-5 0-10M82 14q-7-6 0-12" fill="none" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M22 38H98L90 62H30Z" fill="#b9c8d8" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M40 50h.1M54 50h.1M68 50h.1M82 50h.1" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" stroke-width="7"/><path d="M26 62H94Q108 108 60 110 12 108 26 62Z" fill="#8ea4ba" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M22 76Q4 78 12 90M98 76Q116 78 108 90" fill="none" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="46" cy="78" r="10" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="48" cy="81" r="4.5" fill="#0b1b33"/><circle cx="75" cy="78" r="10" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="77" cy="81" r="4.5" fill="#0b1b33"/><path d="M52 95Q60 103 68 95" fill="none" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>' },
    { key: 'tay', ar: 'تاي بالبندق', lt: 'Tay bel bondo9', color: '#a5460f',
      art: '<path d="M78 24Q92 0 108 8 104 28 80 30Z" fill="#3f9a56" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M26 22H94L84 104Q60 112 36 104Z" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M30 38H90L82 98Q60 106 38 98Z" fill="#c2541b"/><path d="M28 38H92" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="44" cy="36" rx="8" ry="5" fill="#ffefc4" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="62" cy="33" rx="8" ry="5" fill="#ffefc4" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="79" cy="37" rx="7" ry="5" fill="#ffefc4" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="48" cy="62" r="10" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="49" cy="65" r="4.5" fill="#0b1b33"/><circle cx="73" cy="62" r="10" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="74" cy="65" r="4.5" fill="#0b1b33"/><path d="M51 82Q60 91 69 82" fill="none" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>' },
    { key: 'makroudh', ar: 'مقروض', lt: 'Ma9roudh', color: '#8a4a16',
      art: '<path d="M60 8L114 60 60 112 6 60Z" fill="#cf8033" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M60 8L114 60 100 73 47 21Z" fill="#e8a55c" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="45" cy="52" r="10" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="47" cy="54" r="4.5" fill="#0b1b33"/><circle cx="74" cy="54" r="10" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="76" cy="56" r="4.5" fill="#0b1b33"/><path d="M36 76Q60 66 84 76 60 98 36 76Z" fill="#5a2412" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>' },
    { key: 'zitouna', ar: 'زيتونة', lt: 'Zitouna', color: '#647c14',
      art: '<path d="M60 12Q60 0 74 2" fill="none" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="60" cy="62" rx="42" ry="50" fill="#8fae2b" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="60" cy="18" rx="13" ry="7" fill="#d8232a" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="45" cy="54" r="11" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="43" cy="56" r="5.0" fill="#0b1b33"/><circle cx="75" cy="54" r="11" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="73" cy="56" r="5.0" fill="#0b1b33"/><path d="M47 78H73Q71 90 60 90Q49 90 47 78Z" fill="#7a0f2b" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>' },
    { key: 'dallaa', ar: 'دلّاعة', lt: 'Della3a', color: '#d0186a',
      art: '<path d="M4 38Q60 58 116 38Q108 108 60 110 12 108 4 38Z" fill="#2f7d45" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M14 43Q60 60 106 43Q98 96 60 98 22 96 14 43Z" fill="#ee3f56" stroke="#eaf7d8" stroke-width="6"/><path d="M30 78l4 6M88 76l-4 7M60 56v6M50 90l3 4" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="44" cy="66" r="10" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="46" cy="64" r="4.5" fill="#0b1b33"/><circle cx="76" cy="66" r="10" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="78" cy="64" r="4.5" fill="#0b1b33"/><path d="M52 80Q60 88 68 80" fill="none" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>' },
    { key: 'sardina', ar: 'سردينة', lt: 'Sardina', color: '#2a6ca3',
      art: '<path d="M88 60L116 34V88Z" fill="#5f8fb8" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M4 62Q34 20 92 60 40 102 4 62Z" fill="#a9cbe4" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M44 34Q56 16 68 32" fill="#5f8fb8" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M54 50q8 10 0 22M68 52q6 8 0 16" fill="none" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="32" cy="55" r="11" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="29" cy="56" r="5.0" fill="#0b1b33"/><path d="M8 68q10 6 18 2" fill="none" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>' },
    { key: 'hendi', ar: 'هندي', lt: 'Hendi', color: '#d2500f',
      art: '<path d="M60 14Q98 16 100 62 98 110 60 112 22 110 20 62 22 16 60 14Z" fill="#ec6a2c" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M38 20Q60 4 82 20 60 32 38 20Z" fill="#9bbf3b" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M34 42l-5-4M86 42l5-4M60 40v-5M32 88l-6 3M88 88l6 3M60 104v5M28 66h-6M92 66h6" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="46" cy="60" r="11" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="49" cy="62" r="5.0" fill="#0b1b33"/><circle cx="76" cy="60" r="11" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="75" cy="62" r="5.0" fill="#0b1b33"/><path d="M49 82H73Q71 93 61 93Q51 93 49 82Z" fill="#7a0f2b" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>' },
    { key: 'karnit', ar: 'قرنيط', lt: '9arnit', color: '#8544a3',
      art: '<path d="M26 60Q20 8 60 8 100 8 94 60 96 78 112 82 114 98 98 98 88 98 82 88 84 110 72 112 62 110 60 94 58 110 48 112 36 110 38 88 32 98 22 98 6 98 8 82 24 78 26 60Z" fill="#b77bd0" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M74 104h.1M46 104h.1M96 90h.1M24 90h.1" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="46" cy="46" r="12" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="48" cy="49" r="5.4" fill="#0b1b33"/><circle cx="76" cy="46" r="12" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="78" cy="49" r="5.4" fill="#0b1b33"/><path d="M51 68Q61 78 71 68" fill="none" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>' },
    { key: 'tabouna', ar: 'طابونة', lt: 'Tabouna', color: '#96661a',
      art: '<ellipse cx="60" cy="62" rx="54" ry="46" fill="#e3a757" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M26 38Q42 24 58 24M78 28q14 6 20 18M20 78q8 14 22 20" fill="none" stroke="#fbe0ae" stroke-width="6" stroke-linecap="round"/><path d="M88 88h.1M98 72h.1M76 98h.1M24 58h.1M62 34h.1" stroke="#9c5a1c" stroke-width="8" stroke-linecap="round"/><circle cx="44" cy="58" r="10" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="46" cy="56" r="4.5" fill="#0b1b33"/><circle cx="74" cy="58" r="10" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="76" cy="56" r="4.5" fill="#0b1b33"/><path d="M45 76H73Q71 88 59 88Q47 88 45 76Z" fill="#7a0f2b" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>' },
    { key: 'felfel', ar: 'فلفلة', lt: 'Felfla', color: '#2a7a39',
      art: '<path d="M64 22Q62 6 78 2" fill="none" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" stroke-width="7"/><path d="M34 30Q44 16 64 20 88 16 94 34 102 62 82 88 62 114 36 114 26 112 34 102 40 90 30 66 24 44 34 30Z" fill="#3c9a4b" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M42 36q-4 12 0 24" fill="none" stroke="#a8dc9a" stroke-width="6" stroke-linecap="round"/><circle cx="54" cy="50" r="10" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="56" cy="52" r="4.5" fill="#0b1b33"/><circle cx="80" cy="50" r="10" fill="#fff" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="80" cy="52" r="4.5" fill="#0b1b33"/><path d="M56 72Q66 82 76 72" fill="none" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>' }
  ];
  // سي بمبالوني, the host: a doughnut whose hole is the mouth.
  var host = '<path d="M100 232V276H80M156 232V276H178" fill="none" stroke="#0b1b33" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 170Q10 180 14 130" fill="none" stroke="#0b1b33" stroke-width="10" stroke-linecap="round"/><path d="M4 128l4-20M14 126l2-24M24 128l4-20" stroke="#0b1b33" stroke-width="8" stroke-linecap="round"/><path d="M212 176Q248 176 238 140" fill="none" stroke="#0b1b33" stroke-width="10" stroke-linecap="round"/><path d="M232 142l-8 40" stroke="#0b1b33" stroke-width="12" stroke-linecap="round"/><circle cx="236" cy="122" r="19" fill="#d0186a" stroke="#0b1b33" stroke-width="6"/><path d="M222 116h28M224 128h25" stroke="#0b1b33" stroke-width="4"/><circle cx="128" cy="152" r="92" fill="#e99a3a" stroke="#0b1b33" stroke-width="7"/><path d="M52 180Q74 226 128 230" fill="none" stroke="#b86a10" stroke-width="9" stroke-linecap="round"/><path d="M58 128l8 6M74 200l8-5M190 212l-8-7M204 134l-9 3M196 180l8 4M120 224l8-4M90 212l3 7M62 156l-7 5M160 218l3-7" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="128" cy="180" r="37" fill="#5d0c24" stroke="#0b1b33" stroke-width="7"/><path d="M101 166Q128 178 155 166L151 156Q128 142 105 156Z" fill="#fff"/><path d="M102 200Q128 178 154 200 128 226 102 200Z" fill="#ff6d8d"/><circle cx="128" cy="180" r="37" fill="none" stroke="#0b1b33" stroke-width="7"/><circle cx="96" cy="112" r="25" fill="#fff" stroke="#0b1b33" stroke-width="7"/><circle cx="160" cy="108" r="29" fill="#fff" stroke="#0b1b33" stroke-width="7"/><circle cx="103" cy="116" r="10" fill="#0b1b33"/><circle cx="152" cy="114" r="11" fill="#0b1b33"/><path d="M74 66Q76 14 126 12 178 12 182 62 128 82 74 66Z" fill="#d8232a" stroke="#0b1b33" stroke-width="7" stroke-linejoin="round"/><path d="M126 14Q170 -8 202 30M202 30l-8 34M202 30l2 36M202 30l12 32" fill="none" stroke="#0b1b33" stroke-width="6" stroke-linecap="round"/>';

  function svg(box, cls, label, art) {
    return '<svg viewBox="' + box + '" class="' + cls + '" focusable="false" '
      + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"') + '>' + art + '</svg>';
  }

  // The teams. The order matters: a team is its place in this list.
  var teams = [
    { ar: 'الزيتون', lt: 'Ezzitoun', color: '#2f7d45', ink: '#fff' },
    { ar: 'الهريسة', lt: 'El Hrisa', color: '#c01d25', ink: '#fff' },
    { ar: 'الكسكسي', lt: 'El Kosksi', color: '#ffc21a', ink: '#0b1b33' },
    { ar: 'الحوت', lt: 'El 7out', color: '#1463b8', ink: '#fff' }
  ];

  var line = 'stroke="#0b1b33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  // One small drawing for each game of the menu.
  var games = {
    aki: '<rect x="13" y="1" width="38" height="61" rx="9" fill="#0b1b33"/><path d="M18 11H46V51H18Z" fill="#cfeefb"/><path d="M46 38l-8 2 3 5-6 6M18 17l7-2 2-4" fill="none" ' + line + '/><circle cx="26" cy="30" r="5" fill="#fff" ' + line + '/><circle cx="39" cy="29" r="6" fill="#fff" ' + line + '/><circle cx="27" cy="31" r="2" fill="#0b1b33"/><circle cx="38" cy="31" r="2.4" fill="#0b1b33"/><path d="M22 41q5 6 11 1" fill="none" ' + line + '/><circle cx="32" cy="57" r="2.4" fill="#fff"/>',
    ashra: '<rect x="27" y="40" width="10" height="22" rx="4" fill="#c2541b" ' + line + '/><circle cx="32" cy="24" r="22" fill="#ffc21a" ' + line + '/><path d="M20 17l5-4V35M36 22q0-9 5-9t5 9v4q0 9-5 9t-5-9Z" fill="none" stroke="#0b1b33" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>',
    sistam: '<path d="M53.2 24.1L61.6 24.9L61.6 35.1L53.2 35.9L51.1 40.8L56.5 47.3L49.3 54.5L42.8 49.1L37.9 51.2L37.1 59.6L26.9 59.6L26.1 51.2L21.2 49.1L14.7 54.5L7.5 47.3L12.9 40.8L10.8 35.9L2.4 35.1L2.4 24.9L10.8 24.1L12.9 19.2L7.5 12.7L14.7 5.5L21.2 10.9L26.1 8.8L26.9 0.4L37.1 0.4L37.9 8.8L42.8 10.9L49.3 5.5L56.5 12.7L51.1 19.2Z" fill="#ffb3cf" ' + line + '/><circle cx="32" cy="30" r="13" fill="#fff" ' + line + '/><path d="M28 27q0-5 4-5t4 4q0 3-4 4v2" fill="none" ' + line + '/><circle cx="32" cy="37" r="2.2" fill="#0b1b33"/>',
    jadda: '<path d="M3 16Q18 8 32 17 46 8 61 16V56Q46 49 32 58 18 49 3 56Z" fill="#d0186a" ' + line + '/><path d="M8 11Q22 4 32 13 42 4 56 11V48Q42 42 32 51 22 42 8 48Z" fill="#fff" ' + line + '/><path d="M32 13V50" ' + line + '/><path d="M15 21q6-2 10 1M15 32q6-2 10 1M39 22q5-3 10-1M39 33q5-3 10-1" fill="none" ' + line + '/>',
    nas: '<path d="M22 4q-5-4 0-8M33 3q-5-4 0-8M44 4q-5-4 0-8" fill="none" ' + line + '/><ellipse cx="32" cy="35" rx="29" ry="24" fill="#fff" ' + line + '/><ellipse cx="32" cy="34" rx="20" ry="15" fill="#ff7a2f" ' + line + '/><circle cx="23" cy="32" r="6.5" fill="#ffc21a" ' + line + '/><circle cx="41" cy="32" r="6.5" fill="#ffc21a" ' + line + '/><circle cx="32" cy="38" r="6.5" fill="#ffc21a" ' + line + '/>',
    chkoun: '<path d="M9 5H55Q61 5 61 11V37Q61 43 55 43H35L20 59V43H9Q3 43 3 37V11Q3 5 9 5Z" fill="#ff7a2f" ' + line + '/><circle cx="21" cy="24" r="9" fill="#fff" ' + line + '/><circle cx="43" cy="24" r="9" fill="#fff" ' + line + '/><circle cx="25" cy="25" r="3.4" fill="#0b1b33"/><circle cx="47" cy="25" r="3.4" fill="#0b1b33"/>',
    kethba: '<circle cx="25" cy="32" r="22" fill="#ffc21a" ' + line + '/><path d="M27 28L62 22Q65 28 60 32L28 39Z" fill="#ff7a2f" ' + line + '/><circle cx="16" cy="25" r="3" fill="#0b1b33"/><circle cx="30" cy="20" r="3" fill="#0b1b33"/><path d="M13 43q8 6 17 2" fill="none" ' + line + '/>',
    serr: '<path d="M7 58V26Q7 5 32 5T57 26V58Z" fill="#fff" ' + line + '/><path d="M7 58V26Q7 5 32 5V58Z" fill="#1463b8" ' + line + '/><path d="M37 30q8-9 16 0-8 9-16 0Z" fill="#ffc21a" ' + line + '/><circle cx="45" cy="30" r="2.6" fill="#0b1b33"/><g fill="#0b1b33"><circle cx="15" cy="28" r="2.4"/><circle cx="24" cy="28" r="2.4"/><circle cx="15" cy="40" r="2.4"/><circle cx="24" cy="40" r="2.4"/></g>',
    mouja: '<path d="M8 58V34A24 24 0 0 1 56 34V58Z" fill="#1463b8" ' + line + '/><path d="M32 12V58" ' + line + '/><g fill="#0b1b33"><circle cx="20" cy="32" r="2.6"/><circle cx="20" cy="42" r="2.6"/><circle cx="20" cy="52" r="2.6"/><circle cx="44" cy="32" r="2.6"/><circle cx="44" cy="42" r="2.6"/><circle cx="44" cy="52" r="2.6"/></g>',
    fisa3: '<path d="M22 9q-6-4 0-9M34 8q-6-5 0-10M46 9q-6-4 0-9" fill="none" ' + line + '/><path d="M12 25Q32 6 52 25Z" fill="#ffe08a" ' + line + '/><path d="M9 25H55L51 37H13Z" fill="#b9c8d8" ' + line + '/><path d="M13 37H51Q60 60 32 61 4 60 13 37Z" fill="#8ea4ba" ' + line + '/><circle cx="32" cy="49" r="7" fill="#fff" ' + line + '/>',
    mamnou3: '<path d="M22 40L27 58H15L11 38" fill="#ffc21a" ' + line + '/><path d="M6 24H20L46 8V54L20 40H6Z" fill="#d8232a" ' + line + '/><path d="M53 22q6 9 0 18M59 15q11 16 0 32" fill="none" ' + line + '/>',
    wraya: '<rect x="13" y="3" width="38" height="58" rx="9" fill="#fff" ' + line + '/><path d="M23 26q0-10 9-10t9 9q0 6-9 10v4" fill="none" stroke="#d0186a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="49" r="4" fill="#d0186a"/>',
    mokh: '<path d="M17 31L32 61 47 31Z" fill="#e8a55c" ' + line + '/><path d="M10 27Q7 3 32 3T54 27Q55 34 49 33V40Q46 45 43 40V34Q37 38 33 34V44Q29 49 25 44V33Q10 36 10 27Z" fill="#ff8fb8" ' + line + '/><path d="M22 16h.1M40 16h.1M27 23q5 5 10 0" fill="none" stroke="#0b1b33" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    chanchina: '<path d="M4 50Q10 20 28 9 32 2 36 9 54 20 60 50Z" fill="#e8a55c" ' + line + '/><path d="M12 33H52M8 42H56" fill="none" stroke="#d0186a" stroke-width="4"/><path d="M22 22q0-9 10-9t10 9q0 6-9 9v3M33 45v.1" fill="none" stroke="#0b1b33" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 52H62Q58 62 32 62T2 52Z" fill="#fff" ' + line + '/>',
    ini: '<circle cx="18" cy="32" r="16" fill="#8fae2b" ' + line + '/><circle cx="46" cy="32" r="16" fill="#ff8fb8" ' + line + '/><circle cx="23" cy="29" r="6" fill="#fff" ' + line + '/><circle cx="41" cy="29" r="6" fill="#fff" ' + line + '/><circle cx="26" cy="29" r="2.4" fill="#0b1b33"/><circle cx="38" cy="29" r="2.4" fill="#0b1b33"/><path d="M35-4L23 11H31L27 25 43 7H34Z" fill="#ffc21a" ' + line + '/>',
    ghamza: '<circle cx="32" cy="32" r="28" fill="#ffc21a" ' + line + '/><path d="M3 24Q32 12 61 24 62 40 48 40 38 40 32 34 26 40 16 40 2 40 3 24Z" fill="#0b1b33" ' + line + '/><circle cx="19" cy="29" r="6" fill="#fff"/><circle cx="21" cy="30" r="2.8" fill="#0b1b33"/><path d="M39 30q6 5 13 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M22 49q12 8 22-3" fill="none" ' + line + '/>',
    nokta: '<path d="M3 14H61V54H3Z" fill="#fff" ' + line + '/><path d="M3 14L32 38 61 14" fill="#cfeefb" ' + line + '/><circle cx="32" cy="40" r="13" fill="#ffc21a" ' + line + '/><path d="M28 36l5-4V48" fill="none" stroke="#0b1b33" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    dhib: '<path d="M2 32A30 30 0 1 1 62 32 30 30 0 1 1 2 32Z" fill="#16264a" ' + line + '/><path d="M46 8q-13 2-12 15 1 11 14 11-7 7-17 2-10-6-8-17 3-12 23-11Z" fill="#ffc21a" ' + line + '/><path d="M8 50L14 26 24 35Q32 32 40 35L50 26 56 50Q46 62 32 62 18 62 8 50Z" fill="#8793a5" ' + line + '/><circle cx="24" cy="45" r="3.4" fill="#ffc21a"/><circle cx="40" cy="45" r="3.4" fill="#ffc21a"/><path d="M27 53h10l-5 5z" fill="#0b1b33"/>',
    helwa: '<path d="M20 34V60" stroke="#2f7d45" stroke-width="6" stroke-linecap="round"/><circle cx="20" cy="20" r="17" fill="#ff8fb8" ' + line + '/><path d="M20 12q9 2 6 10-7 7-13-1-1-13 12-13" fill="none" ' + line + '/><path d="M44 18Q36 24 40 40 46 58 60 60 54 50 58 34 60 20 50 16Z" fill="#d8232a" ' + line + '/><path d="M50 16Q48 6 56 3" fill="none" ' + line + '/>',
    mathal: '<rect x="3" y="8" width="24" height="20" rx="6" fill="#fff" ' + line + '/><rect x="33" y="8" width="28" height="20" rx="6" fill="#ffc21a" ' + line + '/><rect x="3" y="36" width="34" height="20" rx="6" fill="#ff7a2f" ' + line + '/><rect x="43" y="36" width="18" height="20" rx="6" fill="#fff" ' + line + '/>'
  };

  // Behind the shutters: people of a team, a sleeping cat, a pot about to boil over. The captain's cap.
  // For a soirée: the hat of the chef, and the lid that hides the next dish.
  var signs = {
    0: heads[5].art,
    1: heads[1].art,
    cat: '<path d="M22 22L42 40H78L98 22V72Q92 108 60 108 28 108 22 72Z" fill="#5d6b80" ' + line + '/><path d="M36 64q8 8 16 0M68 64q8 8 16 0M60 74v6M52 84q8 6 16 0M12 74l18 2M12 88l18-4M108 74l-18 2M108 88l-18-4" fill="none" ' + line + '/><text x="86" y="16" font-family="Lalezar" font-size="34" fill="#0b1b33">z</text>',
    pot: heads[2].art,
    brik: heads[0].art,
    toque: '<path d="M28 68Q4 62 8 40 14 20 36 24 44 4 62 6 82 4 88 24 110 22 113 42 112 62 92 68V104Q60 114 28 104Z" fill="#fff" ' + line + '/><path d="M28 84Q60 94 92 84V104Q60 114 28 104Z" fill="#ffc21a" ' + line + '/><path d="M46 44v20M62 40v26M78 44v20" fill="none" ' + line + '/>',
    cloche: '<circle cx="60" cy="24" r="9" fill="#ffc21a" ' + line + '/><path d="M10 88Q14 32 60 32 106 32 110 88Z" fill="#dfe6ee" ' + line + '/><path d="M28 74Q32 50 52 44" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M2 88H118V100Q60 110 2 100Z" fill="#b9c8d8" ' + line + '/>',
    cap: '<path d="M10 52Q6 22 60 14 114 22 110 52L98 70H22Z" fill="#fff" ' + line + '/><path d="M22 68H98V88H22Z" fill="#1463b8" ' + line + '/><path d="M16 88Q60 78 104 88 96 108 60 108 24 108 16 88Z" fill="#0b1b33" ' + line + '/><circle cx="60" cy="50" r="12" fill="#ffc21a" ' + line + '/>',
    rose: '<path d="M60 74V114" stroke="#2f7d45" stroke-width="10" stroke-linecap="round"/><path d="M60 98Q84 78 100 92 84 110 60 98Z" fill="#3f9a56" ' + line + '/><g transform="translate(60 44) scale(2)">' + '<circle cx="0" cy="0" r="20" fill="#ff5c93" stroke="#0b1b33" stroke-width="2.4"/><path d="M0-9q12 1 9 11-8 10-17-1-3-16 13-17" fill="none" stroke="#0b1b33" stroke-width="2.6" stroke-linecap="round"/>' + '</g>',
    hot: '<path d="M66 24Q62 8 80 2" fill="none" stroke="#2f7d45" stroke-width="10" stroke-linecap="round"/><path d="M40 34Q62 14 88 34 98 60 80 88 58 114 18 112 40 98 42 74 34 52 40 34Z" fill="#d8232a" ' + line + '/><path d="M40 34Q62 14 88 34 74 46 64 36 52 46 40 34Z" fill="#3c9a4b" ' + line + '/><path d="M54 52q6 16 0 30" fill="none" stroke="#ff8f94" stroke-width="7" stroke-linecap="round"/>',
    coin: '<circle cx="60" cy="58" r="50" fill="#ffc21a" ' + line + '/><circle cx="60" cy="58" r="37" fill="none" stroke="#b9770c" stroke-width="5"/><path d="M50 44l14-10V82" fill="none" stroke="#0b1b33" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>',
    letter: '<path d="M4 22H116V98H4Z" fill="#fff" ' + line + '/><path d="M4 22L60 66 116 22" fill="#cfeefb" ' + line + '/><circle cx="60" cy="68" r="21" fill="#d0186a" ' + line + '/><path d="M53 63q0-8 7-8t7 7q0 5-7 8M60 80v.1" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
    pocket: '<path d="M14 18H106L98 104Q60 118 22 104Z" fill="#1463b8" ' + line + '/><path d="M14 18H106L104 38H16Z" fill="#0c4687" ' + line + '/><path d="M26 98Q60 108 94 98" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="8 7"/>',
    // The characters of the night of the wolf.
    wolf: '<path d="M12 10L42 34Q60 27 78 34L108 10 104 62Q100 104 60 114 20 104 16 62Z" fill="#7c889a" ' + line + '/><path d="M20 26l14 11M100 26L86 37" fill="none" ' + line + '/><path d="M32 74Q60 58 88 74L76 100Q60 112 44 100Z" fill="#e6ebf1" ' + line + '/><path d="M30 54l22 6q-4 10-13 8-8-3-9-14ZM90 54l-22 6q4 10 13 8 8-3 9-14Z" fill="#ffc21a" ' + line + '/><path d="M50 74h20l-10 10z" fill="#0b1b33"/><path d="M44 92h32l-5 9-6-7-5 9-5-9-6 7z" fill="#fff" ' + line + '/>',
    cousin: '<path d="M18 40Q14 20 60 18 106 20 102 40L100 72Q94 110 60 112 26 110 20 72Z" fill="#c98a4b" ' + line + '/><path d="M20 30Q2 36 6 70 16 82 26 64ZM100 30q18 6 14 40-10 12-20-6Z" fill="#8a5a2b" ' + line + '/><path d="M18 48H102Q102 72 82 72 66 72 62 56H58Q54 72 38 72 18 72 18 48Z" fill="#0b1b33" ' + line + '/><path d="M28 54l10 10M76 54l10 10" stroke="#cfeefb" stroke-width="5" stroke-linecap="round"/><path d="M50 82h20l-10 9z" fill="#0b1b33"/><path d="M42 98q18 10 36-4" fill="none" ' + line + '/>',
    twin: '<circle cx="38" cy="62" r="34" fill="#ffc21a" ' + line + '/><circle cx="82" cy="62" r="34" fill="#ffc21a" ' + line + '/><path d="M14 38Q38 10 60 36 82 10 106 38 82 30 60 42 38 30 14 38Z" fill="#8a5a2b" ' + line + '/><circle cx="28" cy="60" r="4" fill="#0b1b33"/><circle cx="46" cy="60" r="4" fill="#0b1b33"/><circle cx="74" cy="60" r="4" fill="#0b1b33"/><circle cx="92" cy="60" r="4" fill="#0b1b33"/><path d="M26 74q11 10 22 0M72 74q11 10 22 0" fill="none" ' + line + '/>',
    seer: '<path d="M36 60V22Q36 12 43 12T50 22V50 12Q50 2 58 2T66 12V50 20Q66 10 74 10T82 20V62Q92 48 102 52 108 58 100 68L84 92V114H40V92Q18 82 16 56 16 46 24 46T36 60Z" fill="#8fd0e8" ' + line + '/><path d="M34 76Q60 54 84 76 60 98 34 76Z" fill="#fff" ' + line + '/><circle cx="59" cy="76" r="9" fill="#1463b8" ' + line + '/><circle cx="59" cy="76" r="3.4" fill="#0b1b33"/>',
    snatch: '<path d="M12 108Q6 62 30 30 60-2 90 30 114 62 108 108Q60 120 12 108Z" fill="#2c3a55" ' + line + '/><path d="M28 68Q28 36 60 34 92 36 92 68 90 96 60 98 30 96 28 68Z" fill="#f2c28b" ' + line + '/><path d="M26 56Q60 44 94 56L92 72Q78 78 60 68 42 78 28 72Z" fill="#0b1b33"/><circle cx="44" cy="62" r="6" fill="#fff"/><circle cx="76" cy="62" r="6" fill="#fff"/><circle cx="47" cy="62" r="2.8" fill="#0b1b33"/><circle cx="79" cy="62" r="2.8" fill="#0b1b33"/><path d="M46 84q16 8 28-4" fill="none" ' + line + '/>',
    blend: '<path d="M26 14H94L86 78H34Z" fill="#dff3fb" ' + line + '/><path d="M31 44Q46 36 60 44T89 42L86 78H34Z" fill="#ff8fb8" ' + line + '/><path d="M94 22h14v34H91" fill="none" stroke="#0b1b33" stroke-width="7" stroke-linejoin="round"/><rect x="30" y="2" width="60" height="13" rx="5" fill="#0b1b33"/><path d="M40 30l14-6 7 17-14 6zM66 24l15 4-5 17-15-4z" fill="#fff" ' + line + '/><path d="M30 78H90L98 114H22Z" fill="#d0186a" ' + line + '/><circle cx="60" cy="97" r="8" fill="#ffc21a" ' + line + '/>',
    walk: '<path d="M22 52Q30 8 78 10 104 14 110 44 96 34 90 40L98 60Z" fill="#1463b8" ' + line + '/><circle cx="110" cy="48" r="8" fill="#fff" ' + line + '/><path d="M20 62Q20 46 60 46 100 46 100 66 98 110 60 112 22 110 20 62Z" fill="#f2c28b" ' + line + '/><path d="M16 48Q60 34 104 50V62Q60 48 16 60Z" fill="#fff" ' + line + '/><path d="M34 74q9 8 18 0M68 74q9 8 18 0" fill="none" ' + line + '/><ellipse cx="60" cy="94" rx="7" ry="9" fill="#a33a3a" ' + line + '/>',
    owl: '<path d="M18 16Q32 24 60 24T102 16Q110 40 106 72 100 112 60 114 20 112 14 72 10 40 18 16Z" fill="#9a6b3f" ' + line + '/><circle cx="40" cy="52" r="21" fill="#fff" ' + line + '/><circle cx="80" cy="52" r="21" fill="#fff" ' + line + '/><circle cx="42" cy="53" r="10" fill="#ffc21a" ' + line + '/><circle cx="78" cy="53" r="10" fill="#ffc21a" ' + line + '/><circle cx="42" cy="53" r="4" fill="#0b1b33"/><circle cx="78" cy="53" r="4" fill="#0b1b33"/><path d="M52 66h16L60 82z" fill="#ff7a2f" ' + line + '/><path d="M40 92q7 7 13 0 7 7 14 0 7 7 13 0" fill="none" ' + line + '/>',
    hunter: '<path d="M24 54H96V76Q92 112 60 114 28 112 24 76Z" fill="#f2c28b" ' + line + '/><path d="M10 52Q60 34 110 52 108 62 96 60 60 50 24 60 12 62 10 52Z" fill="#3c7a45" ' + line + '/><path d="M28 46Q32 12 60 12T92 46Q60 36 28 46Z" fill="#3c7a45" ' + line + '/><path d="M82 30Q86 2 108 0 108 22 88 34Z" fill="#d0186a" ' + line + '/><circle cx="46" cy="72" r="4.5" fill="#0b1b33"/><circle cx="74" cy="72" r="4.5" fill="#0b1b33"/><path d="M32 86Q46 78 60 86 74 78 88 86 78 100 60 92 42 100 32 86Z" fill="#8a5a2b" ' + line + '/>',
    clown: '<circle cx="18" cy="48" r="17" fill="#ff7a2f" ' + line + '/><circle cx="102" cy="48" r="17" fill="#ff7a2f" ' + line + '/><circle cx="60" cy="64" r="44" fill="#fff" ' + line + '/><path d="M44 24L60-4 76 24Q60 30 44 24Z" fill="#1463b8" ' + line + '/><circle cx="60" cy="-2" r="6" fill="#ffc21a" ' + line + '/><path d="M42 46v22M33 57h18M78 46v22M69 57h18" fill="none" stroke="#1463b8" stroke-width="8" stroke-linecap="round"/><circle cx="60" cy="70" r="11" fill="#d8232a" ' + line + '/><path d="M32 82Q60 112 88 82 76 88 60 88 44 88 32 82Z" fill="#d8232a" ' + line + '/>',
    plain: '<circle cx="60" cy="66" r="44" fill="#f2c28b" ' + line + '/><path d="M26 44Q24 12 60 12T94 44Q60 34 26 44Z" fill="#d8232a" ' + line + '/><path d="M62 12q-2-12 10-12M72 0v10" fill="none" ' + line + '/><path d="M34 62q9-9 18 0M68 62q9-9 18 0" fill="none" ' + line + '/><path d="M36 78Q60 104 84 78Z" fill="#fff" ' + line + '/>',
    rug: '<path d="M6 30H114V92H6Z" fill="#c01d25" ' + line + '/><path d="M18 40H102V82H18Z" fill="#ffc21a" ' + line + '/><path d="M60 44L82 61 60 78 38 61Z" fill="#1463b8" ' + line + '/><path d="M30 46v30M90 46v30" fill="none" ' + line + '/><path d="M6 36H0M6 48H0M6 60H0M6 72H0M6 84H0M114 36h6M114 48h6M114 60h6M114 72h6M114 84h6" fill="none" ' + line + '/>',
    pillow: '<path d="M14 26Q60 14 106 26 98 58 106 92 60 104 14 92 22 58 14 26Z" fill="#fff" ' + line + '/><path d="M14 26l-8-8M106 26l8-8M14 92l-8 8M106 92l8 8M34 44q10 6 20 0M70 72q9 6 18 0" fill="none" ' + line + '/>',
    tej: '<path d="M14 100L6 30 36 58 60 12 84 58 114 30 106 100Z" fill="#ffc21a" ' + line + '/><path d="M14 100H106V84H15Z" fill="#d0186a" ' + line + '/><circle cx="6" cy="28" r="8" fill="#fff" ' + line + '/><circle cx="60" cy="12" r="9" fill="#fff" ' + line + '/><circle cx="114" cy="28" r="8" fill="#fff" ' + line + '/>'
  };

  // Where the hat of a chef sits, in parts of the height of a head: most of them are tall, two are flat.
  var flat = { dallaa: 0.24, sardina: 0.2 };

  // How many pieces of each drawing make the body: without the rest, it is somebody seen from behind.
  var bodies = [2, 4, 6, 7, 2, 3, 1, 4, 3, 2, 3, 3];

  // An ice cream in August, for the game where the value melts. Its number is written on it.
  var cone = '<ellipse class="pool" cx="100" cy="330" rx="100" ry="17" fill="#ff8fb8" ' + line + '/><path d="M48 158L100 322 152 158Z" fill="#e8a55c" ' + line + '/><path d="M66 180l58 74M134 180l-58 74" stroke="#a8641c" stroke-width="6"/>'
    + '<path class="ice" d="M26 136Q18 50 100 46 182 50 174 136 178 166 160 164 158 206 146 206 134 206 136 170 116 178 108 170 106 242 94 242 82 242 86 170 66 178 58 166 24 170 26 136Z" fill="#ff8fb8" ' + line + '/>'
    + '<text x="100" y="146" text-anchor="middle" font-family="Lalezar" font-size="92" fill="#fff" stroke="#0b1b33" stroke-width="14" stroke-linejoin="round" paint-order="stroke"></text>';

  // ---- for the games of dares: small things put on a head
  /** Where the eyes of a head are: [[x, y, r], [x, y, r]], from the left. */
  var ownEyes = { brik: [[43, 46, 11], [80, 52, 10]], sardina: [[32, 55, 11]] }; // an egg, and a fish seen from the side
  function eyes(i) {
    if (ownEyes[heads[i].key]) return ownEyes[heads[i].key];
    var found = [], circle = /<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="#fff"/g, m;
    while ((m = circle.exec(heads[i].art))) if (Number(m[3]) >= 8) found.push([Number(m[1]), Number(m[2]), Number(m[3])]);
    found.sort(function (a, b) { return b[2] - a[2]; });
    return found.slice(0, 2).sort(function (a, b) { return a[0] - b[0]; });
  }
  function n1(x) { return x.toFixed(1); }

  var rose = '<circle cx="0" cy="0" r="20" fill="#ff5c93" stroke="#0b1b33" stroke-width="5"/><path d="M0-9q12 1 9 11-8 10-17-1-3-16 13-17" fill="none" stroke="#0b1b33" stroke-width="4.5" stroke-linecap="round"/>';
  /** A crown with one rose for each kind word. */
  function roses(i, n) {
    var out = '', many = Math.min(n, 9), step = Math.min(30, 170 / Math.max(1, many)), low = flat[heads[i].key] ? 26 : 0;
    for (var k = 0; k < many; k++) {
      var a = (-90 + (k - (many - 1) / 2) * step) * Math.PI / 180;
      out += '<g transform="translate(' + n1(60 + 56 * Math.cos(a)) + ' ' + n1(66 + low + 62 * Math.sin(a)) + ') scale(' + (many > 5 ? 0.62 : 0.76) + ')">' + rose + '</g>';
    }
    return out;
  }
  /** The mask of a thief, with the eyes of whoever wears it. */
  function mask(i) {
    if (eyes(i).length < 2) return '<path d="M10 52Q26 34 46 40 58 34 66 30 62 50 68 70 56 66 46 70 24 74 10 52Z" fill="#0b1b33" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round"/><path d="M23 54q9 8 18 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>';
    var e = eyes(i), l = e[0], r = e[1], x = l[0] - l[2] - 14, y = r[0] + r[2] + 14, mid = (l[1] + r[1]) / 2, high = Math.max(l[2], r[2]) + 9;
    var at = function (px, py) { return n1(px) + ' ' + n1(py); };
    return '<path d="M' + at(x, mid - 4) + 'Q' + at((x + y) / 2, mid - high * 1.5) + ' ' + at(y, mid - 4) + 'Q' + at(y - 2, mid + high * 1.15) + ' ' + at(r[0], mid + high) + 'Q' + at((x + y) / 2, mid + high * 0.55) + ' ' + at(l[0], mid + high) + 'Q' + at(x + 2, mid + high * 1.15) + ' ' + at(x, mid - 4) + 'Z" fill="#0b1b33" stroke="#0b1b33" stroke-width="4" stroke-linejoin="round"/>'
      + '<circle cx="' + n1(l[0]) + '" cy="' + n1(l[1]) + '" r="' + n1(l[2] * 0.8) + '" fill="#fff"/><circle cx="' + n1(l[0] + 2) + '" cy="' + n1(l[1] + 1) + '" r="' + n1(l[2] * 0.36) + '" fill="#0b1b33"/>'
      + '<path d="M' + at(r[0] - r[2] * 0.8, r[1]) + 'q' + n1(r[2] * 0.8) + ' ' + n1(r[2] * 0.7) + ' ' + n1(r[2] * 1.6) + ' 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>';
  }
  /** A mouth that will say nothing. */
  function zip(i) {
    if (eyes(i).length < 2) return '<g transform="translate(-28 -10)">' + zipper(60, 88, 17) + '</g>';
    var e = eyes(i), x = (e[0][0] + e[1][0]) / 2, y = Math.max(e[0][1] + e[0][2], e[1][1] + e[1][2]) + 13;
    return zipper(x, y, 27);
  }
  function zipper(x, y, half) {
    var teeth = '', line = '<path d="M' + n1(x - half) + ' ' + n1(y) + 'h' + 2 * half + '" stroke-linecap="round" stroke="';
    for (var k = 7 - half; k < half; k += 8) teeth += 'M' + n1(x + k) + ' ' + n1(y - 6) + 'v12';
    return line + '#0b1b33" stroke-width="15"/>' + line + '#dfe6ee" stroke-width="7"/><path d="' + teeth + '" stroke="#0b1b33" stroke-width="3"/><path d="M' + n1(x + half) + ' ' + n1(y) + 'v13" stroke="#ffc21a" stroke-width="8" stroke-linecap="round"/>';
  }

  /** People in a circle and where they look. people: { head, to: a place in the list or -1, out, asleep }.
   *  Two who look at each other are joined by lightning. Nothing here comes from what players typed. */
  function gaze(people) {
    var n = people.length, R = 200, size = Math.min(104, 900 / n), lines = '', bolts = '', faces = '';
    var spot = function (i) { var a = (-90 + 360 * i / n) * Math.PI / 180; return [260 + R * Math.cos(a), 260 + R * Math.sin(a)]; };
    people.forEach(function (p, i) {
      var a = spot(i), met = p.to >= 0 && people[p.to].to === i;
      faces += '<g transform="translate(' + n1(a[0] - size / 2) + ' ' + n1(a[1] - size / 2) + ') scale(' + (size / 120).toFixed(3) + ')"' + (p.asleep ? ' opacity=".45"' : '') + '>'
        + (met ? '<circle cx="60" cy="58" r="74" fill="#ffc21a" stroke="#0b1b33" stroke-width="5"/>' : '') + heads[p.head].art
        + (p.asleep ? '<text x="86" y="16" font-family="Lalezar" font-size="44" fill="#fff" stroke="#0b1b33" stroke-width="8" paint-order="stroke">z</text>' : '') + '</g>';
      if (p.to < 0) return;
      var b = spot(p.to), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.sqrt(dx * dx + dy * dy), ux = dx / d, uy = dy / d, gap = size * 0.62;
      if (met) {
        if (p.to < i) return;
        var x0 = a[0] + ux * gap, y0 = a[1] + uy * gap, len = d - 2 * gap, path = 'M' + n1(x0) + ' ' + n1(y0);
        for (var k = 1; k < 6; k++) { var side = (k % 2 ? 1 : -1) * 15; path += 'L' + n1(x0 + ux * len * k / 6 - uy * side) + ' ' + n1(y0 + uy * len * k / 6 + ux * side); }
        path += 'L' + n1(b[0] - ux * gap) + ' ' + n1(b[1] - uy * gap);
        bolts += '<path class="bolt" d="' + path + '" fill="none" stroke="#0b1b33" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/><path class="bolt" d="' + path + '" fill="none" stroke="#ffc21a" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>';
        return;
      }
      // A little to one side, so that two arrows never lie on each other.
      var sx = a[0] + ux * gap - uy * 7, sy = a[1] + uy * gap + ux * 7, ex = b[0] - ux * (gap + 12) - uy * 7, ey = b[1] - uy * (gap + 12) + ux * 7;
      lines += '<path d="M' + n1(sx) + ' ' + n1(sy) + 'L' + n1(ex) + ' ' + n1(ey) + '" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 15"/>'
        + '<path d="M' + n1(ex + ux * 16) + ' ' + n1(ey + uy * 16) + 'L' + n1(ex - uy * 11) + ' ' + n1(ey + ux * 11) + 'L' + n1(ex + uy * 11) + ' ' + n1(ey - ux * 11) + 'Z" fill="#fff"/>';
    });
    return lines + bolts + faces;
  }

  /** The narrator: our host in his night coat, with the drum and the lantern of those who walk the streets before dawn. */
  var drummer = host + '<path d="M36 78Q60 6 150 20 226 36 222 92 130 52 36 78Z" fill="#1463b8" stroke="#0b1b33" stroke-width="7" stroke-linejoin="round"/><path d="M28 74Q128 40 232 88V108Q130 66 30 96Z" fill="#fff" stroke="#0b1b33" stroke-width="7" stroke-linejoin="round"/><circle cx="160" cy="16" r="13" fill="#fff" stroke="#0b1b33" stroke-width="6"/>'
    + '<g class="lantern"><path d="M6 96V74" stroke="#0b1b33" stroke-width="6"/><path d="M-10 98H22L16 138H-4Z" fill="#ffc21a" stroke="#0b1b33" stroke-width="6" stroke-linejoin="round"/><path d="M6 106q9 12 0 22-9-10 0-22Z" fill="#ff7a2f"/></g>'
    + '<path d="M62 196L196 196 186 250Q128 266 74 250Z" fill="#d0186a" stroke="#0b1b33" stroke-width="7" stroke-linejoin="round"/><path d="M68 204l18 44 20-44 22 50 22-50 20 44 18-44" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><ellipse cx="129" cy="196" rx="68" ry="15" fill="#fff4da" stroke="#0b1b33" stroke-width="7"/>'
    + '<g class="stick"><path d="M214 148L158 190" stroke="#0b1b33" stroke-width="17" stroke-linecap="round"/><path d="M214 148L158 190" stroke="#e8a55c" stroke-width="8" stroke-linecap="round"/></g>';

  window.ART = {
    drummer: function (cls) { return svg('-20 -10 286 296', 'host ' + (cls || ''), '', drummer); },
    /** what: 'mask', 'zip', or a number of roses. */
    dressed: function (i, what, cls) {
      return svg(typeof what === 'number' ? '-14 -26 148 146' : '-2 -8 124 126', 'head ' + (cls || ''), '', heads[i].art + (what === 'mask' ? mask(i) : what === 'zip' ? zip(i) : roses(i, what)));
    },
    gaze: function (people, cls) { return svg('0 0 520 520', 'gaze ' + (cls || ''), '', gaze(people)); },
    cone: function (cls) { return svg('-6 36 212 318', 'cone ' + (cls || ''), '', cone); },
    /** part: what is left of the ice cream, from 1 to 0. */
    melt: function (el, part) {
      var left = 0.4 + 0.6 * Math.max(0, Math.min(1, part)), pool = 1.05 - part;
      el.querySelector('.ice').setAttribute('transform', 'translate(100 160) scale(' + left.toFixed(3) + ') translate(-100 -160)');
      el.querySelector('.pool').setAttribute('transform', 'translate(100 330) scale(' + Math.max(0.05, Math.min(1, pool)).toFixed(3) + ') translate(-100 -330)');
    },
    behind: function (i) { return heads[i].art.split(/(?=<)/).slice(0, bodies[i]).join(''); },
    brow: function (i) { return flat[heads[i].key] || 0; },
    sign: function (key, cls) { return svg('-2 -8 124 126', 'sign ' + (cls || ''), '', signs[key]); },
    heads: heads,
    teams: teams,
    game: function (key, cls) { return svg('-2 -5 68 70', 'pic ' + (cls || ''), '', games[key]); },
    head: function (i, cls) { return svg('-2 -8 124 126', 'head ' + (cls || ''), '', heads[i].art); },
    host: function (cls) { return svg('-4 -10 268 296', 'host ' + (cls || ''), '\u0633\u064a \u0628\u0645\u0628\u0627\u0644\u0648\u0646\u064a', host); }
  };
}());
