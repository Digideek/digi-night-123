/* node scripts/evo-cine-test.js : 17z33 (Isaac). Digivolving plays a cinema, and while it plays "you can't attack or be
 * attacked". The sim holds a tamer who's there to watch out of the fight (no moves fired, no damage to partner or
 * tamer, no walking) until the client says the cinema is over (evo.done), then gives a moment's grace. If the client
 * never says, it lets go by itself. A hatch, a CPU and someone away don't get it. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "dna", "skill-tree", "egg-lines", "stage-waves", "weather", "seasons"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
function fresh() {
  const sim = new mission.MissionSim({ seed: 5, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim: sim, seed: 5 });
  sim.phase = "playing"; sim.time = 100;
  if (!sim.players[0]) { sim.players.push({ id: "local" }); sim.localId = "local"; }
  Object.assign(sim.players[0], { form: "koromon", level: 9, hp: 100, maxHp: 100, x: 0, y: 0, mx: 20, my: 0, hasTamer: true, kind: "human", tamerHp: 100, monInvuln: 0, tamerInvuln: 0 });
  sim.enemies = []; sim.bullets = []; sim.arcs = [];
  return { sim, A, p: sim.players[0] };
}
const C = D.EVO_CINE;
ok(C && C.secs > 3 && C.max > C.secs && C.grace > 0, "the cinema has a length, a hard stop and a grace (" + JSON.stringify(C) + ")");

let { sim, A, p } = fresh();
A.progression._applyForm(p, "agumon", "standard");
ok(p.form === "agumon" && p.evoCine > 0, "digivolving puts the tamer in the cinema (" + p.evoCine + " s at most)");
/* the fight goes on round it for 3 seconds */
let shots = 0, hp0 = p.hp, th0 = p.tamerHp;
const x0 = p.x;
p.weapons = [{ id: "pepperBreath", level: 1, cd: 0 }];
sim.enemies.push({ _id: 1, type: "numemon", x: 40, y: 0, hp: 1e6, maxHp: 1e6, radius: 12, flash: 0, hitCd: 0, hitCdM: 0 });
for (let t = 0; t < 3; t += 0.05) {
  sim.time += 0.05; sim.bullets = []; sim.arcs = [];
  sim._movePartner(p, 0.05); sim._updateWeapons(p, 0.05); sim._moveTamer(p, { x: 1, y: 0 }, 0.05);
  shots += sim.bullets.length + sim.arcs.length;
  sim.hurtMon(p, 30, null); sim.hurtTamer(p, 30);
}
ok(shots === 0, "it can't attack while it plays (0 moves fired in 3 s next to an enemy)");
ok(p.hp === hp0 && p.tamerHp === th0, "it can't be hurt: partner " + p.hp + "/" + hp0 + ", tamer " + p.tamerHp + "/" + th0 + " after 3 s of hits");
ok(Math.abs(p.x - x0) < 1, "the tamer doesn't walk off either");
/* the client says it's over */
const r = A.progression.act ? A.progression.act({ type: "evo.done", id: p.id }) : A.act({ type: "evo.done", id: p.id });
ok(r && r.ok && !(p.evoCine > 0), "evo.done ends it");
ok(p.monInvuln > 0 && p.monInvuln <= C.grace + 0.01, "with a moment's grace (" + p.monInvuln + " s)");
for (let t = 0; t < 1; t += 0.05) { sim.time += 0.05; sim._movePartner(p, 0.05); }
let shots2 = 0; p.weapons[0].cd = 0;
for (let t = 0; t < 2; t += 0.05) { sim.time += 0.05; sim.bullets = []; sim.arcs = []; sim._updateWeapons(p, 0.05); shots2 += sim.bullets.length + sim.arcs.length; }
sim.hurtMon(p, 30, null);
ok(shots2 > 0 && p.hp < hp0, "then it's back in the fight: fires (" + shots2 + ") and can be hurt (" + p.hp + ")");
ok(!(A.progression.act({ type: "evo.done", id: p.id }) || {}).ok, "a second evo.done does nothing");

/* no word from the client: it lets go by itself */
({ sim, A, p } = fresh());
A.progression._applyForm(p, "agumon", "standard");
for (let t = 0; t < C.max + 0.5; t += 0.05) { sim.time += 0.05; sim._movePartner(p, 0.05); }
ok(!(p.evoCine > 0), "if the client never says, the sim lets go after " + C.max + " s");

/* not for a hatch, a CPU, or someone away */
({ sim, A, p } = fresh()); p.form = "botamon"; A.progression._applyForm(p, "koromon", "hatch");
ok(!(p.evoCine > 0), "hatching doesn't hold you out of the fight");
({ sim, A, p } = fresh()); p.away = true; A.progression._applyForm(p, "agumon", "standard");
ok(!(p.evoCine > 0), "someone away just digivolves");
({ sim, A, p } = fresh()); p.kind = "cpu"; A.progression._applyForm(p, "agumon", "standard");
ok(!(p.evoCine > 0), "a CPU just digivolves");

console.log(failed ? failed + " FAILED" : "all ok");
process.exit(failed ? 1 : 0);
