import { lines } from './read.js';

// The word = what may not be said to make the others find it.
const list = (text) => text.split(/[،,]/).map((x) => x.trim());

export const FORBIDDEN = lines(`
كسكسي = سميد، خضرة، كسكاس، الجمعة | Kosksi = smid, 5odhra, keskes, ejjem3a
بريكة = عظمة، زيت، ملسوقة، رمضان | Brika = 3adhma, zit, malsou9a, Romdhan
لبلابي = حمص، خبز، هريسة، سخون | Leblebi = 7oms, 5obz, hrisa, s5oun
هريسة = حارّ، فلفل، حمراء، دبّوزة | Hrisa = 7arr, felfel, 7amra, dabbouza
دلّاعة = صيف، حمراء، زرّيعة، ثقيلة | Della3a = sif, 7amra, zarri3a, th9ila
هندي = شوك، غلّة، صيف، يد | Hendi = chouk, 8olla, sif, yedd
بمبالوني = سيدي بوسعيد، سكّر، مدوّر، سخون | Bambalouni = Sidi Bou Said, sokkor, mdawwer, s5oun
مقروض = القيروان، تمر، عسل، حلو | Ma9roudh = El 9irawen, tmar, 3sal, 7lou
تاي = كاس، نعناع، أخضر، برّاد | Tay = kes, na3na3, a5dher, barrad
قهوة = فنجان، نوم، سكّر، تشرب | 9ahwa = fenjen, noum, sokkor, tochrob
زيتونة = شجرة، زيت، أخضر، صفاقس | Zitouna = chajra, zit, a5dher, Sfa9es
طابونة = خبز، نار، سخونة، مدوّرة | Tabouna = 5obz, nar, s5ouna, mdawra
كسكروت = خبز، تنّ، هريسة، ياكل | Kaskrout = 5obz, tonn, hrisa, yekel
شكشوكة = طماطم، عظم، فلفل، طاوة | Chakchouka = tmatem, 3dham, felfel, tawa
تمر = نخلة، دقلة، الجريد، حلو | Tmar = na5la, degla, ejjrid, 7lou
بصلة = دموع، تقشّر، ريحة، سلاطة | Basla = dmou3, t9achcher, ri7a, slata
عسل = نحل، حلو، أصفر، دبّوزة | 3sal = na7l, 7lou, asfer, dabbouza
جمل = صحراء، حدبة، عطش، يركب | Jmal = sa7ra, 7adba, 3tach, yarkeb
فكرون = بالعقل، دار، ظهر، سلحفاة | Fakroun = bel 3a9l, dar, dhahr, sol7feta
قطّوس = مياو، فار، كلب، شنب | 9attous = miaou, far, kalb, chneb
سردوك = صباح، يصيح، دجاجة، ريش | Sardouk = sbe7, ysi7, djeja, rich
ناموسة = تقرص، ليل، صيف، دمّ | Namousa = to9ros, lil, sif, damm
نحلة = عسل، تقرص، نوّارة، أصفر | Na7la = 3sal, to9ros, nawwara, asfer
قرنيط = بحر، ساقين، ثمنية، حوت | 9arnit = b7ar, sa9in, thmanya, 7out
فيل = كبير، خرطوم، وذنين، غابة | Fil = kbir, 5artoum, wednin, 8aba
علّوش = عيد، صوف، يشوي، قرون | 3allouch = 3id, souf, yechwi, 9roun
بومة = ليل، عينين، طير، تطير | Bouma = lil, 3inin, tir, ttir
حوتة = بحر، تعوم، صنّارة، ماء | 7outa = b7ar, t3oum, sennara, ma
الصحراء = رمل، جمل، الجنوب، سخانة | Essa7ra = rmal, jmal, ejjnoub, s5ana
البحر = ماء، تعوم، ملح، صيف | El b7ar = ma, t3oum, mel7, sif
جربة = جزيرة، الجنوب، قنطرة، بحر | Jerba = jzira, ejjnoub, 9antra, b7ar
سيدي بوسعيد = أزرق، أبيض، بمبالوني، قهوة | Sidi Bou Said = azra9, abyedh, bambalouni, 9ahwa
قصر الجمّ = الرومان، قديم، كبير، حجر | 9asr ejjem = erroumen, 9dim, kbir, 7jar
حمّام = سخون، طفل، ماء، يغسل | 7ammam = s5oun, tfal, ma, ya8sel
مطار = طيّارة، سفر، باسبور، فاليجة | Matar = tayyara, safar, passeport, valija
مدرسة = معلّم، تقرا، كرّاسة، تلامذة | Madrsa = m3allem, ta9ra, karrasa, tlamdha
سبيطار = طبيب، مريض، إبرة، فراش | Sbitar = tbib, mridh, ebra, frach
حانوت = يبيع، عطّار، تشري، حومة | 7anout = ybi3, 3attar, techri, 7ouma
كوجينة = طياب، ثلّاجة، أمّ، ماعن | Koujina = tyab, thallaja, omm, me3en
سطح = دار، فوق، صابون، سماء | St7 = dar, fou9, saboun, sma
كار = ركّاب، شيفور، محطّة، صفراء | Kar = rokkab, chifour, m7atta, safra
لواج = بلاصة، ثمنية، سفر، شيفور | Louage = blasa, thmanya, safar, chifour
مترو = سكّة، تونس، أخضر، محطّة | Metro = sekka, Tounes, a5dher, m7atta
طيّارة = سماء، جنحين، مطار، تطير | Tayyara = sma, jen7in, matar, ttir
كرهبة = عجلة، تسوق، مازوط، بيبان | Karhba = 3ajla, tsou9, mazout, biben
بشكليطة = ساقين، عجلة، زوز، تركب | Bechklita = sa9in, 3ajla, zouz, tarkeb
فلوكة = بحر، خشب، بحّار، حوت | Flouka = b7ar, 5chab, ba77ar, 7out
تلفون = تطلب، ألو، شاشة، شارج | Talifoun = totlob, allo, écran, charge
تلفزة = تتفرّج، شاشة، مسلسل، تلكوموند | Talvza = tetfarrej, écran, mousalsel, télécommande
ويفي = كود، أنترنات، ريزو، تلفون | Wifi = code, internet, réseau, talifoun
كليماتيزور = بارد، صيف، سخانة، يخدم | Climatiseur = bered, sif, s5ana, ye5dem
ثلّاجة = بارد، ماكلة، كوجينة، ثلج | Thallaja = bered, mekla, koujina, thalj
مرايا = تشوف، وجه، بلّار، روحك | Mraya = tchouf, wejh, bellar, rou7ek
مفتاح = باب، تسكّر، يحلّ، ضاع | Mofta7 = beb, tsakker, y7ell, dha3
مخدّة = راس، نوم، فراش، رطبة | M5adda = ras, noum, frach, rotba
سحابة = مطر، شتاء، ماء، تحلّ | S7aba = mtar, chte, ma, t7ell
نظّارات = عينين، تشوف، شمس، وجه | Nadhdharat = 3inin, tchouf, chams, wejh
شلاكة = ساقين، بحر، صيف، تلبس | Chleka = sa9in, b7ar, sif, telbes
شاشية = راس، حمراء، صوف، تلبس | Chechiya = ras, 7amra, souf, telbes
صابون = تغسل، يدّين، رغوة، نظيف | Saboun = ta8sel, yeddin, ra8wa, ndhif
شمعة = نار، عيد ميلاد، ضوّ، تشعل | Cham3a = nar, 3id milad, dhaw, tech3al
كتاب = تقرا، ورق، صفحة، مكتبة | Kteb = ta9ra, wra9, saf7a, maktba
دربوكة = تضرب، موسيقى، عرس، طبلة | Darbouka = todhrob, mousi9a, 3ers, tabla
صورة = تلفون، ضحكة، كاميرا، سلفي | Soura = talifoun, dha7ka, caméra, selfie
عرس = عروسة، شطيح، حلو، حفلة | 3ers = 3rousa, chti7, 7lou, 7afla
رمضان = صيام، شهر، شربة، فطور | Romdhan = syam, chhar, chorba, ftour
عيد ميلاد = شمعة، قاتو، كادو، عمر | 3id milad = cham3a, gâteau, cadeau, 3mor
كورة = ساقين، ملعب، بيت، فريق | Koura = sa9in, mal3eb, but, fri9
أربيتر = كورة، تصفيرة، كارطة، ماتش | Arbitre = koura, tasfira, carta, match
طبيب = مريض، سبيطار، دواء، أبيض | Tbib = mridh, sbitar, dwe, abyedh
حجّام = شعر، مقصّ، لحية، راس | 7ajjem = ch3ar, m9ass, le7ya, ras
خبّاز = خبز، كوشة، طحين، صباح | 5abbaz = 5obz, koucha, t7in, sbe7
معلّم = مدرسة، قسم، تلامذة، يقرّي | M3allem = madrsa, 9esm, tlamdha, y9arri
جدّة = خرافة، كبيرة، أمّ، عيلة | Jadda = 5rafa, kbira, omm, 3ila
جار = دار، حيط، حومة، بحذاك | Jar = dar, 7it, 7ouma, ba7dhek
بيبي = صغير، يبكي، حليب، يرقد | Bébé = s8ir, yebki, 7lib, yor9ed
شمس = سخونة، سماء، نهار، صفراء | Chams = s5ouna, sma, nhar, safra
مطر = ماء، شتاء، سماء، سحابة | Mtar = ma, chte, sma, s7aba
قمرة = ليل، سماء، بيضاء، نجوم | 9amra = lil, sma, baydha, njoum
ثلج = أبيض، بارد، عين دراهم، شتاء | Thalj = abyedh, bered, 3in Drahem, chte
قايلة = نوم، غداء، سخانة، راحة | 9ayla = noum, 8da, s5ana, ra7a
حلمة = نوم، ليل، تشوف، راقد | 7elma = noum, lil, tchouf, ra9ed
ضحكة = نكتة، سنين، فرحة، وجه | Dha7ka = nokta, snin, far7a, wejh
سرّ = تقول، حدّ، تخبّي، كلمة | Serr = t9oul, 7add, t5abbi, kelma
كادو = عيد ميلاد، تعطي، تحلّ، ورق | Cadeau = 3id milad, ta3ti, t7ell, wra9
دروج = تطلع، تهبط، دار، ساقين | Drouj = tatla3, tahbet, dar, sa9in
شبّاك = حيط، تحلّ، بلّار، دار | Chobbek = 7it, t7ell, bellar, dar
ساعة = وقت، يد، دقيقة، تدور | Se3a = wa9t, yedd, d9i9a, tdour
سوق = تشري، قفّة، خضرة، نهار | Sou9 = techri, 9offa, 5odhra, nhar
بوسطاجي = جواب، دار، يوصّل، بوسطة | Boustaji = jweb, dar, ywassel, bousta
`).map(([ar, lt]) => {
  const [[a, noA], [l, noL]] = [ar, lt].map((x) => x.split('=').map((y) => y.trim()));
  const [x, y] = [list(noA), list(noL)];
  return { w: { ar: a, lt: l }, no: x.map((word, i) => ({ ar: word, lt: y[i] })) };
});
