/* node scripts/move-overlevel-test.js : a move keeps levelling past 10 (Dec 4, Isaac: "each skill... you can level up
 * almost indefinitely, and it'll increase the attack or attack speed of it too... just keep choosing the same move and
 * making it stronger"). skill-tree.js RULES.cap / overDmg / overRate. */
const path = require("path"), root = path.join(__dirname, "..");
global.window = global;
require(path.join(root, "js/data.js"));
const D = global.DBH;
global.EVO_TREE = require(path.join(root, "js/evolution-tree.js")).EVO_TREE;
["ro-stats", "species-catalog", "moves", "elements", "up-atlas-index", "dna", "skill-tree", "egg-lines", "branches"].forEach(f => { try { require(path.join(root, "js/" + f + ".js")); } catch (e) {} });
const mission = require(path.join(root, "js/net/mission-sim.js"));
require(path.join(root, "js/net/progression.js"));
const auth = require(path.join(root, "js/net/authority.js"));
let failed = 0; function ok(c, m) { if (!c) { failed++; console.log("  FAIL " + m); } else console.log("  ok " + m); }
const SK = D.SKILLS, R = SK.RULES;
ok(R.cap === 25, "a move can go to level " + R.cap + " (Isaac, Dec 4)");
const id = Object.keys(D.WEAPONS).find(k => D.WEAPONS[k].levels && D.WEAPONS[k].levels.length > 1 && D.MOVE_META && D.MOVE_META[k]);
const m10 = SK.moveLevel(D, id, 10), m11 = SK.moveLevel(D, id, 11), m30 = SK.moveLevel(D, id, 25), m99 = SK.moveLevel(D, id, 99);
ok(m11.bonus > m10.bonus && m11.cdMul < 1, "level 11 hits harder (x" + (m11.bonus / m10.bonus).toFixed(2) + ") and comes round sooner (x" + m11.cdMul.toFixed(3) + ")");
ok(m30.bonus > m11.bonus && m30.cdMul < m11.cdMul, "level 25: x" + (m30.bonus / m10.bonus).toFixed(2) + " power, cooldown x" + m30.cdMul.toFixed(2));
ok(m99.bonus === m30.bonus, "nothing past 25");
ok(!SK.blocked(D, "brim", { [id]: 10 }, id) || SK.blocked(D, "brim", { [id]: 10 }, id) !== "Mastered", "level 10 is no longer the end");
ok(SK.maxOf(id) === R.cap && SK.maxOf("pw") <= 10, "moves go to " + R.cap + "; passives keep their max (" + SK.maxOf("pw") + ")");
/* in a run: the same move again and again, and it fires faster */
{ const sim = new mission.MissionSim({ seed: 7, hz: auth.TICK_HZ, data: D }); const A = new auth.Authority({ sim: sim, seed: 7 });
  sim.phase = "playing"; sim.time = 60; sim.skillTree = true;
  A.join({ id: "local", kind: "host-client", hasKeeper: true, form: "plub", x: 0, y: 0, mx: 0, my: 0, hp: 50, maxHp: 50, keeperHp: 50, keeperMaxHp: 50, level: 40 });
  const p = sim.player("local"); p.form = "plub"; p.hatchLeft = 0;
  const t0 = SK.tree(D, "plub", {}), mv = t0.slots[SK.SLOTS[0]][0].id;
  p.skills = { [mv]: 10 }; sim._syncMoves(p); const b10 = Object.assign({}, p.weapons.find(w => w.id === mv));
  let adds = 0; for (let i = 0; i < 20; i++) { p.skillPoints = 1; p.skillOffer = null; if (A.act({ type: "skill.add", id: p.id, skill: mv }).ok) adds++; }
  const b35 = p.weapons.find(w => w.id === mv);
  ok(adds === 15 && p.skills[mv] === 25, "the same move (" + mv + ") picked again and again: it stops at level " + p.skills[mv] + " (" + adds + " more)");
  ok(sim.events.some(ev => ev.type === "skill.mastered" && ev.skill === mv), "at 25 it's Mastered (and the screen hears of it)");
  ok(R.masterShots >= 1 && R.masterArea > 1, "Mastered: +" + R.masterShots + " shot, area x" + R.masterArea);
  ok(b35.bonus > b10.bonus * 1.8 && b35.cdMul < 0.75, "and it shows: power x" + (b35.bonus / b10.bonus).toFixed(2) + ", cooldown x" + b35.cdMul.toFixed(2)); }
console.log(failed ? failed + " FAILED" : "move-overlevel-test: all passed"); process.exit(failed ? 1 : 0);
