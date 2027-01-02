// من 1 لـ10: what each player has to find, and what is measured. One a line, Arabic | Latin. Every line
// asks "how much?", so that 1 and 10 mean the same for everybody: little, and very much. Things, never
// people: nobody gives a mark to somebody.
import { lines, both } from './read.js';

export const TOPICS = lines(`
ماكلة: قدّاش حارّة؟ | Mekla: 9addech 7arra?
ماكلة: قدّاش توسّخ الحوايج؟ | Mekla: 9addech twassa5 el 7wayej?
ماكلة: قدّاش تعجب جدّتي؟ | Mekla: 9addech ta3jeb jaddti?
ماكلة: قدّاش يلزمها وقت باش تطيب؟ | Mekla: 9addech yelzemha wa9t bech ttib?
ماكلة: قدّاش صعيب تاكلها بالستيل؟ | Mekla: 9addech s3ib tekelha bestyle?
زوز ماكلات مع بعضهم: قدّاش غريبة الخلطة؟ | Zouz meklet m3a b3adhhom: 9addech 8riba el 5alta?
حاجة على البيتزا: قدّاش هي جريمة؟ | 7aja 3al pizza: 9addech hiya jarima?
حلو: قدّاش صعيب تقوللو لا؟ | 7lou: 9addech s3ib t9oullou la?
مشروب: قدّاش يبرّد في السخانة؟ | Machroub: 9addech ybarred fi ess5ana?
كسكروت: قدّاش يشبّع؟ | Kaskrout: 9addech ychabba3?
فطور الصباح: قدّاش متاع ملوك؟ | Ftour essbe7: 9addech mta3 mlouk?
حاجة في الفريجيدار: قدّاش تدوم؟ | 7aja fel frijidar: 9addech tdoum?
طريقة باش تاكل المقرونة: قدّاش تحشّم؟ | Tri9a bech tekel el ma9rouna: 9addech t7achchem?
حيوان: قدّاش يخوّف؟ | 7ayawen: 9addech y5awwef?
حيوان: قدّاش ذكي؟ | 7ayawen: 9addech dhki?
حيوان: قدّاش يمشي بالعقل؟ | 7ayawen: 9addech yemchi bel 3a9l?
حيوان: قدّاش ينجّم يولّي مدير؟ | 7ayawen: 9addech ynajjem ywalli moudir?
حيوان: قدّاش تحبّو يسكن معاك؟ | 7ayawen: 9addech t7ebbou yoskon m3ak?
حيوان: قدّاش يعمل الحسّ؟ | 7ayawen: 9addech ya3mel el 7ess?
حشرة: قدّاش تقلّق؟ | 7achra: 9addech t9alla9?
إسم لقطّوس: قدّاش يليق؟ | Esm l 9attous: 9addech yli9?
بلاصة في تونس: قدّاش مزيانة؟ | Blasa fi Tounes: 9addech mezyana?
بلاصة: قدّاش فيها الحسّ؟ | Blasa: 9addech fiha el 7ess?
بلاصة: قدّاش تخوّف في الليل؟ | Blasa: 9addech t5awwef fi ellil?
بلاصة: قدّاش صعيب تلقى فيها باركينغ؟ | Blasa: 9addech s3ib tal9a fiha parking?
بلاصة: قدّاش تنجّم ترقد فيها؟ | Blasa: 9addech tnajjem tor9ed fiha?
بلاصة: قدّاش تستنّى فيها في الصفّ؟ | Blasa: 9addech testanna fiha fi essaff?
بلاصة تخبّي فيها الشكلاطة: قدّاش مضمونة؟ | Blasa t5abbi fiha echchoklata: 9addech madhmouna?
بلاد: قدّاش بعيدة؟ | Bled: 9addech b3ida?
بلاد: قدّاش تحبّ تعيش فيها؟ | Bled: 9addech t7ebb t3ich fiha?
عذر كي توصل وخّر: قدّاش يتصدّق؟ | 3odhr ki tousel m2a55er: 9addech yetsadda9?
عذر باش ما تمشيش لعرس: قدّاش يخدم؟ | 3odhr bech ma temchich l 3ers: 9addech ye5dem?
كذبة صغيرة: قدّاش تنجّم تتكشف؟ | Kethba s8ira: 9addech tnajjem tetkchef?
حيلة باش ما تغسلش الماعن: قدّاش ذكية؟ | 7ila bech ma ta8selch el me3en: 9addech dhkiya?
هديّة عيد ميلاد: قدّاش تفرّح؟ | Hdiya 3id miled: 9addech tfarra7?
هديّة لعرس: قدّاش غالية؟ | Hdiya l 3ers: 9addech 8alya?
هديّة: قدّاش تتخبّى في الخزانة للأبد؟ | Hdiya: 9addech tet5abba fel 5zena lel abad?
صوت: قدّاش يقلّق؟ | Sout: 9addech y9alla9?
صوت: قدّاش يرقّد؟ | Sout: 9addech yra99ed?
ريحة: قدّاش تهرّب الناس؟ | Ri7a: 9addech tharreb ennes?
ريحة: قدّاش تجوّع؟ | Ri7a: 9addech tjawwa3?
ريحة: قدّاش تفكّر في الصغر؟ | Ri7a: 9addech tfakker fi essas8or?
خدمة متاع دار: قدّاش تتأجّل لغدوة؟ | 5edma mta3 dar: 9addech tet2ajjel l 8odwa?
حاجة تعملها كل يوم: قدّاش تملّ؟ | 7aja ta3melha kol youm: 9addech tmell?
حاجة تضيع: قدّاش هي كارثة؟ | 7aja tdhi3: 9addech hiya karitha?
حاجة تنساها في الدار: قدّاش ترجع على خاطرها؟ | 7aja tansaha fi eddar: 9addech tarja3 3la 5aterha?
حاجة تتكسّر: قدّاش تبكي عليها؟ | 7aja tetkasser: 9addech tebki 3liha?
حاجة في الساك: قدّاش ما تلزمش؟ | 7aja fi essac: 9addech ma telzemch?
حاجة تحت الفرش: قدّاش تفزّع؟ | 7aja ta7t el farch: 9addech tfazza3?
نهار في الجمعة: قدّاش ثقيل؟ | Nhar fi ejjom3a: 9addech th9il?
وقت: قدّاش بكري باش تقوم؟ | Wa9t: 9addech bekri bech t9oum?
طقس: قدّاش يخلّيك في الفرش؟ | Ta9s: 9addech y5allik fel farch?
خدمة: قدّاش صعيبة؟ | 5edma: 9addech s3iba?
خدمة: قدّاش تحلم بيها؟ | 5edma: 9addech to7lom biha?
خدمة: قدّاش يلزمها صبر؟ | 5edma: 9addech yelzemha sbar?
قوّة خارقة: قدّاش تنفع في الكوجينة؟ | 9owwa 5ar9a: 9addech tanfa3 fel koujina?
قوّة خارقة: قدّاش خطيرة عند الصغار؟ | 9owwa 5ar9a: 9addech 5tira 3and essghar?
اختراع: قدّاش بدّل الدنيا؟ | E5tira3: 9addech baddel eddenya?
اختراع مازال ما ثمّاش: قدّاش يلزمنا؟ | E5tira3 mazel ma famech: 9addech yelzemna?
حاجة من الدار ضدّ الغول: قدّاش تنفع؟ | 7aja mel dar dhedd el 8oul: 9addech tanfa3?
حاجة تهزّها لجزيرة فارغة: قدّاش تنفع؟ | 7aja thezzha l jazira fer8a: 9addech tanfa3?
حاجة تهزّها للبحر: قدّاش تلزم؟ | 7aja thezzha lel b7ar: 9addech telzem?
حاجة تتحطّ على الراس: قدّاش فيها ستيل؟ | 7aja tet7att 3al ras: 9addech fiha style?
لبسة في عرس: قدّاش يحكيو عليها الناس؟ | Lebsa fi 3ers: 9addech ya7kiw 3liha ennes?
لبسة: قدّاش تعرّق؟ | Lebsa: 9addech t3arre9?
لون لكرهبة: قدّاش يبان من بعيد؟ | Loun l karhba: 9addech yben men b3id?
كرهبة: قدّاش ما توفاش؟ | Karhba: 9addech ma toufech?
طريقة باش تتنقّل: قدّاش فيسع؟ | Tri9a bech tetna99el: 9addech fisa3?
فيلم: قدّاش يبكّي؟ | Film: 9addech ybakki?
فيلم: قدّاش تعاود تتفرّج فيه؟ | Film: 9addech t3awed tetfarrej fih?
مسلسل: قدّاش طوّلوه؟ | Mosalsel: 9addech tawwlouh?
غناية: قدّاش تشطّح؟ | 8neya: 9addech tchatta7?
غناية: قدّاش تلصق في المخّ؟ | 8neya: 9addech talsa9 fel mo55?
آلة موسيقى: قدّاش تقلّق الجيران؟ | Elet mousi9a: 9addech t9alla9 ejjiran?
شطحة: قدّاش صعيبة؟ | Chat7a: 9addech s3iba?
لعبة: قدّاش تعمل العرك في العايلة؟ | Lo3ba: 9addech ta3mel el 3ark fel 3ayla?
لعبة في الملاهي: قدّاش تدوّخ؟ | Lo3ba fel maleh: 9addech tdawwa5?
رياضة: قدّاش تتعّب؟ | Riyadha: 9addech tta33eb?
رياضة: قدّاش ترقّد قدّام التلفزة؟ | Riyadha: 9addech tra99ed 9oddem ettalvza?
بطل متاع كرتون: قدّاش قويّ؟ | Batal mta3 cartoon: 9addech 9wi?
شخصية متاع حكاية: قدّاش تحبّها جارتك؟ | Cha5siya mta3 7keya: 9addech t7ebbha jartek?
كتاب ولّا قصّة: قدّاش يطيّر النوم؟ | Kteb walla 9ossa: 9addech ytayyer ennoum?
كلمة: قدّاش حلوة؟ | Kelma: 9addech 7louwa?
كلمة: قدّاش تنرفز؟ | Kelma: 9addech tnarvez?
كلمة: قدّاش صعيب تكتبها؟ | Kelma: 9addech s3ib tektebha?
موضوع حديث: قدّاش يطوّل السهرة؟ | Mawdhou3 7dith: 9addech ytawwel essahra?
موضوع حديث: قدّاش يسكّت الطاولة؟ | Mawdhou3 7dith: 9addech ysakket ettawla?
سؤال متاع خالات: قدّاش يقلّق؟ | Sou2el mta3 5alet: 9addech y9alla9?
سؤال: قدّاش يحشّم؟ | Sou2el: 9addech y7achchem?
نصيحة: قدّاش تنفع بالحقّ؟ | Nsi7a: 9addech tanfa3 bel 7a99?
طريقة باش تسلّم: قدّاش رسمية؟ | Tri9a bech tsallem: 9addech rasmiya?
طريقة باش تفيّق واحد: قدّاش قاسية؟ | Tri9a bech tfaya9 wa7ed: 9addech 9asya?
طريقة باش تقول سامحني: قدّاش تنجح؟ | Tri9a bech t9oul sema7ni: 9addech tenja7?
مفاجأة: قدّاش تفزّع؟ | Moufej2a: 9addech tfazza3?
غلطة: قدّاش ساهل تتسامح؟ | 8alta: 9addech sehel tetsema7?
سبب باش واحد يبكي: قدّاش تافه؟ | Sbab bech wa7ed yebki: 9addech tafeh?
سبب باش واحد يضحك وحدو: قدّاش يتفهم؟ | Sbab bech wa7ed yodh7ok wa7dou: 9addech yetfhem?
حاجة تتشرى وما تلزمش: قدّاش خسارة؟ | 7aja tetchra w ma telzemch: 9addech 5sara?
حاجة تتعمل في الأسانسور: قدّاش غريبة؟ | 7aja tet3mel fel ascenseur: 9addech 8riba?
حاجة تتقال في عرس: قدّاش تسكّت الصالة؟ | 7aja tet9al fi 3ers: 9addech tsakket essala?
أبليكاسيون: قدّاش تاكل الوقت؟ | Application: 9addech tekel el wa9t?
باسوورد: قدّاش ساهل يتعرف؟ | Password: 9addech sehel yet3ref?
حاجة تعملها كي الضوّ يقصّ: قدّاش تسلّي؟ | 7aja ta3melha ki eddhaw y9oss: 9addech tsalli?
حاجة تعملها في السخانة: قدّاش تنعش؟ | 7aja ta3melha fi ess5ana: 9addech tna3ech?
حاجة باش يجيك النوم: قدّاش تخدم؟ | 7aja bech yjik ennoum: 9addech te5dem?
حاجة: قدّاش ثقيلة؟ | 7aja: 9addech th9ila?
حاجة: قدّاش طريّة؟ | 7aja: 9addech triyya?
حاجة: قدّاش نادرة؟ | 7aja: 9addech nedra?
حاجة: قدّاش قديمة؟ | 7aja: 9addech 9dima?
حاجة: قدّاش تزلق؟ | 7aja: 9addech tezle9?
حاجة: قدّاش صعيب تتلفّ في كادو؟ | 7aja: 9addech s3ib tetlaff fi cadeau?
حاجة في السماء: قدّاش بعيدة؟ | 7aja fi essma: 9addech b3ida?
`).map((line) => ({ w: both(line) }));
