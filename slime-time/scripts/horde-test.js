/* node scripts/horde-test.js : the horde (Dec 1, Isaac). Slots bought with status points; a slime you beat lies
 * there to be recruited if there is room and it is no higher a rank than your partner; small ones take 1 slot,
 * bigger ones more; a follower fights for you, can be lost, and what it beats is yours. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "weather", "seasons", "biomes", "shop"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0;
function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const H = D.HORDE;
ok(H && H.maxSlots === 6 && H.cost[0] === 1 && H.cost[2] === 2 && H.cost[5] > H.cost[2], "rules: 6 slots to buy, a small slime 1 slot, a Knight 2, bigger ones more");
function world(ids, form) {
  const sim = new mission.MissionSim({ seed: 7, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim: sim, seed: 7 });
  sim.phase = "playing"; sim.time = 60; sim.coop = ids.length > 1; sim.runMode = "open";
  ids.forEach((id, i) => A.join({ id, kind: i ? "remote" : "host-client", hasKeeper: true, form: form || "plubar", x: i * 300, y: 0, mx: i * 300 + 20, my: 0, level: 12 }));
  sim.enemies.length = 0;
  return { sim, A, P: ids.map(id => sim.player(id)) };
}
/* a kind of each rank */
const byRank = {}; Object.keys(D.ENEMIES).forEach(k => { const d = D.ENEMIES[k]; if (d.boss) return; const s = new mission.MissionSim({ seed: 1, data: D }); const r = s._hordeRank(k); if (byRank[r] == null) byRank[r] = k; });
const small = byRank[0], knight = byRank[2], baron = byRank[3];
console.log("  kinds: small " + small + ", knight " + knight + ", baron " + baron);
function beat(sim, p, kind, x) { const e = sim.spawnEnemy(kind, { keepType: true, quiet: true, x: x == null ? p.x + 30 : x, y: p.y }); sim._killEnemy(e, { id: p.id }); return e; }

