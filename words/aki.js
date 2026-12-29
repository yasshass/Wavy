// أوصف عكي الحاجة: things that everybody has, and nobody has the same. One a line, Arabic | Latin.
// The first name is the one people see; after a / come other names that are just as right.
import { lines } from './read.js';

const names = (text) => text.split('/').map((x) => x.trim());

export const THINGS = lines(`
تلفون / بورتابل / هاتف | Talifoun / Portable
وذنين / وذن | Wednin / Wdhen
خشم / نيف | 5chem / Nif
شعر | Ch3ar
سنين / سنان | Snin / Snen
صوت | Sout
ضحكة / ضحك | Dho7ka / Dho7k
ساقين / رجلين / ساق | Sa9in / Rejlin
صوابع / صبع | Swebe3 / Sob3
ضهر | Dhhar
حواجب / حاجبين | 7wejeb / 7ajbin
عينين / عين | 3inin / 3in
لسان | Lsen
مخّ / عقل | Mo55 / 3a9l
ركايب / ركبة | Rkeyeb / Rokba
ذاكرة | Dhekra / Mémoire
رقاد / نوم | R9ad / Noum
شخير | Ch5ir
كتيبة / خطّ | Ktiba / 5att
مشية | Mechya
تصفيرة | Tasfira
عطسة / عطس | 3atsa
دار | Dar
بيت النوم / شمبر | Bit ennoum / Chambre
كوجينة / مطبخ | Koujina / Cuisine
بيت البانو / بانو / حمّام | Bit el banou / Salle de bain
صالة / صالون | Sala / Salon
بالكون / بلكونة | Balkoun / Balcon
فريجيدار / ثلّاجة / فريقو | Frijidar / Frigo
فرش / سرير | Farch / Lit
مخدّة / وسادة | M5adda / Oreiller
غطاء / لحاف / كوفيرتة | 8ta / Couverture
فوتاي / كنبة / صوفا | Foutay / Canapé
تلفزة / تلفزيون | Talvza / Télé
تيليكوموند / كوموند | Télécommande / Commande
طاولة / طاولة الفطور | Tawla / Table
كرسي | Korsi / Chaise
زربية / طابي | Zarbiya / Tapis
ستارة / ريدو | Stara / Rideau
خزانة / دولاب | 5zena / Placard
باب الدار / باب | Beb eddar / Beb
مفاتيح / مفتاح | Mfeti7 / Mofte7
ناقوس / سونات | Ne9ous / Sonnette
درج / سلّوم | Drouj / Escalier
كاس القهوة / فنجان / كاس | Kes el 9ahwa / Fenjel / Tasse
طنجرة / كسرونة | Tanjra / Casserole
سكّينة / موس | Sekkina / Mous
فور / فرن | Four / Forn
غسّالة / ماكينة الصابون | 8assala / Machine à laver
حديدة / مكواة | 7dida / Fer
زبلة / بوبالة | Zebla / Poubelle
فاتورة الضوّ / فاتورة / ضوّ | Fatourat eddhaw / Facture
فوطة / منشفة | Fouta / Serviette
شيتة السنين / شيتة | Chitet essnin / Brosse
مشطة / مشط | Mochta / Peigne
ريحة / بارفان / عطر | Ri7a / Parfum
دوش | Douch
ميزان | Mizen / Balance
منبّه / ريفاي | Mnabbeh / Réveil
ساعة / مقانة | Se3a / Montre
مرايات / نظّارات / لونات / مراية | Mreyet / Lunettes / Mreya
صبّاط / سبّاط | Sabbat / Chaussures
كلاسط / تقاشر | Klaset / T9acher
شلاكة / كلاكات | Chleka / Claquettes
بيجاما | Bijama / Pyjama
سروال / جينز | Serwel / Jean
سورية / شوميز | Souriya / Chemise
مريول / تيشورت | Maryoul / T-shirt
كبّوط / مانطو | Kabbout / Manteau
كاسكات / طربوشة / شابو | Casquette / Chapeau
كسوة / كوستيم | Keswa / Costume
مايو | Mayou / Maillot
برنوس / بينوار | Barnous / Peignoir
ساك / كرطابلة / حقيبة | Sak / Kartabla
فاليجة / شنطة | Falija / Valise
ستوش / بورتفاي / محفظة | Stouch / Portefeuille
سحابة / مطريّة / باربلوي | S7aba / Parapluie
كرهبة / سيّارة | Karhba / Voiture
بسكلات / درّاجة | Bisklat / Vélo
سياقة / سوقان | Siye9a / Sou9an
شارجور / شاحن | Charjour / Chargeur
كيت / سمّاعات / كاسك | Kit / Casque
أورديناتور / بي سي / حاسوب | Ordinateur / PC / Micro
مودباس / كلمة السرّ | Mot de passe / Kelmet esserr
ويفي / كونكسيون / أنترنات | Wifi / Connexion / Internet
سيلفي | Selfie
تصويرة البروفيل / بروفيل | Taswiret el profil / Profil
قروب العايلة / قروب | Groupe el 3ayla / Groupe
تصويرة بطاقة التعريف / بطاقة التعريف | Taswiret bita9et etta3rif / Carte d'identité
سونري / رنّة التلفون | Sonnerie / Rannet ettalifoun
إسم / اسم | Esm / Nom
لقب | La9ab / Nom de famille
عمر | 3mor / Age
عيد ميلاد / أنيفرسار | 3id miled / Anniversaire
برج | Borj / Horoscope
حومة / حيّ | 7ouma / 7ay
قهوة / قهوة الصباح | 9ahwa / Café
فطور الصباح / فطور | Ftour essbe7 / Ftour
طياب / طبخ | Tyeb / Tb5
هريسة | Hrisa / Harissa
ويكاند / آخر الجمعة | Weekend / E5er ejjom3a
عطلة / فاكونس | 3otla / Vacances
صباح | Sbe7 / Matin
تكشيرة | Takchira
منام / حلمة | Mnem / 7olma
سرّ | Serr / Secret
عادة خايبة / عادة | 3ada 5ayba / 3ada
غناية / أغنية | 8neya / Chanson
شطحة / شطيح | Chat7a / Chti7
لوك / ستيل | Look / Style
ديسكو الدوش / غناء في الدوش | 8ne fi eddouch / 8ne
نبتة / محبس | Nabta / Ma7bes
ستيلو / قلم | Stilou / 9lam
بورتكلي / ميدالية المفاتيح | Porte-clés / Midalya
جيب / بوش | Jib / Poche
صحن | S7an / Assiette
مغرفة / كويّرة | M8arfa / Cuillère
قايلة / قيلولة | 9ayla / Sieste
هديّة / كادو | Hdiya / Cadeau
كسكروت / سندويتش | Kaskrout / Sandwich
كرّاس / كارني | Korras / Cahier
بيرو / مكتب | Bureau / Mekteb
جوع / شهيّة | Jou3 / Chhiya
سطح | Sta7 / Terrasse
بلاصة في الطاولة / بلاصة | Blasa fettawla / Blasa
`).map(([ar, lt]) => {
  const [a, l] = [names(ar), names(lt)];
  return { w: { ar: a[0], lt: l[0] }, also: [...a, ...l] };
});
