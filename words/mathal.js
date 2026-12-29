import { lines } from './read.js';

// Proverbs everybody knows. Each word is a box, so both scripts have the same number of
// words: an underscore keeps two together, as in El_3in for العين.
export const PROVERBS = lines(`
ضربني وبكى، سبقني واشتكى | Dharabni w_bka, sba9ni w_chtka
يد وحدة ما تصفّقش | Yedd wa7da ma tsaffa9ch
الصبر مفتاح الفرج | Essbar mofta7 el_faraj
كل طير يلغي بلغاه | Kol tir yel8i bel8ah
القطّوس ما يحبّ كان خنّاقو | El_9attous ma y7ebb ken 5anna9ou
اقلب البرمة على فمّها، تطلع البنت لأمّها | A9leb el_borma 3la fommha, tatla3 el_bent l_ommha
اللي فاتك بليلة فاتك بحيلة | Elli fetek b_lila fetek b_7ila
كي تجي تجيبها شعرة | Ki tji tjibha cha3ra
حوت ياكل حوت، وقليل الجهد يموت | 7out yekel 7out, w_9lil ejjehd ymout
اضرب الحديد وهو سخون | Odhrob el_7did w_houa s5oun
الجار قبل الدار | Ejjar 9bal eddar
ابعد على الشرّ وغنّيلو | Eb3ed 3la echcharr w_8annilou
اللي ما يعرفكش يجهلك | Elli ma ya3refkech yejhlek
من برّا رخام ومن داخل سخام | Men barra r5am w_men de5el s5am
يا مزيّن من برّا، آش حالك من داخل | Ya mzayyen men barra, ech 7alek men de5el
اللي عضّو الحنش يخاف من الحبل | Elli 3addhou el_7nach y5af men el_7bal
اللي دارو بلّار ما يرميش الناس بالحجر | Elli darou bellar ma yarmich ennes bel_7jar
الطمع يفسّد الطبع | Ettma3 yfassed ettab3
زيد الماء زيد الدقيق | Zid el_ma zid edd9i9
كي سيدي كي جوادو | Ki sidi ki jwedou
سبّق الخير تلقى الخير | Sabba9 el_5ir tal9a el_5ir
اعمل الخير وارميه في البحر | A3mel el_5ir w_ermih fi el_b7ar
اللي خاف نجا | Elli 5af nja
الحيوط عندها وذنين | El_7yout 3andha wednin
يبيع القرد ويضحك على شاريه | Ybi3 el_9erd w_yadh7ek 3la charih
القرد في عين أمّو غزال | El_9erd fi 3in ommou 8zel
اللي ما يلحقش على العنقود يقول قارص | Elli ma yel7a9ch 3la el_3an9oud y9oul 9ares
زوز دلّاعات ما يتهزّوش في يد وحدة | Zouz della3at ma yethazzouch fi yedd wa7da
اللي يزرع الريح يحصد غبارو | Elli yazra3 erri7 ya7sed 8barou
كلام الليل مدهون بالزبدة، يطلع عليه النهار يذوب | Klem ellil madhoun bezzebda, yatla3 3lih ennhar ydhoub
الكلب اللي ينبح ما يعضّش | El_kalb elli yonba7 ma y3adhdhech
في الحركة بركة | Fi el_7araka baraka
في العجلة الندامة وفي التأنّي السلامة | Fi el_3ajla ennadama w_fi ettaenni essalama
الدمّ ما يولّيش ماء | Eddamm ma ywallich ma
طاح الكاف على ظلّو | Ta7 el_kef 3la dhellou
جا يكحّلها عماها | Ja yka77elha 3meha
الصديق وقت الضيق | Essdi9 wa9t edhdhi9
العين بصيرة واليد قصيرة | El_3in bsira w_el_yedd 9sira
موش كل ما يلمع ذهب | Mouch kol ma yelma3 dhhab
الماء يكذّب الغطّاس | El_ma ykadhdheb el_8attas
يا داخل بين البصلة وقشرتها، ما ينوبك كان ريحتها | Ya de5el bin el_basla w_9chertha, ma ynoubek ken ri7etha
اللي يحبّ العسل يصبر لقريص النحل | Elli y7ebb el_3sal yosbor l_9ris enna7l
عصفور في اليد خير من عشرة فوق الشجرة | 3asfour fi el_yedd 5ir men 3achra fou9 echchajra
غاب القطّوس، العب يا فار | 8ab el_9attous, el3eb ya far
على قدّ لحافك مدّ ساقيك | 3la 9add l7afek medd sa9ik
حبل الكذب قصير | 7bal el_kedhb 9sir
اسأل المجرّب وما تسألش الطبيب | Es2el lemjarreb w_ma tes2elch ettbib
صام صام وفطر على جرادة | Sam sam w_ftar 3la jrada
ما يدوم في الواد كان حجرو | Ma ydoum fi el_wed ken 7ajrou
العود اللي تحقرو يعميك | El_3oud elli ta79rou ya3mik
الجمل ما يشوفش حدبتو | Ejjmal ma ychoufech 7dobtou
اللي يحسب وحدو يشيطلو | Elli ya7seb wa7dou ychitlou
كل تأخيرة فيها خيرة | Kol ta5ira fiha 5ira
اللي يستنّى خير من اللي يتمنّى | Elli yestanna 5ir men elli yetmanna
الدنيا بالوجوه والآخرة بالفعايل | Eddenya bel_wjouh w_el_e5ra bel_f3ayel
`).map(([ar, lt]) => {
  const [a, l] = [ar, lt].map((x) => x.split(' ').map((w) => w.replaceAll('_', ' ')));
  return { words: a.map((w, i) => ({ ar: w, lt: l[i] })) };
});
