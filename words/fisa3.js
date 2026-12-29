import { lines, both } from './read.js';

// Things to tell, then to say in one word, then to mime.
export const WORDS = lines(`
كسكسي بالحوت | Kosksi bel 7out
بريكة بالعظمة | Brika bel 3adhma
لبلابي سخون | Leblebi s5oun
كفتاجي | Kaftaji
ملوخية | Mlou5iya
مقرونة حارّة | Ma9rouna 7arra
بمبالوني | Bambalouni
كسكروت بالتنّ | Kaskrout bettonn
هريسة | Hrisa
خبز طابونة | 5obz tabouna
دلّاعة | Della3a
هندي بشوكو | Hendi b choukou
زيت زيتونة | Zit zitouna
تاي بالبندق | Tay bel bondo9
قهوة عربي | 9ahwa 3arbi
عصيدة الزقوقو | 3sidet ezzgougou
بقلاوة | Ba9lawa
صحن تونسي | S7an tounsi
مشموم فلّ | Machmoum fell
كسكاس | Keskes
مهراس | Mehres
كانون | Kanoun
غربال | 8orbel
برّاد التاي | Barrad ettay
قفّة السوق | 9offet essou9
شاشية | Chechiya
سفساري | Safseri
جبّة | Jebba
بلغة | Bal8a
دربوكة | Darbouka
زكرة | Zokra
قفص عصافر | 9fas 3safer
فانوس | Fanous
مصلحة | Maslha
كليماتيزور خاسر | Climatiseur 5aser
تلكوموند ضايعة | Télécommande dhay3a
شارجور التلفون | Chargeur ettalifoun
سلفي جماعي | Selfie jme3i
مفتاح تحت الزربية | Mofta7 ta7t ezzarbiya
شلاكة طايرة | Chleka tayra
كرسي بلاستيك | Korsi plastique
باراسول البحر | Parasol lb7ar
طيّارة ورق | Tayyara wra9
زربوط | Zarbout
بشكليطة | Bechklita
بالون يتنفّس | Balloun yetnaffes
قرنيط | 9arnit
ناموسة في الليل | Namousa fellil
قطّوس الحومة | 9attous el 7ouma
جمل | Jmal
فكرون | Fakroun
سردوك يصيح | Sardouk ysi7
علّوش العيد | 3allouch el 3id
ببّوش | Babbouch
بومة | Bouma
حمار وحش | 7mar wa7ch
دلفين | Dalfin
فلامون روز | Flamant rose
عنكبوت | 3ankbout
نحلة | Na7la
وزغة | Waz8a
زرافة | Zrafa
فيل | Fil
ديناصور | Dinosaure
سيدي بوسعيد | Sidi Bou Said
المدينة العربي | El mdina el 3arbi
سوق العطّارين | Sou9 el 3attarin
قنطرة بنزرت | 9antret Banzart
قصر الجمّ | 9asr ejjem
شطّ الجريد | Chatt ejjrid
جربة | Jerba
طبرقة | Tabar9a
الصحراء | Essa7ra
حمّام عربي | 7ammam 3arbi
كوجينة جدّتي | Koujinet jaddti
سطح الدار | St7 eddar
محطّة اللواج | M7attet el louage
كار معبّية | Kar m3abbya
المترو | El metro
المطار | El matar
طبيب السنين | Tbib essnin
حانوت العطّار | 7anout el 3attar
قهوة الحومة | 9ahwet el 7ouma
ملعب رادس | Mal3eb Rades
الكورنيش | El corniche
السينما | Essinima
حديقة البلفيدير | 7di9et el Belvédère
حمّاص | 7ammas
خبّاز | 5abbaz
حجّام | 7ajjem
شيفور لواج | Chifour louage
بوليس المرور | Boulis el mourour
حارس مرمى | 7ares marma
أربيتر | Arbitre
طبّاخ | Tabba5
خيّاطة | 5ayyata
فلّاح | Falla7
بحّار | Ba77ar
مذيع الميتيو | Moudhi3 el météo
رائد فضاء | Ra2ed fadha2
عروسة | 3rousa
الجارة في الشبّاك | Ejjara fechchobbek
كونترولور الكار | Contrôleur el kar
بوطبيلة | Boutbila
مهرّج | Mouharrej
ساحر | Sa7er
حنبعل | 7annibal
عليسة | 3allisa
ابن خلدون | Ibn 5aldoun
جحا | J7a
السندباد | Essindibed
روبو | Robot
غول | 8oul
يغنّي في الدوش | Y8anni feddouch
يقضي من السوق | Ya9dhi messou9
يصلّح في البارابول | Ysalla7 fel parabole
يدهن في الحيط | Yedhen fel 7it
ينشر في الصابون | Yonchor fessaboun
يقشّر في البصل | Y9achcher fel bsal
يعجن في الخبز | Ya3jen fel 5obz
يعوم على ظهرو | Y3oum 3la dhahrou
يجري ورا الكار | Yejri wra el kar
يتعارك مع ناموسة | Yet3arek m3a namousa
يلوّج على بلاصة للكرهبة | Ylawwej 3la blasa lel karhba
يدزّ في كرهبة | Ydezz fi karhba
يبدّل في عجلة | Ybaddel fi 3ajla
يرقّد في بيبي | Yra99ed fi bébé
يربط في كرافات | Yorbot fi cravate
يشطح في عرس | Yochta7 fi 3ers
يقسم في دلّاعة | Ya9sem fi della3a
يعمل روحو راقد | Ya3mel rou7ou ra9ed
ياكل في الحارّ | Yekel fel 7arr
نسى المو دو باس | Nsa el mot de passe
يحوّت | Y7awwet
يلعب في الشكبّة | Yel3eb fechchkobba
زلق على قشرة بنان | Zle9 3la 9echret banan
يهرب من كلب | Yohrob men kalb
يقيس في صبّاط ضيّق | Y9is fi sabbat dhayya9
أوّل درس في السياقة | Awwel dars fessiya9a
يخبّي في كادو | Y5abbi fi cadeau
يعطس في مكتبة | Ya3tes fi maktba
يلوّج على الريزو | Ylawwej 3arréseau
يركب على جمل | Yarkeb 3la jmal
يلبس في عدسات | Yelbes fi 3adasat
يفيق مخّر | Yfi9 m5a55er
يضحك وحدو | Yadh7ek wa7dou
يستنّى في التاكسي | Yestanna fettaxi
يهزّ في فاليجة ثقيلة | Yhezz fi valija th9ila
ليلة العيد | Lilet el 3id
الحنّة | El 7anna
عرس في الحومة | 3ers fel 7ouma
القايلة | El 9ayla
الشهيلي | Echchhili
طاحت الكونكسيون | Ta7et el connexion
تقصّ الماء | T9ass elma
نتيجة الباك | Natijet el bac
العودة المدرسية | El 3awda el madrsiya
صفّ طويل | Saff twil
فاتورة الضوّ | Factouret edhdhaw
عيد ميلاد | 3id milad
نومة بعد الغداء | Nouma ba3d el 8da
كورة في الحومة | Koura fel 7ouma
غمّيضة | 8ommidha
خربقة | 5arb9a
مسلسل رمضان | Mousalsel Romdhan
صندوق العروسة | Sandou9 el 3rousa
ضربة جزاء | Dharbet jaza2
مطر في الصيف | Mtar fessif
كشف السكر | Kachf essokkor
سرّ خرج في الفاميليا | Serr 5raj fel familia
كلمة السرّ متاع الويفي | Kelmet esserr mta3 el wifi
ضيف جا بلا موعد | Dhif ja bla maw3ed
صورة البطاقة | Soret el bita9a
تصفيرة الأربيتر | Tasfiret l arbitre
قهوة بلا سكّر | 9ahwa bla sokkor
كاس تاي طاح | Kes tay ta7
قصّة قبل النوم | 9ossa 9bal ennoum
شمّ النسيم | Chamm ennasim
حلمة غريبة | 7elma 8riba
`).map((x) => ({ w: both(x) }));