let w = world(["a"], knight), a = w.P[0], r;
ok(w.sim._hordeRank(a.form) === 2 && w.sim._hordeCost(small) === 1 && w.sim._hordeCost(knight) === 2 && w.sim._hordeCost(baron) === 3, "ranks and slot costs read off the kind");
/* no slots: nothing to recruit */
beat(w.sim, a, small);
ok(!(w.sim.catches || []).length, "no horde slots: a beaten slime just goes");
/* buying slots */
a.statPoints = 2; r = w.A.act({ type: "horde.slot", id: "a" });
ok(!r.ok && !a.hordeSlots, "a slot costs status points (" + r.reason + ")");
a.statPoints = 100; r = w.A.act({ type: "horde.slot", id: "a" });
ok(r.ok && a.hordeSlots === 1 && a.statPoints === 100 - H.slotCost[0], "first slot: " + H.slotCost[0] + " points");
r = w.A.act({ type: "horde.slot", id: "a" });
ok(r.ok && a.hordeSlots === 2 && a.statPoints === 100 - H.slotCost[0] - H.slotCost[1], "the second costs more (" + H.slotCost[1] + ")");
/* recruit a small one */
beat(w.sim, a, small);
ok(w.sim.catches.length === 1 && w.sim.catches[0].cost === 1, "with room: it lies there to be recruited");
let snap = w.sim.snapshot();
ok(snap.catches[0][1] === small && snap.catches[0][6] === 1, "the spot is in the snapshot with its slot cost");
a.x = w.sim.catches[0].x + 400; r = w.A.act({ type: "capture", id: "a" });
ok(!r.ok && w.sim.catches.length === 1, "out of reach: nothing happens");
a.x = w.sim.catches[0].x + 20; a.y = w.sim.catches[0].y;
r = w.A.act({ type: "capture", id: "a" });
let L = w.sim._hordeList(a);
ok(r.ok && L.length === 1 && L[0].type === small && L[0].horde === "a" && L[0].rally === "a" && !w.sim.catches.length && !w.sim.ally, "press E: it joins, no dice");
ok(w.sim._hordeUsed(a) === 1 && w.sim._hordeFree(a) === 1, "one slot used, one free");
/* a Knight needs two: only one free */
beat(w.sim, a, knight);
ok(!w.sim.catches.length, "a Knight needs 2 slots and only 1 is free: it just goes");
beat(w.sim, a, small); a.x = w.sim.catches[0].x; r = w.A.act({ type: "capture", id: "a" });
ok(r.ok && w.sim._hordeFree(a) === 0, "a second small one fills the horde");
beat(w.sim, a, small);
ok(!w.sim.catches.length, "full: nothing more to recruit");
/* let one go, and the room is back */
L = w.sim._hordeList(a);
r = w.A.act({ type: "horde.release", id: "a", eid: L[0]._id });
ok(r.ok && w.sim._hordeUsed(a) === 1, "let one go: its slot is free again");
r = w.A.act({ type: "horde.release", id: "a", eid: 999999 });
ok(!r.ok, "you can only let go one of your own");
/* rank: nothing above the partner */
a.hordeSlots = 6;
beat(w.sim, a, baron);
ok(!w.sim.catches.length, "a Baron is above a Knight partner: never recruited");
beat(w.sim, a, knight);
ok(w.sim.catches.length === 1 && w.sim.catches[0].cost === 2, "a Knight is fine for a Knight partner, at 2 slots");
/* the newest takes the place of the last */
beat(w.sim, a, small, a.x + 60);
ok(w.sim.catches.length === 1 && w.sim.catches[0].type === small, "one at a time: the newest one beaten lies there");
/* too slow */
for (let i = 0; i < (H.waitSec + 1) * 30; i++) { w.sim.time += 1 / 30; w.sim._tickCatches(1 / 30); }
ok(!w.sim.catches.length && w.sim.events.some(e => e.type === "catch.gone"), "left too long: it fades away");
/* never the special ones */
const cr = w.sim.spawnEnemy(small, { keepType: true, quiet: true, x: a.x + 30, y: a.y }); cr.crown = 1; w.sim._killEnemy(cr, { id: "a" });
const inf = w.sim.spawnEnemy(small, { keepType: true, quiet: true, x: a.x + 30, y: a.y }); inf.plague = 1; w.sim._killEnemy(inf, { id: "a" });
ok(!w.sim.catches.length, "a Crowned slime or an infected one is never recruited");

