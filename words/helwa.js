import { lines } from './read.js';

// حلوة وحارّة: two beginnings of a sentence, said to somebody's face and finished by whoever says it.
// The sweet one comes straight from the heart. The spicy one teases a habit: never looks, never
// money, health or family. Both speak to "you", so nothing has to guess if a player is a he or a she.
// One pair a line: Arabic sweet | Latin sweet | Arabic spicy | Latin spicy
const FAMILY = `
تعلّمت منّك | T3allemt mennek | كي تشدّ التلفون، إنتي | Ki tchedd ettalifoun, enti
أحسن نهار عدّيناه مع بعضنا، كان كي | A7sen nhar 3addineh m3a b3adhna, ken ki | كي تقول: خمسة دقايق برك | Ki t9oul: 5amsa d9aye9 bark
كي نكون في مشكلة، إنتي | Ki nkoun fi mochkla, enti | كي تجوع، إنتي | Ki tjou3, enti
عندك حاجة ما عند حدّ، وهي | 3andek 7aja ma 3and 7add, w hiya | في الواتساب، إنتي | Fel WhatsApp, enti
نحبّ القعدة معاك خاطر | N7ebb el 9a3da m3ak 5ater | كي تخسر في لعبة، إنتي | Ki te5ser fi lo3ba, enti
كان ما عرفتكش، راني | Ken ma 3raftekch, rani | كي تفيق مالنوم، إنتي | Ki tfi9 mennoum, enti
نحبّ نشكرك على | N7ebb nochkrek 3la | كي تسوق، إنتي | Ki tsou9, enti
أوّل مرّة شفتك، قلت | Awwel marra choftek, 9olt | كي تحكي حكاية، إنتي | Ki te7ki 7keya, enti
كي تضحك إنتي، أنا | Ki tadh7ek enti, ena | كي تدخل للكوجينة، إنتي | Ki tod5ol lel koujina, enti
الناس الكل لازمها تعرف اللي إنتي | Ennes elkoll lezemha ta3ref elli enti | كي تتفرّج في ماتش، إنتي | Ki tetfarrej fi match, enti
عمري ما ننسى النهار اللي إنتي | 3omri ma nensa ennhar elli enti | كي يجي وقت الماعن، إنتي | Ki yji wa9t el me3en, enti
قلبك كيف | 9albek kif | المفاتح متاعك ديما | El mfete7 mte3ek dima
كان نعطيك ميدالية، تكون على | Ken na3tik medalya, tkoun 3la | كي تتغشّش، إنتي | Ki tet8achech, enti
معاك إنتي، الوقت | M3ak enti, el wa9t | المواعيد عندك إنتي | El mwe3id 3andek enti
أقوى نصيحة عطيتهالي، هي | A9wa nsi7a 3tithali, hiya | كي تعطي نصيحة، إنتي | Ki ta3ti nsi7a, enti
النهار اللي فرّحتني فيه، كان كي | Ennhar elli farra7tni fih, ken ki | كي يبعثولك فوكال طويل، إنتي | Ki yeb3athoulek vocal twil, enti
فيك حاجة نحبّ ناخذها منّك، وهي | Fik 7aja n7ebb ne5odhha mennek, w hiya | كي تلعب الكارطة، إنتي | Ki tel3ab el carta, enti
كي ما تكونش معانا، القعدة | Ki ma tkounch m3ana, el 9a3da | كي تشدّ التيليكوماند، إنتي | Ki tchedd ettelecommande, enti
نفتخر بيك كي | Nefta5er bik ki | كي تمشي للسوق، إنتي | Ki temchi lessou9, enti
كان نكتب عليك كتاب، نسمّيه | Ken nekteb 3lik kteb, nsammih | كان نعمل عليك فيلم يضحّك، نسمّيه | Ken na3mel 3lik film ydha77ek, nsammih
كان تولّي بلاصة، تكون | Ken twalli blasa, tkoun | كان تولّي ماكينة في الدار، تكون | Ken twalli makina feddar, tkoun
قوّتك الخارقة هي | 9owwtek el 5ar9a hiya | موهبتك اللي ما طلبها حدّ، هي | Mawhebtek elli ma tlabha 7add, hiya
تفرّحني كي | Tfarra7ni ki | تهبّلني كي | Thabbelni ki
الناس ترتاحلك خاطر | Ennes terta7lek 5ater | كي تكون وحدك في الدار، أكيد | Ki tkoun wa7dek feddar, akid
نحكيلك إنتي قبل الناس الكل، خاطر | Na7kilek enti 9bal ennes elkoll, 5ater | كي نحكيلك سرّ، إنتي | Ki na7kilek serr, enti
الحاجة الصغيرة اللي تعملها وتفرّحنا، هي | El 7aja ess8ira elli ta3melha w tfarra7na, hiya | الحاجة الصغيرة اللي تعملها وتهبّلنا، هي | El 7aja ess8ira elli ta3melha w thabbelna, hiya
في السفر، نحبّك معايا خاطر | Fessafar, n7ebbek m3aya 5ater | في السفر، الفاليجة متاعك | Fessafar, el valija mte3ek
كان نولّيو فريق كورة، إنتي | Ken nwalliw fri9 koura, enti | كي تلعب الكورة، إنتي | Ki tel3ab el koura, enti
كي نسمع صوتك، أنا | Ki nesma3 soutek, ena | كي تغنّي، إنتي | Ki t8anni, enti
كي الناس الكل تتقلّق، إنتي | Ki ennes elkoll tet9alla9, enti | كي الدنيا تسخن، إنتي | Ki eddenya tes5en, enti
أكبر خير عملتو فيّا، كان كي | Akbar 5ir 3maltou fiya, ken ki | كي يجي الحساب في القهوة، إنتي | Ki yji el 7seb fel 9ahwa, enti
نهار واحد في بلاصتك، نحبّ | Nhar wa7ed fi blastek, n7ebb | نهار واحد في بلاصتك، لازمني | Nhar wa7ed fi blastek, lezemni
مخّك ينجّم | Mo55ek ynajjem | مخّك ينسى ديما | Mo55ek yensa dima
ما كيفك حدّ في | Ma kifek 7add fi | المنبّه متاعك، الصباح | El mnabbeh mte3ek, essbe7
كان تحلّ حانوت، نجيك كل يوم خاطر | Ken t7ell 7anout, njik kol youm 5ater | كان تحلّ حانوت، ما تبيع شي خاطر | Ken t7ell 7anout, ma tbi3 chay 5ater
الصغار يحبّوك خاطر | Ess8ar y7ebbouk 5ater | يرجع عمرك 5 سنين كي | Yarja3 3omrek 5 snin ki
كان نمرض، إنتي | Ken nomrodh, enti | كي تجيك نزلة صغيرة، إنتي | Ki tjik nazla s8ira, enti
في العيد، إنتي | Fel 3id, enti | في رمضان، ساعة قبل المغرب، إنتي | Fi romdhan, se3a 9bal el mo8reb, enti
كي تفرح، إنتي | Ki tefra7, enti | كي تستنّى في الصفّ، إنتي | Ki testanna fessaff, enti
حكايتك اللي نحبّ نعاود نسمعها، هي | 7keytek elli n7ebb n3awed nesma3ha, hiya | الحكاية اللي عاودتهالنا ميّة مرّة، هي | El 7keya elli 3awedthalna myat marra, hiya
`;
// Only when the host picks the level of friends.
const FRIENDS = `
في السهريات، إنتي | Fessahreyet, enti | بعد نصف الليل، إنتي | Ba3d nosf ellil, enti
في الحبّ، إنتي تستاهل | Fel 7obb, enti testehel | في الحبّ، إنتي ديما | Fel 7obb, enti dima
في الخدمة، نحبّك معايا خاطر | Fel 5edma, n7ebbek m3aya 5ater | نهار الاثنين الصباح، إنتي | Nhar ethnin essbe7, enti
الإكس متاعك ندم خاطر | El ex mte3ek ndem 5ater | الميساجات اللي تبعثهم في نصف الليل | El messaget elli teb3athhom fi nosf ellil
كي تخرج معانا، إنتي | Ki to5roj m3ana, enti | كي تقول: آخر وحدة ونروّح | Ki t9oul: e5er wa7da w nrawwa7
اللي يحبّك، زهرو في | Elli y7ebbek, zahrou fi | كي يعجبك حدّ، إنتي | Ki yo3jbek 7add, enti
على الإنترنت، إنتي | 3al internet, enti | كي تكتب ستوري، إنتي | Ki tekteb story, enti
كان نعمل مشروع، نعملو معاك خاطر | Ken na3mel machrou3, na3mlou m3ak 5ater | نهار 5 في الشهر، الشهرية متاعك | Nhar 5 fechchhar, echchahreya mte3ek
`;

const pair = ([ar, lt, hotAr, hotLt]) => ({ w: { ar, lt }, hot: { ar: hotAr, lt: hotLt } });

export const STARTS = [
  ...lines(FAMILY).map(pair),
  ...lines(FRIENDS).map((x) => ({ ...pair(x), friends: true })),
];
