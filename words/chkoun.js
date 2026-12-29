import { lines, both } from './read.js';

// Questions about oneself: nothing to be ashamed of, and never anything about looks.
// One a line: Arabic | Latin
const FAMILY = `
شنوّة تعمل كان تربح مليار؟ | Chnowwa ta3mel ken terba7 milyar?
ماكلة تنجّم تاكلها كل يوم | Mekla tnajjem tekelha kol youm
ماكلة ما تحبّش حتّى تشوفها | Mekla ma t7ebbech 7atta tchoufha
حاجة تخوّفك وما تقولهاش | 7aja t5awwfek w ma t9oulhech
شنوّة كنت تحبّ تولّي كي تكبر؟ | Chnowwa kont t7ebb twalli ki tekber?
أكبر غلطة تضحك عليها توّا | Akbar 8alta tedh7ek 3liha tawa
حاجة تنجّم تعملها أحسن ملناس الكل | 7aja tnajjem ta3melha a7sen mennes elkoll
حاجة ما تعرفش تعملها بالكل | 7aja ma ta3refch ta3melha bel kol
غناية تغنّيها في الدوش | 8neya t8anniha fel douche
كان تولّي حيوان، شنوّة تولّي؟ | Ken twalli 7ayawen, chnowwa twalli?
وين تحبّ تكون توّا؟ | Win t7ebb tkoun tawa?
حاجة شريتها وندمت عليها | 7aja chritha w ndemt 3liha
آخر حاجة ضحّكتك بالحقّ | E5er 7aja dha77ketek bel 7a99
عادة غريبة عندك | 3ada 8riba 3andek
حاجة تقلّقك في الناس | 7aja t9all9ek fennes
شكون تحبّ تتعشّى معاه، ولو في الخيال؟ | Chkoun t7ebb tet3achcha m3ah, walaw fel 5ayel?
حاجة ما تنجّمش تعيش بلاش بيها | 7aja ma tnajjemch t3ich blech biha
فيلم تنجّم تعاودو ميّة مرّة | Film tnajjem t3awdou myat marra
كلمة تقولها برشا | Kelma t9oulha barcha
شنوّة تعمل كي تكون وحدك في الدار؟ | Chnowwa ta3mel ki tkoun wa7dek feddar?
حاجة تحبّ تتعلّمها | 7aja t7ebb tet3allemha
أحسن ذكرى في الصيف | A7sen dhekra fessif
كان تحلّ حانوت، شنوّة تبيع؟ | Ken t7ell 7anout, chnowwa tbi3?
كان ينحّيو نهار من الجمعة، أنا نهار تختار؟ | Ken yna77iw nhar mejjem3a, ena nhar te5tar?
حاجة خبّيتها على والديك في الصغر | 7aja 5abbitha 3la weldik fesso8r
أكثر حاجة تضيّعلك وقتك | Akthar 7aja tdhayya3lek wa9tek
شنوّة تعمل كان تولّي رئيس نهار واحد؟ | Chnowwa ta3mel ken twalli ra2is nhar wa7ed?
حاجة تفرّحك في نصف دقيقة | 7aja tfarr7ek fi nosf d9i9a
شنوّة تهزّ معاك لجزيرة فارغة؟ | Chnowwa thezz m3ak l jazira far8a?
حاجة تعملها كي حدّ ما يراك | 7aja ta3melha ki 7add ma yrak
أغرب ماكلة ذقتها | A8rab mekla dho9tha
حاجة تحبّ يقولوها عليك | 7aja t7ebb y9oulouha 3lik
عنوان الفيلم متاع حياتك | 3onwen el film mta3 7yetek
حاجة ما عملتهاش وتحبّ تعملها | 7aja ma 3malthech w t7ebb ta3melha
أحسن نصيحة عطاوهالك | A7sen nsi7a 3tawhelek
حاجة تاكلها بالتخبية | 7aja tekelha bette5bya
كان عندك قوّة خارقة، شنوّة تكون؟ | Ken 3andek 9owwa 5ar9a, chnowwa tkoun?
أوّل حاجة تعملها كي تروّح | Awwel 7aja ta3melha ki trawwa7
حاجة صغيرة تفسّدلك نهارك | 7aja s8ira tfassedlek nharek
حاجة من صغرك مازلت مخبّيها | 7aja men so8rek mazelt m5abbiha
شنوّة تقول كي تتغشّش؟ | Chnowwa t9oul ki tet8achech?
حاجة تعملها كل نهار بلا ما تفيق | 7aja ta3melha kol nhar bla ma tfi9
حاجة تعرف تطيّبها | 7aja ta3ref ttayyebha
بلاصتك في الدار | Blastek feddar
كان الوقت يوقف ساعة، شنوّة تعمل؟ | Ken el wa9t you9ef se3a, chnowwa ta3mel?
حاجة تخلّيك تفيق بكري | 7aja t5allik tfi9 bekri
اسم الدلع متاعك، ولّا اللي تحبّ يكون | Esm eddla3 mte3ek, walla elli t7ebb ykoun
`;
// Only when the host picks the level of friends.
const FRIENDS = `
أكبر كذبة صدّقوها والديك | Akbar kethba sadd9ouha weldik
أكثر ديت كارثة صارتلك | Akthar date karetha saretlek
آخر ميساج ندمت عليه | E5er message ndemt 3lih
شنوّة كتبت في السيفي وموش صحيح؟ | Chnowwa ktebt fel CV w mouch s7i7?
حاجة عملتها على خاطر حبّيت تعجب | 7aja 3maltha 3la 5ater 7abbit ta3jeb
حاجة صرفت عليها فلوس بلا عقل | 7aja sraft 3liha flous bla 3a9l
عذر عطيتو للعرف وصدّقو | 3dher 3titou lel 3orf w sadd9ou
آخر حاجة لوّجت عليها في غوغل | E5er 7aja lawwejt 3liha fi Google
شنوّة تعمل كي تفيق بعد سهرية طويلة؟ | Chnowwa ta3mel ki tfi9 ba3d sahreya twila?
حاجة تعملها كي تكون في الحبّ | 7aja ta3melha ki tkoun fel 7obb
سرّ صغير ينجّم يخرج الليلة | Serr s8ir ynajjem yo5rej ellila
حاجة عملتها وحلفت ما تعاودهاش | 7aja 3maltha w 7left ma t3awedhech
أكثر حاجة تحشّم في تلفونك | Akthar 7aja t7achchem fi talifounek
وقتاش بكيت آخر مرّة، وعلاش؟ | Wa9tech bkit e5er marra, w 3lech?
حاجة تخبّيها كي يجيو الضياف | 7aja t5abbiha ki yjiw edhdhyef
شنوّة تقول للإكس كان يدقّ الباب توّا؟ | Chnowwa t9oul lel ex ken ydo99 el beb tawa?
`;

export const PERSONAL = [
  ...lines(FAMILY).map((x) => ({ w: both(x) })),
  ...lines(FRIENDS).map((x) => ({ w: both(x), friends: true })),
];
