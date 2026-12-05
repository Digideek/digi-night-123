/* node scripts/dwarf-test.js : Night Siege's dwarves (Dec 4, Isaac: "No enemy slimes in Night Siege... give them a move
 * set... two or three... constantly get tougher as the waves go on and more of them"). net/dwarf-sim.js */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "up-atlas-index", "dna", "skill-tree", "egg-lines", "branches", "gummy-line", "gold-line", "metal-line", "stage-waves", "weather", "seasons", "biomes"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const W = D.SIEGE.dwarves;
function world(mode) {
  const sim = new mission.MissionSim({ seed: 9, hz: auth.TICK_HZ, data: D }); const a = new auth.Authority({ sim: sim, seed: 9 });
  sim.runMode = mode; sim.phase = "playing";
  if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
  const p = sim.players[0];
  Object.assign(p, { form: "brim", level: 8, hp: 1e9, maxHp: 1e9, x: 0, y: 0, mx: 0, my: 0, faint: 0, hasKeeper: true, kind: "human", skills: {} });
  return { sim, p, a };
}
/* the three, as Isaac picked them */
["dw_axe", "dw_xbow", "dw_hammer"].forEach(k => ok(D.ENEMIES[k] && D.ENEMIES[k].dwarf && D.ENEMIES[k].moves.length >= 1, k + " is " + D.ENEMIES[k].name + ": " + D.ENEMIES[k].moves.map(m => m.name).join(", ")));
ok(D.ENEMIES.dw_axe.name === "Ironbeard" && D.ENEMIES.dw_xbow.name === "Bolter" && D.ENEMIES.dw_hammer.name === "Guard", "Ironbeard, Bolter and Guard");
ok(D.ELEMENTS.elementOf("dw_axe") == null && D.ultElementOf("dw_hammer") == null, "a dwarf has no element");
/* no slimes in Night Siege; no dwarves anywhere else */
{ const { sim } = world("siege"); ok(sim.spawnEnemy("brim", { keepType: true, x: 100, y: 0 }) === null, "Night Siege: a slime can't spawn"); ok(!!sim.spawnEnemy("dw_axe", { keepType: true, x: 100, y: 0, dwarf: true }), "Night Siege: a dwarf can"); }
{ const { sim } = world("open"); ok(sim.spawnEnemy("dw_axe", { keepType: true, x: 100, y: 0 }) === null, "the open world: no dwarves"); }
/* tougher every night, more of them */
{ const { sim } = world("siege"); const hp = [], n = [];
  for (const night of [1, 3, 5, 8]) { sim.enemies.length = 0; const made = sim._siegeWave(night); n.push(made); let h = 0, c = 0; sim.enemies.forEach(e => { if (e.type === "dw_axe") { h += e.maxHp; c++; } }); hp.push(c ? h / c : 0); }
  ok(hp.every((v, i) => !i || v > hp[i - 1]), "an Ironbeard gets tougher night by night: " + hp.map(Math.round).join(" > "));
  ok(n.every((v, i) => !i || v >= n[i - 1]) && n[3] > n[0], "and more come: " + n.join(", ")); }
/* play a few nights: only dwarves, and they use their moves */
const CB = D.SIEGE.castle; function box(x, y, n) { return x > n.x - CB.half + 2 && x < n.x + CB.half - 2 && y > n.y - CB.back + 2 && y < n.y - CB.front - 2; }
{ const { sim, p } = world("siege"); const types = {}, moves = {}; let slimes = 0, fx = 0, inCastle = 0;
  const len = D.seasons && D.seasons.DAY ? null : null;
  for (let i = 0; i < auth.TICK_HZ * 60 * 9; i++) {
    sim.step ? sim.step(1 / auth.TICK_HZ) : sim.update(1 / auth.TICK_HZ);
    p.hp = p.maxHp; p.faint = 0; if (sim.siege && sim.siege.nest) sim.siege.nest.eggs.forEach(g => { g.hp = g.max; }); if (sim.runOver) break;
    if (i % 10 === 0) for (const e of sim.enemies) if (!e.dead && sim.siege && sim.siege.nest && box(e.x, e.y, sim.siege.nest)) inCastle++;
    if (i % 10 === 0) for (const e of sim.enemies) if (!e.dead) { types[e.type] = 1; if (!D.ENEMIES[e.type] || !D.ENEMIES[e.type].dwarf) slimes++; }
    while (sim.events.length) { const ev = sim.events.shift(); if (ev.type === "wmove") moves[ev.w] = (moves[ev.w] || 0) + 1; if (ev.type === "fx" && ev.k === "fshot" && ev.look) fx++; }
  }
  ok(slimes === 0, "nine minutes of Siege: not one slime (" + Object.keys(types).join(", ") + ")");
  ok(Object.keys(types).length === 3, "all three kinds turned up");
  ok(moves.dw_bolt && moves.dw_throw && moves.dw_slam, "they used their moves: " + JSON.stringify(moves));
  ok(fx > 0, "bolts and axes fly with their own look");
  ok(inCastle === 0, "nobody ever stood inside the castle (" + inCastle + ")"); }
