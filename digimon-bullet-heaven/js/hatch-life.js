/* Digi Night: life in the Hatchery (17z33, Isaac: "the biomes and the Hatchery are the main focal points ... the
 * Hatchery almost a game of its own ... everything accessible right there, from the Digimon on the stand").
 * Config: data.js HATCH_LIFE. Kept on each slot's egg (e.care) and on the Hatchery (H.treats, H.visitor, H.hall).
 *
 *   Care      Once it hatches it has needs: Hunger, Mood, Energy and Mess. They drift in real time, also while
 *             you're away (nothing ever dies: a need left at the bottom counts as a care mistake). Feed, give a
 *             treat, clean up, play, train, put it to bed: all from buttons under it.
 *   Personality  Brave, Gentle, Lazy, Smart, Cheerful or Grumpy grows out of how you raise it, and changes how it
 *             fights in a run (net/mission-sim.js _gear reads it).
 *   Training  each session teaches it a stat point (it slacks off now and then when it's unhappy), up to a cap
 *             per stage; they come with it into a run.
 *   Digivolving  care bends it, never shown: care mistakes pull toward the neglect forms; a stage raised without
 *             a mistake and in good spirits can open a form it could never reach in a run (a Hatchery-only path).
 *             Its personality leans it toward some elements.
 *   Biomes    every run brings home treats from the biomes you spent time in (more from your side's), and the
 *             more land your side holds, the more data the run pays. A treat pulls its next digivolution toward
 *             that biome's element.
 *   Visitors  after a run a wild Digimon from a biome you were in may come by with a gift, a trade, an egg or a
 *             challenge for the one on the stand.
 *   Hall of Fame  a fully grown one (Champion) can retire instead of going into a run: it joins the Hall, its line
 *             gains a trait, and every one in the Hall makes runs pay a little more data.
 * The rules are plain functions of (H, egg, now) so scripts/hatch-life-test.js can drive them. */
