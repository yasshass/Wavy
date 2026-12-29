// من 1 لـ10: what each player has to find an example of, to say how much out of ten. One a line,
// Arabic | Latin. Things, never people: nobody gives a mark to somebody.
import { lines, both } from './read.js';

export const TOPICS = lines(`
ماكلة تونسية | Mekla tounsiya
ماكلة ما تطيبش في الدار | Mekla ma ttaybech fi eddar
مادّة في المكتب | Medda fel makteb
بلاصة في تونس | Blasa fi Tounes
حاجة تتعمل نهار الأحد | 7aja tet3mel nhar el a7ad
فيلم | Film
مسلسل | Mosalsel
غلّة | 8alla
خضرة | 5odhra
حلو تونسي | 7lou tounsi
حلو متاع برّا | 7lou mta3 barra
حيوان تربّيه في الدار | 7ayawen trabbih fi eddar
حيوان ما تحبّش تقابلو | 7ayawen ma t7ebbech t9ablou
هديّة عيد ميلاد | Hdiya 3id miled
هديّة لعروسة وعريس | Hdiya l 3rousa w 3ris
عذر باش ما تمشيش لعرس | 3odhr bech ma temchich l 3ers
عذر كي توصل وخّر | 3odhr ki tousel m2a55er
خدمة | 5edma
رياضة | Riyadha
رياضة تتفرّج عليها كان في التلفزة | Riyadha tetfarrej 3liha ken fi ettalvza
لون لكرهبة | Loun l karhba
لون لحيوط الصالة | Loun l 7yout essala
إسم لقطّوس | Esm l 9attous
إسم لقهوة | Esm l 9ahwa
ريحة | Ri7a
ريحة في الكوجينة | Ri7a fel koujina
صوت يقيّمك من النوم | Sout y9ayymek men ennoum
حاجة تتاكل في نصّ الليل | 7aja tettekel fi noss ellil
بلاد تمشيلها في العطلة | Bled temchilha fel 3otla
شهر في العام | Chhar fel 3am
نهار في الجمعة | Nhar fi ejjom3a
وقت باش تقوم من النوم | Wa9t bech t9oum men ennoum
مشروب في الصيف | Machroub fi essif
مشروب في الشتاء | Machroub fi echchte
حاجة تتحطّ على البيتزا | 7aja tet7att 3al pizza
حاجة تتحطّ في الكسكروت | 7aja tet7att fel kaskrout
غناية لعرس | 8neya l 3ers
غناية للكرهبة | 8neya lel karhba
آلة موسيقى | Elet mousi9a
لعبة متاع صغار | Lo3ba mta3 s8ar
لعبة نلعبوها توّا | Lo3ba nal3bouha tawa
كرهبة | Karhba
طريقة باش تتنقّل | Tri9a bech tetna99el
أبليكاسيون في التلفون | Application fi ettalifoun
حاجة تعملها وقت الضوّ يقصّ | 7aja ta3melha wa9t eddhaw y9oss
حاجة تلقاها في ساك ماما | 7aja tal9aha fi sak mama
حاجة تنساها في الدار | 7aja tansaha fi eddar
قوّة خارقة | 9owwa 5ar9a
بطل متاع كرتون | Batal mta3 cartoon
حكاية باش ترقّد الصغار | 7keya bech tra99ed essghar
طريقة باش تقول: سامحني | Tri9a bech t9oul: sema7ni
كلمة حلوة تتقال الصباح | Kelma 7louwa tet9al essbe7
كلمة تتقال كي تغضب | Kelma tet9al ki te8dheb
بلاصة باش تخبّي الشكلاطة | Blasa bech t5abbi echchoklata
بلاصة باش ترقد | Blasa bech tor9ed
بلاصة باش تقعد وحدك | Blasa bech to93od wa7dek
حاجة تتشرى من السوق | 7aja tetchra messou9
حاجة تتشرى وما تلزمش | 7aja tetchra w ma telzemch
حشرة | 7achra
حيلة باش ما تغسلش الماعون | 7ila bech ma ta8selch el me3oun
حيلة باش تفيق بكري | 7ila bech tfi9 bekri
نصيحة من جدّتك | Nsi7a men jaddtek
أوّل حاجة تعملها كي تربح مليون | Awwel 7aja ta3melha ki terba7 malyoun
بلاصة لشهر عسل | Blasa l chhar 3sal
موضوع حديث في التاكسي | Mawdhou3 7dith fi ettaxi
موضوع حديث على الطاولة | Mawdhou3 7dith 3ala ettawla
حاجة تحطّها على راسك | 7aja t7ottha 3la rasek
حاجة تلبسها في عرس | 7aja telbesha fi 3ers
حاجة تلبسها في الدار | 7aja telbesha fi eddar
ماكلة متاع رمضان | Mekla mta3 romdhan
ماكلة متاع مريض | Mekla mta3 mridh
ماكلة متاع قهوة المكتب | Mekla mta3 9ahwet el makteb
طريقة باش تاكل البيض | Tri9a bech tekel el bidh
نوع متاع خبز | Naw3 mta3 5obz
نوع متاع مقرونة | Naw3 mta3 ma9rouna
نوع متاع حوت | Naw3 mta3 7out
حاجة تتاكل باليدّين | 7aja tettekel bel yeddin
حاجة حارّة | 7aja 7arra
حاجة باردة | 7aja berda
حاجة تعملها في البحر | 7aja ta3melha fel b7ar
حاجة تعملها في الطيّارة | 7aja ta3melha fi ettayara
حاجة تعملها في السخانة | 7aja ta3melha fi ess5ana
حاجة تعملها كي تصبّ المطر | 7aja ta3melha ki tsobb el mtar
حاجة تعملها قدّام المراية | 7aja ta3melha 9oddem el mreya
حاجة تعملها كي ما يجيكش النوم | 7aja ta3melha ki ma yjikch ennoum
حاجة تعملها مع الجيران | 7aja ta3melha m3a ejjiran
حاجة تتعلّمها في يوتيوب | 7aja tet3allemha fi YouTube
حاجة تكسّرها وما تقولش | 7aja tkassarha w ma t9oulch
حاجة تضيع ديما في الدار | 7aja tdhi3 dima fi eddar
حاجة تهزّها لجزيرة فارغة | 7aja thezzha l jazira fer8a
حاجة تعمل الحسّ | 7aja ta3mel el 7ess
حاجة كبيرة برشا | 7aja kbira barcha
حاجة صغيرة وتقلّق | 7aja s8ira w t9alla9
حاجة تلمع | 7aja telma3
حاجة تخوّف في الليل | 7aja t5awwef fi ellil
حاجة تتقال لبيبي | 7aja tet9al l bébé
حاجة تتكتب على تي شيرت | 7aja tetekteb 3la t-shirt
رياضة على الكنبة | Riyadha 3al kanaba
شطحة | Chat7a
لغة تتعلّمها | Lo8a tet3allemha
كتاب ولّا قصّة | Kteb walla 9ossa
طقس متاع يوم في العطلة | Ta9s mta3 youm fel 3otla
طريقة باش تسلّم | Tri9a bech tsallem
طريقة باش تاكل المثلّج | Tri9a bech tekel el mthallej
حصّة في التلفزة | 7essa fi ettalvza
لعبة في الملاهي | Lo3ba fel maleh
لعبة كارطة ولّا طاولة | Lo3bet carta walla tawla
ديكور لبيت النوم | Décor l bit ennoum
آلة في الكوجينة | Ela fel koujina
هواية | Hiweya
تصويرة تتعلّق في الصالة | Taswira tet3alla9 fi essala
سبب باش تضحك وحدك | Sbab bech todh7ok wa7dek
مفاجأة في آخر الجمعة | Moufej2a fi e5er ejjom3a
فطور الصباح | Ftour essbe7
صوصة ولّا سلاطة | Sauce walla slata
حاجة تتشدّ بيها الصفّ وما تملّش | 7aja tetchadd biha essaff w ma tmellch
وقت باش تعمل حمّام | Wa9t bech ta3mel 7ammem
طريق للخدمة ولّا للقراية | Tri9 lel 5edma walla lel 9raya
مينو متاع عرس | Menu mta3 3ers
حاجة تلقاها تحت الفرش | 7aja tal9aha ta7t el farch
اختراع بدّل الدنيا | E5tira3 baddel eddenya
كوكب ولّا نجمة | Kawkeb walla nejma
شخصية متاع حكاية | Cha5siya mta3 7keya
حاجة تتعمل قبل الرقاد | 7aja tet3mel 9bal er9ad
حاجة قديمة وباهية | 7aja 9dima w behya
لبسة متاع جدود | Lebsa mta3 jdoud
`).map((line) => ({ w: both(line) }));
