// سخّن مخّك: each question is a thing that talks about itself, from the hardest clue to the easiest.
// One question a block: its kind, the answer in Arabic and in Latin letters, then four clues, Arabic | Latin.
// Kinds: place, land, food, thing, animal, when, who.
import { both } from './read.js';

export const QUESTIONS = `
place | الجمّ | El Jem
عندي مسرح كبير برشا، أما الممثّلين مشاو. | 3andi masra7 kbir barcha, ama el momathlin mchew.
بناوني الرومان، وما كمّلوش الخلاص. | Bneouni erroumen, w ma kammlouch el 5las.
زمان كانو يجيو للصيودة، توّا يجيو للموسيقى. | Zmen kenou yjiw lessyouda, tawa yjiw lel mousi9a.
الكار بين سوسة وصفاقس تتعدّى بحذايا. | El kar bin Soussa w Sfe9es tet3adda b7dheya.

place | القيروان | El 9ayrawen
عندي فسقية كبيرة برشا، وما يعوم فيها حدّ. | 3andi fas9iya kbira barcha, w ma y3oum fiha 7add.
الزرابي متاعي تحشم تعفس عليهم. | Ezzrabi mta3i ta7chem ta3fes 3lihom.
عقبة بن نافع حطّ حجرتي الأولى. | 3o9ba ben Nafa3 7att 7ajerti el loula.
المقروض متاعي معروف في تونس الكل. | El ma9roudh mta3i ma3rouf fi Tounes elkoll.

place | سيدي بوسعيد | Sidi Bousa3id
عندي زوز ألوان برك، والثالث ما يدخلش. | 3andi zouz alwen bark, wetthaleth ma yod5olch.
تطلعلي تلهث، وتهبط معاك 200 تصويرة. | Tatla3li talheth, w tahbet m3ak 200 taswira.
القهوة متاعي عالية، والبمبالوني متاعي سخون. | El 9ahwa mta3i 3alya, wel bambalouni mta3i s5oun.
الحيوط بيض والبيبان زرق، وتحتي البحر. | El 7yout bidh wel biben zro9, w ta7ti el b7ar.

place | جربة | Jerba
يقولو البحّار عوليس كلا من غلّتي ونسى يروّح. | Y9oulou el ba77ar Ulysse kle men 8allti w nse yrawwa7.
ولادي حلّو عطّار في كل حومة. | Wledi 7allou 3attar fi kol 7ouma.
تجيني في البطّاح ولّا على القنطرة. | Tjini fel batta7 walla 3al 9antra.
جزيرة، وقلبها إسمو حومة السوق. | Jzira, w 9albha esmou 7oumt essou9.

place | تطاوين | Tataouine
فيلم متاع فضاء خذا إسمي وعطاه لكوكب. | Film mta3 fadha 5dha esmi w 3tah l kawkab.
عندي بيوت فوق بيوت، وما فيهم حتّى كاري. | 3andi byout fou9 byout, w ma fihom 7atta kari.
الحلو متاعي قرن غزال، والغزال ما في بالوش. | El 7lou mta3i 9arn 8zel, wel 8zel ma fi belouch.
في الجنوب، والقصور متاعي من طين. | Fel jnoub, wel 9sour mta3i men tin.

place | مطماطة | Matmata
عندي الجيران يمشيو فوق السقف. | 3andi el jiren yemchiw fou9 essa9f.
في الصيف باردة وفي الشتاء دافية، بلا فاتورة. | Fessif berda w fechchta defya, bla fatoura.
أبطال حرب النجوم سكنو عندي. | Abtal 7arb ennjoum seknou 3andi.
الديار متاعي محفورة تحت الأرض، قريب لقابس. | Eddyar mta3i ma7foura ta7t el ardh, 9rib l 9abes.

place | توزر | Tozeur
الياجور متاعي يرسم على الحيوط كيما الزربية. | El yajour mta3i yorsom 3al 7yout kima ezzarbiya.
شاعر «إرادة الحياة» ولد حومتي. | Cha3er «Iradet el 7ayet» weld 7oumti.
عندي نخل أكثر مالعباد. | 3andi n5al akther mel 3bed.
عاصمة الجريد، ودقلة النور تعرفني. | 3asmet el jrid, w degla nour ta3refni.

place | قرطاج | 9artaj
خذاوني بجلد ثور مقصوص خيوط خيوط. | 5dhewni b jeld thour ma9sous 5yout 5yout.
حاربت روما 3 مرّات. الثالثة كانت خايبة. | 7arebt Rouma 3 marrat. Etthaltha kenet 5ayba.
حنبعل ولدي، وعلّيسة هي الأولى. | 7annibal weldi, w 3allisa hiya el loula.
كل صيف، المهرجان متاعي ما يخلّيش الجيران ترقد. | Kol sif, el mahrajen mta3i ma y5allich el jiren tor9ed.

place | بنزرت | Benzart
الكراهب عندي تستنّى الباطو يتعدّى. | El krahab 3andi testanna el batou yet3adda.
آخر نقطة في شمال أفريقيا بحذايا. | E5er no9ta fi chamel Ifri9ya b7dheya.
في المينا القديم، الفلايك ملوّنين والتصاور بلاش. | Fel mina el 9dim, el flayek mlawwnin wettsawer blech.
عندي قنطرة كبيرة تتحلّ على زوز. | 3andi 9antra kbira tet7all 3la zouz.

place | طبرقة | Tabar9a
عندي إبر كبار، وما يخيّطوش. | 3andi ebar kbar, w ma y5aytouch.
برج الجنويين يعسّ عليّا من فوق. | Borj ejjenwiyin y3ess 3liya men fou9.
المرجان في بحري، والجاز في صيفي. | El morjen fi b7ari, wel jazz fi sifi.
على البحر، قدّام حدود الجزائر. | 3al b7ar, 9oddem 7doud ejjaza2er.

place | عين دراهم | 3in Drahem
السقف عندي أحمر ومايل، باش كل شي يزلق. | Essa9f 3andi a7mer w mayel, bech kol chay yezle9.
الشجر متاعي يسكّر الدبابز. | Echchjar mta3i ysakkar eddbabez.
كي يطيح الثلج، تونس الكل تجي تتصوّر. | Ki yti7 ethtelj, Tounes elkoll tji tetsawwer.
نصف إسمي ماء ونصفو فلوس، في جبال الشمال الغربي. | Nosf esmi me w nosfou flous, fi jbel echchamel el 8arbi.

place | قرقنة | 9er9na
تمشي في بحري كيلومتر، والماء مازال في ركبتك. | Temchi fi b7ari kilomètre, wel me mazel fi rkobtek.
القرنيط عندي يدخل للقلّة وحدو، وبعد يندم. | El 9arnit 3andi yod5ol lel 9olla wa7dou, w ba3d yendem.
نصطادو بالشرفية: الحوت يجي وحدو، أما بالصبر. | Nostadou bechcharfiya: el 7out yji wa7dou, ama bessbar.
باش تجيني، تستنّى اللود في صفاقس. | Bech tjini, testanna elloud fi Sfe9es.

place | دقّة | Dougga
أنا مدينة كاملة، وما عندي حتّى جار. | Ena mdina kemla, w ma 3andi 7atta jar.
المعبد متاعي واقف من وقت الرومان، وما تعبش. | El ma3bad mta3i wa9ef men wa9t erroumen, w ma t3ebch.
يقولو عليّا أحسن مدينة رومانية صغيرة محفوظة في شمال أفريقيا. | Y9oulou 3liya a7sen mdina roumaniya s8ira ma7foudha fi chamel Ifri9ya.
قريبة لتبرسق، في ولاية باجة. | 9riba l Teboursouk, fi wileyet Beja.

place | نابل | Nabel
عندي جرّة كبيرة برشا، وما شرب منها حدّ. | 3andi jarra kbira barcha, w ma chrob menha 7add.
في الربيع، حتّى الكيّاس ريحتو زهر. | Ferrbi3, 7atta el kayyes ri7tou zhar.
الفخّار متاعي في كل كوجينة. | El fa55ar mta3i fi kol koujina.
عاصمة الوطن القبلي. | 3asmet el waten el 9ebli.

place | المهدية | El Mahdiya
عندي الحوت في المينا، والحرير في المدينة. | 3andi el 7out fel mina, wel 7rir fel mdina.
الفاطميّين عملوني عاصمة. | El Fatimiyin 3amlouni 3asma.
على البحر، بعد المنستير بشويّة. | 3al b7ar, ba3d Lamnestir bechwaya.
تدخلّي من السقيفة الكحلة. | Tod5olli messa9ifa el ka7la.

place | دوز | Douz
السلوقي عندي يجري، والكراهب تصوّر. | Esslougi 3andi yejri, wel krahab tsawwer.
عندي مهرجان كل شتاء، والجمل فيه نجم. | 3andi mahrajen kol chta, wejjmal fih nejm.
بعدي، ما ثمّة كان الرمل. | Ba3di, ma famma ken erramel.
يقولولي باب الصحراء. | Y9oulouli beb essa7ra.

place | شطّ الجريد | Chott ejjrid
من بعيد تشوفني بحر. تقرب؟ ملح. | Men b3id tchoufni b7ar. To9reb? Mel7.
نوريك نخل ما ثمّاش منّو. | Nwarrik n5al ma fammech mennou.
الكيّاس يقسمني على زوز، بين توزر وقبلّي. | El kayyes ye9semni 3la zouz, bin Tozeur w 9billi.
أكبر سبخة في تونس. | Akber sab5a fi Tounes.

place | شارع بورقيبة | Chera3 Bourguiba
العصافر عندي تعمل كونسار كل مغرب. | El 3safer 3andi ta3mel concert kol mo8reb.
عندي ساعة كبيرة، والناس عندي ديما متأخّرين. | 3andi se3a kbira, wennes 3andi dima met2a55rin.
المسرح متاعي أبيض ومزوّق كيما القاطو. | El masra7 mta3i abyedh w mzawwe9 kima el gateau.
ابن خلدون واقف في طرفي، في وسط العاصمة. | Ebn 5aldoun wa9ef fi tarfi, fi wost el 3asma.

place | متحف باردو | Mat7af Bardo
كنت قصر، توّا نلمّ في الحجر الصغير. | Kont 9sar, tawa nlemm fel 7jar essghir.
الشاعر فرجيل عندي تصويرتو، أقدم مالسيلفي. | Echcha3er Virgile 3andi taswirtou, a9dem mel selfie.
التصاور متاعي فسيفساء، وما يتعلّقوش بمسمار. | Ettsawer mta3i fsifse, w ma yet3all9ouch b mosmar.
قريب للعاصمة، وتاريخ تونس الكل ساكن عندي. | 9rib lel 3asma, w tari5 Tounes elkoll seken 3andi.

place | زغوان | Za8ouen
الماء متاعي كان يمشي لقرطاج على ساقيه. | El me mta3i ken yemchi l 9artaj 3la sa9ih.
كعك الورقة عندي مدوّر وفيه اللوز. | Ka3k el war9a 3andi mdawwer w fih ellouz.
ورد النسري متاعي يتقطّر كل ربيع. | Ward ennesri mta3i yet9attar kol rbi3.
معبد الماء واقف تحت جبلي. | Ma3bad el me wa9ef ta7t jebli.

place | المدينة العربي متاع تونس | Elmdina el 3arbi mta3 Tounes
معايا، حتّى الجي بي آس يسأل الناس. | M3aya, 7atta el GPS yes2el ennes.
سوق للعطر، سوق للشاشية، وسوق للدقّ. | Sou9 lel 3tar, sou9 lechchechya, w sou9 leddagg.
تدخلّي من باب بحر. | Tod5olli men Beb B7ar.
جامع الزيتونة في قلبي. | Jeme3 ezzitouna fi 9albi.

place | قليبية | 9libya
كي تصفى الدنيا، نشوف جزيرة طليانية. | Ki tosfa eddenya, nchouf jzira talyaniya.
كل صيف، السينما عندي للهواة. | Kol sif, essinima 3andi lel howet.
البحر متاعي شفّاف، والحوت يحشم. | El b7ar mta3i cheffef, wel 7out ya7chem.
في راس الوطن القبلي، وعندي برج فوق الجبل. | Fi ras el waten el 9ebli, w 3andi borj fou9 ejjbal.

place | سوسة | Soussa
في الصيف، الناس عندي يرقدو كي الأخرين يفيقو. | Fessif, ennes 3andi yor9dou ki lo5rin yfi9ou.
نعمل كرنفال في جويلية، إسمو أوسّو. | Na3mel carnaval fi jwilya, esmou Awussou.
المينا متاع القنطاوي بحذايا. | El mina mta3 el 9antaoui b7dheya.
يقولولي جوهرة الساحل. | Y9oulouli jawharet essa7el.

place | صفاقس | Sfe9es
السور متاعي مازال داير بالمدينة الكل. | Essour mta3i mazel dayer belmdina elkoll.
نهار العيد الصغير، ناكلو حوت مالح وشرمولة. | Nhar el 3id essghir, neklou 7out mela7 w charmoula.
زيت الزيتونة متاعي دار الدنيا. | Zit ezzitouna mta3i dar eddenya.
ثاني مدينة في تونس، واللود متاع قرقنة يخرج منّي. | Theni mdina fi Tounes, welloud mta3 9er9na yo5roj menni.

land | مصر | Masr
النهر متاعي يمشي مالجنوب للشمال، ما يحبّش كيما الناس. | Ennahr mta3i yemchi mejjnoub lechchamel, ma y7ebbech kima ennes.
الأفلام متاعي علّمتكم لهجتي. | El aflem mta3i 3allmetkom lahjti.
الكشري عندي في كل شارع. | El kochari 3andi fi kol chera3.
عندي الأهرام، وما ثمّة أسانسور. | 3andi el ahram, w ma famma ascenseur.

land | إيطاليا | Italya
عندي برج عوج، وعجبني هكّاكا. | 3andi borj 3wej, w 3jebni hakkeka.
في الخريطة، نشبه لبوط. | Fel 5arita, nochbeh l botte.
نحكي بيديّا أكثر من فمّي. | Ne7ki b yeddiya akther men fommi.
البيتزا والمقرونة من عندي، والباطو من تونس يوصل ليّا. | El pizza wel ma9rouna men 3andi, wel batou men Tounes youssel liya.

land | اليابان | El Yaben
الترينو يتأخّر دقيقة؟ نطلبو السماح. | Ettrino yet2a55er d9i9a? Notlbou essme7.
الشمس في علمي، دايرة حمراء. | Echchams fi 3almi, dayra 7amra.
الحوت ناكلوه ني، وبزوز عصي. | El 7out neklouh ney, w b zouz 3si.
طوكيو عاصمتي. | Tokyo 3asemti.

land | البرازيل | El Brazil
نحكي بالبرتغالي، وما نيش في أوروبا. | Ne7ki bel bort8ali, w manich fi Europa.
نعمل أكبر كرنفال، والناس الكل ترقص. | Na3mel akber carnaval, wennes elkoll tor9es.
القهوة اللي تشربو فيها، يمكن من عندي. | El 9ahwa elli tochrbou fiha, yomken men 3andi.
ربحت كاس العالم 5 مرّات، بالأصفر والأخضر. | Rba7t kes el 3alem 5 marrat, bel asfer wel a5dher.

land | الجزائر | Ejjaza2er
عاصمتي يقولولها البيضاء. | 3asemti y9oulouilha el bidha.
أكبر بلاد في أفريقيا. | Akber bled fi Ifri9ya.
الراي تولد في وهران، ووهران عندي. | Erray twled fi Wahran, w Wahran 3andi.
جارتكم مالغرب. | Jaretkom mel 8arb.

land | تركيا | Torkya
عندي مدينة نصفها في أوروبا ونصفها في آسيا. | 3andi mdina nosfha fi Europa w nosfha fi Asya.
المسلسلات متاعي توفى بعد 150 حلقة، كان وفات. | El mosalselet mta3i toufa ba3d 150 7al9a, ken wfet.
الكباب والبقلاوة يعاركو على شكون أشهر. | El kebab wel ba9lewa yet3arkou 3la chkoun achher.
إسطنبول عندي، أما موش هي العاصمة. | Istanbul 3andi, ama mouch hiya el 3asma.

land | سويسرا | Swisra
عندي 4 لغات رسمية، وبلاد صغيرة. | 3andi 4 lo8at rasmiya, w bled s8ira.
الجبن متاعي فيه ثقب، والسوم كامل. | Ejjben mta3i fih tho9b, wessoum kemel.
الوقت عندي ما يتأخّرش: نصنع في الساعات. | El wa9t 3andi ma yet2a55erch: nasna3 fesse3at.
شكلاطة وثلج، وجنيف عندي. | Choklata w thelj, w Genève 3andi.

land | كندا | Kanada
ثاني أكبر بلاد في الدنيا، والجار الأوّل بعيد. | Theni akber bled feddenya, wejjar el louwel b3id.
نحكي بالإنجليزي وبالفرنساوي. | Ne7ki bel englizi w bel fransawi.
عندي ورقة شجرة في العلم. | 3andi war9et chajra fel 3lam.
مونريال، والثلج للركبة. | Montréal, wethtelj lerrokba.

land | المغرب | El Ma8reb
عندي مدينة حمراء، وساحة ما ترقدش. | 3andi mdina 7amra, w se7a ma tor9odch.
أوّل بلاد أفريقية وصلت لنصف نهائي كاس العالم. | Awwel bled ifri9iya wsolt l nosf nihe2i kes el 3alem.
الطاجين عندي يلبس شاشية من طين. | Ettajin 3andi yelbes chechya men tin.
مرّاكش وفاس وكازا. | Marrakech w Fes w Casa.

land | الهند | El Hend
الشطرنج، يقولو بدا عندي. | Echchatranj, y9oulou bde 3andi.
في الأفلام متاعي، كي يتغشّشو يغنّيو. | Fel aflem mta3i, ki yet8achchou y8anniw.
التوابل متاعي عملو ثورة في الكوجينات. | Ettwebel mta3i 3amlou thawra fel koujinet.
تاج محلّ عندي. | Taj Ma7all 3andi.

land | الصين | Essin
التاي اللي في كاسكم، تولد عندي. | Ettay elli fi keskom, twled 3andi.
عندي دبّ أبيض وأكحل، وياكل كان البامبو. | 3andi dobb abyedh w ak7el, w yekel ken el bambou.
برشا حاجات في داركم مكتوب عليها إسمي. | Barcha 7ajet fi darkom maktoub 3liha esmi.
عندي أطول سور في الدنيا. | 3andi atwel sour feddenya.

food | بريكة | Brika
لبستي ورقة، وما يتكتب فيها شي. | Lebsti war9a, w ma yetkteb fiha chay.
اللي ما يعرفش ياكلني، يبدّل السورية. | Elli ma ya3refch yekelni, ybaddel essourya.
في قلبي عظمة، وساعات تونة. | Fi 9albi 3adhma, w se3at touna.
مثلّثة مقلية، ونجمة رمضان. | Mthalltha ma9liya, w nejmet romdhan.

food | هريسة | Harissa
نبكّي الكبار، وما عملتلهم شي. | Nbakki el kbar, w ma 3maltelhom chay.
اليونسكو حطّتني في قايمتها. | El UNESCO 7attetni fi 9ayemtha.
نسكن في حكّة، ونخرج بالمغرفة الصغيرة. | Noskon fi 7okka, w no5roj belmo8refa essghira.
حمراء وحارّة، وفوق كل شي. | 7amra w 7arra, w fou9 kol chay.

food | لبلابي | Lablebi
الخبز البايت عندي يولّي نجم. | El 5obz el bayet 3andi ywalli nejm.
الناس تشدّلي الصفّ في برد الصباح. | Ennes tchedelli essaff fi bard essbe7.
كمّون وهريسة وعظمة، وخلّط كيما تحبّ. | Kammoun w harissa w 3adhma, w 5allet kima t7ebb.
الحمّص يعوم فيّا. | El 7ommos y3oum fiya.

food | مقروض | Ma9roudh
نتقلى، ونعوم في العسل. حياة باهية. | Net9la, w n3oum fel 3sal. 7ayet behya.
نتقصّ على جنب، موش على طول. | Net9ass 3la jnab, mouch 3la toul.
سميد من برّا وتمر من داخل. | Smid men barra w tmar men de5el.
القيروان تفرح بيّا. | El 9ayrawen tefra7 biya.

food | كسكسي | Kosksi
حبّاتي صغار، وما عدّهم حتّى حدّ. | 7abbeti s8ar, w ma 3addhom 7atta 7add.
نطيب بالبخار متاع جيراني. | Ntib bel b5ar mta3 jireni.
4 بلدان كتبوني مع بعضهم في اليونسكو. | 4 bolden katbouni m3a ba3dhhom fel UNESCO.
نهار الأحد، والدار الكل تستنّى فيّا. | Nhar el a7ad, weddar elkoll testanna fiya.

food | شكشوكة | Chakchouka
نبدا ببصلة وننجم نوفى بأيّ حاجة. | Nabda b basla w nnajjem noufa b ayy 7aja.
ماكلة آخر الشهر، والناس تحبّني أوّلو زادا. | Meklet e5er echchhar, wennes t7ebbni awwlou zeda.
طماطم وفلفل، والخبز يكمّل قبلي. | Tmatem w felfel, wel 5obz ykammel 9abli.
في إسمي زوز شينات. | Fi esmi zouz chinet.

food | ملوخية | Mlou5iya
نطيب على راحتي: خمسة سوايع، يمكن ستّة. | Ntib 3la ra7ti: 5amsa swaye3, yomken setta.
الجيران يعرفو قبل ما يدقّو. | Ejjiren ya3rfou 9bal ma ydo99ou.
كان جيت على سورية بيضاء، انساها. | Ken jit 3la sourya bidha, ensaha.
خضراء قبل ما نطيب، وكحلة بعد. | 5adhra 9bal ma ntib, w ka7la ba3d.

food | بمبالوني | Bambalouni
في وسطي فراغ، وما نيش حزين. | Fi wosti fara8, w manich 7zin.
السكّر يلصق في الفمّ، والضحكة زادا. | Essokker yelsa9 fel fomm, wedhdho7ka zeda.
مدوّر، ونتقلى قدّامك. | Mdawwer, w net9la 9oddemek.
مقدّم السهرة هاذي من عايلتي. | M9addem essahra hethi men 3ayelti.

food | عصيدة الزقوقو | 3sidet ezz9ou9ou
مزيّنة أكثر مالعروسة، ونتّاكل بالمغرفة. | Mzayyna akther mel 3rousa, w nettekel belmo8refa.
حبّاتي جات من شجرة صنوبر. | 7abbeti jet men chajret snoubar.
كل دار تبعث صحن للدار الأخرى، والصحون تتلاقى في الدروج. | Kol dar tab3ath s7an leddar lo5ra, wess7oun tetle9a feddrouj.
كحلة، وفوقي كريمة، نهار المولد. | Ka7la, w fou9i crème, nhar el mouled.

food | سلاطة مشوية | Slata mechwiya
نتحرق بالقصد، وبعد ننقّاو من جلدنا. | Net7ra9 bel 9asd, w ba3d net9achcher men jeldi.
نتدقّ في المهراس مع الثوم. | Netda99 felmehres m3a eththoum.
فلفل وطماطم، وفوقي تونة وزيتون. | Felfel w tmatem, w fou9i touna w zitoun.
باردة، أما بديت فوق النار. | Berda, ama bdit fou9 ennar.

food | كفتاجي | Kafteji
تسمعني قبل ما تشوفني: تك تك تك! | Tesma3ni 9bal ma tchoufni: tak tak tak!
زوز سكاكن يعملو فيّا موسيقى. | Zouz skaken ya3mlou fiya mousi9a.
كل شي فيّا مقلي: قرع، بطاطا، فلفل. | Kol chay fiya ma9li: 9ra3, batata, felfel.
في كسكروت، ومنديل واحد ما يكفيش. | Fi caskrout, w mandil wa7ed ma yekfich.

food | فريكاسي | Fricassé
خبزتي تقلات، موش تخبزت. | 5obzti t9let, mouch t5abzet.
نتّاكل في زوز لقمات، ونتعاود ثلاثة مرّات. | Nettekel fi zouz lo9mat, w net3awed thletha marrat.
بطاطا وتونة وهريسة وزيتونة. | Batata w touna w harissa w zitouna.
صغير، ونتباع قدّام كل ليسي. | S8ir, w netbe3 9oddem kol lycée.

food | زلابية | Zlebya
نتشبّك كيما خيط الصوف كي يلعب بيه قطّوس. | Netchabbek kima 5it essouf ki yal3eb bih 9attous.
باجة تحفظ السرّ متاعي. | Beja ta7fedh esserr mta3i.
برتقالية، ونقطّر بالعسل. | Bort9aliya, w n9attar bel 3sal.
في رمضان، ديما مع المخارق. | Fi romdhan, dima m3a lm5are9.

food | بسيسة | Bsisa
جدّتي تقول: مغرفة منّي خير من كل دواء. | Jaddti t9oul: mo8refa menni 5ir men kol dwe.
قمح ولّا شعير محمّص، وريحة بسباس. | 9am7 walla ch3ir m7ammes, w ri7et besbes.
نتخلط بالزيت والعسل. | Net5allat bezzit wel 3sal.
فطور صباح يشدّك حتّى للعشيّة. | Ftour sbe7 ychedek 7atta lel 3chiya.

food | دقلة النور | Degla nour
كي ترفعني للشمس، تشوف القلب من داخل. | Ki tarfa3ni lechchams, tchouf el 9alb men de5el.
واحد يطلعلي كل عام، بلا سلّوم. | Wa7ed yatla3li kol 3am, bla salloum.
إسمي فيه الضوء، وما نخلّصش فاتورة. | Esmi fih edhdhaw, w ma n5allasch fatoura.
تمر من الجريد ونفزاوة. | Tmar mejjrid w Nefzawa.

food | الهندي | El Hendi
حلو برشا، أما ما نحبّش التعنيق. | 7lou barcha, ama ma n7ebbech etta3ni9.
سلطان الغلّة، والتاج متاعي يوجّع. | Soltan el 8alla, wettej mta3i ywajja3.
البيّاع يقشّرلي وتاكل واقف. | El bayya3 y9achcherli w tekel we9ef.
في الصيف، على البرويطة. والشوك عند مولاه. | Fessif, 3al barwita. Wechchouk 3and moulah.

food | الدلّاع | Eddalle3
الناس يضربوني بالشويّة ويسمعو. | Ennes yodhrbouni bechchwaya w yesm3ou.
نبرد في البحر، والعايلة تعسّ عليّا. | Nobred fel b7ar, wel 3ayla t3ess 3liya.
أخضر من برّا، أحمر من داخل. | A5dher men barra, a7mer men de5el.
في أوت، نصفي ساكن في الفريجيدار. | Fi out, nosfi seken fel frigidaire.

food | زيت الزيتونة | Zit ezzitouna
كنت حبّة مرّة، ووليت ذهب. | Kont 7abba morra, w wallit dhheb.
جدّي يقول: دواء للركبة وللقلب وللباب. | Jaddi y9oul: dwe lerrokba w lel 9alb w lel beb.
نتعصر في الشتاء، والمعصرة ما ترقدش. | Net3sar fechchta, wel ma3sra ma tor9odch.
خبزة وأنا في صحن: فطور ملوك. | 5obza w ena fi s7an: ftour mlouk.

food | طاجين تونسي | Tajin tounsi
في المغرب عندي نفس الإسم، أما بدن آخر. | Fel Ma8reb 3andi nafs el esm, ama bdan e5er.
نشبه للقاطو، وما فيّا حتّى سكّر. | Nochbeh lel gateau, w ma fiya 7atta sokker.
جبن وعظم ومعدنوس، والكوشة تكمّل. | Jben w 3dham w ma3dnous, wel koucha tkammel.
نتقصّ مربّعات، ونتّاكل بارد ولّا سخون. | Net9ass mrabb3at, w nettekel bered walla s5oun.

food | شربة فريك | Chorbet frik
حبّاتي قمح أخضر مشوي. | 7abbeti 9am7 a5dher mechwi.
نتعدّى قبل الناس الكل، والبريكة ورايا. | Net3adda 9bal ennes elkoll, wel brika waraya.
شويّة قارص، وتولّي الدنيا خير. | Chwayet 9ares, w twalli eddenya 5ir.
في رمضان، أوّل مغرفة من عندي. | Fi romdhan, awwel mo8refa men 3andi.

food | كعك ورقة | Ka3k war9a
برّاني رقيق برشا، وداخلي لوز. | Barrani r9i9 barcha, w de5li louz.
أبيض ومدوّر، ونلبس للأعراس. | Abyedh w mdawwer, w nelbes lel a3ras.
ريحتي ورد النسري. | Ri7ti ward ennesri.
زغوان تقول: هذا متاعي. | Za8ouen t9oul: hetha mta3i.

food | التاي بالنعناع | Ettay bena3na3
كل ما يطوّلو معايا، نولّي أقوى. | Kol ma ytawwlou m3aya, nwalli a9wa.
يصبّوني من فوق، باش نعمل رغوة. | Ysobbouni men fou9, bech na3mel ra8wa.
في القهوة، ساعات نلبس لوز ولّا بندق. | Fel 9ahwa, se3at nelbes louz walla bondo9.
أحمر ولّا أخضر، وفوقي ورقات خضر. | A7mer walla a5dher, w fou9i war9at 5odher.

thing | البرّاد | El Barred
نغلي، وما نتغشّش على حدّ. | N8li, w ma net8achchech 3la 7add.
عندي خشم طويل، وما نشمّش. | 3andi 5chem twil, w ma nchemmech.
مكاني فوق الكانون، والكيسان تستنّى. | Mkeni fou9 el kanoun, wel kisen testanna.
بلا بيّا، التاي يقعد عطشان. | Bla biya, ettay yo93od 3atchen.

thing | المهراس | El Mehres
الجيران يعرفو وقتاش نخدم. | Ejjiren ya3rfou wa9tech ne5dem.
نضرب النهار الكل، وما عندي عدوّ. | Nodhrob ennhar elkoll, w ma 3andi 3dou.
نحاس ولّا لوح، وعندي يدّ وما عنديش صوابع. | N7as walla lou7, w 3andi yedd w ma 3andich swabe3.
الثوم والتابل يخافو منّي. | Eththoum wettabel y5afou menni.

thing | الشاشية | Echchechya
نبدا كبيرة وواسعة، والماء السخون يصغّرني. | Nabda kbira w wes3a, wel me essoun ysa88arni.
عندي سوق كامل على إسمي. | 3andi sou9 kemel 3la esmi.
من صوف، ونتلبس مع الجبّة. | Men souf, w netlbes m3a ejjebba.
حمراء، فوق راس جدّي. | 7amra, fou9 ras jaddi.

thing | التلفزة | Ettalvza
نحكي النهار الكل، وما نسمعش كلامكم. | Ne7ki ennhar elkoll, w ma nesma3ch klemkom.
زمان كان عندي هوائي فوق السطح، وواحد يصيح: باهي هكّا؟ | Zmen ken 3andi hawe2i fou9 essta7, w wa7ed ysi7: behi hakka?
الدار الكل تغزرلي، وما عملت شي. | Eddar elkoll to8zorli, w ma 3malt chay.
عندي تليكوموند، والعايلة تتعارك عليه. | 3andi telecommande, wel 3ayla tet3arek 3lih.

thing | اللواج | Ellouage
ما نتحرّك كان كي نتعبّى. | Ma net7arrek ken ki net3abba.
8 بلايص، والتاسعة للشوفار. | 8 blayes, wettes3a lechchifour.
عندي خيط أحمر ولّا أزرق ولّا أصفر. | 3andi 5it a7mer walla azra9 walla asfer.
نجري من ولاية لولاية، وفي السباق متاعكم زادا. | Nejri men wileya l wileya, w fessbe9 mta3kom zeda.

thing | الكار الصفراء | El kar essafra
كي توقف تستنّى فيّا ما نجيش. تمشي؟ نجي. | Ki to9ef testanna fiya ma njich. Temchi? Nji.
فيّا ديما بلاصة لواحد آخر. | Fiya dima blasa l wa7ed e5er.
الناس تجري ورايا، وما سرقت شي. | Ennes tejri waraya, w ma sra9t chay.
طويلة، في العاصمة، ولوني كيما الليم. | Twila, fel 3asma, w louni kima ellim.

thing | المفتاح | El Mofte7
نضيع ديما في قاع الساك. | Ndhi3 dima fi 9a3 essak.
كي تلقاني، تلقاني في آخر بلاصة. | Ki tal9ani, tal9ani fi e5er blasa.
صغير، ونحكم في الدار الكل. | S8ir, w no7kom feddar elkoll.
بلا بيّا، ترقد قدّام الباب. | Bla biya, tor9ed 9oddem el beb.

thing | المكيّف | El Moukayyef
العايلة تتعارك: 18 ولّا 24؟ | El 3ayla tet3arek: 18 walla 24?
نبرّد الدار، ونسخّن الفاتورة. | Nbarred eddar, w nsa55en el fatoura.
كي نوقف، الناس الكل تطلّ من الشبّاك. | Ki no9ef, ennes elkoll tel men echchobbek.
في أوت، ما عندكمش صاحب خير منّي. | Fi out, ma 3andkomch sa7eb 5ir menni.

thing | الكانون | El Kanoun
ناكل الفحم ونعطي الدفاء. | Nekel elfa7m w na3ti eddfe.
من طين، وصغير، وفي وسط القعدة. | Men tin, w s8ir, w fi wost el 9a3da.
البخور يرقص فوقي. | El b5our yor9es fou9i.
التاي يطيب عليّا، بالشويّة بالشويّة. | Ettay ytib 3liya, bechchwaya bechchwaya.

thing | الويفي | El Wifi
ما تشوفنيش، أما كي نمشي الدار الكل تعيّط. | Ma tchoufnich, ama ki nemchi eddar elkoll t3ayyat.
الضيف يسأل عليّا قبل ما يسأل على صحّتكم. | Edhdhif yes2el 3liya 9bal ma yes2el 3la sa77etkom.
نضعف كي تدخل لبيت النوم. | Nodh3ef ki tod5ol l bit ennoum.
عندي كلمة سرّ طويلة، ملصوقة تحت بواط. | 3andi kelmet serr twila, malsou9a ta7t boite.

thing | المشموم | El Machmoum
نعيش ليلة وحدة، وريحتي تكمّل السهرة. | N3ich lila wa7da, w ri7ti tkammel essahra.
يصنعوني كعبة كعبة، بخيط أحمر. | Yasn3ouni ka3ba ka3ba, b 5it a7mer.
بلاصتي فوق الوذن. | Blasti fou9 el wdhen.
فلّ ولّا ياسمين، في قهاوي الصيف. | Fell walla yesmin, fi 9hawi essif.

thing | السفساري | Essafseri
نتشدّ باليدّ، وساعات بالسنّين. | Netchadd bel yedd, w se3at bessennin.
قماشة وحدة، بلا خياطة وبلا زرّ. | 9mecha wa7da, bla 5yata w bla zerr.
أبيض، مالراس حتّى للساقين. | Abyedh, merras 7atta lessa9in.
جدّتي كانت تخرج بيّا للسوق. | Jaddti kenet to5roj biya lessou9.

thing | الدربوكة | Eddarbouka
كي يضربوني، الناس تفرح. | Ki yodhrbouni, ennes tefra7.
نشبه للقلّة، وما نشدّش الماء. | Nochbeh lel 9olla, w ma nchedech el me.
جلدتي مشدودة، والمزاج زادا. | Jeldti machdouda, wel mzej zeda.
بلا بيّا، العرس اجتماع. | Bla biya, el 3ers ejtime3.

thing | الدينار | Eddinar
عندي زوز وجوه، والناس تحبّ الاثنين. | 3andi zouz wjouh, wennes t7ebb lethnin.
كي نكثر نخفّف القلب، وكي ننقص نثقّلو. | Ki nokther n5affef el 9alb, w ki non9es nthe99lou.
كل يوم يقيسوني على الأورو، وما نحبّش الميزان. | Kol youm y9isouni 3al euro, w ma n7ebbech el mizen.
1000 ملّيم يعملو واحد منّي. | 1000 mallim ya3mlou wa7ed menni.

thing | الخمسة | El 5omsa
نقول «قف»، وما نحكيش. | N9oul «9ef», w ma ne7kich.
نسكن فوق الباب، ولّا في الرقبة. | Noskon fou9 el beb, walla ferra9ba.
عندي صوابع، وما نكتبش. | 3andi swabe3, w ma nektebch.
نحاربو العين، من زمان جدود جدودكم. | N7areb el 3in, men zmen jdoud jdoudkom.

thing | الفسيفساء | El Fsifse
كل قطعة منّي ما تعني شي. مع بعضنا؟ تصويرة. | Kol 9et3a menni ma ta3ni chay. M3a ba3dhna? Taswira.
من بعيد أحلى من قريب. | Men b3id a7la men 9rib.
حجر صغير ملوّن، والصبر كبير. | 7jar s8ir mlawwen, wessbar kbir.
الرومان حطّوني في القاعة، وتوّا في المتحف. | Erroumen 7attouni fel 9a3a, w tawa fel mat7af.

animal | الجمل | Ejjmal
عندي شفر طويل، وما نعملش ماكياج. | 3andi chfar twil, w ma na3melch maquillage.
نقعد أيّام بلا ماء، وما نتشكّاش. | No93od ayyem bla me, w ma netchakkech.
عندي جبل فوق ظهري. | 3andi jbal fou9 dhahri.
سفينة الصحراء. | Sfinet essa7ra.

animal | القطّوس | El 9attous
نرقد نصف النهار، والنصف الآخر نرتاح. | Nor9ed nosf ennhar, wennosf le5er nerte7.
تشريلي فرش، نرقد في الكرذونة. | Techrili farch, nor9ed fel kardhouna.
يقولو عندي 7 أرواح. | Y9oulou 3andi 7 arwe7.
الفار ما يستدعنيش لعرسو. | El far ma yestad3inich l 3ersou.

animal | الفنك | El Fennec
وذنيّا أكبر من وجهي. | Wedhniya akber men wejhi.
النهار نرقد تحت الرمل، والليل متاعي. | Ennhar nor9ed ta7t erramel, wellil mta3i.
ثعلب، أما في أصغر قياس. | Tha3leb, ama fi as8ar 9yes.
«لبيب» متاع البيئة من عايلتي. | «Labib» mta3 el bi2a men 3ayelti.

animal | النحلة | Enna7la
نرقص باش نوري الثنيّة لخواتي. | Nor9es bech nwarri ethneya l 5wati.
نخدم عند ملكة، بلا كونجي. | Ne5dem 3and malka, bla congé.
ندور على النوّار، والنوّار يشكرني. | Ndour 3annawwar, wennawwar yochkorni.
نعملكم العسل، وما تقولوش صحّة. | Na3melkom el 3sal, w ma t9oulouch sa77a.

animal | القرنيط | El 9arnit
عندي 3 قلوب، ودمّي أزرق. | 3andi 3 9loub, w dammi azra9.
كي نخاف، نرمي الحبر ونهرب. | Ki n5af, narmi el 7bar w nohrob.
في قرقنة، القلّة تشدّني. | Fi 9er9na, el 9olla tcheddni.
8 ذرعان، وما عندي حتّى كتف. | 8 dhor3an, w ma 3andi 7atta ktef.

animal | الوطواط | El Watwat
نرقد وراسي لوطى، وما يدورش بيّا. | Nor9ed w rasi louta, w ma ydourch biya.
نشوف بوذنيّا. | Nchouf b wedhniya.
نطير، وما نيش عصفور. | Ntir, w manich 3asfour.
بطل في السينما يلبس كيفي بالليل. | Batal fessinima yelbes kifi bellil.

animal | الفلامنغو | El Flamengo
نتولد رمادي، والماكلة هي اللي تلوّنّي. | Netwled rmedi, wel mekla hiya elli tlawwenni.
نوقف على ساق وحدة، والأخرى ترتاح. | No9ef 3la se9 wa7da, wlo5ra terte7.
نعدّي الشتاء في السباخ متاعكم. | N3addi echchta fessbe5 mta3kom.
طوير طويل وردي. | Twir twil wardi.

animal | الزرافة | Ezzarafa
رقبتي فيها 7 عظام، كيما رقبتك بالضبط. | Ra9abti fiha 7 3dham, kima ra9abtek bedhdhabt.
نفطر من فوق الشجرة، بلا سلّوم. | Noftor men fou9 echchajra, bla salloum.
باش نشرب، لازم نحلّ ساقيّا. | Bech nochrob, lezem n7all sa9iya.
أطول حيوان في الدنيا. | Atwel 7ayawen feddenya.

animal | القنفود | El 9anfoud
تحبّ تعنّقني؟ خمّم مرّتين. | T7ebb t3anna9ni? 5ammem martin.
كي نخاف، نولّي كورة. | Ki n5af, nwalli koura.
نخرج بالليل ناكل الدود في الجنينة. | No5roj bellil nekel eddoud fejjnina.
صغير، وفوق ظهري شوك. | S8ir, w fou9 dhahri chouk.

animal | الحمار | El 7mar
كي نقول لا، ما ثمّة شكون يبدّل رايي. | Ki n9oul la, ma famma chkoun ybaddel rayi.
كنت الكميون متاع جدّ جدّك. | Kont el camion mta3 jadd jaddek.
وذنيّا طوال، وصوتي أطول. | Wedhniya twal, w sawti atwel.
جحا ما يمشي بلا بيّا. | J7a ma yemchi bla biya.

animal | السلحفاة | Essol7fet
نولد في البرّ ونعيش في البحر، ساعات. | Netwled fel barr w n3ich fel b7ar, se3at.
ننجم نعيش أكثر من مية عام. | Nnajjem n3ich akther men myet 3am.
داري ديما معايا، وما نخلّصش كراء. | Dari dima m3aya, w ma n5allasch kre.
بالشويّة ربحت السباق مع الأرنب. | Bechchwaya rba7t essbe9 m3a el arnab.

when | العيد الصغير | El 3id essghir
الجيب متاع الصغار يولّي أغلى من جيب الكبار. | Ejjib mta3 essghar ywalli a8la men jib el kbar.
نستنّاو القمرة باش نعرفو. | Nestannew el 9amra bech na3rfou.
كعك وغرايبة، وقهوة في وسط النهار: غريبة! | Ka3k w 8rayba, w 9ahwa fi wost ennhar: 8riba!
رمضان كمّل. | Romdhan kammel.

when | الباك | El Bac
العايلة الكل تحفظ، وواحد برك يعدّي. | El 3ayla elkoll ta7fedh, w wa7ed bark y3addi.
التلفزة تسكت، والجيران زادا. | Ettalvza toskot, wejjiren zeda.
في جوان، والماء بالزهر على الطاولة. | Fi jwen, wel me bezzhar 3attawla.
وراه الجامعة، إن شاء الله. | Warah ejjem3a, ennchallah.

when | العرس | El 3ers
برشا ناس تاكل، وزوز ما يلحقوش ياكلو. | Barcha nes tekel, w zouz ma yel79ouch yeklou.
الكراهب تزمّر، وما ثمّة زحمة. | El krahab tzammer, w ma famma za7ma.
قبلي بليلة، الحنّة. | 9abli b lila, el 7enna.
طبلة وزكرة، وتصويرة مع عمّك اللي ما تعرفوش. | Tabla w zokra, w taswira m3a 3ammek elli ma ta3rfouch.

when | رأس العام | Ras el 3am
نحسبو بالمقلوب، من 10. | Na7sbou belma9loub, men 10.
كل واحد يوعد روحو. الوعد يعيش 3 أيّام. | Kol wa7ed yew3ed rou7ou. El wa3d y3ich 3 ayyem.
القاطو في الليل، والرزنامة جديدة في الصباح. | El gateau fellil, werrouznama jdida fessbe7.
ليلة 31 ديسمبر. | Lilet 31 dicembre.

when | الرجوع للمدرسة | Errjou3 lel madrsa
الوالدين فرحانين، والصغار يفكّرو. | El weldin far7anin, wessghar yfakkrou.
الساك أثقل من مولاه. | Essak ath9al men moulah.
كرارس جديدة، وقلم يضيع في أوّل جمعة. | Krares jdida, w 9lam ydhi3 fi awwel jem3a.
في سبتمبر، كي يوفى الصيف. | Fi septembre, ki youfa essif.

when | القايلة | El 9ayla
الشوارع فارغة، حتّى القطاطس في الظلّ. | Echchwera3 fer8a, 7atta el 9tates fedhdhell.
الكبار يرقدو، والصغار ممنوع عليهم الحسّ. | El kbar yor9dou, wessghar mamnou3 3lihom el 7ess.
جدّتي تقول: ثمّة شكون يهزّ الصغار اللي ما يرقدوش! | Jaddti t9oul: famma chkoun yhezz essghar elli ma yor9douch!
نصّ النهار في الصيف، والشمس تطيّب عظمة. | Noss ennhar fessif, wechchams ttayyeb 3adhma.

when | الصولد | Essolde
الناس تشري حاجات ما تستحقّهاش، وتروّح فرحانة. | Ennes techri 7ajet ma testa79hech, w trawwa7 far7ana.
السوم القديم مشطّب بالأحمر. | Essoum el 9dim mchatteb bel a7mer.
مرّتين في العام، وقياسك ديما كمّل. | Martin fel 3am, w 9yesek dima kammel.
30، 50، 70 بالمية. | 30, 50, 70 bel mya.

when | نهار الأحد | Nhar el a7ad
الفيقة بلا منبّه، والفطور ساعة ونصف. | El fi9a bla mnabbeh, wel ftour se3a w nosf.
العايلة الكل عند جدّتي. | El 3ayla elkoll 3and jaddti.
الكورة في العشيّة، والدروس تستنّى. | El koura fel 3chiya, weddrous testanna.
غدوة خدمة. | 8odwa 5edma.

who | حنبعل | 7annibal
عدّيت الجبال بحيوانات ما تحبّش البرد. | 3addit ejjbel b 7ayawanet ma t7ebbech el bard.
بابا إسمو عملقار، وهو اللي علّمني. | Baba esmou 3amal9ar, w houwa elli 3allemni.
روما ما كانتش ترقد بسببي. | Rouma ma kenetch tor9ed b sababi.
قايد قرطاج، ومعايا الفيلة. | 9ayed 9artaj, w m3aya el fila.

who | علّيسة | 3allisa
جيت بالباطو من صور، بلا كاري في راسي. | Jit bel batou men Sour, bla kari fi rasi.
طلبت أرض قدّ جلد ثور، وخذيت مدينة. | Tlabt ardh 9add jeld thour, w 5dhit mdina.
الشاعر فرجيل يسمّيني ديدون. | Echcha3er Virgile ysammini Didon.
أسّست قرطاج. | Assast 9artaj.

who | ابن خلدون | Ebn 5aldoun
كتبت مقدّمة، وولّات أشهر مالكتاب. | Ktebt m9adma, w wallet achher mel kteb.
تولدت في تونس، ووفيت في القاهرة. | Twledt fi Tounes, w wfit fel 9ahra.
علم الاجتماع يقولّي بابا. | 3elm el ejtime3 y9oulli baba.
واقف في شارع بورقيبة بكتاب في يدّي. | Wa9ef fi chera3 Bourguiba b kteb fi yeddi.

who | أبو القاسم الشابي | Abou el 9asem Echchebbi
عشت 25 عام برك، وكلامي مازال يعيش. | 3echt 25 3am bark, w klemi mazel y3ich.
«أغاني الحياة» ديواني. | «A8ani el 7ayet» diweni.
من توزر، والناس توقف كي تغنّي كلامي. | Men Tozeur, wennes to9ef ki t8anni klemi.
«إذا الشعب يوما أراد الحياة». | «Idha echcha3bou yawman arada el 7ayet».

who | أنس جابر | Ons Jabeur
يقولولي وزيرة السعادة، وما عنديش مكتب. | Y9oulouli wazirt essa3ada, w ma 3andich maktab.
من قصر هلال، وخدمتي مضرب وكورة صغيرة. | Men 9sar Hlel, w 5edmti madhreb w koura s8ira.
وصلت لفينال ويمبلدون مرّتين. | Wsolt l finale Wimbledon martin.
نجمة التنس التونسي. | Nejmet ettennis ettounsi.

who | أسامة الملّولي | Oussama Mellouli
ربحت الذهب في البيسين، وبعد ربحتو في الماء المفتوح. | Rba7t edhdhheb fel piscine, w ba3d rba7tou fel me el maftou7.
بكين ولندن ما ننساهمش. | Bekin w London ma nensehomch.
نفطر ماء، ونتعشّى كيلومترات. | Noftor me, w net3achcha kilométrat.
بطل السباحة التونسي في الأولمبياد. | Batal essbe7a ettounsi fel Olympiades.

who | محمّد القمّودي | M7ammed El 9ammoudi
في مكسيكو 1968، سبقتهم بشويّة برك. | Fi Mexico 1968, sba9thom bechwaya bark.
4 ميداليات أولمبية، وساقين ما يتعبوش. | 4 midalyet olympiya, w sa9in ma yet3bouch.
من جيهة قفصة، ونحبّ المسافات الطويلة. | Men jihet 9afsa, w n7ebb el masefet ettwila.
أوّل ذهب أولمبي لتونس: 5000 متر جري. | Awwel dhheb olympi l Tounes: 5000 mètre jari.

who | توحيدة بن الشيخ | Tawhida Ben Echchikh
قريت في باريس، وقت البنات ما يسافروش وحدهم. | 9rit fi Paris, wa9t el bnet ma ysefrouch wa7adhom.
داويت برشا نساء وصغار. | Dewit barcha nse w s8ar.
تصويرتي في ورقة العشرة دنانير. | Taswirti fi war9et el 3achra dnenir.
أوّل طبيبة تونسية. | Awwel tbiba tounsiya.

who | جحا | J7a
كريت دار، وخلّيت فيها مسمار. | Krit dar, w 5allit fiha mosmar.
نحسب الحمير، وديما ننسى اللي راكب عليه. | Na7seb el 7mir, w dima nensa elli rakeb 3lih.
العرب يضحكو عليّا، والأتراك زادا. | El 3rab yadh7kou 3liya, wel atrak zeda.
حكاياتي تبدا: «مرّة...» والكل يضحك. | 7kayeti tabda: «marra...» welkoll yadh7ek.

who | أمّي سيسي | Ommi Sissi
كنت نكنس في الدار، ولقيت فلّيس. | Kont noknes feddar, w l9it flayyes.
عندي قطّوس يحبّ ياكل من صحني. | 3andi 9attous y7ebb yekel men sa7ni.
القطّوس خسر ذيلو بسبب الماكلة. | El 9attous 5ser dhilou b sbab el mekla.
خرّافة تونسية، وجدّتي تعرفها على قلبها. | 5orrafa tounsiya, w jaddti ta3refha 3la 9albha.

who | الهادي الجويني | El Hedi Jouini
لاموني اللي غارو منّي. | Lamouni elli 8arou menni.
العود متاعي ما يفارقنيش. | El 3oud mta3i ma yfare9nich.
غنّيت على الليل، وعلى ريحة النوّار. | 8annit 3allil, w 3la ri7et ennawwar.
«تحت الياسمينة في الليل». | «Ta7t el yesmina fellil».

who | شارلي شابلن | Charlie Chaplin
ضحّكت الدنيا الكل، بلا كلمة. | Dha77akt eddenya elkoll, bla kelma.
مشيتي كيما البطريق. | Mechiti kima el batri9.
شاشية مدوّرة، عصا، وموسطاش صغير. | Chapeau mdawwer, 3sa, w moustache s8ir.
نجم السينما الصامتة. | Nejm essinima essamta.

who | ليونيل ميسي | Lionel Messi
قالولي قصير، قلتلهم اعطيوني الكورة. | 9alouli 9sir, 9oltelhom a3tiouni el koura.
الساق اليسار متاعي أشهر منّي. | Esse9 el ysar mta3i achher menni.
برشلونة كانت داري 20 عام. | Barchelona kenet dari 20 3am.
قايد الأرجنتين في كاس العالم 2022. | 9ayed el Argentine fi kes el 3alem 2022.

who | أينشتاين | Einstein
شعري ما يعرفش المشط. | Cha3ri ma ya3refch el mocht.
أشهر تصويرة ليّا، لساني خارج. | Achher taswira liya, lseni 5arej.
الوقت يطوال ويقصار. اسأل عند طبيب السنّين. | El wa9t ytouel w ye9sar. Es2el 3and tbib essennin.
النظرية النسبية متاعي. | Ennadhariya ennesbiya mta3i.

who | نيوتن | Newton
كنت قاعد في الجنينة، وجاتني فكرة من فوق. | Kont 9a3ed fejjnina, w jetni fekra men fou9.
كل ما تطيح تسبّني، وأنا كان شرحت. | Kol ma tti7 tsebbni, w ena ken chra7t.
إنجليزي، ونحبّ الحساب والضوء. | Englizi, w n7ebb el 7seb wedhdhaw.
التفّاحة والجاذبية. | Ettoffe7a wejjadhbiya.

who | السندباد | Essendabed
كل مرّة نقول: هاذي آخر سفرة. | Kol marra n9oul: hethi e5er safra.
الباطو متاعي ديما يغرق، وأنا ديما نروّح. | El batou mta3i dima yo8re9, w ena dima nrawwa7.
طير الرخّ هزّني في مخالبو. | Tir erro55 hazzni fi m5albou.
بحّار من بغداد، و7 رحلات. | Ba77ar men Ba8ded, w 7 ra7let.

who | شهرزاد | Chahrazed
نحكي باش نعيش. | Ne7ki bech n3ich.
كل ليلة، نوقف في أحسن بلاصة. | Kol lila, no9ef fi a7sen blasa.
الملك شهريار يحبّ يعرف التكملة. | El malek Chahriar y7ebb ya3ref ettakmla.
ألف ليلة وليلة. | Alf lila w lila.

who | سندريلا | Cinderella
وقتي محسوب: نصف الليل، ونروّح. | Wa9ti ma7soub: nosf ellil, w nrawwa7.
كرهبتي كانت قرعة. | Karhabti kenet 9ar3a.
خلّيت فردة صبّاط، وما رجعتش عليها. | 5allit fardet sabbat, w ma rja3tch 3liha.
الأمير دار على البيوت الكل يقيس في الساقين. | El amir dar 3la el byout elkoll y9is fessa9in.
`.trim().split(/\n\n+/).map((block) => {
  const [head, ...clues] = block.split('\n').map((line) => line.split('|').map((x) => x.trim()));
  return { kind: head[0], w: both(head.slice(1)), clues: clues.map(both) };
});
