import { lines, both } from './read.js';

// Ideas for those who think that nothing ever happened to them. One a line: Arabic | Latin
const FAMILY = `
حاجة كليتها | 7aja klitha
بلاصة مشيتلها | Blasa mchitelha
حيوان لقيتو قدّامك | 7ayawen l9itou 9oddemek
واحد مشهور قابلتو | Wa7ed mach-hour 9abeltou
حاجة تكسّرت بين يديك | 7aja tkassret bin yeddik
مسابقة ربحتها | Mosab9a rba7tha
حاجة ضيّعتها | 7aja dhayya3tha
حاجة صارتلك في المكتب | 7aja saretlek fel mekteb
خدمة خدمتها | 5edma 5demtha
حاجة تعرف تعملها | 7aja ta3ref ta3melha
مرّة نسيت فيها حاجة كبيرة | Marra nsit fiha 7aja kbira
حاجة صارتلك في السفر | 7aja saretlek fessafar
مرّة خفت فيها برشا | Marra 5oft fiha barcha
حاجة جمّعت منها برشا | 7aja jamma3t menha barcha
حاجة عملتها في عرس | 7aja 3maltha fi 3ers
وين رقدت مرّة | Win r9adt marra
حاجة تخوّفك | 7aja t5awwfek
حاجة شريتها بالغالي | 7aja chritha bel 8ali
أطول حاجة عملتها بلا ما توقف | Atwal 7aja 3maltha bla ma to9ef
حاجة قالهالك ولد صغير | 7aja 9alhalek wled s8ir
مرّة غلطت في باب ولّا في كرهبة | Marra 8let fi beb walla fi karhba
لغة ولّا آلة تعلّمتها | Lo8a walla ela t3allemtha
حاجة ما ذقتهاش عمرك | 7aja ma dho9thech 3omrek
سرّ متاع طفولتك | Serr mta3 toufoultek
حاجة لقيتها في الطريق | 7aja l9itha fettri9
مرّة وصلت مخّر برشا | Marra wselt m5a55er barcha
حاجة طيّبتها وتحرقت | 7aja tayyebtha w t7er9et
رقم تعرفو بالقلب | Ra9m ta3rfou bel 9alb
حاجة عندك منها واحدة برك في الدنيا | 7aja 3andek menha wa7da bark feddenya
مرّة طلعت فيها في التلفزة ولّا في الجورنال | Marra tla3t fiha fettalvza walla fejjournal
رياضة لعبتها | Riyadha l3abtha
مغامرة في البحر | Mo8amra fel b7ar
مرّة لبست حاجة غريبة | Marra lbest 7aja 8riba
اسم حيوان كان عندك | Esm 7ayawen ken 3andek
حاجة خلّات العايلة الكل تضحك | 7aja 5allet el 3ayla elkoll tedh7ek
مرّة طحت قدّام الناس | Marra to7t 9oddem ennes
`;
// Only when the host picks the level of friends.
const FRIENDS = `
حكاية ديت | 7keyet date
حاجة عملتها بالتخبية على والديك | 7aja 3maltha bette5bya 3la weldik
مرّة وفاو فيها الفلوس | Marra wfew fiha el flous
حاجة قلتها للعرف | 7aja 9oltha lel 3orf
سهرية ما تتنساش | Sahreya ma tetnsech
ميساج غلطت في مولاه | Message 8let fi moulah
حاجة عملتها على خاطر رهان | 7aja 3maltha 3la 5ater rhen
مرّة حبّيت فيها من النظرة الأولى | Marra 7abbit fiha mennadhra el oula
حاجة ندمت عليها من غدوة | 7aja ndemt 3liha men 8odwa
حكاية مع جار ولّا مع اللي يسكن معاك | 7keya m3a jar walla m3a elli yoskon m3ak
`;

export const IDEAS = [
  ...lines(FAMILY).map((x) => ({ w: both(x) })),
  ...lines(FRIENDS).map((x) => ({ w: both(x), friends: true })),
];
