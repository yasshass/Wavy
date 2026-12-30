import { lines } from './read.js';

// A card is anybody of the first list doing anything of the second: 72 x 57 cards.
// The second list is guessed with yes or no questions while a clock runs: one simple thing that
// everybody does, without a second detail to find ("swims", not "learns to swim in August").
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
راقد / راقدة | ra9ed / ra9da
ياكل / تاكل | yekel / tekel
يعوم / تعوم | y3oum / t3oum
يجري / تجري | yejri / tejri
يشطح / تشطح | yochta7 / tochta7
يغنّي / تغنّي | y8anni / t8anni
يبكي / تبكي | yebki / tebki
يضحك / تضحك | yodh7ek / todh7ek
يطير / تطير | ytir / ttir
ينقّز / تنقّز | yna99ez / tna99ez
يشخر / تشخر | yoch5or / toch5or
يعطس / تعطس | ya3tes / ta3tes
يعيّط / تعيّط | y3ayyet / t3ayyet
يصفّق / تصفّق | ysaffe9 / tsaffe9
يصفّر / تصفّر | ysaffer / tsaffer
يتمشّى / تتمشّى | yetmachcha / tetmachcha
يتخبّى / تتخبّى | yet5abba / tet5abba
يتشمّس / تتشمّس | yetchammes / tetchammes
يتزحلق / تتزحلق | yetza7le9 / tetza7le9
يدوّش / تدوّش | ydawwech / tdawwech
يطيّب / تطيّب | ytayyeb / ttayyeb
يكنس / تكنس | yoknes / toknes
يخيّط / تخيّط | y5ayyet / t5ayyet
يرسم / ترسم | yorsom / torsom
يكتب / تكتب | yekteb / tekteb
يحوّت / تحوّت | y7awwet / t7awwet
يعرّس / تعرّس | y3arres / t3arres
مسافر / مسافرة | msefer / msefra
يعمل في الرياضة / تعمل في الرياضة | ya3mel ferriyadha / ta3mel ferriyadha
يلعب في الكورة / تلعب في الكورة | yel3eb fel koura / tel3eb fel koura
يلعب في الكارطة / تلعب في الكارطة | yel3eb fel carta / tel3eb fel carta
يلعب في التنس / تلعب في التنس | yel3eb fettennis / tel3eb fettennis
يضرب في الدربوكة / تضرب في الدربوكة | yodhrob feddarbouka / todhrob feddarbouka
يسوق في كرهبة / تسوق في كرهبة | ysou9 fi karhba / tsou9 fi karhba
راكب على بسكلات / راكبة على بسكلات | rakeb 3la bisklet / rakba 3la bisklet
يستنّى في الكار / تستنّى في الكار | yestanna fel kar / testanna fel kar
طالع في الدروج / طالعة في الدروج | tale3 feddrouj / tal3a feddrouj
يتسلّق في شجرة / تتسلّق في شجرة | yetsalla9 fi chajra / tetsalla9 fi chajra
يشرب في القهوة / تشرب في القهوة | yochrob fel 9ahwa / tochrob fel 9ahwa
يغسل في الماعن / تغسل في الماعن | ya8sel fel me3en / ta8sel fel me3en
يغسل في سنّيه / تغسل في سنّيها | ya8sel fi sennih / ta8sel fi senniha
يمشط في شعرو / تمشط في شعرها | yomchot fi cha3rou / tomchot fi cha3rha
يحدّد في الصابون / تحدّد في الصابون | y7added fessaboun / t7added fessaboun
يسقي في النوّار / تسقي في النوّار | yes9i fennawwar / tes9i fennawwar
يقضي في المرشي / تقضي في المرشي | ya9dhi fel marchi / ta9dhi fel marchi
يعدّ في الفلوس / تعدّ في الفلوس | y3odd fel flous / t3odd fel flous
يحكي في التلفون / تحكي في التلفون | ya7ki fettalifoun / ta7ki fettalifoun
يتفرّج في التلفزة / تتفرّج في التلفزة | yetfarrej fettalvza / tetfarrej fettalvza
يتصوّر في سلفي / تتصوّر في سلفي | yetsawwer fi selfie / tetsawwer fi selfie
يخدم على الأورديناتور / تخدم على الأورديناتور | ye5dem 3al ordinateur / te5dem 3al ordinateur
يقرا في كتاب / تقرا في كتاب | ya9ra fi kteb / ta9ra fi kteb
يعدّي في الامتحان / تعدّي في الامتحان | y3addi fel imti7an / t3addi fel imti7an
يحكي في نكتة / تحكي في نكتة | ya7ki fi nokta / ta7ki fi nokta
يدقّ على الباب / تدقّ على الباب | ydo99 3al beb / tdo99 3al beb
يدقّ في مسمار / تدقّ في مسمار | ydo99 fi mosmar / tdo99 fi mosmar
يدهن في الحيط / تدهن في الحيط | yedhen fel 7it / tedhen fel 7it
يطفّي في الشمع / تطفّي في الشمع | ytaffi fechchma3 / ttaffi fechchma3
`).map(([ar, lt]) => ({ ar: ar.split(' / '), lt: lt.split(' / ') }));
