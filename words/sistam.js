// شنوّة السيستام؟: the secret rules that every answer follows, in four families, so that the wrong
// choices look like the right one. One a line: the rule, then how somebody who follows it answers
// "what did you eat today?". Arabic | Latin | example | its Latin. * after the first: for four people at least.
import { lines, both } from './read.js';

const family = (kind, text) => lines(text).map(([ar, lt, exAr, exLt]) => ({
  w: { ar: ar.replace('*', '').trim(), lt }, ex: { ar: exAr, lt: exLt }, kind, ...(ar.includes('*') ? { crowd: true } : {}),
}));

export const SYSTEMS = [
  ...family('word', `
كل جواب يبدا بحرف «ت» | Kol jaweb yabda b 7arf «T» | تونة وحارّة | Touna w 7arra
كل جواب يبدا بحرف «م» | Kol jaweb yabda b 7arf «M» | مقرونة | Ma9rouna
كل جواب يبدا بحرف «ب» | Kol jaweb yabda b 7arf «B» | بريكة | Brika
كل جواب يبدا بـ«بصراحة» | Kol jaweb yabda b «bsara7a» | بصراحة، كسكسي | Bsara7a, kosksi
كل جواب يبدا بـ«لا» | Kol jaweb yabda b «la» | لا، كسكسي | La, kosksi
كل جواب يبدا بآخر كلمة في السؤال | Kol jaweb yabda b e5er kelma fessou2el | اليوم؟ كسكسي | Lyoum? Kosksi
كل جواب يوفى بـ«والله» | Kol jaweb youfa b «wallah» | كسكسي، والله | Kosksi, wallah
كل جواب يوفى بسؤال | Kol jaweb youfa b sou2el | كسكسي. وإنتي؟ | Kosksi. W enti?
كل جواب بكلمة وحدة | Kol jaweb b kelma wa7da | كسكسي | Kosksi
كل جواب بزوز كلمات بالضبط | Kol jaweb b zouz kelmet bedhdhabt | كسكسي بنين | Kosksi bnin
كل جواب بخمسة كلمات بالضبط | Kol jaweb b 5amsa kelmet bedhdhabt | كليت صحن كسكسي عند جدّتي | Klit s7an kosksi 3and jaddti
كل جواب فيه رقم | Kol jaweb fih ra9m | 3 بريكات | 3 brikat
كل جواب فيه لون | Kol jaweb fih loun | مرقة حمراء | Mar9a 7amra
كل جواب فيه حيوان | Kol jaweb fih 7ayawen | كليت كيما الصيد | Klit kima essid
كل جواب فيه مدينة ولّا بلاد | Kol jaweb fih mdina walla bled | مقرونة كيما متاع سوسة | Ma9rouna kima mta3 Soussa
كل جواب فيه كلمة بالفرنساوي | Kol jaweb fih kelma bel fransawi | كسكسي، بيان سور | Kosksi, bien sûr
كل جواب فيه إسم واحد من الحاضرين | Kol jaweb fih esm wa7ed mel 7adhrin | كسكسي، كيما متاع علي | Kosksi, kima mta3 3li
كل جواب فيه حاجة من الكوجينة | Kol jaweb fih 7aja mel koujina | كسكسي بالمغرفة | Kosksi bel mo8refa
كل جواب يتعاود مرّتين | Kol jaweb yet3awed martin | كسكسي! كسكسي! | Kosksi! Kosksi!
آخر كلمة تتعاود كيما الصدى | E5er kelma tet3awed kima essda | كليت كسكسي، كسكسي، كسكسي | Klit kosksi, kosksi, kosksi
`),
  ...family('about', `
كل جواب كذب | Kol jaweb kethb | كليت كركدن مشوي | Klit karkadan mechwi
جاوبو بالعكس: الإيه لا، واللا إيه | Jawbou bel 3aks: el ih la, wella ih | ما كليت شي (وهو شبعان) | Ma klit chay (w houwa chab3an)
جاوبو على السؤال اللي قبلو | Jawbou 3a ssou2el elli 9ablou | نحبّ نسافر لجربة | N7ebb nsefer l Jerba
كل واحد يجاوب في بلاصة اللي على يمينو * | Kol wa7ed yjaweb fi blaset elli 3la yminou | اللي كلاه جارك اليمين | Elli kleh jarek limin
كل واحد يجاوب في بلاصة اللي على يسارو * | Kol wa7ed yjaweb fi blaset elli 3la ysarou | اللي كلاه جارك اليسار | Elli kleh jarek lisar
جاوبو في بلاصة المفتّش، كأنّكم هو | Jawbou fi blaset el mofattech, k2ennkom houwa | اللي كلاه المفتّش | Elli kleh el mofattech
كل واحد يعاود جواب اللي قبلو * | Kol wa7ed y3awed jaweb elli 9ablou | الجواب اللي سمعتو توّا | Ejjaweb elli sma3tou tawa
كبّرو كل حاجة 10 مرّات | Kabbrou kol 7aja 10 marrat | كليت 10 صحون كسكسي | Klit 10 s7oun kosksi
احكيو على رواحكم كأنّكم واحد آخر | E7kiw 3la rwa7kom k2ennkom wa7ed e5er | هذاكا كلا كسكسي | Hadheka kle kosksi
اشكيو من حاجة في كل جواب | Echkiw men 7aja fi kol jaweb | كسكسي، أما مالح برشا | Kosksi, ama mele7 barcha
اشكرو المفتّش في كل جواب | Echkrou el mofattech fi kol jaweb | كسكسي. سؤالك تحفة! | Kosksi. Sou2lek to7fa!
كل جواب على الماكلة، مهما كان السؤال | Kol jaweb 3al mekla, mahma ken essou2el | كسكسي، ومن بعد مقروض | Kosksi, w men ba3d ma9roudh
كل جواب على الكورة، مهما كان السؤال | Kol jaweb 3al koura, mahma ken essou2el | كليت بينالتي | Klit penalty
كل جواب على الطقس، مهما كان السؤال | Kol jaweb 3a tta9s, mahma ken essou2el | في السخانة هاذي؟ ثلج | Fi ess5ana hethi? Thelj
كل جواب فيه نصيحة | Kol jaweb fih nsi7a | كسكسي. كول بالعقل! | Kosksi. Koul bel 3a9l!
كل جواب فيه سوم | Kol jaweb fih soum | كسكسي بـ8 دينارات | Kosksi b 8 dinarat
احكيو كأنّها صارت البارح | E7kiw k2ennha saret elbera7 | البارح كليت كسكسي | Elbera7 klit kosksi
`),
  ...family('act', `
امسّو خشمكم قبل ما تجاوبو | Emssou 5chemkom 9bal ma tjawbou | (يد على الخشم) كسكسي | (Yedd 3al 5chem) Kosksi
حكّو راسكم قبل ما تجاوبو | 7okkou raskom 9bal ma tjawbou | (يحكّ راسو) كسكسي | (Y7okk rasou) Kosksi
اغزرو للسقف كي تجاوبو | E8zrou lessa9f ki tjawbou | (عينين للسقف) كسكسي | (3inin lessa9f) Kosksi
غمّضو عينيكم كي تجاوبو | 8ammdhou 3inikom ki tjawbou | (عينين مغمّضين) كسكسي | (3inin m8ammdhin) Kosksi
اضحكو قبل كل جواب | Edh7kou 9bal kol jaweb | هههه! كسكسي | Hahaha! Kosksi
صفّقو مرّة كي توفاو | Saff9ou marra ki toufew | كسكسي (تصفيقة) | Kosksi (tasfi9a)
جاوبو بالعقل، كيما الفكرون | Jawbou bel 3a9l, kima el fakroun | كس، كسي، بالعقل | Kos, ksi, bel 3a9l
جاوبو فيسع فيسع، بلا نفس | Jawbou fisa3 fisa3, bla nfas | كسكسيبالحوتبنين | Kosksibel7outbnin
جاوبو بالوشوشة | Jawbou bel wachwcha | (بالشويّة) كسكسي | (Bechchwaya) Kosksi
جاوبو بالعالي، كأنّو في راس الجبل | Jawbou bel 3ali, k2ennou fi ras ejjbal | كسكسي!!! | KOSKSI!!!
غنّيو كل جواب | 8anniw kol jaweb | كسكسي، يا ليلي يا عيني | Kosksi, ya lili ya 3ini
قولو «امممم» قبل كل جواب | 9oulou «emmmm» 9bal kol jaweb | امممم، كسكسي | Emmmm, kosksi
تنهّدو قبل كل جواب | Tnahhdou 9bal kol jaweb | آآآه، كسكسي | Aaaah, kosksi
حرّكو يدّيكم برشا كي تجاوبو | 7arrkou yeddikom barcha ki tjawbou | (يدّيه طايرين) كسكسي | (Yeddih tayrin) Kosksi
وريو الصبع لحاجة في كل جواب | Warriw essba3 l 7aja fi kol jaweb | (صبعو للباب) كسكسي | (Sob3ou lel beb) Kosksi
`),
  ...family('as', `
جاوبو كأنّكم في عمر 5 سنين | Jawbou k2ennkom fi 3mor 5 snin | ما نحبّش الكسكسي! | Ma n7ebbech el kosksi!
جاوبو كيما جدّتي | Jawbou kima jaddti | كسكسي يا كبدي. كليت إنتي؟ | Kosksi ya kebdi. Klit enti?
جاوبو كأنّكم تبيعو في السوق | Jawbou k2ennkom tbi3ou fessou9 | كسكسي سخون! قرّب، قرّب! | Kosksi s5oun! 9arreb, 9arreb!
جاوبو كأنّكم تعلّقو على ماتش | Jawbou k2ennkom t3all9ou 3la match | ويهزّ المغرفة، ويسجّل! | W yhezz el mo8refa, w ysajjel!
جاوبو كأنّكم في الأخبار | Jawbou k2ennkom fel a5bar | خبر عاجل: كليت كسكسي | 5abar 3ajel: klit kosksi
جاوبو كأنّكم روبو | Jawbou k2ennkom robot | كسكسي. تمّ. بيب | Kosksi. Tamma. Bip
جاوبو كأنّكم سلطان | Jawbou k2ennkom soltan | جابولي كسكسي، وما عجبنيش | Jabouli kosksi, w ma 3jabnich
جاوبو كأنّكم خايفين | Jawbou k2ennkom 5ayfin | كـ، كـ، كسكسي | K, k, kosksi
جاوبو كأنّكم نايمين | Jawbou k2ennkom neymin | كسكسي، خخخ | Kosksi, zzz
جاوبو كأنّكم في فيلم حزين | Jawbou k2ennkom fi film 7zin | كسكسي. ووحدي! | Kosksi. W wa7di!
جاوبو كأنّكم وخّرتو على الترينو | Jawbou k2ennkom wa55artou 3a ttrino | كسكسي هيّا بالسلامة! | Kosksi hayya besslema!
جاوبو كأنّكم قطاطس | Jawbou k2ennkom 9tates | ميّاو! حوت | Mew! 7out
جاوبو كأنّكم أستاذ يفسّر | Jawbou k2ennkom osteth yfasser | أوّلا، الكسكسي. ثانيا، الماء | Awwalan, el kosksi. Theniyan, el me
جاوبو كأنّكم طبيب | Jawbou k2ennkom tbib | كسكسي، 3 مرّات في النهار | Kosksi, 3 marrat fennhar
جاوبو كأنّكم في فيلم جواسيس | Jawbou k2ennkom fi film jawesis | ما قلتلك شي، أما كسكسي | Ma 9oltlek chay, ama kosksi
جاوبو كأنّو المفتّش نجم كبير | Jawbou k2ennou el mofattech nejm kbir | كسكسي! ننجّم ناخو تصويرة؟ | Kosksi! Nnajjem ne5ou taswira?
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
