import { lines, both } from './read.js';

// سرّ بنقطة: questions whose answer is somebody at the table. The name is said out loud and the
// question stays secret, so every one of them must be fun to be the answer to: habits and talents,
// never looks, money or health. One a line: Arabic | Latin
const FAMILY = `
شكون فينا يجي متأخّر حتّى لعرسو؟ | Chkoun fina yji met2a55er 7atta l 3orsou?
شكون فينا ينجّم يبيع الثلج لدبّ أبيض؟ | Chkoun fina ynajjem ybi3 ethelj l debb abyedh?
شكون فينا ياكل آخر بريكة بلا ما يسأل؟ | Chkoun fina yekel e5er brika bla ma yes2el?
شكون فينا يلوّج على مفاتحو وهي في يدّو؟ | Chkoun fina ylawwej 3la mfet7ou w hiya fi yeddou?
شكون فينا تهزّو معاك لجزيرة فارغة؟ | Chkoun fina thezzou m3ak l jazira far8a?
شكون فينا يضحك قبل ما يكمّل النكتة؟ | Chkoun fina yadh7ek 9bal ma ykammel ennokta?
شكون فينا كان يولّي رئيس، يعطينا عطلة؟ | Chkoun fina ken ywalli ra2is, ya3tina 3otla?
شكون فينا يحكي مع التلفزة؟ | Chkoun fina ye7ki m3a ettalvza?
شكون فينا يطيّب أحسن ماكلة؟ | Chkoun fina ytayyeb a7sen mekla?
شكون فينا ينجّم يحرق حتّى الماء؟ | Chkoun fina ynajjem ya7re9 7atta el me?
شكون فينا يعرف أخبار الحومة الكل؟ | Chkoun fina ya3ref a5bar el 7ouma elkoll?
شكون فينا عمرو ما جاوب في التلفون من أوّل مرّة؟ | Chkoun fina 3omrou ma jeweb fettalifoun men awwel marra?
شكون فينا يبكي في الأفلام؟ | Chkoun fina yebki fel aflem?
شكون فينا تعطيه سرّ وترقد مرتاح؟ | Chkoun fina ta3tih serr w tor9ed merta7?
شكون فينا يرقد في أي بلاصة؟ | Chkoun fina yor9ed fi ay blasa?
شكون فينا يقول خمسة دقايق ويجي بعد ساعة؟ | Chkoun fina y9oul 5amsa d9aye9 w yji ba3d se3a?
شكون فينا يحبّ يربح حتّى ضدّ الصغار؟ | Chkoun fina y7ebb yerba7 7atta dhodd ess8ar?
شكون فينا يلقى حلّ لكل مشكلة؟ | Chkoun fina yal9a 7all l kol mochkla?
شكون فينا يشطح الأوّل في العرس؟ | Chkoun fina yochta7 el louwel fel 3ers?
شكون فينا ضحكتو تتسمع من آخر الشارع؟ | Chkoun fina dho7ktou tetsma3 men e5er echchera3?
شكون فينا يستاهل تمثال في وسط البلاد؟ | Chkoun fina yestehel temthel fi west el bled?
شكون فينا يشري أي حاجة كان فيها تخفيض؟ | Chkoun fina yechri ay 7aja ken fiha ta5fidh?
شكون فينا ينجّم يعيش جمعة بلا تلفون؟ | Chkoun fina ynajjem y3ich jem3a bla talifoun?
شكون فينا يحكي مع القطاطس؟ | Chkoun fina ye7ki m3a el 9tates?
شكون فينا تعيّطلو كي تتعطّل الكرهبة؟ | Chkoun fina t3ayyetlou ki tet3attel el karhba?
شكون فينا ينسى حتّى عيد ميلادو؟ | Chkoun fina yensa 7atta 3id miledou?
شكون فينا يعطي أحسن نصيحة؟ | Chkoun fina ya3ti a7sen nsi7a?
شكون فينا ينجّم يربح مسابقة متاع طبخ؟ | Chkoun fina ynajjem yerba7 mosab9a mta3 tab5?
شكون فينا يغنّي بالعالي وما يهمّو في حدّ؟ | Chkoun fina y8anni bel 3ali w ma yhemmou fi 7add?
شكون فينا يفيق بكري حتّى في العطلة؟ | Chkoun fina yfi9 bekri 7atta fel 3otla?
شكون فينا ينجّم يحكي ساعة بلا ما يتنفّس؟ | Chkoun fina ynajjem ye7ki se3a bla ma yetnaffes?
شكون فينا يهزّ الدار الكل معاه في السفر؟ | Chkoun fina yhezz eddar elkoll m3ah fessafar?
شكون فينا ديما عندو حاجة تتاكل في جيبو؟ | Chkoun fina dima 3andou 7aja tettekel fi jibou?
شكون فينا يعمل روحو فاهم وهو ما فهم شي؟ | Chkoun fina ya3mel rou7ou fehem w houwa ma fhem chay?
شكون فينا ينجّم يولّي نجم على الإنترنت؟ | Chkoun fina ynajjem ywalli nejm 3al internet?
شكون فينا يخلّص القهوة قبل الكل؟ | Chkoun fina y5alles el 9ahwa 9bal el kol?
شكون فينا يختفي كي يجي وقت الماعن؟ | Chkoun fina ye5tfi ki yji wa9t el me3en?
شكون فينا يخاف من قرلّو ويعمل روحو بطل؟ | Chkoun fina y5af men 9rallou w ya3mel rou7ou batal?
شكون فينا يحفظ الغنايات القديمة الكل؟ | Chkoun fina ya7fedh el 8neyet el 9dima elkoll?
شكون فينا يصلّح كل شي بالسكوتش؟ | Chkoun fina ysalla7 kol chay bel scotch?
شكون فينا تحبّو يكون جارك؟ | Chkoun fina t7ebbou ykoun jarek?
شكون فينا يكتب ميساج طويل كيف الكتاب؟ | Chkoun fina yekteb message twil kif el kteb?
شكون فينا يبعث أطول فوكال؟ | Chkoun fina yeb3ath atwel vocal?
شكون فينا يضيع والخريطة في يدّو؟ | Chkoun fina ydhi3 wel 5arita fi yeddou?
شكون فينا يعمل أحسن تاي؟ | Chkoun fina ya3mel a7sen tay?
شكون فينا كان يقعد في الصفّ الأوّل؟ | Chkoun fina ken yo93od fessaff el louwel?
شكون فينا ينجّم يقنّع أمّك بأي حاجة؟ | Chkoun fina ynajjem y9anna3 ommek b ay 7aja?
شكون فينا يقسم معاك آخر طرف شكلاطة؟ | Chkoun fina ya9sem m3ak e5er taraf chokla?
شكون فينا يتغشّش كي يخسر في الكارطة؟ | Chkoun fina yet8achech ki ye5ser fel carta?
شكون فينا يبدا الرياضة كل نهار اثنين؟ | Chkoun fina yebda erriyadha kol nhar ethnin?
شكون فينا يفيّق الدار الكل كي يقوم؟ | Chkoun fina yfayya9 eddar elkoll ki y9oum?
شكون فينا قلبو أبيض كيف الحليب؟ | Chkoun fina 9albou abyedh kif el 7lib?
شكون فينا يحلّ الثلاّجة، يغزر فيها ويسكّرها؟ | Chkoun fina y7ell ethallaja, yo8zor fiha w ysakkerha?
شكون فينا حياتو تستاهل فيلم؟ | Chkoun fina 7yetou testehel film?
شكون فينا يعرف يسكّت أي صغير يبكي؟ | Chkoun fina ya3ref ysakket ay s8ir yebki?
شكون فينا يكمّل جملتك قبل ما تكمّلها إنتي؟ | Chkoun fina ykammel jomltek 9bal ma tkammelha enti?
شكون فينا ما يسيّبش التيليكوماند؟ | Chkoun fina ma ysayyebch ettelecommande?
شكون فينا يربح ديما في الغمّيضة؟ | Chkoun fina yerba7 dima fel 8ommidha?
شكون فينا ينسى علاش دخل للبيت؟ | Chkoun fina yensa 3lech d5al lel bit?
شكون فينا يقول شبعت وياكل من صحنك؟ | Chkoun fina y9oul chba3t w yekel men sa7nek?
شكون فينا يحفظ أعياد الميلاد الكل؟ | Chkoun fina ya7fedh a3yed el miled elkoll?
شكون فينا تلقاه كل ما تحتاجو؟ | Chkoun fina tal9ah kol ma te7tejou?
شكون فينا يسافر بلا ما يعرف وين ماشي؟ | Chkoun fina ysafer bla ma ya3ref win mechi?
شكون فينا يحكي مع الكرهبة باش تمشي؟ | Chkoun fina ye7ki m3a el karhba bech temchi?
شكون فينا يصوّر الماكلة قبل ما يذوقها؟ | Chkoun fina ysawwer el mekla 9bal ma ydhou9ha?
شكون فينا يخرج يشري خبزة ويروّح بحانوت كامل؟ | Chkoun fina yo5roj yechri 5obza w yrawwa7 b 7anout kemel?
شكون فينا يضحك في الوقت الغالط؟ | Chkoun fina yadh7ek fel wa9t el 8alet?
شكون فينا يعمل المدرّب قدّام التلفزة؟ | Chkoun fina ya3mel el mdarreb 9oddem ettalvza?
شكون فينا يستنّى الكسكسي مالصباح؟ | Chkoun fina yestanna el kosksi messbe7?
شكون فينا يعرف يقلّد الناس الكل؟ | Chkoun fina ya3ref y9alled ennes elkoll?
شكون فينا تجيه فكرة مجنونة في نصف الليل؟ | Chkoun fina tjih fekra majnouna fi nosf ellil?
شكون فينا تخلّي عندو قطّوسك وتسافر؟ | Chkoun fina t5alli 3andou 9attousek w tsafer?
شكون فينا يعاود نفس الحكاية ميّة مرّة؟ | Chkoun fina y3awed nafs el 7keya myat marra?
شكون فينا عندو الزهر في كل شي؟ | Chkoun fina 3andou ezzhar fi kol chay?
شكون فينا يعدّي ساعة في الدوش؟ | Chkoun fina y3addi se3a fel douche?
شكون فينا يحلّ الكادو قبل وقتو؟ | Chkoun fina y7ell el cadeau 9bal wa9tou?
شكون فينا يدبّر راسو في بلاد ما يعرفهاش؟ | Chkoun fina ydabber rasou fi bled ma ya3refhech?
شكون فينا يفيق في الليل باش ياكل؟ | Chkoun fina yfi9 fellil bech yekel?
شكون فينا يعرف الجواب وما يقولش؟ | Chkoun fina ya3ref el jaweb w ma y9oulch?
شكون فينا يعمل أحسن مقالب؟ | Chkoun fina ya3mel a7sen ma9aleb?
شكون فينا يشدّ الصفّ وما يتغشّش أبدا؟ | Chkoun fina ychedd essaff w ma yet8achech abadan?
شكون فينا ينجّم يكون جاسوس؟ | Chkoun fina ynajjem ykoun jasous?
`;
// Only when the host picks the level of friends.
const FRIENDS = `
شكون فينا يكتب للإكس في نصف الليل؟ | Chkoun fina yekteb lel ex fi nosf ellil?
شكون فينا يقعد في السهرية حتّى للفجر؟ | Chkoun fina yo93od fessahreya 7atta lel fjer?
شكون فينا يعطي للعرف أغرب عذر؟ | Chkoun fina ya3ti lel 3orf a8rab 3dher?
شكون فينا يطيح في الحبّ كل جمعة؟ | Chkoun fina yti7 fel 7obb kol jem3a?
شكون فينا يعسّ على الإكس في الأنستغرام؟ | Chkoun fina y3ess 3al ex fi Instagram?
شكون فينا يصرف الشهرية في يومين؟ | Chkoun fina yosrof echchahreya fi youmin?
شكون فينا عندو كونت سرّي؟ | Chkoun fina 3andou compte serri?
شكون فينا يتزوّج في لاس فيغاس؟ | Chkoun fina yetzawwej fi Las Vegas?
شكون فينا يقول: آخر وحدة ونروّح، ويقعد؟ | Chkoun fina y9oul: e5er wa7da w nrawwa7, w yo93od?
شكون فينا يعمل روحو مريض باش ما يخدمش؟ | Chkoun fina ya3mel rou7ou mridh bech ma ye5demch?
شكون فينا يبعث الميساج للعبد الغالط؟ | Chkoun fina yeb3ath el message lel 3abd el 8alet?
شكون فينا يعمل كابتور لكل حكاية؟ | Chkoun fina ya3mel capture l kol 7keya?
شكون فينا يقرا الميساج وما يجاوبش؟ | Chkoun fina ya9ra el message w ma yjawebch?
شكون فينا يلقى أحسن عذر باش يهرب من ديت؟ | Chkoun fina yal9a a7sen 3dher bech yohrob men date?
شكون فينا تخلّي تلفونك محلول قدّامو؟ | Chkoun fina t5alli talifounek ma7loul 9oddemou?
شكون فينا يولّي فيلسوف بعد نصف الليل؟ | Chkoun fina ywalli faylasouf ba3d nosf ellil?
`;

export const SECRETS = [
  ...lines(FAMILY).map((x) => ({ w: both(x) })),
  ...lines(FRIENDS).map((x) => ({ w: both(x), friends: true })),
];
