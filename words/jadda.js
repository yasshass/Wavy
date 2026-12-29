import { lines, both } from './read.js';

// Words of our grandparents: the word, then what it means. One card a line:
// Arabic word | Latin word | Arabic meaning | Latin meaning
export const OLD = lines(`
البرطال | El Bortal | سقيفة بالعرصات في وسط الدار | s9ifa bel 3arsat fi wost eddar
الماجل | El Majel | بير يتلمّ فيه ماء المطر تحت الدار | bir yetlamm fih me el mtar ta7t eddar
السدّة | Essadda | فرش عالي من اللوح يطلعولو بالدروج | farch 3ali mel lou7 yatl3oulou beddrouj
المقصورة | El Ma9soura | بيت صغيرة على جنب البيت الكبيرة | bit s8ira 3la jnab el bit el kbira
الدريبة | Eddriba | أوّل مدخل في الدار الكبيرة، قبل السقيفة | awwel mad5al feddar el kbira, 9bal essa9ifa
الدكّانة | Eddokkana | بنك مبني في السقيفة يقعدو عليه الضياف | bank mabni fessa9ifa yo9o3dou 3lih edhdhyef
الخوخة | El 5ou5a | باب صغير في وسط الباب الكبير | beb s8ir fi west el beb el kbir
المرفع | El Marfa3 | رفّ مدهون بالألوان يتحطّو عليه الصحون | raff madhoun bel alwen yet7attou 3lih ess7oun
الميزاب | El Mizeb | قنال ينزّل ماء الشتاء من السطح | 9nal ynazzel me echchta messta7
الشيشمة | Echchichma | سبّالة الماء في الدار | sabbalet el me feddar
المطمورة | El Matmoura | حفرة تحت الأرض يخزّنو فيها القمح | 7ofra ta7t el ardh y5aznou fiha el 9am7
الغرفة | El 8orfa | بيت بالقبو يخزّنو فيها الزيت والحبوب في الجنوب | bit bel 9bou y5aznou fiha ezzit wel 7boub fel janoub
الطابية | Ettabia | حايط من تراب مزروع هندي يحمي السانية | 7ayet men trab mazrou3 hendi ya7mi essenya
الجسر | El Jser | سدّ صغير يشدّ ماء الشتاء باش يزرعو في الجبل | sadd s8ir ychedd me echchta bech yezr3ou fejjbal
النوّالة | Ennawwala | كوخ من القصب والزرب | kou5 mel 9sab wezzarb
الفليج | El Flij | قطعة منسوجة من شعر المعيز تتعمل منها الخيمة | 9at3a mansouja men ch3ar el m3iz tet3mal menha el 5ima
الخابية | El 5abia | جرّة كبيرة برشا للزيت والعولة | jarra kbira barcha lezzit wel 3oula
الحلّاب | El 7alleb | كوز فخّار يشربو فيه الماء ولّا اللبن | kouz fo55ar yechrbou fih el me walla ellben
المكبّ | El Mkabb | غطاء من السعف يتحطّ على الماكلة | 8ta messa3f yet7att 3al mekla
الشكوة | Echchakwa | جلد معزة يخضّو فيه الحليب | jeld ma3za y5oddhou fih el 7lib
القطّار | El 9attar | نحاس يقطّرو فيه الزهر والعطرشية | n7as y9attrou fih ezzhar wel 3atrchiya
المرشّ | El Mrach | قرعة مزيّنة يرشّو بيها ماء الزهر على الضياف | 9ar3a mzayna yrochchou biha me ezzhar 3al dhyef
القازة | El 9aza | ضوّاية قديمة تشعل بالقاز | dhawwaya 9dima tech3al bel gaz
الغرارة | El 8rara | شكارة كبيرة للقمح والشعير | chkara kbira lel 9am7 wechch3ir
المخلاة | El Me5la | شكارة تتعلّق في رقبة البهيم باش ياكل منها | chkara tet3alla9 fi ra9bet el bhim bech yekel menha
الشواري | Echchwari | زوز قفف كبار على جناب البهيمة | zouz 9fef kbar 3la jnab el bhima
البردعة | El Bard3a | السرج متاع البهيم | essarj mta3 el bhim
الجاروشة | El Jaroucha | لوح بالسنين يجرّوه باش يدرسو القمح | lou7 bessnin yjorrouh bech yedersou el 9am7
القرط | El 9ort | حشيش شايح يتخبّى للبهايم | 7chich chaye7 yet5abba lel bhayem
القرداش | El 9ardech | زوز مشطات بالمسامير ينظّفو بيهم الصوف | zouz machtat bel msamer ynadhfou bihom essouf
الخلّالة | El 5ollela | مشطة حديد تنزّل الخيط في المنسج | machta 7did tnazzel el 5it fel mensej
الدرينة | Eddrina | قفّة من السعف يصيدو بيها الحوت في قرقنة | 9offa messa3f ysidou biha el 7out fi 9ar9na
الشرفية | Echcharfiya | مصيدة حوت كبيرة بالجريد في وسط البحر | mesyda 7out kbira bejjrid fi west el b7ar
اللود | Elloud | فلوكة عريضة بالقلاع متاع قرقنة | flouka 3ridha bel 9la3 mta3 9ar9na
الريحية | Erri7iya | صبّاط خفيف متاع نساء زمان | sabbat 5fif mta3 nsa zman
الفرملة | El Farmla | صدرية مطرّزة تتلبس على القميص | sadriya mtarrza tetlbes 3al 9mis
المنتان | El Mentan | لبسة بالكمّام يلبسها الراجل تحت الجبّة | lebsa bel kmam yelbesha errajel ta7t ejjebba
الشملة | Echchamla | حزام طويل يتلفّ على الكرش برشا مرّات | 7zem twil yetlaff 3al kerch barcha marrat
القوفية | El 9oufiya | طربوش مطرّز تحطّو العروسة على راسها | tarbouch mtarrez t7ottou el 3arousa 3la rasha
التقريطة | Etta9rita | محرمة تربطها المرا على راسها | ma7rma torbotha el mra 3la rasha
الملية | El Melya | لبسة بلا خياطة تتلفّ وتتشدّ بالخلال | lebsa bla 5yata tetlaff w tetchadd bel 5lel
الخلال | El 5lel | مشبك كبير من الفضّة يشدّ اللبسة | machbek kbir mel fadhdha ychedd ellebsa
الكدرون | El Kadroun | قميص صوف طويل متاع خدمة | 9mis souf twil mta3 5edma
السخاب | Ess5ab | شركة للرقبة ريحتها عنبر وقرنفل | cherka lerra9ba ri7etha 3anbar w 9ronfel
الحرقوس | El 7ar9ous | رسم أسود على اليدين في العرس | rasm aswed 3al yeddin fel 3ers
المردومة | El Mardouma | صبغة سوداء للشعر متاع زمان | sab8a souda lechch3ar mta3 zman
الطفل | Ettfal | طين يغسلو بيه الشعر | tin ya8slou bih echch3ar
الجلوة | Ejjalwa | العروسة تدور بلبستها قدّام المعازيم | el 3arousa tdour b lebsetha 9oddem el m3azim
الجحفة | Ejja7fa | قبّة فوق الجمل تتخبّى فيها العروسة | 9obba fou9 ejjmal tet5abba fiha el 3arousa
الماشطة | El Machta | المرا اللي تزيّن العروسة وتلبّسها | el mra elli tzayyen el 3arousa w tlabbesha
الفداوي | El Fdawi | راجل يحكي الخرافات في القهوة | rajel ya7ki el 5rafet fel 9ahwa
البرّاح | El Barra7 | راجل يدور في الحومة ويعيّط بالأخبار | rajel ydour fel 7ouma w y3ayyet bel a5bar
القربّاجي | El 9erbaji | راجل يبيع الماء في القربة من دار لدار | rajel ybi3 el me fel 9orba men dar l dar
الطرّاح | Ettarra7 | الولد اللي يهزّ خبز الديار للكوشة | el wled elli yhezz 5obz eddyar lel koucha
القلفة | El 9alfa | صنايعي مازال ما ولّاش معلّم | sanay3i mazel ma wallech m3allem
الوقّاف | El Wa99af | اللي يراقب الخدّامة في السانية | elli yra9eb el 5addema fessenya
بوطبيلة | Boutbila | اللي يفيّق الناس للسحور بالطبلة | elli yfaye9 ennes lessa7our bettabla
الدلّال | Eddallel | اللي يبيع بالمزاد في السوق | elli ybi3 bel mazed fessou9
البيليك | El Bilik | متاع الدولة، يعني متاع حتّى حدّ | mta3 eddawla, ya3ni mta3 7atta 7add
المجبى | El Mejba | الضريبة اللي كان ياخذها الباي | edhdhriba elli ken ye5odhha el bey
التويزة | Ettwiza | الجيران يتلمّو يعاونو واحد بلا فلوس | ejjiran yetlammou y3awnou wa7ed bla flous
الخربقة | El 5arb9a | لعبة بالحجر في حفر صغار في التراب | lo3ba bel 7jar fi 7far s8ar fettrab
الزربوط | Ezzarbout | لعبة صغار من اللوح تدور بالخيط | lo3bet s8ar mel lou7 tdour bel 5it
الشقاشق | Echch9ache9 | صنجات حديد متاع جماعة السطنبالي | sanjet 7did mta3 jma3et esstambeli
القنبري | El 9ombri | آلة بالأوتار متاع السطنبالي | ela bel awtar mta3 esstambeli
الويبة | El Wiba | كيل قديم متاع القمح والشعير | kil 9dim mta3 el 9am7 wechch3ir
العولة | El 3oula | ماكلة تتحضّر في الصيف لبقية العام | mekla tet7adhdher fessif l b9iyet el 3am
الملثوث | El Malthouth | كسكسي متاع شعير | kosksi mta3 ch3ir
البرزقان | El Borzgan | كسكسي بالفواكه الشايحة والحليب متاع الكاف | kosksi bel fwakeh echchay7a wel 7lib mta3 el Kef
الفرماس | El Fermes | مشمش شايح | mechmech chaye7
الشريح | Echchri7 | كرموس شايح في الشمس | karmous chaye7 fechchams
البوفريوة | El Boufriwa | فاكية صغيرة ومدوّرة تتحطّ في الحلو | fekya s8ira w mdawra tet7att fel 7lou
الروينة | Erwina | قمح مقلي ومرحي يتشرب بالماء والسكّر | 9am7 ma9li w mer7i yetchreb bel me wessokker
خبز الملّة | 5obz el Malla | خبز يطيب تحت الرماد والرملة | 5obz ytib ta7t errmed werramla
التبروري | Ettabrouri | حبّات ثلج يطيحو كيف الحجر | 7abbet thalj yti7ou kif el 7jar
الشهيلي | Echch-hili | ريح سخون يجي من الصحراء | ri7 s5oun yji messa7ra
قرّة العنز | 9arret el 3anz | أيّامات برد كبير في آخر الشتاء | ayyamet bard kbir fi e5er echchta
غسّالة النوادر | 8assalet Ennwader | أوّل مطرة كبيرة بعد الصيف | awwel matra kbira ba3d essif
`).map(([ar, lt, mar, mlt]) => ({ w: both([ar, lt]), means: both([mar, mlt]) }));
