import { lines } from './read.js';

// A card is anybody of the first list doing anything of the second: 72 x 52 cards.
// A line that begins with * is a "she": the second list has both forms, he / she.
export const WHO = lines(`
جمل | Jmal
قطّوس | 9attous
سردوك | Sardouk
حمار | 7mar
فيل | Fil
فكرون | Fakroun
قرنيط | 9arnit
دلفين | Dalfin
ديناصور | Dinosaure
ببّوش | Babbouch
قنفود | 9anfoud
تمساح | Temse7
قرد | 9erd
بطريق | Batri9
علّوش العيد | 3allouch el 3id
* زرافة | Zrafa
* ناموسة | Namousa
* نحلة | Na7la
* بومة | Bouma
* نعامة | N3ama
* دجاجة | Djeja
* سردينة | Sardina
* وزغة | Waz8a
* بقرة | Bagra
أستاذ الرياضيات | Ostedh erriyadhiyat
شيفور لواج | Chifour louage
حارس مرمى | 7ares marma
أربيتر | Arbitre
طبيب السنين | Tbib essnin
بوليس المرور | Boulis el mourour
حمّاص | 7ammas
مذيع الأخبار | Moudhi3 el a5bar
رائد فضاء | Ra2ed fadha2
عريس | 3ris
الملك | El malek
حجّام | 7ajjem
طبّاخ | Tabba5
مصوّر الأعراس | Msawwer el a3res
بوسطاجي | Boustaji
ساحر | Sa7er
غول | 8oul
روبو | Robot
مومياء | Moumya
حنبعل | 7annibal
جحا | J7a
* عروسة | 3rousa
* جدّتي | Jaddti
* خالتي | 5alti
* الجارة | Ejjara
* معلّمة | M3allma
* بيّاعة خبز | Bayya3et 5obz
* فنّانة أوبرا | Fannanet opéra
* عليسة | 3allisa
* مديرة البنك | Moudiret el banque
كسكاس | Keskes
كانون | Kanoun
برّاد تاي | Barrad tay
مقروض | Ma9roudh
هندي | Hendi
كليماتيزور | Climatiseur
تلفون قديم | Talifoun 9dim
كرسي بلاستيك | Korsi plastique
مكوى | Makwa
طابع بريدي | Tabe3 baridi
* بريكة | Brika
* دلّاعة | Della3a
* هريسة | Hrisa
* بيتزا | Pizza
* ثلّاجة | Thallaja
* مخدّة | M5adda
* شلاكة | Chleka
* تلفزة | Talvza
`).map(([ar, lt]) => ({ ar: ar.replace('* ', ''), lt, f: ar.startsWith('*') }));