/* fighting: it goes for a wild one, its kill is the keeper's, and the wild one fights back */
w = world(["a"], knight); a = w.P[0]; a.hordeSlots = 4;
let f = w.sim._hordeJoin(a, small, a.x + 40, a.y);
ok(f && f.maxHp > 0 && w.sim._spares("a", f), "the keeper's own shots leave it alone");
const wildHp = w.sim.spawnEnemy(small, { keepType: true, quiet: true, x: a.x + 40, y: a.y }).maxHp;
ok(Math.abs(f.maxHp - Math.round(wildHp * H.hpMul)) <= 1, "it has " + H.hpMul + "x a wild one's health (" + f.maxHp + " vs " + wildHp + ")");
w.sim.enemies = w.sim.enemies.filter(e => e.horde != null);
ok(w.sim._feudSide(f) === "!horde", "it is a side of its own: the wild ones may go for it");
const foe = w.sim.spawnEnemy(small, { keepType: true, quiet: true, x: a.x + 90, y: a.y });
const kills0 = a.kills || 0;
let got = null, hurt = false;
a.weapons = []; a.maxHp = a.hp = 99999;                                /* the partner stands by: this is between the two of them */
for (let i = 0; i < 30 * 40 && !foe.dead; i++) { w.sim.step ? w.sim.step(1 / 30) : w.sim.tick(1 / 30); if (f.hp < f.maxHp) hurt = true; if (f.dead) break; }
ok(foe.dead || f.dead, "they fight it out (wild one " + (foe.dead ? "down" : "up") + ", follower " + (f.dead ? "down" : "up") + ")");
if (foe.dead) ok((a.kills || 0) > kills0, "its kill counts as the keeper's (" + (a.kills || 0) + " KOs)");
ok(hurt || f.dead, "the wild one fights back at it");
/* damage cards */
w = world(["a"], knight); a = w.P[0]; a.hordeSlots = 6;
const s1 = w.sim._hordeJoin(a, small, a.x + 40, a.y), b1 = w.sim._hordeJoin(a, knight, a.x - 40, a.y);
ok(w.sim._hordeUsed(a) === 3, "a small one and a Knight: 3 slots");
const d0 = w.sim._hordeDmg(s1), e0 = w.sim._hordeDmg(b1);
a.skills = { hs: 2 };
ok(Math.abs(w.sim._hordeDmg(s1) / d0 - (1 + 2 * H.small)) < 1e-6 && w.sim._hordeDmg(b1) === e0, "Small Fry x2: small ones hit harder, big ones as they were");
a.skills = { hb: 1 };
ok(Math.abs(w.sim._hordeDmg(b1) / e0 - (1 + H.big)) < 1e-6 && w.sim._hordeDmg(s1) === d0, "Big Bruisers: big ones hit harder, small ones as they were");
a.skills = { hr: 2 };
ok(w.sim._hordeSlots(a) === 8, "Room for More x2: 8 slots");
a.skills = { ht: 1 }; const hp0 = s1.maxHp; w.sim._hordeDirty = true; w.sim._updateHorde(1);
ok(Math.abs(s1.maxHp / hp0 - (1 + H.tough)) < 0.03, "Thick Skins reaches the ones you already have");
/* the cards are only dealt to a keeper with a horde */
const SK = D.SKILLS, seq = () => { let s = 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
function drawn(sk) { const got = {}; const r = seq(); for (let i = 0; i < 400; i++) SK.offer(D, a.form, sk, r, 3).forEach(id => { got[id] = 1; }); return got; }
let g0 = drawn({ "#lv": 5 }), g1 = drawn({ "#lv": 5, "#hd": 1 });
ok(!g0.hs && !g0.hb && !g0.ht && !g0.hr, "no horde slot: the horde's cards never come up");
ok(g1.hs && g1.hb && g1.ht && g1.hr, "with a slot: Small Fry, Big Bruisers, Thick Skins and Room for More can come up");
ok(SK.blocked(D, a.form, { "#lv": 5 }, "hs") && !SK.blocked(D, a.form, { "#lv": 5, "#hd": 1 }, "hs") && SK.blocked(D, a.form, { "#hd": 1, hr: 2 }, "hr") === "Mastered", "they can't be bought without a slot, and Room for More stops at 2");
a.skills = {}; a.hordeSlots = 0; w.sim._stampSkills(a); const noHd = !a.skills["#hd"]; a.hordeSlots = 6; w.sim._stampSkills(a);
ok(noHd && a.skills["#hd"] === 1, "the sim marks who holds a horde slot");
/* losing one */
w.sim.events.length = 0;
w.sim._killEnemy(s1, { wild: true, by: -1 });
ok(s1.dead && w.sim._hordeUsed(a) === 2 && w.sim.events.some(e => e.type === "horde.lost" && e.id === "a"), "one falls: gone for good, its slot free");
/* left behind: brought back */
b1.x = a.x + 5000; w.sim._hordeDirty = true; w.sim._updateHorde(1);
ok(Math.abs(b1.x - a.x) < 300, "left far behind: it is brought back to your side");
/* a friend's horde is not yours, and the snapshot carries it */
w = world(["a", "b"], knight); const [p1, p2] = w.P; p1.hordeSlots = 2; p2.hordeSlots = 2;
const m1 = w.sim._hordeJoin(p1, small, p1.x + 30, p1.y);
ok(w.sim._hordeUsed(p1) === 1 && w.sim._hordeUsed(p2) === 0 && w.sim._spares("b", m1), "a friend's horde: not counted as yours, and your shots leave it alone");
snap = w.sim.snapshot(true);
const me = snap.players.find(p => p.id === "a"), en = snap.enemies.find(e => e._id === m1._id);
ok(me.horde && me.horde.slots === 2 && me.horde.used === 1 && me.horde.list.length === 1 && en.hd === 1 && en.rally === "a", "snapshot: slots, used, the list, and the follower marked");
console.log(failed ? failed + " FAILED" : "horde-test: all passed");
process.exit(failed ? 1 : 0);
