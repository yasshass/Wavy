// شنوّة السيستام؟: the secret rules that every answer follows, in four families. A good one is not
// heard at the first answer: the seeker has to compare several, or to look at who is silent. One a
// line: the rule, then how somebody who follows it answers "what did you eat today?".
// Arabic | Latin | example | its Latin. * after the first: for four people at least.
import { lines, both } from './read.js';

const family = (text) => lines(text).map(([ar, lt, exAr, exLt]) => ({
  w: { ar: ar.replace('*', '').trim(), lt }, ex: { ar: exAr, lt: exLt }, ...(ar.includes('*') ? { crowd: true } : {}),
}));

export const SYSTEMS = [
  // The words themselves.
  ...family(`
كل واحد يبدا جوابو بأوّل حرف في إسمو | Kol wa7ed yabda jwebou b awwel 7arf fi esmou | (سلمى) سلاطة | (Salma) Slata
كل جواب يبدا بآخر حرف في الجواب اللي قبلو | Kol jaweb yabda b e5er 7arf fel jaweb elli 9ablou | (بعد «في الدار») رمّان | (Ba3d «fi eddar») Rommen
كل جواب يبدا بحرف «م» | Kol jaweb yabda b 7arf «M» | مقرونة | Ma9rouna
كل جواب يبدا بحرف «ت» | Kol jaweb yabda b 7arf «T» | تونة وحارّة | Touna w 7arra
كل جواب فيه كلمة وعكسها | Kol jaweb fih kelma w 3aksha | كليت فيسع، وشبعت بالعقل | Klit fisa3, w chba3t bel 3a9l
كل جواب يقفّي مع آخر كلمة في السؤال | Kol jaweb y9affi m3a e5er kelma fessou2el | كليت الثوم | Klit ethoum
كل جواب فيه كلمة أكثر مالجواب اللي قبلو | Kol jaweb fih kelma akther mel jaweb elli 9ablou | كسكسي. ومن بعد: كسكسي سخون | Kosksi. W men ba3d: kosksi s5oun
كل جواب بثلاثة كلمات بالضبط | Kol jaweb b thletha kelmet bedhdhabt | كليت كسكسي بنين | Klit kosksi bnin
كل جواب بخمسة كلمات بالضبط | Kol jaweb b 5amsa kelmet bedhdhabt | كليت صحن كسكسي عند جدّتي | Klit s7an kosksi 3and jaddti
كل جواب يعاود كلمة من السؤال | Kol jaweb y3awed kelma messou2el | اليوم، كسكسي | Lyoum, kosksi
كل جواب فيه «أما» | Kol jaweb fih «ama» | كسكسي، أما بارد | Kosksi, ama bared
كل جواب فيه رقم | Kol jaweb fih ra9m | 3 بريكات | 3 brikat
كل جواب فيه لون | Kol jaweb fih loun | مرقة حمراء | Mar9a 7amra
كل جواب فيه حيوان | Kol jaweb fih 7ayawen | كليت كيما الصيد | Klit kima essid
كل جواب فيه مدينة ولّا بلاد | Kol jaweb fih mdina walla bled | مقرونة كيما متاع سوسة | Ma9rouna kima mta3 Soussa
كل جواب فيه حاجة تتلبس | Kol jaweb fih 7aja tetlbes | كسكسي، وطاح على سروالي | Kosksi, w ta7 3la serweli
كل جواب فيه بلاصة في البدن | Kol jaweb fih blasa fel bden | كسكسي ملّى كرشي | Kosksi malla kerchi
كل جواب فيه واحد مالعايلة | Kol jaweb fih wa7ed mel 3ayla | كسكسي متاع خالتي | Kosksi mta3 5alti
كل جواب فيه إسم واحد من الحاضرين | Kol jaweb fih esm wa7ed mel 7adhrin | كسكسي، كيما متاع سلمى | Kosksi, kima mta3 Salma
كل جواب فيه حاجة مدوّرة | Kol jaweb fih 7aja mdawwra | بيتزا كبيرة | Pizza kbira
كل جواب فيه حاجة تطير | Kol jaweb fih 7aja ttir | كسكسي، والناموس كلاني أنا | Kosksi, wennamous kleni ena
كل جواب فيه حاجة من الكوجينة | Kol jaweb fih 7aja mel koujina | كسكسي بالمغرفة | Kosksi bel mo8refa
كل جواب فيه وقت ولّا نهار | Kol jaweb fih wa9t walla nhar | كسكسي، نصّ النهار | Kosksi, noss ennhar
كل جواب فيه خدمة | Kol jaweb fih 5edma | كسكسي، كيما متاع الطبّاخ | Kosksi, kima mta3 ettabba5
كل جواب فيه سوم | Kol jaweb fih soum | كسكسي بـ8 دينارات | Kosksi b 8 dinarat
كل جواب فيه كلمة بالفرنساوي | Kol jaweb fih kelma bel fransawi | كسكسي، بيان سور | Kosksi, bien sûr
كل جواب فيه كلمة من غناية | Kol jaweb fih kelma men 8neya | كسكسي، تحت الياسمينة في الليل | Kosksi, ta7t el yasmina fellil
كل جواب هو سؤال | Kol jaweb houwa sou2el | علاش، ما شمّيتش ريحة الكسكسي؟ | 3lech, ma chammitech ri7et el kosksi?
حدّ ما يقول «إيه» ولّا «لا» | 7add ma y9oul «ih» walla «la» | كسكسي، بالطبيعة | Kosksi, bettabi3a
`),
  // What the answers say.
  ...family(`
جواب كذبة وجواب صحيح، بالدور | Jaweb kethba w jaweb s7i7, beddour | كليت كركدن مشوي | Klit karkadan mechwi
اللي لابس حاجة كحلة يكذب، والبقية لا | Elli lebes 7aja ka7la yekdheb, wel be9ya la | كليت كركدن مشوي | Klit karkadan mechwi
جاوبو على السؤال اللي قبلو | Jawbou 3a ssou2el elli 9ablou | نحبّ نسافر لجربة | N7ebb nsefer l Jerba
كل واحد يجاوب في بلاصة اللي على يمينو * | Kol wa7ed yjaweb fi blaset elli 3la yminou | اللي كلاه جارك اليمين | Elli kleh jarek limin
كل واحد يجاوب في بلاصة اللي على يسارو * | Kol wa7ed yjaweb fi blaset elli 3la ysarou | اللي كلاه جارك اليسار | Elli kleh jarek lisar
كلّكم تجاوبو في بلاصة أصغر واحد فيكم * | Kolkom tjawbou fi blaset as8er wa7ed fikom | اللي كلاه أصغر واحد | Elli kleh as8er wa7ed
كل واحد يجاوب في بلاصة آخر واحد جاوب * | Kol wa7ed yjaweb fi blaset e5er wa7ed jaweb | اللي كلاه اللي جاوب قبلك | Elli kleh elli jaweb 9ablek
كل جواب هو العكس متاع الجواب اللي قبلو * | Kol jaweb houwa el 3aks mta3 el jaweb elli 9ablou | (بعد «نحبّ الحارّ») كليت حاجة حلوة | (Ba3d «n7ebb el 7arr») Klit 7aja 7elwa
جاوبو في بلاصة المفتّش، كأنّكم هو | Jawbou fi blaset el mofattech, k2ennkom houwa | اللي كلاه المفتّش | Elli kleh el mofattech
جاوبو كأنّو السؤال على القطّوس متاعكم | Jawbou k2ennou essou2el 3al 9attous mta3kom | راس حوت، ومن بعد رقد | Ras 7out, w men ba3d r9ad
جاوبو كأنّو السؤال على كرهبتكم | Jawbou k2ennou essou2el 3la karhbetkom | مازوط، كيف العادة | Mazout, kif el 3ada
كبّرو كل حاجة 10 مرّات | Kabbrou kol 7aja 10 marrat | كليت 10 صحون كسكسي | Klit 10 s7oun kosksi
صغّرو كل حاجة | Sa88rou kol 7aja | كليت حبّة كسكسي | Klit 7abbet kosksi
احكيو على رواحكم كأنّكم واحد آخر | E7kiw 3la rwa7kom k2ennkom wa7ed e5er | هذاكا كلا كسكسي | Hadheka kle kosksi
قولو «أحنا»، وما تقولوش «أنا» | 9oulou «a7na», w ma t9oulouch «ena» | كلينا كسكسي | Klina kosksi
احكيو كأنّها صارت البارح | E7kiw k2ennha saret elbera7 | البارح كليت كسكسي | Elbera7 klit kosksi
احكيو كأنّها باش تصير غدوة | E7kiw k2ennha bech tsir 8odwa | غدوة باش ناكل كسكسي | 8odwa bech nekel kosksi
احكيو كأنّها حلمة | E7kiw k2ennha 7elma | كليت كسكسي، وطار الصحن | Klit kosksi, w tar essa7an
اشكيو من حاجة في كل جواب | Echkiw men 7aja fi kol jaweb | كسكسي، أما مالح برشا | Kosksi, ama mele7 barcha
اشكرو المفتّش في كل جواب | Echkrou el mofattech fi kol jaweb | كسكسي. سؤالك تحفة! | Kosksi. Sou2lek to7fa!
عيّطو للمفتّش بإسم آخر في كل جواب | 3ayytou lel mofattech b esm e5er fi kol jaweb | كسكسي، يا منجي | Kosksi, ya Mongi
كل جواب فيه نصيحة | Kol jaweb fih nsi7a | كسكسي. كول بالعقل! | Kosksi. Koul bel 3a9l!
كل جواب فيه عذر | Kol jaweb fih 3odhr | كسكسي، على خاطر الحانوت مسكّر | Kosksi, 3la 5ater el 7anout msakker
كل جواب هو اعتراف | Kol jaweb houwa e3tiraf | كسكسي، وكليت متاع خويا زادا | Kosksi, w klit mta3 5ouya zeda
في كل جواب، حاجة ضاعتلكم | Fi kol jaweb, 7aja dha3etelkom | كسكسي، أما وين المغرفة؟ | Kosksi, ama win el mo8refa?
كل شي عندكم هو الأحسن في الدنيا | Kol chay 3andkom houwa el a7sen feddenya | أحسن كسكسي في الدنيا! | A7sen kosksi feddenya!
كل جواب على الماكلة، مهما كان السؤال | Kol jaweb 3al mekla, mahma ken essou2el | كسكسي، ومن بعد مقروض | Kosksi, w men ba3d ma9roudh
`),
  // The bodies: look at the others too, not only at whoever speaks.
  ...family(`
كي واحد يجاوب، اللي على يسارو يمسّ خشمو * | Ki wa7ed yjaweb, elli 3la ysarou ymess 5achmou | كسكسي (والجار يمسّ خشمو) | Kosksi (wejjar ymess 5achmou)
كي واحد يجاوب، اللي على يمينو يقول بالراس: إيه * | Ki wa7ed yjaweb, elli 3la yminou y9oul berras: ih | كسكسي (والجار: إيه) | Kosksi (wejjar: ih)
كي واحد يجاوب، البقية الكل يغزرو للسقف * | Ki wa7ed yjaweb, el be9ya elkoll yo8zrou lessa9f | كسكسي (والبقية للسقف) | Kosksi (wel be9ya lessa9f)
كي واحد يجاوب، البقية الكل يضمّو يدّيهم * | Ki wa7ed yjaweb, el be9ya elkoll ydhommou yeddihom | كسكسي (والبقية يدّيهم مضمومين) | Kosksi (wel be9ya yeddihom madhmoumin)
ما يجاوبش اللي سألوه: يجاوب اللي على يمينو * | Ma yjawebch elli sa2louh: yjaweb elli 3la yminou | (الجار) كسكسي | (Ejjar) Kosksi
عدّو في قلوبكم حتّى لـ3 قبل ما تجاوبو | 3oddou fi 9loubkom 7atta l 3 9bal ma tjawbou | (سكتة) كسكسي | (Sakta) Kosksi
اغزرو لجاركم قبل ما تجاوبو | O8zrou l jarkom 9bal ma tjawbou | (عينين للجار) كسكسي | (3inin lejjar) Kosksi
مسّو حاجة قبل كل جواب | Messou 7aja 9bal kol jaweb | (يد على الطاولة) كسكسي | (Yedd 3attawla) Kosksi
خبّيو يدّ وحدة كي تجاوبو | 5abbiw yedd wa7da ki tjawbou | (يد ورا الضهر) كسكسي | (Yedd wra edhdhhar) Kosksi
ما تغزروش في عينين المفتّش | Ma to8zrouch fi 3inin el mofattech | (عينين لوطة) كسكسي | (3inin louta) Kosksi
بدّلو القعدة كي توفاو | Baddlou el 9a3da ki toufew | كسكسي (ونبدّل القعدة) | Kosksi (w nbaddel el 9a3da)
جواب بالشويّة، وجواب بالعالي، بالدور | Jaweb bechchwaya, w jaweb bel 3ali, beddour | كسكسي! | KOSKSI!
`),
  // Somebody else, somewhere else.
  ...family(`
جاوبو كأنّكم في عمر 5 سنين | Jawbou k2ennkom fi 3mor 5 snin | ما نحبّش الكسكسي! | Ma n7ebbech el kosksi!
جاوبو كيما جدّتي | Jawbou kima jaddti | كسكسي يا كبدي. كليت إنتي؟ | Kosksi ya kebdi. Klit enti?
جاوبو كأنّكم سلطان | Jawbou k2ennkom soltan | جابولي كسكسي، وما عجبنيش | Jabouli kosksi, w ma 3jabnich
جاوبو كأنّكم أغنى ناس في الدنيا | Jawbou k2ennkom a8na nes feddenya | شريت مطعم، وكليت كسكسي | Chrit mat3am, w klit kosksi
جاوبو كأنّكم وخّرتو على الترينو | Jawbou k2ennkom wa55artou 3a ttrino | كسكسي هيّا بالسلامة! | Kosksi hayya besslema!
جاوبو كأنّكم أستاذ يفسّر | Jawbou k2ennkom osteth yfasser | أوّلا، الكسكسي. ثانيا، الماء | Awwalan, el kosksi. Theniyan, el me
جاوبو كأنّكم طبيب | Jawbou k2ennkom tbib | كسكسي، 3 مرّات في النهار | Kosksi, 3 marrat fennhar
جاوبو كأنّكم تبيعو كل حاجة | Jawbou k2ennkom tbi3ou kol 7aja | كسكسي، ونعمللك سوم | Kosksi, w na3mellek soum
جاوبو كأنّكم سيّاح في تونس | Jawbou k2ennkom soyye7 fi Tounes | كسكسي، وصوّرتو! | Kosksi, w sawwartou!
جاوبو كأنّكم عايشين في وقت الجدود | Jawbou k2ennkom 3aychin fi wa9t ejjdoud | كسكسي، على ضوّ الشمعة | Kosksi, 3la dhaw echcham3a
جاوبو كأنّكم ساكنين في القمرة | Jawbou k2ennkom seknin fel 9amra | كسكسي، أما طار من الصحن | Kosksi, ama tar messa7an
جاوبو كأنّكم في وسط الصحراء | Jawbou k2ennkom fi west essa7ra | كسكسي. وين الماء؟ | Kosksi. Win el me?
جاوبو كأنّكم في وسط الثلج | Jawbou k2ennkom fi west ethelj | كسكسي سخون، باش ندفى | Kosksi s5oun, bech nedfa
جاوبو كأنّكم حوت في البحر | Jawbou k2ennkom 7out fel b7ar | شويّة حشيش، وهربت من شبكة | Chwayet 7chich, w hrabt men chabka
جاوبو كأنّكم صغار قدّ النملة | Jawbou k2ennkom s8ar 9add ennamla | حبّة كسكسي، كفّاتني جمعة | 7abbet kosksi, kaffetni jom3a
جاوبو كأنّكم أشباح | Jawbou k2ennkom achba7 | كسكسي، أما تعدّى منّي | Kosksi, ama t3adda menni
جاوبو كأنّكم في مسلسل تركي | Jawbou k2ennkom fi mosalsel torki | كسكسي. وهو ما يعرفش! | Kosksi. W houwa ma ya3refch!
جاوبو كأنّكم جواسيس | Jawbou k2ennkom jawesis | ما قلتلك شي، أما كسكسي | Ma 9oltlek chay, ama kosksi
جاوبو كأنّكم مخبّين حاجة على المفتّش | Jawbou k2ennkom m5abbin 7aja 3al mofattech | كسكسي. علاش تسأل؟ | Kosksi. 3lech tes2el?
جاوبو كأنّكم جيعانين برشا | Jawbou k2ennkom ji3anin barcha | كسكسي، وما شبعتش | Kosksi, w ma chba3tech
جاوبو كأنّكم ما رقدتوش جمعة | Jawbou k2ennkom ma r9adtouch jom3a | كسكسي ولّا... نسيت | Kosksi walla... nsit
جاوبو كأنّو المفتّش نجم كبير | Jawbou k2ennou el mofattech nejm kbir | كسكسي! ننجّم ناخو تصويرة؟ | Kosksi! Nnajjem ne5ou taswira?
جاوبو كأنّو المفتّش هو المدير متاعكم | Jawbou k2ennou el mofattech houwa el moudir mta3kom | كسكسي، ورجعت نخدم فيسع | Kosksi, w rja3t ne5dem fisa3
جاوبو كأنّو المفتّش عمرو 3 سنين | Jawbou k2ennou el mofattech 3omrou 3 snin | همّ همّ! كسكسي يا كتكوت | Hamm hamm! Kosksi ya katkout
`),
];

