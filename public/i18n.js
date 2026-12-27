// Latin spelling: 3=ع 5=خ 7=ح 8=غ 9=ق ch=ش
const STRINGS = {
  title: ['عالموجة', '3al Mouja'],
  tagline: ['شكون يفهمك من كلمة وحدة؟', 'Chkoun yefhmek men kelma wa7da?'],
  otherScript: ['3arbi', 'عربي'],
  otherScriptLabel: ['Baddel lel 7rouf latiniya', 'بدّل للحروف العربية'],

  name: ['اسمك', 'Esmek'],
  code: ['كود الطاولة', 'Code ettawla'],
  open: ['حلّ طاولة جديدة', '7ell tawla jdida'],
  haveCode: ['عندك كود؟', '3andek code?'],
  join: ['ادخل للطاولة', 'Od5ol lettawla'],
  joining: ['طاولة {code}', 'Tawla {code}'],
  how: ['كيفاش نلعبو؟', 'Kifech nel3bou?'],
  how1: ['كل واحد يجيه سلّم وبلاصة سرّية ملوّنة.', 'Kol wa7ed yjih sollom w blasa serreya mlawna.'],
  how2: ['اكتب كلمة ولّا جملة صغيرة تدلّ على البلاصة هاذيكا.', 'Ekteb kelma walla jomla s8ira tdoll 3al blasa hethika.'],
  how3: ['اقرا جوابات صحابك، وحطّ المؤشّر وين تتصوّر البلاصة متاعهم.', '9ra jwebet s7abek, w 7ott el curseur win tetsawwer el blasa mte3hom.'],
  how4: ['قدّ ما تقرّب، قدّ ما تربح: 4 ولّا 3 ولّا 2. واللي كتب الجواب ياخو معدّل النقاط.', '9add ma t9arreb, 9add ma terba7: 4 walla 3 walla 2. Welli kteb el jaweb ye5ou mo3addel enn9at.'],
  gotIt: ['فهمت', 'Fhemt'],
  close: ['سكّر', 'Sakker'],

  invite: ['عيّط لصحابك', '3ayyet l s7abek'],
  scan: ['يسكانيو الكود ولّا يحلّو الرابط', 'Yescaniw el code walla y7ellou el lien'],
  whatsapp: ['ابعث في واتساب', 'Eb3ath fi WhatsApp'],
  copy: ['انسخ الرابط', 'Copi el lien'],
  copied: ['تنسخ الرابط', 'El lien tcopia'],
  shareText: ['هيّا نلعبو عالموجة! ادخل للطاولة {code}:', 'Hayya nel3bou 3al Mouja! Od5ol lettawla {code}:'],
  players: ['اللعّابة', 'Ella33aba'],
  rounds: ['قدّاش من طرح', '9addech men tar7'],
  timer: ['الوقت', 'El wa9t'],
  off: ['بلا وقت', 'Bla wa9t'],
  slow: ['بالعقل', 'Bel 3a9l'],
  fast: ['فيسع', 'Fisa3'],
  start: ['هيّا نبداو', 'Hayya nebdew'],
  needMore: ['لازمكم 3 على الأقلّ', 'Lezemkom 3 3al a9all'],
  waitHost: ['نستنّاو في {name}', 'Nestannew fi {name}'],
  you: ['إنتي', 'Enti'],
  kick: ['نحّي {name}', 'Na77i {name}'],
  leave: ['اخرج', 'O5rej'],
  leaveAsk: ['تحبّ تخرج من الطاولة؟', 'T7ebb to5rej mettawla?'],
  stay: ['لا، نكمّل', 'Le, nkammel'],

  round: ['طرح {n}/{total}', 'Tar7 {n}/{total}'],
  clueTitle: ['دلّهم على البلاصة الملوّنة', 'Dollhom 3al blasa el mlawna'],
  clueHint: ['بلا أرقام، وبلا كلمات السلّم', 'Bla ar9am, w bla klem essollom'],
  cluePlaceholder: ['مثلا: قهوة في سيدي بوسعيد', 'Mathalan: 9ahwa fi Sidi Bou Said'],
  answer: ['جوابك', 'Jwebek'],
  send: ['ابعث', 'Eb3ath'],
  swap: ['بدّل السلّم (مرّة برك)', 'Baddel essollom (marra bark)'],
  edit: ['بدّل جوابك', 'Baddel jwebek'],

  guessOf: ['جواب {name}', 'Jaweb {name}'],
  drag: ['جرّ المؤشّر', 'Jorr el curseur'],
  lock: ['ثبّت', 'Thabbet'],
  review: ['راجع المؤشّرات', 'Raja3 el curseurat'],
  cursor: ['المؤشّر', 'El curseur'],
  waiting: ['نستنّاو في الباقي', 'Nestannew fel be9i'],
  skip: ['كمّلو من غير {names}', 'Kamlou men 8ir {names}'],
  late: ['الطرح بدا. تدخل معاهم في الطرح الجاي.', 'Ettar7 bda. Tod5ol m3ahom fettar7 ejjey.'],

  p4: ['في الصميم!', 'Fessamim!'],
  p3: ['قريب برشا', '9rib barcha'],
  p2: ['قريب', '9rib'],
  p0: ['بعيد', 'B3id'],
  average: ['المعدّل', 'El mo3addel'],
  nobody: ['حتّى حدّ ما حطّ المؤشّر', '7atta 7add ma 7att el curseur'],
  next: ['اللي بعدو', 'Elli ba3dou'],
  toScores: ['شوفو الترتيب', 'Choufou ettartib'],
  ranking: ['الترتيب', 'Ettartib'],
  nextRound: ['الطرح الجاي', 'Ettar7 ejjey'],
  win: ['مبروك {name}!', 'Mabrouk {name}!'],
  and: [' و', ' w '],
  again: ['نعاودو؟', 'N3awdou?'],

  offline: ['طاحت الكونكسيون، نعاودو نربطو', 'Ta7et el connexion, n3awdou norbtou'],
  waking: ['السرفور يفيق من النوم، دقيقة برك', 'Esserveur yfi9 mennoum, d9i9a bark'],
  e_gone: ['الطاولة هاذي ما عادش موجودة', 'Ettawla hethi ma 3adech mawjouda'],
  e_full: ['الطاولة معبّية', 'Ettawla m3abbya'],
  e_name: ['اكتب اسمك', 'Ekteb esmek'],
  e_code: ['الكود فيه 4 حروف', 'El code fih 4 7rouf'],
  e_busy: ['برشا طاولات محلولة توّا، عاود بعد شويّة', 'Barcha tawlet ma7loulin tawa, 3awed ba3d chwaya'],
  e_kicked: ['نحّاوك من الطاولة', 'Na77awek mettawla'],
  e_elsewhere: ['حلّيت الطاولة في بلاصة أخرى', '7allit ettawla fi blasa o5ra'],
};

let lang = 'ar';
try { if (localStorage.getItem('lang') === 'lt') lang = 'lt'; } catch { /* private mode */ }

export const getLang = () => lang;

export function setLang(next) {
  lang = next;
  try { localStorage.setItem('lang', next); } catch { /* private mode */ }
}

/** Keeps an Arabic name in its place inside Latin text, and the reverse. */
export const isolate = (text) => `\u2068${text}\u2069`;

/** Values are isolated unless they already are (a list of names isolates each name). */
export function t(key, vars = {}) {
  const text = STRINGS[key][lang === 'ar' ? 0 : 1];
  return text.replace(/\{(\w+)\}/g, (_, k) => {
    const v = String(vars[k]);
    return v.startsWith('\u2068') ? v : isolate(v);
  });
}
