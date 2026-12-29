// تشنشينة: riddles. One a line: the riddle, then its answer, without "el".
// Arabic riddle | Latin riddle | Arabic answer | Latin answer
import { lines } from './read.js';

export const RIDDLES = lines(`
تاكل كل شي وما تشبعش، وكان شربت تموت. | Tekel kol chay w ma techba3ch, w ken cherbet tmout. | نار | Nar
كل ما تاخذ منها، تكبر. | Kol ma te5ou menha, tekber. | حفرة | 7ofra
عندو سنّين، وما يعضّش. | 3andou sennin, w ma y3adhech. | مشط | Mocht
يبكي بلا عينين، ويمشي بلا ساقين. | Yebki bla 3inin, w yemchi bla sa9in. | سحاب | S7ab
كل ما تنشّفك، تتبلّ هي. | Kol ma tnachfek, tetball hiya. | منشفة | Manchfa
عندها مدن بلا ديار، وبحور بلا ماء. | 3andha modon bla dyar, w b7our bla me. | خريطة | 5arita
ديما جاية، وعمرها ما وصلت. | Dima jeya, w 3morha ma weslet. | غدوة | 8odwa
كي تسمّيه، تكسّرو. | Ki tsammih, tkassrou. | سكات | Skat
ليك إنتي، والناس تستعملو أكثر منّك. | Lik enti, wennes testa3mlou akther mennek. | إسمك | Esmek
كل عام يزيد واحد، وما ينقص أبدا. | Kol 3am yzid wa7ed, w ma yon9es abadan. | عمر | 3mor
إنتي تقشّر فيها، وإنتي اللي تبكي. | Enti t9achcher fiha, w enti elli tebki. | بصلة | Basla
تمشي الليل والنهار، وما تبعدش مالحيط. | Temchi ellil wennhar, w ma teb3edch mel 7it. | منقالة | Mongala
عندها رقبة، وما عندهاش راس. | 3andha ra9ba, w ma 3andhech ras. | دبّوزة | Dabbouza
عندو ورقات وموش شجرة، ويحكي وما عندوش فمّ. | 3andou war9at w mouch chajra, w ye7ki w ma 3andouch fomm. | كتاب | Kteb
ماشي معاك في الشمس، ويهرب كي تغيب. | Mechi m3ak fechchams, w yohrob ki t8ib. | ظلّ | Dhell
كي تطيح الأولى، يطيحو خواتها الكل. | Ki tti7 el loula, yti7ou 5watha elkoll. | دومينو | Domino
زوز خوات يمشيو مع بعضهم العمر الكل، وما يتلاقاوش. | Zouz 5wet yemchiw m3a ba3dhhom el 3mor elkoll, w ma yetle9awch. | سكّة ترينو | Sekket trino
تدخلّو من باب واحد، وتخرج من زوز. | Tod5ollou men beb wa7ed, w to5roj men zouz. | سروال | Serwel
عندها عين وحدة، وما تشوفش. | 3andha 3in wa7da, w ma tchoufch. | إبرة | Ebra
دار بلا بيبان وبلا شبابك، ومولاها من داخل. | Dar bla biben w bla chbabek, w moulaha men de5el. | عظمة | 3adhma
القبّة خضراء، والدار حمراء، والسكّان كحل. | El 9obba 5adhra, weddar 7amra, wessokken ko7ol. | دلّاعة | Della3a
مية بنت في بيت وحدة، والكل لابسين أحمر. | Myet bent fi bit wa7da, welkoll lebsin a7mer. | رمّانة | Rommana
عندو فرش وما يرقدش، ويجري وما عندوش ساقين. | 3andou farch w ma yor9odch, w yejri w ma 3andouch sa9in. | واد | Wed
عندو برشا مفاتح، وما يحلّ حتّى باب. | 3andou barcha mfete7, w ma y7all 7atta beb. | بيانو | Piano
كي تحتاجها ترميها، وكي تكمّل تلمّها. | Ki te7tejha tarmiha, w ki tkammel tlemmha. | شبكة | Chabka
تتولد طويلة وتموت قصيرة، وتبكي وهي تضوّي. | Tetwled twila w tmout 9sira, w tebki w hiya tdhawwi. | شمعة | Cham3a
في الماء يذوب، وفي الماكلة لازم، وكان زاد فسّد كل شي. | Fel me ydhoub, w fel mekla lezem, w ken zed fassed kol chay. | ملح | Mel7
في الصيف لابسة، وفي الشتاء عريانة. | Fessif lebsa, w fechchta 3aryana. | شجرة | Chajra
خفيف كيما الريشة، وأقوى واحد ما يشدّوش خمسة دقايق. | 5fif kima erricha, w a9wa wa7ed ma ycheddouch 5amsa d9aye9. | نفس | Nfas
زوز شبابك، يتسكّرو وحدهم كل ليلة. | Zouz chbabek, yetsakkrou wa7adhom kol lila. | عينين | 3inin
32 فارس لابسين أبيض، يطحنو النهار الكل. | 32 fares lebsin abyedh, yat7nou ennhar elkoll. | سنّين | Sennin
زوز خوات والجبل بيناتهم، عمرهم ما شافو بعضهم. | Zouz 5wet wejjbal binethom, 3morhom ma chefou ba3dhhom. | وذنين | Wednin
كل ما ضربوه، الناس تشطح. | Kol ma dharbouh, ennes techta7. | طبل | Tbal
عندو راس وسنّين، وما يعضّش. أما ريحتو تعضّ. | 3andou ras w sennin, w ma y3adhech. Ama ri7tou t3adh. | ثوم | Thoum
يهبط يضحك، ويطلع يبكي. | Yahbet yadh7ek, w yatla3 yebki. | سطل | Stal
يرقد بحذاك، يفيق قبلك، وياكل الضوء. | Yor9ed b7dhek, yfi9 9ablek, w yekel edhdhaw. | تليفون | Telifoun
4 ساقين وما تمشيش، والعايلة الكل تتلمّ عليها. | 4 sa9in w ma temchich, wel 3ayla elkoll tetlamm 3liha. | طاولة | Tawla
عندو ظهر وساقين، وما يمشي وما يرقد. | 3andou dhhar w sa9in, w ma yemchi w ma yor9ed. | كرسي | Korsi
تدخل مالشبّاك، وما تكسّرش البلّار. | Tod5ol mechchobbek, w ma tkassarch el ballar. | شمس | Chams
مرّة خبزة كاملة، ومرّة طرف برك، وما ذاقها حدّ. | Marra 5obza kemla, w marra taraf bark, w ma dha9ha 7add. | قمرة | 9amra
يمشي وما يرجعش، والناس الكل تقول ما عنديش. | Yemchi w ma yarja3ch, wennes elkoll t9oul ma 3andich. | وقت | Wa9t
لابس مية سورية، وما عندو حتّى زرّ. | Lebes myet sourya, w ma 3andou 7atta zerr. | كرنب | Kromb
يكتب النهار الكل، وما يعرفش يقرا. | Yekteb ennhar elkoll, w ma ya3refch ya9ra. | ستيلو | Stylo
كان عندك، تحبّ تقولو. كان قلتو، ما عادش عندك. | Ken 3andek, t7ebb t9oulou. Ken 9oltou, ma 3adech 3andek. | سرّ | Serr
تعطيها لصاحبك، ولازم تشدّها إنتي. | Ta3tiha l sa7bek, w lezem tcheddha enti. | كلمة | Kelma
قدّ الكمشة، ويعبّي الدار. | 9add el kamcha, w y3abbi eddar. | ضوء | Dhaw
منبّه بلا زرّ، ويفيّق الحومة الكل. | Mnabbeh bla zerr, w yfayya9 el 7ouma elkoll. | سردوك | Sardouk
يمشي بدارو على ظهرو، ويخلّي الثنيّة تلمع. | Yemchi b darou 3la dhahrou, w y5alli ethneya telma3. | ببّوش | Babbouch
تنسج في الركن، بلا صوف، وتستنّى العشاء يجي وحدو. | Tensej ferroken, bla souf, w testanna el 3che yji wa7dou. | رتيلة | Rtila
قدّ الحبّة، تهزّ أثقل منها، وتخدم الصيف الكل. | 9add el 7abba, thezz ath9al menha, w te5dem essif elkoll. | نمّالة | Nammela
الصباح على أربعة، القايلة على زوز، والعشيّة على ثلاثة. | Essbe7 3la arb3a, el 9ayla 3la zouz, wel 3chiya 3la thletha. | إنسان | Ensen
يدخل بلا ما يدقّ، ويقلّب الكتاب وما يقراش. | Yod5ol bla ma ydo99, w y9alleb el kteb w ma ya9rach. | ريح | Ri7
قنطرة بسبعة ألوان، وما تعدّى فوقها حدّ. | 9antra b sab3a alwen, w ma t3adda fou9ha 7add. | قوس قزح | 9ous 9oza7
يهبط أبيض وساكت، ويمشي ماء. | Yahbet abyedh w seket, w yemchi me. | ثلج | Thelj
يعاود كلامك الكل، وما يزيد عليه حتّى كلمة. | Y3awed klemek elkoll, w ma yzid 3lih 7atta kelma. | صدى | Sada
تشوف روحك فيها، أما يمينك ولّى يسار. | Tchouf rou7ek fiha, ama yminek walla ysar. | مراية | Mraya
كل ما ضربوه على راسو، يدخل أكثر. | Kol ma dharbouh 3la rasou, yod5ol akther. | مسمار | Mosmar
يطلعو ويهبطو، وما تحرّكوش من بلاصتهم. | Yatl3ou w yahbtou, w ma t7arrkouch men blasethom. | دروج | Drouj
اليوم الناس الكل تقراها، وغدوة يمسحو بيها البلّار. | Lyoum ennes elkoll ta9raha, w 8odwa yems7ou biha el ballar. | جريدة | Jarida
الفلّاح يستنّاها، والعروسة تخاف منها. | El falle7 yestanneha, wel 3rousa t5af menha. | مطر | Mtar
ساق واقفة وساق تجري، والنتيجة دايرة. | Se9 wa9fa w se9 tejri, wennatija dayra. | كومبا | Compas
الكل ثقب، وتشدّ الماء. | Elkoll tho9b, w tchedd el me. | سفنجة | Sfenja
تحلّو، تغزر فيه، تسكّرو، وترجعلو بعد خمسة دقايق. | T7allou, to8zor fih, tsakkrou, w tarja3lou ba3d 5amsa d9aye9. | فريجيدار | Frigidaire
تخرج فارغة وتروّح معبّية، والجيب بالعكس. | To5roj fer8a w trawwa7 m3abbya, wejjib bel 3aks. | قفّة | 9offa
تمشيلو تاعب، وتخلّيه بالسيف. | Temchilou te3eb, w t5allih bessif. | فرش | Farch
زوز، ياكلو الكيّاس النهار الكل، ويباتو قدّام الباب. | Zouz, yeklou el kayyes ennhar elkoll, w ybetou 9oddem el beb. | صبّاط | Sabbat
كل ما تقسمو مع الناس، يكبر. | Kol ma te9esmou m3a ennes, yekber. | فرح | Far7
مدوّرة، تجي في صندوق مربّع، وتتّاكل مثلّثات. | Mdawra, tji fi sandou9 mrabba3, w tettekel mthallthat. | بيتزا | Pizza
تجي للشطّ، ما يعجبهاش الحال، ترجع. | Tji lechchatt, ma ya3jebhech el 7al, tarja3. | موجة | Mouja
كي يطوال تقصّو، وكي يمشي تبكي عليه. | Ki ytouel t9ossou, w ki yemchi tebki 3lih. | شعر | Ch3ar
النهار الكل يقول «لا لا لا»، والناس تشكرو. | Ennhar elkoll y9oul «la la la», wennes tochkrou. | فنتيلاتور | Ventilateur
تجي بلا عرضة، والضيافة متاعها كلينكس. | Tji bla 3ardha, wedhdhyefa mta3ha kleenex. | نزلة | Nazla
تستنّاها 30 يوم، وتقعد عندك نهارين. | Testanneha 30 youm, w to93od 3andek nharin. | شهرية | Chahriya
تولد بموسطاش، وعمرو ما مشى للحجّام. | Twled b moustache, w 3omrou ma mche lel 7ajjem. | قطّوس | 9attous
يجري ورا الكورة وما يمسهاش، والناس الكل تتغشّش عليه. | Yejri wra el koura w ma ymesshech, wennes elkoll tet8achchech 3lih. | أربيتر | Arbitre
كي الطنجرة تتغشّش، هو اللي يشطح. | Ki ettanjra tet8achchech, houwa elli yechta7. | غطاء | 8te
عندو 3 عينين، يحلّ وحدة وحدة، والكراهب تسمع كلامو. | 3andou 3 3inin, y7all wa7da wa7da, wel krahab tesma3 klemou. | فو روج | Feu rouge
تاكل كل شي نرميوه، وتخرج كل ليلة قدّام الدار. | Tekel kol chay narmiweh, w to5roj kol lila 9oddem eddar. | زبلة | Zebla
راسها أحمر، كي تحكّها تتغشّش. | Rasha a7mer, ki t7okkha tet8achchech. | وقيدة | W9ida
عندها برشا عينين وما تشوفش، والصغار يحبّوها مقلية. | 3andha barcha 3inin w ma tchoufch, wessghar y7ebbouha ma9liya. | بطاطا | Batata
عينيها ديما محلولين، حتّى كي ترقد. | 3iniha dima ma7loulin, 7atta ki tor9ed. | حوتة | 7outa
خضراء كانت، كحلة ولّات، وكي عصروها ضوّات. | 5adhra kenet, ka7la wallet, w ki 3asrouha dhawwet. | زيتونة | Zitouna
تقولك اضحك، تاخذ وجهك، وما ينقص منّك شي. | T9ollek edh7ek, te5ou wejhek, w ma yon9es mennek chay. | كاميرا | Caméra
تاكل الكلاسط زوز زوز، وتردّهم فرد فرد. | Tekel el klaset zouz zouz, w traddhom fard fard. | ماكينة صابون | Makinet saboun
راكبة فوق الخشم، وشادّة في الوذنين. | Rakba fou9 el 5chem, w chadda fel wednin. | مرايات | Mrayet
كسّرها باش تذوقها، تلقى فيها مخّ صغير. | Kassarha bech tdhou9ha, tal9a fiha mo55 s8ir. | زوزة | Zouza
`).map(([ar, lt, answerAr, answerLt]) => ({ q: { ar, lt }, w: { ar: answerAr, lt: answerLt } }));