/** What to ask when nothing comes to mind. */
export const QUESTIONS = lines(`
شنوّة كليت اليوم؟ | Chnowwa klit lyoum?
وين تحبّ تسافر؟ | Win t7ebb tsefer?
شنوّة عملت البارح؟ | Chnowwa 3malt elbera7?
وقتاش تقوم من النوم؟ | Wa9tech t9oum men ennoum?
شنوّة أحسن فيلم؟ | Chnowwa a7sen film?
تحبّ الشتاء ولّا الصيف؟ | T7ebb echchte walla essif?
كيفاش جيت اليوم؟ | Kifech jit lyoum?
شنوّة في مكتوبك توّا؟ | Chnowwa fi maktoubek tawa?
شكون آخر واحد كلّمك؟ | Chkoun e5er wa7ed kallmek?
شنوّة تعمل نهار الأحد؟ | Chnowwa ta3mel nhar el a7ad?
شنوّة تخاف منّو؟ | Chnowwa t5af mennou?
قدّاش من قهوة شربت؟ | 9addech men 9ahwa chrobt?
شنوّة أغلى حاجة شريتها؟ | Chnowwa a8la 7aja chritha?
تعرف تعوم؟ | Ta3ref t3oum?
شنوّة لون فرشك؟ | Chnowwa loun farchek?
شنوّة تحبّ تكون كي تكبر؟ | Chnowwa t7ebb tkoun ki tekber?
وين ضيّعت مفاتيحك؟ | Win dhayya3t mfeti7ek?
شنوّة رايك في الجيران؟ | Chnowwa rayek fejjiran?
شنوّة في الفريجيدار؟ | Chnowwa fel frijidar?
شنوّة أحسن غناية؟ | Chnowwa a7sen 8neya?
كيفاش الطقس غدوة؟ | Kifech etta9s 8odwa?
شنوّة تعمل بمليون؟ | Chnowwa ta3mel b malyoun?
شنوّة حلمت البارح؟ | Chnowwa 7lomt elbera7?
وين كنت نهار السبت؟ | Win kont nhar essebt?
تغسل الماعون في الدار؟ | Ta8sel el me3oun fi eddar?
شنوّة تشمّ توّا؟ | Chnowwa tchemm tawa?
شكون يطيّب خير في العايلة؟ | Chkoun ytaybeb 5ir fel 3ayla?
شنوّة آخر حاجة ضحّكتك؟ | Chnowwa e5er 7aja dha77ktek?
قدّاش من ساعة رقدت؟ | 9addech men se3a r9adt?
شنوّة تهزّ معاك للبحر؟ | Chnowwa thezz m3ak lel b7ar?
تحبّ القطاطس ولّا الكلاب؟ | T7ebb el 9tates walla el kleb?
شنوّة أوّل حاجة تعملها الصباح؟ | Chnowwa awwel 7aja ta3melha essbe7?
شنوّة تعمل كي الويفي يقصّ؟ | Chnowwa ta3mel ki el wifi y9oss?
شنوّة تحبّ تتعلّم؟ | Chnowwa t7ebb tet3allem?
وين تخبّي الحلو؟ | Win t5abbi el 7lou?
شنوّة تلبس لعرس؟ | Chnowwa telbes l 3ers?
شنوّة أبعد بلاصة مشيتلها؟ | Chnowwa ab3ed blasa mchitelha?
شنوّة تقول كي تغضب؟ | Chnowwa t9oul ki te8dheb?
شنوّة تعمل بعد اللعبة هاذي؟ | Chnowwa ta3mel ba3d el lo3ba hethi?
شنوّة ناقصك في الدنيا؟ | Chnowwa ne9sek feddenya?
`).map((line) => both(line));