export const DOES = lines(`
يسوق في كار / تسوق في كار | ysou9 fi kar / tsou9 fi kar
يغنّي في الدوش / تغنّي في الدوش | y8anni feddouch / t8anni feddouch
ضيّع مفتاح الدار / ضيّعت مفتاح الدار | dhayya3 mofta7 eddar / dhayy3et mofta7 eddar
يشطح في عرس / تشطح في عرس | yochta7 fi 3ers / tochta7 fi 3ers
يخاف من الناموس / تخاف من الناموس | y5af mennamous / t5af mennamous
يتعلّم في العومان / تتعلّم في العومان | yet3allem fel 3ouman / tet3allem fel 3ouman
يبيع في الفريكاسي / تبيع في الفريكاسي | ybi3 fel fricassé / tbi3 fel fricassé
يشخر في الطيّارة / تشخر في الطيّارة | yoch5or fettayyara / toch5or fettayyara
يلوّج على الويفي / تلوّج على الويفي | ylawwej 3al wifi / tlawwej 3al wifi
يستنّى في اللواج / تستنّى في اللواج | yestanna fel louage / testanna fel louage
يلعب في حارس مرمى / تلعب في حارسة مرمى | yel3eb fi 7ares marma / tel3eb fi 7arset marma
ياكل الهريسة بالمغرفة / تاكل الهريسة بالمغرفة | yekel el hrisa bel mo8rfa / tekel el hrisa bel mo8rfa
يبكي على مسلسل / تبكي على مسلسل | yebki 3la mousalsel / tebki 3la mousalsel
يتصوّر في سلفي / تتصوّر في سلفي | yetsawwer fi selfie / tetsawwer fi selfie
نسى المو دو باس / نسات المو دو باس | nsa el mot de passe / nset el mot de passe
يطيّب في الملوخية / تطيّب في الملوخية | ytayyeb fel mlou5iya / ttayyeb fel mlou5iya
يحدّد في الصابون / تحدّد في الصابون | y7added fessaboun / t7added fessaboun
عامل رجيم / عاملة رجيم | 3amel régime / 3amla régime
ما يحبّش نهار الاثنين / ما تحبّش نهار الاثنين | ma y7ebbech nhar lethnin / ma t7ebbech nhar lethnin
يبيع باراسولات في الصحراء / تبيع باراسولات في الصحراء | ybi3 parasolet fessa7ra / tbi3 parasolet fessa7ra
يضرب في الدربوكة / تضرب في الدربوكة | yodhrob feddarbouka / todhrob feddarbouka
يقرا في الأنقليزية / تقرا في الأنقليزية | ya9ra fel anglais / ta9ra fel anglais
ربح في اللوتو / ربحت في اللوتو | rba7 fel loto / rab7et fel loto
ضايع في المدينة العربي / ضايعة في المدينة العربي | dhaye3 fel mdina el 3arbi / dhay3a fel mdina el 3arbi
راكب على سكيت / راكبة على سكيت | rakeb 3la skate / rakba 3la skate
يخاف من العلوّ / تخاف من العلوّ | y5af mel 3low / t5af mel 3low
يرقد وهو واقف / ترقد وهي واقفة | yor9ed w houa wa9ef / tor9ed w hiya wa9fa
ما ينجّمش يحبس الضحك / ما تنجّمش تحبس الضحك | ma ynajjemch ya7bes edhdho7k / ma tnajjemch ta7bes edhdho7k
يكتب في الشعر / تكتب في الشعر | yekteb fechch3ar / tekteb fechch3ar
يعطس بلا توقّف / تعطس بلا توقّف | ya3tes bla tawa99of / ta3tes bla tawa99of
يعدّي في البرمي / تعدّي في البرمي | y3addi fel permis / t3addi fel permis
يلوّج على باركينغ / تلوّج على باركينغ | ylawwej 3la parking / tlawwej 3la parking
لابس سفساري / لابسة سفساري | lebes safseri / lebsa safseri
هازّ دلّاعة على كتفو / هازّة دلّاعة على كتفها | hezz della3a 3la ketfou / hezza della3a 3la ketfha
واحل في الأسانسور / واحلة في الأسانسور | wa7el fel ascenseur / wa7la fel ascenseur
يجري ورا الطيّارة / تجري ورا الطيّارة | yejri wra ettayyara / tejri wra ettayyara
ياكل في الكاكي قدّام فيلم / تاكل في الكاكي قدّام فيلم | yekel fel kaki 9oddem film / tekel fel kaki 9oddem film
عند طبيب السنين / عند طبيب السنين | 3and tbib essnin / 3and tbib essnin
لابس مونطو في أوت / لابسة مونطو في أوت | lebes manteau fi out / lebsa manteau fi out
يدزّ في كرهبة / تدزّ في كرهبة | ydezz fi karhba / tdezz fi karhba
يعمل في اليوغا / تعمل في اليوغا | ya3mel fel yoga / ta3mel fel yoga
يقدّم في نشرة الأخبار / تقدّم في نشرة الأخبار | y9addem fi nachret el a5bar / t9addem fi nachret el a5bar
يحكي مع النوّار / تحكي مع النوّار | ya7ki m3a ennawwar / ta7ki m3a ennawwar
يلوّج على فردة كلسيطة / تلوّج على فردة كلسيطة | ylawwej 3la fardet kalsita / tlawwej 3la fardet kalsita
مسافر للقمرة / مسافرة للقمرة | msefer lel 9amra / msefra lel 9amra
يلعب في الغمّيضة / تلعب في الغمّيضة | yel3eb fel 8ommidha / tel3eb fel 8ommidha
يعطي في درس تدارك / تعطي في درس تدارك | ya3ti fi dars tadarok / ta3ti fi dars tadarok
يتزحلق على الثلج / تتزحلق على الثلج | yetza7le9 3aththalj / tetza7le9 3aththalj
يحوّت في البانيو / تحوّت في البانيو | y7awwet fel banyou / t7awwet fel banyou
يشرب في التاي مع جدّتي / تشرب في التاي مع جدّتي | yochrob fettay m3a jaddti / tochrob fettay m3a jaddti
ينظّم في المرور / تنظّم في المرور | ynadhdhem fel mourour / tnadhdhem fel mourour
يستنّى في الكسكسي / تستنّى في الكسكسي | yestanna fel kosksi / testanna fel kosksi
`).map(([ar, lt]) => ({ ar: ar.split(' / '), lt: lt.split(' / ') }));
