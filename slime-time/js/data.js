/* Slime Time — game data.
 * Add species, evolutions, weapons, and enemies here.
 * See README.md for a walkthrough.
 */
(function (global) {
  "use strict";

  var CARE = {
    fullnessMax: 100,
    happinessMax: 100,
    startFullness: 72,
    startHappiness: 62,
    fullnessDecayPerSec: 0.2,  /* 17z33: was 0.55 (1.05 before that): feeding is at the ranch now, so a full belly lasts about eight minutes */
    lowFullnessThreshold: 22,
    lowFullnessHappinessDecay: 1.4,
    starveHappinessDecayPerSec: 3.2,
    starveHpPerSec: 2.0,
    feedFullness: 30,
    feedHappiness: 10,
    /* 17z33 (Isaac: "food needs to be at least 50% more rare, it's too readily available"): half as often from
     * everything (was 0.22 / 0.6 / 1: a boss no longer always drops food). Old Glop's 3 meat a visit is unchanged. */
    meatDropChance: 0.11,
    eliteMeatDropChance: 0.3,
    bossMeatDropChance: 0.5,
    toyDropChance: 0.045,
    worldFoodEvery: 7.5,
    toyHappiness: 20,
    killStreakWindow: 2.6,
    killStreakEvery: 5,
    killStreakHappiness: 5,
    heavyHitRatio: 0.16,
    heavyHitHappinessLoss: 4,      /* 17z33: was 8 and 1.2 a hit: every scratch drained it, so only food ever raised it */
    hitHappinessLoss: 0.35,
    /* 17z33: hunger and happiness, each its own thing.
     * Hunger is a need: under hungryAt a food bubble shows over the partner; at starveAt or below it's
     * starving: slower (starveSpeed), weaker (starveDamage), and unhappy (starveJoyPerSec).
     * Happiness is how you treat it: fights won together (kill streaks), bosses (bossJoy), level ups
     * (levelJoy), its favourite food (favJoy), a rest somewhere quiet (restJoyPerSec, up to restJoyCap,
     * no wild slimes within restQuiet px); it drops when it starves, faints (faintJoy), is hit hard.
     * A full partner (fullRefuse) won't eat more. */
    hungryAt: 35, starveAt: 10, starveSpeed: 0.8, starveDamage: 0.85, starveJoyPerSec: 0.8,
    /* 17z33 (Isaac): hunger and misery never hurt or kill; they wear the partner down a little at a time
     * instead, and bottom out. Hunger starts below hungryAt and is at its worst at an empty belly (hungerFloor);
     * misery starts below miseryAt happiness and is at its worst at 0 (miseryFloor). See carePenalty(). */
    hungerFloor: { speed: 0.8, damage: 0.85, rate: 0.92 },
    miseryAt: 40, miseryFloor: { speed: 0.9, damage: 0.9, rate: 0.88 },
    restJoyPerSec: 0.9, restJoyCap: 85, restQuiet: 320, restAfter: 2.5,
    bossJoy: 8, levelJoy: 3, faintJoy: -12, favJoy: 12, fullRefuse: 96,
    /* 17z33: a meal fills a set share of the belly: its favourite a third, ordinary food a quarter, food it
     * dislikes a sixth (and makes it a bit grumpy). You carry at most bagMax pieces of food. */
    fill: { fav: 33, normal: 25, dislike: 17 }, dislikeJoy: -3, bagMax: 10,
    desperationHpRatio: 0.25,
    desperationDamageOut: 1.55,
    desperationSpeed: 1.28,
    desperationFireRate: 1.4,
    desperationDamageIn: 1.45,
    desperationHappinessDrain: 5.5
  };


  /* Dec 1 (Isaac: "no more hologram... we're going to be the main slime"). You ARE the slime: your stick
   * moves it directly, and there is no projection walking about with a slime trailing after it.
   * Under the bonnet the "keeper" is still the thing your input moves (its position, its Base level and
   * status points, the camera): the slime is simply pinned to it and it is never drawn (sprites.js
   * drawKeeper, mission-sim.js _movePartner / _moveKeeper). CPU partners and the rival's slime are as before. */
  var DIRECT = { on: true };

  var KEEPER = {
    maxHp: 84,
    /* Nov 15: the keeper cannot be targeted or hurt. The partner is the
     * whole stake: solo, the run ends when it goes down. */
    invulnerable: true,
    speed: 150,
    radius: 11,
    iFrame: 0.6,
    magnet: 90,
    carryMax: 3
  };

  /* Pickup food. Enemies drop these in battle; they go to the bag and are fed at the ranch. */
  var FOOD = {
    /* 17z33: food fills first; only sweets (berries) are mostly about happiness. Its favourite (favouriteFood) adds CARE.favJoy */
    meat:  { id: "meat",  name: "Meat",  group: "meat",  fullness: 32, happiness: 2, color: "#e85a4a", dropWeight: 1.0, desc: "Filling. Feed it at the ranch" },
    fish:  { id: "fish",  name: "Fish",  group: "meat",  fullness: 24, happiness: 5, color: "#4ec8e0", dropWeight: 0.7, desc: "Fills it up a fair bit. Feed it at the ranch" },
    berry: { id: "berry", name: "Berry", group: "fruit", fullness: 8, happiness: 16, color: "#e060b0", dropWeight: 0.55, desc: "A sweet treat: more happiness than filling. Feed it at the ranch" },
    /* Garden vegetables: grown at the Slime Ranch, never dropped. 17z33: no healing any more; each one is the
     * only way to get its own lasting boost for the run (vegBoosts): `per` a meal, counted up to VEG_MAX meals
     * of that vegetable. The slow crops give more. */
    carrot:   { id: "carrot",   name: "Carrot",   group: "veg", fullness: 16, happiness: 4, color: "#f08a28", veg: true, stat: "speed",  per: 0.015, desc: "+1.5% partner speed for the run" },
    cucumber: { id: "cucumber", name: "Cucumber", group: "veg", fullness: 14, happiness: 5, color: "#5cb848", veg: true, stat: "rate",   per: 0.015, desc: "+1.5% attack rate for the run" },
    tomato:   { id: "tomato",   name: "Tomato",   group: "veg", fullness: 16, happiness: 6, color: "#e83a30", veg: true, stat: "damage", per: 0.02,  desc: "+2% damage for the run" },
    corn:     { id: "corn",     name: "Corn",     group: "veg", fullness: 22, happiness: 4, color: "#f4d040", veg: true, stat: "magnet", per: 0.04,  desc: "+4% pickup range for the run" },
    cabbage:  { id: "cabbage",  name: "Cabbage",  group: "veg", fullness: 24, happiness: 3, color: "#9ad860", veg: true, stat: "guard",  per: 0.025, desc: "+2.5% defence (takes less damage) for the run" },
    potato:   { id: "potato",   name: "Potato",   group: "veg", fullness: 30, happiness: 2, color: "#c8a060", veg: true, stat: "hp",     per: 0.03,  desc: "+3% max health for the run" },
    /* Rare foods (17z33): only pylon chests hold them (TERRAIN.spire.chests). They don't count toward the
     * bag's food limit, are fed at the ranch like any meal, and each does something special
     * (net/progression.js _rareEat). Taste doesn't matter to them. */
    sweet_nut:     { id: "sweet_nut",     name: "Sweet Nut",     group: "rare", rare: true, fullness: 10, happiness: 30, color: "#ffcf5a", desc: "A big happiness boost" },
    protein_steak: { id: "protein_steak", name: "Protein Steak", group: "rare", rare: true, fullness: 25, happiness: 4, color: "#ff6a5a", desc: "Its next training session counts double", trainMul: 2 },
    golden_meat:   { id: "golden_meat",   name: "Golden Meat",   group: "rare", rare: true, fullness: 100, happiness: 12, color: "#ffd84a", desc: "Fills it right up, and it loves it whatever its taste", fav: true },
    goo_seed:     { id: "goo_seed",     name: "Goo Seed",     group: "rare", rare: true, fullness: 8, happiness: 4, color: "#3ad8a8", desc: "A lasting boost to one random training stat", statUp: 14 },
    evo_fruit:     { id: "evo_fruit",     name: "Evo Fruit",     group: "rare", rare: true, fullness: 12, happiness: 6, color: "#c080ff", desc: "Its next morph may take a rare route", evoChance: 0.6 },
    moldy_meat:    { id: "moldy_meat",    name: "Moldy Meat",    group: "rare", rare: true, fullness: 15, happiness: -10, color: "#9ab060", desc: "3 care mistakes: a shortcut toward dark forms", mistakes: 3 }
  };

  /* the garden's lasting boosts (17z33): from how many of each vegetable it has eaten this run */
  var VEG_MAX = 10;
  function vegBoosts(counts) {
    var out = { speed: 0, rate: 0, damage: 0, magnet: 0, guard: 0, hp: 0, key: "" }, k, d, n;
    for (k in FOOD) {
      d = FOOD[k]; if (!d.veg || !d.stat) continue;
      n = Math.min(VEG_MAX, (counts && counts[k]) || 0);
      if (n) { out[d.stat] += d.per * n; out.key += k.charAt(0) + n; }
    }
    return out;
  }
  /* 17z33: the three speeds. The partner's run speed: + trackPer for each point of the track's Agility
   * training, up to trackMax. The keeper's: Sprint Boots from Old Glop's stall, + per a level, max levels. */
  var SPEEDS = { trackPer: 0.002, trackMax: 0.15, boots: { per: 0.06, max: 5 } };   /* 17z33: track was +0.5% a point up to +60%; now slow and small */
  /* 17z33 (Isaac): what each ranch station does, a little at a time ([per point of training, the most it can add]):
   *   the punching bag (Offense):     physical moves hit harder
   *   the chalkboard (Intelligence):  special moves hit harder
   *   the running track (Agility):    the partner runs faster (SPEEDS above)
   *   playing (Bond):                 a little more max health, a little luck (crits), and happiness drops slower
   * Training starts from nothing each run, so these build up over a long run, never all at once. */
  var TRAIN_FX = { phys: [0.002, 0.15], spec: [0.002, 0.15], bondHp: [0.0015, 0.10], bondCrit: [0.04, 3], bondCare: [0.003, 0.25] };
  var RARE_FOODS = Object.keys(FOOD).filter(function (k) { return FOOD[k].rare; });   /* pylon chest foods, in FOOD order */
  /* each slime's favourite food (17z33): meat, fish, berries or anything from the garden. It goes with
   * the form, so tastes can change when it morphs. */
  var FAV_KINDS = ["meat", "fish", "berry", "veg"];
  /* Pinned (Dec 1): these were once worked out from the letters of each id. The numbers are kept here so that
   * renaming an id can never change a hidden rule. An id with no entry falls back to the old sum. */
  var FAVE_PIN = {"meloom":"veg","melar":"berry","plub":"berry","plub2":"fish","bolbar":"berry","blimoom":"fish","melor":"meat","pumoom":"berry","embar":"fish","phemorus":"meat","melorus":"meat","porbar":"meat","emb":"berry","mubogon":"veg","pumorus":"veg","belar":"berry","bolbor":"veg","bolb":"berry","bolb2":"fish","pluborus":"fish","flumoom":"meat","plubi":"fish","lumorus":"berry","bolbin":"berry","zimin":"berry","pluba":"berry","marboom":"berry","morbi":"meat","volm":"meat","blimi":"berry","whimar":"fish","lumi":"veg","zim":"veg","melin":"meat","whimoom":"fish","bel":"meat","plubin":"veg","morbin":"berry","brimar":"berry","mubar":"veg","mubar2":"veg","muborus":"berry","pumomar":"berry","eggform_meloom":"berry","eggform_melar":"veg","eggform_plub":"veg","eggform_plub2":"meat","eggform_bolbar":"veg","eggform_blimoom":"meat","eggform_melor":"veg","eggform_pumoom":"fish","eggform_embar":"berry","eggform_phemorus":"fish","eggform_melorus":"veg","eggform_porbar":"veg","eggform_emb":"veg","eggform_mubogon":"berry","eggform_pumorus":"berry","eggform_belar":"fish","eggform_bolbor":"meat","eggform_bolb":"fish","eggform_bolb2":"berry","eggform_pluborus":"berry","eggform_flumoom":"veg","eggform_plubi":"berry","eggform_lumorus":"fish","eggform_bolbin":"veg","eggform_zimin":"fish","eggform_pluba":"fish","eggform_marboom":"fish","eggform_morbi":"fish","eggform_volm":"veg","eggform_blimi":"veg","eggform_whimar":"meat","eggform_lumi":"berry","eggform_zim":"meat","eggform_melin":"veg","eggform_whimoom":"berry","eggform_bel":"veg","eggform_plubin":"meat","eggform_morbin":"veg","eggform_brimar":"veg","eggform_mubar":"meat","eggform_mubar2":"berry","eggform_muborus":"fish","eggform_pumomar":"veg","eggform_eggform_plub":"meat","eggform_eggform_morbi":"berry","eggform_eggform_blimi":"meat","eggform_eggform_lumi":"fish","eggform_eggform_nimb":"meat","eggform_eggform_pomi":"berry","eggform_eggform_mubi":"meat","eggform_eggform_geli":"veg","eggform_eggform_bolbi":"veg","eggform_eggform_whimi":"fish","eggform_eggform_zimi":"meat","eggform_eggform_brimi":"meat","eggform_eggform_slumi":"veg","eggform_eggform_porbi":"berry","eggform_eggform_meli":"veg","eggform_eggform_lombi":"berry","eggform_eggform_beli":"fish","eggform_eggform_flumi":"veg","eggform_eggform_embi":"berry","eggform_eggform_pumi":"veg","eggform_eggform_marbi":"berry","eggform_eggform_luli":"veg","eggform_bolboom":"meat","eggform_embard":"berry","eggform_geloom":"berry","eggform_muboom":"berry","eggform_gelar":"fish","eggform_mub":"meat","eggform_flumolm":"meat","eggform_flumorus":"veg","eggform_zimar":"veg","eggform_blim":"veg","eggform_halmoom":"berry","eggform_halmoom2":"meat","eggform_morbar":"veg","eggform_morbard":"berry","eggform_flumar":"berry","eggform_gelor":"fish","eggform_nimbar":"veg","eggform_beloom":"veg","eggform_nimb":"fish","eggform_nimb2":"berry","eggform_pomorus":"fish","eggform_zumboom":"veg","eggform_lular":"berry","eggform_porboom":"meat","eggform_nimbor":"berry","eggform_pumor":"fish","eggform_pumor2":"berry","eggform_brim":"fish","eggform_pum":"veg","eggform_pum2":"veg","eggform_pum3":"veg","eggform_pum4":"berry","eggform_pum5":"meat","eggform_pumum":"meat","eggform_mubor":"meat","eggform_bela":"veg","eggform_brimoom":"fish","eggform_pomin":"berry","eggform_muba":"fish","eggform_halmar":"fish","eggform_blimar":"fish","eggform_zima":"berry","eggform_zima2":"fish","eggform_lum":"meat","eggform_plubar":"veg","eggform_pomar":"fish","eggform_blimor":"meat","eggform_brimor":"veg","eggform_pom":"fish","eggform_pom2":"meat","eggform_lulin":"fish","eggform_blima":"meat","eggform_porbard":"fish","eggform_porb":"fish","eggform_blimorus":"fish","eggform_bolborus":"meat","eggform_lumar":"meat","eggform_blimomar":"veg","eggform_bolbolm":"fish","eggform_blimum":"fish","eggform_gelum":"veg","eggform_marborus":"berry","eggform_lumor":"veg","eggform_zimor":"berry","eggform_gelorus":"fish","eggform_gelogon":"fish","eggform_mubolm":"berry","eggform_emboom":"fish","eggform_whimor":"meat","eggform_whimolm":"meat","eggform_oldglop":"berry","eggform_pomi":"fish","eggform_zumbar":"veg","eggform_lumin":"fish","eggform_mubus":"fish","eggform_nimboom":"veg","eggform_marbar":"berry","eggform_halmolm":"fish","eggform_zumbin":"veg","eggform_gell":"fish","eggform_lombar":"meat","eggform_whim":"meat","eggform_plubel":"fish","eggform_mubi":"fish","eggform_bolbum":"berry","eggform_belor":"meat","eggform_shiloom":"veg","eggform_gelolm":"meat","eggform_bolba":"berry","eggform_flumaro":"meat","eggform_flumor":"fish","eggform_geli":"berry","eggform_halmor":"berry","eggform_marbolm":"berry","eggform_marbaro":"meat","eggform_blimolm":"fish","eggform_luma":"meat","eggform_brimorus":"meat","eggform_brimorus2":"berry","eggform_bliman":"fish","eggform_brimum":"meat","eggform_melolm":"fish","eggform_bolbomar":"veg","eggform_morbeld":"meat","eggform_belorus":"meat","eggform_nimbolm":"fish","eggform_zimoom":"meat","eggform_pomoom":"veg","eggform_lulorus":"meat","eggform_zumbolm":"fish","eggform_zimolm":"meat","eggform_whimum":"berry","eggform_plubor":"veg","eggform_nimborus":"veg","eggform_nimborus2":"meat","eggform_pluboom":"berry","eggform_emborus":"veg","eggform_lumoom":"berry","eggform_brimomar":"meat","eggform_gelin":"fish","eggform_blimin":"veg","eggform_nimbum":"berry","eggform_lumum":"veg","eggform_volmoom":"meat","eggform_whimin":"veg","eggform_brimolm":"fish","eggform_bolber":"veg","eggform_belolm":"fish","eggform_shilard":"fish","eggform_volmar":"veg","eggform_pumin":"veg","eggform_bolbi":"meat","eggform_belum":"fish","eggform_zimum":"meat","eggform_bolbaro":"fish","eggform_zimus":"berry","eggform_whimi":"meat","eggform_belin":"veg","eggform_morboom":"veg","eggform_marb":"fish","eggform_lomboom":"berry","eggform_mell":"berry","eggform_melard":"berry","eggform_belan":"meat","eggform_belaro":"meat","eggform_lomborus":"veg","eggform_zimi":"veg","eggform_belomar":"meat","eggform_lombin":"meat","eggform_morbolm":"berry","eggform_lumolm":"meat","eggform_mubum":"meat","eggform_porbin":"meat","eggform_brimi":"fish","eggform_halm":"fish","eggform_plubolm":"berry","eggform_nimbi":"meat","eggform_zumborus":"meat","eggform_slumi":"berry","eggform_porbi":"veg","eggform_meli":"berry","eggform_lombi":"veg","eggform_lumaro":"veg","eggform_luloom":"meat","eggform_flumum":"berry","eggform_marbor":"fish","eggform_beli":"meat","eggform_belus":"berry","eggform_zumbor":"fish","eggform_embomar":"veg","eggform_flumi":"berry","eggform_flumin":"fish","eggform_shilorus":"meat","eggform_puma":"veg","eggform_zimer":"berry","eggform_embolm":"fish","eggform_muban":"berry","eggform_melomar":"berry","eggform_embaro":"berry","eggform_embor":"meat","eggform_pumolm":"berry","eggform_brima":"fish","eggform_porbolm":"veg","eggform_puman":"berry","eggform_pumol":"veg","eggform_lumomar":"meat","eggform_fluman":"berry","eggform_halmomar":"meat","eggform_flum":"fish","eggform_luman":"berry","eggform_gelan":"fish","eggform_bolban":"meat","eggform_zimo":"fish","eggform_marbin":"meat","eggform_blimaro":"fish","eggform_whiman":"berry","eggform_pumaro":"berry","eggform_zumb":"meat","eggform_lull":"fish","eggform_lumol":"berry","eggform_ziman":"veg","eggform_marbum":"fish","eggform_brimin":"veg","eggform_embum":"berry","eggform_pomolm":"berry","eggform_blimol":"berry","eggform_embi":"fish","eggform_mubin":"meat","eggform_nimbin":"veg","eggform_lumel":"veg","eggform_pomor":"fish","eggform_morbor":"veg","eggform_melum":"meat","eggform_embin":"berry","eggform_porborus":"meat","eggform_morb":"berry","eggform_morb2":"veg","eggform_zimorus":"fish","eggform_mubol":"meat","eggform_belel":"meat","eggform_plubomar":"fish","eggform_plubomar2":"berry","eggform_pomaro":"veg","eggform_mubaro":"veg","eggform_nimbaro":"fish","eggform_morbaro":"berry","eggform_plubum":"fish","eggform_gela":"veg","eggform_gela2":"berry","eggform_marban":"fish","eggform_bolbel":"meat","eggform_belol":"fish","eggform_pumi":"berry","eggform_marbi":"veg","eggform_luli":"berry","eggform_flumol":"berry","eggform_fluma":"berry","eggform_zimaro":"berry","bolboom":"veg","embard":"veg","geloom":"veg","muboom":"veg","gelar":"berry","mub":"veg","flumolm":"veg","flumorus":"berry","zimar":"meat","blim":"meat","halmoom":"veg","halmoom2":"veg","morbar":"berry","morbard":"fish","flumar":"veg","gelor":"meat","nimbar":"berry","beloom":"meat","nimb":"berry","nimb2":"fish","pomorus":"meat","zumboom":"berry","lular":"veg","porboom":"veg","nimbor":"fish","pumor":"berry","pumor2":"fish","brim":"berry","pum":"berry","pum2":"berry","pum3":"meat","pum4":"fish","pum5":"fish","pumum":"veg","mubor":"veg","bela":"berry","brimoom":"meat","pomin":"fish","muba":"berry","halmar":"meat","blimar":"berry","zima":"fish","zima2":"berry","lum":"fish","plubar":"meat","pomar":"meat","blimor":"fish","brimor":"meat","pom":"berry","pom2":"fish","lulin":"meat","blima":"veg","porbard":"meat","porb":"berry","blimorus":"berry","bolborus":"veg","lumar":"veg","blimomar":"berry","bolbolm":"berry","blimum":"meat","gelum":"berry","marborus":"veg","lumor":"berry","zimor":"fish","gelorus":"berry","gelogon":"meat","mubolm":"veg","emboom":"berry","whimor":"veg","whimolm":"veg","oldglop":"fish","pomi":"meat","zumbar":"meat","lumin":"berry","mubus":"berry","nimboom":"meat","marbar":"fish","halmolm":"berry","zumbin":"meat","gell":"berry","lombar":"veg","whim":"veg","plubel":"berry","mubi":"berry","bolbum":"fish","belor":"fish","shiloom":"berry","gelolm":"veg","bolba":"fish","flumaro":"veg","flumor":"meat","geli":"fish","halmor":"veg","marbolm":"fish","marbaro":"fish","blimolm":"meat","luma":"veg","brimorus":"veg","brimorus2":"veg","bliman":"berry","brimum":"veg","melolm":"meat","bolbomar":"meat","morbeld":"fish","belorus":"veg","nimbolm":"meat","zimoom":"fish","pomoom":"berry","lulorus":"fish","zumbolm":"berry","zimolm":"veg","whimum":"fish","plubor":"meat","nimborus":"berry","nimborus2":"fish","pluboom":"veg","emborus":"berry","lumoom":"fish","brimomar":"fish","gelin":"berry","blimin":"berry","nimbum":"veg","lumum":"meat","volmoom":"veg","whimin":"meat","brimolm":"berry","bolber":"berry","belolm":"berry","shilard":"meat","volmar":"meat","pumin":"berry","bolbi":"fish","belum":"meat","zimum":"fish","bolbaro":"meat","zimus":"veg","whimi":"veg","belin":"meat","morboom":"berry","marb":"meat","lomboom":"fish","mell":"fish","melard":"veg","belan":"fish","belaro":"veg","lomborus":"berry","zimi":"berry","belomar":"veg","lombin":"veg","morbolm":"fish","lumolm":"fish","mubum":"fish","porbin":"veg","brimi":"berry","halm":"berry","plubolm":"veg","nimbi":"veg","zumborus":"veg","slumi":"fish","porbi":"meat","meli":"fish","lombi":"meat","lumaro":"berry","luloom":"fish","flumum":"fish","marbor":"berry","beli":"veg","belus":"fish","zumbor":"meat","embomar":"meat","flumi":"fish","flumin":"meat","shilorus":"veg","puma":"meat","zimer":"veg","embolm":"meat","muban":"fish","melomar":"veg","embaro":"veg","embor":"fish","pumolm":"fish","brima":"berry","porbolm":"meat","puman":"veg","pumol":"berry","lumomar":"fish","fluman":"veg","halmomar":"fish","flum":"meat","luman":"fish","gelan":"meat","bolban":"fish","zimo":"meat","marbin":"veg","blimaro":"meat","whiman":"fish","pumaro":"veg","zumb":"fish","lull":"meat","lumol":"veg","ziman":"berry","marbum":"berry","brimin":"meat","embum":"veg","pomolm":"veg","blimol":"veg","embi":"meat","mubin":"fish","nimbin":"berry","lumel":"meat","pomor":"berry","morbor":"berry","melum":"fish","embin":"veg","porborus":"fish","morb":"veg","morb2":"berry","zimorus":"berry","mubol":"veg","belel":"veg","plubomar":"meat","plubomar2":"veg","pomaro":"meat","mubaro":"meat","nimbaro":"berry","morbaro":"veg","plubum":"berry","gela":"meat","gela2":"fish","marban":"meat","bolbel":"veg","belol":"meat","pumi":"fish","marbi":"meat","luli":"fish","flumol":"veg","fluma":"fish","zimaro":"fish"};
  var DIS_PIN = {"meloom":"fish","melar":"meat","plub":"meat","plub2":"veg","bolbar":"meat","blimoom":"veg","melor":"berry","pumoom":"meat","embar":"veg","phemorus":"berry","melorus":"berry","porbar":"berry","emb":"meat","mubogon":"fish","pumorus":"fish","belar":"meat","bolbor":"fish","bolb":"meat","bolb2":"veg","pluborus":"veg","flumoom":"berry","plubi":"veg","lumorus":"meat","bolbin":"meat","zimin":"meat","pluba":"meat","marboom":"meat","morbi":"berry","volm":"berry","blimi":"meat","whimar":"veg","lumi":"fish","zim":"fish","melin":"berry","whimoom":"veg","bel":"berry","plubin":"fish","morbin":"meat","brimar":"meat","mubar":"fish","mubar2":"fish","muborus":"meat","pumomar":"meat","eggform_meloom":"meat","eggform_melar":"fish","eggform_plub":"fish","eggform_plub2":"berry","eggform_bolbar":"fish","eggform_blimoom":"berry","eggform_melor":"fish","eggform_pumoom":"veg","eggform_embar":"meat","eggform_phemorus":"veg","eggform_melorus":"fish","eggform_porbar":"fish","eggform_emb":"fish","eggform_mubogon":"meat","eggform_pumorus":"meat","eggform_belar":"veg","eggform_bolbor":"berry","eggform_bolb":"veg","eggform_bolb2":"meat","eggform_pluborus":"meat","eggform_flumoom":"fish","eggform_plubi":"meat","eggform_lumorus":"veg","eggform_bolbin":"fish","eggform_zimin":"veg","eggform_pluba":"veg","eggform_marboom":"veg","eggform_morbi":"veg","eggform_volm":"fish","eggform_blimi":"fish","eggform_whimar":"berry","eggform_lumi":"meat","eggform_zim":"berry","eggform_melin":"fish","eggform_whimoom":"meat","eggform_bel":"fish","eggform_plubin":"berry","eggform_morbin":"fish","eggform_brimar":"fish","eggform_mubar":"berry","eggform_mubar2":"meat","eggform_muborus":"veg","eggform_pumomar":"fish","eggform_eggform_plub":"berry","eggform_eggform_morbi":"meat","eggform_eggform_blimi":"berry","eggform_eggform_lumi":"veg","eggform_eggform_nimb":"berry","eggform_eggform_pomi":"meat","eggform_eggform_mubi":"berry","eggform_eggform_geli":"fish","eggform_eggform_bolbi":"fish","eggform_eggform_whimi":"veg","eggform_eggform_zimi":"berry","eggform_eggform_brimi":"berry","eggform_eggform_slumi":"fish","eggform_eggform_porbi":"meat","eggform_eggform_meli":"fish","eggform_eggform_lombi":"meat","eggform_eggform_beli":"veg","eggform_eggform_flumi":"fish","eggform_eggform_embi":"meat","eggform_eggform_pumi":"fish","eggform_eggform_marbi":"meat","eggform_eggform_luli":"fish","eggform_bolboom":"berry","eggform_embard":"meat","eggform_geloom":"meat","eggform_muboom":"meat","eggform_gelar":"veg","eggform_mub":"berry","eggform_flumolm":"berry","eggform_flumorus":"fish","eggform_zimar":"fish","eggform_blim":"fish","eggform_halmoom":"meat","eggform_halmoom2":"berry","eggform_morbar":"fish","eggform_morbard":"meat","eggform_flumar":"meat","eggform_gelor":"veg","eggform_nimbar":"fish","eggform_beloom":"fish","eggform_nimb":"veg","eggform_nimb2":"meat","eggform_pomorus":"veg","eggform_zumboom":"fish","eggform_lular":"meat","eggform_porboom":"berry","eggform_nimbor":"meat","eggform_pumor":"veg","eggform_pumor2":"meat","eggform_brim":"veg","eggform_pum":"fish","eggform_pum2":"fish","eggform_pum3":"fish","eggform_pum4":"meat","eggform_pum5":"berry","eggform_pumum":"berry","eggform_mubor":"berry","eggform_bela":"fish","eggform_brimoom":"veg","eggform_pomin":"meat","eggform_muba":"veg","eggform_halmar":"veg","eggform_blimar":"veg","eggform_zima":"meat","eggform_zima2":"veg","eggform_lum":"berry","eggform_plubar":"fish","eggform_pomar":"veg","eggform_blimor":"berry","eggform_brimor":"fish","eggform_pom":"veg","eggform_pom2":"berry","eggform_lulin":"veg","eggform_blima":"berry","eggform_porbard":"veg","eggform_porb":"veg","eggform_blimorus":"veg","eggform_bolborus":"berry","eggform_lumar":"berry","eggform_blimomar":"fish","eggform_bolbolm":"veg","eggform_blimum":"veg","eggform_gelum":"fish","eggform_marborus":"meat","eggform_lumor":"fish","eggform_zimor":"meat","eggform_gelorus":"veg","eggform_gelogon":"veg","eggform_mubolm":"meat","eggform_emboom":"veg","eggform_whimor":"berry","eggform_whimolm":"berry","eggform_oldglop":"meat","eggform_pomi":"veg","eggform_zumbar":"fish","eggform_lumin":"veg","eggform_mubus":"veg","eggform_nimboom":"fish","eggform_marbar":"meat","eggform_halmolm":"veg","eggform_zumbin":"fish","eggform_gell":"veg","eggform_lombar":"berry","eggform_whim":"berry","eggform_plubel":"veg","eggform_mubi":"veg","eggform_bolbum":"meat","eggform_belor":"berry","eggform_shiloom":"fish","eggform_gelolm":"berry","eggform_bolba":"meat","eggform_flumaro":"berry","eggform_flumor":"veg","eggform_geli":"meat","eggform_halmor":"meat","eggform_marbolm":"meat","eggform_marbaro":"berry","eggform_blimolm":"veg","eggform_luma":"berry","eggform_brimorus":"berry","eggform_brimorus2":"meat","eggform_bliman":"veg","eggform_brimum":"berry","eggform_melolm":"veg","eggform_bolbomar":"fish","eggform_morbeld":"berry","eggform_belorus":"berry","eggform_nimbolm":"veg","eggform_zimoom":"berry","eggform_pomoom":"fish","eggform_lulorus":"berry","eggform_zumbolm":"veg","eggform_zimolm":"berry","eggform_whimum":"meat","eggform_plubor":"fish","eggform_nimborus":"fish","eggform_nimborus2":"berry","eggform_pluboom":"meat","eggform_emborus":"fish","eggform_lumoom":"meat","eggform_brimomar":"berry","eggform_gelin":"veg","eggform_blimin":"fish","eggform_nimbum":"meat","eggform_lumum":"fish","eggform_volmoom":"berry","eggform_whimin":"fish","eggform_brimolm":"veg","eggform_bolber":"fish","eggform_belolm":"veg","eggform_shilard":"veg","eggform_volmar":"fish","eggform_pumin":"fish","eggform_bolbi":"berry","eggform_belum":"veg","eggform_zimum":"berry","eggform_bolbaro":"veg","eggform_zimus":"meat","eggform_whimi":"berry","eggform_belin":"fish","eggform_morboom":"fish","eggform_marb":"veg","eggform_lomboom":"meat","eggform_mell":"meat","eggform_melard":"meat","eggform_belan":"berry","eggform_belaro":"berry","eggform_lomborus":"fish","eggform_zimi":"fish","eggform_belomar":"berry","eggform_lombin":"berry","eggform_morbolm":"meat","eggform_lumolm":"berry","eggform_mubum":"berry","eggform_porbin":"berry","eggform_brimi":"veg","eggform_halm":"veg","eggform_plubolm":"meat","eggform_nimbi":"berry","eggform_zumborus":"berry","eggform_slumi":"meat","eggform_porbi":"fish","eggform_meli":"meat","eggform_lombi":"fish","eggform_lumaro":"fish","eggform_luloom":"berry","eggform_flumum":"meat","eggform_marbor":"veg","eggform_beli":"berry","eggform_belus":"meat","eggform_zumbor":"veg","eggform_embomar":"fish","eggform_flumi":"meat","eggform_flumin":"veg","eggform_shilorus":"berry","eggform_puma":"fish","eggform_zimer":"meat","eggform_embolm":"veg","eggform_muban":"meat","eggform_melomar":"meat","eggform_embaro":"meat","eggform_embor":"berry","eggform_pumolm":"meat","eggform_brima":"veg","eggform_porbolm":"fish","eggform_puman":"meat","eggform_pumol":"fish","eggform_lumomar":"berry","eggform_fluman":"meat","eggform_halmomar":"berry","eggform_flum":"veg","eggform_luman":"meat","eggform_gelan":"veg","eggform_bolban":"berry","eggform_zimo":"veg","eggform_marbin":"berry","eggform_blimaro":"veg","eggform_whiman":"meat","eggform_pumaro":"meat","eggform_zumb":"berry","eggform_lull":"veg","eggform_lumol":"meat","eggform_ziman":"fish","eggform_marbum":"veg","eggform_brimin":"fish","eggform_embum":"meat","eggform_pomolm":"meat","eggform_blimol":"meat","eggform_embi":"veg","eggform_mubin":"berry","eggform_nimbin":"fish","eggform_lumel":"fish","eggform_pomor":"veg","eggform_morbor":"fish","eggform_melum":"berry","eggform_embin":"meat","eggform_porborus":"berry","eggform_morb":"meat","eggform_morb2":"fish","eggform_zimorus":"veg","eggform_mubol":"berry","eggform_belel":"berry","eggform_plubomar":"veg","eggform_plubomar2":"meat","eggform_pomaro":"fish","eggform_mubaro":"fish","eggform_nimbaro":"veg","eggform_morbaro":"meat","eggform_plubum":"veg","eggform_gela":"fish","eggform_gela2":"meat","eggform_marban":"veg","eggform_bolbel":"berry","eggform_belol":"veg","eggform_pumi":"meat","eggform_marbi":"fish","eggform_luli":"meat","eggform_flumol":"meat","eggform_fluma":"meat","eggform_zimaro":"meat","bolboom":"fish","embard":"fish","geloom":"fish","muboom":"fish","gelar":"meat","mub":"fish","flumolm":"fish","flumorus":"meat","zimar":"berry","blim":"berry","halmoom":"fish","halmoom2":"fish","morbar":"meat","morbard":"veg","flumar":"fish","gelor":"berry","nimbar":"meat","beloom":"berry","nimb":"meat","nimb2":"veg","pomorus":"berry","zumboom":"meat","lular":"fish","porboom":"fish","nimbor":"veg","pumor":"meat","pumor2":"veg","brim":"meat","pum":"meat","pum2":"meat","pum3":"berry","pum4":"veg","pum5":"veg","pumum":"fish","mubor":"fish","bela":"meat","brimoom":"berry","pomin":"veg","muba":"meat","halmar":"berry","blimar":"meat","zima":"veg","zima2":"meat","lum":"veg","plubar":"berry","pomar":"berry","blimor":"veg","brimor":"berry","pom":"meat","pom2":"veg","lulin":"berry","blima":"fish","porbard":"berry","porb":"meat","blimorus":"meat","bolborus":"fish","lumar":"fish","blimomar":"meat","bolbolm":"meat","blimum":"berry","gelum":"meat","marborus":"fish","lumor":"meat","zimor":"veg","gelorus":"meat","gelogon":"berry","mubolm":"fish","emboom":"meat","whimor":"fish","whimolm":"fish","oldglop":"veg","pomi":"berry","zumbar":"berry","lumin":"meat","mubus":"meat","nimboom":"berry","marbar":"veg","halmolm":"meat","zumbin":"berry","gell":"meat","lombar":"fish","whim":"fish","plubel":"meat","mubi":"meat","bolbum":"veg","belor":"veg","shiloom":"meat","gelolm":"fish","bolba":"veg","flumaro":"fish","flumor":"berry","geli":"veg","halmor":"fish","marbolm":"veg","marbaro":"veg","blimolm":"berry","luma":"fish","brimorus":"fish","brimorus2":"fish","bliman":"meat","brimum":"fish","melolm":"berry","bolbomar":"berry","morbeld":"veg","belorus":"fish","nimbolm":"berry","zimoom":"veg","pomoom":"meat","lulorus":"veg","zumbolm":"meat","zimolm":"fish","whimum":"veg","plubor":"berry","nimborus":"meat","nimborus2":"veg","pluboom":"fish","emborus":"meat","lumoom":"veg","brimomar":"veg","gelin":"meat","blimin":"meat","nimbum":"fish","lumum":"berry","volmoom":"fish","whimin":"berry","brimolm":"meat","bolber":"meat","belolm":"meat","shilard":"berry","volmar":"berry","pumin":"meat","bolbi":"veg","belum":"berry","zimum":"veg","bolbaro":"berry","zimus":"fish","whimi":"fish","belin":"berry","morboom":"meat","marb":"berry","lomboom":"veg","mell":"veg","melard":"fish","belan":"veg","belaro":"fish","lomborus":"meat","zimi":"meat","belomar":"fish","lombin":"fish","morbolm":"veg","lumolm":"veg","mubum":"veg","porbin":"fish","brimi":"meat","halm":"meat","plubolm":"fish","nimbi":"fish","zumborus":"fish","slumi":"veg","porbi":"berry","meli":"veg","lombi":"berry","lumaro":"meat","luloom":"veg","flumum":"veg","marbor":"meat","beli":"fish","belus":"veg","zumbor":"berry","embomar":"berry","flumi":"veg","flumin":"berry","shilorus":"fish","puma":"berry","zimer":"fish","embolm":"berry","muban":"veg","melomar":"fish","embaro":"fish","embor":"veg","pumolm":"veg","brima":"meat","porbolm":"berry","puman":"fish","pumol":"meat","lumomar":"veg","fluman":"fish","halmomar":"veg","flum":"berry","luman":"veg","gelan":"berry","bolban":"veg","zimo":"berry","marbin":"fish","blimaro":"berry","whiman":"veg","pumaro":"fish","zumb":"veg","lull":"berry","lumol":"fish","ziman":"meat","marbum":"meat","brimin":"berry","embum":"fish","pomolm":"fish","blimol":"fish","embi":"berry","mubin":"veg","nimbin":"meat","lumel":"berry","pomor":"meat","morbor":"meat","melum":"veg","embin":"fish","porborus":"veg","morb":"fish","morb2":"meat","zimorus":"meat","mubol":"fish","belel":"fish","plubomar":"berry","plubomar2":"fish","pomaro":"berry","mubaro":"berry","nimbaro":"meat","morbaro":"fish","plubum":"meat","gela":"berry","gela2":"veg","marban":"berry","bolbel":"fish","belol":"berry","pumi":"veg","marbi":"berry","luli":"veg","flumol":"fish","fluma":"veg","zimaro":"veg"};
  function favouriteFood(form) {
    var x = 0x811c9dc5, i, t = String(form || "");
    if (FAVE_PIN[t]) return FAVE_PIN[t];
    for (i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; }
    return FAV_KINDS[x % FAV_KINDS.length];
  }
  /* ...and a food it dislikes (17z33): never the same as its favourite */
  function dislikedFood(form) {
    var x = 0x9e3779b9, i, t = "dis:" + String(form || ""), f = favouriteFood(form), k;
    if (DIS_PIN[String(form || "")]) return DIS_PIN[String(form || "")];
    for (i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; }
    k = FAV_KINDS[x % FAV_KINDS.length];
    return k === f ? FAV_KINDS[(x + 1) % FAV_KINDS.length] : k;
  }
  function isDisliked(form, kind) { var f = dislikedFood(form), d = FOOD[kind]; if (d && d.rare) return false; return !!d && (f === kind || (f === "veg" && !!d.veg)); }
  function foodFill(form, kind) { var F = CARE.fill || {}; if (FOOD[kind] && FOOD[kind].rare) return FOOD[kind].fullness; return isFavourite(form, kind) ? (F.fav || 33) : (isDisliked(form, kind) ? (F.dislike || 17) : (F.normal || 25)); }
  function isFavourite(form, kind) { var f = favouriteFood(form), d = FOOD[kind]; if (d && d.rare) return !!d.fav; return !!d && (f === kind || (f === "veg" && !!d.veg)); }
  /* Crops. growSec is battle time (ranch visits and brawls do not count),
   * so quick crops are ready by the next visit and slow ones take several.
   * Seeds drop from enemies by seedWeight; rarer seeds grow slower. */
  var CROPS = {
    carrot:   { id: "carrot",   name: "Carrot",   seed: "seed_carrot",   growSec: 150, yield: [2, 3], seedWeight: 1.0 },
    cucumber: { id: "cucumber", name: "Cucumber", seed: "seed_cucumber", growSec: 240, yield: [2, 3], seedWeight: 0.85 },
    tomato:   { id: "tomato",   name: "Tomato",   seed: "seed_tomato",   growSec: 330, yield: [2, 4], seedWeight: 0.7 },
    corn:     { id: "corn",     name: "Corn",     seed: "seed_corn",     growSec: 420, yield: [2, 3], seedWeight: 0.55 },
    cabbage:  { id: "cabbage",  name: "Cabbage",  seed: "seed_cabbage",  growSec: 540, yield: [1, 2], seedWeight: 0.45 },
    potato:   { id: "potato",   name: "Potato",   seed: "seed_potato",   growSec: 720, yield: [3, 5], seedWeight: 0.35 }
  };
  var SEED_DROP = { chance: 0.06, eliteChance: 0.25, bossChance: 1 };
  var CROP_ORDER = ["carrot", "cucumber", "tomato", "corn", "cabbage", "potato"];
  function seedId(crop) { return "seed_" + crop; }
  function cropOfSeed(id) { return (id && id.indexOf("seed_") === 0) ? id.slice(5) : null; }
  function isSeed(id) { var c = cropOfSeed(id); return !!(c && CROPS[c]); }
  function rollSeedKind(r) {
    var total = 0, i;
    for (i = 0; i < CROP_ORDER.length; i++) total += CROPS[CROP_ORDER[i]].seedWeight;
    var t = r * total;
    for (i = 0; i < CROP_ORDER.length; i++) {
      t -= CROPS[CROP_ORDER[i]].seedWeight;
      if (t <= 0) return seedId(CROP_ORDER[i]);
    }
    return seedId("carrot");
  }
  /* Garden plots in farm-yard coordinates, from FARM_CFG.garden. */
  function gardenPlots(cfg) {
    var g = (cfg && cfg.garden) || { x: 470, y: 540, cols: 3, rows: 2, plotW: 96, plotH: 58, gapX: 22, gapY: 20, radius: 46 };
    var out = [], r, c;
    for (r = 0; r < g.rows; r++) {
      for (c = 0; c < g.cols; c++) {
        var x = g.x + c * (g.plotW + g.gapX), y = g.y + r * (g.plotH + g.gapY);
        out.push({ i: out.length, x: x, y: y, w: g.plotW, h: g.plotH, cx: x + g.plotW / 2, cy: y + g.plotH / 2, radius: g.radius || 46 });
      }
    }
    return out;
  }
  function cropStage(plot, now) {
    if (!plot || !plot.crop) return -1;
    var span = Math.max(1, (plot.readyAt || 0) - (plot.plantedAt || 0));
    var f = ((now || 0) - (plot.plantedAt || 0)) / span;
    if (f >= 1) return 2;
    return f < 0.35 ? 0 : 1;
  }

  /* A diet is balanced when meat/fish and vegetables are both at least
   * `minShare` of the meals that count (after `minMeals`). */
  var DIET = { minMeals: 4, minShare: 0.3, joyBonus: 0.5 };
  function dietOf(counts) {
    counts = counts || {};
    var meat = 0, veg = 0, fruit = 0, k, g;
    for (k in counts) {
      if (!Object.prototype.hasOwnProperty.call(counts, k) || !FOOD[k] || FOOD[k].rare) continue;
      g = FOOD[k].group;
      if (g === "meat") meat += counts[k];
      else if (g === "veg") veg += counts[k];
      else fruit += counts[k];
    }
    var total = meat + veg + fruit;
    var mostVeg = null, best = 0, tie = false;
    for (k in counts) {
      if (!Object.prototype.hasOwnProperty.call(counts, k) || !FOOD[k] || !FOOD[k].veg) continue;
      if (counts[k] > best) { best = counts[k]; mostVeg = k; tie = false; }
      else if (counts[k] === best && best > 0) tie = true;
    }
    var balanced = total >= DIET.minMeals && meat / Math.max(1, total) >= DIET.minShare && veg / Math.max(1, total) >= DIET.minShare;
    return { meat: meat, veg: veg, fruit: fruit, total: total, vegRatio: total ? veg / total : 0, mostVeg: tie ? null : mostVeg, balanced: balanced };
  }

  /* Battle food drops go straight into the bag (no cap) and can only be
   * fed to the partner at the Slime Ranch. Picks meat / fish / berry by
   * FOOD[].dropWeight. `r` is a 0..1 roll. */
  function rollFoodKind(r) {
    var ids = ["meat", "fish", "berry"], total = 0, i; /* vegetables are grown, not dropped */
    for (i = 0; i < ids.length; i++) total += FOOD[ids[i]].dropWeight || 0;
    var t = r * total;
    for (i = 0; i < ids.length; i++) {
      t -= FOOD[ids[i]].dropWeight || 0;
      if (t <= 0) return ids[i];
    }
    return "meat";
  }

  /* Lava: nobody can walk on it. A partner right at its edge is scorched
   * (never below 1 HP, so the lava alone cannot end a run). Enemies are not
   * burned, so luring a horde into lava earns nothing. */
  var LAVA = { edge: 14, every: 0.5, damage: 0.03, minDamage: 2 };
  /* Herds (from 20 Nov every one comes out of a nest, data.js NESTS): they mill
   * around until a keeper or partner comes within `aggro` of any of them (or
   * one is hit), then the whole herd charges. Left `forgetAt` px behind, a herd
   * goes back into its nest (it is not killed). */
  var PACKS = { aggro: 185, wander: 70, idleSpeed: 0.3, forgetAt: 2600 };

  /* Warp burst: a meter that creeps up by itself and fills faster from
   * damage dealt. Full, R flashes the partner into the standard next form
   * of its line for a few seconds: its strongest moves at a furious rate,
   * heavy criticals, darting from enemy to enemy. Then it is itself again.
   * Only ever the well-known standard form, so nothing about the secret
   * routes is given away. */
  var BURST = {
    time: 6,            /* seconds it lasts */
    passive: 0.55,      /* meter per second just for being in the fight (full in about 3 minutes alone) */
    perDamage: 3.2,     /* meter for dealing one enemy's whole health in damage */
    bossMul: 5,         /* damage to bosses and Emperors counts this much more */
    cooldownMul: 0.3,   /* moves come this much sooner */
    damageMul: 1.35,
    critBonus: 35,      /* added to crit chance, in % */
    speedMul: 1.7,
    guard: 0.5,         /* damage taken while it lasts */
    seek: 330,          /* how far it will dash for its next target */
    /* Three styles (moves.js burstStyleOf picks one per form). Anything
     * set here replaces the number above for that style. */
    styles: {
      striker:   { label: "Striker", cooldownMul: 0.22, damageMul: 1.3, critBonus: 55, speedMul: 1.9, guard: 0.6 },
      bombarder: { label: "Bombarder", cooldownMul: 0.24, damageMul: 1.5, critBonus: 15, speedMul: 1, guard: 0.5, explode: 52 },
      guardian:  { label: "Guardian", cooldownMul: 0.5, damageMul: 1.2, critBonus: 10, speedMul: 1.15, guard: 0.25,
                   pulseEvery: 0.4, pulseRadius: 125, pulseDamage: 0.6, pulseKnock: 190 }
    }
  };

  /* Shinies: every morph (and, since 17z33, the hatch) has this chance of turning
   * the partner shiny. Once shiny it stays shiny through every later form.
   * The colours are worked out per slime in sprites.js (shinyCanvas). */
  /* 17z33: hatching can come out shiny too (same chance). A shiny is stronger in everything (damage,
   * health, speed, attack rate): evoBoost when it turned shiny morphing, hatchBoost when it hatched shiny. */
  var SHINY = { chance: 0.001, evoBoost: 0.025, hatchBoost: 0.05, guardSec: 3.2 };   /* guardSec: the shiny moment, nothing can hurt you */

  /* Regional slimes: each biome is home to certain kinds (biomes.js
   * homeOf). This share of ordinary spawns, Seedling swarms and idle packs is
   * swapped for a native of the biome the keeper is standing in, of the same
   * stage. The rest wander in from anywhere. */
  var REGION = { share: 0.7 };
  /* 17z33 (Isaac): every slime fights every other biome's (js/net/feud-sim.js).
   *   notice   how near another side's slime has to be for a fight to start; leash: how far it will chase one
   *   scan     how often (s) it looks round      cell: the size of the lookup grid
   *   focus    a keeper or partner within this comes first, as before
   *   dmgMul   they bite each other at this share of what they'd do to you, so a fight lasts
   *   vet      the winner of a kill heals `heal` of its health and, up to `max` kills, gets `hp` more health
   *            and `dmg` more bite each time */
  var FEUD = { notice: 300, leash: 480, scan: 0.5, cell: 320, focus: 210, dmgMul: 0.6, vet: { heal: 0.3, hp: 0.12, dmg: 0.06, max: 4 } };
  /* The caught ally: a helper, not a second partner.
   *   It throws one attack every `attackEvery` seconds at `damageMul`.
   *   It earns `xpShare` of the XP of everything defeated, levels up, and
   *   morphs along its standard line only at the levels in `evolveAt`
   *   (by the stage it is leaving). No branches: it is a wild slime.
   *   Its real worth is its passive, by element. Merge morphing with it
   *   (when it is the other half of a pair with your partner) absorbs it:
   *   the partner keeps the passive for the rest of the run and the ally
   *   slot is free again. `stackMax` of the same passive can be kept. */
  var ALLY = {
    attackEvery: 7, damageMul: 0.6, xpShare: 0.5, xpBase: 14, xpPower: 1.6, hpPerLevel: 0.05,
    evolveAt: { "Seedling I": 3, "Seedling II": 6, Knight: 12, Baron: 20, Warden: 20, King: 30 },
    stackMax: 2,
    passives: {
      fire:    { label: "+8% attack", damage: 1.08 },
      ice:     { label: "attacks 7% sooner", cooldown: 0.93 },
      water:   { label: "heals 0.4% health a second", regen: 0.004 },
      nature:  { label: "+12% max health", maxHp: 1.12 },
      wind:    { label: "+10% partner speed", budSpeed: 1.10 },
      machine: { label: "takes 8% less damage", guard: 0.92 },
      beast:   { label: "+6% critical chance", crit: 6 },
      slime:   { label: "+25% pickup range", magnet: 1.25 },
      dark:    { label: "warp burst charges 20% faster", burst: 1.2 },
      holy:    { label: "+5% lucky dodge", dodge: 5 }
    }
  };

  /* Lords: one huge native boss deep inside each stretch of a biome
   * (world.js lairs: one candidate per `cell` x `cell` tiles, kept only if
   * the country around it is all one biome). It stands at its ring of
   * stones and ignores everyone until they come within `aggro`. It is a
   * Baron in Year 1, a King in Year 2 and an Emperor from Year 3, and
   * tougher every year. Beaten, it is gone for the run. */
  var LORD = { spawnAt: 1500, aggro: 230, wander: 36, hpMul: 2.6, hpPerYear: 0.6, dmgMul: 1.35, dmgPerYear: 0.2, size: 1.5,
    stages: ["Grown (Baron)", "Full (King)", "King (Emperor)"], xpOrbs: 10, xpMul: 2, bits: 60, forgetAt: 2600 };

  /* A job level-up buys a breather: the skill tree opens in the middle of
   * the screen for `time` seconds. For that long the partner cannot be
   * hurt, and (in a solo run) every enemy stands still. Points not spent
   * are kept. */
  /* Job level-up: while the skill window is open nothing can hurt the partner and, in a solo run,
   * every enemy stands still. No countdown: it ends when the window closes or the point is spent
   * (`time` is only a backstop in case a window never closes). Online the others cannot be made
   * to wait, so the levelling partner alone is safe, for `coopTime` seconds at most. */
  /* time: solo (the world waits). coopTime: online, where the world goes on (17z33, Isaac: 20 -> 40 s, and you sit in a
   * shield: the pair stays put, can't be hurt and doesn't attack, until you pick or close the window) */
  var LEVEL_PAUSE = { time: 600, coopTime: 40 };
  /* Level-up cards: each skill point comes with `count` random skills to
   * choose from (weights: a move not yet learned, one already known, a
   * mastery). New skills are learned only from a card; the point can go
   * into anything already known instead, which also uses up the offer. */
  /* Terrain (world.js, terrain-art.js). Pylons and caches sit at most one to a
   * cell of the map; press E beside one.
   *   pylon: a gloom pylon. Breaking it calls up an evil mini boss.
   *   cache: a data crate. Opening it drops Drops and XP. */
  var TERRAIN = {
    spireCell: 26, spireChance: 0.7,           /* tiles per cell, and the chance a cell has one */
    cacheCell: 14, cacheChance: 0.55,
    useRadius: 78,                             /* how close the keeper must be to press E */
    spire: {
      hpMul: 0.75, dmgMul: 1, size: 1.15,      /* against a normal boss of the same moment */
      bits: 25, xpOrbs: 6,
      /* 17z33: breaking one is a gamble (net/spire-sim.js). The hidden roll: a swarm of Squire ones
       * (smallCount), a pack of Squire ones led by Knights (mixedCount + mixedLeaders), or, after a
       * rumbleSec warning, the evil mini boss below (bigSpeed: it hunts you down). Beat all of it for a chest. */
      roll: { small: 0.7, mixed: 0.2, big: 0.1 }, smallCount: [5, 6], mixedCount: [3, 3], mixedLeaders: [1, 2],
      rumbleSec: 1.6, bigSpeed: 1.15, forgetSec: 420,
      /* each chest: Drops, a chunk of Hatchery data of one random element, and one rare food picked by weight
       * (loot). The better the chest, the better the odds of the good ones. Moldy Meat can be in any of them. */
      chests: {
        bronze: { bits: [20, 40], data: 40, loot: { sweet_nut: 45, protein_steak: 33, moldy_meat: 14, golden_meat: 8 } },
        silver: { bits: [60, 100], data: 75, loot: { protein_steak: 28, golden_meat: 24, goo_seed: 24, sweet_nut: 8, moldy_meat: 11, evo_fruit: 5 } },
        gold: { bits: [160, 260], data: 250, loot: { goo_seed: 28, golden_meat: 24, evo_fruit: 20, moldy_meat: 15, protein_steak: 13 } }
      },
      dataTypes: ["fire", "ice", "water", "dark", "holy", "machine", "nature", "slime", "wind", "beast"],
      /* who comes out, by year: the first of these the game knows, picked by the pylon's place */
      evil: [["mubar", "belar", "brimar", "gelar", "mubol", "fluman", "brimum"],
             ["belolm", "gelolm", "belaro", "nimboom", "bolbaro", "pomoom", "mubaro"],
             ["belomar", "belorus", "pluborus", "muborus", "zumborus", "brimorus"]]
    },
    cache: { bits: [6, 14], xpOrbs: 3 }
  };
  /* Status effects and ground patches (mission-sim.js "_applyElement", "_addPatch").
   * Every hit a partner, ally or teammate lands carries its move's element and
   * can leave that element's mark on the enemy:
   *
   *   fire    Burn     damage over time
   *   ice     Freeze   cannot move or bite (bosses are only chilled: slowed)
   *   water   Soak     slowed a little, and open to the reactions below
   *   nature  Root     slowed a lot
   *   wind    Gust     thrown twice as far and winded for a moment
   *   machine Shock    stunned
   *   beast   Bleed    damage over time
   *   slime   Poison   long damage over time, slowed a little
   *   dark    Curse    takes more damage
   *   holy    Daze     deals less damage
   *
   * Reactions on an enemy:   water on Burn puts it out.  fire on Soak dries it,
   * on Freeze thaws it (leaving it soaked).  ice on Soak freezes for sure and for
   * longer; ice on Burn puts it out.  wind on Burn spreads the burn to enemies
   * close by.  machine on Soak shocks twice as often and for twice as long.
   *
   * Ground patches (bigger moves leave them more often and wider):
   *   fire  flames that burn what stands in them; on grass they last longer and creep
   *   wet   a puddle: soaks       ice   a sheet: chills       goo   slime: poisons
   * Reactions on the ground: water puts fire out and washes goo away.  fire dries a
   * puddle, melts ice to a puddle and sets goo alight.  ice freezes a puddle into a
   * sheet and smothers fire.  wind fans fire wider and dries puddles.
   * Times are halved on bosses. Enemy hits do not apply any of this. */
  /* 17z33 (Isaac: "right-click the ground and my slime attacks that spot, so Ice can freeze water or Fire can
   * light the grass"): right-click (touch: hold on the ground; controller: RT with no enemy that way) and the partner
   * walks within `stand` of the spot and aims every move at it for `sec` seconds. Each move that fires there leaves
   * its element on the ground for sure (fire burns grass, ice freezes water, water soaks, slime goo, wind fans flames).
   * Not further than `maxRange` from the keeper. Clicking an enemy or the ground (left) ends it. */
  var GROUND_STRIKE = { sec: 3, maxRange: 380, stand: 70, mark: 1.2 };
  var STATUS = {
    fire:    { s: "burn",   chance: 0.25, time: 3,   dps: 0.25 },      /* dps: share of the hit's damage dealt each second */
    ice:     { s: "freeze", chance: 0.15, time: 1.2, wetMul: 1.7 },
    water:   { s: "wet",    chance: 0.35, time: 5 },
    nature:  { s: "root",   chance: 0.2,  time: 2 },
    wind:    { s: "gust",   chance: 0.2,  knock: 2, stun: 0.35, spread: 84 },
    machine: { s: "shock",  chance: 0.15, time: 0.6 },
    beast:   { s: "bleed",  chance: 0.2,  time: 4,   dps: 0.18 },
    slime:   { s: "poison", chance: 0.25, time: 6,   dps: 0.12 },
    dark:    { s: "curse",  chance: 0.2,  time: 4,   taken: 1.2 },
    holy:    { s: "daze",   chance: 0.2,  time: 4,   dealt: 0.7 },
    slow: { wet: 0.85, root: 0.4, poison: 0.85, chill: 0.6 },
    chillTime: 2.4,
    bossTime: 0.5,
    patch: {
      kinds: { fire: "fire", water: "wet", ice: "ice", slime: "goo" },
      chance: [0.05, 0.06, 0.1, 0.16, 0.24, 0.34, 0.45],       /* by the move's tier, 1 to 6 */
      radius: 20, perTier: 8, maxRadius: 84,
      life: { fire: 3.5, wet: 8, ice: 6, goo: 6 },
      fireDps: 0.3, gooDps: 0.15,
      gap: 0.3, max: 48,
      grassLife: 1.8, spreadEvery: 1, spreadChance: 0.3, spreadGen: 2
    }
  };
  /* Lightning in a thunderstorm (mission-sim.js _updateStorm). A bolt comes
   * down every `every` seconds somewhere within `range` of a keeper, sometimes
   * (`seekEnemy`) right on an enemy. The ground crackles for `warn` seconds
   * first. It hurts every enemy within `radius` (a share of its full health,
   * far less on bosses, Emperors and lords) and shocks it; a partner caught in
   * it loses `partner` of its health, never its last point. Keepers are never
   * hit. Then it leaves fire where it landed, and grass there burns. */
  var STORM = {
    every: [3.5, 7.5], range: [110, 460], seekEnemy: 0.4, warn: 0.9,
    radius: 62, enemy: 0.4, big: 0.05, minDamage: 8, shock: 0.9,
    partner: 0.1, partnerRadius: 46,
    fireRadius: 44, fireDps: [5, 1.2]                  /* burn a second: base, plus this for each minute of the run */
  };
  /* Grass that burns (world.js burn / isGrass). Fire on grass chars the
   * ground under it; tall grass catches for sure and carries the fire
   * further. Charred ground cannot burn again until it has grown back:
   * `regrow` seconds of battle time, short green shoots for the last `sprout`. */
  /* The living map (Nov 20; world.js ICE / FELL / PUD, mission-sim.js "_packRoutine")
   *   fellR         a blast at least this wide knocks trees flat
   *   patchIceSec   how long ice from a move holds frozen water (a bridge)
   *   routine       how undisturbed packs spend the day */
  var LIVING = {
    fellR: 64, patchIceSec: 30,
    leash: 220,                    /* a flying or swimming partner goes no further than this from you while over water */
    routine: { drinkChance: 0.45, drinkSec: 22, drinkReach: 420, grazeSec: 18, roam: 220, herdSpeed: 9, sleepAggro: 0.45, prowl: 2, prowlSpeed: 1.6 }
  };

  /* Biome wars (Nov 20; war-sim.js, world.js territory). Tuned so that a
   * season's edge alone moves a front a cell (8 tiles) every couple of
   * minutes, a handful of one side's dead at the front makes it give way in
   * under a minute, and a fallen lord lets its whole country cave in.
   *   radius        how many cells round each keeper the fighting is worked out
   *   rate / leak   pressure gained per second per unit of push / lost without push (full = the cell falls)
   *   loss*         a death counts 1 (a boss 4, a lord lordLoss) for lossLife seconds within lossRadius px
   *   season        strength in each biome's good and bad seasons; nightOwl: Gloom after dark
   *   skirmish*     squads of each side's natives meeting at a front you can see */
  var WAR = {
    tick: 1, radius: 7, rate: 0.034, leak: 0.01, maxPush: 2, maxFlipsPerTick: 1,
    wobble: 0.12, wobbleEvery: 150,
    lossWeight: 0.14, lossLife: 150, lossRadius: 1300, bossLoss: 4, lordLoss: 6, lordRadius: 4800, maxDead: 400,
    base: {},
    season: {
      snow: { winter: 1.4, summer: 0.8 }, volcano: { summer: 1.35, winter: 0.8 }, desert: { summer: 1.3, winter: 0.85 },
      forest: { spring: 1.25, fall: 0.9 }, plains: { spring: 1.2, winter: 0.9 }, swamp: { fall: 1.3, summer: 0.9 }, circuit: {}
    },
    nightOwl: { glitch: 1.35 },
    skirmishFirst: 20, skirmishEvery: [10, 18], skirmishNear: [380, 1100], squad: [4, 6], scatter: 70, maxUnits: 32,   /* 17z33 (Isaac): "constant war" at the edges: twice as often, bigger, more at once */
    seek: 520, aggro: 150, holdFor: 25, fightMul: 0.45,   /* soldiers hit each other softer than they hit you, so a fight lasts long enough to watch */
    color: { plains: "#8ad84a", forest: "#2fb05a", desert: "#f0c860", snow: "#bfe8ff", swamp: "#a8e83a", volcano: "#ff6a2a", circuit: "#3ae0ff", glitch: "#d070ff" }
  };

  /* The war, played (17z33, Isaac: the biome war should be integrated and important; warplay-sim.js).
   *   ranks     war merit for your side, earned in the run (it starts over if you change sides)
   *   perk      what each rank adds: Drops and XP for kills on your side's land, extra rallied allies, bonus
   *             quest pay, damage against your side's enemies, front kills that count double for the war
   *   merit     per kill of an enemy-side slime near your side's land (x its stage weight), a captain, a lord,
   *             a quest done, each cell your side takes near you
   *   landBits  extra Drops for any sided keeper's kills on their side's land
   *   captain   every border battle's squads are led by a captain: tougher, bigger, a standard on its back;
   *             beating one breaks that side at that front (warWeight losses) and pays
   *   quests    orders from your side, one at a time, offered every so often while you have a side */
  var WARPLAY = {
    ranks: [
      { id: "recruit", name: "Recruit", at: 0, perk: "" },
      { id: "soldier", name: "Soldier", at: 50, perk: "+15% Drops for kills on your side's land, and Old Glop sells you your side's War Standard" },
      { id: "sergeant", name: "Sergeant", at: 150, perk: "One more ally rallies to you, and orders pay 25% more" },
      { id: "captain", name: "Captain", at: 350, perk: "+10% damage against your side's enemies" },
      { id: "general", name: "General", at: 700, perk: "Your kills at the front count double in the war" },
      { id: "warlord", name: "Warlord", at: 1200, perk: "+15% XP for kills on your side's land, and one more ally rallies to you" }
    ],
    merit: { kill: 1, captain: 20, lord: 70, flip: 3, flipNear: 1.6 },
    landBits: 0.1, soldierBits: 0.15, sergeantQuest: 0.25, captainDmg: 0.1, generalWar: 2, warlordXp: 0.15,
    captain: { hpMul: 3.2, dmgMul: 1.3, size: 1.22, xpMul: 3, bits: 24, warWeight: 5 },
    quests: {
      firstAt: 40, gap: [40, 70], near: 2600,
      kinds: {
        breakFront: { kills: 6, radius: 700, sec: 240, bits: 40, merit: 22, trust: 6 },
        hold: { secs: 40, radius: 360, sec: 180, bits: 45, merit: 26, trust: 8, slow: 0.25 },
        captain: { sec: 200, bits: 50, merit: 30, trust: 8 },
        lord: { sec: 600, reach: 7000, bits: 130, merit: 90, trust: 20, chance: 0.25 }
      },
      bitsPerYear: 0.5
    },
    standard: { allies: 2, sec: 90 }
  };

  /* The war, and what it changes (17z33; warend-sim.js). The biome holding the most of the land that decides
   * the war (the disc round the start, turf.js) leads; holding `rule` of it (and `lead` more than the next) it
   * rules, and at `full` it rules outright. A ruling biome bends the world its way (fx: weather odds, how long
   * the nights run, its own strength in its season), half as much below `full`.
   * At `finale` of the land, the biggest biome left makes a LAST STAND: its Warlord and an army come out at
   * the border nearest the start, and everyone is told. Beat the Warlord within `sec` and that biome caves in
   * (a huge loss there for `collapseSec`); fail and it surges back (`surge` strength for `surgeSec`). Everyone
   * who fought it shares the pay, whatever their side. Once a run per leader. */
  /* 17z33 (Isaac): things to do at the front (net/warfront-sim.js). Distances in territory cells unless said.
   *   raid:    every `every` s (from `first`), a squad of `size` lands on a cell of your side's land `near`-`far`
   *            cells from you, all round it yours; `secs` to drive them off; if `loseAt` or more are still within
   *            `holdR` px of the spot then, it and up to `flips` cells round it go over to them. `pay` to everyone
   *            on your side within `payR` px when it's driven off.
   *   post:    up to `max` camps on borders `near`-`far` cells from you, `apart` cells apart, a new one tried every
   *            `every` s; `guards` guards; with none left, standing within `capR` px for `secs` s takes it (its cell
   *            and the cells round it held by the same side); `newGuards` of yours move in; guards come back after
   *            `rearm` s once nobody is within `quiet` px; its side pushes `pushMul` x harder within `reach` cells;
   *            packed up when nobody is within `forget` cells.
   *   caravan: every `every` s (from `first`), up to `max` at once: a cart (`hpMul` x health, `speed` x speed) and
   *            `escorts` escorts crossing `len` cells of one side's land past you; `enemyShare` of them an enemy's.
   *            Delivered (within `arriveR` px): its side pushes `bonusMul` x harder for `bonusSecs` s, and its
   *            keepers who stayed within `escortR` px for `escortShare` of the trip get `escortPay`. Stopped: keepers
   *            against that side within `payR` px get `raidPay`. Gives up after `maxSecs`. */
  var WARFRONT = {
    from: 240,
    raid: { first: 120, every: [240, 330], size: [4, 5], near: 3, far: 8, secs: 60, holdR: 240, loseAt: 2, flips: 3, payR: 900, pay: { bits: 45, merit: 40 } },
    post: { max: 2, near: 3, far: 13, apart: 4, every: 40, guards: 3, capR: 80, secs: 6, newGuards: 2, rearm: 120, quiet: 700, pushMul: 1.25, reach: 2, forget: 26, payR: 400, pay: { bits: 30, merit: 50 } },
    caravan: { first: 200, every: [110, 170], max: 1, len: [7, 11], enemyShare: 0.5, hpMul: 5, speed: 0.55, escorts: 2, arriveR: 90, maxSecs: 150,
      bonusMul: 1.3, bonusSecs: 120, escortR: 360, escortShare: 0.5, escortPay: { bits: 30, merit: 35 }, payR: 900, raidPay: { bits: 35, merit: 30 } },
    /* the rival joins the enemy pressing your side hardest: its side pushes `pushMul` x harder within `reach` cells of
     * it while it's out on the field; beating it pays `merit` war merit on top */
    rival: { pushMul: 1.35, reach: 2.5, merit: 60 },
    /* your side shapes your partner: with this much war merit, a morph route to a slime at home in your
     * side's biome wins over others it qualifies for at the same rank (progression.js _pickEvo) */
    evoMerit: 50
  };
  var WAREND = {
    every: 5, rule: 0.35, lead: 0.08, full: 0.5,
    fx: {
      snow: { text: "Winter grips the land: nights run long and Freezeland's soldiers grow stronger in the cold", night: { winter: 0.12, fall: 0.05 }, weather: { storm: 1.3 }, strength: { winter: 1.25 } },
      volcano: { text: "The land smoulders: summers are fierce, and lightning storms (and grass fires) come more often", night: { summer: -0.06 }, weather: { storm: 1.8, rain: 0.6 }, strength: { summer: 1.2 } },
      desert: { text: "Drought: rain hardly comes, and the sun beats down", weather: { rain: 0.35, storm: 0.6, clear: 1.6 }, strength: { summer: 1.2 } },
      swamp: { text: "The rains set in: wet weather comes far more often", weather: { rain: 2.2, storm: 1.3 }, strength: { fall: 1.2 } },
      forest: { text: "The wild grows back: spring rains come often", weather: { rain: 1.6 }, strength: { spring: 1.2 } },
      plains: { text: "Calm skies: clear, settled weather", weather: { clear: 1.8, storm: 0.6 }, strength: { spring: 1.15 } },
      circuit: { text: "The air crackles: lightning storms come often", weather: { storm: 2.2 }, strength: {} },
      glitch: { text: "Darkness spreads: nights run long all year, and eclipses come often", night: { spring: 0.08, summer: 0.08, fall: 0.08, winter: 0.08 }, weather: { eclipse: 2.5, clayPlunge: 1.4 }, strength: {} }
    },
    finale: { at: 0.7, sec: 300, warn: 25, squads: 2, squad: 4, hpMul: 2, hpPerPlayer: 0.6, dmgMul: 1.4, size: 1.45, collapse: 40, collapseSec: 180, surge: 1.5, surgeSec: 240, bits: 150, merit: 60, reach: 2600, orbs: 10 }
  };

  /* Living populations (Nov 20; nest-sim.js, world.js nestsNear). Replaces the waves.
   *   activate     a nest within this many px of a keeper has its herd out
   *   cap          how many a nest holds (herd / nursery / alpha), +capPerYear a year, at most capMax
   *   breedSec     one more every this many seconds, out of sight or not
   *   startFull    how full a nest is the first time anyone comes near
   *   settlers     how many a conquering biome starts a taken nest with */
  var NESTS = { tick: 1, activate: 980, cap: { herd: 6, nursery: 7, alpha: 5 }, capPerYear: 1, capMax: 11, breedSec: 40, seedlingBreedSec: 10, seedlingCapAdd: 2, startFull: 1, settlers: 2, scatter: 70 };

  /* Faction trust (Nov 20; faction-sim.js). Per keeper, per biome, 0 to max.
   *   trusted     at or above: that biome leaves you be, and your side's attacks pass over it unless you click one
   *   allyHold    once allied (max), it stays so until trust falls below this
   *   killGain    for each biome bordering the spot (within frontCells) where you kill a slime; killLoss from its own
   *   hit*        a landed hit costs trust (more if they trusted you), at most once per hitEvery seconds per biome
   *   fade*       trust not added to for fadeAfter seconds drifts down fade a second
   *   rally*      allied: up to rallyCap of its slime within rallyReach come to you; they go for anything hostile
   *               within guard of you, and drift off past rallyLeave */
  var FACTIONS = {
    tick: 1, max: 100, trusted: 40, allyHold: 85, frontCells: 3,
    /* Nov 21: allies came within a minute or two; it is real work now. A kill gives killGain x
     * the stage weight (a Sprout is worth little, an Emperor a lot), less the closer you are to the top
     * (down to topKeep of it near max), and a biome gives at most perMinute in any minute. */
    killGain: 1.5, killLoss: 12, bossMul: 2.5, lordMul: 9,
    stageWeight: { "Seedling I": 0.25, "Seedling II (Squire)": 0.5, "Young (Knight)": 1, "Grown (Baron)": 2, "Full (King)": 3.5, "King (Emperor)": 6, "King (Emperor+)": 7, "Warden": 2 },
    topKeep: 0.25, perMinute: 8,
    warmAt: 15,                                            /* "friendly": its slime start to warm to you (a faint heart, a word of thanks) */
    hitLoss: 0.5, hitLossTrusted: 4, hitEvery: 0.5,
    fadeAfter: 60, fade: 0.25,
    rallyCap: 3, rallyReach: 520, rallyLeave: 1100, guard: 320
  };

  /* PvP (Nov 20; pvp-sim.js). Keepers backed by different biomes (and none in common) fight on sight.
   *   reach   partner-to-partner distance it starts at; share: of each move's damage
   *   koAt    a partner at or below this share of its health is beaten: home to the ranch with koHp,
   *           the winner takes `drops` of the loser's Drops, and the loser comes back with a koShield-second shield */
  var PVP = { reach: 240, share: 0.7, koAt: 0.08, koHp: 0.3, bits: 0.25, koShield: 6, flagOff: 10 };   /* flagOff: seconds to lower the PvP flag */
  /* Allies that grow (pvp-sim.js): a slime rallied to you levels from its own kills (1 each, 4 for a
   * boss) and `share` of each of yours; xpBase + xpPer per level to the next. Each level: health x hpPer
   * (heals healPer), damage x dmgPer. At evolveAt levels it morphs into its line's standard next form. */
  var ALLY_GROWTH = { share: 0.35, bossXp: 4, xpBase: 4, xpPer: 2, maxLevel: 12, hpPer: 1.12, healPer: 0.3, dmgPer: 1.1, evolveAt: [4, 8] };

  /* Levels and toughness (Nov 20, Classic-RPG-style; mission-sim.js "_levelUp"/"_xpGap").
   * Every wild slime has a level inside its stage's band (band), higher the further from the start
   * (farFrac of the band over farPx) and a little at random; bosses and alpha leaders +bossLv, lords
   * +lordLv, Emperors in the field at the top. Within its band each level above the bottom is +hpPerLv
   * health. All of them: x hpMul health, x dmgMul damage ("properly tough"), x xpMul XP.
   * The gap to your partner's job level:
   *   a slime above you hits dmgPerLvAbove harder a level (up to dmgCapAbove) and gives xpPerLvAbove
   *   more XP a level (up to xpCapAbove);
   *   one more than freeBelow levels below you gives xpPerLvBelow less a level, down to xpFloor:
   *   cutting down weak ones is easy, but it won't level you.
   * Never empty: a nest below lowAt breeds lowMul times as fast; and when fewer than wanderMin wild
   * slimes are within wanderNear of a keeper, a small wandering herd of the local biome drifts in from
   * off-screen every wanderEvery seconds. */
  /* Wild slimes far from everyone are updated one tick in `every`, catching up the time they missed
   * (mission-sim.js _updateEnemies, 17z33); `far` is about twice what any screen shows */
  var SIM_LOD = { far: 2600, every: 4 };
  /* 17z33 (Isaac): daily gifts and quests (js/daily.js). gift: Goo Coins for day 1..7 in a row.
     quests: goal and Goo Coin pay for each kind; three are picked each day. */
  /* 17z33 (Isaac): the Slimepedia (js/slimepedia.js). steps: [share of a page's marks, Goo Coins for a 40-Slime
     page] (bigger pages pay more). titles: earned by how much of the whole Dex you've seen. */
  var DEX = {
    steps: [[0.25, 40], [0.5, 90], [0.75, 160], [1, 350]],
    titles: [{ id: "title-dex-half", frac: 0.5 }, { id: "title-dex-all", frac: 1 }]
  };
  /* 17z33 (Isaac): curses, the optional run modifiers (js/curses.js, js/net/curse-sim.js). k: how strong;
     bonus: extra share of the run's rank XP and Goo Coins. They stack (added up). Never in Versus or a Duel. */
  var CURSES = [
    { id: "swift", name: "Swift Foes", text: "Wild slimes move 25% faster.", k: 1.25, bonus: 0.2 },
    { id: "tough", name: "Thick Hides", text: "Wild slimes have 40% more health.", k: 1.4, bonus: 0.25 },
    { id: "fierce", name: "Sharp Fangs", text: "Wild slimes hit 30% harder.", k: 1.3, bonus: 0.25 },
    { id: "glass", name: "Glass Partner", text: "Your partner has 30% less max health.", k: 0.7, bonus: 0.2 },
    { id: "hungry", name: "Bottomless Belly", text: "Your partner gets hungry twice as fast.", k: 2, bonus: 0.15 },
    { id: "nofarm", name: "No Ranch", text: "The ranch is closed for the whole run.", bonus: 0.2 },
    { id: "closed", name: "Closed Shop", text: "Old Glop never brings his shop.", bonus: 0.15 }
  ];
  var DAILY = {
    gift: [10, 15, 20, 25, 30, 40, 80],
    quests: {
      kos: { goal: 40, pay: 20 }, biome: { goal: 15, pay: 25 }, boss: { goal: 1, pay: 35 }, evolve: { goal: 2, pay: 25 },
      chest: { goal: 3, pay: 20 }, levels: { goal: 12, pay: 20 }, minutes: { goal: 15, pay: 30 }, catch: { goal: 1, pay: 30 },
      plague: { goal: 4, pay: 25 }, spire: { goal: 2, pay: 30 }, captain: { goal: 3, pay: 35 }
    }
  };

  var LEVELS = {
    band: { "Seedling I": [1, 4], "Seedling II (Squire)": [3, 8], "Young (Knight)": [7, 15], "Grown (Baron)": [14, 24], "Warden": [16, 24],
      "Full (King)": [22, 32], "King (Emperor)": [30, 42], "King (Emperor+)": [40, 50] },
    farPx: 12000, farFrac: 0.6, bossLv: 3, lordLv: 6, hpPerLv: 0.05,
    hpMul: 1.8, dmgMul: 1.4, xpMul: 1.7,
    /* by the wild one's stage (17z33): the signature sets made partners hit 0.92x / 0.91x / 1.05x /
     * 1.14x / 1.21x / 1.30x as hard as before at Sprout .. Emperor (a typical build at a typical job
     * level, every line); this cancels that and adds 5% on top, "as hard as before, a smidge harder" */
    stageHp: { "Seedling I": 0.97, "Seedling II (Squire)": 0.96, "Young (Knight)": 1.1, "Grown (Baron)": 1.2, "Warden": 1.2,
      "Full (King)": 1.27, "King (Emperor)": 1.37, "King (Emperor+)": 1.37 },
    dmgPerLvAbove: 0.05, dmgCapAbove: 1.0, xpPerLvAbove: 0.06, xpCapAbove: 0.6,
    freeBelow: 3, xpPerLvBelow: 0.15, xpFloor: 0.05,
    lowAt: 2, lowMul: 3,
    wanderEvery: [40, 70], wanderMin: 6, wanderNear: 1200, wanderSize: [3, 5], wanderDist: [950, 1150]
  };

  /* Run modes, respawning, scores, bounties (Nov 20; js/net/modes-sim.js, boards-server.js, hub.js League).
   *   MODES.list   what the run setup offers: open (respawn), survival, ranked, weekly (one life each but open)
   *   RESPAWN      Open World only. When your partner (or keeper) falls: back hatchSec later as the line's
   *                egg, near the start (near: px from the centre), shield seconds of safety. Base level,
   *                stat points, Drops, bag and faction standing are kept. zone: inside seedling px the nests stay
   *                Babies and Squire all run long; inside knight px, up to Knight; no field Emperors or
   *                alpha leaders there. catchUp: XP multiplier while the job level is more than catchUpGap
   *                below the best it reached this run.
   *   BOUNTY       streak PvP wins in a row without losing puts base Drops on your head, +per for each more.
   *   MODES.score  how a run is scored for the boards (modes-sim.js _score). */
  var MODES = {
    /* 17z33: four modes on the main menu (MODES.main). Survival is the whole open world, with four
     * sets of rules under it (group "survival"); Story, Night Siege and Versus are their own. */
    list: [
      { id: "story", group: "story", name: "Story", short: "Learn with Old Glop", blurb: "Old Glop gives you one goal at a time and the rest of the game opens up as you go. Solo or with friends: the party shares the goals." },
      { id: "open", group: "survival", name: "Open World", short: "Revive", blurb: "With friends: fall, and a friend can revive you where you fell before your timer runs out (45 s, then 20 s longer each time). Too late, and you start over as an egg near the start. Everyone down: the run is over. Alone: one life, unless your home still stands." },
      { id: "survival", group: "survival", name: "One Life", short: "One life", blurb: "One life. When your partner falls, the run is over." },
      { id: "ranked", group: "survival", name: "Ranked", short: "Hardcore", blurb: "One life, no CPU partners, scored for the Ranked board.", ranked: true },
      { id: "weekly", group: "survival", name: "Weekly Map", short: "This week", blurb: "One life on this week's map: the same world for everyone. Scored for the Weekly board.", ranked: true },
      { id: "siege", group: "siege", name: "Night Siege", short: "One life", blurb: "Level up and stock up by day. At night wave after wave comes for you: hold out till dawn, then do it again. One life." },
      { id: "versus", group: "versus", name: "Versus", short: "Race", online: true, blurb: "Seven minutes to race to Emperor, each on your own side of the map, starting as a Knight. Then everyone is pulled into an arena: best of three." },
      /* (17z33, Isaac) a straight duel: your Hatchery slimes as it is, thrown straight into the arena; nothing is
       * lost (it isn't spent, nothing it has changes) and nothing is levelled */
      { id: "duel", group: "versus", name: "Duel", short: "Duel", online: true, blurb: "Straight into the arena with your Hatchery slimes as it is, bloodline and all: no levelling, nothing to lose. Best of three." }
    ],
    main: [
      { id: "story", name: "Story", tag: "Solo or co-op", blurb: "New to Slime Time? Old Glop walks you through it, one goal at a time." },
      { id: "survival", name: "Survival", tag: "Solo or co-op", blurb: "Everything on: turf wars, PvP, rivals, world events. Last as many seasons as you can." },
      { id: "siege", name: "Night Siege", tag: "Solo or co-op", blurb: "Grow by day. Hold out against the waves by night. One life." },
      { id: "versus", name: "Versus", tag: "Online only", blurb: "Race to Emperor, then fight a real player. Or duel straight away with your Hatchery slimes. Best of three." }
    ],
    score: { perLandMinute: 40, perMinute: 10, perLevel: 25, perKill: 1, perLord: 300, perBoss: 60, perPvp: 150, emperor: 2000, emperorMin: 500, emperorLatePerMin: 15 }
  };
  /* Night Siege (17z33, net/siege-sim.js). Nights follow the day clock (seasons.js, 243 s a day):
   * waves from `startAt` of the day (dusk) till `endAt` (dawn). Every waveEvery seconds a ring of
   * attackers comes for each keeper: base + perNight a night (+ perPlayer for each extra keeper),
   * from stages by night; a boss with them every bossEvery nights. Surviving a night pays everyone
   * dawnXp of a level and drops. One life. */
  var SIEGE = { dayLen: 182,          /* a Night Siege day: 25% shorter than the rest (243 s), so day and night are both quicker */
    startAt: 0.6, endAt: 0.965, warnAt: 0.52, waveEvery: 5, base: 3, perNight: 1.5, max: 14, ring: [560, 720], cap: 70,
    /* more keepers, more and tougher attackers (17z33, Isaac): for each keeper past the first, `more` x as many in a
     * wave (and the wave's top and the cap on how many are out grow with it) and `hp` x the health of each
     * ordinary attacker. Bosses have their own (boss.perPlayer). */
    perPlayer: { more: 0.4, hp: 0.2 },
    stages: [["Seedling", "Squire"], ["Squire", "Knight"], ["Knight"], ["Knight", "Baron"], ["Baron"], ["Baron", "King"], ["King"], ["King", "Emperor"]],
    bossEvery: 3, dawnXp: 0.35, dawnBits: 40,
    /* Sprout Hollow (17z33): a nest of Eggs to defend, a little below where the run starts. The
     * attackers come in round the nest and go for the eggs, unless a keeper or partner is within `aggro`
     * (about a third of a screen): then they turn on them, and only go back to the eggs once everyone is
     * past `release`. They never try to go round you. A smashed egg stays smashed; a cracked one mends
     * at dawn. All of them smashed: the run is over. */
    nest: { eggs: 5, ring: 40, offset: 110, eggR: 13, hp: 300, aggro: 420, release: 520, biteMul: 1,
      /* each egg is one of these Babies' eggs; one that has seen `hatchAfter` dawns unbroken hatches (one a
       * dawn, while fewer than `helpers` hatchlings are up) into that Seedling, which fights at your side, and a
       * fresh egg takes its place. Hatchlings come out tougher on later nights. */
      kinds: ["brimi", "zimi", "marbi", "luli", "geli", "morbi", "whimi", "pomi"],
      hatchAfter: 3, helpers: 3, helperHpPerNight: 0.6,
      hpPerNight: 0.3,          /* the eggs toughen as the nights do: +30% of hp for every night held */
      /* by day, at the nest: rebuild a smashed egg for repairCost + repairPerNight x nights held */
      repairCost: 60, repairPerNight: 20, repairReach: 130,
      /* from raidFrom night on, about raidChance of the attackers ignore you and go straight for the eggs */
      raidFrom: 2, raidChance: 0.2 },
    /* fences round the nest (17z33): spots on a ring; by day, hold E at an empty or broken one to put up a piece
     * for `wood` wood and `coins` Goo Coins. An attacker outside the ring that wants in (for an egg, or for you
     * inside) has to break the piece in its way; gaps let them through. Pieces mend at dawn and toughen each
     * night held; a broken one has to be rebuilt. Wood drops only in Night Siege: woodChance of kills (a raider
     * more often, a boss always, woodBoss of it), and there's no limit on how much you carry. */
    fence: { spots: 12, rx: 124, ry: 92, hp: 220, hpPerNight: 0.3, wood: 3, coins: 10, reach: 60, hold: 0.8,
      woodChance: 0.3, woodRaider: 0.5, woodBoss: 6 },   /* 17z33: twice as much wood (Isaac only got one fence up) */
    /* special nights (17z33). Night Siege never ends: no last night, no win, the nights keep coming till the
     * eggs are gone or your partner falls. From night `from`, every `every` nights is a special one, in
     * `order`, round and round, each lap (`lap` = once through the order) a little nastier:
     *  swarm:  `count` x as many, from a stage lower, `hp` x health, `spd` x speed (more each lap)
     *  flyer:  only flying slimes (fall back to any if a stage has none); they fly over rivers, cliffs and fences
     *  giant:  one giant boss `hp` x a boss's health (+hpPerLap a lap), `scale` x as big, with `guards` x the usual
     *          wave; it comes in at `at` of the night (no ordinary boss that night)
     *  raider: `chance` of them are raiders (straight for the eggs, never you)
     * After the last stage (stages.length nights) the nights keep climbing: endless.hp / dmg more per night
     * past it, and endless.more more attackers a wave (up to endless.max). */
    nights: { from: 2, every: 2, order: ["swarm", "flyer", "giant", "raider"],
      swarm: { count: 2.2, countPerLap: 0.4, hp: 0.55, spd: 1.3, back: 1 },
      flyer: { count: 1 },
      giant: { hp: 1.6, hpPerLap: 0.4, scale: 2, guards: 0.5, at: 0.15 },
      raider: { chance: 0.85 } },
    endless: { hp: 0.15, dmg: 0.06, more: 0.5, max: 24 },
    /* (17z33, Isaac, measured with scripts/siege-boss-bench.js) a Siege boss's health is its own, not the open
     * world's (which grows with run time into the millions): `hp` on night `from`, x perNight every night after,
     * about 50 s for a partner built for that night. A giant is nights.giant.hp of that (+hpPerLap a lap). A boss
     * doesn't leave at dawn: it stays, day and all, till it's beaten. Players get more players' worth: x (1 +
     * perPlayer) for each keeper past the first. */
    boss: { hp: 6000, from: 3, perNight: 1.3, perPlayer: 0.6 } };
  /* Versus (17z33, net/versus-sim.js): a race of `race` seconds, each keeper on their own side of the
   * map (spread from the middle); caches of XP every cacheEvery seconds and mini bosses at bossAt in
   * the middle; then the showdown, best of toWin rounds, in an arena in the middle. */
  /* Bloodlines (17z33, Isaac): the Hatchery's slimes are one line, parent to child, one at a time. When the one
   * you took into a run reaches Emperor (`emperor` traits) or has a great run (`great`: reached King, lasted
   * `seconds`, held `nights` in Night Siege, or finished Story), the line earns a trait, and every egg after
   * carries all of them. Each trait has levels (`max`), and the line holds `cap` levels in all. Per level:
   * a stat +`stat` (STR, AGI, VIT, INT, DEX or LUK, mostly the one its element favours), Power +`power` damage,
   * Quick Study +`learn` XP, Head Start +`skill` skill point at the start, Lucky Scales x(1 + `shiny`) shiny chance.
   * js/hatchery.js keeps the line and its family tree; the sim reads p.blood (mission-sim.js, progression.js). */
  /* When the Hatchery slimes falls in its run (Isaac): after reaching Emperor it's a valorous death, reborn into the
   * line, which carries on and earns as usual; as a King the line loses `lose.King` trait levels, as a
   * Baron (or Warden) `lose.Baron`, and nothing is earned; as a Knight or younger the whole bloodline is
   * erased and starts again. A run it survives earns as above. */
  var BLOODLINE = { emperor: 2, great: 1, seconds: 1200, nights: 6, max: 5, cap: 16, stat: 2, power: 0.04, learn: 0.06, skill: 1, shiny: 0.5,
    lose: { King: 1, Baron: 3, Warden: 3 }, slots: 3,
    names: { str: "STR", agi: "AGI", vit: "VIT", int: "INT", dex: "DEX", luk: "LUK", power: "Power", learn: "Quick Study", skill: "Head Start", shiny: "Lucky Scales" },
    weights: { fav: 40, second: 15, power: 15, learn: 10, skill: 10, shiny: 10 } };
  /* Expeditions (17z33, Isaac): while you play a run without it, the Hatchery slimes on the stand (hatched, not
   * taken in) goes exploring, and comes back when the run ends (one of at least `minSec`) with what it found,
   * for each minute out (up to `capMin`): `data` of its own element and `coins` Goo Coins, x its stage
   * (stageMul: Sprout, Squire, Knight, Baron) and x (1 + genBonus a bloodline generation, up to genMax);
   * an item at itemPer a minute (up to itemMax); a map to a rare egg at eggPer a minute (up to eggMax): the next
   * new egg is Rare or better. Nothing for a Duel, and nothing if it was the one you took in. */
  var EXPEDITION = { minSec: 60, capMin: 30, data: 4, coins: 3, stageMul: [0.5, 0.75, 1, 1.4], genBonus: 0.05, genMax: 0.5,
    itemPer: 0.03, itemMax: 0.5, eggPer: 0.012, eggMax: 0.3,
    /* with more than one hatched in the Hatchery (17z33: three slots) they go out together: the best one's finds,
     * +team for each other one, the data shared out over their elements */
    team: 0.15 };
  /* 17z33 (Isaac): the Hatchery as a game of its own (js/hatch-life.js). All on the one Hatchery screen.
   *   needs     four meters 0-100 that drift in real time while you're away (per minute): hunger, mood, energy
   *             (refills while asleep), and mess (a dropping every `poopMin` awake minutes, up to 3). Away for
   *             days, they bottom out but nothing dies: it just counts care mistakes (one per need per
   *             `mistakeGapMin`).
   *   act       what each button does to the meters, and what it costs.
   *   train     points per session, and the most it can learn per stage (Seedling .. Baron), carried into a run as
   *             stat points.
   *   pers      personalities, from how it was raised (the tallies), and what each does in a run.
   *   steer     how care bends morph: each care mistake since it last grew multiplies the neglect paths;
   *             a clean stage (no mistakes, good average mood) can open a Hatchery-only path.
   *   treats    one per biome: brought home from a run (a treat per `perMin` minutes spent in that biome, up to
   *             `cap` each; your side's biome +1 if it holds `sideShare` of the land); fed on the stand they fill
   *             the belly, cheer it up, and pull its next morph toward the biome's element (`pull` data's
   *             worth, which doesn't count toward growing).
   *   land      a run pays (1 + share x landMul) times the data, share = your side's part of the land.
   *   visitor   after a run, `chance` that a wild slime from a biome you were in comes by (stays `stay` runs).
   *   hall      retiring a Baron: +dataPer data from runs for each one in the Hall (up to dataMax), and its
   *             line gains a trait level. */
  /* 17z33 (Isaac): your home biome (js/net/home-sim.js, js/home-ui.js). On the setup screen you pick a biome to
   * start in (or go freelance, biomeless). Your side's home stands in its land near the start, and everything
   * turns on it. Not in Night Siege, Story, Versus or a Duel.
   *   home      hp, regen (a second, with no raider within `calm`), the radius raiders hit it from (`reach`)
   *   raid      the war comes to you: the strongest neighbour sends a squad at your home `first` s in, then
   *             every `every` [min, max] s; size base + one per `perMin` minutes (up to max), a captain from
   *             `captainAt` s; each raider standing at the home takes `dmg` a second off it (x1 + year x perYear)
   *   guards    your side's slimes that stand guard at home; `hatch` the Hatchery slimes you station there
   *             (its health and damage x hpMul / dmgMul, by stage)
   *   land      on your side's land: dmg and xp; deep in enemy land (no land of yours within `deep` cells): dmg
   *   gate      your side must hold this much of the land round your home for your partner to reach these: x the
   *             share it held when the run began, never more than `cap`
   *   score     points for each land-minute (your side's share of the land, every minute) on the boards
   *   free      a freelancer has no home and no side: every biome is out to get you; xp and drops on everything */
  var HOME = {
    modes: ["open", "survival", "ranked", "weekly"],
    home: { hp: 1200, regen: 3, calm: 420, reach: 90 },
    raid: { first: 300, every: [150, 220], base: 3, perMin: 4, max: 11, captainAt: 600, dmg: 5, perYear: 0.5, warn: 25 },
    guards: { n: 2, every: 90, hatch: { hpMul: [1, 1.4, 2.2, 3.4], dmgMul: [1, 1.2, 1.6, 2.2] }, leash: 320 },
    land: { dmg: 1.12, xp: 1.2, deep: 2, deepDmg: 0.88 },
    gate: { King: 1.15, Emperor: 1.4, "Emperor+": 1.4, cap: { King: 0.35, Emperor: 0.5, "Emperor+": 0.5 } },
    radius: 12, score: 40,
    free: { xp: 1.15, bits: 1.25 }
  };
  var HATCH_LIFE = {
    drift: { hunger: 1 / 6, mood: 1 / 10, energy: 1 / 8, sleepEnergy: 1 / 2, sleepHunger: 1 / 12 },
    poopMin: 45, poopMax: 3, mistakeGapMin: 120, awayCapMin: 1440,
    act: {
      feed: { hunger: 35, mood: 3, over: 85, overMood: -6 },
      treat: { hunger: 20, mood: 12 },
      clean: { mood: 4 },
      play: { mood: 15, energy: -12, hunger: -6, needEnergy: 15 },
      train: { energy: -22, hunger: -10, mood: -3, needEnergy: 25, needMood: 20, needHunger: 15 },
      sleep: { minTired: 80, wakeEarly: 60, wakeMood: -8 }
    },
    train: { per: 1, cap: [2, 4, 7, 10] },
    pers: [
      { id: "brave", name: "Brave", text: "+8% damage, but takes 5% more damage.", fx: { dmg: 1.08, guard: 1.05 } },
      { id: "gentle", name: "Gentle", text: "Slowly heals (0.3% of its health a second).", fx: { regen: 0.003 } },
      { id: "lazy", name: "Lazy", text: "+12% health, but runs 6% slower.", fx: { hp: 1.12, mspd: 0.94 } },
      { id: "smart", name: "Smart", text: "+10% job XP, moves recharge 4% faster.", fx: { xp: 1.1, cd: 0.96 } },
      { id: "cheerful", name: "Cheerful", text: "The warp meter fills 15% faster.", fx: { burst: 1.15 } },
      { id: "grumpy", name: "Grumpy", text: "+5% critical chance, but gets hungry 20% faster.", fx: { crit: 5, hunger: 1.2 } }
    ],
    steer: { mistakeMul: 1.6, goodMood: 60, hatchOnly: 80 },
    treats: { perMin: 4, cap: 3, sideShare: 0.3, pull: 40,
      list: { plains: ["Meadow Apple", "beast"], forest: ["Forest Mushroom", "nature"], swamp: ["Bog Lily", "slime"], desert: ["Cactus Fruit", "wind"],
        snow: ["Snow Berry", "ice"], volcano: ["Ember Pepper", "fire"], circuit: ["Chip Cookie", "machine"], glitch: ["Glitch Candy", "dark"] } },
    land: { landMul: 0.6, max: 0.5 },
    visitor: { chance: 0.45, stay: 3 },
    hall: { dataPer: 0.02, dataMax: 0.2, max: 60 }
  };
  var VERSUS = { race: 420, spread: 1900, cacheEvery: 60, cacheOrbs: 9, cacheLv: 0.14, bossAt: [105, 210, 315], toWin: 2, countdown: 3, between: 3, roundSec: 75, arena: 650, clear: 1300, reviveSec: 6, reviveHp: 0.6,
    /* (17z33, Isaac) a 7-minute race where Emperor is in reach. Everyone starts as a Knight: Plub, Nimb or Morb,
     * or any Knight they've raised (vs-knight.js). XP and level-ups are as usual; what's different is morphing:
     * a MORPH meter (meter points a stage) fills, and once it's full and the partner is at least the stage's
     * level in `evoLv`, it morphs at once along its line's standard route, up to Emperor. Kills fill it a little
     * (meterKill, meterElite, meterBoss); the middle fills it a lot: a cache drops `cacheMeter` orbs of
     * cacheMeterVal; a mini boss pays bossMeter[n] split by the damage each partner did to it (criticals and type
     * advantage count, so the right element can beat a bigger partner to it). Whoever is clearly ahead (leadBy
     * meter points, counting a stage as `meter`) gets leadMul of what the middle pays. */
    start: ["plub", "nimb", "morb"],
    meter: 100, evoLv: { Knight: 4, Baron: 7, Warden: 7, King: 10 },
    meterKill: 1, meterElite: 3, meterBoss: 8,
    cacheMeter: 6, cacheMeterVal: 5, bossMeter: [60, 60, 80], leadBy: 25, leadMul: 0.75,
    /* Duel (MODES "duel"): no race; each keeper's partner is their Hatchery slimes as it is (form, its stage's
     * job level, its bloodline), or `fallback` at `fallbackLevel` for someone with nothing hatched yet */
    duel: { fallback: "plub", fallbackLevel: 8 } };
  var RESPAWN = { hatchSec: 8, near: [250, 520], shield: 10, zone: { cradle: 1300, seedling: 2200, knight: 4500 }, catchUp: 1.75, catchUpGap: 2,
    startLv: 3, startHp: 1, startHerd: 2, freshSec: 30 };   /* in the Sprout zone: wild levels capped at startLv, no LEVELS toughening, herds of
                                                             startHerd (+1 from a nest); a partner beaten within freshSec of hatching makes no nemesis */   /* in the Sprout zone: wild levels capped at startLv, no LEVELS toughening (playtest, Nov 20) */
  var BOUNTY = { streak: 3, base: 300, per: 150 };
  /* Nemeses (Nov 20; js/net/nemesis-sim.js). A wild slime that beats a keeper's partner remembers it.
   *   pts       what each kill is worth to it: a keeper's partner (any keeper) or another wild slime
   *   tiers     points for each title; past the last, one more every `beyond`. No ceiling.
   *   titles    shown over it as "<the first keeper it beat>'s <title>"
   *   perKill   a partner beaten: levels, health and damage multiplied, healed in full
   *   perWild   a wild kill: a little stronger, healed a little, a level every lvEvery of them
   *   Every new title it morphs (when its line goes further).
   *   notice    it comes for a keeper's side inside this; otherwise it hunts other biomes' slime
   *             within hunt, or roams
   *   herdFrom  from this title on it gathers its own biome's slime as a herd (herdPer more a title)
   *   conquerFrom  from this title on, standing in another biome's land for conquerSec takes it
   *   reward    XP and Drops when you finally beat it, per title */
  var NEMESIS = {
    pts: { partner: 10, wild: 1, big: 4 },
    tiers: [10, 20, 35, 55, 80, 110, 150], beyond: 50,
    titles: ["Nemesis", "Scourge", "Tyrant", "Warlord", "Calamity", "Doom", "Apocalypse"],
    perKill: { lv: 4, hp: 1.5, dmg: 1.22 },                 /* Nov 21: 4 levels a win (was 6); it morphs only when its level gets there */
    leaveSec: 90, edgeWait: 6,                              /* after beating you it heads out of the low-level area for leaveSec; one left waiting at the start's edge gives up after edgeWait s */
    perWild: { hp: 1.03, dmg: 1.01, heal: 0.2, lvEvery: 3 },
    radiusPer: 0.06, radiusMax: 1.8,
    notice: 650, hunt: 700, roam: 900,
    herdFrom: 3, herdPer: 2, herdReach: 450, herdEvery: 5,
    conquerFrom: 4, conquerSec: 8,
    reward: { xp: 80, bits: 60, orbs: 6 }
  };

  var GRASSFIRE = {
    regrow: 170, sprout: 45,
    tallIgnite: 0.6, tallSpreadGen: 4, tallSpreadChance: 0.6,
    season: { spring: 1, summer: 1.25, fall: 1.4, winter: 0.35 },    /* how readily it creeps, by season */
    wetSpread: 0.35, wetLife: 0.6                                    /* in rain: creeps less, burns out sooner */
  };
  /* The rival (js/net/rival-sim.js). Every run has one: another keeper with a
   * partner from another egg line, living on the same map for the whole run.
   * Its partner plays by the partner rules: the same XP for a kill, the same
   * job and base level curves, the same status point costs and formulas, the
   * game's own move picker for its skill points, its real moves fired at the
   * wild slimes it hunts. It morphs along its line's plain route.
   *
   *   arriveAt   seconds into the run it shows up, already hatched
   *   talent     how good this run's rival is at the grind (rolled from the seed)
   *   away       its pace while it is somewhere you cannot see: kills a minute of
   *              the wild slimes of the moment. Near you it has to kill them for real.
   *   nearField  within this of a keeper it is on the field, further and it is elsewhere
   *   drift      how often it heads back your way, and how close it aims
   *   hunt       how far it looks for wild slimes to fight
   *   sight      it goes for your partner on seeing it this close; giveUp: how far
   *              you must get before it loses interest
   *   calm       after you shake it off it leaves your partner alone this long
   *   hpMul      its health is a partner's by the same rules, times this, so a
   *              duel lasts longer than a blink
   *   pvp        the share of its move damage that lands on your partner
   *   evo        job level and seconds in its form before it morphs, by stage
   *   ranch       it takes a ranch break every so often: gone for `stay`, back healed,
   *              with `train` extra status points and what it would have earned out there
   *   down       beat its partner and it is carried off for `away` seconds, and you
   *              are paid; it comes back healed, no weaker, and keeps growing
   */
  /* Keeper Rank: the one thing a run always leaves behind. Rank XP is paid when a
   * run ends, to the profile; ranks never reset. Every rank pays Goo Coins and
   * the milestone ranks open a title in the Cabinet. */
  var RANK = {
    max: 50,
    need: { base: 120, step: 45 },          // XP from rank r to r+1 = base + step * (r - 1)
    pay: { perMinute: 10, perKill: 0.25, boss: 30, rivalWin: 40, turfWar: 200, turfUnderdog: 150,
      stage: { "Seedling": 0, "Squire": 15, "Knight": 50, "Baron": 120, "Warden": 120, "Hybrid": 120, "King": 260, "Emperor": 500, "Emperor+": 650 } },
    bits: { base: 15, perRank: 5 },         // Goo Coins paid on reaching rank r
    titles: [
      { rank: 3, id: "title-rank-3", name: "Field Runner" },
      { rank: 5, id: "title-rank-5", name: "Keeper" },
      { rank: 10, id: "title-rank-10", name: "Sigil Bearer" },
      { rank: 15, id: "title-rank-15", name: "Night Walker" },
      { rank: 20, id: "title-rank-20", name: "Gate Keeper" },
      { rank: 30, id: "title-rank-30", name: "Eclipse Chaser" },
      { rank: 40, id: "title-rank-40", name: "Royal Knight" },
      { rank: 50, id: "title-rank-50", name: "Legend of the Night" }
    ]
  };

  /* The Lab: Goo Coins buy small permanent boosts. Small on purpose: a maxed Lab
   * helps, it does not carry a bad build. `per` is the gain per level. */
  var LAB = {
    cost: [25, 50, 90, 140, 200],          // Goo Coins for level 1..5 of any upgrade
    runBitsPer: 8,                          // a finished run pays 1 Goo Coin per this much rank XP
    /* upgrades taken out of the Lab: whatever was spent on them is given back once (lab.js refundRetired).
     * Ranch Pass (17z33, Isaac): longer ranch visits, but the ranch has no time limit any more. */
    retired: { farm: { name: "Ranch Pass" } },
    list: [
      { id: "vital",  name: "Vital Goo",  stat: "hp",     per: 0.02,  unit: "%", text: "Partner max health" },
      { id: "power",  name: "Battle Goo", stat: "dmg",    per: 0.015, unit: "%", text: "Damage from every move" },
      { id: "scan",   name: "Scan Range",  stat: "magnet", per: 0.05,  unit: "%", text: "Pickup range" },
      { id: "study",  name: "Study Goo",  stat: "xp",     per: 0.02,  unit: "%", text: "Job XP gained" },
      { id: "bits",   name: "Bit Finder",  stat: "bits",   per: 0.05,  unit: "%", text: "Drops found in a run" },
      { id: "warp",   name: "Warp Coil",   stat: "burst",  per: 0.04,  unit: "%", text: "Warp meter fills by itself faster" },
      { id: "swift",  name: "Swift Goo",  stat: "speed",  per: 0.01,  unit: "%", text: "Partner move speed" },
      { id: "notes",  name: "Field Notes", stat: "bxp",    per: 0.02,  unit: "%", text: "Base XP gained" },
      { id: "tap",    name: "Goo Tap",    stat: "data",   per: 0.04,  unit: "%", text: "Hatchery goo from a run" },
      { id: "thumb",  name: "Green Thumb", stat: "crop",   per: 0.04,  unit: "%", text: "Crops grow faster" },
      { id: "belly",  name: "Full Belly",  stat: "belly",  per: 0.03,  unit: "%", text: "Fullness lasts longer" },
      /* one level only, its own price: a second Sigil slot (see ITEMS) */
      { id: "port",   name: "Slimepod Port", stat: "slot", per: 1,     unit: "slot", text: "A second Sigil slot in your Slimepod", max: 1, costs: [300] },
      /* 17z33: a fourth one-run item */
      { id: "kit",    name: "Kit Bag",       stat: "useslot", per: 1,  unit: "slot", text: "Take a fourth one-run item into a run", max: 1, costs: [260] },
      /* 17z33 (Isaac): a big saving goal, +1 only: one more equipped move at every stage (skill-tree.js EQUIP) */
      { id: "moveslot", name: "Move Slot",   stat: "moveslot", per: 1, unit: "move", text: "One more equipped move at every stage (3 as a Sprout, 4 as a Knight, 5 from Baron)", max: 1, costs: [1500] }
    ]
  };

  /* Items you keep between runs. Three kinds, found as rare drops:
   *   sigil  a Sigil Piece, plugged into the Slimepod (one slot; the Lab's Slimepod Port adds a
   *          second). Information and utility. Dropped by biome lords.
   *   charm  worn by the partner (one slot). A small trait. Dropped by bosses.
   *   cons   used up by a run (one per run, chosen beforehand). Dropped by bosses and rivals.
   * A beaten rival also leaves a scroll of one of its skills (kept as { skill } in the stash).
   * `fx` is what it does: mission-sim.js _gear reads the numbers, game.js the screen-side ones. */
  var ITEMS = {
    /* 17z33: one-run items also turn up by luck out on the map: field (any wild slimes you beat), elite
     * (a big or elite one), and in pylon chests by tier */
    drop: { boss: 1 / 3, bossCharm: 0.6, lord: 0.5, rivalCons: 1 / 3, rarity: { common: 0.75, rare: 0.21, prismatic: 0.04 },
      field: 0.004, elite: 0.04, chest: { bronze: 0.08, silver: 0.18, gold: 0.4 },
      /* 17z33: Slimepod parts (js/slimepod.js): from bosses, lords, big slimes, pylon chests and the rival */
      part: { boss: 0.3, lord: 0.5, elite: 0.012, rival: 0.25, chest: { bronze: 0.05, silver: 0.15, gold: 0.35 } } },
    useSlots: 3, useSlotsMax: 4,                               // one-run items a run can take; the Lab's Kit Bag adds one
    dupeBits: { common: 15, rare: 40, prismatic: 120 },      // gear you already own turns into Goo Coins
    maxStack: 9, maxScrolls: 12,
    list: [
      { id: "c_weather", kind: "sigil", rarity: "common", name: "Weather Eye", text: "A minute's warning before storms, meteor showers and eclipses.", fx: { weather: 1 } },
      { id: "c_egg", kind: "sigil", rarity: "common", name: "Egg Sense", text: "Slimes your horde has room for show on the minimap.", fx: { eggsense: 1 } },
      { id: "c_farm", kind: "sigil", rarity: "common", name: "Ranch Clock", text: "Slime Ranch visits last 20 seconds longer.", fx: { farm: 20 } },
      { id: "c_scan", kind: "sigil", rarity: "rare", name: "Rival Scan", text: "The rival's position and job level, always on the minimap.", fx: { scan: 1 } },
      { id: "c_hatch", kind: "sigil", rarity: "rare", name: "Hatch Light", text: "+15% job XP for the first three minutes.", fx: { earlyXp: 1.15, earlyUntil: 180 } },
      { id: "c_twin", kind: "sigil", rarity: "prismatic", name: "Twin Sigil", text: "Rival Scan and Weather Eye in one piece.", fx: { scan: 1, weather: 1 } },
      { id: "m_fire", kind: "charm", rarity: "common", name: "Ember Charm", text: "+10% damage from Fire moves.", fx: { elem: "fire" } },
      { id: "m_ice", kind: "charm", rarity: "common", name: "Frost Charm", text: "+10% damage from Ice moves.", fx: { elem: "ice" } },
      { id: "m_water", kind: "charm", rarity: "common", name: "Tide Charm", text: "+10% damage from Water moves.", fx: { elem: "water" } },
      { id: "m_dark", kind: "charm", rarity: "common", name: "Shade Charm", text: "+10% damage from Dark moves.", fx: { elem: "dark" } },
      { id: "m_holy", kind: "charm", rarity: "common", name: "Halo Charm", text: "+10% damage from Holy moves.", fx: { elem: "holy" } },
      { id: "m_machine", kind: "charm", rarity: "common", name: "Gear Charm", text: "+10% damage from Machine moves.", fx: { elem: "machine" } },
      { id: "m_nature", kind: "charm", rarity: "common", name: "Leaf Charm", text: "+10% damage from Nature moves.", fx: { elem: "nature" } },
      { id: "m_slime", kind: "charm", rarity: "common", name: "Ooze Charm", text: "+10% damage from Slime moves.", fx: { elem: "slime" } },
      { id: "m_wind", kind: "charm", rarity: "common", name: "Gale Charm", text: "+10% damage from Wind moves.", fx: { elem: "wind" } },
      { id: "m_beast", kind: "charm", rarity: "common", name: "Fang Charm", text: "+10% damage from Beast moves.", fx: { elem: "beast" } },
      { id: "m_bell", kind: "charm", rarity: "common", name: "Magnet Bell", text: "+20% pickup range.", fx: { magnet: 1.2 } },
      { id: "m_heart", kind: "charm", rarity: "common", name: "Hearty Charm", text: "+6% partner health.", fx: { hp: 1.06 } },
      { id: "m_tag", kind: "charm", rarity: "rare", name: "Swift Tag", text: "The warp burst meter fills 20% faster.", fx: { burst: 1.2 } },
      { id: "m_leech", kind: "charm", rarity: "rare", name: "Leech Charm", text: "A critical hit heals 1% of your partner's health.", fx: { leech: 0.01 } },
      { id: "m_clock", kind: "charm", rarity: "prismatic", name: "Old Clock", text: "Warp bursts last a second longer.", fx: { burstTime: 1 } },
      { id: "m_prism", kind: "charm", rarity: "prismatic", name: "Prism Shard", text: "Three times the chance of a shiny morph.", fx: { shiny: 3 } },
      { id: "u_protein", kind: "cons", rarity: "common", name: "Protein", text: "Your partner hatches at job level 3, with two skill points to spend.", fx: { level: 3 } },
      { id: "u_lucky", kind: "cons", rarity: "rare", name: "Lucky Charm", text: "The first morph this run is 20 times likelier to turn shiny.", fx: { luckyShiny: 20 } },
      { id: "u_bait", kind: "cons", rarity: "rare", name: "Rival Bait", text: "The rival hunts you from the moment it arrives. Beating it pays double and always drops something.", fx: { bait: 1 } },
      { id: "u_wind", kind: "cons", rarity: "prismatic", name: "Second Wind", text: "Once this run, a blow that would finish your partner leaves it on half health instead.", fx: { wind: 1 } },
      /* 17z33: small head starts */
      { id: "u_str", kind: "cons", rarity: "common", name: "Power Seed", text: "Start the run with +3 STR.", fx: { attr: { str: 3 } } },
      { id: "u_agi", kind: "cons", rarity: "common", name: "Swift Seed", text: "Start the run with +3 AGI.", fx: { attr: { agi: 3 } } },
      { id: "u_vit", kind: "cons", rarity: "common", name: "Hardy Seed", text: "Start the run with +3 VIT.", fx: { attr: { vit: 3 } } },
      { id: "u_int", kind: "cons", rarity: "common", name: "Wise Seed", text: "Start the run with +3 INT.", fx: { attr: { int: 3 } } },
      { id: "u_dex", kind: "cons", rarity: "common", name: "Keen Seed", text: "Start the run with +3 DEX.", fx: { attr: { dex: 3 } } },
      { id: "u_luk", kind: "cons", rarity: "common", name: "Clover Seed", text: "Start the run with +3 LUK.", fx: { attr: { luk: 3 } } },
      { id: "u_bits", kind: "cons", rarity: "common", name: "Bit Pouch", text: "Start the run with 50 Drops.", fx: { bits: 50 } },
      { id: "u_lunch", kind: "cons", rarity: "common", name: "Lunchbox", text: "Start the run with a full belly and 3 meat in the bag.", fx: { belly: 3 } },
      { id: "u_tonic", kind: "cons", rarity: "common", name: "Sprout Tonic", text: "Crops grow 30% faster this run.", fx: { crop: 1.3 } },
      { id: "u_egg", kind: "cons", rarity: "rare", name: "Lucky Egg", text: "+10% job XP this run.", fx: { xp: 1.1 } },
      { id: "u_shiny", kind: "cons", rarity: "rare", name: "Shiny Charm", text: "Twice the chance of a shiny all run.", fx: { shiny: 2 } },
      /* 17z33 (Isaac): Slimepod parts. `slot` is the socket it fits (js/slimepod.js, data SLIMEPOD). fx keys:
       * dmg cd mspd hp xp magnet burst (multipliers), guard (damage taken, a multiplier), crit (percentage
       * points), regen (share of max health a second), burstTime (seconds). */
      { id: "p_mono", kind: "part", slot: "screen", rarity: "common", name: "Mono Screen", text: "+5% job XP.", fx: { xp: 1.05 } },
      { id: "p_grid", kind: "part", slot: "screen", rarity: "common", name: "Grid Screen", text: "+3% critical chance.", fx: { crit: 3 } },
      { id: "p_color", kind: "part", slot: "screen", rarity: "rare", name: "Color Screen", text: "+10% job XP and +10% pickup range.", fx: { xp: 1.1, magnet: 1.1 } },
      { id: "p_scope", kind: "part", slot: "screen", rarity: "rare", name: "Scope Screen", text: "+6% critical chance.", fx: { crit: 6 } },
      { id: "p_holo", kind: "part", slot: "screen", rarity: "prismatic", name: "Holo Screen", text: "+8% damage and +8% job XP.", fx: { dmg: 1.08, xp: 1.08 } },
      { id: "p_stub", kind: "part", slot: "antenna", rarity: "common", name: "Stub Antenna", text: "+15% pickup range.", fx: { magnet: 1.15 } },
      { id: "p_whip", kind: "part", slot: "antenna", rarity: "common", name: "Whip Antenna", text: "The warp burst meter fills 8% faster.", fx: { burst: 1.08 } },
      { id: "p_long", kind: "part", slot: "antenna", rarity: "rare", name: "Long Antenna", text: "+30% pickup range, warp meter 10% faster.", fx: { magnet: 1.3, burst: 1.1 } },
      { id: "p_booster", kind: "part", slot: "antenna", rarity: "prismatic", name: "Signal Booster", text: "Warp meter 25% faster, warp bursts last a second longer.", fx: { burst: 1.25, burstTime: 1 } },
      { id: "p_aa", kind: "part", slot: "battery", rarity: "common", name: "AA Battery", text: "+5% partner health.", fx: { hp: 1.05 } },
      { id: "p_coin", kind: "part", slot: "battery", rarity: "common", name: "Coin Cell", text: "Your partner runs 4% faster.", fx: { mspd: 1.04 } },
      { id: "p_lith", kind: "part", slot: "battery", rarity: "rare", name: "Lithium Cell", text: "+10% partner health, runs 5% faster.", fx: { hp: 1.1, mspd: 1.05 } },
      { id: "p_solar", kind: "part", slot: "battery", rarity: "rare", name: "Solar Cell", text: "Your partner slowly heals (0.3% of its health a second).", fx: { regen: 0.003 } },
      { id: "p_over", kind: "part", slot: "battery", rarity: "prismatic", name: "Overcharge Cell", text: "+12% partner health and heals 0.4% a second.", fx: { hp: 1.12, regen: 0.004 } },
      { id: "p_power", kind: "part", slot: "chip", rarity: "common", name: "Power Chip", text: "+5% damage.", fx: { dmg: 1.05 } },
      { id: "p_speed", kind: "part", slot: "chip", rarity: "common", name: "Speed Chip", text: "Moves recharge 5% faster.", fx: { cd: 0.95 } },
      { id: "p_guard", kind: "part", slot: "chip", rarity: "rare", name: "Guard Chip", text: "Your partner takes 10% less damage.", fx: { guard: 0.9 } },
      { id: "p_hyper", kind: "part", slot: "chip", rarity: "prismatic", name: "Hyper Chip", text: "+10% damage, moves recharge 8% faster.", fx: { dmg: 1.1, cd: 0.92 } }
    ]
  };

  /* 17z33 (Isaac): the Slimepod you carry (js/slimepod.js). Each model has sockets for parts (ITEMS kind
   * "part") and Sigil Pieces, and a small buff of its own. The Lab's Slimepod Port adds a sigil socket to any
   * model. rank: the Keeper Rank that earns it. start: parts every keeper is given once. */
  var SLIMEPOD = {
    start: ["p_mono", "p_aa"],
    slotNames: { sigil: "Sigil", screen: "Screen", antenna: "Antenna", battery: "Battery", chip: "Card Slot" },
    models: [
      { id: "dv01", name: "Slimepod", from: "", slots: ["sigil", "screen", "battery"], fx: {}, text: "The classic. Three sockets." },
      { id: "d3", name: "Pod Mk II", from: "", rank: 5, slots: ["sigil", "screen", "antenna", "battery"], fx: { hp: 1.04 }, text: "Four sockets, and +4% partner health." },
      { id: "dpower", name: "Pod Mk III", from: "", rank: 12, slots: ["sigil", "screen", "antenna", "battery", "chip"], fx: { dmg: 1.04 }, text: "Five sockets with a card slot, and +4% damage." },
      { id: "dark", name: "Pod Mk IV", from: "", rank: 25, slots: ["sigil", "screen", "antenna", "battery", "chip", "chip"], fx: { dmg: 1.04, xp: 1.04 }, text: "Six sockets, two card slots, +4% damage and job XP." }
    ]
  };
  /* Partner memories: a partner that reached Baron or beyond leaves a memory
   * of itself for its egg line. The next egg of that line hatches with a few
   * skill points already in hand. One memory per line; the best one is kept. */
  var MEMORY = {
    tier: { "Baron": 1, "Warden": 1, "Hybrid": 1, "King": 2, "Emperor": 3, "Emperor+": 3 },   // stage reached -> skill points at hatch
    max: 3
  };

  /* Rival trophies: beating the rival banks it. One trophy per rival per run,
   * kept at the strongest state you beat it in. */
  var TROPHY = { max: 40 };

  /* Infected slimes (js/net/plague-sim.js). A wild slime carrying a blight: tinted purple, it
   * attacks any slimes it can see. It goes for a keeper's side first, then for wild slimes
   * that are not infected, and for other infected ones only when it sees nothing else.
   *   firstAt, every   seconds before the first one wanders in, then the gap between them [min, max]
   *   wild             how many wander in on their own at once
   *   cap              the most infected at once, spread included
   *   sight            how far it sees, in pixels
   *   stageAt          minutes on the clock -> the stages it may arrive as
   *   hpMul/dmgMul/spdMul   against a plain one of its kind; `caught` for one that caught it from another
   *   wildMul          its damage to other wild slimes, on top (so its fights end)
   *   biteCd           seconds between its hits on a wild slime
   *   grow             kills it needs to morph, by the stage it is leaving; feedHeal is the share of health a kill gives back
   *   spreadFrom       the stage from which its hits pass the blight on; spreadChance per hit survived
   *   fightBack        seconds a wild slime keeps fighting the one that hit it
   *   pay              what beating one gives: XP orbs (each xpMul of its kind's XP), drops, and Hatchery data
   *   forgetAt         left this far behind every keeper, it is gone */
  /* Rare world events (event-sim.js, 17z33). roll: chance of none / one / two in a run (the rest
   * of the second number up to 1 is two). They land at random between window[0] and window[1]
   * seconds into the run, at least `gap` apart, each announced `warn` seconds ahead. Health grows
   * by hpPer for every keeper past the first. Pay when it falls, to everybody in the run whatever
   * their side: reward.xp of a level's XP and drops (more later on), `away` of that for anyone who
   * never came near (within `near`). */
  var WORLD_EVENTS = {
    roll: [0.55, 0.35], window: [480, 3000], gap: 600, warn: 25, near: 1400, dist: [1300, 2100], hpPer: 0.6,
    kinds: ["outbreak", "surge", "rampage"],
    dur: { outbreak: 300, surge: 300, rampage: 360 },
    reward: { xp: 0.6, away: 0.5, keeper: 0.4, bits: 90, bitsPerMin: 0.03 },
    outbreak: { hpMul: 4, dmgMul: 1.2, carriers: 2, ultAt: 20, leaves: 8, leaveR: 1500 },
    surge: { hpMul: 1.8, spdMul: 0.75, emperorAt: 30, every: 4, perStep: 3, maxRing: 4 },
    rampage: { hpMul: 1.3, spdMul: 1.1 },
    /* 17z33 (Isaac: make multiplayer more appealing): with 2+ keepers in the run, events stop being rare.
     * The first comes `first` seconds in (counted from when the second keeper is there), then one every `every`
     * seconds after the last one ended. Solo keeps the rare roll. `crew`: +pay for every other keeper who came. */
    together: { players: 2, first: [300, 600], every: [900, 1500], crew: 0.2, crewMax: 0.6 }
  };

  var PLAGUE = {
    firstAt: 75, every: [55, 85], wild: 2, cap: 6, sight: 430,
    stageAt: [[0, ["Young (Knight)"]], [5, ["Young (Knight)", "Grown (Baron)"]], [12, ["Grown (Baron)"]], [18, ["Grown (Baron)", "Full (King)"]]],
    hpMul: 3, dmgMul: 1.5, spdMul: 1.1,
    caught: { hpMul: 1.6, dmgMul: 1.2, spdMul: 1.05 },
    wildMul: 2.2, biteCd: 0.8,
    grow: [4, 6, 12, 24, 40], feedHeal: 0.1,
    spreadFrom: 3, spreadChance: 0.3,
    fightBack: 3,
    pay: { xpOrbs: 5, xpMul: 1.2, bits: 18, data: 8 },
    forgetAt: 2400
  };

  var RIVAL = {
    arriveAt: 45,
    talent: [0.8, 1.15],
    away: { killsPerMin: 15 },
    /* Where it lives: it enters `enterAt` px from you and keeps to a home range of `roam` px around
     * that spot, on its own business. It never heads for you; it only turns on you inside `sight`.
     * If you travel more than `homeMax` from its range, it settles a new one `enterAt` from you, so
     * it can always be found. On the field it leaves alone wild slimes within `shy` px of a keeper. */
    enterAt: 2200, roam: 1500, homeMax: 4200, shy: 520, fieldGain: 1,   /* fieldGain: its usual pace while it wanders near you with nothing of its own to fight */
    nearField: 900, drift: { every: [14, 30], step: 620 },
    hunt: 460, sight: 290, giveUp: 640, calm: 40,
    hpMul: 3, pvp: 0.6,
    /* 17z33 (Isaac): how it sizes up a fight. It takes on a boss, Emperor or lord only if it would win with `margin`
     * to spare (a big one hits `bigHit` times its bite), and prefers those (`bigPref`); one it can't beat it backs
     * away from inside `avoid`. Under `lowHp` it breaks off and gets clear; with nothing near it heals `regen` a
     * second. Beaten by a wild slime it's gone `wildAway` of its usual time. */
    ai: { margin: 0.6, bigHit: 1.8, bigPref: 0.7, avoid: 380, lowHp: 0.3, regen: 0.03, wildAway: 0.5 },
    evo: { level: [3, 8, 15, 24, 34], time: [100, 220, 400, 600, 900] },
    farm: { every: 360, stay: 40, train: 3 },
    down: { away: 150, xpOrbs: 10, xpMul: 2, bits: 40, bitsPerWin: 15 },
    names: ["Fang", "Ember", "Onyx", "Rook", "Vesper", "Flint", "Talon", "Sable", "Jinx", "Cinder", "Thorn", "Echo", "Blitz", "Nox", "Ridge", "Ash"]
  };
  var SKILL_CARDS = { count: 3, newWeight: 3, ownedWeight: 2, passiveWeight: 1 };

  /* Pacing (Nov 16): the opening was slow for what it paid.
   *   jobEarly              the first job levels cost this fraction of the curve,
   *                         so the first skill points arrive within seconds
   *   baseEarly             the first base levels cost this many times the curve
   *                         (Nov 18: base level 4 was arriving 15 s into the fighting)
   *   openRate, openCap     more spawns and a higher limit for the first
   *                         `openUntil` seconds, easing back over `openFade`
   *   openHp                and those early enemies have this much health,
   *                         so there are more fights and each ends sooner
   *   group                 enemies arrive together, a few at a time, at one
   *                         edge of the screen instead of one by one
   *   magnet*               XP comes to you from further and faster, and a
   *                         job level-up pulls in everything within levelMagnet */
  var PACING = {
    jobEarly: [0.55, 0.55, 0.65, 0.75, 0.85, 0.93],
    baseEarly: [2.2, 1.6, 1.3, 1.1],
    openRate: 1.45, openCap: 2, openHp: 1, openUntil: 180, openFade: 120,
    /* Health by stage, for the rank and file (bosses, lords and field Emperors are untouched). Babies
     * take two hits from a fresh partner (one once its damage is up by about a third), Squire two or three, and each stage up asks for more. */
    stageHp: { "Seedling I": 0.37, "Seedling II (Squire)": 0.38, "Young (Knight)": 0.5, "Grown (Baron)": 0.65, "Warden": 0.65, "Full (King)": 0.33, "King (Emperor)": 0.7, "King (Emperor+)": 0.7 },
    /* The field stays on Kings from minute 24 to 72 while the partner keeps growing, so
     * Kings toughen over that stretch (x1 at `from` minutes, + perMin a minute, up to max). */
    lateHp: { "Full (King)": { from: 24, perMin: 0.025, max: 2.5 } },
    /* Enemy health against the clock, sized to what a build with its status points spent can do
     * (ro-stats.js): [minute, multiplier]. It does not look at the player: spend the points and the
     * table above holds; leave them and everything takes about 1.5x the hits by the Baron era
     * and more than twice by the King era. Bosses and lords included; swarm Babies are not. */
    buildHp: [[0, 1], [4, 1.1], [9, 1.25], [15, 1.5], [22, 1.8], [32, 2.15], [50, 2.6], [80, 3.2]],
    followPartner: false,                      /* the field's stage follows the clock only; it used to wait for the partner to morph */
    belowShare: 0.4,                           /* how much of the field is the stage below (was 0.2): little ones to cut through */
    group: { min: 3, max: 4, spread: 44 },
    /* 17z33: a small magnet to start (you nearly walk over a drop to take it); pickup-range boosts grow it.
     * Drops don't drift: they wait until they're inside it. */
    magnetRadius: 50, magnetSpeed: 430,
    /* 17z33 (Isaac: "for my friend the gems didn't come, he had to stand on them"): the host sees a guest where it
     * was a moment ago, so a guest's pull reaches this much further to make up the lag (about 0.25 s of walking) */
    remoteMagnet: 42, levelMagnet: 650, xpOrbScale: 1.35,
  };

  var LEASH = {
    offsetBehind: 40,
    /* the partner fights close to its keeper, so where you run matters */
    roamRadius: 130,
    returnRadius: 175,
    /* it walks toward the nearest wild slimes only if that one is within this of the keeper
     * (about a third of the screen across). Before Nov 17 there was no limit: it strained
     * toward whatever was nearest, however far. A clicked target is not limited by this. */
    seekRadius: 300,
    holdRange: 52,
    feedRadius: 46,
    fieldFeedRadius: 64,
    goRadius: 300,   /* how far from the keeper a click can send the partner */
    goHold: 0.75,    /* seconds it waits there before fighting on its own again */
    unstick: 18
  };

  var FAINT = {
    duration: 3.2,
    joyLoss: 18,
    reviveHpRatio: 0.22
  };

  var NEGLECT = {
    hungryFullness: 40,
    starvingFullness: 18,
    sadHappiness: 40,
    miserableHappiness: 20,
    hungry:    { move: 0.86, fire: 0.9,  acquire: 0.75 },
    starving:  { move: 0.64, fire: 0.72, acquire: 0.5 },
    sad:       { move: 0.9,  fire: 1,    acquire: 0.85 },
    miserable: { move: 0.78, fire: 1,    acquire: 0.65 }
  };

  /* Happiness combat tiers. Threshold is inclusive minimum. */
  var HAPPINESS_TIERS = [
    { min: 90, id: "joyful", name: "Joyful", fireRate: 1.35, extraShots: 1, damage: 1.1 },
    { min: 70, id: "happy", name: "Happy", fireRate: 1.2, extraShots: 1, damage: 1.0 },
    { min: 40, id: "content", name: "Content", fireRate: 1.1, extraShots: 0, damage: 1.0 },
    { min: 20, id: "unhappy", name: "Unhappy", fireRate: 1.0, extraShots: 0, damage: 1.0 },
    { min: 0, id: "miserable", name: "Miserable", fireRate: 0.88, extraShots: 0, damage: 0.9 }
  ];

  var WEAPONS = {
    emberLob: {
      id: "emberLob",
      name: "Ember Lob",
      type: "projectile",
      maxLevel: 5,
      color: "#ff8a2a",
      glow: "#ffd27a",
      summary: "Hurls small fireballs at the nearest foe.",
      levels: [
        { damage: 14, cooldown: 0.7, count: 1, speed: 340, pierce: 0, radius: 6, spread: 0.16, knockback: 40 },
        { damage: 18, cooldown: 0.62, count: 1, speed: 360, pierce: 0, radius: 7, spread: 0.16, knockback: 45 },
        { damage: 22, cooldown: 0.56, count: 2, speed: 380, pierce: 1, radius: 7, spread: 0.2, knockback: 50 },
        { damage: 28, cooldown: 0.5, count: 2, speed: 400, pierce: 1, radius: 8, spread: 0.22, knockback: 55 },
        { damage: 36, cooldown: 0.44, count: 3, speed: 430, pierce: 2, radius: 9, spread: 0.24, knockback: 60 }
      ]
    },
    blazeCoat: {
      id: "blazeCoat",
      name: "Blaze Coat",
      type: "aura",
      maxLevel: 5,
      color: "#ff5a1a",
      glow: "#ffb040",
      summary: "A burning ring that scorches anything nearby.",
      levels: [
        { damage: 8, cooldown: 0.45, radius: 52 },
        { damage: 11, cooldown: 0.4, radius: 62 },
        { damage: 15, cooldown: 0.36, radius: 74 },
        { damage: 20, cooldown: 0.32, radius: 88 },
        { damage: 28, cooldown: 0.28, radius: 104 }
      ]
    },
    magmaPearls: {
      id: "magmaPearls",
      name: "Magma Pearls",
      type: "orbit",
      maxLevel: 5,
      color: "#7ecbff",
      glow: "#d4f0ff",
      summary: "Shield orbs circle you and smash into enemies.",
      levels: [
        { damage: 12, cooldown: 0.28, count: 1, radius: 44, size: 8, spin: 2.4 },
        { damage: 15, cooldown: 0.26, count: 2, radius: 48, size: 8, spin: 2.5 },
        { damage: 19, cooldown: 0.24, count: 2, radius: 54, size: 9, spin: 2.7 },
        { damage: 24, cooldown: 0.22, count: 3, radius: 60, size: 10, spin: 2.9 },
        { damage: 32, cooldown: 0.2, count: 4, radius: 68, size: 11, spin: 3.2 }
      ]
    },
    moltenCuff: {
      id: "moltenCuff",
      name: "Molten Cuff",
      type: "arc",
      maxLevel: 5,
      color: "#ffd36a",
      glow: "#fff3c0",
      summary: "A sweeping claw slash in the direction you face.",
      levels: [
        { damage: 22, cooldown: 1.05, range: 58, arc: 0.95, duration: 0.16, knockback: 90 },
        { damage: 28, cooldown: 0.95, range: 66, arc: 1.05, duration: 0.17, knockback: 100 },
        { damage: 36, cooldown: 0.86, range: 74, arc: 1.15, duration: 0.18, knockback: 110 },
        { damage: 46, cooldown: 0.78, range: 84, arc: 1.25, duration: 0.2, knockback: 125 },
        { damage: 60, cooldown: 0.7, range: 96, arc: 1.4, duration: 0.22, knockback: 140 }
      ]
    },
    singeBlob: {
      id: "singeBlob",
      name: "Singe Blob",
      type: "projectile",
      maxLevel: 5,
      signature: true,
      color: "#ff4d1a",
      glow: "#ffcf6b",
      summary: "Plubar's heavy fireball. Hits hard and punches through.",
      levels: [
        { damage: 34, cooldown: 1.15, count: 1, speed: 300, pierce: 2, radius: 12, spread: 0.1, knockback: 80 },
        { damage: 42, cooldown: 1.05, count: 1, speed: 320, pierce: 3, radius: 13, spread: 0.1, knockback: 90 },
        { damage: 52, cooldown: 0.95, count: 2, speed: 340, pierce: 3, radius: 14, spread: 0.18, knockback: 100 },
        { damage: 64, cooldown: 0.88, count: 2, speed: 360, pierce: 4, radius: 15, spread: 0.2, knockback: 110 },
        { damage: 80, cooldown: 0.8, count: 3, speed: 380, pierce: 5, radius: 16, spread: 0.22, knockback: 120 }
      ]
    },
    kindleHomer: {
      id: "kindleHomer",
      name: "Kindle Homer",
      type: "missile",
      maxLevel: 5,
      signature: true,
      color: "#5ad0ff",
      glow: "#b8f0ff",
      summary: "Homing organic missiles from Pluboom's chest cannons.",
      levels: [
        { damage: 28, cooldown: 1.35, count: 2, speed: 240, pierce: 0, radius: 8, homing: 5.5, knockback: 50, life: 1.8 },
        { damage: 34, cooldown: 1.22, count: 2, speed: 260, pierce: 0, radius: 8, homing: 6, knockback: 55, life: 1.9 },
        { damage: 42, cooldown: 1.1, count: 3, speed: 280, pierce: 1, radius: 9, homing: 6.5, knockback: 60, life: 2.0 },
        { damage: 52, cooldown: 1.0, count: 3, speed: 300, pierce: 1, radius: 10, homing: 7, knockback: 70, life: 2.1 },
        { damage: 66, cooldown: 0.9, count: 4, speed: 320, pierce: 1, radius: 11, homing: 7.5, knockback: 80, life: 2.2 }
      ]
    },
    scorchOutburst: {
      id: "scorchOutburst",
      name: "Scorch Outburst",
      type: "nova",
      maxLevel: 5,
      signature: true,
      color: "#ffd200",
      glow: "#fff4a0",
      summary: "Plubomar gathers a sun and hurls it. Explodes on impact.",
      levels: [
        { damage: 70, cooldown: 2.4, count: 1, speed: 210, radius: 16, explode: 70, knockback: 140, life: 2.2 },
        { damage: 85, cooldown: 2.2, count: 1, speed: 220, radius: 18, explode: 82, knockback: 150, life: 2.3 },
        { damage: 105, cooldown: 2.0, count: 1, speed: 230, radius: 20, explode: 96, knockback: 160, life: 2.4 },
        { damage: 130, cooldown: 1.85, count: 1, speed: 240, radius: 22, explode: 110, knockback: 170, life: 2.5 },
        { damage: 160, cooldown: 1.7, count: 1, speed: 250, radius: 24, explode: 128, knockback: 180, life: 2.6 }
      ]
    },
    plainFling: {
      id: "plainFling",
      name: "Plain Fling",
      type: "projectile",
      maxLevel: 5,
      signature: true,
      color: "#b6d94c",
      glow: "#e8ff8a",
      summary: "Volmar's messy lob. Slow, but it sticks and splatters.",
      levels: [
        { damage: 16, cooldown: 1.1, count: 1, speed: 220, pierce: 0, radius: 10, spread: 0.2, knockback: 30, slow: 0.7, slowTime: 0.8 },
        { damage: 20, cooldown: 1.0, count: 2, speed: 230, pierce: 0, radius: 11, spread: 0.25, knockback: 34, slow: 0.65, slowTime: 0.9 },
        { damage: 26, cooldown: 0.9, count: 2, speed: 240, pierce: 1, radius: 12, spread: 0.28, knockback: 38, slow: 0.6, slowTime: 1.0 },
        { damage: 32, cooldown: 0.82, count: 3, speed: 250, pierce: 1, radius: 13, spread: 0.3, knockback: 42, slow: 0.55, slowTime: 1.1 },
        { damage: 40, cooldown: 0.74, count: 3, speed: 260, pierce: 1, radius: 14, spread: 0.32, knockback: 46, slow: 0.5, slowTime: 1.2 }
      ]
    },
    hailJet: {
      id: "hailJet",
      name: "Hail Jet",
      type: "projectile",
      maxLevel: 5,
      color: "#4aa7ff",
      glow: "#b8e0ff",
      summary: "A freezing burst of blue flame at the nearest foe.",
      levels: [
        { damage: 13, cooldown: 0.72, count: 1, speed: 350, pierce: 0, radius: 6, spread: 0.14, knockback: 38 },
        { damage: 17, cooldown: 0.64, count: 1, speed: 370, pierce: 0, radius: 7, spread: 0.14, knockback: 42 },
        { damage: 21, cooldown: 0.56, count: 2, speed: 390, pierce: 1, radius: 7, spread: 0.2, knockback: 48 },
        { damage: 27, cooldown: 0.5, count: 2, speed: 410, pierce: 1, radius: 8, spread: 0.22, knockback: 52 },
        { damage: 34, cooldown: 0.44, count: 3, speed: 430, pierce: 2, radius: 9, spread: 0.24, knockback: 58 }
      ]
    },
    rimeJet: {
      id: "rimeJet",
      name: "Rime Jet",
      type: "projectile",
      maxLevel: 5,
      signature: true,
      color: "#7ecbff",
      glow: "#e8f6ff",
      summary: "Nimbor's blue fire stream. Fast and piercing.",
      levels: [
        { damage: 30, cooldown: 1.05, count: 1, speed: 420, pierce: 3, radius: 10, spread: 0.08, knockback: 70 },
        { damage: 38, cooldown: 0.95, count: 1, speed: 440, pierce: 3, radius: 11, spread: 0.08, knockback: 80 },
        { damage: 48, cooldown: 0.86, count: 2, speed: 460, pierce: 4, radius: 12, spread: 0.16, knockback: 90 },
        { damage: 60, cooldown: 0.78, count: 2, speed: 480, pierce: 4, radius: 13, spread: 0.18, knockback: 100 },
        { damage: 76, cooldown: 0.7, count: 3, speed: 500, pierce: 5, radius: 14, spread: 0.2, knockback: 110 }
      ]
    },
    shiverSwipe: {
      id: "shiverSwipe",
      name: "Shiver Swipe",
      type: "arc",
      maxLevel: 5,
      signature: true,
      color: "#c9e8ff",
      glow: "#ffffff",
      summary: "Nimbaro's wide freezing slash.",
      levels: [
        { damage: 40, cooldown: 0.95, range: 70, arc: 1.2, duration: 0.18, knockback: 120 },
        { damage: 50, cooldown: 0.86, range: 78, arc: 1.28, duration: 0.19, knockback: 130 },
        { damage: 64, cooldown: 0.78, range: 88, arc: 1.36, duration: 0.2, knockback: 140 },
        { damage: 80, cooldown: 0.7, range: 98, arc: 1.45, duration: 0.21, knockback: 155 },
        { damage: 100, cooldown: 0.64, range: 110, arc: 1.55, duration: 0.22, knockback: 170 }
      ]
    },
    slushHunter: {
      id: "slushHunter",
      name: "Graceful Cannon",
      type: "missile",
      maxLevel: 5,
      signature: true,
      color: "#9ad8ff",
      glow: "#ffffff",
      summary: "Nimborus's homing beam-missiles.",
      levels: [
        { damage: 32, cooldown: 1.2, count: 3, speed: 300, pierce: 0, radius: 7, homing: 7, knockback: 55, life: 1.9 },
        { damage: 40, cooldown: 1.1, count: 3, speed: 320, pierce: 1, radius: 8, homing: 7.4, knockback: 60, life: 2.0 },
        { damage: 50, cooldown: 1.0, count: 4, speed: 340, pierce: 1, radius: 8, homing: 7.8, knockback: 70, life: 2.1 },
        { damage: 64, cooldown: 0.9, count: 4, speed: 360, pierce: 1, radius: 9, homing: 8.2, knockback: 80, life: 2.2 },
        { damage: 80, cooldown: 0.82, count: 5, speed: 380, pierce: 2, radius: 10, homing: 8.6, knockback: 90, life: 2.3 }
      ]
    },
    plainSpurt: {
      id: "plainSpurt",
      name: "Plain Spurt",
      type: "projectile",
      maxLevel: 3,
      color: "#c8f0ff",
      glow: "#ffffff",
      summary: "A short-range bubble spit. Weak, but it is a start.",
      levels: [
        { damage: 6, cooldown: 1.15, count: 1, speed: 200, pierce: 0, radius: 5, spread: 0.1, knockback: 16, life: 0.42 },
        { damage: 8, cooldown: 1.05, count: 1, speed: 210, pierce: 0, radius: 5, spread: 0.1, knockback: 18, life: 0.46 },
        { damage: 10, cooldown: 0.95, count: 1, speed: 220, pierce: 0, radius: 6, spread: 0.12, knockback: 20, life: 0.5 }
      ]
    },
    scorchLob: {
      id: "scorchLob",
      name: "Scorch Lob",
      type: "projectile",
      maxLevel: 3,
      color: "#ff9a3a",
      glow: "#ffd27a",
      summary: "Plubel's tiny fire spit. Close range and modest punch.",
      levels: [
        { damage: 9, cooldown: 0.95, count: 1, speed: 240, pierce: 0, radius: 5, spread: 0.12, knockback: 22, life: 0.52 },
        { damage: 12, cooldown: 0.88, count: 1, speed: 255, pierce: 0, radius: 6, spread: 0.12, knockback: 26, life: 0.56 },
        { damage: 15, cooldown: 0.8, count: 1, speed: 270, pierce: 0, radius: 6, spread: 0.14, knockback: 30, life: 0.6 }
      ]
    },
    shiverSlug: {
      id: "shiverSlug",
      name: "Shiver Slug",
      type: "projectile",
      maxLevel: 3,
      color: "#9ad8ff",
      glow: "#e8f6ff",
      summary: "Nimbin's chilly bubble spit. Short and sharp.",
      levels: [
        { damage: 9, cooldown: 0.95, count: 1, speed: 240, pierce: 0, radius: 5, spread: 0.12, knockback: 22, life: 0.52 },
        { damage: 12, cooldown: 0.88, count: 1, speed: 255, pierce: 0, radius: 6, spread: 0.12, knockback: 26, life: 0.56 },
        { damage: 15, cooldown: 0.8, count: 1, speed: 270, pierce: 0, radius: 6, spread: 0.14, knockback: 30, life: 0.6 }
      ]
    }
  };

  var STAT_UPGRADES = {
    speed: {
      id: "speed",
      name: "Speed Up",
      summary: "Move 12% faster.",
      maxLevel: 5,
      apply: function (stats, level) {
        stats.speedMul *= 1.12;
      }
    },
    magnet: {
      id: "magnet",
      name: "Surge Mantle",
      summary: "Pull XP and snacks from farther away.",
      maxLevel: 5,
      apply: function (stats, level) {
        stats.magnetMul *= 1.22;
      }
    },
    maxHp: {
      id: "maxHp",
      name: "Vital Boost",
      summary: "Raise max Health and heal a little.",
      maxLevel: 5,
      apply: function (stats, level) {
        stats.maxHpMul *= 1.16;
        stats.healOnTake = 0.2;
      }
    },
    damage: {
      id: "damage",
      name: "Power Up",
      summary: "All attacks deal 14% more damage.",
      maxLevel: 5,
      apply: function (stats, level) {
        stats.damageMul *= 1.14;
      }
    },
    cooldown: {
      id: "cooldown",
      name: "Quick Claws",
      summary: "Weapons fire 10% more often.",
      maxLevel: 5,
      apply: function (stats, level) {
        stats.cooldownMul *= 0.9;
      }
    }
  };

  /* Evolution rules:
   * to: form id
   * minLevel, minFood (meals eaten), minHappiness, minHpRatio
   * optional: kind "neglect" | "recover" | "standard"
   */
  var SPECIES = {
    eggform_plub: {
      id: "eggform_plub",
      name: "Egg",
      stage: "Egg",
      line: "plub",
      color: "#e88928",
      belly: "#f3ddb0",
      radius: 10,
      base: { maxHp: 70, speed: 42, magnet: 70, damage: 1 },
      startWeapon: null,
      eggFrame: "egg_08",
      hatchTo: "plubi",
      evolutions: []
    },
    eggform_nimb: {
      id: "eggform_nimb",
      name: "Egg",
      stage: "Egg",
      line: "nimb",
      color: "#4aa7ff",
      belly: "#e8f0ff",
      radius: 10,
      base: { maxHp: 70, speed: 42, magnet: 70, damage: 1 },
      startWeapon: null,
      eggFrame: "egg_09",
      hatchTo: "nimbi",
      evolutions: []
    },
    plubi: {
      id: "plubi",
      name: "Plubi",
      stage: "Seedling",
      line: "plub",
      color: "#2a2a30",
      belly: "#f0e8c0",
      radius: 8,
      base: { maxHp: 62, speed: 108, magnet: 74, damage: 0.7 },
      startWeapon: "plainSpurt",
      evolutions: [
        { to: "plubel", kind: "standard", minLevel: 2, minFood: 2, minHappiness: 35, minHpRatio: 0.3 }
      ]
    },
    plubel: {
      id: "plubel",
      name: "Plubel",
      stage: "Squire",
      line: "plub",
      color: "#e87880",
      belly: "#f3ddb0",
      radius: 9,
      base: { maxHp: 82, speed: 124, magnet: 80, damage: 0.85 },
      startWeapon: "scorchLob",
      evolutions: [
        { to: "plub", kind: "standard", minLevel: 4, minFood: 5, minHappiness: 45, minHpRatio: 0.35 }
      ]
    },
    nimbi: {
      id: "nimbi",
      name: "Nimbi",
      stage: "Seedling",
      line: "nimb",
      color: "#e06078",
      belly: "#f8d0d8",
      radius: 8,
      base: { maxHp: 62, speed: 108, magnet: 74, damage: 0.7 },
      startWeapon: "plainSpurt",
      evolutions: [
        { to: "nimbin", kind: "standard", minLevel: 2, minFood: 2, minHappiness: 35, minHpRatio: 0.3 }
      ]
    },
    nimbin: {
      id: "nimbin",
      name: "Nimbin",
      stage: "Squire",
      line: "nimb",
      color: "#e8d0a0",
      belly: "#f4e8c8",
      radius: 9,
      base: { maxHp: 82, speed: 126, magnet: 80, damage: 0.85 },
      startWeapon: "shiverSlug",
      evolutions: [
        { to: "nimb", kind: "standard", minLevel: 4, minFood: 5, minHappiness: 45, minHpRatio: 0.35 }
      ]
    },
    plub: {
      id: "plub",
      name: "Plub",
      stage: "Knight",
      line: "plub",
      starter: true,
      color: "#f0a030",
      belly: "#f3ddb0",
      radius: 16,
      base: { maxHp: 110, speed: 150, magnet: 86, damage: 1 },
      startWeapon: "emberLob",
      evolutions: [
        {
          to: "plubar",
          kind: "standard",
          minLevel: 8,
          minFood: 15,
          minHappiness: 55,
          minHpRatio: 0.4
        },
        {
          to: "volmar",
          kind: "neglect",
          minLevel: 8,
          maxFood: 7,
          maxHappiness: 25,
          minHpRatio: 0
        }
      ]
    },
    plubar: {
      id: "plubar",
      name: "Plubar",
      stage: "Baron",
      line: "plub",
      color: "#e88928",
      belly: "#f0d7a4",
      radius: 22,
      base: { maxHp: 160, speed: 145, magnet: 94, damage: 1.15 },
      signatureWeapon: "singeBlob",
      evolutions: [
        {
          to: "pluboom",
          kind: "standard",
          minLevel: 15,
          minFood: 40,
          minHappiness: 65,
          minHpRatio: 0.5
        }
      ]
    },
    pluboom: {
      id: "pluboom",
      name: "Pluboom",
      stage: "King",
      color: "#c45a3a",
      belly: "#6a7a88",
      radius: 26,
      base: { maxHp: 220, speed: 148, magnet: 102, damage: 1.3 },
      signatureWeapon: "kindleHomer",
      evolutions: [
        {
          to: "plubomar",
          kind: "standard",
          minLevel: 22,
          minFood: 75,
          minHappiness: 75,
          minHpRatio: 0.6
        }
      ]
    },
    plubomar: {
      id: "plubomar",
      name: "Plubomar",
      stage: "Emperor",
      color: "#e8a020",
      belly: "#f3e2b0",
      radius: 26,
      base: { maxHp: 280, speed: 160, magnet: 114, damage: 1.5 },
      signatureWeapon: "scorchOutburst",
      evolutions: []
    },
    volmar: {
      id: "volmar",
      name: "Volmar",
      stage: "Baron",
      color: "#7a5aa0",
      belly: "#c9b07a",
      radius: 20,
      base: { maxHp: 140, speed: 120, magnet: 90, damage: 0.85 },
      signatureWeapon: "plainFling",
      evolutions: [
        {
          to: "plubar",
          kind: "recover",
          minLevel: 10,
          minFood: 22,
          minHappiness: 70,
          minHpRatio: 0.5
        }
      ]
    },
    nimb: {
      id: "nimb",
      name: "Nimb",
      stage: "Knight",
      line: "nimb",
      starter: true,
      unlock: { type: "evolveTo", form: "plubar", alsoTime: 180 },
      unlockHint: "Morph Plub into Plubar, or survive 3:00 in a single run.",
      color: "#d8dce8",
      belly: "#f0c878",
      radius: 16,
      base: { maxHp: 108, speed: 152, magnet: 86, damage: 1 },
      startWeapon: "hailJet",
      evolutions: [
        {
          to: "nimbor",
          kind: "standard",
          minLevel: 8,
          minFood: 15,
          minHappiness: 55,
          minHpRatio: 0.4
        },
        {
          to: "volmar",
          kind: "neglect",
          minLevel: 8,
          maxFood: 7,
          maxHappiness: 25,
          minHpRatio: 0
        }
      ]
    },
    nimbor: {
      id: "nimbor",
      name: "Nimbor",
      stage: "Baron",
      line: "nimb",
      color: "#f4f6fa",
      belly: "#3a4a6a",
      radius: 22,
      base: { maxHp: 155, speed: 165, magnet: 94, damage: 1.15 },
      signatureWeapon: "rimeJet",
      evolutions: [
        {
          to: "nimbaro",
          kind: "standard",
          minLevel: 15,
          minFood: 40,
          minHappiness: 65,
          minHpRatio: 0.5
        }
      ]
    },
    nimbaro: {
      id: "nimbaro",
      name: "Nimbaro",
      stage: "King",
      color: "#e8ecf4",
      belly: "#2a3548",
      radius: 24,
      base: { maxHp: 210, speed: 170, magnet: 102, damage: 1.3 },
      signatureWeapon: "shiverSwipe",
      evolutions: [
        {
          to: "nimborus",
          kind: "standard",
          minLevel: 22,
          minFood: 75,
          minHappiness: 75,
          minHpRatio: 0.6
        }
      ]
    },
    nimborus: {
      id: "nimborus",
      name: "Nimborus",
      stage: "Emperor",
      color: "#b8c4d4",
      belly: "#6aa0d0",
      radius: 26,
      base: { maxHp: 270, speed: 175, magnet: 114, damage: 1.5 },
      signatureWeapon: "slushHunter",
      evolutions: []
    }
  };

  var STARTERS = ["plub", "nimb"];

  /* Egg-pick options. `line` matches SPECIES.line and the knight id. */
  var EGGS = [
    { id: "plub", name: "Plub Line", egg: "eggform_plub", hatch: "plubi", frame: "egg_08", blurb: "Hatches into Plubi, then Plubel, then Plub." },
    { id: "nimb", name: "Nimb Line", egg: "eggform_nimb", hatch: "nimbi", frame: "egg_09", blurb: "Hatches into Nimbi, then Nimbin, then Nimb." }
  ];

  /* The egg always hatches at exactly `time` seconds (no shortcuts).
   * No enemies spawn until `enemyLead` seconds before the hatch, then the
   * opening wave floods in (`openingFlood` Belin). */
  var HATCH = {
    time: 8,             /* Nov 20: 8 s, the same as a respawned egg (RESPAWN.hatchSec) */
    enemyLead: 1,
    openingFlood: 4,
    feedBonus: 0,
    protectBonus: 0,
    protectRadius: 90
  };

  /* Hold-E rescue. Solo mode (starting party size 1) gets one self-revive
   * charge per round after a terminal death. Party mode (humans + configured
   * CPU teammates >= 2 at start) is teammate-only, needs 2 living, no self
   * or last-survivor exception. */
  var PARTY_REVIVE = {
    hold: 3,
    radius: 80,
    hpRatio: 0.4,
    keeperHpRatio: 0.5,
    minLiving: 1           /* 17z33 (Isaac): the last one standing can pick a friend up (was 2: no last-survivor revive) */
  };
  /* Survival, Open World (17z33, Isaac). Alone, one death ends the run. With friends you go down and a timer
   * starts: first `first` seconds, `more` longer each time after. A friend who reaches your partner before it runs
   * out revives you where you fell, slime and all; if it runs out, you start over near the start as a fresh egg
   * (modes-sim.js _respawn). Everyone down at once: the run is over. */
  /* 17z33 (Isaac): 45 s to reach a downed friend (was 15), still 20 s more each later fall; the downed player can opt out and respawn as an egg at once */
  var DOWN_TIMER = { first: 45, more: 20 };

  /* Mission weather (the list of skies and their numbers) lives in js/weather.js. */

  var LINES = {
    plub: { egg: "eggform_plub", seedling: "plubi", training: "plubel", knight: "plub", baron: "plubar" },
    nimb: { egg: "eggform_nimb", seedling: "nimbi", training: "nimbin", knight: "nimb", baron: "nimbor" }
  };

  var ENEMIES = {
    belin: {
      id: "belin",
      name: "Belin",
      role: "swarm",
      color: "#c9b7e8",
      accent: "#4a3560",
      radius: 11,
      hp: 18,
      speed: 108,
      damage: 8,
      xp: 3,
      contactCd: 0.55
    },
    brim: {
      id: "brim",
      name: "Brim",
      role: "bruiser",
      color: "#c4a06a",
      accent: "#3a2a18",
      radius: 15,
      hp: 48,
      speed: 78,
      damage: 14,
      xp: 7,
      contactCd: 0.6
    },
    bel: {
      id: "bel",
      name: "Bel",
      role: "fast",
      color: "#6a6a8a",
      accent: "#e8e8f0",
      radius: 13,
      hp: 32,
      speed: 128,
      damage: 12,
      xp: 8,
      contactCd: 0.5,
      fly: true
    },
    bolbum: {
      id: "bolbum",
      name: "Bolbum",
      role: "boss",
      color: "#c43a3a",
      accent: "#2a1010",
      radius: 34,
      hp: 520,
      speed: 70,
      damage: 24,
      xp: 60,
      contactCd: 0.7,
      elite: true,
      boss: true
    }
  };

  /* Wave timeline: at `at` seconds, these spawn rates (seconds per spawn) apply.
   * Later entries replace earlier ones. Bosses use `bossEvery` after `bossAt`.
   */
  var WAVES = [
    { at: 0, rates: { belin: 2.2 }, cap: 6, hpMul: 0.75, dmgMul: 0.7, spdMul: 0.9 },
    { at: 24, rates: { belin: 1.25 }, cap: 12, hpMul: 0.85, dmgMul: 0.85, spdMul: 0.95 },
    { at: 50, rates: { belin: 0.7, brim: 2.8 }, cap: 28, hpMul: 1, dmgMul: 1, spdMul: 1 },
    { at: 90, rates: { belin: 0.55, brim: 1.8, bel: 2.4 }, cap: 52, hpMul: 1.35, dmgMul: 1.12, spdMul: 1.08 },
    { at: 150, rates: { belin: 0.42, brim: 1.3, bel: 1.6 }, cap: 64, hpMul: 1.6, dmgMul: 1.2, spdMul: 1.12 },
    { at: 240, rates: { belin: 0.32, brim: 0.95, bel: 1.15 }, cap: 76, hpMul: 2.0, dmgMul: 1.3, spdMul: 1.16 },
    { at: 360, rates: { belin: 0.26, brim: 0.75, bel: 0.9 }, cap: 88, hpMul: 2.6, dmgMul: 1.42, spdMul: 1.2 }
  ];

  var BOSSES = { firstAt: 75, every: 90, type: "bolbum", hpScalePer: 0.45 };

  /* Rare late-game field Emperors (not bosses). Tunable. Challenge in late waves should come from Kings, not Emperor density. */
  var EMPEROR_SPAWN = {
    /* Field Emperors (the big roaming ones). Really rare for the first three
     * years: from Winter of Year 1 one may show up once a season. From Year 4
     * (about 97 min) they come often, two at a time. Always brutal.
     * 17z33: in 486 s seasons (were 1080 / 4320 / 360 for 360 s seasons). */
    firstAt: 1458,
    rareUntil: 5832,
    rareEvery: 486,
    rareChance: 0.3,
    interval: 40,
    cooldown: 55,
    maxOnScreen: 2,
    hpMul: 9,
    dmgMul: 1.6,
    spdMul: 1.08,
    includeEmperorPlus: true
  };

  /* Crowned slimes (Dec 1, Isaac): a really big slime with a crown that roams the land, a mini boss.
   * It can be any kind of wild slime that is about at the time. It wanders until somebody comes
   * close or hits it, then it fights; lose it and it goes back to wandering.
   *   firstAt / every / chance   from firstAt seconds, one roll every `every` seconds
   *   maxAlive / cooldown        how many at once, and the wait after one appears
   *   hpMul / dmgMul / spdMul    against the same slime uncrowned
   *   size / minRadius / look    body size in the rules (and the least it can be) / how much bigger it is drawn
   *   gait / lurch               how it moves: it gathers up and surges forward `gait` radians a second, bulging `lurch` wide as it goes
   *   aggro / forget / hold      how close wakes it / how far away it gives up the chase / seconds it keeps coming after a hit
   *   roam / roamSpeed / leave   how far each stroll goes / its strolling pace / this far from everyone it is gone
   *   xpOrbs / xpMul / bits      what it pays: a ring of XP orbs and a pile of Drops */
  /* The horde (Dec 1, Isaac: "you can gather quite a few slimes following you around... relatively easy
   * to acquire and to lose"). js/net/horde-sim.js.
   *   slots     bought with status points in the Status window: the nth slot costs slotCost[n]. Up to
   *             maxSlots that way; the Room for More card adds its own on top.
   *   cost      slots a slime takes, by its rank (0 Seedling I ... 5 Emperor). Small = 1 slot, big = 2+.
   *   recruit   with room for it, a slime you (or your horde) beat lies there for waitSec: walk up, press E.
   *             Never one of a higher rank than your partner, a boss, a Crowned slime or anything special.
   *   lost      a follower that falls is gone, and its slots are free again.
   *   dmgMul/hpMul  a follower against a wild one of its own kind. small/big/tough: what one level of a
   *             horde card adds (skill-tree.js HORDE_PASSIVES: Small Fry, Big Bruisers, Thick Skins; Room for More adds a slot).
   *   leash     farther from you than this and it is brought back to your side. */
  var HORDE = {
    maxSlots: 6, slotCost: [3, 4, 6, 8, 10, 12],
    cost: [1, 1, 2, 3, 4, 5],
    waitSec: 14, range: 92,
    dmgMul: 1.4, hpMul: 1.6, small: 0.08, big: 0.08, tough: 0.06,
    leash: 1000, ring: [86, 58]
  };

  /* Wild hordes (Dec 1, Isaac: "random hordes of slimes roaming around"). js/net/horde-sim.js.
   * Now and then a band of the wild slimes that are about gathers out of sight and roams the land together.
   * It keeps moving as one until somebody comes close or hits one of them: then all of it comes for you.
   * Shake it off for `calm` seconds and it gathers up and roams on. Beat the last one for `bits` + XP.
   *   firstAt/every/chance/cooldown/maxAlive   when one may turn up (its own dice)
   *   size [min, max], kinds: how many different kinds at most    spawnAt: how far from you it gathers
   *   aggro/forget/calm/leave   like a Crowned slime's    roam/roamSpeed: how far a leg is, how fast it walks */
  var WILD_HORDE = {
    firstAt: 120, every: 40, chance: 0.6, cooldown: 100, maxAlive: 2,
    size: [6, 10], kinds: 2, spawnAt: 780, ring: 30,
    aggro: 230, forget: 620, calm: 6, leave: 2600,
    roam: 520, roamSpeed: 0.5, legSec: [7, 13],
    bits: 30, xpOrbs: 6, xpMul: 1.2
  };

  var CROWNED = {
    firstAt: 150, every: 60, chance: 0.5, maxAlive: 1, cooldown: 150,
    hpMul: 6, dmgMul: 1.35, spdMul: 0.85,
    size: 1.6, minRadius: 23, look: 1.9,
    gait: 3.0, lurch: 0.12,
    aggro: 210, forget: 560, hold: 6,
    roam: 420, roamSpeed: 0.45, leave: 2400,
    xpOrbs: 8, xpMul: 1.5, bits: 40
  };

  /* Slow, deliberate leveling (Nov 13): the curve is much steeper than
   * a typical survivors game so each level — and each evolution — is earned. */
  var XP = {
    base: 9,
    power: 1.78,
    orbValue: 4,
    debugXpMul: 12
  };

  /* Hit knockback: every hit gives the enemy a short shove away from the
   * attack. `scale` turns a weapon's knockback value into launch speed;
   * the shove eases out over ~0.2s. Bosses and Emperors are much heavier. */
  var KNOCKBACK = { scale: 22, min: 10, decay: 11, bossMul: 0.3, emperorMul: 0.15, eliteMul: 0.6, maxSpeed: 520, stun: 0.12,
    /* Push strength by the attacker's stage: Sprout, Squire, Knight,
     * Baron, King, Emperor. Weak at first, grows as you evolve. */
    stageMul: [0.3, 0.5, 0.75, 1.0, 1.25, 1.5] };

  var PLAYER = {
    pickupRadius: 18,
    iFrame: 0.7,
    /* No health comes back on its own (restRegen 0; it was 3% a second after 3 s
     * without a hit). Healing is food, the ranch, drops, the Recovery skill
     * (skill-tree.js "rg") and a Water ally's passive. */
    restAfter: 3,
    restRegen: 0,
    invulnFlash: 0.08
  };

  var SAVE_KEY = "dbh_save_v1";

  var PALETTE = {
    ink: "#1a1230",
    night: "#071224",
    bg0: "#0c1c28",
    bg1: "#10261e",
    teal: "#34c8c0",
    mint: "#7cf0c0",
    gold: "#f0c020",
    orange: "#f07818",
    fire: "#ff6030",
    cream: "#ffe9b8",
    grid: "rgba(52,200,192,0.10)",
    xp: "#7cf0c0",
    meat: "#e85a4a",
    toy: "#ffb0e0",
    hud: "#e8f0f8"
  };

  var FX = {
    particleCap: 220,
    particleCapLow: 70,
    trailInterval: 0.028
  };

  function xpForLevel(level) {
    var early = PACING.jobEarly[(level | 0) - 1];
    return Math.max(1, Math.round((XP.base * Math.pow(level, XP.power) + 8 * level) * (early || 1)));
  }

  /* 17z33 (Isaac): how much hunger and misery are holding the partner back right now. Grows step by step
   * (5% of the way at a time) as the belly empties below hungryAt or happiness falls below miseryAt, and
   * stops at the floor: an empty belly and zero happiness can't get any worse. Never costs health.
   * speed / damage / rate are multipliers (rate: attacks per second). */
  function carePenalty(fullness, happiness) {
    var C = CARE, HF = C.hungerFloor || {}, MF = C.miseryFloor || {}, hAt = C.hungryAt || 35, mAt = C.miseryAt || 40;
    var h = Math.max(0, Math.min(1, (hAt - (fullness || 0)) / hAt)), m = Math.max(0, Math.min(1, (mAt - (happiness || 0)) / mAt));
    h = Math.round(h * 20) / 20; m = Math.round(m * 20) / 20;
    function at(floor, k, t) { return 1 - (1 - (floor[k] != null ? floor[k] : 1)) * t; }
    return { hunger: h, misery: m, key: Math.round(h * 20) + "." + Math.round(m * 20),
      speed: at(HF, "speed", h) * at(MF, "speed", m), damage: at(HF, "damage", h) * at(MF, "damage", m), rate: at(HF, "rate", h) * at(MF, "rate", m) };
  }

  function happinessTier(value) {
    var i;
    for (i = 0; i < HAPPINESS_TIERS.length; i++) {
      if (value >= HAPPINESS_TIERS[i].min) return HAPPINESS_TIERS[i];
    }
    return HAPPINESS_TIERS[HAPPINESS_TIERS.length - 1];
  }

  function waveAt(time) {
    var found = WAVES[0];
    var i;
    for (i = 0; i < WAVES.length; i++) {
      if (time >= WAVES[i].at) found = WAVES[i];
    }
    return found;
  }

  global.DBH = {
    CARE: CARE,
    HAPPINESS_TIERS: HAPPINESS_TIERS,
    WEAPONS: WEAPONS,
    STAT_UPGRADES: STAT_UPGRADES,
    SPECIES: SPECIES,
    STARTERS: STARTERS,
    EGGS: EGGS,
    HATCH: HATCH,
    PARTY_REVIVE: PARTY_REVIVE,
    LINES: LINES,
    ENEMIES: ENEMIES,
    WAVES: WAVES,
    BOSSES: BOSSES,
    EMPEROR_SPAWN: EMPEROR_SPAWN,
    CROWNED: CROWNED,
    DIRECT: DIRECT,
    HORDE: HORDE,
    WILD_HORDE: WILD_HORDE,
    XP: XP,
    PLAYER: PLAYER,
    KNOCKBACK: KNOCKBACK,
    KEEPER: KEEPER,
    FOOD: FOOD,
    rollFoodKind: rollFoodKind,
    RARE_FOODS: RARE_FOODS,
    SPEEDS: SPEEDS,
    TRAIN_FX: TRAIN_FX,
    vegBoosts: vegBoosts,
    VEG_MAX: VEG_MAX,
    CROPS: CROPS,
    CROP_ORDER: CROP_ORDER,
    SEED_DROP: SEED_DROP,
    seedId: seedId,
    cropOfSeed: cropOfSeed,
    isSeed: isSeed,
    rollSeedKind: rollSeedKind,
    DIET: DIET,
    dietOf: dietOf,
    gardenPlots: gardenPlots,
    cropStage: cropStage,
    LEASH: LEASH,
    PACING: PACING,
    LEVEL_PAUSE: LEVEL_PAUSE,
    SKILL_CARDS: SKILL_CARDS,
    TERRAIN: TERRAIN,
    STORM: STORM,
    LIVING: LIVING,
    NESTS: NESTS,
    LEVELS: LEVELS,
    SIM_LOD: SIM_LOD,
    MODES: MODES,
    favouriteFood: favouriteFood,
    isFavourite: isFavourite,
    dislikedFood: dislikedFood,
    isDisliked: isDisliked,
    foodFill: foodFill,
    SIEGE: SIEGE,
    VERSUS: VERSUS,
    BLOODLINE: BLOODLINE,
    EXPEDITION: EXPEDITION,
    RESPAWN: RESPAWN,
    BOUNTY: BOUNTY,
    NEMESIS: NEMESIS,
    FACTIONS: FACTIONS,
    PVP: PVP,
    ALLY_GROWTH: ALLY_GROWTH,
    WAR: WAR, WARPLAY: WARPLAY, WAREND: WAREND, WARFRONT: WARFRONT,
    RIVAL: RIVAL,
    PLAGUE: PLAGUE,
    WORLD_EVENTS: WORLD_EVENTS,
    DOWN_TIMER: DOWN_TIMER,
    /* where the ranch partner walks this frame: { mx, my, moving } (farm.js and progression.js both use it) */
    farmFollow: function (x, y, mx, my, dt, cfg) {
      var f = (cfg && cfg.follow) || { gap: 84, leash: 120 }, dx = x - mx, dy = y - my, d = Math.sqrt(dx * dx + dy * dy), tx, ty, k;
      if (d <= f.leash) return { mx: mx, my: my, moving: false };
      tx = x - dx / d * f.gap; ty = y - dy / d * f.gap;
      k = Math.min(1, 3.2 * dt);
      return { mx: mx + (tx - mx) * k, my: my + (ty - my) * k, moving: true };
    },
    RANK: RANK,
    LAB: LAB,
    DAILY: DAILY,
    CURSES: CURSES,
    DEX: DEX,
    SLIMEPOD: SLIMEPOD,
    HATCH_LIFE: HATCH_LIFE,
    HOME: HOME,
    MEMORY: MEMORY,
    ITEMS: ITEMS,
    TROPHY: TROPHY,
    GRASSFIRE: GRASSFIRE,
    STATUS: STATUS,
    GROUND_STRIKE: GROUND_STRIKE,
    LORD: LORD,
    REGION: REGION,
    FEUD: FEUD,
    ALLY: ALLY,
    SHINY: SHINY,
    BURST: BURST,
    LAVA: LAVA,
    PACKS: PACKS,
    FAINT: FAINT,
    NEGLECT: NEGLECT,
    SAVE_KEY: SAVE_KEY,
    PALETTE: PALETTE,
    FX: FX,
    xpForLevel: xpForLevel,
    happinessTier: happinessTier, carePenalty: carePenalty,
    waveAt: waveAt,
    /* End-of-round survivor brawl. everyLevels: 1 = after every level-up, 3 = every third. */
    /* What morphing gives on the spot, per morph (hatching does
     * not count): attack, attack rate and partner speed, on top of the new
     * form's bigger health. */
    /* The keeper's (base) level: the same XP gems as the partner, `xpMul`
     * times the requirement (7 since Nov 18; it was 3.5). Status points and what the six stats do follow
     * the classic RPG rules in js/ro-stats.js. Wiped when the run ends. */
    KEEPER_LEVEL: { xpMul: 7, luckyEvoPer: 0.004, luckyEvoMax: 0.25 },
    /* Eggs beyond the five starters open by defeating that Seedling in the wild:
     * `first` for the first egg won, `step` more for each one after. */
    EGG_UNLOCK: { first: 1000, step: 250, starters: ["plub", "nimb", "pomi", "morbi", "brimi"] },
    EVO_BOOST: { damage: 0.08, cooldown: 0.03, speed: 0.03, minHpRatio: 0.75, maxCount: 6 },
    /* 17z33 (Isaac): the morph cinema (game.js): how long it plays, when the flash comes, how soon it can be
     * skipped, the most the sim holds the keeper out of the fight if the client never says it is over, the grace after */
    EVO_CINE: { secs: 4.8, flashAt: 3.0, skipAfter: 0.8, max: 6.5, grace: 0.6 },
    /* Saying "not yet": the offer returns after this many levels, and each
     * wait hands out ONE of these at random. Small on purpose. */
    EVO_HOLD: {
      everyLevels: 5,
      perks: [
        { id: "tough", stat: "hp", mul: 1.05, label: "Tough: +5% health" },
        { id: "keen", stat: "dmg", mul: 1.04, label: "Keen: +4% attack" },
        { id: "quick", stat: "cd", mul: 0.97, label: "Quick: attacks 3% faster" },
        { id: "nimble", stat: "spd", mul: 1.04, label: "Nimble: +4% speed" },
        { id: "greedy", stat: "magnet", mul: 1.12, label: "Greedy: pulls drops from farther" }
      ]
    },
    /* Nov 21: no brawl screen, ever. PvP is the real-time fight out on the map (pvp-sim.js),
     * the same as meeting any other slimes: you keep walking your keeper with WASD and your
     * partners just fight. The brawl code stays for its tests; nothing in a run starts one. */
    BRAWL_OFF: true,
    BRAWL_CFG: {
      everyLevels: 1,
      minLevel: 2,
      skipEgg: true,
      /* Dynamic party: 1..N humans + optional CPU. Default 0 bots — solo is the base game. */
      slots: null,
      botCount: 0,
      botCountMax: 5,
      partyCap: 6,
      maxPlayers: 6,
      soloMode: "skip", /* "skip" | "bonus" when fewer than 2 fighters */
      soloBonusSeconds: 12,
      oddsSeconds: 4.2,
      reviveSeconds: 2.4,
      resultSeconds: 3.2,
      maxFightSeconds: 40,
      arenaW: 720,
      arenaH: 520,
      arenaD: 520,
      baseHp: 96,
      baseDamage: 11,
      regenPerSec: 2.2,
      attackCd: 0.48,
      dashCd: 3.0,
      alwaysDownBots: 1
    },
    /* Slime Ranch intermission (ids 14, 17). Visit gaps are battle-time intervals 3, 6, 10, then +4 minutes — not absolute due-stamps at t=3/6/10. */
    FARM_CFG: {
      /* Nov 20: the ranch is visited when you choose (the "Ranch" button, G), not on a timer. The world
       * keeps going while you're there; you can't go with an enemy within blockRadius, and it takes
       * chargeSec of standing still to get there. You come back where you left. */
      onDemand: true, blockRadius: 380, chargeSec: 2, returnShield: 2,
      intervalMinutes: [3, 6, 10],
      intervalPlus: 4,
      stayCapSeconds: 120,
      noTimeLimit: true,           /* 17z33: stay as long as you like (the world goes on; the belly empties); leave by the gate */
      exitGate: { y: 784, reach: 66 },
      warnAt: [15, 5],
      petJoy: 8,
      petRadius: 58,
      /* 17z33 (Isaac): the partner hangs back, so feeding means walking up to it. It only follows once you're
       * `leash` away, and stops `gap` from you (outside petRadius); walk up to it and it stays put. */
      follow: { gap: 84, leash: 120 },
      trainJoy: 6,
      trainBond: 10,
      trainCooldown: 0,   /* no wait between training sessions (Nov 18) */
      fullnessDecayPerSec: 0.85,
      hungerDrainMult: 0.05,
      careMistakeFullnessRatio: 0.30,
      careMistakeJoyHit: 8,
      careMistakeBondHit: 6,
      exitHungerPrompt: "icon",
      /* Enlarged fenced yard. Stations sit in the infield; the agility
       * track is a black ring just inside the fence (see farm.js trackGeom). */
      /* 17z33: training runs on food and on getting out there.
       *  - each session costs its station's fullnessCost of the belly (a quarter; play: a tenth); it won't
       *    start under trainMinFull
       *  - fresh sessions (fresh.max, you start with fresh.start) pay in full; one comes back for every
       *    fresh.killsPer wild slimes beaten out in the world. Without one, a session pays fresh.tired
       *    (less each time) until you go and fight
       *  - every ranch gate your side holds (a nest you've taken over: farm-gates.js) adds gateBonus to
       *    what training gives, up to gateBonusMax more (double) */
      trainMinFull: 33, gateBonus: 0.1, gateBonusMax: 1.0,
      fresh: { max: 3, start: 3, killsPer: 10, tired: [0.7, 0.45, 0.25] },
      stations: {
        /* 17z33: a planned yard: the cottage at the top, a stone plaza in the middle, the training yard to
         * the west (chalkboard and punching bag), the play lawn to the east, the garden to the south */
        bag:   { id: "bag",   x: 470, y: 390, stat: "offense",       label: "Punching bag", gain: 12, diminish: 0.65, timeCost: 6, fullnessCost: 25, radius: 48 },
        board: { id: "board", x: 235, y: 390, stat: "intelligence",  label: "Chalkboard",    gain: 12, diminish: 0.65, timeCost: 6, fullnessCost: 25, radius: 48 },
        track: { id: "track", x: 1248, y: 420, cx: 660, cy: 420, rx: 588, ry: 328, width: 44, inset: 30, lapsTarget: 1.25, stat: "agility", label: "Running track", gain: 12, diminish: 0.65, timeCost: 8, fullnessCost: 25, radius: 36 },
        bond:  { id: "bond",  x: 975, y: 380, stat: "bond",          label: "Play station",  gain: 10, diminish: 0.7,  timeCost: 8, fullnessCost: 10, radius: 54 }
      },
      /* Vegetable garden: plots in the south infield (see farm-art.js). */
      garden: { x: 494, y: 530, cols: 3, rows: 2, plotW: 96, plotH: 58, gapX: 22, gapY: 20, radius: 46 },
      yardW: 1320,
      yardH: 820,
      shed: { x: 590, y: 196, w: 140, h: 90 },
      heal: {
        hp: 0.2,
        keeperHp: 0.2,
        /* 17z33 (Isaac: left AFK for 5 minutes, came back to ~30 heals round him): fewer, and not at your feet.
         * Kills drop one less often; the world's own heal comes every 30 s (was 9), lands 7-15 tiles away
         * (was 2-5), not while 2 are already lying near you; and an untaken heal fades after a minute */
        dropChance: 0.15,
        eliteChance: 0.4,
        bossChance: 1,
        worldEvery: 30,
        worldNear: [340, 720],
        worldMax: 2,
        life: 60
      }
    },
    /* Battle clock counts down, then up in red. Spawn ramp is overtime only. */
    /* The battle clock counts up from 0:00. Difficulty comes from the
     * seasons (js/seasons.js), not from an overtime ramp. */
    BATTLE_CFG: {
      countUp: true,
      duration: 600,
      overtime: false,
      overtimeRamp: 0,
      overtimeRampMax: 1
    },
    /* Persistent post-brawl currency (not the in-run Drops purse). */
    GOOCOINS: {
      name: "Goo Coins",
      winReward: 8,
      betPool: 6,
      minBetPayout: 1
    },
    FARM_HUNGER_DRAIN_MULT: 0.05
  };
})(window);

/* Slime Time: what players read for a stage or a type. The game's own keys (Knight, Baron, Pure...) stay as
 * they are in the data and the rules; anything shown on screen goes through DBH.rank() / DBH.attrName(). */
(function (root) {
  var D = root.DBH; if (!D) return;
  D.RANK_NAME = { "Seedling": "Sprout", "Seedling I": "Sprout", "Fresh": "Sprout", "Squire": "Squire", "Seedling II": "Squire", "Seedling II (Squire)": "Squire",
    "Knight": "Knight", "Young (Knight)": "Knight", "Warden": "Warden", "Baron": "Baron", "Grown (Baron)": "Baron",
    "King": "King", "Full (King)": "King", "Emperor": "Emperor", "King (Emperor)": "Emperor", "Emperor+": "High Emperor", "King (Emperor+)": "High Emperor" };
  D.rank = function (s) { return (s != null && D.RANK_NAME[s]) || s || ""; };
  D.ATTR_NAME = { Pure: "Pure", Plague: "Blight", Feral: "Wild" };
  D.attrName = function (a) { return (a != null && D.ATTR_NAME[a]) || a || ""; };
})(window);
