import { lines, both } from './read.js';

// Questions with an answer that comes to everybody's mind, or nearly. One a line: Arabic | Latin
const FAMILY = `
شنوّة تاكل في نصّ الليل؟ | Chnowwa tekel fi noss ellil?
حاجة ديما في ساك الميمة | 7aja dima fi sac el mima
حاجة تضيع ديما في الدار | 7aja tdhi3 dima feddar
أوّل حاجة تعملها كي تفيق | Awwel 7aja ta3melha ki tfi9
ماكلة ما يرفضها حدّ | Mekla ma yarfodhha 7add
خضرة الصغار ما يحبّوهاش | 5odhra essa8ar ma y7ebbouhech
أحسن ماكلة في رمضان | A7sen mekla fi Ramdhan
حلو العيد اللي يوفى الأوّل | 7lou el 3id elli youfa el louwel
شنوّة تهزّ معاك للبحر؟ | Chnowwa thezz m3ak lel b7ar?
أحسن بلاصة للصيف في تونس | A7sen blasa lessif fi Tounes
حاجة ديما في الثلّاجة | 7aja dima fethallaja
كلمة نقولوها برشا في التلفون | Kelma n9oulouha barcha fettalifoun
هديّة تونسية نهزّوها للخارج | Hdiya tounsiya nhezzouha lel 5arej
غناية ما ثمّاش عرس بلاش بيها | 8neya ma famech 3ers blech biha
شنوّة ننساو ديما كي نقضيو؟ | Chnowwa nensew dima ki na9dhiw?
عذر كي توصل مخّر | 3dher ki toussel m5a55er
حاجة نعملوها فيسع كي يدقّو الضياف | 7aja na3mlouha fisa3 ki ydo99ou edhdhyef
شنوّة تقول الميمة كي تخرج بلا كبّوط؟ | Chnowwa t9oul el mima ki to5rej bla kabbout?
حيوان صغير يخوّف الكبار | 7ayawen s8ir y5awwef el kbar
حاجة صفراء | 7aja safra
حاجة ريحتها بنينة | 7aja ri7etha bnina
خدمة يحلم بيها الصغار | 5edma ya7lmou biha essa8ar
حاجة تتكسّر ديما في الكوجينة | 7aja tetkasser dima fel koujina
شنوّة تحبّ فوق الكسكسي؟ | Chnowwa t7ebb fou9 el kosksi?
أحسن حاجة في الشتاء | A7sen 7aja fechchta
حاجة تقلّق في الطريق | 7aja t9alla9 fettri9
رقم بين 1 و10 | Ra9m bin 1 w 10
غلّة الصيف | 8allet essif
لعبة متاع الحومة | Lo3ba mta3 el 7ouma
حاجة نتعاركو عليها قدّام التلفزة | 7aja net3arkou 3liha 9oddem ettalvza
شنوّة نقولو كي ناخذو تصويرة؟ | Chnowwa n9oulou ki ne5dhou taswira?
بلاد تحبّ تزورها | Bled t7ebb tzourha
حاجة موجودة في كل عرس تونسي | 7aja mawjouda fi kol 3ers tounsi
شنوّة تعمل كي يقصّ الضوء؟ | Chnowwa ta3mel ki y9oss edhdhaw?
حاجة تتشرب سخونة | 7aja tetchreb s5ouna
مادّة صعيبة في المكتب | Medda s3iba fel mekteb
حاجة ما تنقصش من الكسكروت | 7aja ma ton9osch mel kaskrout
حاجة نعملوها كان نهار الأحد | 7aja na3mlouha ken nhar el a7ad
أحسن اسم لقطّوس | A7sen esm l 9attous
حاجة توفى وقت تستحقّها | 7aja toufa wa9t testa79ha
أحسن نهار في الجمعة | A7sen nhar fejjem3a
شنوّة تقول للي يعطس؟ | Chnowwa t9oul lelli ya3tes?
حاجة تتاكل ديما بالهريسة | 7aja tettakel dima bel hrisa
وين تتخبّى التيليكوموند؟ | Win tet5abba ettélécommande?
حاجة معلّقة على الحيط في الصالة | 7aja m3all9a 3al 7it fessala
ماكلة تتطيّب وقت المطر | Mekla tettayyeb wa9t el mtar
حاجة تتباع في البلاج | 7aja tetba3 fel plage
كلمة ما يفهمها كان التونسي | Kelma ma yefhemha ken ettounsi
وعد نعاودوه كل راس عام | Wa3d n3awdouh kol ras 3am
شنوّة تعمل كي ما يجيكش النوم؟ | Chnowwa ta3mel ki ma yjikech ennoum?
حاجة موجودة في دار كل جدّة | 7aja mawjouda fi dar kol jadda
عصير يحبّوه الناس الكل | 3asir y7ebbouh ennes elkoll
حاجة تدور | 7aja tdour
حاجة تتقصّ | 7aja tet9ass
سلسلة تونسية ما تتنساش | Silsla tounsiya ma tetnsech
حاجة لونها أخضر في الكوجينة | 7aja lounha a5dhar fel koujina
حاجة نحكيو عليها كي ما نلقاوش شنوّة نقولو | 7aja na7kiw 3liha ki ma nel9awch chnowwa n9oulou
حاجة ما يحبّ حدّ يغسلها | 7aja ma y7ebb 7add ya8selha
أوّل حاجة تشريها كي تربح مليون | Awwel 7aja techriha ki terba7 melyoun
صوت يفيّق الحومة الكل | Sout yfaye9 el 7ouma elkoll
حاجة تتقسم على زوز | 7aja tet9sem 3la zouz
حاجة تسخّن القلب | 7aja tsa55en el 9alb
`;
// Only when the host picks the level of friends.
const FRIENDS = `
عذر باش ما تمشيش للخدمة | 3dher bech ma temchich lel 5edma
أوّل ميساج كي تحبّ تتعرّف | Awwel message ki t7ebb tet3arraf
كذبة نقولوها للوالدين | Kethba n9oulouha lel weldin
وين تمشي في أوّل ديت؟ | Win temchi fi awwel date?
حاجة تفسّد ديت | 7aja tfassed date
حاجة تخبّيها كي يدقّو والديك | 7aja t5abbiha ki ydo99ou weldik
شنوّة تعمل كي تشوف الإكس في الطريق؟ | Chnowwa ta3mel ki tchouf el ex fettri9?
كلمة يقولها العرف كل نهار | Kelma y9oulha el 3orf kol nhar
وين تمشي الفلوس نهار الشهرية؟ | Win temchi el flous nhar echchahriya?
حاجة نعملوها مع الثلاثة متاع الصباح | 7aja na3mlouha m3a ethletha mta3 essbe7
أوّل حاجة تشوفها في بروفيل جديد | Awwel 7aja tchoufha fi profil jdid
سؤال العايلة اللي يقلّق | Sou2el el 3ayla elli y9alla9
حاجة نندمو عليها من غدوة | 7aja nendmou 3liha men 8odwa
شنوّة تعمل كي يكتبلك العرف نهار الأحد؟ | Chnowwa ta3mel ki yektoblek el 3orf nhar el a7ad?
حاجة نتعاركو عليها في دار الكراء | 7aja net3arkou 3liha fi dar el kre
أكبر كذبة في السيفي | Akbar kethba fel CV
شنوّة تعمل كي ما يجاوبوكش على الميساج؟ | Chnowwa ta3mel ki ma yjawboukech 3al message?
حاجة في تلفونك ما توريهاش للوالدين | 7aja fi talifounek ma twarrihech lel weldin
`;

export const ASKED = [
  ...lines(FAMILY).map((x) => ({ w: both(x) })),
  ...lines(FRIENDS).map((x) => ({ w: both(x), friends: true })),
];
