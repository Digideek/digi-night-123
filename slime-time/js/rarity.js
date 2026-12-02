/* Hidden 5-tier rarity / evolution layer.
 * Does not edit js/evolution-tree.js. Tiers are never shown to players.
 * Dev-only view: ?debug=1&tiers=1
 * The host-authoritative game uses js/net/rarity-sim.js instead (its own deterministic clock); the two are kept
 * apart on purpose. See the note at the top of that file.
 */
(function (global) {
  "use strict";

  var isNode = typeof module === "object" && module.exports;
  var D = (global.DBH = global.DBH || {});
  var TREE = isNode
    ? require("./evolution-tree.js")
    : (global.EVO_TREE || D.EVO_TREE);

  var TIER_NAMES = { 1: "Common", 2: "Uncommon", 3: "Rare", 4: "Epic", 5: "Legendary" };

  /* Small brawl edge for a later co-op mode. Not flattening: skilled lower-tier can still win. */
  var BRAWL = {
    1: { hpMul: 1.00, regen: 1.00, extraMove: 0 },
    2: { hpMul: 1.08, regen: 1.05, extraMove: 0 },
    3: { hpMul: 1.16, regen: 1.10, extraMove: 0 },
    4: { hpMul: 1.28, regen: 1.18, extraMove: 1 },
    5: { hpMul: 1.42, regen: 1.28, extraMove: 1 }
  };
  var BRAWL_EDGE = { 1: 0, 2: 0.08, 3: 0.16, 4: 0.24, 5: 0.32 };

  /* Pending Slime Ranch care (roadmap ids 14-17). The ranch is not implemented here;
     game and a future intermission should call these hooks. */
  var FARM_CARE = {
    intervalMinutes: [3, 6, 10],
    intervalPlus: 4,
    pendingIds: {
      14: "farm intermission between battle segments",
      15: "item split (keeper inventory vs partner care items)",
      16: "dual input (keeper moves, partner care / aim)",
      17: "ranch interval schedule 3/6/10 then +4 min; battle countdown becomes overtime"
    }
  };

  /* the day clock lives in js/day-clock.js, shared with net/rarity-sim.js and seasons.js */
  var CLOCK = D.dayClock || (isNode ? require("./day-clock.js") : null);
  var DAY_SECONDS = CLOCK.DAY_SECONDS, periodOfHour = CLOCK.periodOfHour, periodOfCycle = CLOCK.periodOfCycle;
  var MIRACLE_DURATION = 18;
  var TRIAL_DURATION = 14;
  var OMEN_DURATION = 22;
  var IGNORE_RADIUS = 220;

  var T3_MOODS = ["fierce", "proud", "focused"];
  var T3_TOD = [["dusk"], ["dawn"], ["night"], ["dawn", "dusk"], ["midday"]];
  var T4_MOODS = ["rapt", "devoted"];
  var T5_MOODS_REFUSE = ["stubborn", "sulky"];
  var DISTINCT_KEYS = [
    "mostFood", "maxFood", "maxHappiness", "minKillsAttribute", "minKillsSpecies",
    "item", "requiresPartner", "minFaints", "minCareMistakes", "minDesperationTime",
    "minBossesBeaten", "maxLevel", "maxHpRatio", "maxCareMistakes", "maxFaints"
  ];

  /* Hand-authored signatures. Everything else is derived from the tree. */
  var SPECIES_TIER_OVERRIDES = {
    plubi: 1, plubel: 1, nimbi: 1, nimbin: 1, nimbi: 1,
    plub: 1, nimb: 1, plubar: 1, nimbor: 1, volmar: 1,
    pluboom: 3,
    plubomar: 4, nimborus: 4,
    pluborus: 5, phemorus: 5, muborus: 5, belorus: 5,
    mubogon: 5, gelogon: 5
  };

  var EDGE_EXTRA_OVERRIDES = {
    /* Pluboom: dusk or dawn, fierce. Fallback uses the same extras (not a cheap skip). */
    "plubar>pluboom:standard": { mood: "fierce", timeOfDay: ["dawn", "dusk"] },
    "plubar>pluboom:fallback": { mood: "fierce", timeOfDay: ["dawn", "dusk"] }
  };

  var speciesTier = {};
  var edgeMap = {}; /* key -> { from, to, kind, tier, extra, existingGate } */
  var condExtras = typeof WeakMap === "function" ? new WeakMap() : null;
  var installed = false;
  var origConditionsMet = null;
  var origIsSecret = null;
  var origConditionsForEval = null;
  var clockOverride = null;
  var debugEnabled = false;

  /* Pinned (Dec 1): these were once worked out from the letters of each id. The numbers are kept here so that
   * renaming an id can never change a hidden rule. An id with no entry falls back to the old sum. */
  var HASH_PIN = {"melar>meloom:fallback:meloom":2934047978,"melar>meloom:standard:meloom":1489254111,"melar>zumboom:neglect:zumboom":393503820,"bolbar>bolboom:fallback:bolboom":1683530146,"bolbar>bolboom:standard:bolboom":2749975001,"bolbar>zumboom:neglect:zumboom":1398727648,"bolbar>porboom:special:porboom":3183909443,"bolbar>morbolm:special:morbolm":3372426899,"melor>zumboom:neglect:zumboom":1199069914,"melor>melolm:fallback:melolm":4064260228,"melor>melolm:standard:melolm":298772897,"melor>belolm:dark:belolm":2004058372,"melor>embaro:fusion:embaro":214098966,"pumoom>gelolm:dark:gelolm":485325780,"embar>zumboom:neglect:zumboom":4204016275,"embar>lumoom:fallback:lumoom":1898689303,"embar>lumoom:standard:lumoom":390344292,"embar>embaro:fusion:embaro":889700601,"embar>zimaro:special:zimaro":3223570500,"porbar>zumboom:neglect:zumboom":2790881638,"porbar>porboom:fallback:porboom":1068388172,"porbar>porboom:standard:porboom":1202656083,"porbar>porbolm:fusion:porbolm":4259648128,"emb>blimar:special":1961920448,"belar>gelolm:dark:gelolm":2580382676,"belar>belolm:fallback:belolm":3378200104,"belar>belolm:standard:belolm":2889078635,"belar>belaro:special:belaro":3110838839,"belar>mubaro:neglect:mubaro":1622231834,"bolbor>zumboom:neglect:zumboom":418510909,"bolbor>porboom:fallback:porboom":3193797073,"bolbor>porboom:standard:porboom":76390942,"whimar>blimoom:special:blimoom":194643050,"whimar>whimoom:special:whimoom":217092288,"whimar>zumboom:neglect:zumboom":2539517515,"whimar>halmolm:fallback:halmolm":811181785,"whimar>halmolm:standard:halmolm":1767554290,"whimar>belaro:dark:belaro":2990865989,"bel>gelar:special":4265336446,"bel>fluman:special":3664944449,"brimar>zumboom:neglect:zumboom":2932787916,"brimar>brimoom:fallback:brimoom":194522930,"brimar>brimoom:standard:brimoom":1711465587,"brimar>gelolm:special:gelolm":3934821003,"brimar>pomoom:special:pomoom":74655111,"brimar>belolm:special:belolm":3813909907,"brimar>morbaro:special:morbaro":4098052761,"mubar>zumboom:neglect:zumboom":2107757377,"mubar>mubolm:special:mubolm":212588680,"mubar>gelolm:special:gelolm":2764273982,"mubar>pomoom:special:pomoom":3646751634,"mubar>belolm:fallback:belolm":3316676687,"mubar>belolm:standard:belolm":5035972,"mubar>belaro:special:belaro":2948616226,"mubar>fluman:special":678695784,"embard>zumboom:neglect:zumboom":1642014469,"embard>emboom:special:emboom":648532466,"embard>zumbolm:special:zumbolm":3153579018,"embard>embaro:fallback:embaro":3357733705,"embard>embaro:standard:embaro":3547522980,"muboom>zimaro:special:zimaro":3303347590,"gelar>zumboom:neglect:zumboom":3410118780,"gelar>gelolm:fallback:gelolm":2573049670,"gelar>gelolm:standard:gelolm":968995533,"gelar>belolm:special:belolm":3516844899,"gelar>bolbaro:special:bolbaro":3513920931,"mub>mubum:special":3051853670,"zimar>zumboom:neglect:zumboom":2796887966,"zimar>zimolm:fallback:zimolm":1860170120,"zimar>zimolm:standard:zimolm":1790761867,"zimar>pumolm:special:pumolm":1491982409,"blim>whimum:special":570265001,"morbar>geloom:fusion:geloom":724376388,"morbar>zumboom:neglect:zumboom":2816722940,"morbar>pomoom:dark:pomoom":1382178540,"morbar>morboom:fusion:morboom":1273437260,"morbar>morbaro:fallback:morbaro":1865879010,"morbar>morbaro:standard:morbaro":967954931,"morbard>zumboom:neglect:zumboom":2852870503,"morbard>morboom:fallback:morboom":2813753087,"morbard>morboom:standard:morboom":2224638230,"morbard>pomaro:special:pomaro":1079788,"morbard>morbaro:special:morbaro":523033298,"flumar>flumoom:fallback:flumoom":332477683,"flumar>flumoom:standard:flumoom":3309871580,"flumar>zumboom:neglect:zumboom":1772706245,"flumar>flumaro:special:flumaro":1445101106,"flumar>pomoom:dark:pomoom":801227079,"flumar>pluboom:special:pluboom":3566416248,"flumar>pomaro:special:pomaro":3805473534,"gelor>geloom:special:geloom":4168043943,"gelor>zumboom:neglect:zumboom":3616971514,"gelor>zumbolm:special:zumbolm":3157319893,"gelor>bolbaro:fallback:bolbaro":2950215980,"gelor>bolbaro:standard:bolbaro":23204629,"gelor>morbolm:special:morbolm":1335673049,"nimbar>zumboom:neglect:zumboom":4275120504,"nimbar>nimbolm:fallback:nimbolm":3127987002,"nimbar>nimbolm:standard:nimbolm":2815562063,"nimbar>volmoom:special:volmoom":2905526559,"nimbar>zimaro:special:zimaro":2416643223,"lular>zumboom:neglect:zumboom":2048672757,"lular>volmoom:special:volmoom":3816322130,"lular>luloom:fallback:luloom":1474767865,"lular>luloom:standard:luloom":3369531792,"lular>mubaro:dark:mubaro":2046809361,"nimbor>zumboom:neglect:zumboom":2302130031,"nimbor>nimbolm:special:nimbolm":682327444,"nimbor>nimbaro:fallback:nimbaro":772236341,"nimbor>nimbaro:standard:nimbaro":281760902,"nimbor>zimaro:special:zimaro":1613449520,"pumor>pumoom:fallback:pumoom":1703104008,"pumor>pumoom:standard:pumoom":1503882687,"pumor>zumboom:neglect:zumboom":700717744,"pumor>gelolm:dark:gelolm":1301952144,"pumor>marbaro:special:marbaro":3700750065,"pumor>porbolm:fusion:porbolm":300192578,"brim>mubum:special":3536593701,"pumum>bolboom:special:bolboom":2767813218,"pumum>zumboom:neglect:zumboom":3390795605,"pumum>pumolm:fallback:pumolm":2894253565,"pumum>pumolm:standard:pumolm":3868952314,"mubor>muboom:fallback:muboom":1512924393,"mubor>muboom:standard:muboom":2789563892,"mubor>zumboom:neglect:zumboom":1537644045,"mubor>zimolm:special:zimolm":4095937330,"mubor>belolm:dark:belolm":1183881101,"bela>belan:special":150861377,"halmar>flumolm:special:flumolm":3108044761,"halmar>zumboom:neglect:zumboom":4289873846,"halmar>halmolm:fallback:halmolm":2801066126,"halmar>halmolm:standard:halmolm":1065428237,"blimar>zumboom:neglect:zumboom":533627348,"blimar>nimbolm:fallback:nimbolm":2352320630,"blimar>nimbolm:standard:nimbolm":233949971,"blimar>lumoom:special:lumoom":1338919531,"blimar>zimaro:special:zimaro":2996763267,"lum>luman:special":1751511440,"lum>whiman:special":3415764408,"plubar>zumboom:neglect:zumboom":2426403638,"plubar>brimoom:dark:brimoom":301701226,"plubar>pomoom:dark:pomoom":945962406,"plubar>pomaro:special:pomaro":1730642581,"pomar>zumboom:neglect:zumboom":4100514842,"pomar>flumaro:special:flumaro":3398045181,"pomar>pomoom:dark:pomoom":2614689610,"pomar>pluboom:special:pluboom":3408094663,"pomar>pomaro:fallback:pomaro":2078511502,"pomar>pomaro:standard:pomaro":4107129913,"blimor>blimoom:fallback:blimoom":449428955,"blimor>blimoom:standard:blimoom":2609692454,"blimor>whimoom:special:whimoom":2949975948,"blimor>brimor:special":2229321261,"blimor>luloom:special:luloom":1075144206,"blimor>blimaro:special:blimaro":677121724,"blimor>mubaro:neglect:mubaro":585851941,"brimor>blimoom:fallback:blimoom":3645948332,"brimor>blimoom:standard:blimoom":1473440901,"brimor>flumolm:special:flumolm":4030575553,"brimor>zumboom:neglect:zumboom":1014322462,"blima>blimar:special":1511253077,"blima>lumar:special":1041816756,"blima>whimum:special":1310212202,"porbard>zumboom:neglect:zumboom":3719747010,"porbard>porboom:special:porboom":3435480353,"porbard>porbolm:fallback:porbolm":2508882994,"porbard>porbolm:standard:porbolm":2944531969,"porb>bolbar:special":3418312062,"lumar>zumboom:neglect:zumboom":2489911149,"lumar>blimaro:fallback:blimaro":1361408453,"lumar>blimaro:standard:blimaro":2747699012,"blimum>whimoom:special:whimoom":1387912205,"blimum>zumboom:neglect:zumboom":3578528014,"blimum>whimolm:special:whimolm":3896804965,"blimum>blimaro:fallback:blimaro":1234760696,"blimum>blimaro:standard:blimaro":1271809857,"gelum>zumboom:neglect:zumboom":1984537932,"gelum>marbolm:fallback:marbolm":3810375810,"gelum>marbolm:standard:marbolm":4116814901,"gelum>marbaro:special:marbaro":301195197,"lumor>zumboom:neglect:zumboom":1601212756,"lumor>nimbolm:special:nimbolm":2142219331,"lumor>lumoom:fallback:lumoom":2497130594,"lumor>lumoom:standard:lumoom":2456972633,"lumor>zimaro:special:zimaro":2733139459,"zimor>muboom:special:muboom":150768410,"zimor>zumboom:neglect:zumboom":461881935,"zimor>nimbolm:special:nimbolm":3136064884,"zimor>zimolm:special:zimolm":2503491960,"zimor>zimaro:fallback:zimaro":2673213315,"zimor>zimaro:standard:zimaro":1967176448,"whimor>zumboom:neglect:zumboom":669153257,"whimor>brimoom:special:brimoom":3498218802,"whimor>whimolm:fallback:whimolm":1565821829,"whimor>whimolm:standard:whimolm":4284592418,"whimor>blimaro:special:blimaro":1904429298,"zumbar>zumboom:neglect:zumboom":924735906,"zumbar>emboom:special:emboom":3814983957,"zumbar>zumbolm:fallback:zumbolm":597281098,"zumbar>zumbolm:standard:zumbolm":1970860741,"zumbar>bolbaro:dark:bolbaro":2286083786,"zumbar>morbolm:special:morbolm":678162177,"mubus>mubolm:warp:mubolm":3184877806,"marbar>marboom:special:marboom":1320579748,"marbar>zumboom:neglect:zumboom":1176994639,"marbar>porboom:special:porboom":1124987236,"marbar>marbolm:fallback:marbolm":1351261147,"marbar>marbolm:standard:marbolm":1350338108,"marbar>marbaro:special:marbaro":1992286278,"marbar>morbolm:special:morbolm":1799662452,"zumbin>gelar:special":63682302,"lombar>bolboom:fallback:bolboom":1964720817,"lombar>bolboom:standard:bolboom":1607226266,"lombar>zumboom:neglect:zumboom":3709215173,"lombar>morbolm:special:morbolm":2384307070,"whim>whiman:special":4036895270,"bolbum>geloom:special:geloom":3262295078,"bolbum>zumboom:neglect:zumboom":3126749451,"bolbum>zumbolm:special:zumbolm":413728484,"bolbum>bolbaro:fallback:bolbaro":3287675323,"bolbum>bolbaro:standard:bolbaro":915088518,"bolbum>morbolm:special:morbolm":3232185440,"belor>zumboom:neglect:zumboom":3218146551,"belor>gelolm:dark:gelolm":1537972061,"belor>pumaro:fallback:pumaro":3207551523,"belor>pumaro:standard:pumaro":2070529526,"flumor>zumboom:neglect:zumboom":1867273034,"flumor>flumaro:fallback:flumaro":3028072160,"flumor>flumaro:standard:flumaro":1818645275,"flumor>pluboom:special:pluboom":2630272279,"halmor>zumboom:neglect:zumboom":2709148145,"halmor>blimolm:fallback:blimolm":3069479305,"halmor>blimolm:standard:blimolm":147024592,"halmor>nimbolm:special:nimbolm":2921440522,"halmor>volmoom:special:volmoom":899828894,"halmor>nimbaro:special:nimbaro":1444638962,"luma>whiman:special":670665606,"bliman>zumboom:neglect:zumboom":4166162196,"bliman>brimoom:special:brimoom":1105983051,"bliman>blimolm:fallback:blimolm":4100375398,"bliman>blimolm:standard:blimolm":633901587,"bliman>luloom:special:luloom":3660794073,"bliman>blimaro:special:blimaro":4184760755,"brimum>blimolm:fallback:blimolm":1124150897,"brimum>blimolm:standard:blimolm":2093761944,"brimum>mubaro:neglect:mubaro":3317764615,"brimum>nimbaro:special:nimbaro":3254630074,"whimum>blimoom:special:blimoom":2578403078,"whimum>whimoom:fallback:whimoom":2772940803,"whimum>whimoom:standard:whimoom":2560702740,"whimum>zumboom:neglect:zumboom":3832783319,"whimum>brimoom:special:brimoom":3615528940,"whimum>whimolm:special:whimolm":510643212,"whimum>blimaro:special:blimaro":2387569068,"plubor>flumoom:fallback:flumoom":3606950446,"plubor>flumoom:standard:flumoom":1206299857,"plubor>zumboom:neglect:zumboom":345660274,"plubor>flumaro:special:flumaro":2299206709,"plubor>pluboom:special:pluboom":1715388447,"plubor>pomaro:special:pomaro":2770393633,"nimbum>nimbolm:fallback:nimbolm":3026386281,"nimbum>nimbolm:standard:nimbolm":2171360552,"nimbum>volmoom:special:volmoom":2548049974,"nimbum>morbolm:special:morbolm":3001169954,"nimbum>mubaro:neglect:mubaro":4046565847,"lumum>bolboom:fallback:bolboom":3220343940,"lumum>bolboom:standard:bolboom":186836495,"lumum>zumboom:neglect:zumboom":2719039106,"lumum>pomoom:special:pomoom":760644785,"lumum>pluboom:special:pluboom":581286159,"lumum>lumoom:special:lumoom":2113356021,"volmoom>mubaro:dark:mubaro":3314969405,"shilard>pumoom:special:pumoom":680974637,"shilard>zumboom:neglect:zumboom":3272573442,"shilard>porbolm:fallback:porbolm":3101987954,"shilard>porbolm:standard:porbolm":2145604929,"volmar>bolboom:special:bolboom":3432594293,"volmar>zumboom:neglect:zumboom":955771386,"volmar>volmoom:fallback:volmoom":778458748,"volmar>volmoom:standard:volmoom":1157332175,"volmar>mubaro:dark:mubaro":1635157284,"belum>zumboom:neglect:zumboom":2339044170,"belum>belaro:fallback:belaro":2914889856,"belum>belaro:standard:belaro":4163307471,"belum>fluman:special":1422559965,"zimum>muboom:special:muboom":3075670410,"zimum>zumboom:neglect:zumboom":336972447,"zimum>pumolm:fallback:pumolm":3198874991,"zimum>pumolm:standard:pumolm":1861250736,"mell>melar:special":982306335,"melard>zumboom:neglect:zumboom":3045092337,"melard>melolm:special:melolm":3252042818,"melard>embaro:fallback:embaro":112457845,"melard>embaro:standard:embaro":116366312,"belan>zumboom:neglect:zumboom":2460768095,"belan>belaro:special:belaro":3558139876,"belan>morbolm:fallback:morbolm":1322357667,"belan>morbolm:standard:morbolm":2938445484,"lombin>lombar:special":2897529532,"mubum>zumboom:neglect:zumboom":1429879047,"mubum>fluman:special":3111565142,"mubum>mubaro:fallback:mubaro":1133524437,"mubum>mubaro:standard:mubaro":1013003198,"halm>halmor:special":2989917715,"flumum>whimoom:neglect:whimoom":2943943353,"flumum>zumboom:fallback:zumboom":4227413219,"flumum>zumboom:standard:zumboom":235128842,"flumum>mubolm:special:mubolm":3284810550,"flumum>mubaro:neglect:mubaro":1233623785,"marbor>marboom:fallback:marboom":870786028,"marbor>marboom:standard:marboom":4246617987,"marbor>zumboom:neglect:zumboom":576006920,"marbor>emboom:special:emboom":167308815,"zumbor>zumboom:fallback:zumboom":3315134416,"zumbor>zumboom:standard:zumboom":304444661,"zumbor>bolbaro:special:bolbaro":679413233,"zumbor>mubaro:neglect:mubaro":3607780964,"puma>melar:special":1369657284,"muban>muboom:special:muboom":3509705206,"muban>zumboom:neglect:zumboom":539815131,"muban>zimolm:fallback:zimolm":866565271,"muban>zimolm:standard:zimolm":73673356,"embor>bolboom:fallback:bolboom":2413361883,"embor>bolboom:standard:bolboom":410018616,"embor>muboom:special:muboom":2188764338,"embor>zumboom:neglect:zumboom":2381239719,"embor>zimolm:special:zimolm":3598552112,"embor>zimaro:special:zimaro":3003567624,"brima>brimor:special":2826246942,"puman>pumoom:special:pumoom":3174850290,"puman>zumboom:neglect:zumboom":1433465749,"puman>gelolm:dark:gelolm":609827939,"puman>pumol:mode":1005268341,"puman>pumaro:fallback:pumaro":2532849905,"puman>pumaro:standard:pumaro":2718047288,"pumol>zumboom:neglect:zumboom":542549508,"pumol>gelolm:fallback:gelolm":2544169358,"pumol>gelolm:standard:gelolm":2630201557,"pumol>puman:mode":2159606455,"pumol>nimbaro:special:nimbaro":1219326871,"fluman>zumboom:neglect:zumboom":4155820405,"fluman>halmolm:special:halmolm":2605185030,"fluman>belaro:fallback:belaro":1236946481,"fluman>belaro:standard:belaro":2536674006,"flum>brimor:special":1552122880,"luman>lumoom:fallback:lumoom":768583387,"luman>lumoom:standard:lumoom":2247580336,"luman>volmoom:special:volmoom":3908351384,"luman>morbolm:special:morbolm":3319235068,"luman>luloom:special:luloom":3042456542,"luman>embaro:special:embaro":2146622698,"luman>mubaro:neglect:mubaro":3003808021,"gelan>geloom:fallback:geloom":3063948924,"gelan>geloom:fusion:geloom":2053821326,"gelan>geloom:standard:geloom":1760175369,"gelan>zumboom:neglect:zumboom":2734239550,"gelan>bolbaro:dark:bolbaro":1682551622,"gelan>morboom:fusion:morboom":2301560718,"bolban>marboom:special:marboom":3658346908,"bolban>zumboom:neglect:zumboom":3372184039,"bolban>marbolm:fallback:marbolm":1076751603,"bolban>marbolm:standard:marbolm":3753256724,"bolban>marbaro:special:marbaro":838529662,"t4:meloom>melorus:fallback":1214934362,"t4:meloom>melorus:standard":241316385,"t4:meloom>oldglop:neglect":3883085183,"t4:plub>plubomar:warp":1332081787,"t4:bolbar>lomboom:special":2553863939,"t4:blimoom>blimomar:fallback":2056366254,"t4:blimoom>blimomar:standard":230353677,"t4:blimoom>oldglop:neglect":1315963845,"t4:blimoom>brimorus:dark":2315395243,"t4:melor>bolbolm:special":2513269494,"t4:pumoom>oldglop:neglect":3897099038,"t4:pumoom>bolbomar:fallback":4196276801,"t4:pumoom>bolbomar:standard":409178330,"t4:pumoom>embomar:special":2392737074,"t4:pumoom>melomar:special":2251886719,"t4:pumoom>porborus:special":3803407169,"t4:embar>pomolm:special":3363304326,"t4:porbar>bolbolm:special":46992394,"t4:porbar>lomboom:special":1063111309,"t4:belar>plubolm:special":355668983,"t4:bolbor>bolbolm:special":1715036713,"t4:bolbor>lomboom:special":1589186906,"t4:flumoom>melorus:special":1316884344,"t4:flumoom>oldglop:neglect":2627359912,"t4:flumoom>brimorus:fallback":3639240842,"t4:flumoom>brimorus:standard":1672601201,"t4:flumoom>belomar:special":1953058447,"t4:marboom>oldglop:neglect":3461545382,"t4:marboom>oldglop:special":2589285555,"t4:marboom>embomar:fallback":1859984873,"t4:marboom>embomar:standard":2722287938,"t4:whimoom>blimomar:special":35283039,"t4:whimoom>oldglop:neglect":3153038049,"t4:whimoom>brimorus:fallback":1208404493,"t4:whimoom>brimorus:standard":3524879326,"t4:bolboom>oldglop:fallback":3724016665,"t4:bolboom>oldglop:neglect":2622627711,"t4:bolboom>oldglop:standard":1297230098,"t4:bolboom>brimomar:special":4189504814,"t4:bolboom>belomar:dark":4283115385,"t4:bolboom>embomar:special":348073111,"t4:geloom>bolborus:special":2012931852,"t4:geloom>gelorus:fallback":500271800,"t4:geloom>gelorus:standard":1677722635,"t4:geloom>oldglop:neglect":1686261771,"t4:muboom>oldglop:neglect":2288828115,"t4:muboom>emborus:fallback":2828825520,"t4:muboom>emborus:standard":733757411,"t4:muboom>zimorus:special":1839186101,"t4:flumolm>flumorus:fallback":2656419720,"t4:flumolm>flumorus:standard":841985211,"t4:flumolm>pomorus:special":1031409519,"t4:flumolm>oldglop:neglect":1909017127,"t4:flumolm>halmomar:special":2425097790,"t4:zimar>embolm:special":1819736602,"t4:halmoom>oldglop:fallback":1533575913,"t4:halmoom>oldglop:neglect":922613007,"t4:halmoom>oldglop:standard":2395878978,"t4:halmoom>brimorus:dark":130835609,"t4:halmoom>belomar:dark":286344905,"t4:nimbar>lumolm:special":2491465533,"t4:beloom>oldglop:neglect":140582612,"t4:beloom>shilorus:fallback":4234793310,"t4:beloom>shilorus:standard":2115916637,"t4:beloom>halmomar:special":2414647539,"t4:nimb>nimborus:warp":3788906601,"t4:zumboom>oldglop:fallback":993373106,"t4:zumboom>oldglop:neglect":4257073418,"t4:zumboom>oldglop:standard":2817890937,"t4:zumboom>brimorus:special":3250225905,"t4:zumboom>belomar:special":51581029,"t4:porboom>oldglop:neglect":2297445755,"t4:porboom>lomborus:fallback":452266912,"t4:porboom>lomborus:standard":3220289395,"t4:porboom>porborus:special":2200652222,"t4:nimbor>nimboom:special":3240324965,"t4:pumor>shiloom:special":596094246,"t4:pum>beloom:warp":1596897785,"t4:mubor>zimoom:special":3144640674,"t4:mubor>embolm:special":2613964211,"t4:brimoom>oldglop:neglect":1051122372,"t4:brimoom>brimorus:fallback":618260582,"t4:brimoom>brimorus:standard":3885915941,"t4:brimoom>emborus:special":542467564,"t4:brimoom>plubomar:special":2484741734,"t4:blimar>pomolm:special":2762130863,"t4:plubar>nimboom:special":463861212,"t4:plubar>brimorus:dark":2424483556,"t4:plubar>pomolm:special":2281514161,"t4:pomar>brimorus:dark":2771425504,"t4:pom>pomorus:warp":4151642083,"t4:porbard>bolbolm:special":2982512014,"t4:bolbolm>oldglop:neglect":447880590,"t4:bolbolm>bolbomar:fallback":4205221649,"t4:bolbolm>bolbomar:standard":1813206986,"t4:bolbolm>lomborus:special":124789694,"t4:bolbolm>porborus:special":2069660817,"t4:lumor>lumolm:special":2766689873,"t4:mubolm>oldglop:neglect":3065624323,"t4:emboom>oldglop:neglect":339095062,"t4:emboom>oldglop:special":3419227075,"t4:emboom>embomar:fallback":3138898393,"t4:emboom>embomar:standard":343863506,"t4:emboom>zimorus:special":456348804,"t4:whimolm>oldglop:neglect":3642131943,"t4:whimolm>brimorus:fallback":957916215,"t4:whimolm>brimorus:standard":835947372,"t4:zumbar>nimboom:special":1191520416,"t4:nimboom>oldglop:neglect":149602516,"t4:nimboom>brimorus:dark":718964236,"t4:marbar>lomboom:special":2504171320,"t4:halmolm>flumorus:special":3504176062,"t4:halmolm>pomorus:special":1220394572,"t4:halmolm>blimomar:special":674205166,"t4:halmolm>oldglop:neglect":391239690,"t4:halmolm>brimomar:special":704366301,"t4:halmolm>melomar:special":3700710219,"t4:halmolm>halmomar:fallback":952390368,"t4:halmolm>halmomar:standard":1812167347,"t4:lombar>lomboom:special":1480633554,"t4:bolbum>nimboom:special":3676586409,"t4:belor>shiloom:special":759729179,"t4:shiloom>oldglop:neglect":3286929354,"t4:shiloom>shilorus:fallback":111413524,"t4:shiloom>shilorus:standard":119398815,"t4:shiloom>halmomar:special":458535529,"t4:shiloom>porborus:special":1862559445,"t4:gelolm>oldglop:neglect":2576719235,"t4:gelolm>brimomar:special":226303482,"t4:gelolm>belomar:fallback":1316717107,"t4:gelolm>belomar:standard":2809125600,"t4:gelolm>embomar:dark":2343190428,"t4:flumaro>melorus:special":1882536471,"t4:flumaro>oldglop:neglect":1258827335,"t4:flumaro>brimorus:dark":125019569,"t4:flumaro>lomborus:fallback":1323045708,"t4:flumaro>lomborus:standard":3284664919,"t4:flumaro>plubomar:special":1616958791,"t4:halmor>halmoom:special":1745479884,"t4:halmor>shiloom:special":4151778833,"t4:marbolm>oldglop:neglect":3845824329,"t4:marbolm>brimomar:special":1829315076,"t4:marbolm>embomar:fallback":1219500232,"t4:marbolm>embomar:standard":1893793787,"t4:marbaro>oldglop:neglect":568248137,"t4:marbaro>bolbomar:special":2969389065,"t4:marbaro>brimomar:special":3910720004,"t4:marbaro>embomar:fallback":3206222024,"t4:marbaro>embomar:standard":3880515579,"t4:blimolm>blimorus:fallback":2589573873,"t4:blimolm>blimorus:standard":611859114,"t4:blimolm>oldglop:neglect":1725526984,"t4:blimolm>brimorus:dark":2767337520,"t4:blimolm>zimorus:special":2859779074,"t4:brimum>brimolm:special":3821901365,"t4:melolm>pomorus:special":2022629834,"t4:melolm>oldglop:neglect":1127253952,"t4:melolm>bolbomar:special":2091097868,"t4:melolm>melomar:fallback":2726986840,"t4:melolm>melomar:standard":3203683755,"t4:melolm>halmomar:special":1377785911,"t4:melolm>porborus:special":3617067655,"t4:nimbolm>oldglop:neglect":1865412352,"t4:nimbolm>nimborus:special":1164433588,"t4:nimbolm>lumomar:fallback":786126058,"t4:nimbolm>lumomar:standard":3114350545,"t4:nimbolm>zimorus:special":621875418,"t4:zimoom>oldglop:neglect":976520061,"t4:zimoom>emborus:fallback":681016342,"t4:zimoom>emborus:standard":3035029109,"t4:zimoom>zimorus:special":296924875,"t4:pomoom>gelorus:special":20748628,"t4:pomoom>oldglop:neglect":2933877082,"t4:pomoom>brimorus:fallback":3059052536,"t4:pomoom>brimorus:standard":2789713995,"t4:pomoom>plubomar:special":3795845116,"t4:zumbolm>bolborus:fallback":3664219488,"t4:zumbolm>bolborus:standard":229029171,"t4:zumbolm>oldglop:neglect":2711433914,"t4:zimolm>oldglop:neglect":3673981903,"t4:zimolm>emborus:fallback":2645395108,"t4:zimolm>emborus:standard":4104446991,"t4:zimolm>zimorus:special":1344823201,"t4:pluboom>oldglop:neglect":3259103819,"t4:pluboom>brimorus:dark":575705717,"t4:pluboom>plubomar:fallback":2432679782,"t4:pluboom>plubomar:standard":1405367845,"t4:lumoom>oldglop:neglect":1410219909,"t4:lumoom>brimorus:special":1616579138,"t4:lumoom>nimborus:fallback":1264325230,"t4:lumoom>nimborus:standard":4167894989,"t4:lumoom>belomar:special":2552659894,"t4:lumoom>zimorus:special":2999980019,"t4:nimbum>halmoom:special":2337191412,"t4:nimbum>lumolm:special":3566079870,"t4:lumum>pomolm:special":2126160093,"t4:volmoom>oldglop:fallback":1968830749,"t4:volmoom>oldglop:neglect":3974713363,"t4:volmoom>oldglop:standard":4210850894,"t4:volmoom>brimomar:special":245075018,"t4:volmoom>shilorus:special":3361294168,"t4:volmoom>melomar:special":1286350112,"t4:volmoom>zimorus:special":1682795253,"t4:brimolm>blimorus:special":2347668100,"t4:brimolm>oldglop:neglect":2906708526,"t4:brimolm>brimomar:fallback":4290216864,"t4:brimolm>brimomar:standard":2763272051,"t4:belolm>oldglop:neglect":3922946198,"t4:belolm>belomar:fallback":1012052840,"t4:belolm>belomar:standard":3216289179,"t4:shilard>shiloom:special":2022395724,"t4:volmar>halmoom:special":1317280429,"t4:belum>beloom:special":4278289712,"t4:zimum>zimoom:special":4027271988,"t4:zimum>embolm:special":3753219861,"t4:bolbaro>bolborus:fallback":4152167466,"t4:bolbaro>bolborus:standard":4281011217,"t4:bolbaro>oldglop:neglect":3029223460,"t4:bolbaro>embomar:special":370740128,"t4:morboom>gelorus:fallback":2305068211,"t4:morboom>gelorus:standard":3797476704,"t4:morboom>oldglop:neglect":3614704998,"t4:morboom>plubomar:special":124623688,"t4:lomboom>oldglop:neglect":351449841,"t4:lomboom>lomborus:fallback":773878170,"t4:lomboom>lomborus:standard":1933171041,"t4:lomboom>porborus:special":2838664672,"t4:melard>bolbolm:special":1277391013,"t4:belan>plubolm:special":96730642,"t4:belaro>oldglop:neglect":1167817455,"t4:belaro>belomar:fallback":617684463,"t4:belaro>belomar:standard":2094498852,"t4:morbolm>oldglop:fallback":3827981915,"t4:morbolm>oldglop:neglect":432911233,"t4:morbolm>oldglop:standard":2243727336,"t4:morbolm>embomar:special":1109319257,"t4:morbolm>porborus:special":2916295056,"t4:morbolm>zimorus:special":3375591567,"t4:lumolm>oldglop:neglect":3369159561,"t4:lumolm>nimborus:special":1543803479,"t4:lumolm>lumomar:fallback":1393595463,"t4:lumolm>lumomar:standard":2771672796,"t4:lumolm>zimorus:special":2918484983,"t4:plubolm>oldglop:neglect":1624171267,"t4:plubolm>belomar:special":470955176,"t4:plubolm>embomar:fallback":3997871110,"t4:plubolm>embomar:standard":3348861893,"t4:lumaro>lumorus:fallback":855442847,"t4:lumaro>lumorus:standard":2604366708,"t4:lumaro>blimorus:special":488346808,"t4:lumaro>blimomar:special":3463948062,"t4:lumaro>oldglop:neglect":1925805786,"t4:lumaro>halmomar:special":359769209,"t4:luloom>blimomar:special":308250611,"t4:luloom>oldglop:neglect":3069329621,"t4:luloom>brimorus:dark":2775660283,"t4:luloom>lulorus:fallback":199155755,"t4:luloom>lulorus:standard":721764312,"t4:luloom>halmomar:special":3227093900,"t4:belus>shilorus:warp":3608554297,"t4:embolm>oldglop:neglect":1784242092,"t4:embolm>emborus:fallback":3524839999,"t4:embolm>emborus:standard":3785294612,"t4:embolm>zimorus:special":3853171974,"t4:muban>zimoom:special":1512070392,"t4:muban>embolm:special":1023085281,"t4:embaro>oldglop:neglect":660206143,"t4:embaro>lomborus:special":3155118365,"t4:embaro>melomar:special":4186345484,"t4:embaro>halmomar:special":3674847062,"t4:embaro>zimorus:fallback":579131176,"t4:embaro>zimorus:standard":3049506395,"t4:embor>zimoom:special":3884949212,"t4:embor>embolm:special":3648069693,"t4:pumolm>oldglop:neglect":1928933373,"t4:pumolm>emborus:special":777338571,"t4:pumolm>belomar:dark":1388899671,"t4:pumolm>zimorus:fallback":473214486,"t4:pumolm>zimorus:standard":2827227253,"t4:porbolm>oldglop:neglect":2471498352,"t4:porbolm>lomborus:special":3249783064,"t4:porbolm>embomar:special":4186140444,"t4:porbolm>shilorus:special":3366776759,"t4:porbolm>halmomar:special":1916557095,"t4:porbolm>porborus:fallback":176264354,"t4:porbolm>porborus:standard":3145945865,"t4:bolban>plubolm:special":3043607706,"t4:blimaro>blimomar:special":2723048328,"t4:blimaro>oldglop:neglect":4091244256,"t4:blimaro>brimorus:fallback":1195459938,"t4:blimaro>brimorus:standard":2317119177,"t4:pumaro>oldglop:neglect":3019236495,"t4:pumaro>shilorus:fallback":3085297943,"t4:pumaro>shilorus:standard":774772812,"t4:lull>lulorus:warp":1676644526,"t4:ziman>zimoom:special":1437665121,"t4:marbum>plubolm:special":2372481531,"t4:embum>pomolm:special":2486210564,"t4:pomolm>oldglop:neglect":2538141675,"t4:pomolm>zimorus:fallback":3564464468,"t4:pomolm>zimorus:standard":1024443615,"t4:pomolm>plubomar:special":629498331,"t4:pomor>pomolm:special":23100135,"t4:morbor>pomolm:special":2736117799,"t4:melum>bolbolm:special":3011850039,"t4:mubol>belomar:special":2989660732,"t4:pomaro>pomorus:fallback":2067745329,"t4:pomaro>pomorus:standard":1854026218,"t4:pomaro>oldglop:neglect":2310312520,"t4:pomaro>brimorus:dark":2021107632,"t4:pomaro>plubomar:special":3989986954,"t4:mubaro>oldglop:neglect":1802878240,"t4:mubaro>brimorus:fallback":2935270562,"t4:mubaro>brimorus:standard":1609984777,"t4:mubaro>belomar:special":2527945015,"t4:nimbaro>oldglop:neglect":3206504394,"t4:nimbaro>bolbomar:special":410867262,"t4:nimbaro>nimborus:fallback":2396706993,"t4:nimbaro>nimborus:standard":2182987882,"t4:nimbaro>brimolm:special":1117445168,"t4:morbaro>gelorus:fallback":1810877108,"t4:morbaro>gelorus:standard":759325503,"t4:morbaro>oldglop:neglect":287951919,"t4:morbaro>plubomar:special":3213467023,"t4:plubum>plubolm:special":3280468431,"t4:marban>plubolm:special":1278410865,"t4:belol>shiloom:special":1776555216,"t4:zimaro>oldglop:neglect":1981475917,"t4:zimaro>nimborus:special":2141659963,"t4:zimaro>emborus:special":3850169659,"t4:zimaro>zimorus:fallback":723103750,"t4:zimaro>zimorus:standard":74094533,"t5:plub>pluborus:warp":1408589009,"t5:marboom>marborus:special":2356406754,"t5:marboom>zumborus:special":3084149350,"t5:whimoom>muborus:dark":276791225,"t5:muborus>mubogon:fallback":3439845741,"t5:muborus>mubogon:mode":2999818152,"t5:muborus>mubogon:neglect":3750675043,"t5:muborus>mubogon:standard":1451092542,"t5:zumboom>zumborus:special":281418664,"t5:pum>pumorus:warp":674786967,"t5:gelorus>mubogon:neglect":885019839,"t5:gelorus>gelogon:fallback":3950267744,"t5:gelorus>gelogon:mode":2651733417,"t5:gelorus>gelogon:standard":515077427,"t5:mubolm>mubogon:dark":3803270480,"t5:mubolm>muborus:fallback":2146886495,"t5:mubolm>muborus:standard":965129780,"t5:mubolm>belorus:special":2726846593,"t5:emboom>zumborus:dark":627483967,"t5:nimboom>mubogon:fallback":3874727175,"t5:nimboom>mubogon:standard":3120766876,"t5:marbolm>marborus:special":795380299,"t5:marbaro>marborus:special":1346997337,"t5:brimorus>phemorus:fallback":400148293,"t5:brimorus>phemorus:fusion":1145233527,"t5:brimorus>phemorus:standard":232078006,"t5:brimorus>mubogon:dark":3624320226,"t5:brimorus>mubogon:neglect":2749112276,"t5:pomoom>pluborus:dark":2654992947,"t5:pluboom>pluborus:dark":3177323916,"t5:emborus>phemorus:fallback":2686189418,"t5:emborus>phemorus:fusion":692232696,"t5:emborus>phemorus:standard":719446609,"t5:emborus>mubogon:neglect":2381308921,"t5:belolm>belorus:special":545248154,"t5:belomar>phemorus:fallback":4091340049,"t5:belomar>phemorus:fusion":3874456683,"t5:belomar>phemorus:standard":1699325386,"t5:belomar>mubogon:neglect":2287045680,"t5:plubolm>zumborus:special":4153294005,"t5:zumborus>phemorus:fallback":2601174741,"t5:zumborus>phemorus:fusion":2580576647,"t5:zumborus>phemorus:standard":947212966,"t5:zumborus>mubogon:neglect":685959492,"t5:pumaro>pumomar:special":1648012866,"t5:pomaro>pluborus:special":137018350,"t5:mubaro>zumborus:special":1716221204,"whiman>blimoom:special:blimoom":2035632782,"whiman>brimoom:special:brimoom":2991248116,"whiman>pluboom:special:pluboom":1935868678,"whiman>lumaro:fallback:lumaro":1045080135,"whiman>lumaro:standard:lumaro":2808708590,"whiman>luloom:special:luloom":4289436774,"whiman>blimaro:special:blimaro":276698612,"whiman>mubaro:neglect:mubaro":3409470941,"lumol>zumboom:neglect:zumboom":305272377,"lumol>blimolm:special:blimolm":3595607826,"lumol>lumaro:fallback:lumaro":2511482913,"lumol>lumaro:standard:lumaro":2713278892,"ziman>muboom:fallback:muboom":1122227790,"ziman>muboom:standard:muboom":678524919,"ziman>zumboom:neglect:zumboom":1021310424,"ziman>zimolm:special:zimolm":3001332287,"marbum>marboom:special:marboom":3899643979,"marbum>zumboom:neglect:zumboom":1972975584,"marbum>emboom:special:emboom":3033823527,"marbum>marbolm:special:marbolm":3301109267,"marbum>marbaro:fallback:marbaro":873151698,"marbum>marbaro:standard:marbaro":2432350475,"marbum>morbolm:special:morbolm":3693943443,"embum>zumboom:neglect:zumboom":2478279353,"embum>emboom:fallback:emboom":858160803,"embum>emboom:standard:emboom":4033767708,"embum>zumbolm:special:zumbolm":1842878318,"embum>morbolm:special:morbolm":3769938,"embum>embaro:special:embaro":463043744,"embum>pumolm:special:pumolm":1231261134,"embum>zimaro:special:zimaro":3298415662,"blimol>blimaro:fallback:blimaro":1151831029,"blimol>blimaro:standard:blimaro":1215257172,"blimol>mubaro:neglect:mubaro":2702093803,"pomor>zumboom:neglect:zumboom":785665628,"pomor>nimbolm:special:nimbolm":988953675,"pomor>pomoom:fallback:pomoom":1573804858,"pomor>pomoom:standard:pomoom":2465629391,"pomor>pluboom:special:pluboom":502749277,"pomor>pomaro:special:pomaro":1638477119,"morbor>zumboom:neglect:zumboom":4062288092,"morbor>flumaro:special:flumaro":4078863563,"morbor>pomoom:dark:pomoom":3530087884,"morbor>pluboom:special:pluboom":3916352221,"morbor>morbolm:fallback:morbolm":3587765218,"morbor>morbolm:standard:morbolm":2587098125,"morbor>pomaro:special:pomaro":3873291199,"melum>zumboom:neglect:zumboom":3554652319,"melum>melolm:fallback:melolm":2213412303,"melum>melolm:standard:melolm":1612720142,"melum>nimbolm:special:nimbolm":2709414628,"melum>morbolm:special:morbolm":2893911460,"melum>embaro:special:embaro":1828164722,"mubol>mubolm:fallback:mubolm":3286905993,"mubol>mubolm:standard:mubolm":2720598236,"mubol>gelolm:special:gelolm":1789739018,"mubol>belolm:special:belolm":2255045218,"mubol>belaro:special:belaro":2012371534,"mubol>mubaro:neglect:mubaro":1167340779,"plubum>marboom:fallback:marboom":219651872,"plubum>marboom:standard:marboom":675828367,"plubum>zumboom:neglect:zumboom":1866729580,"plubum>emboom:special:emboom":2178974995,"gela>gelar:special":872592538,"marban>zumboom:neglect:zumboom":3649529242,"marban>emboom:fallback:emboom":2929026698,"marban>emboom:standard:emboom":2033451661,"belol>zumboom:neglect:zumboom":1793485582,"belol>gelolm:special:gelolm":138748577,"belol>pumaro:fallback:pumaro":4144877228,"belol>pumaro:standard:pumaro":577050173,"flumol>flumolm:fallback:flumolm":2602180617,"flumol>flumolm:standard:flumolm":4019273242,"flumol>zumboom:neglect:zumboom":3034649005,"fluma>brimor:special":2960155441};
  function hashStr(s) {
    var h = 2166136261, i;
    s = String(s || "");
    if (Object.prototype.hasOwnProperty.call(HASH_PIN, s)) return HASH_PIN[s];
    for (i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function edgeKey(from, to, kind) {
    return String(from) + ">" + String(to) + ":" + String(kind);
  }

  function hasDistinctive(cond) {
    var i;
    if (!cond) return false;
    for (i = 0; i < DISTINCT_KEYS.length; i++) {
      if (cond[DISTINCT_KEYS[i]] != null && cond[DISTINCT_KEYS[i]] !== "") return true;
    }
    return false;
  }

  function incomingOf(id) {
    var out = [], from, list, i;
    if (!TREE || !TREE.branches) return out;
    for (from in TREE.branches) {
      if (!Object.prototype.hasOwnProperty.call(TREE.branches, from)) continue;
      list = TREE.branches[from] || [];
      for (i = 0; i < list.length; i++) {
        if (list[i].to === id) out.push({ from: from, branch: list[i] });
      }
    }
    return out;
  }

  function deriveSpeciesTier(id) {
    if (SPECIES_TIER_OVERRIDES[id] != null) return SPECIES_TIER_OVERRIDES[id];
    var rec = TREE && TREE.species && TREE.species[id];
    if (!rec) return 1;
    var stage = rec.stage;
    var inc = incomingOf(id);
    var i, k, hasStd = false, hasRecover = false, hasNeglect = false, onlySecret = true;
    for (i = 0; i < inc.length; i++) {
      k = inc[i].branch.kind;
      if (k === "standard" || k === "fallback") hasStd = true;
      if (k === "recover") hasRecover = true;
      if (k === "neglect") hasNeglect = true;
      if (k === "standard" || k === "fallback" || k === "recover" || k === "neglect") onlySecret = false;
    }
    if (!inc.length) onlySecret = false;
    if (stage === "Seedling I" || stage === "Seedling II" || stage === "Knight") return 1;
    if (stage === "Emperor+") return 5;
    if (stage === "Warden") return 2;
    if (stage === "Baron") {
      if (hasStd || hasRecover) return 1;
      if (inc.length && inc.every(function (x) { return x.branch.kind === "neglect"; })) return 1;
      return 2;
    }
    if (stage === "King") {
      if (onlySecret && inc.length) return 4;
      return 3;
    }
    if (stage === "Emperor") {
      if (!hasStd && inc.length && (onlySecret || !hasRecover)) {
        /* Standard-less emperors (warp / dark / special / fusion only, or neglect-only) are legendary. */
        if (!hasNeglect || onlySecret) return 5;
      }
      if (!hasStd) return 5;
      return 4;
    }
    return 1;
  }

  function pickT2Extra(key, cond) {
    if (hasDistinctive(cond)) return null; /* the existing single condition is the gate */
    var h = hashStr(key);
    if (h % 2 === 0) return { minUndamagedKills: 8 };
    return { minBond: 70 };
  }

  function pickT3Extra(key, destId) {
    if (EDGE_EXTRA_OVERRIDES[key]) return Object.assign({}, EDGE_EXTRA_OVERRIDES[key]);
    var h = hashStr(key + ":" + destId);
    return {
      mood: T3_MOODS[h % T3_MOODS.length],
      timeOfDay: T3_TOD[h % T3_TOD.length].slice()
    };
  }

  function pickT4Extra(key) {
    if (EDGE_EXTRA_OVERRIDES[key]) return Object.assign({}, EDGE_EXTRA_OVERRIDES[key]);
    var h = hashStr("t4:" + key);
    return {
      mood: T4_MOODS[h % T4_MOODS.length],
      minPeakJoy: 90,
      minHpRatio: 0.8,
      sessionWindow: "miracle"
    };
  }

  function pickT5Extra(key) {
    if (EDGE_EXTRA_OVERRIDES[key]) return Object.assign({}, EDGE_EXTRA_OVERRIDES[key]);
    var h = hashStr("t5:" + key);
    var slot = h % 5;
    if (slot === 0) return { minRefusedFood: 3, mood: "stubborn" };
    if (slot === 1) return { ignoredDuringEvent: true, mood: "lonely" };
    if (slot === 2) return { deliberateLoss: true, sessionWindow: "trial", mood: "wary" };
    if (slot === 3) return { minRefusedFood: 2, ignoredDuringEvent: true, mood: "stubborn" };
    return { minStarveCycles: 3, minIgnoredSeconds: 45, mood: "neglected" };
  }

  function extrasForEdge(from, branch, tier) {
    var key = edgeKey(from, branch.to, branch.kind);
    if (EDGE_EXTRA_OVERRIDES[key]) return Object.assign({}, EDGE_EXTRA_OVERRIDES[key]);
    if (tier <= 1) return null;
    if (tier === 2) return pickT2Extra(key, branch.conditions || {});
    if (tier === 3) return pickT3Extra(key, branch.to);
    if (tier === 4) return pickT4Extra(key);
    return pickT5Extra(key);
  }

  function buildTables() {
    speciesTier = {};
    edgeMap = {};
    if (!TREE || !TREE.species) return;
    var id, list, i, b, rec, destTier, edgeTier, extra, key;
    for (id in TREE.species) {
      if (!Object.prototype.hasOwnProperty.call(TREE.species, id)) continue;
      speciesTier[id] = deriveSpeciesTier(id);
    }
    for (id in TREE.branches) {
      if (!Object.prototype.hasOwnProperty.call(TREE.branches, id)) continue;
      list = TREE.branches[id] || [];
      for (i = 0; i < list.length; i++) {
        b = list[i];
        destTier = speciesTier[b.to] != null ? speciesTier[b.to] : deriveSpeciesTier(b.to);
        edgeTier = destTier;
        if (destTier === 1) edgeTier = 1;
        key = edgeKey(id, b.to, b.kind);
        extra = extrasForEdge(id, b, edgeTier);
        rec = {
          from: id,
          to: b.to,
          kind: b.kind,
          tier: edgeTier,
          extra: extra,
          existingGate: !!b.existingGate,
          destTier: destTier
        };
        edgeMap[key] = rec;
        if (condExtras && b.conditions && typeof b.conditions === "object") {
          condExtras.set(b.conditions, extra);
        }
      }
    }
  }

  function tierOf(id) {
    if (!id) return 1;
    if (speciesTier[id] != null) return speciesTier[id];
    if (TREE && TREE.species && TREE.species[id]) {
      speciesTier[id] = deriveSpeciesTier(id);
      return speciesTier[id];
    }
    return 1;
  }

  function edgeOf(from, to, kind) {
    if (from && typeof from === "object" && from.to) {
      kind = from.kind;
      to = from.to;
      from = arguments[1] || from.from || (from._from);
    }
    return edgeMap[edgeKey(from, to, kind)] || null;
  }

  function edgeTierOf(from, to, kind) {
    var rec = (typeof from === "object" && from && from.to)
      ? edgeMap[edgeKey(from.from || "", from.to, from.kind)]
      : edgeMap[edgeKey(from, to, kind)];
    if (rec) return rec.tier;
    if (to) return tierOf(to);
    return 1;
  }

  function extraOfBranch(branch, fromId) {
    if (!branch) return null;
    var key = edgeKey(fromId || branch.from || "", branch.to, branch.kind);
    var rec = edgeMap[key];
    if (rec) return rec.extra || null;
    if (branch.conditions && condExtras && condExtras.has(branch.conditions)) {
      return condExtras.get(branch.conditions);
    }
    return null;
  }



  function timeOfDay(statsOrRun, clock) {
    var now, hour, cycle, realP, cycleP, runTime;
    clock = clock || (statsOrRun && statsOrRun.clock) || null;
    /* Authority / rarity-sim pass deterministic clock inputs. Those win
     * over a client setClock override and over wall-clock Date.now(). */
    if (clock) {
      hour = clock.hour != null ? clock.hour : 12;
      if (clock.cycle != null) cycle = clock.cycle;
      else {
        runTime = 0;
        if (statsOrRun) {
          if (typeof statsOrRun.time === "number") runTime = statsOrRun.time;
          else if (typeof statsOrRun.runTime === "number") runTime = statsOrRun.runTime;
        }
        cycle = (runTime / CLOCK.DAY_SECONDS) % 1;
      }
    } else if (clockOverride) {
      hour = clockOverride.hour != null ? clockOverride.hour : 12;
      cycle = clockOverride.cycle != null ? clockOverride.cycle : 0.5;
    } else {
      now = new Date();
      hour = now.getHours() + now.getMinutes() / 60;
      runTime = 0;
      if (statsOrRun) {
        if (typeof statsOrRun.time === "number") runTime = statsOrRun.time;
        else if (typeof statsOrRun.runTime === "number") runTime = statsOrRun.runTime;
      }
      cycle = (runTime / CLOCK.DAY_SECONDS) % 1;
    }
    realP = periodOfHour(hour);
    /* 17z33: the clock's own period when it has one (seasonal days), else from the fraction; a run's time picks its season */
    cycleP = (clock && clock.period) ? clock.period : (runTime != null && CLOCK.periodAt && !(clock && clock.cycle != null) && !(typeof clockOverride !== "undefined" && clockOverride) ? CLOCK.periodAt(runTime) : periodOfCycle(cycle));
    return {
      hour: hour,
      cycle: cycle,
      real: realP,
      cyclePeriod: cycleP,
      periods: realP === cycleP ? [realP] : [realP, cycleP]
    };
  }

  function setClock(opt) {
    clockOverride = opt || null;
  }

  function windowOpen(stats, name) {
    if (!stats) return false;
    var w = stats.windows || {};
    var rec = w[name];
    if (!rec || !rec.open) return false;
    return true;
  }

  function moodOf(runOrStats) {
    if (!runOrStats) return "content";
    if (runOrStats.mood) return runOrStats.mood;
    return deriveMood(runOrStats);
  }

  function deriveMood(run) {
    var joy = run.happiness != null ? run.happiness : (run.joy || 0);
    var hpR = run.hpRatio != null ? run.hpRatio : (run.maxHp ? (run.hp / run.maxHp) : 1);
    var ignored = run.ignoredSeconds || 0;
    var refused = run.refusedFoodCycles || 0;
    var starve = run.starveCycles || 0;
    var undamaged = run.undamagedKills || 0;
    var peak = run.peakHappiness != null ? run.peakHappiness : joy;
    var close = run.proximityClose;
    if (run.desperation) return "desperate";
    if (joy >= 90 && close && peak >= 90) return "rapt";
    if (joy >= 85 && (run.foodEaten || run.meals || 0) >= 12 && close) return "devoted";
    if (joy >= 70 && undamaged >= 8) return "proud";
    if (joy >= 60 && hpR >= 0.7 && (run.kills || 0) > 4) return "fierce";
    if (joy >= 55 && close) return "focused";
    if (refused >= 1 && joy < 75 && starve >= 1) return "stubborn";
    if (refused >= 1 && joy < 80) return "sulky";
    if (ignored >= 30 || (run.ignoredDuringEvent && joy < 70)) return "lonely";
    if (starve >= 2 || (run.careMistakes || 0) >= 3) return "neglected";
    if (hpR < 0.35 && joy >= 50) return "wary";
    if (joy >= 90) return "joyful";
    if (joy >= 70) return "happy";
    if (joy >= 40) return "content";
    if (joy >= 20) return "unhappy";
    return "miserable";
  }

  function extrasMet(extra, stats) {
    if (!extra) return true;
    if (stats && stats.debugBypassRarity) return true;
    var mood, tod, need, ok, i;
    if (extra.mood || extra.moods) {
      mood = moodOf(stats);
      if (extra.mood && mood !== extra.mood) return false;
      if (extra.moods && extra.moods.indexOf(mood) < 0) return false;
    }
    if (extra.timeOfDay) {
      tod = timeOfDay(stats);
      need = Array.isArray(extra.timeOfDay) ? extra.timeOfDay : [extra.timeOfDay];
      ok = false;
      for (i = 0; i < need.length; i++) {
        if (tod.periods.indexOf(need[i]) >= 0) { ok = true; break; }
      }
      if (!ok) return false;
    }
    if (extra.minUndamagedKills && (stats.undamagedKills || 0) < extra.minUndamagedKills) return false;
    if (extra.minBond) {
      var bond = stats.bond != null ? stats.bond : (stats.happiness || stats.joy || 0);
      if (bond < extra.minBond) return false;
    }
    if (extra.minPeakJoy && (stats.peakHappiness != null ? stats.peakHappiness : (stats.happiness || 0)) < extra.minPeakJoy) return false;
    if (extra.sessionWindow && !windowOpen(stats, extra.sessionWindow)) return false;
    if (extra.minRefusedFood && (stats.refusedFoodCycles || 0) < extra.minRefusedFood) return false;
    if (extra.ignoredDuringEvent && !stats.ignoredDuringEvent) return false;
    if (extra.deliberateLoss && !stats.deliberateLoss) return false;
    if (extra.minStarveCycles && (stats.starveCycles || 0) < extra.minStarveCycles) return false;
    if (extra.minIgnoredSeconds && (stats.ignoredSeconds || 0) < extra.minIgnoredSeconds) return false;
    if (extra.minHpRatio != null && (stats.hpRatio || 0) < extra.minHpRatio) return false;
    function st(n, alt) {
      var ts = stats.trainStats || {};
      if (stats[n] != null) return stats[n];
      return ts[alt || n] || 0;
    }
    if (extra.minOffense && st("offense") < extra.minOffense) return false;
    if (extra.minIntelligence && st("intelligence") < extra.minIntelligence) return false;
    if (extra.minAgility && st("agility") < extra.minAgility) return false;
    if (extra.maxOffense != null && st("offense") > extra.maxOffense) return false;
    if (extra.maxIntelligence != null && st("intelligence") > extra.maxIntelligence) return false;
    if (extra.maxAgility != null && st("agility") > extra.maxAgility) return false;
    return true;
  }

  function conditionsMetWrapped(cond, stats) {
    if (origConditionsMet && !origConditionsMet(cond, stats)) return false;
    if (!origConditionsMet && !cond) return true;
    var extra = null;
    if (cond && cond.__rarityExtra) extra = cond.__rarityExtra;
    else if (cond && condExtras && condExtras.has(cond)) extra = condExtras.get(cond);
    return extrasMet(extra, stats);
  }

  function isSecretWrapped(branch, stats) {
    if (origIsSecret && origIsSecret(branch, stats)) return true;
    if (!branch) return false;
    var rec = edgeMap[edgeKey(branch.from || "", branch.to, branch.kind)];
    if (!rec && branch.to) rec = edgeMap[edgeKey("", branch.to, branch.kind)];
    /* Look up all edges with this to+kind if from is unknown. */
    if (!rec && branch.to) {
      var k;
      for (k in edgeMap) {
        if (edgeMap[k].to === branch.to && edgeMap[k].kind === branch.kind) {
          if (rec && rec.tier !== edgeMap[k].tier) continue;
          rec = edgeMap[k];
          if (branch.from && edgeMap[k].from === branch.from) break;
        }
      }
    }
    if (rec && rec.tier >= 4) {
      if (stats && stats.discoveries && isDiscoveredEdge(stats.discoveries, rec.from, rec.to, rec.kind)) return false;
      return true;
    }
    return false;
  }

  function conditionsForEvalWrapped(branch, stats) {
    var c = origConditionsForEval ? origConditionsForEval(branch, stats) : ((branch && branch.conditions) || branch || {});
    var extra = extraOfBranch(branch, branch && branch.from);
    if (!extra && branch && branch.conditions && condExtras && condExtras.has(branch.conditions)) {
      extra = condExtras.get(branch.conditions);
    }
    if (!extra) return c;
    if (c === (branch && branch.conditions)) {
      var c2 = {}, k;
      for (k in c) if (Object.prototype.hasOwnProperty.call(c, k)) c2[k] = c[k];
      c = c2;
    }
    c.__rarityExtra = extra;
    return c;
  }

  function emptyDiscoveries() {
    return { species: {}, edges: {} };
  }

  function normalizeDiscoveries(raw) {
    var d = raw || {};
    return {
      species: d.species && typeof d.species === "object" ? d.species : {},
      edges: d.edges && typeof d.edges === "object" ? d.edges : {}
    };
  }

  function isDiscoveredSpecies(disc, id) {
    return !!(disc && disc.species && disc.species[id]);
  }

  function isDiscoveredEdge(disc, from, to, kind) {
    return !!(disc && disc.edges && disc.edges[edgeKey(from, to, kind)]);
  }

  function noteDiscovery(saveObj, fromId, toId, branch) {
    if (!saveObj) return false;
    saveObj.discoveries = normalizeDiscoveries(saveObj.discoveries);
    var changed = false;
    var now = (branch && branch.at != null) ? branch.at : Date.now();
    var t = tierOf(toId);
    if (toId && !saveObj.discoveries.species[toId]) {
      saveObj.discoveries.species[toId] = { tier: t, at: now, from: fromId || "" };
      changed = true;
    }
    if (fromId && toId && branch && branch.kind) {
      var key = edgeKey(fromId, toId, branch.kind);
      if (!saveObj.discoveries.edges[key]) {
        saveObj.discoveries.edges[key] = { tier: edgeTierOf(fromId, toId, branch.kind), at: now };
        changed = true;
      }
    }
    return changed;
  }

  function resetRun(run) {
    if (!run) return run;
    var seed = (run.worldSeed || 1) >>> 0;
    run.ignoredSeconds = 0;
    run.ignoredDuringEvent = false;
    run.refusedFoodCycles = 0;
    run.refusedThisCycle = false;
    run.starveCycles = 0;
    run.deliberateLoss = false;
    run.undamagedKills = 0;
    run.undamagedStreak = 0;
    run.lastBudHitAt = -999;
    run.bond = run.happiness || 0;
    run.mood = deriveMood(run);
    run.proximityClose = true;
    run.windows = {
      miracle: { open: false, opened: false, at: 80 + (seed % 90), dur: MIRACLE_DURATION },
      trial: { open: false, opened: false, at: 155 + (seed % 70), dur: TRIAL_DURATION },
      omen: { open: false, opened: false, at: 200 + (seed % 80), dur: OMEN_DURATION }
    };
    run.omenSeen = false;
    run.miracleShimmer = 0;
    return run;
  }

  function scheduleWindows(run) {
    if (!run || !run.windows) return;
    var name, w, t = run.time || 0;
    for (name in run.windows) {
      if (!Object.prototype.hasOwnProperty.call(run.windows, name)) continue;
      w = run.windows[name];
      if (w.opened) {
        if (w.open && t >= w.at + w.dur) w.open = false;
        continue;
      }
      if (t >= w.at) {
        w.opened = true;
        w.open = true;
        w.openedAt = t;
      }
    }
    run.miracleShimmer = (run.windows.miracle && run.windows.miracle.open) ? 1 : 0;
  }

  function tick(run, dt, ctx) {
    if (!run) return;
    if (!run.windows) resetRun(run);
    ctx = ctx || {};
    var dist = ctx.dist != null ? ctx.dist : 0;
    var close = dist <= IGNORE_RADIUS;
    run.proximityClose = close;
    if (!close) run.ignoredSeconds = (run.ignoredSeconds || 0) + dt;
    scheduleWindows(run);
    if (run.windows.omen && run.windows.omen.open && !close) {
      run.ignoredDuringEvent = true;
    }
    if (!ctx.silentHunger) {
      if (run.fullness <= 0) {
        if (!run.starveLockMood) {
          run.starveLockMood = true;
          run.starveCycles = (run.starveCycles || 0) + 1;
        }
      } else if (run.fullness > 20) {
        if (run.starveLockMood && run.refusedThisCycle) {
          run.refusedFoodCycles = (run.refusedFoodCycles || 0) + 1;
          run.refusedThisCycle = false;
        }
        run.starveLockMood = false;
      }
    }
    var meals = run.foodEaten || 0;
    var joy = run.happiness || 0;
    var baseBond = joy * 0.75 + Math.min(30, meals * 1.2) + (close ? 8 : -Math.min(20, (run.ignoredSeconds || 0) * 0.15));
    run.bond = Math.max(0, Math.min(100, baseBond + (run.bondTrain || 0)));
    run.mood = deriveMood(run);
  }

  function shouldRefuseFeed(run) {
    if (!run) return false;
    if ((run.fullness || 0) <= 15) return false; /* never refuse when dying of hunger */
    var mood = deriveMood(run);
    if (mood !== "stubborn" && mood !== "sulky") {
      /* Deterministic stubborn window: after a completed starve cycle, next feeds while joy < 70. */
      if ((run.starveCycles || 0) >= 1 && (run.happiness || 0) < 70 && (run.fullness || 0) > 20) {
        mood = "stubborn";
        run.mood = "stubborn";
      } else {
        return false;
      }
    }
    if (mood === "stubborn" || mood === "sulky") {
      run.refusedThisCycle = true;
      run.mood = mood;
      return true;
    }
    return false;
  }

  function noteBudHit(run) {
    if (!run) return;
    run.lastBudHitAt = run.time || 0;
    run.undamagedStreak = 0;
  }

  function noteKill(run) {
    if (!run) return;
    var since = (run.time || 0) - (run.lastBudHitAt == null ? -999 : run.lastBudHitAt);
    if (since >= 6 || (run.undamagedStreak || 0) > 0 && since >= 0 && (run.lastBudHitAt == null || run.lastBudHitAt < 0)) {
      run.undamagedStreak = (run.undamagedStreak || 0) + 1;
      run.undamagedKills = (run.undamagedKills || 0) + 1;
    } else if (since >= 6) {
      run.undamagedStreak = (run.undamagedStreak || 0) + 1;
      run.undamagedKills = (run.undamagedKills || 0) + 1;
    } else if ((run.lastBudHitAt == null || run.lastBudHitAt < 0) ) {
      run.undamagedStreak = (run.undamagedStreak || 0) + 1;
      run.undamagedKills = (run.undamagedKills || 0) + 1;
    } else {
      run.undamagedStreak = 0;
    }
  }

  function noteFaintSignal(run) {
    if (!run) return;
    if (run.windows && run.windows.trial && run.windows.trial.open) {
      run.deliberateLoss = true;
    }
  }

  function onFarmCycle(evt) {
    evt = evt || {};
    var run = evt.run;
    if (!run) return;
    if (evt.ignored) {
      run.ignoredSeconds = (run.ignoredSeconds || 0) + (evt.seconds || 60);
      if (evt.event) run.ignoredDuringEvent = true;
    }
    if (evt.refusedFood) {
      run.refusedThisCycle = true;
      run.refusedFoodCycles = (run.refusedFoodCycles || 0) + 1;
    }
    if (evt.fed) run.refusedThisCycle = false;
    if (evt.careMistake) run.lastCareMistake = true;
    if (evt.hungryExit) run.hungryExits = (run.hungryExits || 0) + 1;
    run.mood = deriveMood(run);
  }

  function farmIntervalMinutes(cycleIndex) {
    var seq = FARM_CARE.intervalMinutes;
    if (cycleIndex < seq.length) return seq[cycleIndex];
    return seq[seq.length - 1] + FARM_CARE.intervalPlus * (cycleIndex - seq.length + 1);
  }

  function brawlMods(tier) {
    return BRAWL[tier] || BRAWL[1];
  }

  function brawlOdds(tierA, tierB) {
    var d = (BRAWL_EDGE[tierA] || 0) - (BRAWL_EDGE[tierB] || 0);
    var pA = 0.5 + d * 0.7;
    if (pA < 0.22) pA = 0.22;
    if (pA > 0.78) pA = 0.78;
    return { a: pA, b: 1 - pA, label: Math.round(pA * 100) + "–" + Math.round((1 - pA) * 100) };
  }

  function debugSatisfy(run, branch) {
    if (!run) return;
    var extra = extraOfBranch(branch, run.form);
    if (!extra) return;
    if (extra.mood) run.mood = extra.mood;
    if (extra.moods) run.mood = extra.moods[0];
    if (extra.minPeakJoy) {
      run.happiness = Math.max(run.happiness || 0, extra.minPeakJoy);
      run.peakHappiness = Math.max(run.peakHappiness || 0, extra.minPeakJoy);
    }
    if (extra.minBond) run.bond = Math.max(run.bond || 0, extra.minBond);
    if (extra.minUndamagedKills) run.undamagedKills = Math.max(run.undamagedKills || 0, extra.minUndamagedKills);
    if (extra.minRefusedFood) run.refusedFoodCycles = Math.max(run.refusedFoodCycles || 0, extra.minRefusedFood);
    if (extra.minStarveCycles) run.starveCycles = Math.max(run.starveCycles || 0, extra.minStarveCycles);
    if (extra.minIgnoredSeconds) run.ignoredSeconds = Math.max(run.ignoredSeconds || 0, extra.minIgnoredSeconds);
    if (extra.ignoredDuringEvent) run.ignoredDuringEvent = true;
    if (extra.deliberateLoss) run.deliberateLoss = true;
    if (extra.minHpRatio != null && run.maxHp) run.hp = Math.max(run.hp || 0, run.maxHp * extra.minHpRatio + 1);
    if (extra.timeOfDay) {
      var want = Array.isArray(extra.timeOfDay) ? extra.timeOfDay[0] : extra.timeOfDay;
      var hourMap = { dawn: 6, morning: 9, midday: 13, dusk: 18, night: 22 };
      var fracMap = { dawn: 0.05, morning: 0.25, midday: 0.5, dusk: 0.68, night: 0.88 };
      setClock({ hour: hourMap[want] || 18, cycle: fracMap[want] || 0.68 });
    }
    if (extra.sessionWindow && run.windows && run.windows[extra.sessionWindow]) {
      run.windows[extra.sessionWindow].opened = true;
      run.windows[extra.sessionWindow].open = true;
      run.windows[extra.sessionWindow].at = run.time || 0;
    }
    run.proximityClose = true;
    if (extra.mood) run.mood = extra.mood;
  }

  function attachStats(stats, run) {
    stats = stats || {};
    if (!run) return stats;
    stats.mood = run.mood || deriveMood(run);
    stats.bond = run.bond != null ? run.bond : (run.happiness || 0);
    stats.peakHappiness = run.peakHappiness;
    stats.undamagedKills = run.undamagedKills || 0;
    stats.refusedFoodCycles = run.refusedFoodCycles || 0;
    stats.ignoredSeconds = run.ignoredSeconds || 0;
    stats.ignoredDuringEvent = !!run.ignoredDuringEvent;
    stats.deliberateLoss = !!run.deliberateLoss;
    stats.starveCycles = run.starveCycles || 0;
    stats.windows = run.windows;
    stats.runTime = run.time || 0;
    stats.time = run.time || 0;
    if (run.clock) stats.clock = run.clock;
    stats.happiness = run.happiness;
    stats.joy = run.happiness;
    stats.hpRatio = run.maxHp ? run.hp / run.maxHp : 1;
    stats.foodEaten = run.foodEaten;
    stats.meals = run.foodEaten;
    stats.desperation = run.desperation;
    stats.proximityClose = run.proximityClose;
    stats.kills = run.kills;
    run.trainStats = run.trainStats || { offense: 0, intelligence: 0, agility: 0 };
    stats.trainStats = run.trainStats;
    stats.offense = run.trainStats.offense || 0;
    stats.intelligence = run.trainStats.intelligence || 0;
    stats.agility = run.trainStats.agility || 0;
    stats.bondTrain = run.bondTrain || 0;
    return stats;
  }

  function formatExtra(extra) {
    if (!extra) return "(none — existing gate only)";
    var bits = [], k;
    for (k in extra) {
      if (!Object.prototype.hasOwnProperty.call(extra, k)) continue;
      bits.push(k + "=" + (Array.isArray(extra[k]) ? extra[k].join("|") : JSON.stringify(extra[k])));
    }
    return bits.join(", ");
  }

  function renderDebug(el, run, stats, saveObj) {
    if (!el) return;
    if (!debugEnabled) {
      el.hidden = true;
      el.classList.remove("is-on");
      return;
    }
    el.hidden = false;
    el.classList.add("is-on");
    var form = run && run.form;
    var tod = timeOfDay(stats || run);
    var lines = [];
    lines.push("HIDDEN TIER DEBUG  (?debug=1&tiers=1 only — never shown to players)");
    if (run) {
      lines.push("Form: " + form + "  stage=" + ((TREE && TREE.species[form] && TREE.species[form].stage) || "?") + "  speciesTier=" + tierOf(form) + " (" + TIER_NAMES[tierOf(form)] + ")");
      lines.push("Mood: " + moodOf(run) + "   joy=" + Math.round(run.happiness || 0) + "  bond=" + Math.round(run.bond || 0) + "  peak=" + Math.round(run.peakHappiness || 0));
      lines.push("Time: real=" + tod.real + " (hour " + (Math.round(tod.hour * 10) / 10) + ")  cycle=" + tod.cyclePeriod + "  periods=" + tod.periods.join("+"));
      var w = run.windows || {};
      function wstat(n) {
        var x = w[n] || {};
        return n + "=" + (x.open ? "OPEN" : (x.opened ? "closed" : "pending@" + Math.round(x.at || 0) + "s"));
      }
      lines.push("Windows: " + wstat("miracle") + "  " + wstat("trial") + "  " + wstat("omen"));
      lines.push("Signals: ignored=" + Math.round(run.ignoredSeconds || 0) + "s  refusedCycles=" + (run.refusedFoodCycles || 0) + "  starveCycles=" + (run.starveCycles || 0) +
        "  undamagedKOs=" + (run.undamagedKills || 0) + "  ignoredEvent=" + !!run.ignoredDuringEvent + "  deliberateLoss=" + !!run.deliberateLoss);
    }
    if (saveObj && saveObj.discoveries) {
      var ds = Object.keys(saveObj.discoveries.species || {}).length;
      var de = Object.keys(saveObj.discoveries.edges || {}).length;
      lines.push("Discoveries (profile): " + ds + " species, " + de + " edges");
    }
    if (run && TREE && TREE.branches) {
      var list = TREE.branches[run.form] || [];
      var i, b, rec, met;
      lines.push("--- outgoing edges ---");
      for (i = 0; i < list.length; i++) {
        b = list[i];
        rec = edgeMap[edgeKey(run.form, b.to, b.kind)];
        met = origConditionsMet ? origConditionsMet(b.conditions || {}, stats || {}) : "?";
        var exOk = rec ? extrasMet(rec.extra, stats || run) : true;
        lines.push("  T" + (rec ? rec.tier : "?") + " " + b.kind + " → " + b.to +
          "  tree=" + (met ? "ok" : "no") + "  extra=" + (exOk ? "ok" : "no") +
          (rec && rec.extra ? " [" + formatExtra(rec.extra) + "]" : " [none]"));
      }
    }
    el.textContent = lines.join("\n");
  }

  function decorateSpecies() {
    var id, t;
    if (D.SPECIES) {
      for (id in D.SPECIES) {
        if (!Object.prototype.hasOwnProperty.call(D.SPECIES, id)) continue;
        t = tierOf(id);
        D.SPECIES[id].tier = t;
      }
    }
    if (TREE && TREE.species) {
      for (id in TREE.species) {
        if (!Object.prototype.hasOwnProperty.call(TREE.species, id)) continue;
        TREE.species[id].tier = speciesTier[id] || tierOf(id);
      }
    }
  }

  function install() {
    if (installed) return api;
    if (!TREE && D.EVO_TREE) TREE = D.EVO_TREE;
    if (!TREE) return api;
    buildTables();
    if (typeof TREE.conditionsMet === "function" && TREE.conditionsMet !== conditionsMetWrapped) {
      origConditionsMet = TREE.conditionsMet;
      TREE.conditionsMet = conditionsMetWrapped;
    } else if (!origConditionsMet) {
      origConditionsMet = TREE.conditionsMet;
    }
    if (D.conditionsForEval && D.conditionsForEval !== conditionsForEvalWrapped) {
      origConditionsForEval = D.conditionsForEval;
      D.conditionsForEval = conditionsForEvalWrapped;
    }
    if (D.isSecretBranch && D.isSecretBranch !== isSecretWrapped) {
      origIsSecret = D.isSecretBranch;
      D.isSecretBranch = isSecretWrapped;
    }
    decorateSpecies();
    installed = true;
    return api;
  }

  function counts() {
    var c = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, id, e, ec = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (id in speciesTier) if (Object.prototype.hasOwnProperty.call(speciesTier, id)) c[speciesTier[id]]++;
    for (e in edgeMap) if (Object.prototype.hasOwnProperty.call(edgeMap, e)) ec[edgeMap[e].tier]++;
    return { species: c, edges: ec };
  }

  function speciesList() {
    return Object.keys(speciesTier).sort().map(function (id) {
      var rec = TREE.species[id] || {};
      return { id: id, name: rec.name || id, stage: rec.stage || "", tier: speciesTier[id] };
    });
  }

  function edgeList() {
    return Object.keys(edgeMap).sort().map(function (k) { return edgeMap[k]; });
  }

  function startingRoots() {
    /* Babies plus species with no incoming edge (pre-existing orphan knights
       such as Beatbreak Volm / Halm, which have no UP seedling sprites). */
    var roots = [], id;
    if (!TREE) return roots;
    var hasIn = {};
    var from, list, i;
    for (from in TREE.branches) {
      list = TREE.branches[from] || [];
      for (i = 0; i < list.length; i++) hasIn[list[i].to] = true;
    }
    for (id in TREE.species) {
      if (!Object.prototype.hasOwnProperty.call(TREE.species, id)) continue;
      var st = TREE.species[id].stage;
      if (st === "Seedling I" || st === "Seedling II" || !hasIn[id]) roots.push(id);
    }
    return roots;
  }

  function reachableFromBabies() {
    if (!TREE) return { ok: false, missing: ["no tree"] };
    var roots = startingRoots();
    var seen = {}, q = roots.slice(), i, cur, list, j, missing = [];
    for (i = 0; i < roots.length; i++) seen[roots[i]] = true;
    while (q.length) {
      cur = q.shift();
      list = TREE.branches[cur] || [];
      for (j = 0; j < list.length; j++) {
        if (!seen[list[j].to] && TREE.species[list[j].to]) {
          seen[list[j].to] = true;
          q.push(list[j].to);
        }
      }
    }
    for (i in TREE.species) {
      if (!Object.prototype.hasOwnProperty.call(TREE.species, i)) continue;
      if (!seen[i]) missing.push(i);
    }
    return { ok: missing.length === 0, missing: missing, reached: Object.keys(seen).length, roots: roots };
  }

  function validate() {
    if (!installed) install();
    var errors = [];
    var id, k, rec, t;
    for (id in TREE.species) {
      if (!Object.prototype.hasOwnProperty.call(TREE.species, id)) continue;
      t = speciesTier[id];
      if (!(t >= 1 && t <= 5)) errors.push("species " + id + " missing tier");
    }
    for (k in edgeMap) {
      rec = edgeMap[k];
      if (!(rec.tier >= 1 && rec.tier <= 5)) errors.push("edge " + k + " missing tier");
    }
    /* Every tree branch has an edge record. */
    var from, list, i, key;
    var nBr = 0;
    for (from in TREE.branches) {
      list = TREE.branches[from] || [];
      for (i = 0; i < list.length; i++) {
        nBr++;
        key = edgeKey(from, list[i].to, list[i].kind);
        if (!edgeMap[key]) errors.push("no rarity record for " + key);
      }
    }
    var expect = {
      pluboom: 3, plub: 1, plubar: 1, plubi: 1, plubel: 1,
      nimb: 1, nimbor: 1, volmar: 1
    };
    for (id in expect) {
      if (tierOf(id) !== expect[id]) errors.push(id + " expected tier " + expect[id] + " got " + tierOf(id));
    }
    var mgStd = edgeMap["plubar>pluboom:standard"];
    var mgFb = edgeMap["plubar>pluboom:fallback"];
    if (!mgStd || mgStd.tier !== 3) errors.push("plubar→pluboom standard must be tier 3");
    if (!mgFb || mgFb.tier !== 3) errors.push("plubar→pluboom fallback must be tier 3 (no cheap skip)");
    if (!mgStd || !mgStd.extra || !mgStd.extra.mood || !mgStd.extra.timeOfDay) {
      errors.push("Pluboom standard must layer mood + time-of-day");
    }
    if (JSON.stringify(mgStd && mgStd.extra) !== JSON.stringify(mgFb && mgFb.extra)) {
      errors.push("Pluboom fallback extras must match standard");
    }
    var ag = edgeMap["plub>plubar:standard"];
    if (!ag || ag.tier !== 1) errors.push("plub→plubar standard must be tier 1");
    if (ag && ag.extra) errors.push("plub→plubar standard must have no rarity extras");
    /* Existing numeric gates untouched. */
    var gates = TREE.existingGatesPreserved || [];
    var g, found, cond, want, ck;
    for (i = 0; i < gates.length; i++) {
      g = gates[i];
      found = (TREE.branches[g.from] || []).find(function (b) { return b.to === g.to && b.kind === g.kind; });
      if (!found) { errors.push("existing gate missing " + g.from + ">" + g.to); continue; }
      cond = found.conditions || {};
      want = g.conditions || {};
      for (ck in want) {
        if (JSON.stringify(cond[ck]) !== JSON.stringify(want[ck])) {
          errors.push("existing gate numeric change " + g.from + ">" + g.to + " " + ck);
        }
      }
    }
    var reach = reachableFromBabies();
    if (!reach.ok) errors.push("unreachable species: " + reach.missing.join(", "));
    return {
      ok: errors.length === 0,
      errors: errors,
      counts: counts(),
      branches: nBr,
      species: Object.keys(speciesTier).length,
      reach: reach
    };
  }

  function dumpMarkdown() {
    if (!installed) install();
    var lines = [];
    var c = counts();
    lines.push("# Hidden 5-tier rarity (DEVELOPER ONLY)");
    lines.push("");
    lines.push("This file is a secret design table. **Never surface tiers, rarity labels, or this document in the player-facing game.** No in-game wiki, no hints, no HUD badges. The only runtime view is `?debug=1&tiers=1`.");
    lines.push("");
    lines.push("The layer lives in `js/rarity.js` and wraps `EVO_TREE.conditionsMet` at runtime. `js/evolution-tree.js` is not modified. Existing T1 numeric gates (Plub → Plubar, etc.) keep their original minLevel / minFood / minHappiness / minHpRatio values.");
    lines.push("");
    lines.push("## Tiers");
    lines.push("");
    lines.push("- **Tier 1 Common** — Base forms and first morphs (Plub → Plubar). Almost everyone sees them. No extra rarity conditions.");
    lines.push("- **Tier 2 Uncommon** — Second-stage or branching forms that need **one** real condition (friendship/bond threshold, undamaged KO streak, or an existing distinctive tree condition such as mostFood / item / attribute KOs). Missable, not brutal.");
    lines.push("- **Tier 3 Rare** — Combination of the tree's stat minimums **plus** a hidden mood **plus** a time-of-day trigger (real local clock **or** the in-game 180s day cycle). Pluboom lives here. The Plubar → Pluboom fallback uses the same extras, so it is not a cheap skip. Might take run 3 or run 30.");
    lines.push("- **Tier 4 Epic** — Single-run miracles: peak joy, a precise emotion (rapt / devoted), and a narrow `miracle` window that opens about once per session (~18s) and then closes for good.");
    lines.push("- **Tier 5 Legendary** — Roughly one-in-a-hundred, nearly anti-designed. Examples: refuse food for several starve/farm cycles; ignore the partner during a silent omen pulse; deliberately faint during a short `trial` window. Should feel like a rumor.");
    lines.push("");
    lines.push("Tiers 4–5 are slightly unfair on purpose: they test whether you were paying attention, not whether you were patient.");
    lines.push("");
    lines.push("## Counts");
    lines.push("");
    lines.push("| Tier | Species | Edges |");
    lines.push("| --- | ---: | ---: |");
    [1, 2, 3, 4, 5].forEach(function (t) {
      lines.push("| " + t + " " + TIER_NAMES[t] + " | " + c.species[t] + " | " + c.edges[t] + " |");
    });
    lines.push("");
    lines.push("## Mood and signals");
    lines.push("");
    lines.push("The player HUD still shows only the existing happiness strip (Joyful / Happy / Content / …). Hidden emotions (`fierce`, `proud`, `focused`, `rapt`, `devoted`, `stubborn`, `sulky`, `lonely`, `neglected`, `desperate`, `wary`) are derived from joy, proximity, undamaged streaks, refusals, starve cycles, and desperation. They appear only in the dev panel.");
    lines.push("");
    lines.push("Tracked signals (on the run object, persisted discoveries only on the profile):");
    lines.push("");
    lines.push("- `ignoredSeconds` — partner farther than 220px from the keeper");
    lines.push("- `ignoredDuringEvent` — ignored while the silent once-per-run omen pulse is open");
    lines.push("- `refusedFoodCycles` — meals eaten grudgingly while stubborn/sulky after a starve cycle (once per cycle). Since 17z33 a partner never refuses food; the grudging meal counts instead.");
    lines.push("- `deliberateLoss` — partner fainted while the short `trial` window was open");
    lines.push("- `undamagedKills` / `starveCycles` / `bond`");
    lines.push("");
    lines.push("Time of day matches if **either** the real local clock **or** the in-game cycle (180s/day: dawn, morning, midday, dusk, night) is in the required period.");
    lines.push("");
    lines.push("## Ranch hooks (pending ids 14–17)");
    lines.push("");
    lines.push("Slime Ranch care is still queued. Mood and signals are shaped so the ranch can plug in without retuning this table:");
    lines.push("");
    lines.push("- Interval schedule: **3, 6, 10** minutes, then **+4** minutes each later cycle (`D.rarity.farmIntervalMinutes(i)` / `D.FARM_CARE`).");
    lines.push("- Call `D.rarity.onFarmCycle({ run, ignored, refusedFood, fed, event, seconds })` from the intermission.");
    lines.push("- Pending: (14) ranch intermission, (15) item split, (16) dual input, (17) ranch interval schedule + battle countdown → overtime timer.");
    lines.push("");
    lines.push("## Brawl edge (later co-op)");
    lines.push("");
    lines.push("Every species has a `tier` field (`D.tierOf(id)`, also `D.SPECIES[id].tier`). `D.brawlMods(tier)` and `D.brawlOdds(tierA, tierB)` give a small HP / regen / extra-move edge. Example: tier 5 vs tier 1 lands near 72–28, not 99–1, so upsets stay possible. Odds UI and the brawl itself are not built in this pass.");
    lines.push("");
    lines.push("Reachability: every species must remain reachable from a Sprout or from a pre-existing root with no incoming edge (Beatbreak Volm and Halm have no UP seedling forms, so they are themselves starters). The rarity layer does not add or remove branches.");
    lines.push("");
    lines.push("Discovery tracking is stored on the profile via `js/storage.js` (`save.discoveries.species` / `save.discoveries.edges`). It is not shown in the game over screen or any bestiary.");
    lines.push("");
    lines.push("## Assignment rules");
    lines.push("");
    lines.push("1. Sprout / Squire / Knight → tier 1. Standard (or recover) first Barons, and neglect-only leftovers such as Volmar, → tier 1.");
    lines.push("2. Alternate Barons (special / dark / warden) and Warden forms → tier 2.");
    lines.push("3. Kings → tier 3, unless they are *only* reachable by warp / fusion / dark / mode, in which case they are tier 4.");
    lines.push("4. Emperors with a standard/fallback path → tier 4. Standard-less Emperors and every High Emperor → tier 5.");
    lines.push("5. Edge tier follows the destination (so fallback to Pluboom is also 3). T1 destinations never gain hidden extras.");
    lines.push("");
    lines.push("Hand overrides: Pluboom = 3 (fierce + dawn/dusk); Plubomar / Nimborus = 4; Pluborus, Phemorus, Muborus, Belorus, Mubogon, Morbazar Prime = 5; classic knights and first Barons stay 1.");
    lines.push("");
    lines.push("## Species table");
    lines.push("");
    lines.push("| Id | Name | Stage | Tier |");
    lines.push("| --- | --- | --- | ---: |");
    speciesList().forEach(function (s) {
      lines.push("| `" + s.id + "` | " + s.name + " | " + s.stage + " | " + s.tier + " |");
    });
    lines.push("");
    lines.push("## Full edge table");
    lines.push("");
    lines.push("| From | To | Kind | Tier | Hidden extras |");
    lines.push("| --- | --- | --- | ---: | --- |");
    edgeList().forEach(function (e) {
      lines.push("| `" + e.from + "` | `" + e.to + "` | " + e.kind + " | " + e.tier + " | " + formatExtra(e.extra) + " |");
    });
    lines.push("");
    return lines.join("\n");
  }

  var api = {
    TIER_NAMES: TIER_NAMES,
    BRAWL: BRAWL,
    FARM_CARE: FARM_CARE,
    DAY_SECONDS: DAY_SECONDS,
    install: install,
    tierOf: tierOf,
    edgeOf: edgeOf,
    edgeTierOf: edgeTierOf,
    extraOfBranch: extraOfBranch,
    extrasMet: extrasMet,
    moodOf: moodOf,
    deriveMood: deriveMood,
    timeOfDay: timeOfDay,
    setClock: setClock,
    windowOpen: windowOpen,
    resetRun: resetRun,
    tick: tick,
    shouldRefuseFeed: shouldRefuseFeed,
    noteBudHit: noteBudHit,
    noteKill: noteKill,
    noteFaintSignal: noteFaintSignal,
    onFarmCycle: onFarmCycle,
    farmIntervalMinutes: farmIntervalMinutes,
    brawlMods: brawlMods,
    brawlOdds: brawlOdds,
    debugSatisfy: debugSatisfy,
    attachStats: attachStats,
    noteDiscovery: noteDiscovery,
    normalizeDiscoveries: normalizeDiscoveries,
    emptyDiscoveries: emptyDiscoveries,
    isDiscoveredSpecies: isDiscoveredSpecies,
    isDiscoveredEdge: isDiscoveredEdge,
    renderDebug: renderDebug,
    setDebugEnabled: function (on) { debugEnabled = !!on; },
    isDebugEnabled: function () { return debugEnabled; },
    formatExtra: formatExtra,
    counts: counts,
    speciesList: speciesList,
    edgeList: edgeList,
    validate: validate,
    dumpMarkdown: dumpMarkdown,
    reachableFromBabies: reachableFromBabies
  };

  D.rarity = api;
  D.tierOf = tierOf;
  D.brawlMods = brawlMods;
  D.brawlOdds = brawlOdds;
  D.brawlEdge = function (tier) { return brawlMods(tier); };
  D.FARM_CARE = FARM_CARE;

  if (TREE) install();
  else if (!isNode && typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", function () {
      if (D.EVO_TREE) TREE = D.EVO_TREE;
      install();
    });
  }

  if (isNode) module.exports = api;
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
