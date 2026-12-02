/* Slime Time: life in the Hatchery (17z33, Isaac: "the biomes and the Hatchery are the main focal points ... the
 * Hatchery almost a game of its own ... everything accessible right there, from the slime on the stand").
 * Config: data.js HATCH_LIFE. Kept on each slot's egg (e.care) and on the Hatchery (H.treats, H.visitor, H.hall).
 *
 *   Care      Once it hatches it has needs: Hunger, Mood, Energy and Mess. They drift in real time, also while
 *             you're away (nothing ever dies: a need left at the bottom counts as a care mistake). Feed, give a
 *             treat, clean up, play, train, put it to bed: all from buttons under it.
 *   Personality  Brave, Gentle, Lazy, Smart, Cheerful or Grumpy grows out of how you raise it, and changes how it
 *             fights in a run (net/mission-sim.js _gear reads it).
 *   Training  each session teaches it a stat point (it slacks off now and then when it's unhappy), up to a cap
 *             per stage; they come with it into a run.
 *   Morphing  care bends it, never shown: care mistakes pull toward the neglect forms; a stage raised without
 *             a mistake and in good spirits can open a form it could never reach in a run (a Hatchery-only path).
 *             Its personality leans it toward some elements.
 *   Biomes    every run brings home treats from the biomes you spent time in (more from your side's), and the
 *             more land your side holds, the more data the run pays. A treat pulls its next morph toward
 *             that biome's element.
 *   Visitors  after a run a wild slime from a biome you were in may come by with a gift, a trade, an egg or a
 *             challenge for the one on the stand.
 *   Hall of Fame  a fully grown one (Baron) can retire instead of going into a run: it joins the Hall, its line
 *             gains a trait, and every one in the Hall makes runs pay a little more data.
 * The rules are plain functions of (H, egg, now) so scripts/hatch-life-test.js can drive them. */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  function C() { return D.HATCH_LIFE; }
  var NEEDS = ["hunger", "mood", "energy"];
  var STATS = ["str", "agi", "vit", "int", "dex", "luk"], STAT_NAME = { str: "STR", agi: "AGI", vit: "VIT", int: "INT", dex: "DEX", luk: "LUK" };
  var STAT_TEXT = { str: "Power drills", agi: "Running", vit: "Endurance", int: "Puzzles", dex: "Target practice", luk: "Games of chance" };
  /* the elements each personality leans toward when it morphs */
  var LEAN = { brave: ["fire", "beast"], gentle: ["holy", "nature"], lazy: ["slime", "water"], smart: ["machine", "ice"], cheerful: ["wind", "nature"], grumpy: ["dark"] };
  function clamp(v) { return Math.max(0, Math.min(100, v)); }
  /* Pinned (Dec 1): these were once worked out from the letters of each id. The numbers are kept here so that
   * renaming an id can never change a hidden rule. An id with no entry falls back to the old sum. */
  var FORM_PIN = {"meloom|-":4251510456,"meloom|brave":3179017857,"meloom|cheerful":4022574301,"meloom|gentle":2251980088,"meloom|grumpy":2882316013,"meloom|lazy":2575812687,"meloom|smart":3221676626,"melar|-":3242694093,"melar|brave":2825673796,"melar|cheerful":2420314782,"melar|gentle":2591665599,"melar|grumpy":2612982894,"melar|lazy":2707088136,"melar|smart":2270620391,"plub2|-":3660907094,"plub2|brave":1976458915,"plub2|cheerful":2022247883,"plub2|gentle":386783346,"plub2|grumpy":1194221087,"plub2|lazy":1494513389,"plub2|smart":3538204912,"plub|-":3864839137,"plub|brave":2147939648,"plub|cheerful":2866136458,"plub|gentle":1932401235,"plub|grumpy":1181997898,"plub|lazy":3618628724,"plub|smart":1249907075,"bolbar|-":2247560777,"bolbar|brave":982207928,"bolbar|cheerful":4073152306,"bolbar|gentle":3363257915,"bolbar|grumpy":2911521426,"bolbar|lazy":2289781676,"bolbar|smart":1192282251,"blimoom|-":938345106,"blimoom|brave":1114628183,"blimoom|cheerful":3552666431,"blimoom|gentle":3321301262,"blimoom|grumpy":992900195,"blimoom|lazy":506436513,"blimoom|smart":1016877028,"melor|-":2985236931,"melor|brave":2914052694,"melor|cheerful":33288236,"melor|gentle":3728096689,"melor|grumpy":2507585240,"melor|lazy":2641372262,"melor|smart":2803279125,"pumoom|-":301705701,"pumoom|brave":380474444,"pumoom|cheerful":1268209014,"pumoom|gentle":3879240919,"pumoom|grumpy":1675156934,"pumoom|lazy":177777488,"pumoom|smart":2125331519,"embar|-":3678426158,"embar|brave":3500326123,"embar|cheerful":885682275,"embar|gentle":1734294762,"embar|grumpy":3351168759,"embar|lazy":1582420853,"embar|smart":4066288392,"phemorus|-":614631751,"phemorus|brave":3679620194,"phemorus|cheerful":2720200712,"phemorus|gentle":1594030453,"phemorus|grumpy":1600009572,"phemorus|lazy":2190037986,"phemorus|smart":3035600641,"melorus|-":3178000971,"melorus|brave":2734293102,"melorus|cheerful":3918819572,"melorus|gentle":215150649,"melorus|grumpy":3265368000,"melorus|lazy":1940455358,"melorus|smart":1585341885,"porbar|-":799210759,"porbar|brave":3770888610,"porbar|cheerful":3626730312,"porbar|gentle":3684000949,"porbar|grumpy":2523295140,"porbar|lazy":2471865634,"porbar|smart":3168548929,"emb|-":1786181641,"emb|brave":2956264952,"emb|cheerful":2870558322,"emb|gentle":1818706043,"emb|grumpy":900832210,"emb|lazy":1222883564,"emb|smart":3166442443,"mubogon|-":1286901472,"mubogon|brave":2592784249,"mubogon|cheerful":2056391077,"mubogon|gentle":2117796864,"mubogon|grumpy":1069957909,"mubogon|lazy":2366509767,"mubogon|smart":3379455866,"pumorus|-":423367340,"pumorus|brave":2560317229,"pumorus|cheerful":3330954441,"pumorus|gentle":2702145660,"pumorus|grumpy":1223263401,"pumorus|lazy":923837371,"pumorus|smart":1120382638,"belar|-":133022181,"belar|brave":531180620,"belar|cheerful":1754586486,"belar|gentle":189320407,"belar|grumpy":2280203718,"belar|lazy":4014846800,"belar|smart":2276037695,"bolbor|-":195220880,"bolbor|brave":1113129513,"bolbor|cheerful":1961300469,"bolbor|gentle":2112154544,"bolbor|grumpy":2533788005,"bolbor|lazy":1723853271,"bolbor|smart":2741192330,"bolb2|-":2059730658,"bolb2|brave":2319206311,"bolb2|cheerful":305538479,"bolb2|gentle":1263956766,"bolb2|grumpy":1326147347,"bolb2|lazy":3911176849,"bolb2|smart":3481600852,"bolb|-":2137837277,"bolb|brave":548972180,"bolb|cheerful":2477035854,"bolb|gentle":2112411343,"bolb|grumpy":3450655838,"bolb|lazy":4131653496,"bolb|smart":1391169175,"pluborus|-":572948914,"pluborus|brave":4106964855,"pluborus|cheerful":2010103519,"pluborus|gentle":2234730670,"pluborus|grumpy":3458966275,"pluborus|lazy":2697442113,"pluborus|smart":97230340,"flumoom|-":710878467,"flumoom|brave":4282804502,"flumoom|cheerful":3748112620,"flumoom|gentle":2358087537,"flumoom|grumpy":1879803544,"flumoom|lazy":3088562214,"flumoom|smart":4172030933,"plubi|-":3036639782,"plubi|brave":3593321075,"plubi|cheerful":4111808955,"plubi|gentle":3073693954,"plubi|grumpy":2750713359,"plubi|lazy":3227957597,"plubi|smart":18605408,"lumorus|-":641387365,"lumorus|brave":3122482636,"lumorus|cheerful":4110888438,"lumorus|gentle":2954463575,"lumorus|grumpy":750379590,"lumorus|lazy":914619344,"lumorus|smart":572372415,"bolbin|-":3228370353,"bolbin|brave":779654864,"bolbin|cheerful":2942793274,"bolbin|gentle":2717145507,"bolbin|grumpy":401523770,"bolbin|lazy":2253171940,"bolbin|smart":2805007475,"zimin|-":2779188549,"zimin|brave":1488683564,"zimin|cheerful":1381161686,"zimin|gentle":1541316151,"zimin|grumpy":3632096294,"zimin|lazy":663218864,"zimin|smart":3233540639,"pluba|-":2722659101,"pluba|brave":1263823444,"pluba|cheerful":261261838,"pluba|gentle":1595425423,"pluba|grumpy":3358127390,"pluba|lazy":731127608,"pluba|smart":2889824599,"marboom|-":317881725,"marboom|brave":2333067444,"marboom|cheerful":381648366,"marboom|gentle":2139579503,"marboom|grumpy":3902281470,"marboom|lazy":3918934040,"marboom|smart":3175161271,"morbi|-":1573003759,"morbi|brave":4260516218,"morbi|cheerful":3663204784,"morbi|gentle":2072452957,"morbi|grumpy":2640011660,"morbi|lazy":529102298,"morbi|smart":600157801,"volm|-":628124091,"volm|brave":2433279838,"volm|cheerful":280941764,"volm|gentle":2343541097,"volm|grumpy":2562457424,"volm|lazy":1485086222,"volm|smart":2498630349,"blimi|-":858697449,"blimi|brave":2179514968,"blimi|cheerful":2535493970,"blimi|gentle":668808283,"blimi|grumpy":4087581618,"blimi|lazy":2839458764,"blimi|smart":2389589291,"whimar|-":2537871286,"whimar|brave":881227011,"whimar|cheerful":983495595,"whimar|gentle":1226263122,"whimar|grumpy":2075277567,"whimar|lazy":1031035085,"whimar|smart":2018515536,"lumi|-":1981685512,"lumi|brave":2673561105,"lumi|cheerful":1856952909,"lumi|gentle":1923012936,"lumi|grumpy":574118749,"lumi|lazy":2446608447,"lumi|smart":3140911298,"zim|-":4260985088,"zim|brave":274398873,"zim|cheerful":1172065349,"zim|gentle":446388128,"zim|grumpy":2951082677,"zim|lazy":1248278631,"zim|smart":1019493786,"melin|-":2183348755,"melin|brave":3691917798,"melin|cheerful":16864156,"melin|gentle":3687486593,"melin|grumpy":3841730952,"melin|lazy":1166475670,"melin|smart":3487786629,"whimoom|-":3802925054,"whimoom|brave":2645514619,"whimoom|cheerful":3471569427,"whimoom|gentle":255649850,"whimoom|grumpy":3342099431,"whimoom|lazy":3010396645,"whimoom|smart":1050181304,"bel|-":3344041567,"bel|brave":2459455530,"bel|cheerful":2893382592,"bel|gentle":3968230093,"bel|grumpy":2970673564,"bel|lazy":653879210,"bel|smart":3743140601,"plubin|-":126816016,"plubin|brave":19878825,"plubin|cheerful":1907192437,"plubin|gentle":1766275120,"plubin|grumpy":2187908581,"plubin|lazy":170476119,"plubin|smart":1647941642,"morbin|-":2065083265,"morbin|brave":1787044064,"morbin|cheerful":29356458,"morbin|gentle":3384817267,"morbin|grumpy":1892083306,"morbin|lazy":3331313300,"morbin|smart":1631342115,"brimar|-":131638349,"brimar|brave":2292175556,"brimar|cheerful":2989640222,"brimar|gentle":192756031,"brimar|grumpy":214073326,"brimar|lazy":3254624904,"brimar|smart":1737122151,"mubar2|-":408345696,"mubar2|brave":1667523833,"mubar2|cheerful":839779877,"mubar2|gentle":752520320,"mubar2|grumpy":3999648661,"mubar2|lazy":1389053767,"mubar2|smart":2454195450,"mubar|-":3185314236,"mubar|brave":2811881469,"mubar|cheerful":3729810361,"mubar|gentle":4243457996,"mubar|grumpy":1530794329,"mubar|lazy":2604915499,"mubar|smart":1796638302,"muborus|-":1066043625,"muborus|brave":1722301528,"muborus|cheerful":428298066,"muborus|gentle":1095385691,"muborus|grumpy":219191730,"muborus|lazy":1570083276,"muborus|smart":1932375851,"pumomar|-":626377533,"pumomar|brave":3539011060,"pumomar|cheerful":4162629934,"pumomar|gentle":1408180911,"pumomar|grumpy":3170779710,"pumomar|lazy":3594208856,"pumomar|smart":828468215,"eggform_plub|-":954476540,"eggform_plub|brave":1317270205,"eggform_plub|cheerful":1277105785,"eggform_plub|gentle":3859875980,"eggform_plub|grumpy":1889439769,"eggform_plub|lazy":584380395,"eggform_plub|smart":343500574,"eggform_morbi|-":3550925110,"eggform_morbi|brave":896435843,"eggform_morbi|cheerful":2077791275,"eggform_morbi|gentle":912971474,"eggform_morbi|grumpy":1761985919,"eggform_morbi|lazy":2560422221,"eggform_morbi|smart":2033724368,"eggform_blimi|-":2339437288,"eggform_blimi|brave":3184762353,"eggform_blimi|cheerful":1376513965,"eggform_blimi|gentle":2315582376,"eggform_blimi|grumpy":1391145661,"eggform_blimi|lazy":107226271,"eggform_blimi|smart":3652009378,"eggform_lumi|-":919510045,"eggform_lumi|brave":3596327764,"eggform_lumi|cheerful":3622888718,"eggform_lumi|gentle":996828559,"eggform_lumi|grumpy":2759530526,"eggform_lumi|lazy":502450744,"eggform_lumi|smart":927361623,"eggform_nimb|-":3636674930,"eggform_nimb|brave":3864171447,"eggform_nimb|cheerful":2140045599,"eggform_nimb|gentle":186514926,"eggform_nimb|grumpy":1410750531,"eggform_nimb|lazy":2773053057,"eggform_nimb|smart":638241092,"eggform_pomi|-":4103442598,"eggform_pomi|brave":1051148531,"eggform_pomi|cheerful":1622876475,"eggform_pomi|gentle":2927858818,"eggform_pomi|grumpy":2604878223,"eggform_pomi|lazy":3216320733,"eggform_pomi|smart":1771400160,"eggform_mubi|-":2151317294,"eggform_mubi|brave":3117717483,"eggform_mubi|cheerful":612800867,"eggform_mubi|gentle":2161835498,"eggform_mubi|grumpy":3778709495,"eggform_mubi|lazy":1101884533,"eggform_mubi|smart":3683679752,"eggform_geli|-":3918865785,"eggform_geli|brave":2520227432,"eggform_geli|cheerful":1592546690,"eggform_geli|gentle":2118947243,"eggform_geli|grumpy":3184943138,"eggform_geli|lazy":3020819900,"eggform_geli|smart":2976204571,"eggform_bolbi|-":1217039467,"eggform_bolbi|brave":658564238,"eggform_bolbi|cheerful":2250312084,"eggform_bolbi|gentle":4189307609,"eggform_bolbi|grumpy":3728361824,"eggform_bolbi|lazy":3873968990,"eggform_bolbi|smart":3804477149,"eggform_whimi|-":2119627239,"eggform_whimi|brave":2888911106,"eggform_whimi|cheerful":2763276840,"eggform_whimi|gentle":2376434837,"eggform_whimi|grumpy":1958059652,"eggform_whimi|lazy":464737282,"eggform_whimi|smart":2244994721,"eggform_zimi|-":152728860,"eggform_zimi|brave":3927237469,"eggform_zimi|cheerful":2482826905,"eggform_zimi|gentle":3956271020,"eggform_zimi|grumpy":1985834809,"eggform_zimi|lazy":2541352715,"eggform_zimi|smart":3229764286,"eggform_brimi|-":4145979630,"eggform_brimi|brave":3261300523,"eggform_brimi|cheerful":953538979,"eggform_brimi|gentle":3117535530,"eggform_brimi|grumpy":481018935,"eggform_brimi|lazy":2384753845,"eggform_brimi|smart":274626120,"eggform_slumi|-":2096733385,"eggform_slumi|brave":3234350136,"eggform_slumi|cheerful":1576998578,"eggform_slumi|gentle":2590984635,"eggform_slumi|grumpy":2139248146,"eggform_slumi|lazy":3068037932,"eggform_slumi|smart":3444424459,"eggform_porbi|-":1528618284,"eggform_porbi|brave":408832429,"eggform_porbi|cheerful":1664540745,"eggform_porbi|gentle":1089681404,"eggform_porbi|grumpy":3905766441,"eggform_porbi|lazy":2692970299,"eggform_porbi|smart":3263865134,"eggform_meli|-":3696619145,"eggform_meli|brave":2091705464,"eggform_meli|cheerful":1238035954,"eggform_meli|gentle":3441067003,"eggform_meli|grumpy":2523193170,"eggform_meli|lazy":43085932,"eggform_meli|smart":2301882955,"eggform_lombi|-":1422664212,"eggform_lombi|brave":3699484357,"eggform_lombi|cheerful":1665264145,"eggform_lombi|gentle":3101782724,"eggform_lombi|grumpy":1647956177,"eggform_lombi|lazy":459657011,"eggform_lombi|smart":4085867702,"eggform_beli|-":2776062003,"eggform_beli|brave":3708844934,"eggform_beli|cheerful":46568124,"eggform_beli|gentle":3529877921,"eggform_beli|grumpy":4108476584,"eggform_beli|lazy":2104552374,"eggform_beli|smart":3463240229,"eggform_flumi|-":2395807629,"eggform_flumi|brave":2828059012,"eggform_flumi|cheerful":2436721118,"eggform_flumi|gentle":2437640703,"eggform_flumi|grumpy":2458957998,"eggform_flumi|lazy":1430756680,"eggform_flumi|smart":2231325735,"eggform_embi|-":859571014,"eggform_embi|brave":946521619,"eggform_embi|cheerful":596422619,"eggform_embi|gentle":3175989538,"eggform_embi|grumpy":2428654639,"eggform_embi|lazy":2393280125,"eggform_embi|smart":1666773248,"eggform_pumi|-":184052245,"eggform_pumi|brave":190343292,"eggform_pumi|cheerful":3574870150,"eggform_pumi|gentle":3556459143,"eggform_pumi|grumpy":1478466774,"eggform_pumi|lazy":779918048,"eggform_pumi|smart":3765058959,"eggform_marbi|-":1293338636,"eggform_marbi|brave":947998221,"eggform_marbi|cheerful":1130619945,"eggform_marbi|gentle":1548509660,"eggform_marbi|grumpy":3622264073,"eggform_marbi|lazy":3982635035,"eggform_marbi|smart":3102277006,"eggform_luli|-":4018688857,"eggform_luli|brave":998362440,"eggform_luli|cheerful":2881432290,"eggform_luli|gentle":3524575499,"eggform_luli|grumpy":3889817474,"eggform_luli|lazy":1827401756,"eggform_luli|smart":1454442747,"bolboom|-":469064200,"bolboom|brave":3190503697,"bolboom|cheerful":4176065357,"bolboom|gentle":4092447304,"bolboom|grumpy":2743553117,"bolboom|lazy":2820903231,"bolboom|smart":3657853890,"embard|-":4167178376,"embard|brave":3796197265,"embard|cheerful":1820228301,"embard|gentle":1226335688,"embard|grumpy":4172408797,"embard|lazy":1815273663,"embard|smart":4263547458,"geloom|-":2227030868,"geloom|brave":638012037,"geloom|cheerful":2420258513,"geloom|gentle":868621956,"geloom|grumpy":4134220177,"geloom|lazy":2390797555,"geloom|smart":1725252470,"muboom|-":838587692,"muboom|brave":3694444973,"muboom|cheerful":2297694281,"muboom|gentle":2341609468,"muboom|grumpy":862727209,"muboom|lazy":1262362427,"muboom|smart":2254510382,"gelar|-":2603622301,"gelar|brave":439473876,"gelar|cheerful":4165915534,"gelar|gentle":2242514959,"gelar|grumpy":4005216926,"gelar|lazy":3665219768,"gelar|smart":2065475031,"mub|-":3062444412,"mub|brave":3855619133,"mub|cheerful":4091111161,"mub|gentle":2464793868,"mub|grumpy":494357657,"mub|lazy":3771938923,"mub|smart":2881849502,"flumolm|-":1150519248,"flumolm|brave":2688831465,"flumolm|cheerful":3523898805,"flumolm|gentle":4027144048,"flumolm|grumpy":3706446885,"flumolm|lazy":3815019671,"flumolm|smart":3533090122,"flumorus|-":1899537677,"flumorus|brave":428809988,"flumorus|cheerful":2284015198,"flumorus|gentle":4055409279,"flumorus|grumpy":4076726574,"flumorus|lazy":3391109576,"flumorus|smart":4127044007,"zimar|-":3302935375,"zimar|brave":109106266,"zimar|cheerful":4282127120,"zimar|gentle":2356007869,"zimar|grumpy":3665897196,"zimar|lazy":1226088506,"zimar|smart":1910503241,"blim|-":1448763655,"blim|brave":3297564066,"blim|cheerful":3924463432,"blim|gentle":1912770741,"blim|grumpy":752064932,"blim|lazy":4261148962,"blim|smart":2695224385,"halmoom2|-":1869962316,"halmoom2|brave":3119191501,"halmoom2|cheerful":2177018345,"halmoom2|gentle":3394369948,"halmoom2|grumpy":1915384521,"halmoom2|lazy":3665530587,"halmoom2|smart":936926286,"halmoom|-":1220186360,"halmoom|brave":2398838337,"halmoom|cheerful":980499101,"halmoom|gentle":340192248,"halmoom|grumpy":4140284077,"halmoom|lazy":1577170703,"halmoom|smart":1740743186,"morbar|-":2413319965,"morbar|brave":1225131604,"morbar|cheerful":3132046862,"morbar|gentle":3182483087,"morbar|grumpy":650217758,"morbar|lazy":59609912,"morbar|smart":2851132759,"morbard|-":3279000650,"morbard|brave":2006123295,"morbard|cheerful":2132085335,"morbard|gentle":3490048454,"morbard|grumpy":2879803259,"morbard|lazy":896237001,"morbard|smart":931203100,"flumar|-":3262269256,"flumar|brave":2172238545,"flumar|cheerful":1648779277,"flumar|gentle":955927560,"flumar|grumpy":3584024349,"flumar|lazy":2060975871,"flumar|smart":3423496066,"gelor|-":793143267,"gelor|brave":1072861174,"gelor|cheerful":2890979916,"gelor|gentle":3519768529,"gelor|grumpy":2299257080,"gelor|lazy":2829867142,"gelor|smart":219653813,"nimbar|-":863315825,"nimbar|brave":1873772816,"nimbar|cheerful":442530426,"nimbar|gentle":2422158307,"nimbar|grumpy":106536570,"nimbar|lazy":2546303524,"nimbar|smart":2690863795,"beloom|-":2025597231,"beloom|brave":863299642,"beloom|cheerful":1791645040,"beloom|gentle":2673961245,"beloom|grumpy":113340748,"beloom|lazy":3575550618,"beloom|smart":2198765609,"nimb2|-":1721153946,"nimb2|brave":3650599407,"nimb2|cheerful":2633895239,"nimb2|gentle":1103506966,"nimb2|grumpy":3034702507,"nimb2|lazy":2825893753,"nimb2|smart":3981080332,"nimb|-":4014141429,"nimb|brave":3170547676,"nimb|cheerful":3803583846,"nimb|gentle":3505575271,"nimb|grumpy":2169913526,"nimb|lazy":350180288,"nimb|smart":2491872751,"pomorus|-":322000871,"pomorus|brave":3586920194,"pomorus|cheerful":4051584040,"pomorus|gentle":206255765,"pomorus|grumpy":4082847876,"pomorus|lazy":285292034,"pomorus|smart":2943003809,"zumboom|-":1996822561,"zumboom|brave":2761244672,"zumboom|cheerful":2732979018,"zumboom|gentle":313774355,"zumboom|grumpy":3858338314,"zumboom|lazy":313768500,"zumboom|smart":2181085251,"lular|-":323943512,"lular|brave":796578849,"lular|cheerful":1815973117,"lular|gentle":2964246360,"lular|grumpy":3594582285,"lular|lazy":2558733423,"lular|smart":96803826,"porboom|-":2789536804,"porboom|brave":3061208085,"porboom|cheerful":3887666433,"porboom|gentle":3530894036,"porboom|grumpy":323644097,"porboom|lazy":3665409379,"porboom|smart":1710753318,"nimbor|-":2230681378,"nimbor|brave":2846641767,"nimbor|cheerful":2010016111,"nimbor|gentle":2335097310,"nimbor|grumpy":2120991443,"nimbor|lazy":2852784721,"nimbor|smart":3266602516,"pumor2|-":240132206,"pumor2|brave":1695381163,"pumor2|cheerful":363846691,"pumor2|gentle":1264742314,"pumor2|grumpy":2923193015,"pumor2|lazy":2194362165,"pumor2|smart":3003674056,"pumor|-":3105840761,"pumor|brave":778856296,"pumor|cheerful":1961769090,"pumor|gentle":426048683,"pumor|grumpy":1492044578,"pumor|lazy":1567080636,"pumor|smart":1234833435,"brim|-":1748594785,"brim|brave":337766848,"brim|cheerful":2461067018,"brim|gentle":429719507,"brim|grumpy":3974283466,"brim|lazy":720629236,"brim|smart":3734701571,"pum2|-":4209744057,"pum2|brave":1241003304,"pum2|cheerful":3931501378,"pum2|gentle":1421782635,"pum2|grumpy":1787024610,"pum2|lazy":1786371964,"pum2|smart":530192347,"pum4|-":4033556342,"pum4|brave":1497487171,"pum4|cheerful":1743922411,"pum4|gentle":3309400722,"pum4|grumpy":246225471,"pum4|lazy":1993717005,"pum4|smart":1892445072,"pum5|-":1065122902,"pum5|brave":3197335715,"pum5|cheerful":4151684043,"pum5|gentle":2773862002,"pum5|grumpy":3581299743,"pum5|lazy":2605921517,"pum5|smart":464114416,"pum3|-":2929200907,"pum3|brave":2941472174,"pum3|cheerful":2040975412,"pum3|gentle":1734809721,"pum3|grumpy":849406464,"pum3|lazy":4181809150,"pum3|smart":1050087165,"pum|-":1578874141,"pum|brave":3080799316,"pum|cheerful":1652844558,"pum|gentle":3692261519,"pum|grumpy":1159996190,"pum|lazy":269624,"pum|smart":411833175,"pumum|-":3304895416,"pumum|brave":2579469185,"pumum|cheerful":3428424669,"pumum|gentle":1152033848,"pumum|grumpy":1782369773,"pumum|lazy":2553009999,"pumum|smart":2622127954,"mubor|-":2592759808,"mubor|brave":3537065369,"mubor|cheerful":2381498693,"mubor|gentle":1040993440,"mubor|grumpy":3545687989,"mubor|lazy":73393511,"mubor|smart":4282160282,"bela|-":4231754037,"bela|brave":1453660828,"bela|cheerful":1318428710,"bela|gentle":1739983143,"bela|grumpy":4274934390,"bela|lazy":1737441152,"bela|smart":415536047,"brimoom|-":2347536591,"brimoom|brave":2483384794,"brimoom|cheerful":2956375952,"brimoom|gentle":3560031293,"brimoom|grumpy":574953324,"brimoom|lazy":2889219258,"brimoom|smart":4284781769,"pomin|-":2591148318,"pomin|brave":2082494491,"pomin|cheerful":2474719795,"pomin|gentle":3344825690,"pomin|grumpy":2136204807,"pomin|lazy":2935729413,"pomin|smart":1229491800,"muba|-":65289377,"muba|brave":794963072,"muba|cheerful":290241738,"muba|gentle":323755667,"muba|grumpy":3868319626,"muba|lazy":697887668,"muba|smart":214803651,"halmar|-":413250999,"halmar|brave":3368171730,"halmar|cheerful":2661462616,"halmar|gentle":1374658661,"halmar|grumpy":2145800116,"halmar|lazy":2507207858,"halmar|smart":941779601,"blimar|-":342110053,"blimar|brave":3933794764,"blimar|cheerful":2341222902,"blimar|gentle":3495736663,"blimar|grumpy":1291652678,"blimar|lazy":3314567120,"blimar|smart":1383684543,"zima2|-":3387359429,"zima2|brave":1474768300,"zima2|cheerful":2986907990,"zima2|gentle":2375915703,"zima2|grumpy":171728550,"zima2|lazy":1116127536,"zima2|smart":3219625375,"zima|-":4136137138,"zima|brave":1767653239,"zima|cheerful":2518027999,"zima|gentle":89987246,"zima|grumpy":1314222851,"zima|lazy":4098425665,"zima|smart":2052886020,"lum|-":129436150,"lum|brave":504420803,"lum|cheerful":240607339,"lum|gentle":388129298,"lum|grumpy":1619921343,"lum|lazy":2731948173,"lum|smart":899378704,"plubar|-":559636791,"plubar|brave":2286623826,"plubar|cheerful":3620722904,"plubar|gentle":1450033893,"plubar|grumpy":2221175348,"plubar|lazy":197178162,"plubar|smart":4155198993,"pomar|-":3076416259,"pomar|brave":3564865302,"pomar|cheerful":1844540140,"pomar|gentle":791398769,"pomar|grumpy":313114776,"pomar|lazy":859365926,"pomar|smart":3454091733,"brimor|-":353900751,"brimor|brave":3328276954,"brimor|cheerful":4207218576,"brimor|gentle":454188093,"brimor|grumpy":1764077420,"brimor|lazy":2081346746,"brimor|smart":834706633,"blimor|-":1210516778,"blimor|brave":2877865471,"blimor|cheerful":3499163319,"blimor|gentle":496363302,"blimor|grumpy":4181085403,"blimor|lazy":827897385,"blimor|smart":2586749436,"pom2|-":1882255534,"pom2|brave":3508576619,"pom2|cheerful":2876367331,"pom2|gentle":2911761002,"pom2|grumpy":233667703,"pom2|lazy":3644665077,"pom2|smart":4074538888,"pom|-":383256473,"pom|brave":3889186824,"pom|cheerful":2964657570,"pom|gentle":3282417867,"pom|grumpy":53446466,"pom|lazy":1062626268,"pom|smart":3136799163,"lulin|-":1020816495,"lulin|brave":415417338,"lulin|cheerful":1417223472,"lulin|gentle":833314525,"lulin|grumpy":1400873228,"lulin|lazy":2672986,"lulin|smart":1050026217,"blima|-":540679584,"blima|brave":2556240057,"blima|cheerful":1245816293,"blima|gentle":2474231360,"blima|grumpy":1426392405,"blima|lazy":2647128327,"blima|smart":173155770,"porbard|-":1799384187,"porbard|brave":2917450398,"porbard|cheerful":2903706372,"porbard|gentle":310560169,"porbard|grumpy":953830800,"porbard|lazy":316525390,"porbard|smart":1774539277,"porb|-":2077847041,"porb|brave":3545271136,"porb|cheerful":1394255146,"porb|gentle":1133239795,"porb|grumpy":3935473130,"porb|lazy":3969796628,"porb|smart":3389569187,"blimorus|-":1089365193,"blimorus|brave":1631685688,"blimorus|cheerful":3739168434,"blimorus|gentle":962306491,"blimorus|grumpy":510570002,"blimorus|lazy":4151124780,"blimorus|smart":1841760011,"bolborus|-":615245732,"bolborus|brave":1262026645,"bolborus|cheerful":2947273601,"bolborus|gentle":2162763092,"bolborus|grumpy":3250480449,"bolborus|lazy":2749729763,"bolborus|smart":4206539174,"lumar|-":1229777504,"lumar|brave":2569884409,"lumar|cheerful":1180024869,"lumar|gentle":3626579584,"lumar|grumpy":2578740629,"lumar|lazy":1252745543,"lumar|smart":3356556026,"blimomar|-":4050627521,"blimomar|brave":3235296672,"blimomar|cheerful":2020004202,"blimomar|gentle":3246528819,"blimomar|grumpy":2496125482,"blimomar|lazy":1595175252,"blimomar|smart":3079594723,"bolbolm|-":324082565,"bolbolm|brave":489277420,"bolbolm|cheerful":369345686,"bolbolm|gentle":2092786935,"bolbolm|grumpy":4142093542,"bolbolm|lazy":2290615152,"bolbolm|smart":3442396127,"blimum|-":2931684319,"blimum|brave":1379243434,"blimum|cheerful":941711424,"blimum|gentle":286968653,"blimum|grumpy":3584379420,"blimum|lazy":3416816682,"blimum|smart":2662928505,"gelum|-":2519951053,"gelum|brave":3229891908,"gelum|cheerful":2006252958,"gelum|gentle":2282807487,"gelum|grumpy":2304124782,"gelum|lazy":2878610952,"gelum|smart":2674838503,"marborus|-":645779336,"marborus|brave":941983377,"marborus|cheerful":1517217741,"marborus|gentle":2029374152,"marborus|grumpy":680479965,"marborus|lazy":3108404671,"marborus|smart":1409333570,"lumor|-":2810050277,"lumor|brave":1363652940,"lumor|cheerful":1191498870,"lumor|gentle":668216279,"lumor|grumpy":2759099590,"lumor|lazy":563886672,"lumor|smart":3108510015,"zimor|-":1949252866,"zimor|brave":3143509575,"zimor|cheerful":2142019535,"zimor|gentle":337606462,"zimor|grumpy":82027059,"zimor|lazy":1900289201,"zimor|smart":10833652,"gelorus|-":3043337429,"gelorus|brave":195522748,"gelorus|cheerful":2708301254,"gelorus|gentle":3786182343,"gelorus|grumpy":2026063126,"gelorus|lazy":2702099232,"gelorus|smart":3811815119,"gelogon|-":1712045503,"gelogon|brave":3672645770,"gelogon|cheerful":1169786528,"gelogon|gentle":1688614829,"gelogon|grumpy":1115412604,"gelogon|lazy":334941066,"gelogon|smart":661466713,"mubolm|-":4032458444,"mubolm|brave":3601780813,"mubolm|cheerful":1501678953,"mubolm|gentle":2456850716,"mubolm|grumpy":977865289,"mubolm|lazy":1753709147,"mubolm|smart":1419515598,"emboom|-":4082004541,"emboom|brave":3347424500,"emboom|cheerful":1691633198,"emboom|gentle":1508208559,"emboom|grumpy":3270807358,"emboom|lazy":1249086296,"emboom|smart":636881655,"whimor|-":3698756468,"whimor|brave":1889328165,"whimor|cheerful":1074280689,"whimor|gentle":1400360100,"whimor|grumpy":1113321649,"whimor|lazy":1753943315,"whimor|smart":2234134806,"whimolm|-":3336357072,"whimolm|brave":3374603497,"whimolm|cheerful":583351477,"whimolm|gentle":1220398704,"whimolm|grumpy":899701541,"whimolm|lazy":310408087,"whimolm|smart":4218862154,"oldglop|-":1135840026,"oldglop|brave":2718966639,"oldglop|cheerful":1393128903,"oldglop|gentle":1465139862,"oldglop|grumpy":3396335403,"oldglop|lazy":3479017465,"oldglop|smart":3049447564,"pomi|-":3356365539,"pomi|brave":3964267254,"pomi|cheerful":9012044,"pomi|gentle":525314257,"pomi|grumpy":3599770104,"pomi|lazy":2847699334,"pomi|smart":3111059893,"zumbar|-":1632496731,"zumbar|brave":4269983486,"zumbar|cheerful":3383750372,"zumbar|gentle":1540916617,"zumbar|grumpy":1759729776,"zumbar|lazy":1290222638,"zumbar|smart":4293860461,"lumin|-":833957081,"lumin|brave":201506504,"lumin|cheerful":3814878050,"lumin|gentle":2366696843,"lumin|grumpy":2731938818,"lumin|lazy":2502174876,"lumin|smart":657586811,"mubus|-":1104246281,"mubus|brave":3929629688,"mubus|cheerful":739952754,"mubus|gentle":3242670715,"mubus|grumpy":2324796882,"mubus|lazy":3665863404,"mubus|smart":4139807179,"nimboom|-":2206707119,"nimboom|brave":3331601594,"nimboom|cheerful":577978096,"nimboom|gentle":3114718877,"nimboom|grumpy":554098380,"nimboom|lazy":1466164250,"nimboom|smart":372100265,"marbar|-":1540197890,"marbar|brave":4275078983,"marbar|cheerful":1644301007,"marbar|gentle":1093544510,"marbar|grumpy":837965107,"marbar|lazy":3309885361,"marbar|smart":1142403060,"halmolm|-":3918080817,"halmolm|brave":1217500240,"halmolm|cheerful":2398763706,"halmolm|gentle":927689251,"halmolm|grumpy":2907034810,"halmolm|lazy":4039387492,"halmolm|smart":3242852851,"zumbin|-":3984768735,"zumbin|brave":3476820138,"zumbin|cheerful":3808979264,"zumbin|gentle":3796790349,"zumbin|grumpy":2799233820,"zumbin|lazy":725677354,"zumbin|smart":465537913,"gell|-":2581156357,"gell|brave":4020168300,"gell|cheerful":161952790,"gell|gentle":1260152951,"gell|grumpy":3309459558,"gell|lazy":663452400,"gell|smart":2678319711,"lombar|-":2443153224,"lombar|brave":3358819025,"lombar|cheerful":2978740237,"lombar|gentle":2406491144,"lombar|grumpy":739620637,"lombar|lazy":2255755007,"lombar|smart":315109250,"whim|-":507802428,"whim|brave":3800000893,"whim|cheerful":4061779001,"whim|gentle":876143692,"whim|grumpy":2458447321,"whim|lazy":2761900971,"whim|smart":2784757726,"plubel|-":2505280557,"plubel|brave":2360667812,"plubel|cheerful":769668990,"plubel|gentle":1819897503,"plubel|grumpy":1799638094,"plubel|lazy":808622568,"plubel|smart":2230071879,"mubi|-":305753241,"mubi|brave":3978493192,"mubi|cheerful":2994674850,"mubi|gentle":618178507,"mubi|grumpy":1684174402,"mubi|lazy":3162372828,"mubi|smart":3226105531,"bolbum|-":693018742,"bolbum|brave":2234210371,"bolbum|cheerful":1888350187,"bolbum|gentle":3856106898,"bolbum|grumpy":792931647,"bolbum|lazy":2944061453,"bolbum|smart":2629168272,"belor|-":714375482,"belor|brave":1207293583,"belor|cheerful":1331613287,"belor|gentle":3840157494,"belor|grumpy":734158283,"belor|lazy":251655577,"belor|smart":837020588,"shiloom|-":4148303937,"shiloom|brave":2458085920,"shiloom|cheerful":3543479018,"shiloom|gentle":1415724723,"shiloom|grumpy":665321386,"shiloom|lazy":2962733780,"shiloom|smart":2302383971,"gelolm|-":795478828,"gelolm|brave":399529901,"gelolm|cheerful":2372598345,"gelolm|gentle":1635729916,"gelolm|grumpy":156847657,"gelolm|lazy":508162363,"gelolm|smart":3254562606,"bolba|-":26113422,"bolba|brave":2879789387,"bolba|cheerful":2584070467,"bolba|gentle":1920427722,"bolba|grumpy":3578878423,"bolba|lazy":140788053,"bolba|smart":4188082280,"flumaro|-":3419868576,"flumaro|brave":3705213113,"flumaro|cheerful":2741040613,"flumaro|gentle":1653904960,"flumaro|grumpy":606066005,"flumaro|lazy":1083328775,"flumaro|smart":1322128826,"flumor|-":3467302227,"flumor|brave":1839867302,"flumor|cheerful":52843612,"flumor|gentle":2902741569,"flumor|grumpy":3799213384,"flumor|lazy":657157462,"flumor|smart":893508677,"geli|-":3877207278,"geli|brave":1043340075,"geli|cheerful":3067841955,"geli|gentle":2632672554,"geli|grumpy":4291123255,"geli|lazy":3967215797,"geli|smart":2351632968,"halmor|-":3814042636,"halmor|brave":3704254989,"halmor|cheerful":3774705705,"halmor|gentle":4218424796,"halmor|grumpy":1997211913,"halmor|lazy":3275422747,"halmor|smart":1563566478,"marbolm|-":1970987078,"marbolm|brave":318403347,"marbolm|cheerful":261840603,"marbolm|gentle":3447396386,"marbolm|grumpy":2700061487,"marbolm|lazy":2040024445,"marbolm|smart":1038654976,"marbaro|-":653383798,"marbaro|brave":667553859,"marbaro|cheerful":1605752811,"marbaro|gentle":3853725074,"marbaro|grumpy":790549823,"marbaro|lazy":1853110285,"marbaro|smart":1062511760,"blimolm|-":3212796611,"blimolm|brave":2721891158,"blimolm|cheerful":1706001196,"blimolm|gentle":3596409009,"blimolm|grumpy":2375897560,"blimolm|lazy":264275814,"blimolm|smart":2611117589,"luma|-":3327486876,"luma|brave":1537786333,"luma|cheerful":635608601,"luma|gentle":932653868,"luma|grumpy":3257184953,"luma|lazy":3105599115,"luma|smart":840313150,"brimorus2|-":4234083728,"brimorus2|brave":1823451689,"brimorus2|cheerful":1673677301,"brimorus2|gentle":609182640,"brimorus2|grumpy":1030816101,"brimorus2|lazy":1842848215,"brimorus2|smart":3451514506,"brimorus|-":2179751948,"brimorus|brave":1796761101,"brimorus|cheerful":1265626153,"brimorus|gentle":2566620,"brimorus|grumpy":2076321033,"brimorus|lazy":1362999323,"brimorus|smart":3951039886,"bliman|-":2373025701,"bliman|brave":2431598476,"bliman|cheerful":2206629814,"bliman|gentle":479847447,"bliman|grumpy":2953508358,"bliman|lazy":442261136,"bliman|smart":1048276351,"brimum|-":1589165252,"brimum|brave":3192803893,"brimum|cheerful":2062079393,"brimum|gentle":3040607860,"brimum|grumpy":4128325217,"brimum|lazy":1542741507,"brimum|smart":1417994822,"melolm|-":74601643,"melolm|brave":2350430030,"melolm|cheerful":1540083796,"melolm|gentle":1738063769,"melolm|grumpy":493313824,"melolm|lazy":2455161886,"melolm|smart":500621725,"bolbomar|-":757219087,"bolbomar|brave":3869477530,"bolbomar|cheerful":3793572176,"bolbomar|gentle":1372285693,"bolbomar|grumpy":1939844396,"bolbomar|lazy":2239990906,"bolbomar|smart":951552905,"morbeld|-":1563909366,"morbeld|brave":2751683779,"morbeld|cheerful":2415706475,"morbeld|gentle":4091976466,"morbeld|grumpy":1028801215,"morbeld|lazy":4218915213,"morbeld|smart":3146641680,"belorus|-":3937133340,"belorus|brave":2530160989,"belorus|cheerful":2266744985,"belorus|gentle":3575165356,"belorus|grumpy":1604729145,"belorus|lazy":822030603,"belorus|smart":1832687806,"nimbolm|-":159311627,"nimbolm|brave":2815403438,"nimbolm|cheerful":1201444916,"nimbolm|gentle":2468716665,"nimbolm|grumpy":1583313408,"nimbolm|lazy":334143486,"nimbolm|smart":924018429,"zimoom|-":3098544298,"zimoom|brave":1988000127,"zimoom|cheerful":2376690999,"zimoom|gentle":510398886,"zimoom|grumpy":4195120987,"zimoom|lazy":468663465,"zimoom|smart":1696884092,"pomoom|-":378393249,"pomoom|brave":4035912320,"pomoom|cheerful":494587594,"pomoom|gentle":756244627,"pomoom|grumpy":5841290,"pomoom|lazy":4180270516,"pomoom|smart":3455752899,"lulorus|-":1578474830,"lulorus|brave":1569964939,"lulorus|cheerful":3998010499,"lulorus|gentle":2373947658,"lulorus|grumpy":438288151,"lulorus|lazy":3817035413,"lulorus|smart":1711469736,"zumbolm|-":606122097,"zumbolm|brave":768252432,"zumbolm|cheerful":885771642,"zumbolm|gentle":3574042339,"zumbolm|grumpy":1258420602,"zumbolm|lazy":550610212,"zumbolm|smart":1585343411,"zimolm|-":3306598936,"zimolm|brave":2459078497,"zimolm|cheerful":1037228093,"zimolm|gentle":2328947096,"zimolm|grumpy":1792494925,"zimolm|lazy":1084132527,"zimolm|smart":1759406642,"whimum|-":2752906650,"whimum|brave":1388299759,"whimum|cheerful":3827142983,"whimum|gentle":4224782870,"whimum|grumpy":1861011115,"whimum|lazy":4141808505,"whimum|smart":1718780684,"plubor|-":2172695947,"plubor|brave":2411715630,"plubor|cheerful":672665524,"plubor|gentle":843803641,"plubor|grumpy":4253367680,"plubor|lazy":114663294,"plubor|smart":520330621,"nimborus2|-":1135699926,"nimborus2|brave":2248907811,"nimborus2|cheerful":1299878475,"nimborus2|gentle":662022386,"nimborus2|grumpy":1469460127,"nimborus2|lazy":1820242797,"nimborus2|smart":3810653808,"nimborus|-":2480971105,"nimborus|brave":3662603968,"nimborus|cheerful":1690699274,"nimborus|gentle":309282515,"nimborus|grumpy":3853846474,"nimborus|lazy":1197808884,"nimborus|smart":2764571395,"pluboom|-":3090019348,"pluboom|brave":2695796933,"pluboom|cheerful":3047346193,"pluboom|gentle":2342676676,"pluboom|grumpy":888850129,"pluboom|lazy":1256478003,"pluboom|smart":3082180278,"emborus|-":2523161641,"emborus|brave":774259480,"emborus|cheerful":51371026,"emborus|gentle":3890369051,"emborus|grumpy":3438529394,"emborus|lazy":2533055884,"emborus|smart":666563819,"lumoom|-":3179285058,"lumoom|brave":2476536839,"lumoom|cheerful":1485962639,"lumoom|gentle":863863038,"lumoom|grumpy":183722995,"lumoom|lazy":829167985,"lumoom|smart":2472143284,"brimomar|-":2379567254,"brimomar|brave":396027747,"brimomar|cheerful":828975755,"brimomar|gentle":1224410930,"brimomar|grumpy":2456202975,"brimomar|lazy":3573899437,"brimomar|smart":790882480,"gelin|-":3425858477,"gelin|brave":3598372388,"gelin|cheerful":4078907902,"gelin|gentle":251151647,"gelin|grumpy":230892238,"gelin|lazy":475982952,"gelin|smart":3467776455,"blimin|-":2239073781,"blimin|brave":1396258268,"blimin|cheerful":3441360742,"blimin|gentle":1431514983,"blimin|grumpy":95853238,"blimin|lazy":1848483264,"blimin|smart":717583343,"nimbum|-":2534974004,"nimbum|brave":1176042085,"nimbum|cheerful":3837206065,"nimbum|gentle":4183913956,"nimbum|grumpy":3196224753,"nimbum|lazy":988287571,"nimbum|smart":2263179350,"lumum|-":53619771,"lumum|brave":1740919262,"lumum|cheerful":3021899844,"lumum|gentle":347619561,"lumum|grumpy":566535888,"lumum|lazy":2319980942,"lumum|smart":1806269773,"volmoom|-":2627506796,"volmoom|brave":3562645869,"volmoom|cheerful":3459483145,"volmoom|gentle":3604737212,"volmoom|grumpy":1383421161,"volmoom|lazy":1344733947,"volmoom|smart":955820014,"whimin|-":1617313375,"whimin|brave":1454901290,"whimin|cheerful":2674420672,"whimin|gentle":2859797197,"whimin|grumpy":1862240668,"whimin|lazy":1930284970,"whimin|smart":2738586361,"brimolm|-":4241462165,"brimolm|brave":802728444,"brimolm|cheerful":225698054,"brimolm|gentle":3387055879,"brimolm|grumpy":1309063510,"brimolm|lazy":3280618336,"brimolm|smart":82476815,"bolber|-":1430627077,"bolber|brave":4122953580,"bolber|cheerful":2666962710,"bolber|gentle":4027915127,"bolber|grumpy":1782254438,"bolber|lazy":2464822768,"bolber|smart":2781104991,"belolm|-":2417350765,"belolm|brave":3980640868,"belolm|cheerful":102583614,"belolm|gentle":843532895,"belolm|grumpy":440495886,"belolm|lazy":1650866344,"belolm|smart":2683256839,"shilard|-":1349347259,"shilard|brave":1448592734,"shilard|cheerful":2014568132,"shilard|gentle":651629417,"shilard|grumpy":870545744,"shilard|lazy":171771918,"shilard|smart":1513943245,"volmar|-":4032964323,"volmar|brave":3133882102,"volmar|cheerful":1713971020,"volmar|gentle":887547089,"volmar|grumpy":3962002936,"volmar|lazy":1012551046,"volmar|smart":2280674741,"pumin|-":4162192833,"pumin|brave":2584260512,"pumin|cheerful":2816020330,"pumin|gentle":2871961395,"pumin|grumpy":2121558058,"pumin|lazy":2126434132,"pumin|smart":2428558563,"bolbi|-":4178950066,"bolbi|brave":1626858871,"bolbi|cheerful":432124127,"bolbi|gentle":3479399086,"bolbi|grumpy":408667395,"bolbi|lazy":1604224321,"bolbi|smart":1912091652,"belum|-":1515715923,"belum|brave":822201766,"belum|cheerful":2018282588,"belum|gentle":805423681,"belum|grumpy":1701895496,"belum|lazy":366880086,"belum|smart":4170810437,"zimum|-":876579122,"zimum|brave":2605534967,"zimum|cheerful":2995525983,"zimum|gentle":601390894,"zimum|grumpy":1825626499,"zimum|lazy":727410113,"zimum|smart":2890767748,"bolbaro|-":4168117919,"bolbaro|brave":4082545642,"bolbaro|cheerful":980242304,"bolbaro|gentle":1699469197,"bolbaro|grumpy":1444140124,"bolbaro|lazy":3968829034,"bolbaro|smart":1029686713,"zimus|-":3161069328,"zimus|brave":1253235625,"zimus|cheerful":592333429,"zimus|gentle":592859184,"zimus|grumpy":1014492645,"zimus|lazy":1559009879,"zimus|smart":2881298442,"whimi|-":2504871652,"whimi|brave":2294434901,"whimi|cheerful":1990143041,"whimi|gentle":1196683540,"whimi|grumpy":2708858369,"whimi|lazy":3390815139,"whimi|smart":1220276582,"belin|-":3567981271,"belin|brave":1703869554,"belin|cheerful":38312056,"belin|gentle":2710824325,"belin|grumpy":3099085012,"belin|lazy":630431442,"belin|smart":4273198641,"morboom|-":2360815597,"morboom|brave":1921192420,"morboom|cheerful":3242203070,"morboom|gentle":1961980127,"morboom|grumpy":1558943118,"morboom|lazy":3537460008,"morboom|smart":623808391,"marb|-":2855682707,"marb|brave":1215347302,"marb|cheerful":1246810396,"marb|gentle":4209473025,"marb|grumpy":68750088,"marb|lazy":3211896598,"marb|smart":1011216133,"lomboom|-":968155006,"lomboom|brave":2622367995,"lomboom|cheerful":3750313107,"lomboom|gentle":1664978618,"lomboom|grumpy":456460903,"lomboom|lazy":4273251429,"lomboom|smart":1027034680,"mell|-":1022206058,"mell|brave":4086561983,"mell|cheerful":3030711671,"mell|gentle":1279379174,"mell|grumpy":1135168155,"mell|lazy":3385926121,"mell|smart":2628761020,"melard|-":4114507276,"melard|brave":1258605581,"melard|cheerful":3573796393,"melard|gentle":2169224156,"melard|grumpy":4242978569,"melard|lazy":3631708699,"melard|smart":3412884366,"belan|-":2218742258,"belan|brave":2812226615,"belan|cheerful":2996874911,"belan|gentle":3601993582,"belan|grumpy":531261891,"belan|lazy":1965802497,"belan|smart":3881263556,"belaro|-":2739383704,"belaro|brave":2612511457,"belaro|cheerful":867921597,"belaro|gentle":1885404184,"belaro|grumpy":1348952013,"belaro|lazy":2379397935,"belaro|smart":1912839602,"lomborus|-":1476512097,"lomborus|brave":2589381312,"lomborus|cheerful":958147082,"lomborus|gentle":1592249043,"lomborus|grumpy":841845706,"lomborus|lazy":1994457332,"lomborus|smart":1691348739,"zimi|-":555087757,"zimi|brave":1821317508,"zimi|cheerful":3830002142,"zimi|gentle":447740415,"zimi|grumpy":469057710,"zimi|lazy":799466824,"zimi|smart":1224584231,"belomar|-":2202742176,"belomar|brave":527380665,"belomar|cheerful":3720107493,"belomar|gentle":887682624,"belomar|grumpy":4134810965,"belomar|lazy":4059539719,"belomar|smart":2439263674,"lombin|-":616396188,"lombin|brave":4077349853,"lombin|cheerful":1803316249,"lombin|gentle":2174535980,"lombin|grumpy":204099769,"lombin|lazy":479501451,"lombin|smart":3379876670,"morbolm|-":1983095950,"morbolm|brave":623851595,"morbolm|cheerful":4024360515,"morbolm|gentle":3310564298,"morbolm|grumpy":674047703,"morbolm|lazy":4003858005,"morbolm|smart":1932144488,"lumolm|-":2540863206,"lumolm|brave":85311923,"lumolm|cheerful":3112125179,"lumolm|gentle":4081477186,"lumolm|grumpy":3758496591,"lumolm|lazy":1560034717,"lumolm|smart":1506317472,"mubum|-":2473909098,"mubum|brave":504620991,"mubum|cheerful":3144668791,"mubum|gentle":866170854,"mubum|grumpy":721959835,"mubum|lazy":3014683369,"mubum|smart":3341787324,"porbin|-":611050744,"porbin|brave":963506753,"porbin|cheerful":1065260701,"porbin|gentle":1722148856,"porbin|grumpy":1227273389,"porbin|lazy":816927503,"porbin|smart":305411602,"brimi|-":2335785073,"brimi|brave":3520866832,"brimi|cheerful":3986750842,"brimi|gentle":481115875,"brimi|grumpy":2460461434,"brimi|lazy":3786659108,"brimi|smart":42990515,"halm|-":2477947117,"halm|brave":1277815524,"halm|cheerful":618441406,"halm|gentle":379128799,"halm|grumpy":4271059086,"halm|lazy":679657000,"halm|smart":4275398791,"plubolm|-":1118134700,"plubolm|brave":3607795245,"plubolm|cheerful":1949223369,"plubolm|gentle":3928991100,"plubolm|grumpy":2450108841,"plubolm|lazy":4113025211,"plubolm|smart":2167860654,"nimbi|-":720002088,"nimbi|brave":868124849,"nimbi|cheerful":3177951853,"nimbi|gentle":1367907432,"nimbi|grumpy":443367549,"nimbi|lazy":2667267935,"nimbi|smart":2077805666,"zumborus|-":313251228,"zumborus|brave":3917204445,"zumborus|cheerful":1052019737,"zumborus|gentle":2060445996,"zumborus|grumpy":90009785,"zumborus|lazy":3196763275,"zumborus|smart":3219731262,"slumi|-":851738294,"slumi|brave":2786692099,"slumi|cheerful":63680683,"slumi|gentle":329547602,"slumi|grumpy":1178562047,"slumi|lazy":396314061,"slumi|smart":3923980624,"porbi|-":481943123,"porbi|brave":3688939174,"porbi|cheerful":4028639068,"porbi|gentle":754396481,"porbi|grumpy":1650868296,"porbi|lazy":2665353302,"porbi|smart":2742580549,"meli|-":2005955166,"meli|brave":2187830235,"meli|cheerful":3729000435,"meli|gentle":4240828954,"meli|grumpy":3073887943,"meli|lazy":1389147333,"meli|smart":592496920,"lombi|-":3131082079,"lombi|brave":3759128362,"lombi|cheerful":2601519296,"lombi|gentle":3750371277,"lombi|grumpy":2752814748,"lombi|lazy":1808112810,"lombi|smart":747846137,"lumaro|-":3677916513,"lumaro|brave":2067125952,"lumaro|cheerful":2721994250,"lumaro|gentle":1576736467,"lumaro|grumpy":826333130,"lumaro|lazy":1257794804,"lumaro|smart":1169093379,"luloom|-":2206373490,"luloom|brave":4008851639,"luloom|cheerful":3836925983,"luloom|gentle":2658057454,"luloom|grumpy":3882293059,"luloom|lazy":3519436161,"luloom|smart":782921284,"flumum|-":20003382,"flumum|brave":1467383683,"flumum|cheerful":3175712555,"flumum|gentle":3371684306,"flumum|grumpy":4220698751,"flumum|lazy":227849293,"flumum|smart":2604672208,"marbor|-":3710720161,"marbor|brave":1532807296,"marbor|cheerful":1456238794,"marbor|gentle":1322234515,"marbor|grumpy":571831178,"marbor|lazy":1808097204,"marbor|smart":952647875,"beli|-":3180359392,"beli|brave":3041173369,"beli|cheerful":2259069349,"beli|gentle":2429985792,"beli|grumpy":1382146837,"beli|lazy":2602087111,"beli|smart":3827844986,"belus|-":3039701674,"belus|brave":490519423,"belus|cheerful":3146564407,"belus|gentle":2616063910,"belus|grumpy":2005818715,"belus|lazy":3534303913,"belus|smart":199403388,"zumbor|-":398887975,"zumbor|brave":1270718658,"zumbor|cheerful":2371807720,"zumbor|gentle":2089533269,"zumbor|grumpy":1671054916,"zumbor|lazy":1330232514,"zumbor|smart":4220912481,"embomar|-":285948439,"embomar|brave":2234726706,"embomar|cheerful":3930915896,"embomar|gentle":3994120261,"embomar|grumpy":511767956,"embomar|lazy":3430264466,"embomar|smart":4103301873,"flumi|-":1284315490,"flumi|brave":1158384167,"flumi|cheerful":2003706159,"flumi|gentle":3751551646,"flumi|grumpy":3813742227,"flumi|lazy":407311889,"flumi|smart":2320778708,"flumin|-":1318675043,"flumin|brave":3457856118,"flumin|cheerful":1630696908,"flumin|gentle":452573009,"flumin|grumpy":3527028856,"flumin|lazy":3928177670,"flumin|smart":2604648757,"shilorus|-":3574230608,"shilorus|brave":417537641,"shilorus|cheerful":3119803701,"shilorus|gentle":1376283376,"shilorus|grumpy":1055586213,"shilorus|lazy":1885707287,"shilorus|smart":1261796298,"puma|-":2252444843,"puma|brave":731641678,"puma|cheerful":1560252500,"puma|gentle":2201386905,"puma|grumpy":956636960,"puma|lazy":63867934,"puma|smart":3176800669,"zimer|-":3896771832,"zimer|brave":3936883265,"zimer|cheerful":2414212765,"zimer|gentle":1697007608,"zimer|grumpy":1202132141,"zimer|lazy":1868739343,"zimer|smart":3278788114,"embolm|-":3657817191,"embolm|brave":478436226,"embolm|cheerful":1106914728,"embolm|gentle":3765150741,"embolm|grumpy":3346775556,"embolm|lazy":4108945282,"embolm|smart":4129487137,"muban|-":3796824870,"muban|brave":2503232371,"muban|cheerful":3378820283,"muban|gentle":1854610434,"muban|grumpy":1531629839,"muban|lazy":2212791389,"muban|smart":3223484000,"melomar|-":4133936036,"melomar|brave":716125077,"melomar|cheerful":2242449281,"melomar|gentle":1207763284,"melomar|grumpy":2295480641,"melomar|lazy":105318371,"melomar|smart":3660637606,"embaro|-":2201872296,"embaro|brave":2594130993,"embaro|cheerful":2935453933,"embaro|gentle":3311165160,"embaro|grumpy":2386625277,"embaro|lazy":1056941535,"embaro|smart":3803811810,"embor|-":1564190602,"embor|brave":10993631,"embor|cheerful":4015278359,"embor|gentle":1814018438,"embor|grumpy":1628230715,"embor|lazy":2082363785,"embor|smart":2848159964,"pumolm|-":3337325402,"pumolm|brave":3765487919,"pumolm|cheerful":128180871,"pumolm|gentle":532036182,"pumolm|grumpy":1721004267,"pumolm|lazy":15266489,"pumolm|smart":3819569228,"brima|-":1222305329,"brima|brave":3724803920,"brima|cheerful":2052101050,"brima|gentle":2053757731,"brima|grumpy":4033103290,"brima|lazy":91681380,"brima|smart":1455189235,"porbolm|-":1002999707,"porbolm|brave":2344116670,"porbolm|cheerful":3779371172,"porbolm|gentle":648405065,"porbolm|grumpy":1609548848,"porbolm|lazy":842927342,"porbolm|smart":1985112877,"puman|-":3604233720,"puman|brave":205708097,"puman|cheerful":952752541,"puman|gentle":1271968504,"puman|grumpy":777093037,"puman|lazy":1635673615,"puman|smart":3842580242,"pumol|-":2441349301,"pumol|brave":666872348,"pumol|cheerful":280242854,"pumol|gentle":344321959,"pumol|grumpy":2879273206,"pumol|lazy":46277120,"pumol|smart":3923714863,"lumomar|-":575347198,"lumomar|brave":346917755,"lumomar|cheerful":1415223315,"lumomar|gentle":1634049594,"lumomar|grumpy":425531879,"lumomar|lazy":3164555237,"lumomar|smart":3046551736,"fluman|-":128817624,"fluman|brave":3297102241,"fluman|cheerful":1360787837,"fluman|gentle":3505342424,"fluman|grumpy":4135678349,"fluman|lazy":3646673135,"fluman|smart":2597327218,"halmomar|-":2376555146,"halmomar|brave":2094768863,"halmomar|cheerful":2353056279,"halmomar|gentle":4056814214,"halmomar|grumpy":3871026491,"halmomar|lazy":3419720329,"halmomar|smart":636967900,"flum|-":891297799,"flum|brave":229606562,"flum|cheerful":3513832520,"flum|gentle":2476477877,"flum|grumpy":1315772068,"flum|lazy":544730658,"flum|smart":3922234177,"luman|-":3205917690,"luman|brave":4273307087,"luman|cheerful":2101280935,"luman|gentle":676997494,"luman|grumpy":2608193035,"luman|lazy":3321783001,"luman|smart":350397420,"gelan|-":2887555823,"gelan|brave":1102797434,"gelan|cheerful":1569240240,"gelan|gentle":822102621,"gelan|grumpy":1389661324,"gelan|lazy":212199642,"gelan|smart":1737406313,"bolban|-":2159310026,"bolban|brave":339962783,"bolban|cheerful":2731878359,"bolban|gentle":4189743942,"bolban|grumpy":3579498747,"bolban|lazy":503104329,"bolban|smart":3560009884,"zimo|-":662965403,"zimo|brave":3538857662,"zimo|cheerful":3825479588,"zimo|gentle":1092687689,"zimo|grumpy":2053831472,"zimo|lazy":2828184558,"zimo|smart":3179853869,"marbin|-":3530382004,"marbin|brave":3324033765,"marbin|cheerful":3314942897,"marbin|gentle":93683556,"marbin|grumpy":3400961649,"marbin|lazy":2629541843,"marbin|smart":116203734,"blimaro|-":897111771,"blimaro|brave":4078033278,"blimaro|cheerful":411687524,"blimaro|gentle":3641877769,"blimaro|grumpy":3860690928,"blimaro|lazy":644968366,"blimaro|smart":4101910253,"whiman|-":1703263730,"whiman|brave":2178963511,"whiman|cheerful":3179057823,"whiman|gentle":1800033134,"whiman|grumpy":3024268739,"whiman|lazy":3125897217,"whiman|smart":3248000452,"pumaro|-":959143944,"pumaro|brave":37461777,"pumaro|cheerful":84514125,"pumaro|gentle":431905864,"pumaro|grumpy":3377978973,"pumaro|lazy":1630098239,"pumaro|smart":504811970,"zumb|-":2467465334,"zumb|brave":2705702979,"zumb|cheerful":2466408427,"zumb|gentle":594099602,"zumb|grumpy":1825891647,"zumb|lazy":387434509,"zumb|smart":3100660880,"lull|-":3811219087,"lull|brave":347724314,"lull|cheerful":1765612496,"lull|gentle":1592430973,"lull|grumpy":2159989676,"lull|lazy":1277406970,"lull|smart":1724766985,"lumol|-":387496164,"lumol|brave":1851414101,"lumol|cheerful":86514241,"lumol|gentle":3047927572,"lumol|grumpy":265135105,"lumol|lazy":1204930979,"lumol|smart":777255782,"ziman|-":1838992209,"ziman|brave":246059376,"ziman|cheerful":1803661402,"ziman|gentle":1548490691,"ziman|grumpy":3210066266,"ziman|lazy":2112893956,"ziman|smart":1104623891,"marbum|-":3995640393,"marbum|brave":3376554424,"marbum|cheerful":278100786,"marbum|gentle":1917254203,"marbum|grumpy":1465517714,"marbum|lazy":2977802156,"marbum|smart":3586628747,"brimin|-":3278423815,"brimin|brave":362519458,"brimin|cheerful":3786445128,"brimin|gentle":205800117,"brimin|grumpy":3340061604,"brimin|lazy":2793790242,"brimin|smart":4055147073,"embum|-":417903972,"embum|brave":575511253,"embum|cheerful":1632807873,"embum|gentle":2107671700,"embum|grumpy":3619846529,"embum|lazy":407782179,"embum|smart":3796320230,"pomolm|-":3363044852,"pomolm|brave":698283685,"pomolm|cheerful":3140320369,"pomolm|gentle":298288164,"pomolm|grumpy":11249713,"pomolm|lazy":2715490451,"pomolm|smart":1043090326,"blimol|-":2897734576,"blimol|brave":2576667977,"blimol|cheerful":1574423189,"blimol|gentle":906675024,"blimol|grumpy":585874693,"blimol|lazy":1670200951,"blimol|smart":3462503338,"embi|-":455531207,"embi|brave":3425334754,"embi|cheerful":4071153800,"embi|gentle":48729589,"embi|grumpy":54708708,"embi|lazy":2034873442,"embi|smart":2781315201,"mubin|-":1985883666,"mubin|brave":2090288087,"mubin|cheerful":3437103551,"mubin|gentle":3522734990,"mubin|grumpy":1194333923,"mubin|lazy":3967212065,"mubin|smart":1992536932,"nimbin|-":450631961,"nimbin|brave":778301832,"nimbin|cheerful":3866902050,"nimbin|gentle":1578732875,"nimbin|grumpy":2644728770,"nimbin|lazy":4257481820,"nimbin|smart":25914171,"lumel|-":4105340611,"lumel|brave":4034799446,"lumel|cheerful":3821260588,"lumel|gentle":122504369,"lumel|grumpy":3196960216,"lumel|lazy":3219657574,"lumel|smart":3924025877,"pomor|-":723186173,"pomor|brave":543884596,"pomor|cheerful":4274501486,"pomor|gentle":505913839,"pomor|grumpy":2268615806,"pomor|lazy":4058370456,"pomor|smart":1385978423,"morbor|-":1451697277,"morbor|brave":1359470516,"morbor|cheerful":948124398,"morbor|gentle":622041455,"morbor|grumpy":2384743422,"morbor|lazy":2968001816,"morbor|smart":2201564343,"melum|-":3139882802,"melum|brave":2195911927,"melum|cheerful":1383447391,"melum|gentle":3027030318,"melum|grumpy":4251265923,"melum|lazy":1259268033,"melum|smart":2481144708,"embin|-":1871138544,"embin|brave":748381705,"embin|cheerful":4156278357,"embin|gentle":3173041936,"embin|grumpy":3553098693,"embin|lazy":469361207,"embin|smart":2376444522,"porborus|-":2300027354,"porborus|brave":2095564719,"porborus|cheerful":3111383559,"porborus|gentle":4010335702,"porborus|grumpy":904336491,"porborus|lazy":4002351673,"porborus|smart":2149646028,"morb2|-":2150099793,"morb2|brave":113750384,"morb2|cheerful":963252314,"morb2|gentle":4062541763,"morb2|grumpy":1429150042,"morb2|lazy":4094858244,"morb2|smart":972314899,"morb|-":2303736336,"morb|brave":2358783657,"morb|cheerful":1552325493,"morb|gentle":3747084592,"morb|grumpy":4168718053,"morb|lazy":3234978647,"morb|smart":3986846474,"zimorus|-":1378021841,"zimorus|brave":3708592112,"zimorus|cheerful":2036297690,"zimorus|gentle":3232295747,"zimorus|grumpy":598904026,"zimorus|lazy":3576232836,"zimorus|smart":272189331,"mubol|-":574020272,"mubol|brave":3084104777,"mubol|cheerful":2318409621,"mubol|gentle":3540242512,"mubol|grumpy":3219442181,"mubol|lazy":1255818103,"mubol|smart":3969940138,"belel|-":1070116752,"belel|brave":2172812329,"belel|cheerful":2455490549,"belel|gentle":3962567088,"belel|grumpy":89233253,"belel|lazy":21284823,"belel|smart":3800875146,"plubomar2|-":468870636,"plubomar2|brave":3256431853,"plubomar2|cheerful":3101418633,"plubomar2|gentle":2607056700,"plubomar2|grumpy":385740649,"plubomar2|lazy":2788063611,"plubomar2|smart":649605998,"plubomar|-":949161591,"plubomar|brave":3641249554,"plubomar|cheerful":864426904,"plubomar|gentle":2935572389,"plubomar|grumpy":195550708,"plubomar|lazy":4184460786,"plubomar|smart":1532627409,"pomaro|-":1927935299,"pomaro|brave":4099800534,"pomaro|cheerful":1079191212,"pomaro|gentle":2695622705,"pomaro|grumpy":1475111256,"pomaro|lazy":3278435046,"pomaro|smart":3989026965,"mubaro|-":3519835851,"mubaro|brave":41764078,"mubaro|cheerful":955187828,"mubaro|gentle":3900163513,"mubaro|grumpy":2655413568,"mubaro|lazy":1683323198,"mubaro|smart":3187780157,"nimbaro|-":2254633777,"nimbaro|brave":221799504,"nimbaro|cheerful":2940807866,"nimbaro|gentle":3387218467,"nimbaro|grumpy":1071596730,"nimbaro|lazy":285481316,"nimbaro|smart":2247152115,"morbaro|-":1141687672,"morbaro|brave":2153536193,"morbaro|cheerful":2640884765,"morbaro|gentle":2415159672,"morbaro|grumpy":1920284205,"morbaro|lazy":2764871823,"morbaro|smart":1495441042,"plubum|-":1714536813,"plubum|brave":259341156,"plubum|cheerful":1479983166,"plubum|gentle":103335263,"plubum|grumpy":3995265550,"plubum|lazy":4135484328,"plubum|smart":3256924423,"gela2|-":3063771782,"gela2|brave":2196483027,"gela2|cheerful":508256667,"gela2|gentle":1178089442,"gela2|grumpy":813532143,"gela2|lazy":3296708413,"gela2|smart":2492277184,"gela|-":3902916051,"gela|brave":1111465510,"gela|cheerful":288498140,"gela|gentle":3562079169,"gela|grumpy":163583688,"gela|lazy":2142069462,"gela|smart":165106885,"marban|-":1813560451,"marban|brave":316799126,"marban|cheerful":1347498860,"marban|gentle":3933238769,"marban|grumpy":3454954776,"marban|lazy":3680869030,"marban|smart":206025557,"bolbel|-":847430336,"bolbel|brave":3090679257,"bolbel|cheerful":1226114693,"bolbel|gentle":4014860000,"bolbel|grumpy":2542563573,"bolbel|lazy":1269641895,"bolbel|smart":4260231642,"belol|-":1883766239,"belol|brave":3705028522,"belol|cheerful":3893440064,"belol|gentle":1275488589,"belol|grumpy":277932060,"belol|lazy":1534506,"belol|smart":693746297,"pumi|-":4079659258,"pumi|brave":3943729871,"pumi|cheerful":335728551,"pumi|gentle":1001365622,"pumi|grumpy":2932561163,"pumi|lazy":4237509081,"pumi|smart":20820204,"marbi|-":300235495,"marbi|brave":144384514,"marbi|cheerful":2960250152,"marbi|gentle":138813333,"marbi|grumpy":4015405444,"marbi|lazy":1768797954,"marbi|smart":3795435425,"luli|-":2302805870,"luli|brave":3405172139,"luli|cheerful":1122064675,"luli|gentle":3115738282,"luli|grumpy":479221687,"luli|lazy":909048885,"luli|smart":418497736,"flumol|-":335094176,"flumol|brave":2047370425,"flumol|cheerful":1073385957,"flumol|gentle":3558199872,"flumol|grumpy":2510360917,"flumol|lazy":780805383,"flumol|smart":3959253434,"fluma|-":2767479174,"fluma|brave":3481438931,"fluma|cheerful":1718335131,"fluma|gentle":3619243234,"fluma|grumpy":3254685935,"fluma|lazy":454347837,"fluma|smart":3777233088,"zimaro|-":3298623482,"zimaro|brave":3943780815,"zimaro|cheerful":1768037543,"zimaro|gentle":1021896054,"zimaro|grumpy":2953091595,"zimaro|lazy":1978121945,"zimaro|smart":20871148};
  function h32(s) { var h = 2166136261, i; s = String(s); for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  /* ---------- care ---------- */
  function care(e, now) {
    if (!e.care || typeof e.care !== "object") e.care = { hunger: 70, mood: 70, energy: 80, poop: 0, poopAcc: 0, asleep: false, t: now || Date.now(), mist: 0, mistAll: 0, last: {}, tally: {}, moodSum: 0, moodN: 0, train: {} };
    var c = e.care;
    c.tally = c.tally || {}; c.train = c.train || {}; c.last = c.last || {};
    return c;
  }
  function trainTotal(e) { var c = care(e), n = 0, k; for (k in c.train) n += c.train[k] || 0; return n; }
  function avgMood(c) { return c.moodN > 0 ? c.moodSum / c.moodN : c.mood; }
  /* time passes: the needs drift, droppings appear, care mistakes are counted */
  function tick(e, now) {
    var L = C(), c, mins, done = 0, step, tt, dr, k;
    if (!e || !L) return null;
    c = care(e, now); now = now || Date.now();
    if (!(e.stage >= 1)) { c.t = now; return c; }      /* an egg has no needs yet */
    mins = Math.min(L.awayCapMin, Math.max(0, (now - c.t) / 60000));
    dr = L.drift;
    var hMul = e.pers === "grumpy" ? 1.2 : 1, counted = {}, long = mins > 180;
    while (done < mins) {
      step = Math.min(10, mins - done); done += step; tt = c.t + done * 60000;
      if (c.asleep) {
        c.energy = clamp(c.energy + dr.sleepEnergy * step); c.hunger = clamp(c.hunger - dr.sleepHunger * step * hMul);
        if (c.hunger < 15) { c.asleep = false; c.woke = tt; }          /* it sleeps until it's hungry: tuck it in before you go */
      } else {
        c.hunger = clamp(c.hunger - dr.hunger * step * hMul);
        c.mood = clamp(c.mood - dr.mood * step * (1 + 0.5 * c.poop) - (c.hunger < 20 ? 0.1 * step : 0));
        c.energy = clamp(c.energy - dr.energy * step);
        c.poopAcc = (c.poopAcc || 0) + step;
        while (c.poopAcc >= L.poopMin) { c.poopAcc -= L.poopMin; if (c.poop < L.poopMax) c.poop++; }
      }
      c.moodSum += c.mood * step; c.moodN += step;
      /* a need left at the bottom is a care mistake, at most once per need per gap */
      var bad = { hunger: c.hunger <= 0, mood: c.mood <= 0, energy: c.energy <= 0 && !c.asleep, mess: c.poop >= L.poopMax };
      /* away a long while: at most one per need for the whole time (it missed you) */
      for (k in bad) if (bad[k] && !(long && counted[k]) && (!c.last[k] || tt - c.last[k] >= L.mistakeGapMin * 60000)) { c.last[k] = tt; c.mist++; c.mistAll++; counted[k] = 1; }
    }
    c.t = now;
    return c;
  }
  /* what a button does. Returns { ok, msg, fx } (fx: what to draw: heart, poof, sweat, zzz, star, no) */
  function act(H, e, kind, arg, now, rng) {
    var L = C(), A = L.act, c, r, pick;
    rng = rng || Math.random;
    if (!e || !(e.stage >= 1)) return { ok: false, msg: "It hasn't hatched yet. Feed the egg goo to hatch it." };
    c = tick(e, now);
    function t(k) { c.tally[k] = (c.tally[k] || 0) + 1; }
    if (c.asleep && kind !== "sleep" && kind !== "clean") return { ok: false, msg: "Shh, it's asleep. Wake it first (but it's grumpy if it hasn't slept enough).", fx: "zzz" };
    if (kind === "feed") {
      if (c.hunger > A.feed.over) { c.mood = clamp(c.mood + A.feed.overMood); t("over"); c.hunger = clamp(c.hunger + 10); return { ok: true, msg: "It's stuffed, and ate it anyway. It won't like being overfed.", fx: "no" }; }
      c.hunger = clamp(c.hunger + A.feed.hunger); c.mood = clamp(c.mood + A.feed.mood); t("feed");
      return { ok: true, msg: c.hunger > 80 ? "Full and happy." : "Munch munch.", fx: "heart" };
    }
    if (kind === "treat") {
      var T = L.treats.list[arg]; H.treats = H.treats || {};
      if (!T || !(H.treats[arg] > 0)) return { ok: false, msg: "You don't have that treat. Runs bring treats home from the biomes you spend time in." };
      H.treats[arg]--; if (!H.treats[arg]) delete H.treats[arg];
      c.hunger = clamp(c.hunger + A.treat.hunger); c.mood = clamp(c.mood + A.treat.mood); t("treat");
      e.now = e.now || {}; e.now[T[1]] = (e.now[T[1]] || 0) + L.treats.pull;          /* it tastes of its biome */
      e.treats = e.treats || {}; e.treats[arg] = (e.treats[arg] || 0) + 1;
      return { ok: true, msg: "A " + T[0] + "! It loves it.", fx: "heart" };
    }
    if (kind === "clean") {
      if (!c.poop) return { ok: false, msg: "Nothing to clean. Spotless." };
      c.poop = 0; c.mood = clamp(c.mood + A.clean.mood); t("clean");
      return { ok: true, msg: "All clean.", fx: "star" };
    }
    if (kind === "play") {
      if (c.energy < A.play.needEnergy) return { ok: false, msg: "It's too tired to play. Put it to bed.", fx: "zzz" };
      c.mood = clamp(c.mood + A.play.mood); c.energy = clamp(c.energy + A.play.energy); c.hunger = clamp(c.hunger + A.play.hunger); t("play");
      return { ok: true, msg: "It had fun!", fx: "heart" };
    }
    if (kind === "train") {
      var cap = L.train.cap[Math.min(L.train.cap.length, e.stage) - 1] || 0;
      if (STATS.indexOf(arg) < 0) return { ok: false, msg: "Pick what to train." };
      if (c.energy < A.train.needEnergy) return { ok: false, msg: "Too tired to train. Let it sleep.", fx: "zzz" };
      if (c.hunger < A.train.needHunger) return { ok: false, msg: "Too hungry to train. Feed it first.", fx: "no" };
      if (c.mood < A.train.needMood) return { ok: false, msg: "It won't train in this mood. Play with it first.", fx: "no" };
      if (trainTotal(e) >= cap) return { ok: false, msg: "It's learned all it can as a " + (typeof DBH !== "undefined" && DBH.rank ? DBH.rank((["Seedling", "Squire", "Knight", "Baron"][e.stage - 1] || "")) : (["Seedling", "Squire", "Knight", "Baron"][e.stage - 1] || "")) + ". It can learn more after it morphs." };
      c.energy = clamp(c.energy + A.train.energy); c.hunger = clamp(c.hunger + A.train.hunger); c.mood = clamp(c.mood + A.train.mood); t("train"); t("t_" + arg);
      if (rng() > 0.55 + c.mood / 220) return { ok: true, msg: "It slacked off this time.", fx: "sweat" };
      c.train[arg] = (c.train[arg] || 0) + L.train.per;
      return { ok: true, msg: STAT_TEXT[arg] + ": +" + L.train.per + " " + STAT_NAME[arg] + "!", fx: "sweat", gain: arg };
    }
    if (kind === "sleep") {
      if (c.asleep) {
        c.asleep = false;
        if (c.energy < A.sleep.wakeEarly) { c.mood = clamp(c.mood + A.sleep.wakeMood); return { ok: true, msg: "It's up, and cranky: it wasn't done sleeping.", fx: "no" }; }
        return { ok: true, msg: "Good morning!", fx: "star" };
      }
      if (c.energy > A.sleep.minTired) return { ok: false, msg: "It isn't tired." };
      c.asleep = true; t("sleep");
      return { ok: true, msg: "Lights out. It sleeps while you're away, until it gets hungry: feed it well before bed.", fx: "zzz" };
    }
    return { ok: false, msg: "?" };
  }

  /* ---------- personality ---------- */
  function persOf(e) {
    var c = care(e), T = c.tally, s = {}, best = null, k, am = avgMood(c), tt = trainTotal(e);
    function n(x) { return T[x] || 0; }
    s.brave = n("t_str") * 2 + n("t_vit") * 2 + n("t_agi") + n("play") * 0.4;
    s.smart = n("t_int") * 2 + n("t_dex") * 2;
    s.cheerful = n("play") * 1.3 + n("treat") + n("t_luk") + (am > 70 ? 4 : 0);
    s.gentle = n("clean") * 1.5 + n("feed") * 0.3 + (c.mistAll === 0 && (n("feed") + n("play")) > 3 ? 3 : 0);
    s.lazy = n("sleep") * 0.8 + n("over") * 3 + (tt === 0 && n("feed") > 3 ? 3 : 0);
    s.grumpy = c.mistAll * 3 + (am < 35 ? 6 : 0);
    for (k in s) if (s[k] >= 3 && (!best || s[k] > s[best])) best = k;
    return best;
  }
  function persDef(id) { var L = C().pers, i; for (i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }

  /* ---------- steering what it becomes (called by hatchery.js options; nothing of this is ever shown) ---------- */
  function steer(e, out, ctx) {
    var L = C(), c, S = L.steer, i, o, pers, lean, f;
    if (!e || !(e.stage >= 1) || !L) return out;
    c = care(e); pers = e.pers || persOf(e); lean = LEAN[pers] || [];
    for (i = 0; i < out.length; i++) {
      o = out[i]; f = ctx.fam(o.to);
      if (o.kind === "neglect" || o.kind === "fallback") o.w *= Math.pow(S.mistakeMul, Math.min(5, c.mist));
      else if (c.mist > 0) o.w /= 1 + 0.35 * c.mist;
      if (lean.indexOf(f) >= 0) o.w *= 1.6;
    }
    /* a clean stage in good spirits: a path only the Hatchery knows (Squire and up) */
    if (e.stage >= 2 && c.mist === 0 && c.moodN > 30 && avgMood(c) >= S.hatchOnly) {
      var extra = hatchOnly(e.form, pers, e.stage, out, ctx);
      if (extra) out.push({ to: extra, kind: "hatchery", w: ctx.standard * 1.3 });
    }
    return out;
  }
  /* the Hatchery-only form for this one and this personality: a slime of the next stage, of an element it
     leans to (or its own), that no ordinary branch from it reaches. The same every time for the same pair. */
  function hatchOnly(form, pers, stage, out, ctx) {
    var T = ctx.tree(), S = D.SPECIES || {}, want = (LEAN[pers] || []).concat([ctx.fam(form)]), have = {}, pool = [], k;
    if (!T || !T.species) return null;
    out.forEach(function (o) { have[o.to] = 1; });
    ((T.branches && T.branches[form]) || []).forEach(function (b) { if (b && b.to) have[b.to] = 1; });
    for (k in T.species) if (S[k] && !have[k] && ctx.stageOf(k) === stage && want.indexOf(ctx.fam(k)) >= 0 && T.species[k].stage !== "Warden") pool.push(k);
    if (!pool.length) return null;
    pool.sort();
    var pk = form + "|" + (pers || "-"); return pool[(FORM_PIN[pk] != null ? FORM_PIN[pk] : h32(pk)) % pool.length];
  }
  /* it just grew: settle its personality, start the next stage's care count */
  function grew(e, res) {
    var c = care(e);
    e.pers = persOf(e) || e.pers || null;
    if (res && res.kind === "hatchery") { e.hatchOnly = (e.hatchOnly || []).concat([res.to]); res.hatchOnly = true; }
    c.mist = 0; c.moodSum = 0; c.moodN = 0;
    if (res && res.hatched) { c.hunger = 60; c.mood = 70; c.energy = 70; c.t = Date.now(); }
  }
  /* what goes into a run with it */
  function forRun(e) { var c = care(e), o = {}, k; for (k in c.train) if (c.train[k] > 0) o[k] = c.train[k]; return { pers: e.pers || persOf(e) || null, train: o }; }

  /* ---------- biomes: treats and land ---------- */
  var biomeT = {}, lastT = 0;
  function biomeName(id) { return (D.biomes && D.biomes.DEFS && D.biomes.DEFS[id] && D.biomes.DEFS[id].name) || id; }
  function treatsFrom(times, side, share) {
    var L = C().treats, out = {}, k, n;
    for (k in times) { if (!L.list[k]) continue; n = Math.min(L.cap, Math.floor(times[k] / 60 / L.perMin)); if (n > 0) out[k] = n; }
    if (side && L.list[side] && share >= L.sideShare) out[side] = (out[side] || 0) + 1;
    return out;
  }
  function landMul(share) { var L = C().land; return 1 + Math.min(L.max, Math.max(0, share || 0) * L.landMul); }
  function hallMul(H) { var L = C().hall; return 1 + Math.min(L.dataMax, ((H && H.hall) || []).length * L.dataPer); }

  /* ---------- visitors ---------- */
  function visitorFor(H, biomes, rng) {
    var L = C(), V = L.visitor, kinds = ["gift", "trade", "egg", "challenge"], b, form, kind, el, offer, top = null, k;
    rng = rng || Math.random;
    if (H.visitor || !biomes.length || rng() >= V.chance) return null;
    b = biomes[Math.floor(rng() * biomes.length)];
    el = (L.treats.list[b] || [])[1] || "plain";
    form = pickVisitorForm(b, rng);
    kind = kinds[Math.floor(rng() * kinds.length)];
    for (k in (H.data || {})) if (k !== el && (H.data[k] || 0) >= 80 && (!top || H.data[k] > H.data[top])) top = k;
    if (kind === "trade" && !top) kind = "gift";
    if (kind === "gift") offer = { treats: 2, data: 30, el: el };
    else if (kind === "trade") offer = { give: top, giveN: 80, data: 140, el: el, treats: 1 };
    else if (kind === "egg") offer = { coins: 40 };
    else offer = { coins: 30 };
    H.visitor = { biome: b, form: form, kind: kind, offer: offer, left: V.stay, at: Date.now() };
    return H.visitor;
  }
  function pickVisitorForm(b, rng) {
    var E = D.ENEMIES || {}, pool = [], k;
    for (k in E) if (!E[k].boss && D.biomes && D.biomes.homeOf && D.biomes.homeOf(k) === b && /Knight|Baron/.test(E[k].stageDisplay || "") && D.SPECIES && D.SPECIES[k]) pool.push(k);
    pool.sort();
    return pool.length ? pool[Math.floor(rng() * pool.length)] : "nimb";
  }
  /* answer the visitor: yes (true) or no (false). Returns { ok, msg, coins } (coins: + paid, - spent) */
  function answer(H, yes, coinsHave, rng) {
    var v = H.visitor, L = C(), o, e = H.egg, c, win, chance, s;
    rng = rng || Math.random;
    if (!v) return { ok: false, msg: "Nobody's here." };
    o = v.offer;
    if (!yes) { H.visitor = null; return { ok: true, msg: "It waves and heads back to " + biomeName(v.biome) + "." }; }
    H.treats = H.treats || {}; H.data = H.data || {};
    if (v.kind === "gift") {
      H.treats[v.biome] = (H.treats[v.biome] || 0) + o.treats; H.data[o.el] = (H.data[o.el] || 0) + o.data;
      H.visitor = null; return { ok: true, msg: "It left " + o.treats + " " + L.treats.list[v.biome][0] + "s and " + o.data + " data. What a pal." };
    }
    if (v.kind === "trade") {
      if ((H.data[o.give] || 0) < o.giveN) return { ok: false, msg: "You don't have " + o.giveN + " of that goo any more." };
      H.data[o.give] -= o.giveN; H.data[o.el] = (H.data[o.el] || 0) + o.data; H.treats[v.biome] = (H.treats[v.biome] || 0) + o.treats;
      H.visitor = null; return { ok: true, msg: "Traded! +" + o.data + " goo and a " + L.treats.list[v.biome][0] + "." };
    }
    if (v.kind === "egg") {
      if ((coinsHave || 0) < o.coins) return { ok: false, msg: "It wants " + o.coins + " Goo Coins for it." };
      H.eggLead = true; H.visitor = null;
      return { ok: true, msg: "You got its egg! The next new egg in your Hatchery will be Rare or better.", coins: -o.coins };
    }
    /* a challenge for the one on the stand */
    if (!e || !(e.stage >= 2)) return { ok: false, msg: "It wants to test a slime that's at least Squire." };
    c = tick(e);
    if (c.asleep) return { ok: false, msg: "Yours is asleep. Wake it up first." };
    if (c.energy < 30) return { ok: false, msg: "Yours is too tired to take it on." };
    chance = Math.max(0.15, Math.min(0.85, 0.25 + 0.1 * e.stage + 0.02 * trainTotal(e) + (c.mood - 50) / 300 + (e.pers === "brave" ? 0.08 : 0)));
    win = rng() < chance;
    c.energy = clamp(c.energy - 25);
    H.visitor = null;
    if (win) {
      s = STATS[Math.floor(rng() * STATS.length)]; c.train[s] = (c.train[s] || 0) + 1; c.mood = clamp(c.mood + 10);
      return { ok: true, win: true, msg: "Yours won! It learned from the fight: +1 " + STAT_NAME[s] + ", and the visitor paid " + o.coins + " Goo Coins.", coins: o.coins };
    }
    c.mood = clamp(c.mood - 10);
    return { ok: true, win: false, msg: "Yours lost this time, and it's a bit down about it. Train it up and try the next one." };
  }
  function visitorText(v) {
    var L = C(), o = v.offer, T = L.treats.list[v.biome] || ["treat"], el = D.hatchery && D.hatchery.typeName ? D.hatchery.typeName(o.el) : o.el;
    if (v.kind === "gift") return ["A gift from " + biomeName(v.biome), "It heard you've been looking out for its home and brought " + o.treats + " " + T[0] + "s and " + o.data + " " + el + " data.", "Thank it", null];
    if (v.kind === "trade") return ["A trade", "It'll swap " + o.data + " " + el + " goo and a " + T[0] + " for " + o.giveN + " of your " + (D.hatchery ? D.hatchery.typeName(o.give) : o.give) + " data.", "Trade", "No thanks"];
    if (v.kind === "egg") return ["An egg it found", "It found an egg near " + biomeName(v.biome) + " and will part with it for " + o.coins + " Goo Coins. Your next new egg would be Rare or better.", "Buy it (" + o.coins + ")", "No thanks"];
    return ["A challenge", "It wants to test the slime on your stand. Win and yours learns something from the fight (+1 stat) and gets " + o.coins + " Goo Coins; lose and it sulks for a bit.", "Accept", "Not now"];
  }

  /* ---------- the Hall of Fame ---------- */
  function retire(H, e, rules, rng) {
    var L = C(), BL, entry, t = null, c;
    if (!e || e.stage < 4) return { ok: false, msg: "Only a fully grown one (a Baron) can retire." };
    c = care(e); BL = rules.bloodOf(H);
    entry = { form: e.form, line: e.line, pers: e.pers || persOf(e), gen: BL.gen + 1, train: forRun(e).train, mood: Math.round(avgMood(c)), mist: c.mistAll, hatchOnly: !!(e.hatchOnly && e.hatchOnly.length), at: Date.now() };
    H.hall = (H.hall || []).concat([entry]).slice(-L.hall.max);
    BL.gen += 1;
    if (D.BLOODLINE && rules.pickTrait) {
      var n = 0, k; for (k in BL.traits) n += BL.traits[k] || 0;
      if (n < D.BLOODLINE.cap) { t = rules.pickTrait(BL, e.form, rng); if (t) BL.traits[t] = (BL.traits[t] || 0) + 1; }
    }
    BL.tree.push({ gen: entry.gen, form: e.form, line: e.line, tier: e.tier, peak: e.form, why: "retired to the Hall of Fame", earned: t ? [t] : [], fate: "retired", carried: {}, at: Date.now() });
    H.egg = null; rules.syncSlot(H);
    return { ok: true, entry: entry, trait: t };
  }

  var rules = { care: care, tick: tick, act: act, persOf: persOf, persDef: persDef, steer: steer, hatchOnly: hatchOnly, grew: grew, forRun: forRun, trainTotal: trainTotal, avgMood: avgMood,
    treatsFrom: treatsFrom, landMul: landMul, hallMul: hallMul, visitorFor: visitorFor, answer: answer, visitorText: visitorText, retire: retire, STATS: STATS, LEAN: LEAN };

  /* ------------------------------ the screen ------------------------------ */
  function $(id) { return document.getElementById(id); }
  function HR() { return D.hatchery && D.hatchery.rules; }
  function store() { return D.profile && D.profile.hatch ? HR().clean(D.profile.hatch()) : null; }
  function keep() { if (D.profile && D.profile.save) D.profile.save(); }
  function spName(id) { return (D.SPECIES && D.SPECIES[id] && D.SPECIES[id].name) || id || "?"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  var fx = [], trainOpen = false, treatOpen = false, msg = "", msgT = 0;
  var METERS = [["hunger", "Hunger", "#ff9a4a", "Full", "🍖"], ["mood", "Mood", "#ff7ad0", "Happy", "💗"], ["energy", "Energy", "#7ad8ff", "Rested", "⚡"]];
  /* build 50: the care buttons, big and each its own colour (icon, label) */
  function actBtn(k, ico, label, cls, dis) { return "<button type='button' class='hl-act is-" + cls + "' data-hl='" + k + "'" + (dis ? " disabled" : "") + "><i aria-hidden='true'>" + ico + "</i><b>" + label + "</b></button>"; }
  function render(H) {
    var box = $("hatch-life"); if (!box || !H) return;
    var e = H.egg, c, h = "", L = C(), i, m, v, pd;
    if (!e || !(e.stage >= 1)) {
      h = "<h3 class='hl-title'>Care</h3>" + (e ? "<div class='hl-egg'><i aria-hidden='true'>🥚</i><p>Feed the egg goo (on the right) to hatch it.</p><small>Once it hatches you'll look after it here: feed it, play, train, clean up, put it to bed.</small></div>" : "");
    } else {
      c = tick(e); pd = persDef(e.pers || persOf(e));
      h += "<h3 class='hl-title'>Care</h3>";
      h += "<div class='hl-pers'>" + (pd ? "<b class='hl-ptag is-" + pd.id + "'>" + pd.name + "</b><span>" + esc(pd.text) + "</span>" : "<b class='hl-ptag'>Still finding itself</b><span>How you raise it decides its personality.</span>") + "</div>";
      h += "<div class='hl-meters'>";
      for (i = 0; i < METERS.length; i++) { m = METERS[i]; v = Math.round(c[m[0]]); h += "<div class='hl-m" + (v < 20 ? " is-low" : "") + "' id='hl-m-" + m[0] + "' style='--c:" + m[2] + "'><s aria-hidden='true'>" + m[4] + "</s><span>" + m[1] + "</span><b>" + v + "</b><i><u style='width:" + v + "%'></u></i></div>"; }
      h += "<div class='hl-m is-mess" + (c.poop >= L.poopMax ? " is-low" : "") + "' id='hl-m-mess' style='--c:#b0d870'><s aria-hidden='true'>🧹</s><span>Mess</span><em>" + (c.poop ? new Array(c.poop + 1).join("💩") : "Spotless ✨") + "</em></div></div>";
      h += "<div class='hl-acts'>" +
        actBtn("feed", "🍖", "Feed", "feed") +
        actBtn("treats", "🍬", "Treat ▾", "treat" + (treatOpen ? " is-open" : "")) +
        actBtn("clean", "🧽", "Clean", "clean", !c.poop) +
        actBtn("play", "⚽", "Play", "play") +
        actBtn("trainmenu", "💪", "Train ▾", "train" + (trainOpen ? " is-open" : "")) +
        actBtn("sleep", c.asleep ? "☀️" : "🌙", c.asleep ? "Wake up" : "Sleep", "sleep") + "</div>";
      if (trainOpen) {
        var cap = L.train.cap[Math.min(L.train.cap.length, e.stage) - 1] || 0;
        h += "<div class='hl-sub'><small>Trained " + trainTotal(e) + " / " + cap + " this stage</small>";
        STATS.forEach(function (s) { h += "<button type='button' class='hl-mini' data-hl='train' data-arg='" + s + "' title='" + STAT_TEXT[s] + "'>" + STAT_NAME[s] + " <b>" + (c.train[s] || 0) + "</b></button>"; });
        h += "</div>";
      }
      if (treatOpen) {
        var any = false, b;
        h += "<div class='hl-sub'>";
        for (b in L.treats.list) if ((H.treats || {})[b] > 0) { any = true; h += "<button type='button' class='hl-mini' data-hl='treat' data-arg='" + b + "' title='From " + esc(biomeName(b)) + "'>" + esc(L.treats.list[b][0]) + " <b>×" + H.treats[b] + "</b></button>"; }
        if (!any) h += "<small>No treats yet. Runs bring them home from the biomes you spend time in.</small>";
        h += "</div>";
      }
      h += "<p class='hl-msg' id='hl-msg'>" + esc(msgT > 0 ? msg : (c.asleep ? "Sleeping..." : hint(c))) + "</p>";
      if (e.stage >= 4) h += "<button type='button' class='btn ghost hl-retire' data-hl='retire'>Retire it to the Hall of Fame</button>";
    }
    box.innerHTML = h;
    renderVisitor(H); renderTreats(H); renderHallBtn(H);
  }
  function hint(c) {
    if (c.hunger < 25) return "It's hungry.";
    if (c.poop >= 2) return "It could use a clean-up.";
    if (c.energy < 20) return "It's worn out. Put it to bed.";
    if (c.mood < 30) return "It's feeling down. Play with it.";
    return "It's doing fine.";
  }
  function renderVisitor(H) {
    var box = $("hatch-visitor"); if (!box) return;
    var v = H.visitor; box.hidden = !v; if (!v) { box.innerHTML = ""; return; }
    var t = visitorText(v);
    box.innerHTML = "<canvas width='72' height='72' id='hl-vis-cv'></canvas><div><small>A visitor from " + esc(biomeName(v.biome)) + ": " + esc(spName(v.form)) + "</small><b>" + esc(t[0]) + "</b><span>" + esc(t[1]) + "</span>" +
      "<div class='hl-vbtn'><button type='button' class='btn' data-hl='vyes'>" + esc(t[2]) + "</button>" + (t[3] ? "<button type='button' class='btn ghost' data-hl='vno'>" + esc(t[3]) + "</button>" : "") + "</div></div>";
    var cv = $("hl-vis-cv"), g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    try { g.save(); g.translate(36, 66); var sp = D.SPECIES[v.form], st = sp && (sp.stageKey || sp.stage); g.scale(st === "Knight" ? 1.4 : 0.8, st === "Knight" ? 1.4 : 0.8); D.sprites.drawPartner(g, v.form, 0, 0, -1, 1, 0, false, false, false); g.restore(); } catch (er) {}
  }
  function renderTreats(H) {
    var box = $("hatch-treats"); if (!box) return;
    var L = C(), b, h = "", any = false;
    for (b in L.treats.list) if ((H.treats || {})[b] > 0) { any = true; h += "<span class='hl-treat'><b>" + esc(L.treats.list[b][0]) + "</b> ×" + H.treats[b] + "</span>"; }
    var hm = hallMul(H);
    box.innerHTML = "<p class='hatch-sub'>Treats from the biomes</p><div class='hl-treats'>" + (any ? h : "<span class='blood-none'>None yet: a run brings them home from each biome you spend a few minutes in, and one more from your side's land.</span>") + "</div>" +
      "<p class='blood-note'>The more land your side holds in a run, the more goo it pays." + (hm > 1 ? " Your Hall of Fame adds +" + Math.round((hm - 1) * 100) + "% goo to every run." : "") + "</p>";
  }
  function renderHallBtn(H) {
    var b = $("btn-hall"); if (!b) return;
    var n = (H.hall || []).length; b.textContent = "Hall of Fame (" + n + ")";
  }
  function openHall() {
    var H = store(), L = H.hall || [], old = $("hall-box"); if (old) old.remove();
    var box = document.createElement("div"), h; box.className = "profile-overlay"; box.id = "hall-box";
    h = "<div class='profile-box hall-card'><button type='button' class='profile-x' id='hall-x' aria-label='Close'>&times;</button><h2>Hall of Fame</h2><p class='profile-lead'>Barons you raised and retired. Each one here makes every run pay +" + Math.round(C().hall.dataPer * 100) + "% more goo (up to +" + Math.round(C().hall.dataMax * 100) + "%), and each one's line gained a trait when it retired.</p><div class='hall-grid'>";
    if (!L.length) h += "<p class='blood-none'>Nobody yet. Raise one all the way to Baron, then press <b>Retire it to the Hall of Fame</b> under it.</p>";
    for (var i = L.length - 1; i >= 0; i--) {
      var x = L[i], pd = persDef(x.pers), tt = 0, k; for (k in (x.train || {})) tt += x.train[k];
      h += "<div class='hall-cell'><canvas width='96' height='84' data-form='" + esc(x.form) + "'></canvas><b>" + esc(spName(x.form)) + (x.hatchOnly ? " <i title='Raised by a path only the Hatchery knows'>★</i>" : "") + "</b><small>" + (pd ? pd.name + "  ·  " : "") + "Gen " + x.gen + "</small><small>" + (x.mist ? x.mist + " care mistake" + (x.mist > 1 ? "s" : "") : "Perfect care") + "  ·  trained " + tt + "</small></div>";
    }
    h += "</div></div>";
    box.innerHTML = h; ($("app") || document.body).appendChild(box);
    Array.prototype.forEach.call(box.querySelectorAll("canvas[data-form]"), function (cv) { var g = cv.getContext("2d"); g.imageSmoothingEnabled = false; g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.ellipse(48, 78, 26, 5, 0, 0, 7); g.fill(); try { g.save(); g.translate(48, 78); g.scale(0.62, 0.62); D.sprites.drawPartner(g, cv.getAttribute("data-form"), 0, 0, 1, 1, 0, false, false, false); g.restore(); } catch (e) {} });
    function close() { box.remove(); document.removeEventListener("keydown", key, true); }
    function key(e) { if (e.key === "Escape") { close(); e.preventDefault(); e.stopPropagation(); } }
    document.addEventListener("keydown", key, true);
    $("hall-x").addEventListener("click", close); box.addEventListener("click", function (e) { if (e.target === box) close(); });
  }
  function say(s) { msg = s; msgT = 5; var m = $("hl-msg"); if (m) m.textContent = s; }
  function onClick(ev) {
    var b = ev.target.closest ? ev.target.closest("[data-hl]") : null; if (!b || b.disabled) return;
    var k = b.getAttribute("data-hl"), arg = b.getAttribute("data-arg"), H = store(), r, e = H && H.egg;
    if (!H) return;
    if (k === "trainmenu") { trainOpen = !trainOpen; treatOpen = false; sfx("ui"); return rerender(); }
    if (k === "treats") { treatOpen = !treatOpen; trainOpen = false; sfx("ui"); return rerender(); }
    if (k === "vyes" || k === "vno") {
      r = answer(H, k === "vyes", D.cosmetics && D.cosmetics.bits ? D.cosmetics.bits() : 0);
      if (r.coins && D.cosmetics && D.cosmetics.grantBits) D.cosmetics.grantBits(r.coins, "visitor");
      keep(); sfx(r.ok ? (r.win === false ? "hurt" : "level") : "ui"); say(r.msg); return rerender(true);
    }
    if (k === "retire") {
      if (!b.classList.contains("is-sure")) { b.classList.add("is-sure"); b.textContent = "Sure? It leaves the stand for good. Press again"; return; }
      var was = e && e.form;
      r = retire(H, e, HR());
      if (!r.ok) { say(r.msg); return; }
      keep(); sfx("level");
      if (D.hatchery) D.hatchery.render();
      if (D.hatchery && D.hatchery.say) D.hatchery.say(spName(was) + " retired to the Hall of Fame." + (r.trait ? " Its line gained " + HR().traitText(r.trait, 1).replace(/\s*\+.*$/, "") + "." : "") + " A new egg takes its place.");
      return;
    }
    r = act(H, e, k, arg);
    keep();
    if (r.fx) fx.push({ k: r.fx, t: 0 });
    sfx(r.ok ? (r.gain ? "level" : "ui") : "ui");
    say(r.msg); rerender(true);
  }
  function sfx(n) { if (D.uiSfx) D.uiSfx(n); }
  function rerender(keepMsg) { var H = store(); if (!keepMsg) msgT = 0; render(H); }
  /* the meters, every few seconds while the screen is open; and what's drawn on the stand */
  var acc = 0;
  function paint(c, e, tick, dt) {
    msgT -= dt; acc += dt;
    if (acc > 4) { acc = 0; var H = store(); if (H && H.egg && H.egg.stage >= 1) { var cc = care(H.egg), ot = JSON.stringify([Math.round(cc.hunger), Math.round(cc.mood), Math.round(cc.energy), cc.poop, cc.asleep]); tick2(H.egg); var nt = JSON.stringify([Math.round(cc.hunger), Math.round(cc.mood), Math.round(cc.energy), cc.poop, cc.asleep]); if (ot !== nt) { keep(); render(H); } } }
    if (!e || !(e.stage >= 1)) return;
    var cr = care(e), i, x, a;
    /* droppings on the stand */
    for (i = 0; i < cr.poop; i++) { x = [118, 222, 132][i]; c.fillStyle = "#6a4a2a"; c.fillRect(x, 218, 12, 6); c.fillRect(x + 2, 213, 8, 5); c.fillRect(x + 4, 209, 4, 4); c.fillStyle = "#8a6a3a"; c.fillRect(x + 3, 214, 2, 2); }
    /* asleep: the lights go down, Zzz */
    if (cr.asleep) {
      c.fillStyle = "rgba(6,10,30,0.55)"; c.fillRect(0, 0, 340, 260);
      c.fillStyle = "#cfe0ff"; c.font = "bold 16px sans-serif";
      for (i = 0; i < 3; i++) { a = (tick * 0.6 + i / 3) % 1; c.globalAlpha = 1 - a; c.fillText("z", 200 + a * 40 + i * 6, 140 - a * 60); }
      c.globalAlpha = 1;
    } else if (cr.hunger < 25 || cr.mood < 30 || cr.energy < 20) {
      /* a little bubble: what it wants */
      var want = cr.hunger < 25 ? "🍖" : (cr.energy < 20 ? "💤" : "😞");
      c.fillStyle = "rgba(255,255,255,0.92)"; c.beginPath(); c.arc(232, 92 + Math.sin(tick * 3) * 3, 16, 0, 7); c.fill();
      c.font = "18px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(want, 232, 93 + Math.sin(tick * 3) * 3); c.textAlign = "left"; c.textBaseline = "alphabetic";
    }
    /* what a button just did: hearts, a sparkle, sweat, a cross */
    for (i = fx.length - 1; i >= 0; i--) {
      var f = fx[i]; f.t += dt; if (f.t > 1.4) { fx.splice(i, 1); continue; }
      c.globalAlpha = Math.max(0, 1 - f.t / 1.4); c.font = "22px sans-serif"; c.textAlign = "center";
      var gl = { heart: "❤️", star: "✨", sweat: "💦", zzz: "💤", no: "💢", poof: "💨" }[f.k] || "✨";
      c.fillText(gl, 170 + Math.sin(f.t * 6) * 18, 120 - f.t * 50); c.fillText(gl, 140 - f.t * 20, 140 - f.t * 40);
      c.textAlign = "left"; c.globalAlpha = 1;
    }
  }
  function tick2(e) { tick(e); }

  /* ---------- runs: treats, land, visitors (game.js endRun calls runEnd; the meta bus gives the biome times) ---------- */
  var metaOn = false;
  function hookMeta() { if (metaOn || !D.meta || !D.meta.on) return; metaOn = true; D.meta.on(onMeta); }
  function onMeta(what, run, state) {
    if (what !== "tick" || !run || state !== "playing" || run.x == null) return;
    var t = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (!lastT) { lastT = t; return; }
    var dt = Math.min(0.25, (t - lastT) / 1000); lastT = t;
    if (run !== biomeT._run) { biomeT = { _run: run }; }
    var b = D.world && D.world.biomeAt ? D.world.biomeAt(run.x, run.y) : null, id = b && (b.id || b);
    if (id && typeof id === "string") biomeT[id] = (biomeT[id] || 0) + dt;
  }
  function runEnd(run) {
    var H = store(), out = { treats: {}, visitor: null }, times = {}, k, side = null, share = 0, t, vis, biomes = [];
    if (!H || !run || run.mode === "duel" || (run.time || 0) < 60 || !(D.profile && D.profile.exists && D.profile.exists())) return out;
    if (biomeT._run === run) for (k in biomeT) if (k !== "_run") times[k] = biomeT[k];
    try { t = D.turf && D.turf.state ? D.turf.state() : null; side = t && t.side; share = (t && t.share) || 0; } catch (e) {}
    out.treats = treatsFrom(times, side, share);
    H.treats = H.treats || {};
    for (k in out.treats) H.treats[k] = (H.treats[k] || 0) + out.treats[k];
    /* a visitor already waiting stays a run less */
    if (H.visitor) { H.visitor.left--; if (H.visitor.left <= 0) { out.left = H.visitor; H.visitor = null; } }
    for (k in times) if (times[k] > 60 && C().treats.list[k]) biomes.push(k);
    if (side && biomes.indexOf(side) < 0 && C().treats.list[side]) biomes.push(side);
    if (!H.visitor) out.visitor = visitorFor(H, biomes);
    keep();
    return out;
  }
  /* what a run's data is worth: more for land held and for the Hall of Fame */
  function boostPay(got) {
    var H = store(), share = 0, k, m;
    try { var t = D.turf && D.turf.state ? D.turf.state() : null; share = (t && t.side && t.share) || 0; } catch (e) {}
    m = landMul(share) * hallMul(H);
    if (m === 1) return got;
    for (k in got) got[k] = Math.round(got[k] * m);
    got._mul = m;
    return got;
  }
  function init() {
    hookMeta(); setTimeout(hookMeta, 500);
    var s = $("hatchery-screen"); if (!s) return;
    s.addEventListener("click", onClick);
    var hb = $("btn-hall"); if (hb) hb.addEventListener("click", function () { sfx("ui"); openHall(); });
  }
  if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init(); }
  D.hatchLife = { rules: rules, render: render, paint: paint, runEnd: runEnd, boostPay: boostPay, openHall: openHall, treatName: function (b) { var T = C() && C().treats.list[b]; return T ? T[0] : b; }, _biomeT: function () { return biomeT; } };
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
