/* Merge EVO_TREE + UP atlas metadata into SPECIES / ENEMIES / weapons.
 * Hand-authored entries in data.js (the live 16 + eggs) keep their stats.
 */
(function (global) {
  var D = global.DBH = global.DBH || {};
  var TREE = global.EVO_TREE;
  var SLIM = (global.UP_MANIFEST_SLIM && global.UP_MANIFEST_SLIM.species) || {};
  var ALIASES = (TREE && TREE.idAliases) || (global.UP_MANIFEST_SLIM && global.UP_MANIFEST_SLIM.idAliases) || {};

  /* Sizes follow the show (Nov 16). A keeper projection stands about 46 px.
   * STAGE_SIZE is the usual height for a stage as a multiple of the keeper;
   * SHOW_SIZE overrides it for slimes whose size on screen is well known
   * (Pumor is a Baron but knee-high; Plubar towers; Melor is a tall man). */
  var KEEPER_H = 46;
  var STAGE_SIZE = { "Seedling I": 0.38, "Seedling II": 0.5, "Knight": 0.8, "Baron": 2.0, "King": 2.4, "Emperor": 2.6, "Emperor+": 3.0, "Warden": 1.5, "Hybrid": 1.5, "Egg": 0.65, "Unknown": 0.8 };
  var SHOW_SIZE = {
    /* Knights */
    mell: 0.5, puma: 0.5, zima: 0.65, gela: 0.55, lull: 0.6, pom: 1.0, belus: 1.35, bel: 0.6, pluba: 0.6, zim: 0.6,
    blima: 0.6, flum: 0.6, mubus: 0.7, zimus: 0.5, gell: 0.6, whim: 0.6, bolber: 0.6, zimo: 0.5, zimer: 0.5, bela: 0.7, bolba: 0.6,
    plub: 0.85, nimb: 0.85, bolb: 0.75, zumb: 0.75, porb: 0.75, emb: 0.7,
    /* Barons. Nov 18: the beasts and machines that stood under about 1.6 keepers were raised (a frame is taller
     * than what you see in it, so a giant spider set to 1.8 was showing at 1.35). The man-shaped ones (Melor, Halmor, Plubor and their kind) are set so that what you see,
     * not the sprite frame, stands a head or two over a keeper: frames carry empty space and wings. */
    pumor: 0.6, melor: 2.0, plubar: 2.6, nimbor: 2.25, bolbor: 2.8, zumbar: 2.6, marbum: 2.3, zimor: 2.6, morbar: 1.8, gelan: 1.8,
    porbar: 2.2, embar: 2.46, pomar: 2.6, belor: 2.38, belol: 2.38, lular: 1.82, halmor: 1.75, brimum: 1.85, mubar: 2.15, morbor: 2.6, pomor: 2.6,
    bolbum: 2.6, muban: 2.8, plubor: 1.8, volmar: 1.18, flumum: 1.76, belar: 1.51, lumum: 2.31, melum: 2.38, nimbar: 2.15, embor: 2.6,
    blimor: 1.99, brimor: 1.99, pumum: 0.9, mubol: 0.9, whimar: 1.52, luman: 1.41, marbor: 1.64, plubum: 2.06, marbar: 1.47, lombar: 2.16,
    bolbar: 2.16, gelor: 2.16, zumbor: 1.47, gelar: 2.53, brimar: 2.84, flumar: 1.75, blimar: 2.4, lumor: 2.4, whiman: 1.93, whimum: 2.17,
    nimbum: 1.8, embum: 2.2, bolban: 2.09, zimum: 1.71, mubor: 2.4, zimar: 2.4, belan: 1.22, puman: 1.46, pumol: 1.5, fluman: 1.65,
    halmar: 1.55, blimol: 1.36, "lumar": 1.5, mubum: 1.0, bliman: 1.75, melar: 1.2, gelum: 1.49, belum: 1.6,
    flumor: 2.45, ziman: 2.22, whimor: 2.18,
    /* Kings */
    pluboom: 3.0, nimbaro: 1.8, porboom: 2.8, zumbolm: 3.0, marbaro: 0.8, marbolm: 0.8, zimaro: 3.0, melolm: 1.9, pumoom: 1.5,
    morboom: 1.9, geloom: 1.9, porbolm: 1.4, embaro: 2.6, pomaro: 3.0, pumaro: 1.6, luloom: 1.5, belolm: 2.1, gelolm: 1.8, blimoom: 1.6,
    volmoom: 2.2, mubaro: 2.2, halmoom: 1.5, morbolm: 0.5, bolboom: 1.2, whimoom: 0.6, plubolm: 0.9, belaro: 1.5, halmolm: 2.0, flumoom: 1.6,
    marboom: 2.8, zumboom: 1.2, muboom: 1.4, mubolm: 2.2, nimboom: 3.0, pomoom: 3.0, brimoom: 3.0, zimolm: 3.2, nimbolm: 3.0, pomolm: 2.6,
    bolbaro: 2.8, lomboom: 2.8, pumolm: 2.6, emboom: 1.0, shiloom: 1.4, beloom: 1.4, lumoom: 1.6, meloom: 1.4,
    /* Emperors */
    plubomar: 2.55, pluborus: 2.55, nimborus: 2.2, lomborus: 3.0, bolborus: 3.0, embomar: 1.5, zimorus: 2.8, melomar: 2.3, bolbomar: 3.2,
    gelorus: 3.4, gelogon: 3.0, pomorus: 2.0, shilorus: 1.5, lulorus: 3.4, belomar: 1.6, zumborus: 0.9, brimorus: 3.2,
    emborus: 3.4, muborus: 2.2, phemorus: 3.4, mubogon: 3.4, oldglop: 0.9, melorus: 2.0, pumomar: 1.8, brimomar: 1.0, halmomar: 1.8, porborus: 1.6,
    blimomar: 1.8, blimorus: 2.0, marborus: 2.8,
    /* Warden */
    morbard: 1.3, morbeld: 1.3, porbard: 1.6, melard: 1.8
  };
  var STAGE_HEIGHT = {};
  (function () { for (var k in STAGE_SIZE) STAGE_HEIGHT[k] = Math.round(STAGE_SIZE[k] * KEEPER_H); })();


  var STAGE_DISPLAY_TO_KEY = {
    "Seedling I": "Seedling I",
    "Seedling II (Squire)": "Seedling II",
    "Young (Knight)": "Knight",
    "Grown (Baron)": "Baron",
    "Full (King)": "King",
    "King (Emperor)": "Emperor",
    "King (Emperor+)": "Emperor+",
    "Warden": "Warden",
    "Hybrid": "Hybrid"
  };

  var STAGE_GAME = {
    "Seedling I": "Seedling",
    "Seedling II": "Squire",
    "Knight": "Knight",
    "Baron": "Baron",
    "King": "King",
    "Emperor": "Emperor",
    "Emperor+": "Emperor",
    "Warden": "Warden",
    "Hybrid": "Hybrid",
    "Egg": "Egg"
  };

  var STAGE_BASE = {
    "Seedling I":     { maxHp: 62,  speed: 108, magnet: 74,  damage: 0.7,  radius: 8  },
    "Seedling II":    { maxHp: 82,  speed: 124, magnet: 80,  damage: 0.85, radius: 9  },
    "Knight":     { maxHp: 110, speed: 150, magnet: 86,  damage: 1,    radius: 16 },
    "Baron":   { maxHp: 160, speed: 145, magnet: 94,  damage: 1.15, radius: 22 },
    "King":   { maxHp: 220, speed: 148, magnet: 102, damage: 1.3,  radius: 26 },
    "Emperor":       { maxHp: 280, speed: 160, magnet: 114, damage: 1.5,  radius: 26 },
    "Emperor+":      { maxHp: 320, speed: 155, magnet: 120, damage: 1.65, radius: 30 },
    "Warden":      { maxHp: 170, speed: 155, magnet: 96,  damage: 1.2,  radius: 20 },
    "Hybrid":     { maxHp: 200, speed: 158, magnet: 100, damage: 1.25, radius: 22 }
  };

  var ATTR_TINT = {
    Pure: { color: "#f0a030", belly: "#f3ddb0", hp: 1.06, speed: 1, damage: 1 },
    Feral:    { color: "#4aa7ff", belly: "#e8f0ff", hp: 1, speed: 1.06, damage: 1 },
    Plague:   { color: "#a060d0", belly: "#e8d0f0", hp: 1, speed: 1, damage: 1.08 },
    Free:    { color: "#7cf0c0", belly: "#e8fff4", hp: 1.02, speed: 1.02, damage: 1.02 },
    None:    { color: "#c0c4d0", belly: "#f0e8d8", hp: 1, speed: 1, damage: 1 },
    Unknown: { color: "#8a90a0", belly: "#d8dce4", hp: 1.1, speed: 0.94, damage: 1.04 }
  };

  var STAGE_ENEMY = {
    /* Nov 15: fewer enemies, each one tougher and nearly as fast as the
     * keeper (KEEPER.speed 160): a Sprout swarm runs at ~92% of it. */
    /* second pass: RPG-style, fewer enemies that each take real effort */
    /* third pass (gritty): fewer still, tougher, and slower on their feet */
    /* Tuned with a play-testing bot: a same-stage enemy takes about three
     * hits from a fresh move; one a stage up takes real work. */
    /* later the same day: the first two stages were too soft */
    "Seedling I":                 { hp: 20,   speed: 116, damage: 6,  xp: 13,  radius: 8 },
    "Seedling II (Squire)":  { hp: 38,   speed: 118, damage: 9,  xp: 18,  radius: 9 },
    "Young (Knight)":         { hp: 75,   speed: 118, damage: 13, xp: 26,  radius: 13 },
    "Grown (Baron)":       { hp: 200,  speed: 114, damage: 22, xp: 44,  radius: 18 },
    "Warden":                  { hp: 250,  speed: 117, damage: 26, xp: 54,  radius: 18 },
    "Full (King)":     { hp: 460,  speed: 114, damage: 32, xp: 75,  radius: 22 },
    "King (Emperor)":        { hp: 1100, speed: 116, damage: 48, xp: 140, radius: 28 },
    "King (Emperor+)":       { hp: 1600, speed: 114, damage: 60, xp: 190, radius: 32 }
  };

  var ROLE_MUL = {
    swarm:   { hp: 1,    spd: 1.08, dmg: 0.9,  xp: 1,    rad: 1 },
    fast:    { hp: 0.85, spd: 1.12, dmg: 1,    xp: 1.1,  rad: 0.95 },
    bruiser: { hp: 1.45, spd: 0.88, dmg: 1.22, xp: 1.35, rad: 1.1 },
    elite:   { hp: 2.1,  spd: 0.95, dmg: 1.45, xp: 2.1,  rad: 1.15 },
    boss:    { hp: 6.5,  spd: 0.82, dmg: 1.9,  xp: 5.5,  rad: 1.45 }
  };

  var SECRET_KINDS = { warp: 1, warden: 1, fusion: 1, mode: 1, dark: 1, special: 1 };

  function stageKeyOf(node) {
    if (!node) return "Knight";
    if (STAGE_HEIGHT[node.stage]) return node.stage;
    if (node.stageDisplay && STAGE_DISPLAY_TO_KEY[node.stageDisplay]) return STAGE_DISPLAY_TO_KEY[node.stageDisplay];
    return "Knight";
  }

  /* 17z33 (Isaac): Sprout, Squire and Knight were drawing a little small: 12% bigger, Barons and up as
   * they were. On top of STAGE_SIZE and SHOW_SIZE alike, so every one of them grows (hitboxes follow:
   * sprites.js bodyRadius scales with the drawn height). */
  var STAGE_GROW = { "Seedling I": 1.12, "Seedling II": 1.12, "Knight": 1.12 };
  function stageHeight(idOrNode) {
    var node = typeof idOrNode === "string" ? nodeOf(idOrNode) : idOrNode;
    var sid = typeof idOrNode === "string" ? resolveId(idOrNode) : (node && node.id);
    var key = stageKeyOf(node), grow = STAGE_GROW[key] || 1;
    if (sid && SHOW_SIZE[sid]) return Math.round(SHOW_SIZE[sid] * KEEPER_H * grow);
    return Math.round((STAGE_HEIGHT[key] || Math.round(0.8 * KEEPER_H)) * grow);
  }

  function nodeOf(id) {
    id = resolveId(id);
    if (TREE && TREE.species && TREE.species[id]) return TREE.species[id];
    return SLIM[id] || null;
  }

  function resolveId(id) {
    if (!id) return id;
    if (ALIASES[id]) return ALIASES[id];
    return id;
  }


  function genericWeapons() {
    if (D.WEAPONS.lavaSquirt) return;
    function proj(id, name, color, glow, summary, dmg, cd, spd, life) {
      return {
        id: id, name: name, type: "projectile", maxLevel: 5, color: color, glow: glow, summary: summary,
        levels: [
          { damage: dmg, cooldown: cd, count: 1, speed: spd, pierce: 0, radius: 6, spread: 0.14, knockback: 36, life: life || 0.9 },
          { damage: dmg + 5, cooldown: cd * 0.9, count: 1, speed: spd + 20, pierce: 0, radius: 6, spread: 0.14, knockback: 40, life: (life || 0.9) + 0.05 },
          { damage: dmg + 11, cooldown: cd * 0.82, count: 2, speed: spd + 40, pierce: 1, radius: 7, spread: 0.18, knockback: 46, life: (life || 0.9) + 0.08 },
          { damage: dmg + 18, cooldown: cd * 0.74, count: 2, speed: spd + 55, pierce: 1, radius: 8, spread: 0.2, knockback: 52, life: (life || 0.9) + 0.1 },
          { damage: dmg + 28, cooldown: cd * 0.66, count: 3, speed: spd + 70, pierce: 2, radius: 9, spread: 0.22, knockback: 60, life: (life || 0.9) + 0.12 }
        ]
      };
    }
    D.WEAPONS.lavaSquirt = proj("lavaSquirt", "Lava Squirt", "#ff8a2a", "#ffd27a", "A compact fire spit favoured by Pure types.", 13, 0.72, 330);
    D.WEAPONS.gushGlob = proj("gushGlob", "Gush Glob", "#4aa7ff", "#d4f0ff", "A chilled goo bolt.", 13, 0.72, 340);
    D.WEAPONS.umbraDollop = proj("umbraDollop", "Umbra Dollop", "#a060d0", "#e8d0f0", "A short blight bolt.", 14, 0.7, 320);
    D.WEAPONS.ampShot = proj("ampShot", "Amp Shot", "#9aa7b8", "#e8eef4", "A hard free-attribute pellet.", 13, 0.74, 350);
    D.WEAPONS.gloomGob = proj("gloomGob", "Gloom Gob", "#7a6aa0", "#d8d0f0", "Weak dark bubbles from a young blight form.", 8, 1.0, 220, 0.5);
    D.WEAPONS.moltenFling = {
      id: "moltenFling", name: "Molten Fling", type: "projectile", maxLevel: 5, color: "#ff5a1a", glow: "#ffcf6b",
      summary: "A baron-weight fireball.",
      levels: [
        { damage: 28, cooldown: 1.05, count: 1, speed: 300, pierce: 1, radius: 11, spread: 0.12, knockback: 70 },
        { damage: 36, cooldown: 0.95, count: 1, speed: 320, pierce: 2, radius: 12, spread: 0.12, knockback: 80 },
        { damage: 44, cooldown: 0.88, count: 2, speed: 340, pierce: 2, radius: 13, spread: 0.18, knockback: 90 },
        { damage: 54, cooldown: 0.8, count: 2, speed: 360, pierce: 3, radius: 14, spread: 0.2, knockback: 100 },
        { damage: 68, cooldown: 0.72, count: 3, speed: 380, pierce: 3, radius: 15, spread: 0.22, knockback: 110 }
      ]
    };
    D.WEAPONS.slushGlob = {
      id: "slushGlob", name: "Slush Glob", type: "projectile", maxLevel: 5, color: "#7ecbff", glow: "#e8f6ff",
      summary: "A baron-weight ice blast.",
      levels: [
        { damage: 26, cooldown: 1.0, count: 1, speed: 320, pierce: 1, radius: 10, spread: 0.12, knockback: 64 },
        { damage: 34, cooldown: 0.92, count: 1, speed: 340, pierce: 2, radius: 11, spread: 0.12, knockback: 72 },
        { damage: 42, cooldown: 0.84, count: 2, speed: 360, pierce: 2, radius: 12, spread: 0.18, knockback: 82 },
        { damage: 52, cooldown: 0.76, count: 2, speed: 380, pierce: 3, radius: 13, spread: 0.2, knockback: 92 },
        { damage: 66, cooldown: 0.7, count: 3, speed: 400, pierce: 3, radius: 14, spread: 0.22, knockback: 104 }
      ]
    };
    D.WEAPONS.umbraShot = {
      id: "umbraShot", name: "Umbra Shot", type: "projectile", maxLevel: 5, color: "#8a4ad0", glow: "#e0c4ff",
      summary: "A baron-weight dark bolt.",
      levels: [
        { damage: 28, cooldown: 1.02, count: 1, speed: 310, pierce: 1, radius: 10, spread: 0.12, knockback: 68 },
        { damage: 36, cooldown: 0.94, count: 1, speed: 330, pierce: 2, radius: 11, spread: 0.12, knockback: 76 },
        { damage: 44, cooldown: 0.86, count: 2, speed: 350, pierce: 2, radius: 12, spread: 0.18, knockback: 86 },
        { damage: 56, cooldown: 0.78, count: 2, speed: 370, pierce: 3, radius: 13, spread: 0.2, knockback: 96 },
        { damage: 70, cooldown: 0.7, count: 3, speed: 390, pierce: 3, radius: 14, spread: 0.22, knockback: 108 }
      ]
    };
    D.WEAPONS.surgeHunter = {
      id: "surgeHunter", name: "Surge Hunter", type: "missile", maxLevel: 5, color: "#5ad0ff", glow: "#b8f0ff",
      summary: "King-stage seeking shots.",
      levels: [
        { damage: 24, cooldown: 1.3, count: 2, speed: 240, pierce: 0, radius: 8, homing: 5.2, knockback: 48, life: 1.7 },
        { damage: 30, cooldown: 1.18, count: 2, speed: 260, pierce: 0, radius: 8, homing: 5.8, knockback: 54, life: 1.8 },
        { damage: 38, cooldown: 1.08, count: 3, speed: 280, pierce: 1, radius: 9, homing: 6.3, knockback: 60, life: 1.9 },
        { damage: 48, cooldown: 0.98, count: 3, speed: 300, pierce: 1, radius: 10, homing: 6.8, knockback: 68, life: 2.0 },
        { damage: 60, cooldown: 0.9, count: 4, speed: 320, pierce: 1, radius: 11, homing: 7.2, knockback: 76, life: 2.1 }
      ]
    };
    D.WEAPONS.magmaBlowout = {
      id: "magmaBlowout", name: "Magma Blowout", type: "nova", maxLevel: 5, color: "#ffd200", glow: "#fff4a0",
      summary: "A emperor-stage exploding globe.",
      levels: D.WEAPONS.scorchOutburst ? D.WEAPONS.scorchOutburst.levels : [
        { damage: 48, cooldown: 1.6, count: 1, speed: 220, radius: 16, knockback: 90, life: 1.4 }
      ]
    };
  }

  function weaponsFor(stageKey, attr) {
    attr = attr || "None";
    if (stageKey === "Seedling I") return { startWeapon: "plainSpurt" };
    if (stageKey === "Seedling II") {
      if (attr === "Feral") return { startWeapon: "shiverSlug" };
      if (attr === "Plague") return { startWeapon: "gloomGob" };
      return { startWeapon: "scorchLob" };
    }
    var knight = "lavaSquirt";
    if (attr === "Feral") knight = "gushGlob";
    else if (attr === "Plague") knight = "umbraDollop";
    else if (attr === "Free" || attr === "Unknown") knight = "ampShot";
    if (stageKey === "Knight") return { startWeapon: knight };
    var sig = "moltenFling";
    if (attr === "Feral") sig = "slushGlob";
    else if (attr === "Plague") sig = "umbraShot";
    else if (attr === "Free" || attr === "Unknown") sig = "moltenCuff";
    if (stageKey === "Baron" || stageKey === "Warden" || stageKey === "Hybrid") {
      return { startWeapon: knight, signatureWeapon: sig };
    }
    if (stageKey === "King") return { startWeapon: knight, signatureWeapon: "surgeHunter" };
    return { startWeapon: knight, signatureWeapon: "magmaBlowout" };
  }

  function buildSpecies(id, node) {
    var key = stageKeyOf(node);
    var baseSrc = STAGE_BASE[key] || STAGE_BASE.Knight;
    var tint = ATTR_TINT[node.attribute] || ATTR_TINT.None;
    var wpn = weaponsFor(key, node.attribute);
    var base = {
      maxHp: Math.round(baseSrc.maxHp * tint.hp),
      speed: Math.round(baseSrc.speed * tint.speed),
      magnet: baseSrc.magnet,
      damage: Math.round(baseSrc.damage * tint.damage * 100) / 100
    };
    return {
      id: id,
      name: node.name || id,
      stage: STAGE_GAME[key] || key,
      stageKey: key,
      stageDisplay: node.stageDisplay || key,
      attribute: node.attribute || "None",
      type: node.type || "",
      color: tint.color,
      belly: tint.belly,
      radius: baseSrc.radius,
      base: base,
      startWeapon: wpn.startWeapon || null,
      signatureWeapon: wpn.signatureWeapon || null,
      evolutions: [],
      generated: true
    };
  }

  function isFlier(node) {
    var t = (node && (node.type || "")) || "";
    return /Bird|Wing|Sky|Angel|Devil/.test(t) && !/Insect/.test(t);
  }

  /* Enemy level, Flee and Hit for the Classic-RPG-style accuracy rules
   * (js/ro-stats.js): chance to hit = 80 + Hit - Flee. Levels are set against
   * how fast the keeper's base level really climbs in this game, so a keeper
   * who ignores DEX misses about a fifth of the time and one who invests
   * does not. Quick and flying kinds are slipperier, ghosts most of all;
   * bruisers and bosses are easy to hit but hit true themselves. */
  var STAGE_LV = { "Seedling I": 1, "Seedling II (Squire)": 2, "Young (Knight)": 5, "Grown (Baron)": 9, "Warden": 9, "Full (King)": 14, "King (Emperor)": 20, "King (Emperor+)": 24 };
  function roStatsOf(id, node, stageDisp, role) {
    var lv = STAGE_LV[stageDisp] != null ? STAGE_LV[stageDisp] : 5, t = (node && node.type) || "";
    var agi = lv, dex = lv;
    if (role === "fast") agi = Math.round(agi * 1.5) + 3;
    if (isFlier(node)) agi += 4;
    if (/Ghost|Phantom|Spirit|Undead/.test(t) || /^(?:belar|bela|belaro)$/.test(id)) agi += 8;
    if (role === "bruiser") { agi = Math.round(agi * 0.6); dex += 2; }
    if (role === "boss") { agi = Math.round(agi * 0.6); dex += 4; }
    return { lv: lv, flee: lv + agi, hit: lv + dex };
  }

  function buildEnemy(id, entry) {
    var node = nodeOf(id) || { name: entry.name, attribute: entry.attribute, stageDisplay: entry.stageDisplay };
    var stageDisp = entry.stageDisplay || node.stageDisplay || "Young (Knight)";
    var st = STAGE_ENEMY[stageDisp] || STAGE_ENEMY["Young (Knight)"];
    var role = entry.role || "swarm";
    var mul = ROLE_MUL[role] || ROLE_MUL.swarm;
    var tint = ATTR_TINT[entry.attribute || node.attribute] || ATTR_TINT.None;
    return {
      id: id,
      name: entry.name || node.name || id,
      role: role,
      attribute: entry.attribute || node.attribute || "None",
      stageDisplay: stageDisp,
      color: tint.color,
      accent: "#1a1020",
      radius: Math.max(8, Math.round(st.radius * mul.rad)),
      hp: Math.max(8, Math.round(st.hp * mul.hp)),
      speed: Math.max(40, Math.round(st.speed * mul.spd)),
      damage: Math.max(4, Math.round(st.damage * mul.dmg)),
      xp: Math.max(1, Math.round(st.xp * mul.xp)),
      contactCd: role === "boss" ? 1.0 : 0.9,
      fly: isFlier(node),
      lv: roStatsOf(id, node, stageDisp, role).lv,
      flee: roStatsOf(id, node, stageDisp, role).flee,
      hit: roStatsOf(id, node, stageDisp, role).hit,
      elite: role === "elite" || role === "boss",
      boss: role === "boss",
      generated: true
    };
  }

  function fillCatalog() {
    genericWeapons();
    if (!D.SPECIES) D.SPECIES = {};
    if (!D.ENEMIES) D.ENEMIES = {};
    var id, node, built, existing;
    var source = {};
    if (SLIM) {
      for (id in SLIM) if (Object.prototype.hasOwnProperty.call(SLIM, id)) source[id] = SLIM[id];
    }
    if (TREE && TREE.species) {
      for (id in TREE.species) if (Object.prototype.hasOwnProperty.call(TREE.species, id)) source[id] = TREE.species[id];
    }
    for (id in source) {
      if (!Object.prototype.hasOwnProperty.call(source, id)) continue;
      node = source[id];
      existing = D.SPECIES[id];
      if (existing && !existing.generated) {
        existing.attribute = existing.attribute || node.attribute;
        existing.type = existing.type || node.type;
        existing.stageKey = existing.stageKey || stageKeyOf(node);
        existing.stageDisplay = existing.stageDisplay || node.stageDisplay;
        continue;
      }
      D.SPECIES[id] = buildSpecies(id, node);
    }
    if (TREE && TREE.enemies) {
      var stage, list, i, e, prev;
      for (stage in TREE.enemies) {
        if (!Object.prototype.hasOwnProperty.call(TREE.enemies, stage)) continue;
        list = TREE.enemies[stage] || [];
        for (i = 0; i < list.length; i++) {
          e = list[i];
          prev = D.ENEMIES[e.id];
          if (prev && !prev.generated) {
            prev.attribute = prev.attribute || e.attribute;
            prev.stageDisplay = prev.stageDisplay || stage;
            prev.role = prev.role || e.role;
            continue;
          }
          e.stageDisplay = stage;
          D.ENEMIES[e.id] = buildEnemy(e.id, e);
        }
      }
    }
  }

  function uniqueMostFood(foodCounts) {
    if (!foodCounts) return null;
    var k, best = null, bestN = 0, tied = false, total = 0;
    for (k in foodCounts) {
      if (!Object.prototype.hasOwnProperty.call(foodCounts, k)) continue;
      total += foodCounts[k] || 0;
      if (foodCounts[k] > bestN) { best = k; bestN = foodCounts[k]; tied = false; }
      else if (foodCounts[k] === bestN && bestN > 0) tied = true;
    }
    if (!best || tied || bestN <= 0) return null;
    if (bestN <= total / 2) return null;
    return best;
  }

  function distinctive(cond) {
    if (!cond) return false;
    return !!(cond.mostFood || cond.minKillsAttribute || cond.minKillsSpecies ||
      cond.minBossesBeaten || cond.minFaints || cond.minDesperationTime ||
      cond.minCareMistakes || cond.requiresPartner || cond.item);
  }

  /* Prefer the existing hand-set gates when a looser special
   * would otherwise always shadow them. Distinctive extras (food, KOs,
   * warp bosses, dark faints) can still win. */
  function hasEvoItem(stats, id) {
    var list = (stats && stats.items) || [];
    var i;
    for (i = 0; i < list.length; i++) if (list[i] === id) return true;
    return false;
  }

  /* Sigil of Ember substitutes for minBossesBeaten on warp branches only.
     Default warp gates (including the boss) stay unchanged when the sigil is not held. */
  function conditionsForEval(branch, stats) {
    var c = (branch && branch.conditions) || branch || {};
    if (branch && branch.kind === "warp" && hasEvoItem(stats, "sigil") && c.minBossesBeaten) {
      var c2 = {}, k;
      for (k in c) if (Object.prototype.hasOwnProperty.call(c, k) && k !== "minBossesBeaten") c2[k] = c[k];
      return c2;
    }
    return c;
  }

  function pickEvolution(fromId, stats) {
    if (!TREE || !TREE.pickEvolution) return null;
    fromId = resolveId(fromId);
    stats = Object.assign({}, stats || {});
    /* Always set mostFood so EVO_TREE does not fall back to a tie-breaking first key. */
    if (!stats.mostFood) stats.mostFood = uniqueMostFood(stats.foodCounts) || "__none__";
    var sigilWarp = null, list0, i0, br0;
    if (hasEvoItem(stats, "sigil") && TREE.branches) {
      list0 = TREE.branches[fromId] || [];
      for (i0 = 0; i0 < list0.length; i0++) {
        br0 = list0[i0];
        if (br0.kind !== "warp") continue;
        if (TREE.conditionsMet(conditionsForEval(br0, stats), stats)) {
          if (!sigilWarp || (br0.priority || 0) > (sigilWarp.priority || 0)) sigilWarp = br0;
        }
      }
    }
    var picked = TREE.pickEvolution(fromId, stats);
    if (sigilWarp && (!picked || (sigilWarp.priority || 0) >= (picked.priority || 0))) picked = sigilWarp;
    if (!picked) return null;
    var list = TREE.branches[fromId] || [];
    var i, gate, gateOk = null;
    for (i = 0; i < list.length; i++) {
      if (!list[i].existingGate) continue;
      if (list[i].kind !== "standard" && list[i].kind !== "recover") continue;
      if (TREE.conditionsMet(list[i].conditions, stats)) { gateOk = list[i]; break; }
    }
    if (gateOk && picked !== gateOk) {
      if (!distinctive(picked.conditions) && (picked.kind === "special" || picked.kind === "mode" || picked.kind === "standard")) {
        return gateOk;
      }
    }
    return picked;
  }

  function branchProgress(cond, stats) {
    if (!cond) return 1;
    stats = stats || {};
    var joy = stats.joy == null ? (stats.happiness || 0) : stats.joy;
    var parts = [], ok;
    function ratio(have, need) {
      if (need == null) return;
      if (need <= 0) { parts.push(1); return; }
      parts.push(Math.max(0, Math.min(1, have / need)));
    }
    if (cond.minLevel != null) ratio(stats.level || 0, cond.minLevel);
    if (cond.minFood != null) ratio(stats.meals || 0, cond.minFood);
    if (cond.minHappiness != null) ratio(joy, cond.minHappiness);
    if (cond.minHpRatio != null && cond.minHpRatio > 0) ratio(stats.hpRatio == null ? 1 : stats.hpRatio, cond.minHpRatio);
    if (cond.maxFood != null) parts.push((stats.meals || 0) <= cond.maxFood ? 1 : 0);
    if (cond.maxHappiness != null) parts.push(joy <= cond.maxHappiness ? 1 : 0);
    if (cond.minCareMistakes != null) ratio(stats.careMistakes || 0, cond.minCareMistakes);
    if (cond.minFaints != null) ratio(stats.faints || 0, cond.minFaints);
    if (cond.minDesperationTime != null) ratio(stats.desperationTime || 0, cond.minDesperationTime);
    if (cond.minBossesBeaten != null) ratio(stats.bossesBeaten || 0, cond.minBossesBeaten);
    if (cond.mostFood) parts.push(((stats.mostFood || (TREE && TREE.mostFood(stats.foodCounts))) === cond.mostFood) ? 1 : 0);
    if (cond.minKillsAttribute) {
      for (ok in cond.minKillsAttribute) ratio((stats.killsAttribute && stats.killsAttribute[ok]) || 0, cond.minKillsAttribute[ok]);
    }
    if (cond.minKillsSpecies) {
      for (ok in cond.minKillsSpecies) ratio((stats.killsSpecies && stats.killsSpecies[ok]) || 0, cond.minKillsSpecies[ok]);
    }
    if (!parts.length) return TREE && TREE.conditionsMet(cond, stats) ? 1 : 0;
    var sum = 0;
    for (ok = 0; ok < parts.length; ok++) sum += parts[ok];
    return sum / parts.length;
  }

  function closestBranch(fromId, stats) {
    if (!TREE) return null;
    fromId = resolveId(fromId);
    var list = (TREE.branches[fromId] || []).slice();
    if (!list.length) return null;
    var i, b, score, best = null, bestScore = -1;
    var picked = pickEvolution(fromId, stats);
    if (picked) return picked;
    for (i = 0; i < list.length; i++) {
      b = list[i];
      if (b.kind === "fallback") continue;
      if (SECRET_KINDS[b.kind] && !TREE.conditionsMet(conditionsForEval(b, stats), stats) && isSecretBranch(b, stats)) continue;
      score = branchProgress(conditionsForEval(b, stats), stats);
      /* Slightly prefer standard / existing gates when scores tie. */
      if (b.existingGate || b.kind === "standard") score += 0.02;
      if (score > bestScore) { bestScore = score; best = b; }
    }
    return best || list[0];
  }

  function isSecretBranch(branch, stats) {
    if (!(branch && SECRET_KINDS[branch.kind] && !branch.existingGate)) return false;
    if (stats) {
      if (branch.kind === "warp" && hasEvoItem(stats, "sigil")) return false;
      if (branch.kind === "warden" && hasEvoItem(stats, "shellstone")) return false;
    }
    return true;
  }

  function nextForms(fromId) {
    fromId = resolveId(fromId);
    return (TREE && TREE.branches[fromId]) || [];
  }

  function reachableFrom(startId, maxDepth) {
    startId = resolveId(startId);
    var out = [], seen = {}, q = [{ id: startId, d: 0 }], i, cur, br, j, to;
    if (maxDepth == null) maxDepth = 6;
    seen[startId] = true;
    while (q.length) {
      cur = q.shift();
      out.push(cur.id);
      if (cur.d >= maxDepth) continue;
      br = nextForms(cur.id);
      for (j = 0; j < br.length; j++) {
        to = br[j].to;
        if (seen[to]) continue;
        seen[to] = true;
        q.push({ id: to, d: cur.d + 1 });
      }
    }
    return out;
  }

  function standardLine(startId, depth) {
    startId = resolveId(startId);
    var out = [startId], i, list, std, cur = startId;
    if (depth == null) depth = 8;
    for (i = 0; i < depth; i++) {
      list = nextForms(cur);
      std = null;
      list.forEach(function (b) {
        if (b.existingGate && b.kind === "standard") std = b;
      });
      if (!std) {
        list.forEach(function (b) {
          if (!std && b.kind === "standard") std = b;
        });
      }
      if (!std) break;
      cur = std.to;
      if (out.indexOf(cur) !== -1) break;
      out.push(cur);
    }
    return out;
  }

  fillCatalog();

  D.EVO_TREE = TREE;
  D.stageHeight = function (id) { return stageHeight(id); };
  D.stageKeyOf = function (id) { return stageKeyOf(nodeOf(id)); };
  D.pickEvolution = pickEvolution;
  D.closestBranch = closestBranch;
  D.branchProgress = branchProgress;
  D.isSecretBranch = isSecretBranch;
  D.conditionsForEval = conditionsForEval;
  D.nextForms = nextForms;
  D.reachableFrom = reachableFrom;
  D.standardLine = standardLine;
  D.resolveSpeciesId = resolveId;
  D.STAGE_HEIGHT = STAGE_HEIGHT;
  D.SHOW_SIZE = SHOW_SIZE;
  D.KEEPER_H = KEEPER_H;
  D.nodeOf = nodeOf;
  D.uniqueMostFood = uniqueMostFood;
})(typeof window !== "undefined" ? window : globalThis);