// Said by Si Bambalouni when a word has to be mimed. Jokes, not rules: nobody checks.
export const DARES = lines(`
مثّلها كإنّك في كار معبّية! | Mathelha ka2ennek fi kar m3abbya!
مثّلها كإنّك في قلب القايلة، 45 درجة. | Mathelha ka2ennek fi 9alb el 9ayla, 45 daraja.
مثّلها كإنّ جدّتك راقدة في البيت اللي بحذاك. | Mathelha ka2enn jaddtek ra9da fel bit elli ba7dhek.
مثّلها كإنّك في فيلم مصري قديم. | Mathelha ka2ennek fi film masri 9dim.
مثّلها كإنّك واقف في الماء البارد. | Mathelha ka2ennek wa9ef fel ma el bered.
مثّلها كإنّك تستنّى في نتيجة الباك. | Mathelha ka2ennek testanna fi natijet el bac.
مثّلها كإنّك في مسلسل رمضان، الحلقة اللخّرة. | Mathelha ka2ennek fi mousalsel Romdhan, el 7al9a ell5ra.
مثّلها كإنّ في يدّك صحن بريك سخون. | Mathelha ka2enn fi yeddek s7an brik s5oun.
مثّلها كإنّك تجري باش تلحق على اللواج. | Mathelha ka2ennek tejri bech tel7a9 3al louage.
مثّلها كإنّك روبو طاحتلو الباتري. | Mathelha ka2ennek robot ta7etlou el batterie.
مثّلها كإنّك مذيع في نشرة الأخبار. | Mathelha ka2ennek moudhi3 fi nachret el a5bar.
مثّلها كإنّ الكاميرا كاشي شاعلة. | Mathelha ka2enn el caméra cachée cha3la.
`).map(both);