(function (root) {
  "use strict";
  var D = root.DBH = root.DBH || {};
  function C() { return D.HATCH_LIFE; }
  var NEEDS = ["hunger", "mood", "energy"];
  var STATS = ["str", "agi", "vit", "int", "dex", "luk"], STAT_NAME = { str: "STR", agi: "AGI", vit: "VIT", int: "INT", dex: "DEX", luk: "LUK" };
  var STAT_TEXT = { str: "Power drills", agi: "Running", vit: "Endurance", int: "Puzzles", dex: "Target practice", luk: "Games of chance" };
  /* the elements each personality leans toward when it digivolves */
  var LEAN = { brave: ["fire", "beast"], gentle: ["holy", "nature"], lazy: ["slime", "water"], smart: ["machine", "ice"], cheerful: ["wind", "nature"], grumpy: ["dark"] };
  function clamp(v) { return Math.max(0, Math.min(100, v)); }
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
    if (!e || !(e.stage >= 1)) return { ok: false, msg: "It hasn't hatched yet. Feed the egg data to hatch it." };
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
      if (trainTotal(e) >= cap) return { ok: false, msg: "It's learned all it can as a " + (["Baby", "In-Training", "Rookie", "Champion"][e.stage - 1] || "") + ". It can learn more after it digivolves." };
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
    /* a clean stage in good spirits: a path only the Hatchery knows (In-Training and up) */
    if (e.stage >= 2 && c.mist === 0 && c.moodN > 30 && avgMood(c) >= S.hatchOnly) {
      var extra = hatchOnly(e.form, pers, e.stage, out, ctx);
      if (extra) out.push({ to: extra, kind: "hatchery", w: ctx.standard * 1.3 });
    }
    return out;
  }
  /* the Hatchery-only form for this one and this personality: a Digimon of the next stage, of an element it
     leans to (or its own), that no ordinary branch from it reaches. The same every time for the same pair. */
  function hatchOnly(form, pers, stage, out, ctx) {
    var T = ctx.tree(), S = D.SPECIES || {}, want = (LEAN[pers] || []).concat([ctx.fam(form)]), have = {}, pool = [], k;
    if (!T || !T.species) return null;
    out.forEach(function (o) { have[o.to] = 1; });
    ((T.branches && T.branches[form]) || []).forEach(function (b) { if (b && b.to) have[b.to] = 1; });
    for (k in T.species) if (S[k] && !have[k] && ctx.stageOf(k) === stage && want.indexOf(ctx.fam(k)) >= 0 && T.species[k].stage !== "Armor") pool.push(k);
    if (!pool.length) return null;
    pool.sort();
    return pool[h32(form + "|" + (pers || "-")) % pool.length];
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
    for (k in E) if (!E[k].boss && D.biomes && D.biomes.homeOf && D.biomes.homeOf(k) === b && /Rookie|Champion/.test(E[k].stageDisplay || "") && D.SPECIES && D.SPECIES[k]) pool.push(k);
    pool.sort();
    return pool.length ? pool[Math.floor(rng() * pool.length)] : "gabumon";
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
      if ((H.data[o.give] || 0) < o.giveN) return { ok: false, msg: "You don't have " + o.giveN + " of that data any more." };
      H.data[o.give] -= o.giveN; H.data[o.el] = (H.data[o.el] || 0) + o.data; H.treats[v.biome] = (H.treats[v.biome] || 0) + o.treats;
      H.visitor = null; return { ok: true, msg: "Traded! +" + o.data + " data and a " + L.treats.list[v.biome][0] + "." };
    }
    if (v.kind === "egg") {
      if ((coinsHave || 0) < o.coins) return { ok: false, msg: "It wants " + o.coins + " DigiCoins for it." };
      H.eggLead = true; H.visitor = null;
      return { ok: true, msg: "You got its egg! The next new egg in your Hatchery will be Rare or better.", coins: -o.coins };
    }
    /* a challenge for the one on the stand */
    if (!e || !(e.stage >= 2)) return { ok: false, msg: "It wants to test a Digimon that's at least In-Training." };
    c = tick(e);
    if (c.asleep) return { ok: false, msg: "Yours is asleep. Wake it up first." };
    if (c.energy < 30) return { ok: false, msg: "Yours is too tired to take it on." };
    chance = Math.max(0.15, Math.min(0.85, 0.25 + 0.1 * e.stage + 0.02 * trainTotal(e) + (c.mood - 50) / 300 + (e.pers === "brave" ? 0.08 : 0)));
    win = rng() < chance;
    c.energy = clamp(c.energy - 25);
    H.visitor = null;
    if (win) {
      s = STATS[Math.floor(rng() * STATS.length)]; c.train[s] = (c.train[s] || 0) + 1; c.mood = clamp(c.mood + 10);
      return { ok: true, win: true, msg: "Yours won! It learned from the fight: +1 " + STAT_NAME[s] + ", and the visitor paid " + o.coins + " DigiCoins.", coins: o.coins };
    }
    c.mood = clamp(c.mood - 10);
    return { ok: true, win: false, msg: "Yours lost this time, and it's a bit down about it. Train it up and try the next one." };
  }
  function visitorText(v) {
    var L = C(), o = v.offer, T = L.treats.list[v.biome] || ["treat"], el = D.hatchery && D.hatchery.typeName ? D.hatchery.typeName(o.el) : o.el;
    if (v.kind === "gift") return ["A gift from " + biomeName(v.biome), "It heard you've been looking out for its home and brought " + o.treats + " " + T[0] + "s and " + o.data + " " + el + " data.", "Thank it", null];
    if (v.kind === "trade") return ["A trade", "It'll swap " + o.data + " " + el + " data and a " + T[0] + " for " + o.giveN + " of your " + (D.hatchery ? D.hatchery.typeName(o.give) : o.give) + " data.", "Trade", "No thanks"];
    if (v.kind === "egg") return ["An egg it found", "It found an egg near " + biomeName(v.biome) + " and will part with it for " + o.coins + " DigiCoins. Your next new egg would be Rare or better.", "Buy it (" + o.coins + ")", "No thanks"];
    return ["A challenge", "It wants to test the Digimon on your stand. Win and yours learns something from the fight (+1 stat) and gets " + o.coins + " DigiCoins; lose and it sulks for a bit.", "Accept", "Not now"];
  }

  /* ---------- the Hall of Fame ---------- */
  function retire(H, e, rules, rng) {
    var L = C(), BL, entry, t = null, c;
    if (!e || e.stage < 4) return { ok: false, msg: "Only a fully grown one (a Champion) can retire." };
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
      h = "<h3 class='hl-title'>Care</h3>" + (e ? "<div class='hl-egg'><i aria-hidden='true'>🥚</i><p>Feed the egg data (on the right) to hatch it.</p><small>Once it hatches you'll look after it here: feed it, play, train, clean up, put it to bed.</small></div>" : "");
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
    try { g.save(); g.translate(36, 66); var sp = D.SPECIES[v.form], st = sp && (sp.stageKey || sp.stage); g.scale(st === "Rookie" ? 1.4 : 0.8, st === "Rookie" ? 1.4 : 0.8); D.sprites.drawPartner(g, v.form, 0, 0, -1, 1, 0, false, false, false); g.restore(); } catch (er) {}
  }
  function renderTreats(H) {
    var box = $("hatch-treats"); if (!box) return;
    var L = C(), b, h = "", any = false;
    for (b in L.treats.list) if ((H.treats || {})[b] > 0) { any = true; h += "<span class='hl-treat'><b>" + esc(L.treats.list[b][0]) + "</b> ×" + H.treats[b] + "</span>"; }
    var hm = hallMul(H);
    box.innerHTML = "<p class='hatch-sub'>Treats from the biomes</p><div class='hl-treats'>" + (any ? h : "<span class='blood-none'>None yet: a run brings them home from each biome you spend a few minutes in, and one more from your side's land.</span>") + "</div>" +
      "<p class='blood-note'>The more land your side holds in a run, the more data it pays." + (hm > 1 ? " Your Hall of Fame adds +" + Math.round((hm - 1) * 100) + "% data to every run." : "") + "</p>";
  }
  function renderHallBtn(H) {
    var b = $("btn-hall"); if (!b) return;
    var n = (H.hall || []).length; b.textContent = "Hall of Fame (" + n + ")";
  }
  function openHall() {
    var H = store(), L = H.hall || [], old = $("hall-box"); if (old) old.remove();
    var box = document.createElement("div"), h; box.className = "profile-overlay"; box.id = "hall-box";
    h = "<div class='profile-box hall-card'><button type='button' class='profile-x' id='hall-x' aria-label='Close'>&times;</button><h2>Hall of Fame</h2><p class='profile-lead'>Champions you raised and retired. Each one here makes every run pay +" + Math.round(C().hall.dataPer * 100) + "% more data (up to +" + Math.round(C().hall.dataMax * 100) + "%), and each one's line gained a trait when it retired.</p><div class='hall-grid'>";
    if (!L.length) h += "<p class='blood-none'>Nobody yet. Raise one all the way to Champion, then press <b>Retire it to the Hall of Fame</b> under it.</p>";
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