/* a scout by day */
{ const { sim } = world("siege"); sim._dwDayT = 0; sim._siegeNest(); sim._dwarfDay(0.1, 1, 0.2); const s = sim.enemies.find(e => e.scout);
  ok(s && s.dwarf, "by day a dwarf scout comes at you (" + (s && s.type) + ")"); }
/* the castle is solid: you can't walk into it either (Dec 4, Isaac: "they shouldn't be stepping on it") */
{ const { sim, p } = world("siege"); const n = sim._siegeNest(), W = D.world;
  if (W && W.moveSlide) { let x = n.x, y = n.y - 20; for (let i = 0; i < 60; i++) { const m = W.moveSlide(x, y, 0, -3, 8); x = m.x; y = m.y; }
    ok(y > n.y - CB.front - 2, "walking up into the castle from the courtyard: stopped at its wall (y " + Math.round(y - n.y) + ")"); } }
/* the crossbowman stands back and shoots: at the eggs, and at you (Dec 4, Isaac: the archers "don't get close... standing
 * back and hitting you with arrows") */
{ const { sim, p } = world("siege"); sim._updateSiege(0.01); const n = sim._siegeNest(); p.x = p.mx = 5000; p.y = p.my = 5000;
  const e = sim.spawnEnemy("dw_xbow", { keepType: true, quiet: true, x: n.x + 420, y: n.y + 60, dwarf: true }); e.siege = 2; sim._dwarfStats(e, 2);
  const hp0 = n.eggs.reduce((s, g) => s + g.hp, 0); let closest = 1e9;
  for (let i = 0; i < auth.TICK_HZ * 25; i++) { sim.step ? sim.step(1 / auth.TICK_HZ) : sim.update(1 / auth.TICK_HZ); p.hp = p.maxHp;
    n.eggs.forEach(g => { if (g.hp > 0) closest = Math.min(closest, Math.hypot(e.x - g.x, e.y - g.y)); }); sim.events.length = 0; }
  const hp1 = n.eggs.reduce((s, g) => s + g.hp, 0);
  ok(hp1 < hp0, "a Bolter shoots the eggs from range (" + Math.round(hp0 - hp1) + " damage)");
  ok(closest > 120, "and never walks up to them (closest " + Math.round(closest) + ")"); }
{ const { sim, p } = world("siege"); sim._updateSiege(0.01); const n = sim._siegeNest(); p.x = p.mx = n.x + 300; p.y = p.my = n.y + 300; p.hp = p.maxHp = 5000;
  const e = sim.spawnEnemy("dw_xbow", { keepType: true, quiet: true, x: p.mx + 260, y: p.my, dwarf: true }); e.siege = 2; sim._dwarfStats(e, 2);
  let closest = 1e9, hurt = 0, bolts = 0;
  for (let i = 0; i < auth.TICK_HZ * 20; i++) { const before = p.hp; sim.step ? sim.step(1 / auth.TICK_HZ) : sim.update(1 / auth.TICK_HZ);
    if (p.hp < before) hurt++; p.hp = p.maxHp; closest = Math.min(closest, Math.hypot(e.x - p.mx, e.y - p.my));
    while (sim.events.length) { const ev = sim.events.shift(); if (ev.type === "wmove" && ev.eid === e._id) bolts++; } }
  ok(bolts >= 4 && hurt > 0, "a Bolter shoots you (" + bolts + " shots)");
  ok(closest > 140, "from a distance: it never came closer than " + Math.round(closest)); }
console.log(failed ? failed + " FAILED" : "dwarf-test: all passed"); process.exit(failed ? 1 : 0);
