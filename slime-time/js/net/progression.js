/* DOM-free authority progression: capture, hatch, evolve, level-up,
 * shop, ranch outcomes, and brawl bets / revive / payouts.
 * Clients submit intent only. Costs, preconditions, stat gates, and
 * hidden-tier legendary entitlement are validated here.
 * No document, no ports, no cloud.
 */
(function (global) {
  "use strict";
  var isNode = typeof module === "object" && module.exports;
  var root = isNode ? global : window;
  var D = (root.DBH = root.DBH || {});
  if (isNode) {
    try { if (!(D.net && D.net.rarity)) require("./rarity-sim.js"); } catch (err) {}
    try { if (!(D.net && D.net.brawl)) require("./brawl-sim.js"); } catch (err) {}
    try { if (!D.partyRules) require("../party-rules.js"); } catch (err) {}
    try { if (!D.weather) require("../weather.js"); } catch (err) {}
  }
  function rarityApi() { return (D.net && D.net.rarity) || (D.rarity) || null; }

  var INTENTS = {
    capture: 1, "horde.slot": 1, "horde.release": 1, hatch: 1, evolve: 1, "evolve.hold": 1, "element.pick": 1, "element.decline": 1, "element.menu": 1, "stat.pick": 1, reroll: 1, "branch.pick": 1, "pvp.flag": 1, "side.pick": 1, "dna.ask": 1, "dna.answer": 1, burst: 1, dash: 1, "breather.end": 1, "evo.done": 1, "prop.use": 1, "chest.open": 1, "stat.add": 1, "skill.add": 1, "skill.equip": 1, levelup: 1,
    "shop.buy": 1,
    "brawl.begin": 1, "brawl.bet": 1, "brawl.ready": 1, "brawl.conclude": 1,
    "brawl.dismiss": 1, "lifecycle.ack": 1, "shiny.guard": 1, "bag.discard": 1, "bag.use": 1, "siege.repair": 1, "siege.build": 1, "down.giveup": 1, "gear.dv": 1
  };

  var FORGED = {
    damage: 1, hurt: 1, grant: 1, grantBits: 1, setBits: 1, setHp: 1,
    heal: 1, kill: 1, setXp: 1, setFullness: 1, currency: 1, bits: 1,
    xpDelta: 1, applyDamage: 1, pickup: 1, legendaryDrop: 1,
    "brawl.settle": 1, "brawl.payout": 1, "brawl.award": 1,
    syncHost: 1, setForm: 1, grantWeapon: 1, trainGrant: 1,
    "rarity.spoof": 1, "rarity.tick": 1, "rarity.set": 1, setMood: 1, setBond: 1,
    setWindows: 1, setClock: 1, grantUnlock: 1, noteDiscovery: 1, discover: 1,
    unlock: 1, scheduleFarm: 1, scheduleBrawl: 1, "lifecycle.force": 1,
    debugSatisfy: 1, setIgnored: 1, setRarity: 1,
    "party.revive": 1, revive: 1, selfRevive: 1, forceRevive: 1,
    "weather.set": 1, "weather.force": 1
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function len(x, y) { return Math.sqrt(x * x + y * y); }

  function Progression(opts) {
    opts = opts || {};
    this.data = opts.data || D;
    this.debug = !!opts.debug;
    /* Client URL flags never set this. Only an explicit host/local-dev
     * constructor option may relax intent checks. */
    this.allowDebugIntents = opts.allowDebugIntents === true && this.debug;
    this.account = normalizeAccount(opts.account);
    this.settled = this.account.settledPayouts || {};
    this._persist = opts.persist || null;
    this._listeners = [];
    /* 17z33: each warden route asks for its own Shell Stone (shop.js) */
    if (this.data.applyShellstones) this.data.applyShellstones(this.data.EVO_TREE || (typeof EVO_TREE !== "undefined" ? EVO_TREE : null));
  }

  function normalizeAccount(raw) {
    raw = raw || {};
    var R = rarityApi();
    var disc = raw.discoveries;
    if (R && R.normalizeDiscoveries) disc = R.normalizeDiscoveries(disc);
    else disc = disc || { species: {}, edges: {} };
    return {
      gooCoins: Math.max(0, raw.gooCoins || 0),
      unlocked: raw.unlocked || {},
      equipped: raw.equipped || {},
      legendaryDropped: !!raw.legendaryDropped,
      settledPayouts: raw.settledPayouts || {},
      discoveries: disc,
      speciesUnlocks: raw.speciesUnlocks || {},
      settledDiscoveries: raw.settledDiscoveries || {}
    };
  }

  Progression.prototype.bind = function (authority) {
    this.authority = authority;
    return this;
  };

  Progression.prototype.onCommit = function (fn) { this._listeners.push(fn); };

  Progression.prototype.commitAccount = function () {
    this.account.settledPayouts = this.settled;
    this.account.settledDiscoveries = this.account.settledDiscoveries || {};
    var i, acc = this.account;
    if (this._persist) this._persist(acc);
    for (i = 0; i < this._listeners.length; i++) this._listeners[i](acc);
    return acc;
  };

  Progression.prototype.sim = function () {
    return this.authority && this.authority.sim;
  };

  Progression.prototype.player = function (id) {
    var sim = this.sim();
    if (!sim) return null;
    return (id && sim.player(id)) || sim.player(sim.localId) || sim.players[0] || null;
  };

  Progression.prototype.emit = function (ev) {
    var sim = this.sim();
    if (sim && sim.emit) sim.emit(ev);
    else if (this.authority) this.authority.events.push(ev);
  };

  Progression.prototype.isIllegal = function (msg) {
    if (!msg) return false;
    if (msg.type && FORGED[msg.type]) return true;
    if (msg.damage != null || msg.grantBits != null || msg.bitsDelta != null) return true;
    if (msg.hpSet != null || msg.xpDelta != null || msg.legendaryDrop) return true;
    if (msg.defeatedLegendary != null) return true;
    var R = rarityApi();
    if (R && R.isSpoof && R.isSpoof(msg)) return true;
    return false;
  };

  Progression.prototype.isIntent = function (type) { return !!INTENTS[type]; };

  /* Public ingress. Forged reward / form / training / capture fields are dropped. */
  Progression.prototype.act = function (intent) {
    if (!intent || !intent.type) return { ok: false, reason: "empty" };
    if (this.isIllegal(intent) || FORGED[intent.type]) {
      this.emit({ type: "rejected", reason: "client-asserted", kind: intent.type });
      return { ok: false, reason: "rejected" };
    }
    if (!INTENTS[intent.type]) return { ok: false, reason: "unknown" };
    var fn = this._handlers[intent.type];
    if (!fn) return { ok: false, reason: "unknown" };
    /* Production and URL-driven clients may not pass rolls, forced success,
     * free chips, or stat payloads. Only explicit server-side allowDebugIntents. */
    if (!this.allowDebugIntents) {
      if (intent.force || intent.roll != null || intent.chance != null || intent.free || intent.debug) {
        this.emit({ type: "rejected", reason: "forged-capture", kind: intent.type });
        return { ok: false, reason: "rejected" };
      }
      if (intent.gain != null || intent.trainStats || (intent.score != null && intent.type === "farm.trainStart")) {
        this.emit({ type: "rejected", reason: "forged-training", kind: intent.type });
        return { ok: false, reason: "rejected" };
      }
    }
    return fn.call(this, intent);
  };

  Progression.prototype._handlers = {};

  /* ---------- Shared run helpers ---------- */
  /* 17z33 (Isaac): your side shapes your partner. The route is picked as always (hidden conditions, rarer routes
   * first); but among routes it already qualifies for at the same rank, one leading to a slime at home in your
   * side's biome wins, once you've earned your place there (WARFRONT.evoMerit war merit). */
  Progression.prototype._pickEvo = function (p, stats) {
    var pe = this.data.pickEvolution, first = pe ? pe(p.form, stats) : null, T = (typeof EVO_TREE !== "undefined" && EVO_TREE) || (this.data && this.data.EVO_TREE) || null;
    var C = this.data.WARFRONT, BI = this.data.biomes, w = p.war, i, list, cm, b;
    if (!first || !p.side || p.free || !C || !BI || !BI.homeOf || !T || !T.branches || !w || w.side !== p.side || (w.m || 0) < (C.evoMerit || 50)) return first;
    if (BI.homeOf(first.to) === p.side) return first;
    list = T.branches[p.form] || []; cm = T.conditionsMet;
    for (i = 0; i < list.length; i++) {
      b = list[i];
      if (b.to && b.to !== first.to && b.priority === first.priority && BI.homeOf(b.to) === p.side && cm(b.conditions, stats)) {
        return b;
      }
    }
    return first;
  };
  Progression.prototype._evoStats = function (p) {
    var data = this.data;
    var stats = {
      level: p.level || 1,
      hpRatio: p.maxHp ? p.hp / p.maxHp : 1,
      careMistakes: p.careMistakes || 0,
      killsAttribute: p.killsAttribute || {},
      killsSpecies: p.killsSpecies || {},
      bossesBeaten: p.bossesBeaten || 0,
      faints: p.faints || 0,
      desperationTime: p.desperationTime || 0,
      partners: p.partners || [],
      items: p.items || [],
      trainStats: p.trainStats || { offense: 0, intelligence: 0, agility: 0 },
      offense: (p.trainStats && p.trainStats.offense) || 0,
      intelligence: (p.trainStats && p.trainStats.intelligence) || 0,
      agility: (p.trainStats && p.trainStats.agility) || 0,
      bondTrain: p.bondTrain || 0,
      formTime: Math.max(0, ((this.sim() && this.sim().time) || 0) - (p.formSince || 0)),
      runTime: (this.sim() && this.sim().time) || 0,
      /* times this partner has been told "not yet": in this form, and ever */
      formHolds: p.formHolds || 0,
      holdbacks: p.holdbacks || 0
    };
    if (data.rarity && data.rarity.attachStats) data.rarity.attachStats(stats, p);
    else if (rarityApi() && rarityApi().attachStats) rarityApi().attachStats(stats, p);
    return stats;
  };

  Progression.prototype._isEgg = function (form) {
    var sp = this.data.SPECIES && this.data.SPECIES[form];
    if (sp && (sp.stage === "Egg" || sp.hatchTo)) return true;
    return false;
  };

  Progression.prototype._applyForm = function (p, to, kind) {
    var data = this.data;
    var sp = data.SPECIES && data.SPECIES[to];
    if (!sp) return { ok: false, reason: "unknown-form" };
    var prev = p.form;
    var ratio = p.maxHp ? p.hp / p.maxHp : 1;
    p.form = to;
    p.formSince = (this.sim() && this.sim().time) || 0;
    p.hatchLeft = kind === "hatch" ? 0 : p.hatchLeft;
    var base = sp.base || {};
    var EB = data.EVO_BOOST || {};
    var grew = kind !== "hatch" && prev && !this._isEgg(prev);
    var hpWas = p.maxHp || 0;
    if (grew) p.evoCount = Math.min(EB.maxCount || 6, (p.evoCount || 0) + 1);
    /* a morph can come out shiny; once shiny, always shiny */
    var SH = data.SHINY, simS = this.sim(), rollS = (simS && simS.rng) || Math.random, becameShiny = false;
    /* a Prism Shard triples the chance; a Lucky Charm makes the first morph of the run 20 times likelier */
    var shMul = (simS && simS._gear ? simS._gear(p).shiny : 1) * ((p.luckyShiny && kind !== "hatch") ? p.luckyShiny : 1);
    if (simS && simS._blood && data.BLOODLINE) shMul *= 1 + data.BLOODLINE.shiny * simS._blood(p, "shiny");   /* a bloodline's Lucky Scales */
    /* 17z33: hatching can come out shiny too, at the same chance; a shiny is a little stronger in
     * everything (SHINY.evoBoost when it turned shiny morphing, SHINY.hatchBoost when it hatched shiny) */
    var hatching = kind === "hatch" && prev && this._isEgg(prev);
    if (SH && (grew || hatching) && kind !== "dna.revert" && kind !== "duel" && !p.shiny && rollS() < SH.chance * shMul) {
      p.shiny = true; becameShiny = true;
      p.shinyBoost = hatching ? (SH.hatchBoost || 0.05) : (SH.evoBoost || 0.025);
      p._statsKey = null;
      p.shinyGuardDue = 1;                          /* the shiny moment on its screen may ask for its guard once (shiny.guard) */
    }
    if (p.shiny && !p.shinyBoost) p.shinyBoost = SH ? (SH.evoBoost || 0.025) : 0.025;
    if (grew && kind !== "hatch" && kind !== "dna.revert") p.luckyShiny = 0;
    /* Dec 2: a line's lean (data.js FLAVORS), taken from the egg it hatched from */
    if (hatching && data.EGGS) {
      var fe = null, fi; for (fi = 0; fi < data.EGGS.length; fi++) if (data.EGGS[fi].egg === prev) fe = data.EGGS[fi];
      if (fe) { p.flavor = fe.flavor || null; p._statsKey = null; if (p.flavor) this.emit({ type: "flavor", id: p.id, flavor: p.flavor }); }
    }
    var FLV = p.flavor && data.FLAVORS ? data.FLAVORS[p.flavor] : null;
    /* Dec 2: what its element does to it (data.js ELEMENT_STATS), and doubling down at the split (BRANCH.devoted) */
    var ELS = data.ELEMENT_STATS && data.fanElementOf ? data.ELEMENT_STATS[data.fanElementOf(to)] : null, DEV = p.devoted && data.BRANCH ? data.BRANCH.devoted : null;
    if (base.maxHp) {
      p.maxHp = Math.round(base.maxHp * ((FLV && FLV.hp) || 1) * ((ELS && ELS.hp) || 1) * ((DEV && DEV.hp) || 1) * Math.pow(1.16, (p.statLevels && p.statLevels.maxHp) || 0) * ((p.perks && p.perks.hp) || 1) * this._vitMul(p) * this._skillHpMul(p) * (1 + (p.shiny ? p.shinyBoost || 0 : 0)));
      /* a fresh form arrives in good shape: at least most of its health */
      p.hp = clamp(p.maxHp * Math.max(ratio, grew ? (EB.minHpRatio || 0.75) : 0.45) + 12, 1, p.maxHp);
      p._allyHpMul = 1;   /* an ally's max-health passive is put back on by the sim */
      p.skillOffer = null; /* a new form has new moves to offer: the cards are dealt again */
    }
    p.formHolds = 0;
    p.evoHoldUntil = 0;
    p.evoOffer = null;
    function grantWeapon(id, bump) {
      if (!id) return;
      var W = data.WEAPONS;
      if (W && !W[id]) return;
      p.weapons = p.weapons || [];
      var i, found = false;
      for (i = 0; i < p.weapons.length; i++) {
        if (p.weapons[i].id === id) {
          if (bump) p.weapons[i].level += 1;
          found = true;
        }
      }
      if (!found) p.weapons.push({ id: id, level: 1, cd: 0.15 });
    }
    if (data.movePool) {
      /* Moves carry over on morph. Only a partner with nothing at
       * all (fresh from the egg) is handed its first move; bigger versions
       * come as level-up choices. */
      if (!(p.weapons && p.weapons.length)) grantWeapon(data.movePool(to).primary, false);
    } else {
      grantWeapon(sp.startWeapon, false);
      grantWeapon(sp.signatureWeapon, true);
    }
    /* skill tree: a partner with moves but no tree yet starts from what it fires */
    var simT = this.sim();
    if (simT && simT._sk && simT._sk()) simT._seedSkills(p);
    p.evoLock = 2;
    /* 17z33 (Isaac): the morph cinema. A keeper who is there to watch it is out of the fight while it
     * plays: can't attack, can't be hurt, doesn't move. The client says when it's over (evo.done); `max` is
     * the most it can last if that never comes. */
    var EC = this.data.EVO_CINE;
    if (EC && kind !== "hatch" && kind !== "duel" && kind !== "dna.revert" && !(p.kind === "cpu" || p.away || p.hasKeeper === false)) p.evoCine = EC.max;
    p.formsReached = p.formsReached || {};
    p.formsReached[to] = true;
    if (kind !== "dna.revert") this._recordDiscovery(p, prev, to, kind || "standard");
    this._checkUnlocks(p);
    if (kind !== "duel") this.emit({ type: kind === "hatch" ? "hatch" : "evolve", id: p.id, from: prev, to: to, kind: kind || "standard",
      boost: grew ? { hp: Math.max(0, p.maxHp - hpWas), atk: Math.round((EB.damage || 0) * 100), rate: Math.round((EB.cooldown || 0) * 100), spd: Math.round((EB.speed || 0) * 100) } : null });
    if (p.shiny && kind !== "dna.revert") this.emit({ type: "shiny", id: p.id, form: to, first: becameShiny, boost: Math.round((p.shinyBoost || 0) * 1000) / 10, hatched: becameShiny && hatching });
    if (this.sim() && this.sim()._noteStage) this.sim()._noteStage(p);   /* first Emperor, for the boards (modes-sim.js) */
    return { ok: true, from: prev, to: to, kind: kind || "standard" };
  };

  /* ---------- Hatch / evolve / level-up ---------- */
  Progression.prototype._handlers.hatch = function (intent) {
    var p = this.player(intent.id);
    if (!p) return { ok: false, reason: "no-player" };
    if (!this._isEgg(p.form)) return { ok: false, reason: "not-egg" };
    if ((p.hatchLeft || 0) > 0.05 && !this.allowDebugIntents) return { ok: false, reason: "not-ready" };
    if (intent.to) {
      var legit = this.data.SPECIES && this.data.SPECIES[p.form] && this.data.SPECIES[p.form].hatchTo;
      if (intent.to !== legit) {
        this.emit({ type: "rejected", reason: "forged-form", kind: "hatch", want: intent.to });
        return { ok: false, reason: "rejected" };
      }
    }
    var to = this.data.SPECIES && this.data.SPECIES[p.form] && this.data.SPECIES[p.form].hatchTo;
    if (!to) return { ok: false, reason: "no-hatch" };
    p.hatchedAt = (this.sim() && this.sim().time) || 0;
    p.eggForm = p.form;                          /* the line's own egg: a respawn comes back as this (modes-sim.js; lines share forms) */
    if (p.startEgg == null) p.startEgg = p.form;  /* Dec 5: the egg it began as (a respawn doesn't change it): an element egg keeps to its element (_pickEvo below) */
    var hres = this._applyForm(p, to, "hatch");
    if (p.respawnShield) { p.budInvuln = Math.max(p.budInvuln || 0, p.respawnShield); p.keeperInvuln = Math.max(p.keeperInvuln || 0, p.respawnShield); p.respawnShield = 0; }   /* modes-sim.js */
    return hres;
  };

  /* the morph cinema finished (or was skipped): back in the fight, with a moment's grace */
  Progression.prototype._handlers["evo.done"] = function (intent) {
    var p = this.player(intent.id), g = (this.data.EVO_CINE && this.data.EVO_CINE.grace) || 0.6;
    if (!p || !(p.evoCine > 0)) return { ok: false, reason: "no-cinema" };
    p.evoCine = 0;
    p.budInvuln = Math.max(p.budInvuln || 0, g); p.keeperInvuln = Math.max(p.keeperInvuln || 0, g);
    return { ok: true };
  };
  Progression.prototype._handlers.evolve = function (intent) {
    var p = this.player(intent.id);
    if (!p) return { ok: false, reason: "no-player" };
    if (this._isEgg(p.form)) return { ok: false, reason: "egg" };
    if ((p.evoLock || 0) > 0) return { ok: false, reason: "locked" };
    var stats = this._evoStats(p);
    var pick = this._pickEvo(p, stats);
    if (!pick || !pick.to || pick.to === p.form) return { ok: false, reason: "not-ready" };
    if (intent.to && intent.to !== pick.to) {
      this.emit({ type: "rejected", reason: "forged-form", kind: "evolve", want: intent.to, legal: pick.to });
      return { ok: false, reason: "rejected" };
    }
    /* Dec 2: the morph into a Baron is the element split (data.js BRANCH, js/branches.js): stay, or turn */
    if (this.data.branchDue && this.data.branchDue(p, pick.to)) {
      var simB = this.sim(), opts = this.data.branchOptions(p, pick.to, (simB && simB.rng) || Math.random);
      if (opts.stay && opts.go) {
        p.branchOffer = { n: (p.branchOfferN = (p.branchOfferN || 0) + 1), from: opts.from, to: opts.to, stay: opts.stay, go: opts.go };
        p.evoOffer = null;
        if (p.kind === "cpu" || p.away || p.hasKeeper === false) return this.act({ type: "branch.pick", id: p.id, choice: ((simB && simB.rng) || Math.random)() < 0.5 ? "stay" : "go" });
        this.emit({ type: "branch.offer", id: p.id, from: opts.from, to: opts.to });
        return { ok: true, branch: true };
      }
    }
    /* Luck: now and then a morph goes somewhere it had no business
     * going, onto one of this form's other real routes. Rare, and only
     * when the player chose to morph from the prompt. */
    var lucky = this._luckyRoute(p, pick);
    if (lucky) {
      var res = this._applyForm(p, lucky.to, lucky.kind || "special");
      if (res.ok) { res.lucky = true; this.emit({ type: "evo.lucky", id: p.id, to: lucky.to }); }
      return res;
    }
    /* A Hatchery partner: what it ate there still pulls. It may take another
     * of this form's real routes, one of an element it was raised on. */
    var hr = this._hatchRoute(p, pick);
    if (hr) return this._applyForm(p, hr.to, hr.kind || "special");
    return this._applyForm(p, pick.to, pick.kind || "standard");
  };

  /* The PvP flag (Nov 20, pvp-sim.js): on at once; off only after PVP.flagOff seconds, so it can't be
   * dropped to slip out of a fight. */
  /* Your side in the turf war (17z33, turf.js). One biome can be your friend at a time: picking a
   * side drops the old one back to neutral (and its rallied slimes go home, faction-sim.js);
   * "just survive" (side null) means no biome befriends you at all. */
  Progression.prototype._handlers["side.pick"] = function (intent) {
    var sim = this.sim(), p = this.player(intent.id), BD = this.data.biomes && this.data.biomes.DEFS, side = intent.side || null, k;
    if (!sim || !p) return { ok: false, reason: "no-run" };
    if (side && !(BD && BD[side])) return { ok: false, reason: "no such biome" };
    /* 17z33: your home decides your side for the run, and a freelancer has none (home-sim.js) */
    var myHome = sim._homeOf ? sim._homeOf(p) : null;
    if (myHome && side !== p.side) return { ok: false, reason: "Your home is in " + ((BD[myHome.side] && BD[myHome.side].name) || myHome.side) + ": you stand with them this run." };
    if (sim._homeOn && p.free && side) return { ok: false, reason: "You're freelance this run: no side will have you." };
    if (side && p.side === side) return { ok: true, side: side };
    if (p.trust) for (k in p.trust) if (k !== side && p.trust[k] > 0) {
      p.trust[k] = 0;
      if (p.allied) delete p.allied[k];
      this.emit({ type: "trust", id: p.id, fac: k, level: "neutral", value: 0 });
    }
    p.side = side;
    p.free = !side;
    this.emit({ type: "side.pick", id: p.id, side: side });
    return { ok: true, side: side };
  };

  Progression.prototype._handlers["pvp.flag"] = function (intent) {
    var sim = this.sim(), p = this.player(intent.id), P = this.data.PVP || {};
    if (!sim || !p) return { ok: false, reason: "no-run" };
    if (intent.on) { p.pvpFlag = true; p.pvpOffAt = 0; }
    else if (p.pvpFlag && !p.pvpOffAt) p.pvpOffAt = sim.time + (P.flagOff || 10);
    this.emit({ type: "pvp.flag", id: p.id, on: !!p.pvpFlag, offAt: p.pvpOffAt || 0 });
    return { ok: true, on: !!p.pvpFlag, offAt: p.pvpOffAt || 0 };
  };

  /* 17z33 (Isaac): down on a timer in Open World with friends, you can stop waiting for a revive and start over
   * as a fresh egg near the start right away (the same as the timer running out). Only while the timer runs. */
  Progression.prototype._handlers["down.giveup"] = function (intent) {
    var sim = this.sim(), p = this.player(intent.id);
    if (!sim || !p) return { ok: false, reason: "no-player" };
    if (!p.downed || p.downLeft == null || !sim._respawn) return { ok: false, reason: "not-down" };
    p.downLeft = null;
    if (!sim._respawn(p)) return { ok: false, reason: "no-egg" };
    this.emit({ type: "down.giveup", id: p.id });
    return { ok: true };
  };

  /* the level-up window was closed early: the breather ends with it */
  /* Press E beside a gloom pylon or a data cache (data.js TERRAIN, world.js).
   * A pylon breaks and an evil mini boss steps out; a cache is a chest: pay Drops for an item (loot-sim.js).
   * Each can be used once a run. */
  function strHash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; }
  Progression.prototype._handlers["prop.use"] = function (intent) {
    var sim = this.sim(), p = this.player(intent.id), T = this.data.TERRAIN, w = this.data.world;
    if (!sim || !p || !T || !w || !w.propAt) return { ok: false, reason: "no-world" };
    if (sim.phase && sim.phase !== "playing") return { ok: false, reason: "Not now" };
    if (p.downed) return { ok: false, reason: "Not while down" };
    var tx = intent.tx | 0, ty = intent.ty | 0, key = tx + "," + ty, kind = w.propAt(tx, ty);
    if (kind !== "spire" && kind !== "cache") return { ok: false, reason: "Nothing there" };
    sim.usedProps = sim.usedProps || {};
    if (sim.usedProps[key]) return { ok: false, reason: "Already used" };
    var tile = (sim._tileSize && sim._tileSize()) || 48, px = (tx + 0.5) * tile, py = (ty + 0.9) * tile, r = (T.useRadius || 78) + 30;
    var dx = (p.x || 0) - px, dy = (p.y || 0) - py, i, a, C, S, defs, year, s2, want, k, type = null, c, e, SC;
    if (dx * dx + dy * dy > r * r) return { ok: false, reason: "Get closer" };
    if (kind === "spire" && sim._siegeGuardFull && sim._siegeGuardFull()) return { ok: false, reason: "Your nest has all the guards it can hold" };   /* (kept for later) */
    /* Dec 3: a cache is a chest: it costs Drops, and each one you open makes the next dearer (loot-sim.js) */
    var got = null;
    if (kind === "cache" && sim._chestOpen) { got = sim._chestOpen(p, px, py); if (!got.ok) return got; }
    sim.usedProps[key] = 1;
    if (w.markUsed) w.markUsed(key);
    if (kind === "cache") {
      C = T.cache || {};
      var cb = Math.round((C.bits ? C.bits[0] + sim.rng() * (C.bits[1] - C.bits[0]) : 8));
      if (cb > 0) sim._spawnOrb("bits", px, py + 16, cb);
      for (i = 0; i < (C.xpOrbs || 3); i++) { a = Math.PI * (0.15 + 0.7 * i / Math.max(1, (C.xpOrbs || 3) - 1)); sim._spawnOrb("xp", px + Math.cos(a) * 26, py + 10 + Math.sin(a) * 18, Math.round(5 + sim.time / 40)); }
      this.emit({ type: "prop.used", kind: kind, key: key, x: px, y: py, id: p.id, item: got && got.item, cost: got && got.cost });
      return { ok: true, kind: kind, item: got && got.item, cost: got && got.cost };
    }
    /* 17z33: a gamble (spire-sim.js): most often a swarm of little ones, now and then a pack with a
     * Knight at its head, rarely something huge after a rumble; beat everything for a chest */
    var res = (sim.siege && sim.siege.nest && sim._siegeGuard && sim._siegeGuard(p, px, py)) ||      /* Dec 5: in Night Siege, a guard for the nest */
      (sim._spireBreak ? sim._spireBreak(p, key, px, py) : { tier: "small", enemyType: null });
    this.emit({ type: "prop.used", kind: kind, key: key, x: px, y: py, id: p.id, tier: res.tier, enemyType: res.enemyType || null, count: res.count || 0 });
    return { ok: true, kind: kind, tier: res.tier, enemyType: res.enemyType || null };
  };

  /* 17z33: E beside a pylon's chest (spire-sim.js): open it, whoever you are */
  Progression.prototype._handlers["chest.open"] = function (intent) {
    var sim = this.sim(), p = this.player(intent.id);
    if (!sim || !p || !sim._takeChest) return { ok: false, reason: "no-run" };
    if (sim.phase && sim.phase !== "playing") return { ok: false, reason: "Not now" };
    if (p.downed) return { ok: false, reason: "Not while down" };
    var c = sim._takeChest(p, intent.spot == null ? null : intent.spot);
    if (!c) return { ok: false, reason: (sim.spireChests || []).length ? "Get closer" : "Nothing to open" };
    return { ok: true, chest: c.tier };
  };

  Progression.prototype._handlers["breather.end"] = function (intent) {
    var sim = this.sim(), p = this.player(intent.id);
    if (!sim || !p) return { ok: false, reason: "no-player" };
    /* picked or closed: the shield drops and everything resumes at once (a moment's grace) */
    if (p.choosing > 0 || sim.coop) { p.budInvuln = Math.min(p.budInvuln || 0, 0.35); p.keeperInvuln = Math.min(p.keeperInvuln || 0, 0.35); }
    p.choosing = 0;
    if (!sim.coop) sim.enemyFreeze = 0;
    return { ok: true };
  };
  /* Dec 5: a small dash (Shift on PC; mission-sim.js _startDash) */
  Progression.prototype._handlers.dash = function (intent) {
    var sim = this.sim(), p = this.player(intent.id);
    if (!sim || !p || !sim._startDash) return { ok: false, reason: "no-player" };
    return sim._startDash(p, intent.dx, intent.dy);
  };
  Progression.prototype._handlers.burst = function (intent) {
    var sim = this.sim(), p = this.player(intent.id);
    if (!sim || !p || !sim.startBurst) return { ok: false, reason: "no-player" };
    if (p.choosing > 0) return { ok: false, reason: "Pick your skill first" };      /* no warp from inside the shield */
    var r = sim.startBurst(p);
    if (r && r.ok) p.burstUses = (p.burstUses || 0) + 1;      /* Story's warp goal */
    return r;
  };

  /* ---------- Merge morph (js/dna.js) ---------- */
  Progression.prototype._dnaReady = function (p) {
    var DNA = this.data.DNA, sim = this.sim(), g = DNA.gateFor(p.form);
    var t = Math.max(0, ((sim && sim.time) || 0) - (p.formSince || 0));
    return (p.level || 1) >= g.level && t >= g.time ? null : { level: g.level, minutes: Math.ceil(g.time / 60), who: p.id };
  };
  Progression.prototype._dnaUp = function (p) { return !!(p && !p.downed && !p.away && !(p.faint > 0) && p.hp > 0 && !this._isEgg(p.form)); };
  Progression.prototype._dnaFuse = function (p, to, withId) {
    var before = { from: p.form, evoCount: p.evoCount || 0, maxHp: p.maxHp };
    var res = this._applyForm(p, to, "dna");
    if (!res.ok) return res;
    p.dna = { from: before.from, to: to, evoCount: before.evoCount, with: withId };
    p.dnaOffer = null; p.dnaAsk = null;
    this.emit({ type: "dna.done", id: p.id, to: to, from: before.from, with: withId });
    return res;
  };
  Progression.prototype._handlers["dna.ask"] = function (intent) {
    var DNA = this.data.DNA, sim = this.sim(), p = this.player(intent.id), i, q, best = null, bd = 1e15, d, pair;
    if (!DNA || !sim || !p) return { ok: false, reason: "no-player" };
    if (!this._dnaUp(p)) return { ok: false, reason: "down" };
    if ((p.dnaCd || 0) > sim.time) return { ok: false, reason: "wait" };
    for (i = 0; i < sim.players.length; i++) {
      q = sim.players[i];
      if (q === p || !this._dnaUp(q) || !DNA.find(p.form, q.form)) continue;
      d = (q.mx - p.mx) * (q.mx - p.mx) + (q.my - p.my) * (q.my - p.my);
      if (d <= DNA.CFG.range * DNA.CFG.range && d < bd) { bd = d; best = q; }
    }
    /* no teammate to pair with: the caught ally will do, if it is the other half */
    var al = sim.ally, A = this.data.ALLY;
    if (!best && al && al.hp > 0 && sim._allyOwner && sim._allyOwner() === p && DNA.find(p.form, al.form)) {
      var gateA = this._dnaReady(p);
      if (gateA) {
        this.emit({ type: "dna.fail", id: p.id, why: "gate", level: gateA.level, minutes: gateA.minutes, mine: true });
        return { ok: false, reason: "gate", level: gateA.level, minutes: gateA.minutes };
      }
      var optsA = DNA.results(DNA.find(p.form, al.form)), toA = optsA.indexOf(intent.to) >= 0 ? intent.to : optsA[0];
      var kept = al.passive, had = 0, pi;
      var resA = this._dnaFuse(p, toA, "ally");
      if (!resA.ok) return resA;
      /* the ally is absorbed: its passive stays with the partner, and the slot is free again */
      p.passives = p.passives || [];
      for (pi = 0; pi < p.passives.length; pi++) if (p.passives[pi] === kept) had++;
      if (kept && had < ((A && A.stackMax) || 2)) p.passives.push(kept);
      sim.ally = null;
      if (p.reserve && p.reserve.length) {
        var nx = p.reserve.shift(), spN = this.data.SPECIES && this.data.SPECIES[nx.form], hpN = Math.max(20, Math.round(((spN && spN.base && spN.base.maxHp) || 40) * 0.85));
        sim.ally = { form: nx.form, x: p.mx + 30, y: p.my - 10, hp: hpN, maxHp: hpN, facing: 1, weapon: { id: "emberLob", level: 1, cd: 0.25 }, invuln: 0.4 };
        if (sim._allyKit) sim._allyKit(sim.ally, true);
      }
      this.emit({ type: "ally.absorbed", id: p.id, form: al.form, passive: kept, kept: !!(kept && had < ((A && A.stackMax) || 2)) });
      return { ok: true, fused: true, ally: true };
    }
    if (!best) { this.emit({ type: "dna.fail", id: p.id, why: "nobody" }); return { ok: false, reason: "nobody" }; }
    q = best; pair = DNA.find(p.form, q.form);
    var gate = this._dnaReady(p) || this._dnaReady(q);
    if (gate) {
      this.emit({ type: "dna.fail", id: p.id, why: "gate", level: gate.level, minutes: gate.minutes, mine: gate.who === p.id });
      return { ok: false, reason: "gate", level: gate.level, minutes: gate.minutes };
    }
    if (q.dnaOffer && q.dnaOffer.until > sim.time) return { ok: false, reason: "busy" };
    var opts = DNA.results(pair), aTo = opts.indexOf(intent.to) >= 0 ? intent.to : opts[0];
    if (q.kind === "cpu" || q.hasKeeper === false) {
      this._dnaFuse(p, aTo, q.id); this._dnaFuse(q, aTo, p.id);
      return { ok: true, fused: true };
    }
    q.dnaOffer = { from: p.id, aTo: aTo, until: sim.time + DNA.CFG.offerTime };
    p.dnaAsk = { to: q.id, until: q.dnaOffer.until };
    this.emit({ type: "dna.offer", id: q.id, from: p.id, fromForm: p.form, options: opts, time: DNA.CFG.offerTime });
    this.emit({ type: "dna.asked", id: p.id, to: q.id, toForm: q.form });
    return { ok: true, asked: q.id };
  };
  Progression.prototype._handlers["dna.answer"] = function (intent) {
    var DNA = this.data.DNA, sim = this.sim(), q = this.player(intent.id), o = q && q.dnaOffer, p, pair, d, gate;
    if (!DNA || !sim || !q || !o) return { ok: false, reason: "no-offer" };
    q.dnaOffer = null;
    p = this.player(o.from);
    if (p) p.dnaAsk = null;
    if (o.until < sim.time) return { ok: false, reason: "late" };
    if (!intent.ok) {
      if (p) { p.dnaCd = sim.time + DNA.CFG.retry; this.emit({ type: "dna.fail", id: p.id, why: "declined" }); }
      return { ok: true, declined: true };
    }
    pair = p && DNA.find(p.form, q.form);
    d = p ? Math.sqrt((q.mx - p.mx) * (q.mx - p.mx) + (q.my - p.my) * (q.my - p.my)) : 1e9;
    gate = pair && (this._dnaReady(p) || this._dnaReady(q));
    if (!pair || !this._dnaUp(p) || !this._dnaUp(q) || d > DNA.CFG.answerRange || gate) {
      this.emit({ type: "dna.fail", id: q.id, why: d > DNA.CFG.answerRange ? "far" : "gone" });
      if (p) this.emit({ type: "dna.fail", id: p.id, why: d > DNA.CFG.answerRange ? "far" : "gone" });
      return { ok: false, reason: "gone" };
    }
    var opts = DNA.results(pair), bTo = opts.indexOf(intent.to) >= 0 ? intent.to : opts[0];
    var aTo = opts.indexOf(o.aTo) >= 0 ? o.aTo : opts[0];
    this._dnaFuse(p, aTo, q.id);
    this._dnaFuse(q, bTo, p.id);
    return { ok: true, fused: true };
  };
  /* each tick: prompts run out, and a downed DNA partner drops back */
  Progression.prototype._tickDna = function (p) {
    var sim = this.sim(), asker, hp, cnt;
    if (p.dnaOffer && p.dnaOffer.until < sim.time) {
      asker = this.player(p.dnaOffer.from);
      p.dnaOffer = null;
      this.emit({ type: "dna.fail", id: p.id, why: "timeout" });
      if (asker) { asker.dnaAsk = null; this.emit({ type: "dna.fail", id: asker.id, why: "timeout" }); }
    }
    if (!p.dna) return;
    if (p.form !== p.dna.to) { p.dna = null; return; }        /* morphed onward: it is theirs now */
    if (p.downed) {
      cnt = p.dna.evoCount; hp = p.hp;
      var back = p.dna.from;
      p.dna = null;
      if (this._applyForm(p, back, "dna.revert").ok) {
        p.evoCount = cnt; p.hp = Math.min(hp, 0) <= 0 ? 0 : hp; p.evoOffer = null;
        this.emit({ type: "dna.revert", id: p.id, to: back });
      }
    }
  };

  /* Vitality: max HP x (1 + VIT / 100), job bonus included */
  Progression.prototype._vitMul = function (p) {
    var sim = this.sim();
    if (!sim || !sim._ro || !sim._ro()) return 1;
    return sim._derived(p).hpMul;
  };

  Progression.prototype._hatchRoute = function (p, pick) {
    var B = p.hatchBias, data = this.data, sim = this.sim(), rng = (sim && sim.rng) || Math.random;
    if (!B || !data.moveFamilyOf) return null;
    var tree = data.EVO_TREE || (typeof EVO_TREE !== "undefined" ? EVO_TREE : null);
    var list = (tree && tree.branches && tree.branches[p.form]) || [], pool = [{ b: null, w: 50 * (1 + 5 * (B[data.moveFamilyOf(pick.to)] || 0)) }], seen = {}, i, b, f, s = 0, r;
    for (i = 0; i < list.length; i++) {
      b = list[i];
      if (!b || !b.to || b.to === pick.to || b.to === p.form || seen[b.to]) continue;
      if (b.kind === "neglect" || b.kind === "fallback" || b.kind === "standard") continue;
      if (!(data.SPECIES && data.SPECIES[b.to]) || (data.moveStageIdx && data.moveStageIdx(b.to) !== data.moveStageIdx(pick.to))) continue;
      f = data.moveFamilyOf(b.to);
      if (!(B[f] > 0)) continue;
      seen[b.to] = 1; pool.push({ b: b, w: 5 * (1 + 5 * B[f]) });
    }
    for (i = 0; i < pool.length; i++) s += pool[i].w;
    r = rng() * s;
    for (i = 0; i < pool.length; i++) { r -= pool[i].w; if (r <= 0) return pool[i].b; }
    return null;
  };
  Progression.prototype._luckyRoute = function (p, pick) {
    var TL = this.data.KEEPER_LEVEL, sim = this.sim();
    var luk = (sim && sim._ro && sim._ro()) ? sim._attrsEff(p).luk : ((p.attrs && p.attrs.luk) || 0);
    if ((!TL || !luk || !p.evoOffer)) return null;
    var chance = (TL ? Math.min(TL.luckyEvoMax || 0.25, (luk || 0) * (TL.luckyEvoPer || 0.004)) : 0);
    var rng = (sim && sim.rng) || Math.random;
    if (rng() >= chance) return null;
    var tree = this.data.EVO_TREE || (typeof EVO_TREE !== "undefined" ? EVO_TREE : null);
    var list = (tree && tree.branches && tree.branches[p.form]) || [], pool = [], seen = {}, i, b;
    for (i = 0; i < list.length; i++) {
      b = list[i];
      if (!b || !b.to || b.to === pick.to || b.to === p.form || seen[b.to]) continue;
      if (b.kind === "neglect" || b.kind === "fallback" || b.kind === "standard") continue;
      if (!(this.data.SPECIES && this.data.SPECIES[b.to])) continue;
      seen[b.to] = 1; pool.push(b);
    }
    return pool.length ? pool[Math.floor(rng() * pool.length) % pool.length] : null;
  };

  Progression.prototype._skillHpMul = function (p) {
    var sim = this.sim(), SK = sim && sim._sk && sim._sk();
    return SK ? SK.passiveMul(p.skills || {}).hp : 1;
  };

  /* Spend one skill point (one per job level) in the partner's skill tree. */
  /* Swap which learned moves are equipped (17z33, Isaac): any time, at no cost. */
  Progression.prototype._handlers["skill.equip"] = function (intent) {
    var p = this.player(intent.id), sim = this.sim(), SK = sim && sim._sk && sim._sk();
    if (!p || !SK || !SK.applyEquip) return { ok: false, reason: "no-player" };
    if (sim._isEgg(p.form)) return { ok: false, reason: "Not hatched yet" };
    sim._syncMoves(p);
    var ids = SK.active(this.data, p.skills || {}).map(function (a) { return a.id; });
    var r = SK.applyEquip(p.equip, ids, String(intent.skill || ""), intent.drop ? String(intent.drop) : null, !!intent.off, p.equipN || sim.equipSlots(p));
    if (!r.ok) return r;
    p.equip = r.list;
    sim._syncMoves(p);
    this.emit({ type: "skill.equip", id: p.id, equip: p.equip.slice() });
    return { ok: true, equip: p.equip.slice() };
  };
  Progression.prototype._handlers["skill.add"] = function (intent) {
    var p = this.player(intent.id), sim = this.sim(), SK = sim && sim._sk && sim._sk();
    if (!p || !SK) return { ok: false, reason: "no-player" };
    if (sim._isEgg(p.form)) return { ok: false, reason: "Not hatched yet" };
    var id = String(intent.skill || "");
    if (!((p.skillPoints || 0) > 0)) return { ok: false, reason: "No skill points" };
    p.skills = p.skills || {};
    if (p.splitOffer && (id === p.splitOffer.stay.move || id === p.splitOffer.go.move)) return this._splitPick(p, id === p.splitOffer.go.move ? "go" : "stay");   /* Dec 5 */
    var why = SK.blocked(this.data, p.form, p.skills, id);
    if (why) return { ok: false, reason: why };
    /* a skill not known yet can only be learned from the cards on offer */
    if (this.data.SKILL_CARDS && SK.offer && !(p.skills[id] > 0) && p.skillOffer && p.skillOffer.indexOf(id) < 0) return { ok: false, reason: "New skills come from level-up cards" };
    var hpWas = this._skillHpMul(p), fresh = !(p.skills[id] > 0);
    p.skills[id] = (p.skills[id] || 0) + 1;
    p.skillPoints -= 1;
    if (fresh && SK.learned) SK.learned(this.data, p.skills, id);     /* a signature that grows replaces its old move; a choice locks the other side */
    if (id === "vt" && p.maxHp) {
      var old = p.maxHp;
      p.maxHp = Math.round(p.maxHp / hpWas * this._skillHpMul(p));
      p.hp = Math.min(p.maxHp, (p.hp || 0) + Math.max(0, p.maxHp - old));
    }
    sim._syncMoves(p);
    /* the point is spent, and so is its offer; the next point gets a new one */
    p.skillOffer = null;
    if (sim._rollOffer) sim._rollOffer(p);
    if (SK.RULES && SK.RULES.cap && p.skills[id] === SK.RULES.cap && !SK.PASSIVE_BY[id]) this.emit({ type: "skill.mastered", id: p.id, skill: id });   /* Dec 4 */
    this.emit({ type: "skill.add", id: p.id, skill: id, level: p.skills[id], left: p.skillPoints });
    return { ok: true, skill: id, level: p.skills[id], left: p.skillPoints };
  };

  /* Dec 5 (Isaac): the element split, answered with a card. "stay": its own element's move, doubled down (BRANCH.devoted).
   * "go": it turns into its partner element's Knight; the old element's moves go and their points come back (its free
   * starter excepted), and from here only the new element's moves are offered. */
  Progression.prototype._splitPick = function (p, ch) {
    var sim = this.sim(), SK = sim && sim._sk && sim._sk(), so = p.splitOffer, D = this.data, id, res, oldM, newM, k, back = 0, starter;
    if (!so || !SK) return { ok: false, reason: "no-offer" };
    id = ch === "go" ? so.go.move : so.stay.move;
    if (ch === "go") {
      oldM = D.splitMoves(p.form, {}); starter = (D.movePool(p.form) || {}).starter;
      res = this._applyForm(p, so.go.form, "standard");
      if (!res.ok) return res;
      newM = D.splitMoves(p.form, {});
      for (k in p.skills) if (p.skills[k] > 0 && !SK.PASSIVE_BY[k] && oldM[k] != null && newM[k] == null) { back += p.skills[k] - (k === starter ? 1 : 0); delete p.skills[k]; }
      p.skillPoints = (p.skillPoints || 0) + Math.max(0, back);
      p.element = so.to; p.devoted = false;
      if (so.go.egg && D.SPECIES[so.go.egg]) p.eggForm = so.go.egg;
    } else p.devoted = true;
    p.branchDone = true; p.splitOffer = null; p._statsKey = null;
    p.skills[id] = (p.skills[id] || 0) + 1; p.skillPoints -= 1;
    if (SK.learned) SK.learned(D, p.skills, id);
    sim._syncMoves(p);
    if (sim._stats) sim._stats(p);
    p.skillOffer = null;
    if (sim._rollOffer) sim._rollOffer(p);
    var sp = D.SPECIES[p.form];
    this.emit({ type: "branch.picked", id: p.id, choice: ch, el: ch === "go" ? so.to : so.from, to: p.form, line: sp && !sp.molten ? sp.line || null : null, back: back });
    this.emit({ type: "skill.add", id: p.id, skill: id, level: p.skills[id], left: p.skillPoints });
    return { ok: true, skill: id, split: ch, to: p.form, back: back, left: p.skillPoints };
  };
  /* Dec 4 (Isaac): a reroll deals new cards for whatever is still waiting: the skill cards and the stat picks together.
   * A skill already taken this level leaves only the stats to reroll, and the other way round. */
  Progression.prototype._handlers.reroll = function (intent) {
    var sim = this.sim(), p = this.player(intent.id), sk, st;
    if (!sim || !p || !sim._rerolls) return { ok: false, reason: "no-player" };
    if (!(sim._rerolls(p) > 0)) return { ok: false, reason: "No rerolls left" };
    sk = (p.skillPoints || 0) > 0 && p.skillOffer && p.skillOffer.length;
    st = (p.statPicks || 0) > 0 && p.statOffer && p.statOffer.length;
    if (!sk && !st) return { ok: false, reason: "Nothing to reroll" };
    p.rerolls -= 1;
    if (sk) { p.skillOffer = null; p.splitOffer = null; sim._rollOffer(p); }   /* a split rerolls into two new moves (and maybe another Knight) */
    if (st) { p.statOffer = null; p.statAmt = null; sim._rollStatOffer(p); }
    this.emit({ type: "reroll", id: p.id, left: p.rerolls, skills: !!sk, stats: !!st });
    return { ok: true, left: p.rerolls, skills: !!sk, stats: !!st };
  };
  /* Dec 4: a level-up's stat pick (data.js STAT_PICKS): one of the stats on offer goes up, or a horde slot */
  Progression.prototype._handlers["stat.pick"] = function (intent) {
    var p = this.player(intent.id), sim = this.sim(), RO = sim && sim._ro && sim._ro(), SP = this.data.STAT_PICKS, stat = String(intent.stat || ""), at, was, amt;
    if (!p || !RO || !SP) return { ok: false, reason: "no-player" };
    if (!((p.statPicks || 0) > 0) || !p.statOffer || p.statOffer.indexOf(stat) < 0) return { ok: false, reason: "not-offered" };
    if (stat === "horde") {
      if (!sim._hordeSlotCost || sim._hordeSlotCost(p) == null) return { ok: false, reason: "Your horde can't grow any more" };
      p.hordeSlots = (p.hordeSlots || 0) + 1;
      if (sim._stampSkills) sim._stampSkills(p);
    } else {
      at = sim._attrs(p); was = this._vitMul(p);
      amt = (p.statAmt && p.statAmt[p.statOffer.indexOf(stat)]) || SP.raise || 1;            /* Dec 4: its tier */
      at[stat] = Math.min(RO.CFG.cap, (at[stat] || 1) + amt);
      if (stat === "vit" && p.maxHp) { var old = p.maxHp; p.maxHp = Math.round(p.maxHp / was * this._vitMul(p)); p.hp = Math.min(p.maxHp, (p.hp || 0) + Math.max(0, p.maxHp - old)); }
      p._statsKey = null;
    }
    p.statPicks -= 1; p.statOffer = null; p.statAmt = null;
    if (sim._rollStatOffer) sim._rollStatOffer(p);
    this.emit({ type: "stat.pick", id: p.id, stat: stat, amt: amt || 1, value: stat === "horde" ? p.hordeSlots : at[stat], left: p.statPicks });
    return { ok: true, stat: stat, amt: amt || 1, value: stat === "horde" ? p.hordeSlots : at[stat], left: p.statPicks };
  };

  /* Spend status points. Each raise costs more the higher the stat already
   * is (see js/ro-stats.js); `n` is how many raises to try for. */
  Progression.prototype._handlers["stat.add"] = function (intent) {
    var p = this.player(intent.id), sim = this.sim(), RO = sim && sim._ro && sim._ro();
    if (!p || !RO) return { ok: false, reason: "no-player" };
    var stat = String(intent.stat || ""), want = Math.max(1, Math.min(99, intent.n | 0 || 1)), done = 0, c;
    if (RO.ORDER.indexOf(stat) < 0) return { ok: false, reason: "unknown-stat" };
    var at = sim._attrs(p), was = this._vitMul(p);
    while (done < want && at[stat] < RO.CFG.cap) {
      c = RO.cost(at[stat]);
      if ((p.statPoints || 0) < c) break;
      p.statPoints -= c;
      at[stat] += 1;
      done += 1;
    }
    if (!done) return { ok: false, reason: at[stat] >= RO.CFG.cap ? "Already at 99" : "Not enough points" };
    if (stat === "vit" && p.maxHp) {
      var old = p.maxHp;
      p.maxHp = Math.round(p.maxHp / was * this._vitMul(p));
      p.hp = Math.min(p.maxHp, (p.hp || 0) + Math.max(0, p.maxHp - old));
    }
    p._statsKey = null;
    this.emit({ type: "stat.add", id: p.id, stat: stat, value: at[stat], left: p.statPoints });
    return { ok: true, stat: stat, value: at[stat], left: p.statPoints, raised: done };
  };

  /* The Clear Slime takes its element (data.js CLEAR). intent.el: one of CLEAR.elements; none = any of them.
   * It becomes a young slime of that element: one of that element's lines, picked by the run's dice. */
  Progression.prototype._handlers["element.pick"] = function (intent) {
    var p = this.player(intent.id), C = this.data.CLEAR, sim = this.sim(), rng = (sim && sim.rng) || Math.random, els, el, list, pick, res;
    if (!p) return { ok: false, reason: "no-player" };
    if (!C || p.form !== C.form) return { ok: false, reason: "not-clear" };
    if (C.soak && intent.el != null && !(p.elemCan || []).some(function (x) { return x === String(intent.el); }) && !this.allowDebugIntents && !(p.kind === "cpu" || p.away || p.hasKeeper === false)) return { ok: false, reason: "not-earned" };   /* Dec 4: soak it up first */
    if (!C.soak && (p.level || 1) < C.level && !this.allowDebugIntents) return { ok: false, reason: "too-early" };
    if ((p.evoLock || 0) > 0) return { ok: false, reason: "locked" };
    els = C.elements || [];
    if (!els.length) return { ok: false, reason: "no-elements" };
    el = intent.el != null ? String(intent.el) : els[Math.floor(rng() * els.length) % els.length];
    list = C.pool && C.pool[el];
    if (els.indexOf(el) < 0 || !list || !list.length) {
      this.emit({ type: "rejected", reason: "forged-element", kind: "element.pick", want: String(intent.el).slice(0, 20) });
      return { ok: false, reason: "rejected" };
    }
    pick = list[Math.floor(rng() * list.length) % list.length];
    p.flavor = pick.flavor || null; p._statsKey = null;           /* its line's lean (data.js FLAVORS), before the form so the health counts it */
    res = this._applyForm(p, pick.form, "standard");
    if (!res.ok) return res;
    p.elemOffer = null; p.element = el;
    if (this.data.STAT_PICKS && this.data.STAT_PICKS.on) { if (sim && sim._statPickGain) sim._statPickGain(p, this.data.STAT_PICKS.clearPicks || 0); }   /* Dec 4: the reward is stat picks now */
    else if (C.bonusPoints > 0 && p.kind !== "cpu" && p.hasKeeper !== false) p.statPoints = (p.statPoints || 0) + C.bonusPoints;   /* the clear start's reward */
    if (pick.egg && this.data.SPECIES[pick.egg]) p.eggForm = pick.egg;      /* a respawn comes back as that line's egg, not clear again */
    this.emit({ type: "elem.picked", id: p.id, el: el, to: pick.form, line: pick.line, points: C.bonusPoints || 0, flavor: p.flavor || null });
    res.el = el; res.to = pick.form;
    return res;
  };

  /* Dec 4: "not now": the offer closes, what's been earned stays earned (Z brings it back: element.menu) */
  Progression.prototype._handlers["element.decline"] = function (intent) {
    var p = this.player(intent.id);
    if (!p) return { ok: false, reason: "no-player" };
    if (p.elemOffer && p.elemOffer.siege) return { ok: false, reason: "siege-pick" };     /* Night Siege: pick before you go */
    p.elemOffer = null;
    return { ok: true };
  };
  Progression.prototype._handlers["element.menu"] = function (intent) {
    var p = this.player(intent.id), C = this.data.CLEAR;
    if (!p || !C || p.form !== C.form) return { ok: false, reason: "not-clear" };
    if (!(p.elemCan && p.elemCan.length)) return { ok: false, reason: "none-yet" };
    p.elemOffer = { n: (p.elemOfferN = (p.elemOfferN || 0) + 1), els: p.elemCan.slice() };
    return { ok: true, els: p.elemCan.slice() };
  };
  /* Dec 2: the element split answered. intent.choice: "stay" (double down: data.js BRANCH.devoted) or "go" (turn) */
  Progression.prototype._handlers["branch.pick"] = function (intent) {
    var p = this.player(intent.id), B = this.data.BRANCH, o, ch, to, res;
    if (!p) return { ok: false, reason: "no-player" };
    o = p.branchOffer;
    if (!o || !B) return { ok: false, reason: "no-offer" };
    ch = intent.choice === "go" ? "go" : (intent.choice === "stay" ? "stay" : null);
    if (!ch) return { ok: false, reason: "bad-choice" };
    to = ch === "go" ? o.go : o.stay;
    p.devoted = ch === "stay"; p.branchDone = true; p._statsKey = null;
    res = this._applyForm(p, to, "standard");
    if (!res.ok) { p.devoted = false; p.branchDone = false; return res; }
    p.branchOffer = null; p.evoOffer = null;
    var el = ch === "go" ? o.to : o.from, sp = this.data.SPECIES[to];
    this.emit({ type: "branch.picked", id: p.id, choice: ch, el: el, to: to, line: sp && !sp.molten ? sp.line || null : null });
    res.el = el; res.choice = ch;
    return res;
  };

  /* "Not yet." The partner stays as it is and keeps levelling; the offer
   * comes back in a few levels. Waiting earns one small random perk, and a
   * few hidden routes only open for a partner that was held back. */
  Progression.prototype._handlers["evolve.hold"] = function (intent) {
    var p = this.player(intent.id);
    if (!p) return { ok: false, reason: "no-player" };
    if (!p.evoOffer) return { ok: false, reason: "no-offer" };
    var H = this.data.EVO_HOLD || {};
    var pool = H.perks || [], sim = this.sim();
    var rng = (sim && sim.rng) || Math.random;
    p.evoOffer = null;
    p.formHolds = (p.formHolds || 0) + 1;
    p.holdbacks = (p.holdbacks || 0) + 1;
    p.evoHoldUntil = (p.level || 1) + (H.everyLevels || 5);
    var perk = pool.length ? pool[Math.floor(rng() * pool.length) % pool.length] : null;
    if (perk) {
      p.perks = p.perks || {};
      p.perks[perk.stat] = (p.perks[perk.stat] || 1) * perk.mul;
      p.perkLog = (p.perkLog || []).concat([perk.id]);
      if (perk.stat === "hp" && p.maxHp) {
        var was = p.maxHp;
        p.maxHp = Math.round(p.maxHp * perk.mul);
        p.hp = Math.min(p.maxHp, (p.hp || 0) + (p.maxHp - was));
      }
      p._statsKey = null;
    }
    this.emit({ type: "evo.hold", id: p.id, perk: perk ? perk.id : null, label: perk ? perk.label : null, nextLevel: p.evoHoldUntil });
    return { ok: true, perk: perk ? perk.id : null, label: perk ? perk.label : null, nextLevel: p.evoHoldUntil };
  };

  Progression.prototype._levelPool = function (p) {
    var data = this.data;
    var pool = [], owned = {}, i, id, def, w;
    p.weapons = p.weapons || [];
    for (i = 0; i < p.weapons.length; i++) owned[p.weapons[i].id] = p.weapons[i];
    if (data.WEAPONS && data.movePool && data.MOVE_META) {
      /* Curated pools (js/moves.js): only this slime's own moves. An owned
       * move can level up, or evolve into the bigger version its new stage
       * allows; an empty slot can learn the move for that slot. */
      var mp = data.movePool(p.form), meta = data.MOVE_META, WD = data.WEAPONS;
      var slots = ["primary", "melee", "aura", "orbit"], bySlot = {}, s, own, target, m, tOwn, tNew;
      for (id in owned) {
        m = meta[id];
        if (m && (!bySlot[m.slot] || (meta[bySlot[m.slot].id] || {}).tier < m.tier)) bySlot[m.slot] = owned[id];
      }
      for (s = 0; s < slots.length; s++) {
        own = bySlot[slots[s]]; target = mp[slots[s]];
        if (own) {
          tOwn = (meta[own.id] || {}).tier || 0; tNew = target && meta[target] ? meta[target].tier : -1;
          if (target && target !== own.id && tNew > tOwn && WD[target]) {
            pool.push({ kind: "weapon", id: target, from: own.id, upgrade: true,
              next: Math.max(1, Math.min((WD[target].maxLevel || 5), (own.level || 1) - 1)),
              title: WD[target].name, label: WD[own.id].name + " → " + WD[target].name,
              desc: WD[own.id].name + " grows into " + WD[target].name + ". " + (WD[target].summary || "") });
          } else if (own.level < ((WD[own.id] && WD[own.id].maxLevel) || 5)) {
            pool.push({ kind: "weapon", id: own.id, next: own.level + 1 });
          }
        } else if (target && WD[target]) {
          pool.push({ kind: "weapon", id: target, next: 1 });
        }
      }
      /* anything owned from before the pools existed can still be trained */
      for (id in owned) {
        if (!meta[id] && WD[id] && owned[id].level < (WD[id].maxLevel || 5)) pool.push({ kind: "weapon", id: id, next: owned[id].level + 1 });
      }
    } else if (data.WEAPONS) {
      for (id in data.WEAPONS) {
        if (!Object.prototype.hasOwnProperty.call(data.WEAPONS, id)) continue;
        def = data.WEAPONS[id];
        if (def.signature) continue;
        if (owned[id]) {
          if (owned[id].level < (def.maxLevel || 5)) {
            pool.push({ kind: "weapon", id: id, next: owned[id].level + 1 });
          }
        } else {
          pool.push({ kind: "weapon", id: id, next: 1 });
        }
      }
    } else {
      pool.push({ kind: "stat", id: "damageMul", next: 1 });
    }
    if (data.STAT_UPGRADES) {
      for (id in data.STAT_UPGRADES) {
        if (!Object.prototype.hasOwnProperty.call(data.STAT_UPGRADES, id)) continue;
        def = data.STAT_UPGRADES[id];
        var lv = (p.statLevels && p.statLevels[id]) || 0;
        if (lv < (def.maxLevel || 9)) {
          pool.push({ kind: "stat", id: id, next: lv + 1, title: def.name, desc: def.summary, label: "Lv " + lv + " → " + (lv + 1) });
        }
      }
    } else {
      pool.push({ kind: "stat", id: "damageMul", next: (p.statLevels && p.statLevels.damageMul || 0) + 1 });
      pool.push({ kind: "stat", id: "maxHpMul", next: (p.statLevels && p.statLevels.maxHpMul || 0) + 1 });
    }
    return pool;
  };

  Progression.prototype.rollOffers = function (p) {
    if (!p) return [];
    var pool = this._levelPool(p);
    var picks = [], i, k, rec, token;
    var copy = pool.slice();
    var sim = this.sim();
    var rng = sim && sim.rng ? sim.rng : Math.random;
    for (i = 0; i < 3 && copy.length; i++) {
      k = Math.floor(rng() * copy.length) % copy.length;
      /* a move that can evolve is always on the table */
      if (i === 0) { var u; for (u = 0; u < copy.length; u++) if (copy[u].upgrade) { k = u; break; } }
      rec = copy.splice(k, 1)[0];
      token = "off-" + (sim && sim.tick || 0) + "-" + p.id + "-" + i + "-" + Math.floor(rng() * 1e9);
      rec.token = token;
      rec.used = false;
      picks.push(rec);
    }
    p.levelOffers = picks;
    this.emit({ type: "level.offers", id: p.id, offers: picks, pending: p.pendingLevels || (sim && sim.pendingLevels) || 0 });
    return picks;
  };

  Progression.prototype._handlers.levelup = function (intent) {
    var p = this.player(intent.id);
    var sim = this.sim();
    if (!p || !sim) return { ok: false, reason: "no-player" };
    var pending = p.pendingLevels != null ? p.pendingLevels : sim.pendingLevels;
    if ((pending || 0) <= 0) return { ok: false, reason: "no-pending" };
    if (!(p.levelOffers && p.levelOffers.length)) this.rollOffers(p);
    var i, legal = null;
    if (!intent.token) {
      this.emit({ type: "rejected", reason: "forged-choice", kind: "missing-token" });
      return { ok: false, reason: "rejected" };
    }
    for (i = 0; i < (p.levelOffers || []).length; i++) {
      if (p.levelOffers[i].token === intent.token && !p.levelOffers[i].used) { legal = p.levelOffers[i]; break; }
    }
    if (!legal) {
      this.emit({ type: "rejected", reason: "forged-choice", kind: intent.token });
      return { ok: false, reason: "rejected" };
    }
    if (legal.kind === "weapon") {
      p.weapons = p.weapons || [];
      var found = false;
      if (legal.from) {
        /* the old move becomes the new one, in place */
        for (i = 0; i < p.weapons.length; i++) {
          if (p.weapons[i].id === legal.from) { p.weapons[i] = { id: legal.id, level: legal.next, cd: 0.1 }; found = true; }
        }
      }
      for (i = 0; i < p.weapons.length && !found; i++) {
        if (p.weapons[i].id === legal.id) { p.weapons[i].level = legal.next; found = true; }
      }
      if (!found) p.weapons.push({ id: legal.id, level: legal.from ? legal.next : 1, cd: 0.1 });
    } else {
      p.statLevels = p.statLevels || {};
      p.statLevels[legal.id] = legal.next;
      if (legal.id === "maxHp") {
        /* Vital Boost: more partner HP, and a small heal */
        var hpWas = p.maxHp || 1;
        p.maxHp = Math.round(hpWas * 1.16);
        p.hp = Math.min(p.maxHp, (p.hp || 0) + (p.maxHp - hpWas) + p.maxHp * 0.2);
      }
    }
    legal.used = true;
    p.levelOffers = [];
    p.pendingLevels = Math.max(0, (p.pendingLevels != null ? p.pendingLevels : sim.pendingLevels) - 1);
    sim.pendingLevels = p.id === sim.localId || !sim.localId ? p.pendingLevels : sim.pendingLevels;
    if (sim.pendingLevels > (p.pendingLevels || 0) && p.id === sim.localId) sim.pendingLevels = p.pendingLevels;
    if (p.id === sim.localId) sim.pendingLevels = p.pendingLevels;
    var pending = p.pendingLevels;
    if (pending > 0) this.rollOffers(p);
    this.emit({ type: "levelup", id: p.id, choice: legal, token: legal.token, pending: pending, offers: p.levelOffers || [] });
    if (pending <= 0) this._markBrawlDue(p);
    return { ok: true, choice: legal, token: legal.token, pending: pending, offers: p.levelOffers || [] };
  };

  /* ---------- Capture ---------- */
  Progression.prototype._handlers.capture = function (intent) {
    var p = this.player(intent.id);
    var sim = this.sim();
    if (!p || !sim) return { ok: false, reason: "no-run" };
    if (sim.phase && sim.phase !== "playing" && !this.allowDebugIntents) return { ok: false, reason: "not-playing" };
    /* 17z33 (Isaac): you catch a slime you've defeated, lying where it fell (mission-sim.js _catchSpot): yours,
     * in reach, one try. It goes either way: caught, or it fades. */
    var data = this.data, C = data.CAPTURE || {}, R = C.range || 92, L = sim.catches || [], i, c, d, best = null, bd = R * R, other = null;
    for (i = 0; i < L.length; i++) {
      c = L[i]; d = Math.pow(c.x - p.x, 2) + Math.pow(c.y - p.y, 2);
      if (intent.spot != null && c.id !== intent.spot) continue;
      if (d > R * R) continue;
      if (c.owner !== p.id) { other = c; continue; }
      if (d <= bd) { bd = d; best = c; }
    }
    if (!best) return { ok: false, reason: other ? "That one is for the player who beat it" : "Nothing to catch here" };
    /* Dec 1 (Isaac): no dice. With room in the horde it gets up and joins (horde-sim.js). */
    var why = sim._hordeFree ? (sim._hordeFree(p) < (best.cost || 1) ? "No room in your horde for it" : "") : "off";
    if (why) return { ok: false, reason: why };
    L.splice(L.indexOf(best), 1);
    var joined = sim._hordeJoin(p, best.type, best.x, best.y);
    if (!joined) return { ok: false, reason: "It slipped away" };
    p.partners = p.partners || []; p.partners.push(best.type);
    this.emit({ type: "capture", id: p.id, ok: true, form: best.type, chance: 1, x: best.x, y: best.y, spot: best.id, cost: best.cost || 1 });
    return { ok: true, chance: 1, form: best.type, x: best.x, y: best.y, tried: true, cost: best.cost || 1 };
  };

  /* buy a horde slot with status points (data.js HORDE.slotCost) */
  Progression.prototype._handlers["horde.slot"] = function (intent) {
    var p = this.player(intent.id), sim = this.sim(), c;
    if (!p || !sim || !sim._hordeSlotCost) return { ok: false, reason: "no-player" };
    if (p.kind === "cpu" || p.hasKeeper === false) return { ok: false, reason: "no-keeper" };
    c = sim._hordeSlotCost(p);
    if (c == null) return { ok: false, reason: "Your horde can't grow any more that way" };
    if (sim._attrs) sim._attrs(p);
    if ((p.statPoints || 0) < c) return { ok: false, reason: "Not enough points" };
    p.statPoints -= c;
    p.hordeSlots = (p.hordeSlots || 0) + 1;
    if (sim._stampSkills) sim._stampSkills(p);                       /* the horde's cards can come up from now on (skill-tree.js) */
    this.emit({ type: "horde.slot", id: p.id, slots: sim._hordeSlots(p), left: p.statPoints });
    return { ok: true, slots: sim._hordeSlots(p), left: p.statPoints };
  };
  /* let one of them go, to make room */
  Progression.prototype._handlers["horde.release"] = function (intent) {
    var p = this.player(intent.id), sim = this.sim(), e;
    if (!p || !sim || !sim._hordeRelease) return { ok: false, reason: "no-player" };
    e = sim._enemyById(+intent.eid);
    if (!e || !sim._hordeRelease(p, e)) return { ok: false, reason: "Not one of yours" };
    return { ok: true };
  };

  Progression.prototype._joinCaptured = function (p, sim, form) {
    var cap = (this.data.CAPTURE && this.data.CAPTURE.reserveMax) || 3;
    var rec = { form: form, name: form };
    var sp = this.data.SPECIES && this.data.SPECIES[form];
    if (sp) rec.name = sp.name || form;
    p.partners = p.partners || [];
    if (!sim.ally) {
      var maxHp = Math.max(20, Math.round(((sp && sp.base && sp.base.maxHp) || 40) * 0.85));
      sim.ally = { form: form, x: p.x + 40, y: p.y - 20, hp: maxHp, maxHp: maxHp, facing: 1, weapon: { id: "emberLob", level: 1, cd: 0.25 }, invuln: 0.4 };
      if (sim._allyKit) sim._allyKit(sim.ally, true);
      p.partners.push(form);
      this.emit({ type: "ally.join", id: p.id, form: form, passive: sim.ally.passive });
    } else {
      p.reserve = p.reserve || [];
      if (p.reserve.length >= cap) this.emit({ type: "captureBank", id: p.id, form: form });
      else p.reserve.push(rec);
    }
  };

  /* ---------- Shop ---------- */
  Progression.prototype._handlers["shop.buy"] = function (intent) {
    var p = this.player(intent.id);
    var sim = this.sim();
    if (!p || !sim) return { ok: false, reason: "no-run" };
    var data = this.data;
    var item = data.shopItem ? data.shopItem(intent.item) : (data.SHOP && data.SHOP.catalog && catalogItem(data.SHOP.catalog, intent.item));
    if (!item) return { ok: false, reason: "unknown-item" };
    /* Dec 5: where there are castles, you shop at one (mission-sim.js _shopAt); elsewhere Old Glop as before */
    var castle = sim._castleMode && sim._castleMode() ? sim._shopAt(p) : null;
    if (sim._castleMode && sim._castleMode()) { if (!castle) return { ok: false, reason: "Go to your castle (or a lord's castle you've taken) to shop" }; }
    else { var shopOk = (sim.merchant && sim.merchant.open) || merchantActive(sim, data); if (!shopOk) return { ok: false, reason: "Old Glop isn't here" }; }
    /* Dec 5: followers, for goo, at the Night Siege castle */
    if (item.kind === "follower") {
      if (!castle || !castle.siege) return { ok: false, reason: "Followers are sold at your Night Siege castle" };
      var nestF = sim.siege.nest, gooHave = (nestF.wood && nestF.wood[p.id]) || 0, fBought = (p.shopBought && p.shopBought[item.id]) || 0, fPrice = data.shopPrice ? data.shopPrice(item.id, fBought) : item.base;
      if (gooHave < fPrice) return { ok: false, reason: "Need " + fPrice + " goo (have " + gooHave + ")" };
      var fr = sim._buyFollower(p, item);
      if (!fr.ok) return fr;
      nestF.wood[p.id] = gooHave - fPrice;
      p.shopBought = p.shopBought || {}; p.shopBought[item.id] = fBought + 1;
      this.emit({ type: "shop", id: p.id, item: item.id, price: fPrice, cur: "goo", form: fr.form, bits: p.bits });
      return { ok: true, item: item.id, price: fPrice, form: fr.form };
    }
    p.shopBought = p.shopBought || {};
    var bought = p.shopBought[item.id] || 0;
    /* 17z33: only what Old Glop has this visit, and only so many of it */
    var skey = castle && data.shopKeyFor ? data.shopKeyFor(castle, sim.time) : (data.shopKey ? data.shopKey(sim) : "none");
    /* 17z33: your side's War Standard is always there for a Soldier or above (warplay-sim.js) */
    var sideGear = item.id === "warStandard";
    if (sideGear && !(p.side && !p.free && sim._warRank && sim._warRank(p) >= 1)) return { ok: false, reason: "Reach Soldier rank on a side first" };
    var homeGear = item.kind === "home";                                    /* Dec 3: for your home, always there */
    if (homeGear && !(sim._homeOf && sim._homeOf(p))) return { ok: false, reason: p.free ? "Freelancers have no home" : "You have no home" };
    if (!sideGear && !homeGear && data.shopStock && data.shopStock(skey, p.id).indexOf(item.id) < 0) return { ok: false, reason: "Not in stock this visit" };
    if (!p.shopVisit || p.shopVisit.key !== skey) p.shopVisit = { key: skey, n: {} };
    if (item.perVisit && (p.shopVisit.n[item.id] || 0) >= item.perVisit) return { ok: false, reason: "Sold out this visit" };
    var price = data.shopPrice ? data.shopPrice(item.id, bought) : (item.price || 0);
    if (item.kind === "key" && (p.items || []).indexOf(item.item || item.id) >= 0) {
      return { ok: false, reason: "Already owned" };
    }
    if (item.kind === "upgrade" && bought >= (item.max || 1)) return { ok: false, reason: "Maxed out" };   /* 17z33: Sprint Boots */
    if ((p.bits || 0) < price) return { ok: false, reason: "Need " + price + " Drops (have " + (p.bits || 0) + ")" };
    var homeRes = null;
    if (homeGear) { homeRes = sim._homeUp(p, item.up); if (!homeRes.ok) return homeRes; }
    p.bits -= price;
    p.shopBought[item.id] = bought + 1;
    p.shopVisit.n[item.id] = (p.shopVisit.n[item.id] || 0) + 1;
    p.bag = p.bag || {};
    if (item.kind === "consumable" || item.kind === "instant") p.bag[item.id] = (p.bag[item.id] || 0) + 1;
    else if (item.kind === "key") {
      p.items = p.items || [];
      var key = item.item || item.id;
      if (p.items.indexOf(key) < 0) p.items.push(key);
    }
    this.emit({ type: "shop", id: p.id, item: item.id, price: price, bits: p.bits, lv: homeRes && homeRes.lv });
    return { ok: true, item: item.id, price: price, bits: p.bits, lv: homeRes && homeRes.lv };
  };

  function catalogItem(list, id) {
    var i;
    for (i = 0; i < (list || []).length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function merchantActive(sim, data) {
    var S = data.SHOP;
    if (!S || !sim) return false;
    if (sim.time < (S.firstAt || 90)) return false;
    var cycle = (sim.time - S.firstAt) % (S.every || 90);
    return cycle < (S.linger || 20);
  }

  /* ---------- Ranch: gone (Dec 3, Isaac: "take the ranch away and the hatchery away... get rid of them for good") ---------- */

  /* the shiny moment (17z33): a few seconds where nothing can hurt the keeper or the partner, once per new shiny */
  /* 17z33: use a tool from Old Glop's stall out in the world. The Gate Key and the Treasure Map are spent here
   * (the screen opens the ranch / marks the pylons); a Lure calls a pack of the kind you're closest to catching. */
  /* 17z33 (Isaac): changing the Slimepod during a run (the Status screen): its model, parts and sigils.
   * Only real items of the right kind are kept; the stats are worked out again. */
  Progression.prototype._handlers["gear.dv"] = function (intent) {
    var p = this.player(intent.id), sim = this.sim(), g = intent.gear || {}, c;
    if (!p || !sim || !sim._gearClean) return { ok: false, reason: "no-run" };
    c = sim._gearClean({ sigil: g.sigil, dv: g.dv });
    if (!c.dv) return { ok: false, reason: "Unknown Slimepod" };
    p.gear = p.gear || {};
    p.gear.dv = c.dv; p.gear.sigil = c.sigil;
    p._gearMods = null; p._statsKey = null;
    if (this.sim() && this.sim()._stats) this.sim()._stats(p);
    return { ok: true };
  };
  Progression.prototype._handlers["bag.use"] = function (intent) {
    var p = this.player(intent.id), sim = this.sim(), item = String(intent.item || ""), C = this.data.CAPTURE || {}, best = null, bestR = -1, k, need, r, i, n, a, c, e, made = 0;
    if (!p || !sim) return { ok: false, reason: "no-run" };
    if (["gateKey", "lure", "map", "warStandard"].indexOf(item) < 0) return { ok: false, reason: "Can't use that here" };
    if (!(p.bag && p.bag[item] > 0)) return { ok: false, reason: "None left" };
    if (item === "warStandard") {
      /* 17z33: plant your side's standard: some of its slime come and fight beside you for a while */
      var WS = (this.data.WARPLAY && this.data.WARPLAY.standard) || { allies: 2, sec: 90 }, ty;
      if (!p.side || p.free) return { ok: false, reason: "You need a side to raise its standard" };
      for (i = 0; i < WS.allies; i++) {
        ty = sim._warType ? sim._warType(p.side, sim._warWave, p.x, p.y) : null;
        if (!ty) continue;
        a = (Math.PI * 2 * i) / WS.allies + (sim.rng ? sim.rng() : Math.random());
        c = sim._snap ? sim._snap(p.x + Math.cos(a) * 160, p.y + Math.sin(a) * 120, 12, 200) : { x: p.x + Math.cos(a) * 160, y: p.y + Math.sin(a) * 120 };
        e = sim.spawnEnemy ? sim.spawnEnemy(ty, { x: c.x, y: c.y, keepType: true, quiet: true }) : null;
        if (!e) continue;
        e.fac = p.side; e.rally = p.id; e.rallyOff = i * 1.3; e.stdUntil = sim.time + WS.sec;
        made++;
      }
      if (!made) return { ok: false, reason: "Nobody answered the call" };
      best = p.side;
    }
    if (item === "lure") {
      for (k in (p.killsBy || {})) {
        if (!p.killsBy[k] || !(this.data.ENEMIES && this.data.ENEMIES[k]) || this.data.ENEMIES[k].boss) continue;
        need = this.data.captureKoNeeded ? this.data.captureKoNeeded(k) : 30;
        r = p.killsBy[k] / need;
        if (r > bestR) { bestR = r; best = k; }
      }
      if (!best) return { ok: false, reason: "Beat some wild slimes first: the Lure calls the kind you've beaten most" };
      n = (C.lurePack || 6);
      for (i = 0; i < n; i++) {
        a = (Math.PI * 2 * i) / n + (sim.rng ? sim.rng() : Math.random()) * 0.5;
        c = sim._snap ? sim._snap(p.x + Math.cos(a) * 300, p.y + Math.sin(a) * 300, 12, 200) : { x: p.x + Math.cos(a) * 300, y: p.y + Math.sin(a) * 300 };
        e = sim.spawnEnemy ? sim.spawnEnemy(best, { x: c.x, y: c.y, keepType: true, quiet: true }) : null;
        if (e) made++;
      }
      if (!made) return { ok: false, reason: "Nothing came" };
    }
    p.bag[item] -= 1;
    this.emit({ type: "bag.use", id: p.id, item: item, kind: best, count: made });
    return { ok: true, item: item, kind: best, count: made };
  };
  /* throw something out of the bag (17z33, the I inventory): to make room for better food, say */
  /* Night Siege: rebuild a smashed egg at the nest, by day, for Goo Coins (siege-sim.js) */
  Progression.prototype._handlers["siege.repair"] = function (intent) {
    var p = this.player(intent.id);
    if (!p) return { ok: false, reason: "no-player" };
    var sim = this.sim();
    if (!sim || !sim._siegeRepair || !(sim.siege && sim.siege.nest)) return { ok: false, reason: "Not in Night Siege" };
    return sim._siegeRepair(p);
  };
  /* Night Siege: put up a piece of fence round the nest, by day, for wood and coins (siege-sim.js) */
  Progression.prototype._handlers["siege.build"] = function (intent) {
    var p = this.player(intent.id), sim = this.sim();
    if (!p) return { ok: false, reason: "no-player" };
    if (!sim || !sim._siegeBuild || !(sim.siege && sim.siege.nest)) return { ok: false, reason: "Not in Night Siege" };
    return sim._siegeBuild(p, intent.i);
  };
  Progression.prototype._handlers["bag.discard"] = function (intent) {
    var p = this.player(intent.id), item = String(intent.item || ""), n = Math.max(1, Math.floor(+intent.n || 1));
    if (!p) return { ok: false, reason: "no-player" };
    p.bag = p.bag || {};
    if (!(p.bag[item] > 0)) return { ok: false, reason: "None left" };
    n = Math.min(n, p.bag[item]);
    p.bag[item] -= n;
    this.emit({ type: "bag.discard", id: p.id, item: item, n: n, left: p.bag[item] || 0 });
    return { ok: true, item: item, n: n, left: p.bag[item] || 0 };
  };
  Progression.prototype._handlers["shiny.guard"] = function (intent) {
    var p = this.player(intent.id), sec = (this.data.SHINY && this.data.SHINY.guardSec) || 3.2;
    if (!p || !p.shiny || !p.shinyGuardDue) return { ok: false, reason: "no-shiny" };
    p.shinyGuardDue = 0;
    p.budInvuln = Math.max(p.budInvuln || 0, sec); p.keeperInvuln = Math.max(p.keeperInvuln || 0, sec);
    this.emit({ type: "shiny.guard", id: p.id, sec: sec });
    return { ok: true, sec: sec };
  };
  /* ---------- Brawl: sim-owned fight, bets, revive, payouts ---------- */
  Progression.prototype._brawlApi = function () {
    return (this.data && this.data.net && this.data.net.brawl)
      || (D.net && D.net.brawl)
      || (typeof module === "object" && module.exports && (function () { try { return require("./brawl-sim.js"); } catch (e) { return null; } })());
  };

  Progression.prototype._handlers["brawl.begin"] = function (intent) {
    var sim = this.sim();
    if (this.data && this.data.BRAWL_OFF) return { ok: true, skipped: true, reason: "off", fighters: [] };
    var p = this.player(intent.id);
    if (!sim) return { ok: false, reason: "no-run" };
    var cap = 6;
    var roster = (intent.players || intent.fighters || []).slice(0, cap);
    var api = this._brawlApi();
    if (!api || !api.BrawlSim) return { ok: false, reason: "no-brawl-sim" };
    var coop = !!sim.coop;
    if (coop) {
      /* Online: one brawl for everyone. The roster is the keepers actually in
       * the run (not a client's list), keepers still standing fight, downed
       * ones bet, and a second "begin" joins the brawl already under way. */
      var cur = sim.brawlSim && sim.brawlSim.match;
      if (sim.phase === "brawl" && cur && !cur.settled) {
        return { ok: true, matchId: cur.matchId, fighters: sim.brawlSim.snapshot().fighters, phase: cur.phase, revivedId: cur.revivedId, snap: sim.brawlSim.snapshot() };
      }
      roster = this._rosterFromSim().slice(0, cap);
      if (!intent.origin && p) intent.origin = { x: p.x, y: p.y };
    }
    var matchId = intent.matchId || ("brawl-" + (sim.tick || 0) + "-" + (p && p.level || 0));
    var bsim = new api.BrawlSim({ data: this.data, rng: sim.rng });
    var match = bsim.begin({
      matchId: matchId,
      seed: sim.seed,
      origin: intent.origin,
      players: roster,
      aliveProvided: coop
    });
    sim.phase = "brawl";
    if (D.weather) D.weather.clearPhase(sim, { data: this.data, phase: "brawl" });
    if (D.partyRules) D.partyRules.clearHold(sim);
    sim.brawlSim = bsim;
    sim.brawl = bsim.snapshot();
    if (p) {
      p.lastBrawlLevel = p.level;
      p.pendingBrawl = false;
    }
    if (sim.lifecycle) sim.lifecycle.pendingBrawl = false;
    if (match.skipped) {
      sim.phase = "playing";
      this.emit({ type: "brawl.skipped", matchId: matchId });
      return { ok: true, skipped: true, matchId: matchId, fighters: sim.brawl.fighters, phase: "skipped" };
    }
    this.emit({ type: "brawl.begin", matchId: matchId, count: match.fighters.length, phase: match.phase, revivedId: match.revivedId });
    return { ok: true, matchId: matchId, fighters: sim.brawl.fighters, phase: match.phase, revivedId: match.revivedId, snap: sim.brawl };
  };

  Progression.prototype.pickRevive = function () {
    var sim = this.sim();
    if (sim && sim.brawlSim) return sim.brawlSim.pickRevive();
    return null;
  };

  Progression.prototype._handlers["brawl.bet"] = function (intent) {
    var sim = this.sim();
    if (!sim || !sim.brawlSim) return { ok: false, reason: "no-brawl" };
    var r = sim.brawlSim.placeBet(intent.id, intent.targetId);
    sim.brawl = sim.brawlSim.snapshot();
    return r;
  };

  Progression.prototype._handlers["brawl.ready"] = function (intent) {
    var sim = this.sim();
    if (!sim || !sim.brawlSim) return { ok: false, reason: "no-brawl" };
    var r = sim.brawlSim.ready();
    sim.brawl = sim.brawlSim.snapshot();
    return r;
  };

  /* Clients (including the host browser) may not nominate a winner or live set.
   * Conclude only syncs payouts already derived from the authoritative sim. */
  Progression.prototype._handlers["brawl.conclude"] = function (intent) {
    var sim = this.sim();
    var brawl = sim && (sim.brawlSim ? sim.brawlSim.match : sim.brawl);
    if (!brawl) return { ok: false, reason: "no-brawl" };
    if (intent && (intent.winnerId != null || intent.liveIds || intent.defeatedLegendary != null)) {
      this.emit({ type: "rejected", reason: "forged-winner", kind: "brawl.conclude" });
      return { ok: false, reason: "rejected" };
    }
    return this.concludeFromSim();
  };

  Progression.prototype.afterBrawlTick = function () {
    var sim = this.sim();
    if (!sim || !sim.brawlSim || !sim.brawlSim.match) return null;
    sim.brawl = sim.brawlSim.snapshot();
    var ev = sim.brawlSim.consumeEvents();
    var i;
    for (i = 0; i < ev.length; i++) this.emit(ev[i]);
    var m = sim.brawlSim.match;
    if (m.winnerId && !m.settled) return this.concludeFromSim();
    if (m.settled && sim.lifecycle && sim.lifecycle.brawlResultDur != null) {
      sim.lifecycle.brawlResultAt = (sim.lifecycle.brawlResultAt || 0) + (sim.dt || 0.04);
      if (sim.lifecycle.brawlResultAt >= sim.lifecycle.brawlResultDur) {
        this.endBrawlPhase();
      }
    }
    return sim.brawl;
  };

  Progression.prototype.concludeFromSim = function () {
    var sim = this.sim();
    var brawl = sim && sim.brawlSim && sim.brawlSim.match;
    if (!brawl) return { ok: false, reason: "no-brawl" };
    if (brawl.settled && this.settled[brawl.matchId]) {
      return { ok: true, already: true, payout: brawl.payout, winnerId: brawl.winnerId };
    }
    var winnerId = brawl.winnerId;
    if (!winnerId) {
      this.emit({ type: "rejected", reason: "no-sim-winner", kind: "brawl.conclude" });
      return { ok: false, reason: "no-sim-winner" };
    }
    var defeatedLegendary = false, i, f, tier;
    for (i = 0; i < brawl.fighters.length; i++) {
      f = brawl.fighters[i];
      if (f.id !== winnerId && (f.enteredFight || f.fighting || f.tier >= 5)) {
        tier = (this.data.tierOf && f.form) ? this.data.tierOf(f.form) : (f.tier || 1);
        if (tier >= 5) defeatedLegendary = true;
      }
    }
    var payout = this._settle(brawl, winnerId, defeatedLegendary);
    brawl.payout = payout;
    brawl.settled = true;
    if (sim.brawl) { sim.brawl.payout = payout; sim.brawl.settled = true; sim.brawl.winnerId = winnerId; }
    /* Stay in brawl phase until the authority presentation timer elapses
     * (or the client dismisses after payout). UI cannot author the resume. */
    var bcfg = (this.data && this.data.BRAWL) || {};
    sim.lifecycle = sim.lifecycle || {};
    sim.lifecycle.brawlResultAt = 0;
    sim.lifecycle.brawlResultDur = (bcfg.resultSeconds != null ? bcfg.resultSeconds : 3.2) + (bcfg.payoutSeconds != null ? bcfg.payoutSeconds : 3.6);
    this.emit({ type: "brawl.payout", matchId: brawl.matchId, winnerId: winnerId, payout: payout });
    return { ok: true, payout: payout, winnerId: winnerId };
  };

  Progression.prototype.endBrawlPhase = function () {
    var sim = this.sim();
    if (!sim) return { ok: false, reason: "no-run" };
    if (sim.phase !== "brawl") return { ok: true, already: true, pendingFarm: !!(sim.players[0] && sim.players[0].pendingFarm) };
    var brawl = sim.brawlSim && sim.brawlSim.match;
    if (brawl && !brawl.settled) return { ok: false, reason: "unsettled" };
    sim.phase = "playing";
    if (sim.lifecycle) {
      sim.lifecycle.brawlResultDur = null;
      sim.lifecycle.brawlResultAt = 0;
    }
    if (D.partyRules) D.partyRules.resetRoundCharge(sim);
    if (D.weather) D.weather.resumePlaying(sim, { data: this.data });
    var p = sim.players[0];
    this._planResume(sim, p, 0.2);
    this.emit({ type: "brawl.ended", pendingFarm: !!(p && p.pendingFarm), pendingBrawl: !!(p && p.pendingBrawl) });
    return { ok: true, pendingFarm: !!(p && p.pendingFarm) };
  };

  Progression.prototype._settle = function (brawl, winnerId, defeatedLegendary) {
    if (this.settled[brawl.matchId]) return brawl.payout;
    var cfg = payoutCfg(this.data);
    var awards = [];
    var localId = this.sim() && this.sim().localId;
    awards.push({ id: winnerId, reason: "win", amount: cfg.winReward, local: winnerId === localId });
    var correct = [], i, f;
    for (i = 0; i < brawl.fighters.length; i++) {
      f = brawl.fighters[i];
      if (!f.fighting && f.betOn && f.betOn === winnerId) correct.push(f.id);
    }
    if (correct.length && cfg.betPool > 0) {
      var share = Math.max(cfg.minBetPayout, Math.floor(cfg.betPool / correct.length));
      for (i = 0; i < correct.length; i++) {
        awards.push({ id: correct[i], reason: "bet", amount: share, local: correct[i] === localId });
      }
    }
    var drop = [];
    if (defeatedLegendary && winnerId === localId && !this.account.legendaryDropped) {
      drop = ["title-boundless", "slimepod-omen", "farm-unseen"];
      var d;
      for (d = 0; d < drop.length; d++) this.account.unlocked[drop[d]] = true;
      this.account.legendaryDropped = true;
    }
    for (i = 0; i < awards.length; i++) {
      if (awards[i].local) this.account.gooCoins = Math.max(0, this.account.gooCoins + awards[i].amount);
    }
    this.settled[brawl.matchId] = true;
    var payout = {
      matchId: brawl.matchId,
      currency: cfg.name,
      awards: awards,
      localBits: this.account.gooCoins,
      legendaryDrop: drop,
      mysterious: drop.length > 0
    };
    this.commitAccount();
    return payout;
  };

  function payoutCfg(data) {
    var c = (data && data.GOOCOINS) || {};
    return {
      name: c.name || "Goo Coins",
      winReward: c.winReward != null ? c.winReward : 8,
      betPool: c.betPool != null ? c.betPool : 6,
      minBetPayout: c.minBetPayout != null ? c.minBetPayout : 1
    };
  }

  /* Called from the sim tick: hatch timer + auto-evolve. */
  Progression.prototype.tickPlaying = function (p, dt) {
    if (!p) return;
    var vsim = this.sim();
    if (vsim && vsim._vsEvo && vsim._mode && vsim._mode() === "versus" && vsim.vs) { vsim._vsEvo(p, this); return; }   /* Versus: the meter decides (versus-sim.js) */
    if (vsim && vsim._duelSetup && vsim._mode && vsim._mode() === "duel" && vsim.vs) { vsim._duelSetup(p, this); return; }   /* Duel: as it is, no morphing */
    if (this._isEgg(p.form)) {
      p.hatchLeft = Math.max(0, (p.hatchLeft == null ? ((this.data.HATCH && this.data.HATCH.time) || 20) : p.hatchLeft) - dt);
      if (p.hatchLeft <= 0) this.act({ type: "hatch", id: p.id });
    } else {
      if (p.evoLock > 0) p.evoLock = Math.max(0, p.evoLock - dt);
      if ((p.evoLock || 0) > 0) return;
      if (p.branchOffer) return;            /* waiting on the element split (branch.pick) */
      var sim = this.sim();
      /* the Clear Slime (data.js CLEAR): at level 5 it is asked which element to take. A CPU slime, or one whose
       * player has stepped away, takes one at random. */
      var CL = this.data.CLEAR;
      if (CL && p.form === CL.form) {
        /* Dec 4 (Isaac: "you're not going to be killing slimes, so you're not going to be getting the element. So, right
         * off the bat, you get to pick your element before you jump into the game in Night Siege mode only"): in Night
         * Siege a Clear Slime picks its element at once, from all of them, and has to (no "not now") */
        if (sim && sim._mode && sim._mode() === "siege" && !p.downed) {
          if (p.kind === "cpu" || p.away || p.hasKeeper === false) { this.act({ type: "element.pick", id: p.id }); return; }
          if (!p.elemOffer) {
            p.elemCan = (CL.order || CL.elements || []).slice();
            p.elemOffer = { n: (p.elemOfferN = (p.elemOfferN || 0) + 1), els: p.elemCan.slice(), siege: 1 };
            this.emit({ type: "elem.offer", id: p.id, siege: 1 });
          }
          return;
        }
        /* Dec 4: qz-line.js (notes: private-art/NOTES.md) */
        var QZ = this.data.QZ;
        if (QZ && !p.downed && (p.level || 1) >= QZ.level && (!sim || (sim.time || 0) >= QZ.runTime) && !(p.evoLock > 0)) {
          var qzTo = QZ.pick((sim && sim.rng) || Math.random), qres;
          p.elemOffer = null;
          qres = this._applyForm(p, qzTo, "special");
          if (qres && qres.ok) {
            /* its three special moves, learned the moment it turns (clear-moves.js QZ_MOVES) */
            p.skills = p.skills || {};
            (this.data.QZ_MOVES || []).forEach(function (id) { if (!(p.skills[id] > 0)) p.skills[id] = 1; });
            if (sim && sim._syncMoves) sim._syncMoves(p);     /* (_applyForm has already said "evolve") */
          }
          return;
        }
        if ((p.level || 1) < CL.level || p.downed) return;
        if (p.kind === "cpu" || p.away || p.hasKeeper === false) { this.act({ type: "element.pick", id: p.id }); return; }
        if (CL.soak) {
          /* Dec 4: it's offered what it has soaked up (mission-sim.js _clearSoak); by the fallback level, if it still
           * hasn't chosen, what it soaked most of joins the offer (or every element, if it soaked nothing) */
          if ((p.level || 1) >= (CL.soak.fallback || 10) && !p.soakFallback && !p.elemOffer) {
            p.soakFallback = true;
            var so = p.soak || {}, best = null, kk;
            for (kk in so) if (!best || so[kk] > so[best]) best = kk;
            p.elemCan = p.elemCan || [];
            (best ? [best] : (CL.order || [])).forEach(function (x) { if (p.elemCan.indexOf(x) < 0) p.elemCan.push(x); });
            p.elemOffer = { n: (p.elemOfferN = (p.elemOfferN || 0) + 1), els: p.elemCan.slice(), late: 1 };
            this.emit({ type: "elem.offer", id: p.id, late: 1 });
          }
          return;
        }
        if (!p.elemOffer) { p.elemOffer = { n: (p.elemOfferN = (p.elemOfferN || 0) + 1) }; this.emit({ type: "elem.offer", id: p.id }); }
        return;
      }
      /* With a keeper at the controls the partner asks first; CPU partners
       * and anyone who has stepped away just morph. */
      if (!sim || !sim.evoChoice || p.kind === "cpu" || p.away || p.hasKeeper === false) { this.act({ type: "evolve", id: p.id }); return; }
      if (p.evoOffer || p.downed) return;
      if ((p.level || 1) < (p.evoHoldUntil || 0)) return;
      p._evoPoll = (p._evoPoll || 0) - dt;
      if (p._evoPoll > 0) return;
      p._evoPoll = 0.5;
      var pick = this._pickEvo(p, this._evoStats(p));
      if (pick && pick.to && pick.to !== p.form) {
        p.evoOffer = { n: (p.evoOfferN = (p.evoOfferN || 0) + 1), holds: p.formHolds || 0 };
        this.emit({ type: "evo.offer", id: p.id });
      }
    }
  };

  Progression.prototype.afterPlayingTick = function (dt) {
    var sim = this.sim();
    if (!sim) return;
    var i, p;
    for (i = 0; i < sim.players.length; i++) {
      p = sim.players[i];
      this.tickPlaying(p, dt);
      if (this.data.DNA && (p.dna || p.dnaOffer)) this._tickDna(p);
      if ((p.pendingLevels || 0) > 0 && !(p.levelOffers && p.levelOffers.length)) this.rollOffers(p);
      this._tickLifecycle(p, dt);
    }
    this._advanceResume(dt);
  };


  Progression.prototype._recordDiscovery = function (p, fromId, toId, kind) {
    var R = rarityApi();
    var acc = this.account;
    /* Online: a friend's evolutions never write into the host's save. */
    var simD = this.sim();
    if (simD && simD.coop && p && p.id && p.id !== simD.localId) return false;
    acc.discoveries = (R && R.normalizeDiscoveries) ? R.normalizeDiscoveries(acc.discoveries) : (acc.discoveries || { species: {}, edges: {} });
    acc.settledDiscoveries = acc.settledDiscoveries || {};
    var key = (R && R.discoveryKey) ? R.discoveryKey(fromId, toId, kind) : ("disc:" + (fromId || "") + ">" + (toId || "") + ":" + (kind || "standard"));
    var sim = this.sim();
    var at = sim ? Math.round((sim.time || 0) * 1000) / 1000 : 0;
    var tierFn = (this.data && this.data.tierOf) || (D.tierOf);
    var changed = false;
    if (R && R.noteDiscovery) {
      changed = R.noteDiscovery(acc, fromId, toId, { kind: kind || "standard", at: at }, at, tierFn);
    } else if (toId && !(acc.discoveries.species && acc.discoveries.species[toId])) {
      acc.discoveries.species = acc.discoveries.species || {};
      acc.discoveries.species[toId] = { at: at, from: fromId || "" };
      changed = true;
    }
    if (acc.settledDiscoveries[key] && !changed) return false;
    if (changed) {
      acc.settledDiscoveries[key] = true;
      this.emit({ type: "discover", id: p && p.id, from: fromId, to: toId, kind: kind || "standard", at: at, key: key });
      this.commitAccount();
    } else {
      acc.settledDiscoveries[key] = true;
    }
    return changed;
  };

  Progression.prototype._checkUnlocks = function (p) {
    var data = this.data;
    if (!p || !data || !data.SPECIES) return;
    var simU = this.sim();
    if (simU && simU.coop && p.id !== simU.localId) return;
    p.formsReached = p.formsReached || {};
    this.account.speciesUnlocks = this.account.speciesUnlocks || {};
    var id, sp, u, granted = [];
    for (id in data.SPECIES) {
      if (!Object.prototype.hasOwnProperty.call(data.SPECIES, id)) continue;
      sp = data.SPECIES[id];
      if (!sp.unlock || this.account.speciesUnlocks[id]) continue;
      u = sp.unlock;
      if (u.type === "evolveTo" && p.formsReached[u.form]) {
        this.account.speciesUnlocks[id] = true;
        granted.push({ id: id, reason: "evolved" });
      } else if (u.alsoTime && (p.time || (this.sim() && this.sim().time) || 0) >= u.alsoTime) {
        this.account.speciesUnlocks[id] = true;
        granted.push({ id: id, reason: "time" });
      }
    }
    var i;
    for (i = 0; i < granted.length; i++) {
      this.emit({ type: "unlock", id: p.id, form: granted[i].id, reason: granted[i].reason });
    }
    if (granted.length) this.commitAccount();
    return granted;
  };

  /* Replay a previously emitted discover/unlock without duplicating persist. */
  Progression.prototype.applyAccountEvent = function (ev) {
    if (!ev) return { ok: false, reason: "empty" };
    if (ev.type === "discover") {
      var again = this._recordDiscovery({ id: ev.id }, ev.from, ev.to, ev.kind);
      return { ok: true, changed: !!again, already: !again };
    }
    if (ev.type === "unlock") {
      this.account.speciesUnlocks = this.account.speciesUnlocks || {};
      if (this.account.speciesUnlocks[ev.form]) return { ok: true, already: true, changed: false };
      this.account.speciesUnlocks[ev.form] = true;
      this.commitAccount();
      return { ok: true, changed: true };
    }
    return { ok: false, reason: "unsupported" };
  };

  Progression.prototype._markBrawlDue = function (p) {
    var sim = this.sim();
    if (!p || !sim) return false;
    if (sim.noBrawl || (this.data && this.data.BRAWL_OFF)) return false; /* brawls are off (data.js BRAWL_OFF) */
    if (!(p.hp > 0)) return false; /* a partner that is down cannot call a brawl */
    var R = rarityApi();
    var cfg = (this.data && this.data.BRAWL) || {};
    var party = 1;
    if (R && R.partyCount) party = R.partyCount(sim, p, cfg);
    else party = (sim.players.length || 1) + ((sim.cpus && sim.cpus.length) || 0);
    var due = R && R.shouldBrawl
      ? R.shouldBrawl(p, { BRAWL: cfg, data: this.data, partyCount: party })
      : false;
    if (!due) return false;
    if (p.pendingBrawl) return true;
    p.pendingBrawl = true;
    sim.lifecycle = sim.lifecycle || {};
    sim.lifecycle.pendingBrawl = true;
    this.emit({ type: "brawl.due", id: p.id, level: p.level });
    if ((p.pendingLevels || 0) <= 0) this._planResume(sim, p, 0.4);
    return true;
  };

  Progression.prototype._tickLifecycle = function (p, dt) {
    var sim = this.sim();
    if (!p || !sim || sim.phase !== "playing") return;
    this._checkUnlocks(p);
    if ((p.pendingLevels || 0) <= 0) this._markBrawlDue(p);
  };

  Progression.prototype._planResume = function (sim, p, delay) {
    if (!sim) return;
    sim.lifecycle = sim.lifecycle || {};
    var next = "playing";
    if (p && p.pendingBrawl) next = "brawl";
    sim.lifecycle.resume = { next: next, t: 0, delay: delay != null ? delay : 0.3 };
    this.emit({ type: "lifecycle.resume", next: next, delay: sim.lifecycle.resume.delay });
  };

  Progression.prototype._advanceResume = function (dt) {
    var sim = this.sim();
    if (!sim || !sim.lifecycle || !sim.lifecycle.resume) return;
    if (sim.phase !== "playing") return;
    var r = sim.lifecycle.resume;
    r.t = (r.t || 0) + dt;
    if (r.t < (r.delay || 0)) return;
    var p = sim.players[0];
    if (p && ((p.pendingLevels || 0) > 0 || (p.evoLock || 0) > 0.05)) return;
    sim.lifecycle.resume = null;
    if (r.next === "brawl") this._startDueBrawl(p);
  };

  Progression.prototype._rosterFromSim = function () {
    var sim = this.sim();
    if (!sim) return [];
    var out = [], i, p, c;
    for (i = 0; i < sim.players.length; i++) {
      p = sim.players[i];
      out.push({
        id: p.id, name: p.name || p.id, form: p.form, hp: p.hp, maxHp: p.maxHp,
        level: p.level, hasKeeper: !!p.hasKeeper, kind: p.kind || "client",
        local: p.id === sim.localId, color: p.color,
        alive: !p.downed && !p.away && !(this.data.SPECIES && this.data.SPECIES[p.form] && this.data.SPECIES[p.form].hatchTo)
      });
    }
    for (i = 0; i < (sim.cpus || []).length; i++) {
      c = sim.cpus[i];
      out.push({
        id: c.id, name: c.name || c.id, form: c.form, hp: c.hp, maxHp: c.maxHp,
        hasKeeper: false, kind: "bot", local: false, alive: c.hp > 0
      });
    }
    return out;
  };

  Progression.prototype._startDueBrawl = function (p) {
    var sim = this.sim();
    if (!sim || sim.phase !== "playing") return { ok: false, reason: "busy" };
    if (!p || !p.pendingBrawl) return { ok: false, reason: "not-due" };
    var roster = this._rosterFromSim();
    if (roster.length < 2) {
      var cfg = (this.data && this.data.BRAWL) || {};
      if ((cfg.soloMode || "skip") !== "bonus") {
        p.pendingBrawl = false;
        if (sim.lifecycle) sim.lifecycle.pendingBrawl = false;
        this.emit({ type: "brawl.skipped", reason: "solo" });
        if (p.pendingFarm) this._planResume(sim, p, 0.15);
        return { ok: true, skipped: true };
      }
    }
    return this.act({ type: "brawl.begin", id: p.id, players: roster });
  };

  Progression.prototype._handlers["brawl.dismiss"] = function (intent) {
    var sim = this.sim();
    var brawl = sim && sim.brawlSim && sim.brawlSim.match;
    if (!brawl) return { ok: false, reason: "no-brawl" };
    if (!brawl.settled) return { ok: false, reason: "unsettled" };
    return this.endBrawlPhase();
  };

  Progression.prototype._handlers["lifecycle.ack"] = function (intent) {
    var sim = this.sim();
    if (!sim) return { ok: false, reason: "no-run" };
    /* Presentation ack only; cannot invent a due or skip an unsettled brawl. */
    if (sim.lifecycle && sim.lifecycle.resume) sim.lifecycle.resume.delay = 0;
    return { ok: true, resume: sim.lifecycle && sim.lifecycle.resume };
  };

  /* 17z33 (Isaac): your side must hold enough of the land round your home for your partner to reach the higher
   * stages (home-sim.js _homeGate; data.js HOME.gate). It says so (now and then), and waits. */
  var pickEvo0 = Progression.prototype._pickEvo;
  Progression.prototype._pickEvo = function (p, stats) {
    var r = pickEvo0.apply(this, arguments), sim = this.sim(), sp, st;
    if (r && r.to && sim && sim._homeGate && !sim._homeGate(p, r.to)) {
      if (!p._landNagT || sim.time - p._landNagT > 60) {
        p._landNagT = sim.time; sp = this.data.SPECIES && this.data.SPECIES[r.to]; st = sp && (sp.stageKey || sp.stage);
        var H = this.data.HOME;
        var lh = sim._homeOf ? sim._homeOf(p) : sim.home;
        this.emit({ type: "evo.land", id: p.id, stage: st, need: sim._homeNeed ? Math.round(sim._homeNeed(st, lh) * 100) / 100 : null, have: Math.round(sim._homeShare(lh) * 100) / 100 });
      }
      return null;
    }
    return r;
  };
  /* Dec 5 (Isaac: "if I choose a water egg, it should be just water, only water. Choose ice, just ice"; he went water egg ->
   * a nature slime -> a toxic one). A slime that hatched from an element egg (not the Clear Egg) only morphs into slimes of
   * its own element: the best route of that element it qualifies for, or it waits for one. Only when its form has no route
   * in its element at all (the only way on) does it take the route it would have. A Clear start still picks its element
   * and gets the split cards (branches.js); a slime that turns at the split morphs within its new element from then on. */
  Progression.prototype._eggLocked = function (p) {
    var E = this.data.EGGS || [], i;
    if (!p || p.kind === "cpu" || p.startEgg == null) return false;
    for (i = 0; i < E.length; i++) if (E[i].egg === p.startEgg) return !E[i].clear;
    return false;
  };
  var pickEvo1 = Progression.prototype._pickEvo;
  Progression.prototype._pickEvo = function (p, stats) {
    var r = pickEvo1.apply(this, arguments), fe = this.data.fanElementOf, T = (typeof EVO_TREE !== "undefined" && EVO_TREE) || this.data.EVO_TREE, el, list, i, b, best = null, any = false;
    if (!r || !r.to || !fe || !T || !T.branches || !(this._eggLocked(p) || p.branchDone)) return r;
    el = fe(p.form);
    if (!el || el === "none" || fe(r.to) === el) return r;
    list = T.branches[p.form] || [];
    for (i = 0; i < list.length; i++) {
      b = list[i];
      if (!b.to || fe(b.to) !== el || !(this.data.SPECIES && this.data.SPECIES[b.to])) continue;
      any = true;
      if (T.conditionsMet(b.conditions, stats) && (!best || (b.priority || 0) > (best.priority || 0))) best = b;
    }
    if (!best && !any && this.data.moveStageIdx && this.data.moveStageIdx(p.form) >= 5) return null;   /* an Emperor of its element: the top (branches.js gives every lower form a route in its element) */
    return best || (any ? null : r);
  };
  var api = { Progression: Progression, INTENTS: INTENTS, FORGED: FORGED };
  D.net = D.net || {};
  D.net.progression = api;
  if (isNode) module.exports = api;
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));
